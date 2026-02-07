import { getScoreBg } from "@/lib/utils";

interface HoleScore {
  holeNumber: number;
  strokes: number;
  par: number;
  toPar: number;
}

interface ScorecardProps {
  golferName: string;
  rounds: {
    roundNumber: number;
    holes: HoleScore[];
  }[];
}

export function Scorecard({ golferName, rounds }: ScorecardProps) {
  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-800">{golferName}</h3>

      {rounds.map((round) => {
        const front9 = round.holes.filter((h) => h.holeNumber <= 9);
        const back9 = round.holes.filter((h) => h.holeNumber > 9);
        const front9Total = front9.reduce((s, h) => s + h.strokes, 0);
        const back9Total = back9.reduce((s, h) => s + h.strokes, 0);
        const front9Par = front9.reduce((s, h) => s + h.par, 0);
        const back9Par = back9.reduce((s, h) => s + h.par, 0);

        return (
          <div
            key={round.roundNumber}
            className="bg-white rounded-lg border overflow-x-auto"
          >
            <div className="px-4 py-2 bg-gray-50 border-b">
              <span className="text-sm font-medium text-gray-700">
                Round {round.roundNumber}
              </span>
            </div>

            <table className="w-full text-center text-sm min-w-[600px]">
              <thead>
                <tr className="text-xs text-gray-500 border-b">
                  <th className="px-2 py-2 text-left w-16">Hole</th>
                  {Array.from({ length: 9 }, (_, i) => (
                    <th key={i + 1} className="px-1 py-2 w-10">
                      {i + 1}
                    </th>
                  ))}
                  <th className="px-2 py-2 font-semibold bg-gray-50">Out</th>
                  {Array.from({ length: 9 }, (_, i) => (
                    <th key={i + 10} className="px-1 py-2 w-10">
                      {i + 10}
                    </th>
                  ))}
                  <th className="px-2 py-2 font-semibold bg-gray-50">In</th>
                  <th className="px-2 py-2 font-semibold bg-gray-100">Tot</th>
                </tr>
              </thead>
              <tbody>
                {/* Par row */}
                <tr className="text-xs text-gray-500 border-b">
                  <td className="px-2 py-1.5 text-left font-medium">Par</td>
                  {Array.from({ length: 9 }, (_, i) => {
                    const hole = front9.find((h) => h.holeNumber === i + 1);
                    return (
                      <td key={i + 1} className="px-1 py-1.5">
                        {hole?.par ?? "—"}
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 bg-gray-50 font-medium">
                    {front9Par || "—"}
                  </td>
                  {Array.from({ length: 9 }, (_, i) => {
                    const hole = back9.find((h) => h.holeNumber === i + 10);
                    return (
                      <td key={i + 10} className="px-1 py-1.5">
                        {hole?.par ?? "—"}
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 bg-gray-50 font-medium">
                    {back9Par || "—"}
                  </td>
                  <td className="px-2 py-1.5 bg-gray-100 font-medium">
                    {front9Par + back9Par || "—"}
                  </td>
                </tr>

                {/* Score row */}
                <tr className="font-medium">
                  <td className="px-2 py-2 text-left text-xs text-gray-700">
                    Score
                  </td>
                  {Array.from({ length: 9 }, (_, i) => {
                    const hole = front9.find((h) => h.holeNumber === i + 1);
                    return (
                      <td key={i + 1} className="px-1 py-1.5">
                        {hole ? (
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${getScoreBg(
                              hole.toPar
                            )}`}
                          >
                            {hole.strokes}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 bg-gray-50 font-bold text-sm">
                    {front9Total || "—"}
                  </td>
                  {Array.from({ length: 9 }, (_, i) => {
                    const hole = back9.find((h) => h.holeNumber === i + 10);
                    return (
                      <td key={i + 10} className="px-1 py-1.5">
                        {hole ? (
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${getScoreBg(
                              hole.toPar
                            )}`}
                          >
                            {hole.strokes}
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 bg-gray-50 font-bold text-sm">
                    {back9Total || "—"}
                  </td>
                  <td className="px-2 py-1.5 bg-gray-100 font-bold text-sm">
                    {front9Total + back9Total || "—"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
