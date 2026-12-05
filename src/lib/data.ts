import { POLICE_UNITS, regionalSeverityIndex } from "./official-data";

export type RiskLevel = "Low" | "Medium" | "High";
export function levelFor(score: number): RiskLevel {
  if (score >= 65) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

// Compatibility shape for map/preset views. These are regional aggregates,
// NOT hotspots: coordinates are approximate reference centres, not crash locations.
export interface Hotspot {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  roadType: string;
  accidents: number;
  fatalities: number;
  fatalCases: number;
  injuries: number;
  score: number;
}
export const HOTSPOTS: Hotspot[] = POLICE_UNITS.flatMap((u) => {
  const lat = u.centre?.[0], lng = u.centre?.[1];
  if (lat === undefined || lng === undefined) return [];
  return [{ ...u, district: u.name, lat, lng, roadType: "Regional aggregate", score: regionalSeverityIndex(u.fatalCases, u.accidents) }];
});

export const CITIES: Record<string, [number, number]> = {
  "Bengaluru (Majestic)": [12.9767, 77.5713],
  "Bengaluru (Electronic City)": [12.8452, 77.6602],
  "Bengaluru (Whitefield)": [12.9698, 77.75],
  "Bengaluru Airport (KIA)": [13.1986, 77.7066],
  Mysuru: [12.2958, 76.6394],
  Mandya: [12.5218, 76.8951],
  Tumakuru: [13.3409, 77.101],
  Hassan: [13.0072, 76.0962],
  Mangaluru: [12.9141, 74.856],
  Hubballi: [15.3647, 75.124],
  Chitradurga: [14.2251, 76.398],
  Kolar: [13.1367, 78.1292],
  Shivamogga: [13.9299, 75.5681],
};


export function countBy<T>(items: T[], key: (t: T) => string): Record<string, number> {
  const m: Record<string, number> = {};
  for (const it of items) { const k = key(it); m[k] = (m[k] ?? 0) + 1; }
  return m;
}
export const RISK_COLORS: Record<RiskLevel, string> = {
  High: "var(--risk-high)", Medium: "var(--risk-medium)", Low: "var(--risk-low)",
};
