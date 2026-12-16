export function riskBand(safety_index: number): string {
  if (safety_index >= 65) return "Safer";
  if (safety_index >= 50) return "Moderate";
  if (safety_index >= 35) return "Elevated";
  return "High";
}

export function clampSafety(value: number): number {
  return Math.max(5, Math.min(95, value));
}

export function categorySharesSum(breakdown: Record<string, number>): number {
  return Object.values(breakdown).reduce((sum, v) => sum + (Number(v) || 0), 0);
}

export function colorForBand(safety_index: number): string {
  const band = riskBand(safety_index);
  switch (band) {
    case "Safer": return "#2d7d32";
    case "Moderate": return "#d97706";
    case "Elevated": return "#e65100";
    default: return "#c62828";
  }
}
