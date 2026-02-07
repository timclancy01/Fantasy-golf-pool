import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase";
import { formatToPar, getScoreColor, tierLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getCurrentUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  if (!accessToken) redirect("/sign-in");

  const supabase = createSupabaseClient();
  const { data } = await supabase.auth.getUser(accessToken);
  if (!data.user) redirect("/sign-in");

  return prisma.user.findUnique({ where: { email: data.user.email! } });
}

export default async function PoolDashboardPage({
  params,
}: {
  params: Promise<{ poolId: string }>;
}) {
  const { poolId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const pool = await prisma.pool.findUnique({
    where: { id: poolId },
    include: {
      tournament: true,
      members: { include: { user: true } },
      picks: {
        where: { userId: user.id },
        include: {
          golfer: {
            include: { tournamentScore: true },
          },
        },
        orderBy: { tier: "asc" },
      },
    },
  });

  if (!pool) notFound();

  // Check membership
  const isMember = pool.members.some((m) => m.userId === user.id);
  if (!isMember) {
    redirect("/pools");
  }

  const hasPicks = pool.picks.length > 0;
  const totalToPar = pool.picks.reduce(
    (sum, pick) => sum + (pick.golfer.tournamentScore?.toPar ?? 0),
    0
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{pool.name}</h1>
          <p className="text-gray-500 mt-1">{pool.tournament.name}</p>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/pools/${pool.id}/leaderboard`}
            className="border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Leaderboard
          </Link>
          {!hasPicks && pool.status === "DRAFT" && (
            <Link
              href={`/pools/${pool.id}/picks`}
              className="bg-brand-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-brand-700 transition-colors"
            >
              Make Picks
            </Link>
          )}
        </div>
      </div>

      {/* Pool Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-lg border p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Join Code
          </p>
          <p className="text-2xl font-mono font-bold text-brand-700 mt-1">
            {pool.joinCode}
          </p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Members
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {pool.members.length}
          </p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">
            Your Score
          </p>
          <p
            className={`text-2xl font-bold mt-1 ${
              hasPicks ? getScoreColor(totalToPar) : "text-gray-400"
            }`}
          >
            {hasPicks ? formatToPar(totalToPar) : "No picks yet"}
          </p>
        </div>
      </div>

      {/* My Picks */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">My Picks</h2>
        {!hasPicks ? (
          <div className="bg-white rounded-lg border p-8 text-center">
            <p className="text-gray-500 mb-4">
              You haven&apos;t made your picks yet.
            </p>
            {pool.status === "DRAFT" && (
              <Link
                href={`/pools/${pool.id}/picks`}
                className="bg-brand-600 text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-brand-700 transition-colors inline-block"
              >
                Make Your Picks
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg border divide-y">
            {pool.picks.map((pick) => (
              <div
                key={pick.id}
                className="flex items-center justify-between p-4"
              >
                <div>
                  <span className="text-xs font-medium text-gray-400 uppercase">
                    {tierLabel(pick.tier)}
                  </span>
                  <p className="font-medium text-gray-900 mt-0.5">
                    {pick.golfer.firstName} {pick.golfer.lastName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {pick.golfer.country}
                    {pick.golfer.worldRanking
                      ? ` | Rank #${pick.golfer.worldRanking}`
                      : ""}
                  </p>
                </div>
                <div className="text-right">
                  {pick.golfer.tournamentScore ? (
                    <>
                      <p
                        className={`text-lg font-bold ${getScoreColor(
                          pick.golfer.tournamentScore.toPar
                        )}`}
                      >
                        {formatToPar(pick.golfer.tournamentScore.toPar)}
                      </p>
                      <p className="text-xs text-gray-400">
                        R{pick.golfer.tournamentScore.currentRound} | Thru{" "}
                        {pick.golfer.tournamentScore.thru}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-gray-400">Not started</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Members */}
      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Members</h2>
        <div className="bg-white rounded-lg border divide-y">
          {pool.members.map((member) => (
            <div key={member.id} className="flex items-center px-4 py-3">
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm mr-3">
                {member.user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {member.user.name}
                  {member.userId === pool.createdById && (
                    <span className="text-xs text-gray-400 ml-2">Creator</span>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
