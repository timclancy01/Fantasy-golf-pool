"use server";

import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase";
import { redirect } from "next/navigation";
import { Tier } from "@prisma/client";

async function getCurrentUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  if (!accessToken) throw new Error("Not authenticated");

  const supabase = createSupabaseClient();
  const { data } = await supabase.auth.getUser(accessToken);
  if (!data.user) throw new Error("Not authenticated");

  const dbUser = await prisma.user.findUnique({
    where: { email: data.user.email! },
  });
  if (!dbUser) throw new Error("User not found");

  return dbUser;
}

export async function submitPicks(formData: FormData) {
  const user = await getCurrentUser();
  const poolId = formData.get("poolId") as string;

  const tiers: Tier[] = ["A", "B", "C", "D", "E", "F"];
  const picks: { golferId: string; tier: Tier }[] = [];

  for (const tier of tiers) {
    const golferId = formData.get(`tier_${tier}`) as string;
    if (!golferId) {
      throw new Error(`Please select a golfer for Tier ${tier}`);
    }
    picks.push({ golferId, tier });
  }

  // Delete existing picks for this user/pool
  await prisma.pick.deleteMany({
    where: { userId: user.id, poolId },
  });

  // Create new picks
  await prisma.pick.createMany({
    data: picks.map((p) => ({
      userId: user.id,
      poolId,
      golferId: p.golferId,
      tier: p.tier,
    })),
  });

  redirect(`/pools/${poolId}`);
}
