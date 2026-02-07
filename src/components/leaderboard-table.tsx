"use client";

import { useEffect, useState } from "react";
import { formatToPar, getScoreColor } from "@/lib/utils";

interface GolferScore {
  id: string;
  name: string;
  tier: string;
  toPar: number | null;
  totalStrokes: number | null;
  position: number | null;
  currentRound: number | null;
  thru: number | null;
  status: string;
}

export function LeaderboardTable({
  tournamentId,
  initialData,
}: {
  tournamentId: string;
  initialData: GolferScore[];
}) {
  const [scores, setScores] = useState<GolferScore[]>(initialData);

  useEffect(() => {
    const eventSource = new EventSource(
      `/api/scores/stream?tournamentId=${tournamentId}`
    );

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as GolferScore[];
        setScores(data);
      } catch {
        // Ignore parse errors
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      // Reconnect after 5 seconds
      setTimeout(() => {
        const newSource = new EventSource(
          `/api/scores/stream?tournamentId=${tournamentId}`
        );
        newSource.onmessage = eventSource.onmessage;
      }, 5000);
    };

    return () => eventSource.close();
  }, [tournamentId]);

  const sortedScores = [...scores].sort((a, b) => {
    if (a.toPar === null && b.toPar === null) return 0;
    if (a.toPar === null) return 1;
    if (b.toPar === null) return -1;
    return a.toPar - b.toPar;
  });

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
            <th className="px-4 py-3 w-12">Pos</th>
            <th className="px-4 py-3">Player</th>
            <th className="px-4 py-3 w-16 text-center">Tier</th>
            <th className="px-4 py-3 w-20 text-center">Score</th>
            <th className="px-4 py-3 w-20 text-center hidden sm:table-cell">
              Thru
            </th>
            <th className="px-4 py-3 w-16 text-center hidden sm:table-cell">
              Rd
            </th>
            <th className="px-4 py-3 w-20 text-center hidden md:table-cell">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {sortedScores.map((golfer, i) => (
            <tr key={golfer.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 text-sm text-gray-500 font-mono">
                {golfer.position ?? i + 1}
              </td>
              <td className="px-4 py-3">
                <p className="text-sm font-medium text-gray-900">
                  {golfer.name}
                </p>
              </td>
              <td className="px-4 py-3 text-center">
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    golfer.tier === "A"
                      ? "bg-yellow-100 text-yellow-800"
                      : golfer.tier === "B"
                      ? "bg-blue-100 text-blue-800"
                      : golfer.tier === "C"
                      ? "bg-green-100 text-green-800"
                      : golfer.tier === "D"
                      ? "bg-purple-100 text-purple-800"
                      : golfer.tier === "E"
                      ? "bg-orange-100 text-orange-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {golfer.tier}
                </span>
              </td>
              <td className="px-4 py-3 text-center">
                {golfer.toPar !== null ? (
                  <span
                    className={`text-sm font-bold ${getScoreColor(
                      golfer.toPar
                    )}`}
                  >
                    {formatToPar(golfer.toPar)}
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-center hidden sm:table-cell">
                <span className="text-sm text-gray-600">
                  {golfer.thru ? (golfer.thru === 18 ? "F" : golfer.thru) : "—"}
                </span>
              </td>
              <td className="px-4 py-3 text-center hidden sm:table-cell">
                <span className="text-sm text-gray-600">
                  {golfer.currentRound ?? "—"}
                </span>
              </td>
              <td className="px-4 py-3 text-center hidden md:table-cell">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    golfer.status === "CUT"
                      ? "bg-red-100 text-red-600"
                      : golfer.status === "WITHDRAWN"
                      ? "bg-gray-100 text-gray-600"
                      : "bg-green-100 text-green-600"
                  }`}
                >
                  {golfer.status === "ACTIVE"
                    ? "Active"
                    : golfer.status === "CUT"
                    ? "MC"
                    : golfer.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
