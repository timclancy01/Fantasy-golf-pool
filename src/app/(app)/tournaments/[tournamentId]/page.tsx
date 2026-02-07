import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LeaderboardTable } from "@/components/leaderboard-table";
import { Scorecard } from "@/components/scorecard";

export const dynamic = "force-dynamic";

export default async function TournamentPage({
  params,
  searchParams,
}: {
  params: Promise<{ tournamentId: string }>;
  searchParams: Promise<{ golfer?: string }>;
}) {
  const { tournamentId } = await params;
  const { golfer: golferId } = await searchParams;

  const tournament = await prisma.tournament.findUnique({
    where: { id: tournamentId },
  });

  if (!tournament) notFound();

  // Get all golfers with their scores for the leaderboard
  const golfers = await prisma.golfer.findMany({
    where: { tournamentId },
    include: { tournamentScore: true },
    orderBy: { tournamentScore: { toPar: "asc" } },
  });

  const initialData = golfers.map((g) => ({
    id: g.id,
    name: `${g.firstName} ${g.lastName}`,
    tier: g.tier,
    toPar: g.tournamentScore?.toPar ?? null,
    totalStrokes: g.tournamentScore?.totalStrokes ?? null,
    position: g.tournamentScore?.position ?? null,
    currentRound: g.tournamentScore?.currentRound ?? null,
    thru: g.tournamentScore?.thru ?? null,
    status: g.tournamentScore?.status ?? "ACTIVE",
  }));

  // If a golfer is selected, load their scorecard
  let scorecardData = null;
  if (golferId) {
    const golfer = await prisma.golfer.findUnique({
      where: { id: golferId },
      include: {
        holeScores: {
          orderBy: [{ round: "asc" }, { holeNumber: "asc" }],
        },
      },
    });

    if (golfer) {
      const roundsMap = new Map<
        number,
        { holeNumber: number; strokes: number; par: number; toPar: number }[]
      >();

      for (const score of golfer.holeScores) {
        if (!roundsMap.has(score.round)) {
          roundsMap.set(score.round, []);
        }
        roundsMap.get(score.round)!.push({
          holeNumber: score.holeNumber,
          strokes: score.strokes,
          par: score.par,
          toPar: score.toPar,
        });
      }

      scorecardData = {
        golferName: `${golfer.firstName} ${golfer.lastName}`,
        rounds: Array.from(roundsMap.entries()).map(([roundNumber, holes]) => ({
          roundNumber,
          holes,
        })),
      };
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{tournament.name}</h1>
        <p className="text-gray-500 mt-1">
          {tournament.venue || ""} &mdash;{" "}
          {new Date(tournament.startDate).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
          })}{" "}
          &ndash;{" "}
          {new Date(tournament.endDate).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        <span
          className={`inline-block mt-2 text-xs font-medium px-2.5 py-1 rounded-full ${
            tournament.status === "IN_PROGRESS"
              ? "bg-green-100 text-green-700"
              : tournament.status === "COMPLETED"
              ? "bg-gray-100 text-gray-600"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {tournament.status === "IN_PROGRESS"
            ? "Live"
            : tournament.status === "COMPLETED"
            ? "Final"
            : "Upcoming"}
        </span>
      </div>

      {scorecardData && (
        <div className="mb-8">
          <Scorecard
            golferName={scorecardData.golferName}
            rounds={scorecardData.rounds}
          />
        </div>
      )}

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Tournament Leaderboard
        </h2>
        {golfers.length === 0 ? (
          <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
            No golfers loaded for this tournament yet.
          </div>
        ) : (
          <LeaderboardTable
            tournamentId={tournamentId}
            initialData={initialData}
          />
        )}
      </section>
    </div>
  );
}
