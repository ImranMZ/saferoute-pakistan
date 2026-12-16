import { describe, it, expect } from "vitest";
import { riskBand, clampSafety, categorySharesSum } from "../safety";

describe("riskBand", () => {
  it("returns Safer for safety_index >= 65", () => {
    expect(riskBand(65)).toBe("Safer");
    expect(riskBand(80)).toBe("Safer");
    expect(riskBand(95)).toBe("Safer");
  });
  it("returns Moderate for 50-64", () => {
    expect(riskBand(50)).toBe("Moderate");
    expect(riskBand(64)).toBe("Moderate");
  });
  it("returns Elevated for 35-49", () => {
    expect(riskBand(35)).toBe("Elevated");
    expect(riskBand(49)).toBe("Elevated");
  });
  it("returns High for < 35", () => {
    expect(riskBand(34)).toBe("High");
    expect(riskBand(0)).toBe("High");
  });
});

describe("clampSafety", () => {
  it("clamps to 5 minimum", () => {
    expect(clampSafety(0)).toBe(5);
    expect(clampSafety(-10)).toBe(5);
  });
  it("clamps to 95 maximum", () => {
    expect(clampSafety(100)).toBe(95);
    expect(clampSafety(200)).toBe(95);
  });
  it("leaves in-range values unchanged", () => {
    expect(clampSafety(50)).toBe(50);
    expect(clampSafety(70)).toBe(70);
  });
});

describe("categorySharesSum", () => {
  it("sums to 1.0 for valid breakdown", () => {
    const breakdown = { murder: 0.08, robbery: 0.30, assault: 0.26, theft: 0.24, other: 0.12 };
    expect(categorySharesSum(breakdown)).toBeCloseTo(1.0, 2);
  });
  it("handles empty breakdown", () => {
    expect(categorySharesSum({})).toBe(0);
  });
});
