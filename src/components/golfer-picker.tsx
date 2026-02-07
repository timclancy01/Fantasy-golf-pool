"use client";

import { useState } from "react";
import { tierLabel } from "@/lib/utils";

interface Golfer {
  id: string;
  firstName: string;
  lastName: string;
  country: string | null;
  worldRanking: number | null;
  tier: string;
}

interface GolferPickerProps {
  golfersByTier: Record<string, Golfer[]>;
  poolId: string;
  action: (formData: FormData) => Promise<void>;
}

const TIERS = ["A", "B", "C", "D", "E", "F"];

export function GolferPicker({
  golfersByTier,
  poolId,
  action,
}: GolferPickerProps) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [search, setSearch] = useState<Record<string, string>>({});

  const allSelected = TIERS.every((tier) => selections[tier]);

  function filterGolfers(tier: string): Golfer[] {
    const query = (search[tier] || "").toLowerCase();
    const golfers = golfersByTier[tier] || [];
    if (!query) return golfers;
    return golfers.filter(
      (g) =>
        g.firstName.toLowerCase().includes(query) ||
        g.lastName.toLowerCase().includes(query)
    );
  }

  return (
    <form action={action}>
      <input type="hidden" name="poolId" value={poolId} />

      <div className="space-y-6">
        {TIERS.map((tier) => {
          const golfers = filterGolfers(tier);
          const selected = selections[tier];

          return (
            <div key={tier} className="bg-white rounded-lg border">
              <div className="px-5 py-4 border-b bg-gray-50 rounded-t-lg">
                <h3 className="font-semibold text-gray-800">
                  {tierLabel(tier)}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {(golfersByTier[tier] || []).length} golfers &mdash; Pick 1
                </p>
              </div>

              <div className="p-4">
                <input
                  type="text"
                  placeholder="Search golfers..."
                  value={search[tier] || ""}
                  onChange={(e) =>
                    setSearch((prev) => ({ ...prev, [tier]: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
                />

                <div className="max-h-64 overflow-y-auto space-y-1">
                  {golfers.map((golfer) => (
                    <label
                      key={golfer.id}
                      className={`flex items-center justify-between p-3 rounded-md cursor-pointer transition-colors ${
                        selected === golfer.id
                          ? "bg-brand-50 border border-brand-300"
                          : "hover:bg-gray-50 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name={`tier_${tier}`}
                          value={golfer.id}
                          checked={selected === golfer.id}
                          onChange={() =>
                            setSelections((prev) => ({
                              ...prev,
                              [tier]: golfer.id,
                            }))
                          }
                          className="accent-brand-600"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {golfer.firstName} {golfer.lastName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {golfer.country || "Unknown"}
                          </p>
                        </div>
                      </div>
                      {golfer.worldRanking && (
                        <span className="text-xs text-gray-400 font-mono">
                          #{golfer.worldRanking}
                        </span>
                      )}
                    </label>
                  ))}
                  {golfers.length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-4">
                      No golfers found
                    </p>
                  )}
                </div>
              </div>

              {selected && (
                <div className="px-5 py-3 bg-brand-50 border-t rounded-b-lg">
                  <p className="text-sm text-brand-700">
                    Selected:{" "}
                    <span className="font-semibold">
                      {golfers.find((g) => g.id === selected)?.firstName}{" "}
                      {golfers.find((g) => g.id === selected)?.lastName}
                    </span>
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 bg-white border-t p-4 mt-6 -mx-6 -mb-8 rounded-b-lg">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <p className="text-sm text-gray-500">
            {Object.keys(selections).length} of 6 picks made
          </p>
          <button
            type="submit"
            disabled={!allSelected}
            className="bg-brand-600 text-white px-8 py-2.5 rounded-md font-medium hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Picks
          </button>
        </div>
      </div>
    </form>
  );
}
