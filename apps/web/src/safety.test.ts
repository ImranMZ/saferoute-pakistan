import { describe, it, expect } from "vitest";
function riskBand(s: number) { if (s >= 80) return "low"; if (s >= 60) return "moderate"; if (s >= 40) return "high"; return "critical"; }
function clampSafety(x: number) { return Math.max(5, Math.min(95, x)); }
describe("safety", () => {
  it("risk band", () => { expect(riskBand(85)).toBe("low"); expect(riskBand(30)).toBe("critical"); });
  it("clamp", () => { expect(clampSafety(200)).toBe(95); expect(clampSafety(-10)).toBe(5); });
  it("shares sum", () => { const shares = { murder: 0.08, robbery: 0.3, assault: 0.26, theft: 0.24, other: 0.12 }; const sum = Object.values(shares).reduce((a,b)=>a+b,0); expect(Math.abs(sum-1)).toBeLessThan(0.001); });
});
