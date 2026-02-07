"use server";

import { prisma } from "@/lib/prisma";
import { generateJoinCode } from "@/lib/utils";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase";
import { redirect } from "next/navigation";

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
  if (!dbUser) throw new Error("User not found in database");

  return dbUser;
}

export async function createPool(formData: FormData) {
  const user = await getCurrentUser();
  const name = formData.get("name") as string;
  const tournamentId = formData.get("tournamentId") as string;

  if (!name || !tournamentId) {
    throw new Error("Name and tournament are required");
  }

  const pool = await prisma.pool.create({
    data: {
      name,
      joinCode: generateJoinCode(),
      tournamentId,
      createdById: user.id,
      members: {
        create: { userId: user.id },
      },
    },
  });

  redirect(`/pools/${pool.id}`);
}

export async function joinPool(formData: FormData) {
  const user = await getCurrentUser();
  const joinCode = (formData.get("joinCode") as string).toUpperCase().trim();

  const pool = await prisma.pool.findUnique({
    where: { joinCode },
  });

  if (!pool) {
    throw new Error("Pool not found. Check your code and try again.");
  }

  const existing = await prisma.poolMember.findUnique({
    where: { userId_poolId: { userId: user.id, poolId: pool.id } },
  });

  if (!existing) {
    await prisma.poolMember.create({
      data: { userId: user.id, poolId: pool.id },
    });
  }

  redirect(`/pools/${pool.id}`);
}
