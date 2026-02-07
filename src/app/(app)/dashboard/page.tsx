import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  // Fetch active/upcoming tournaments
  const tournaments = await prisma.tournament.findMany({
    where: {
      status: { in: ["UPCOMING", "IN_PROGRESS"] },
    },
    orderBy: { startDate: "asc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Welcome back! Join a pool or track your picks.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/pools/create"
            className="bg-brand-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Create Pool
          </Link>
        </div>
      </div>

      <section className="mb-10">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Active Tournaments
        </h2>
        {tournaments.length === 0 ? (
          <div className="bg-white rounded-lg border p-8 text-center text-gray-500">
            No active tournaments right now. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tournaments.map((t) => (
              <Link
                key={t.id}
                href={`/tournaments/${t.id}`}
                className="bg-white rounded-lg border p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{t.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {t.venue || "TBD"}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      t.status === "IN_PROGRESS"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {t.status === "IN_PROGRESS" ? "Live" : "Upcoming"}
                  </span>
                </div>
                <p className="text-sm text-gray-400 mt-3">
                  {new Date(t.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  &ndash;{" "}
                  {new Date(t.endDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/pools/create"
            className="bg-white rounded-lg border p-5 hover:shadow-md transition-shadow text-center"
          >
            <div className="text-2xl mb-2">+</div>
            <h3 className="font-medium text-gray-900">Create a Pool</h3>
            <p className="text-xs text-gray-500 mt-1">
              Start a new pool for an upcoming tournament
            </p>
          </Link>
          <Link
            href="/pools"
            className="bg-white rounded-lg border p-5 hover:shadow-md transition-shadow text-center"
          >
            <div className="text-2xl mb-2">🏌️</div>
            <h3 className="font-medium text-gray-900">My Pools</h3>
            <p className="text-xs text-gray-500 mt-1">
              View and manage your active pools
            </p>
          </Link>
          <Link
            href="/pools"
            className="bg-white rounded-lg border p-5 hover:shadow-md transition-shadow text-center"
          >
            <div className="text-2xl mb-2">🔗</div>
            <h3 className="font-medium text-gray-900">Join a Pool</h3>
            <p className="text-xs text-gray-500 mt-1">
              Enter a code to join a friend&apos;s pool
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
