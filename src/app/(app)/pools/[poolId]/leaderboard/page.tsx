import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase";
import { formatToPar, getScoreColor } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PoolLeaderboardPage({
  params,
}: {
  params: Promise<{ poolId: string }>;
}) {
  const { poolId } = await params;
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  if (!accessToken) redirect("/sign-in");

  const supabase = createSupabaseClient();
  const { data } = await supabase.auth.getUser(accessToken);
  if (!data.user) redirect("/sign-in");

  const pool = await prisma.pool.findUnique({
    where: { id: poolId },
    include: {
      tournament: true,
      members: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!pool) notFound();

  // Get all picks for this pool with scores
  const allPicks = await prisma.pick.findMany({
    where: { poolId },
    include: {
      user: true,
      golfer: {
        include: { tournamentScore: true },
      },
    },
  });

  // Group by user and calculate total
  const userScores = pool.members.map((member) => {
    const userPicks = allPicks.filter((p) => p.userId === member.userId);
    const totalToPar = userPicks.reduce(
      (sum, pick) => sum + (pick.golfer.tournamentScore?.toPar ?? 0),
      0
    );
    const hasPicks = userPicks.length > 0;

    return {
      userId: member.userId,
      userName: member.user.name,
      totalToPar,
      hasPicks,
      picks: userPicks.map((p) => ({
        tier: p.tier,
        golferName: `${p.golfer.firstName} ${p.golfer.lastName}`,
        toPar: p.golfer.tournamentScore?.toPar ?? null,
        thru: p.golfer.tournamentScore?.thru ?? null,
        status: p.golfer.tournamentScore?.status ?? "ACTIVE",
      })),
    };
  });

  // Sort by total score (lowest first)
  userScores.sort((a, b) => {
    if (!a.hasPicks && !b.hasPicks) return 0;
    if (!a.hasPicks) return 1;
    if (!b.hasPicks) return -1;
    return a.totalToPar - b.totalToPar;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pool Leaderboard</h1>
          <p className="text-gray-500 mt-1">
            {pool.name} &mdash; {pool.tournament.name}
          </p>
        </div>
        <Link
          href={`/pools/${pool.id}`}
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          Back to Pool
        </Link>
      </div>

      <div className="space-y-4">
        {userScores.map((entry, index) => (
          <div key={entry.userId} className="bg-white rounded-lg border">
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-4">
                <span
                  className={`text-lg font-bold w-8 ${
                    index === 0
                      ? "text-yellow-500"
                      : index === 1
                      ? "text-gray-400"
                      : index === 2
                      ? "text-amber-600"
                      : "text-gray-500"
                  }`}
                >
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-gray-900">
                    {entry.userName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {entry.hasPicks
                      ? `${entry.picks.length} picks`
                      : "No picks yet"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                {entry.hasPicks ? (
                  <p
                    className={`text-xl font-bold ${getScoreColor(
                      entry.totalToPar
                    )}`}
                  >
                    {formatToPar(entry.totalToPar)}
                  </p>
                ) : (
                  <p className="text-lg text-gray-400">—</p>
                )}
              </div>
            </div>

            {entry.hasPicks && (
              <div className="border-t divide-y">
                {entry.picks
                  .sort((a, b) => a.tier.localeCompare(b.tier))
                  .map((pick) => (
                    <div
                      key={pick.tier}
                      className="flex items-center justify-between px-5 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-gray-400 w-8">
                          {pick.tier}
                        </span>
                        <span className="text-gray-700">
                          {pick.golferName}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {pick.toPar !== null ? (
                          <>
                            <span
                              className={`font-semibold ${getScoreColor(
                                pick.toPar
                              )}`}
                            >
                              {formatToPar(pick.toPar)}
                            </span>
                            <span className="text-xs text-gray-400 w-12 text-right">
                              Thru {pick.thru === 18 ? "F" : pick.thru ?? "—"}
                            </span>
                          </>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
