import { describe, expect, it } from "vitest";
import { levelFor } from "@/lib/data";
import { predictRisk, validateInput } from "@/lib/risk-model";

describe("risk classification", () => {
  it("classifies scores into Low / Medium / High", () => {
    expect(levelFor(39)).toBe("Low");
    expect(levelFor(40)).toBe("Medium");
    expect(levelFor(65)).toBe("High");
  });
  it("scores bad conditions higher than good ones", () => {
    const base = { location: "Test", lat: 14.5, lng: 75.0, speedLimit: 40 };
    const good = predictRisk({ ...base, roadType: "Residential Street", weather: "Clear", traffic: "Low", timeOfDay: "Midday (10-16)", surface: "Dry" });
    const bad = predictRisk({ ...base, speedLimit: 100, roadType: "Ghat Road", weather: "Fog", traffic: "High", timeOfDay: "Late Night (0-6)", surface: "Potholes / Damaged" });
    expect(good.level).toBe("Low");
    expect(bad.level).toBe("High");
  });
  it("rejects coordinates outside Karnataka", () => {
    expect(validateInput({ location: "X", lat: 28.6, lng: 77.2, speedLimit: 50 }).length).toBeGreaterThan(0);
  });
});
