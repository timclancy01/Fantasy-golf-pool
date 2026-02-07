import { prisma } from "@/lib/prisma";
import { createPool } from "../actions";

export const dynamic = "force-dynamic";

export default async function CreatePoolPage() {
  const tournaments = await prisma.tournament.findMany({
    where: { status: { in: ["UPCOMING", "IN_PROGRESS"] } },
    orderBy: { startDate: "asc" },
  });

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Create a Pool</h1>
      <p className="text-gray-500 mb-8">
        Set up a new pool for an upcoming tournament
      </p>

      <form
        action={createPool}
        className="bg-white shadow-md rounded-lg p-8 space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Pool Name
          </label>
          <input
            name="name"
            type="text"
            required
            placeholder="e.g. Office Masters Pool 2026"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tournament
          </label>
          {tournaments.length === 0 ? (
            <p className="text-sm text-gray-400">
              No upcoming tournaments available. Tournaments will appear once
              synced from the API.
            </p>
          ) : (
            <select
              name="tournamentId"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            >
              <option value="">Select a tournament...</option>
              {tournaments.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} &mdash;{" "}
                  {new Date(t.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </option>
              ))}
            </select>
          )}
        </div>

        <button
          type="submit"
          disabled={tournaments.length === 0}
          className="w-full bg-brand-600 text-white py-2.5 rounded-md font-medium hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Create Pool
        </button>
      </form>
    </div>
  );
}
