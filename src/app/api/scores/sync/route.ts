import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getLeaderboard } from "@/lib/sportsdata";

export const maxDuration = 30;

export async function GET(request: Request) {
  // Verify cron secret to prevent unauthorized calls
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Find tournaments that are in progress
    const tournaments = await prisma.tournament.findMany({
      where: { status: "IN_PROGRESS" },
      include: { golfers: true },
    });

    if (tournaments.length === 0) {
      return NextResponse.json({ message: "No active tournaments" });
    }

    const results = [];

    for (const tournament of tournaments) {
      const leaderboard = await getLeaderboard(
        parseInt(tournament.externalId)
      );

      // Build a map of externalId -> golfer for quick lookup
      const golferMap = new Map(
        tournament.golfers.map((g) => [g.externalId, g])
      );

      for (const player of leaderboard.Players) {
        const golfer = golferMap.get(String(player.PlayerID));
        if (!golfer) continue;

        // Determine golfer status
        let status: "ACTIVE" | "CUT" | "WITHDRAWN" | "DISQUALIFIED" =
          "ACTIVE";
        if (player.IsWithdrawn) status = "WITHDRAWN";
        else if (player.MadeCut === 0 && player.Rounds.length >= 2)
          status = "CUT";

        // Upsert tournament score
        await prisma.golferTournamentScore.upsert({
          where: { golferId: golfer.id },
          update: {
            totalStrokes: player.TotalStrokes || 0,
            toPar: player.TotalScore || 0,
            position: player.Rank || null,
            currentRound: player.Rounds.length || 1,
            thru: player.TotalThrough || 0,
            status,
          },
          create: {
            golferId: golfer.id,
            totalStrokes: player.TotalStrokes || 0,
            toPar: player.TotalScore || 0,
            position: player.Rank || null,
            currentRound: player.Rounds.length || 1,
            thru: player.TotalThrough || 0,
            status,
          },
        });

        // Upsert hole scores
        for (const round of player.Rounds) {
          if (!round.Holes) continue;

          for (const hole of round.Holes) {
            if (!hole.Score) continue;

            await prisma.holeScore.upsert({
              where: {
                golferId_round_holeNumber: {
                  golferId: golfer.id,
                  round: round.Number,
                  holeNumber: hole.Number,
                },
              },
              update: {
                strokes: hole.Score,
                par: hole.Par,
                toPar: hole.ToPar,
              },
              create: {
                golferId: golfer.id,
                round: round.Number,
                holeNumber: hole.Number,
                strokes: hole.Score,
                par: hole.Par,
                toPar: hole.ToPar,
              },
            });
          }
        }
      }

      // Check if tournament is over
      if (leaderboard.Tournament.IsOver) {
        await prisma.tournament.update({
          where: { id: tournament.id },
          data: { status: "COMPLETED" },
        });

        // Mark all pools for this tournament as completed
        await prisma.pool.updateMany({
          where: { tournamentId: tournament.id },
          data: { status: "COMPLETED" },
        });
      }

      results.push({
        tournament: tournament.name,
        playersUpdated: leaderboard.Players.length,
        isOver: leaderboard.Tournament.IsOver,
      });
    }

    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error("Score sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync scores" },
      { status: 500 }
    );
  }
}
