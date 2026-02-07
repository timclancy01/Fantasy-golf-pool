import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function formatToPar(toPar: number): string {
  if (toPar === 0) return "E";
  if (toPar > 0) return `+${toPar}`;
  return `${toPar}`;
}

export function getScoreColor(toPar: number): string {
  if (toPar <= -2) return "text-eagle";
  if (toPar === -1) return "text-birdie";
  if (toPar === 0) return "text-par";
  if (toPar === 1) return "text-bogey";
  return "text-double";
}

export function getScoreBg(strokesVsPar: number): string {
  if (strokesVsPar <= -2) return "bg-amber-100 text-amber-800";
  if (strokesVsPar === -1) return "bg-red-100 text-red-700";
  if (strokesVsPar === 0) return "bg-gray-50 text-gray-700";
  if (strokesVsPar === 1) return "bg-blue-100 text-blue-700";
  return "bg-purple-100 text-purple-700";
}

export function tierLabel(tier: string): string {
  const labels: Record<string, string> = {
    A: "Tier A — Elite",
    B: "Tier B — Contenders",
    C: "Tier C — Mid-Range",
    D: "Tier D — Solid",
    E: "Tier E — Value",
    F: "Tier F — Longshots",
  };
  return labels[tier] || tier;
}
