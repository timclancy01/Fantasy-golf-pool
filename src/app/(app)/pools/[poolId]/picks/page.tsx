import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase";
import { GolferPicker } from "@/components/golfer-picker";
import { submitPicks } from "./actions";
import { Tier } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function PicksPage({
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
    include: { tournament: true },
  });

  if (!pool) notFound();

  // Get golfers for the tournament, grouped by tier
  const golfers = await prisma.golfer.findMany({
    where: { tournamentId: pool.tournamentId },
    orderBy: [{ tier: "asc" }, { worldRanking: "asc" }],
  });

  const golfersByTier: Record<string, typeof golfers> = {};
  const tiers: Tier[] = ["A", "B", "C", "D", "E", "F"];
  for (const tier of tiers) {
    golfersByTier[tier] = golfers.filter((g) => g.tier === tier);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Make Your Picks</h1>
        <p className="text-gray-500 mt-1">
          {pool.name} &mdash; {pool.tournament.name}
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Select one golfer from each tier. Your combined score will be the sum
          of all six golfers&apos; scores relative to par.
        </p>
      </div>

      {golfers.length === 0 ? (
        <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
          No golfers have been loaded for this tournament yet. Check back once
          the field is announced.
        </div>
      ) : (
        <GolferPicker
          golfersByTier={golfersByTier}
          poolId={poolId}
          action={submitPicks}
        />
      )}
    </div>
  );
}
