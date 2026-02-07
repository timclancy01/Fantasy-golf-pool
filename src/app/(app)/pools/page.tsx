import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { createSupabaseClient } from "@/lib/supabase";
import { redirect } from "next/navigation";
import { joinPool } from "./actions";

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

export default async function PoolsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const memberships = await prisma.poolMember.findMany({
    where: { userId: user.id },
    include: {
      pool: {
        include: {
          tournament: true,
          members: true,
        },
      },
    },
    orderBy: { joinedAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Pools</h1>
          <p className="text-gray-500 mt-1">Manage your golf pools</p>
        </div>
        <Link
          href="/pools/create"
          className="bg-brand-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          Create Pool
        </Link>
      </div>

      {/* Join Pool */}
      <div className="bg-white rounded-lg border p-5 mb-8">
        <h2 className="font-semibold text-gray-800 mb-3">Join a Pool</h2>
        <form action={joinPool} className="flex gap-3">
          <input
            name="joinCode"
            type="text"
            required
            placeholder="Enter pool code (e.g. ABC123)"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent uppercase"
            maxLength={6}
          />
          <button
            type="submit"
            className="bg-brand-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Join
          </button>
        </form>
      </div>

      {/* Pool List */}
      {memberships.length === 0 ? (
        <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
          You haven&apos;t joined any pools yet. Create one or join with a code
          above!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {memberships.map(({ pool }) => (
            <Link
              key={pool.id}
              href={`/pools/${pool.id}`}
              className="bg-white rounded-lg border p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{pool.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {pool.tournament.name}
                  </p>
                </div>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    pool.status === "ACTIVE"
                      ? "bg-green-100 text-green-700"
                      : pool.status === "COMPLETED"
                      ? "bg-gray-100 text-gray-600"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {pool.status === "DRAFT"
                    ? "Making Picks"
                    : pool.status === "ACTIVE"
                    ? "Live"
                    : "Completed"}
                </span>
              </div>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-gray-400">
                  Code: {pool.joinCode}
                </span>
                <span className="text-xs text-gray-400">
                  {pool.members.length} member
                  {pool.members.length !== 1 ? "s" : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
