import { cookies } from "next/headers";
import { createSupabaseClient } from "./supabase";
import { prisma } from "./prisma";

export async function getSession() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!accessToken) return null;

  const supabase = createSupabaseClient();
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    if (refreshToken) {
      const { data: refreshData } = await supabase.auth.refreshSession({
        refresh_token: refreshToken,
      });
      if (refreshData.user) {
        return { user: refreshData.user, session: refreshData.session };
      }
    }
    return null;
  }

  return { user: data.user };
}

export async function getOrCreateDbUser(email: string, name: string) {
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({
      data: { email, name },
    });
  }

  return user;
}
