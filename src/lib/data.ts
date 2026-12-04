// Sample demonstration data: Karnataka road locations and synthetic accident records.
export type RiskLevel = "Low" | "Medium" | "High";

export interface Hotspot {
  id: string;
  name: string;
  district: string;
  lat: number;
  lng: number;
  roadType: string;
  accidents: number;
  fatalities: number;
  score: number; // 0-100
}

export function levelFor(score: number): RiskLevel {
  if (score >= 65) return "High";
  if (score >= 40) return "Medium";
  return "Low";
}

const raw: Array<[string, string, number, number, string, number, number, number]> = [
  ["Silk Board Junction", "Bengaluru Urban", 12.9177, 77.6238, "Urban Arterial", 214, 18, 88],
  ["Hebbal Flyover", "Bengaluru Urban", 13.0358, 77.597, "Flyover", 176, 15, 82],
  ["KR Puram Bridge", "Bengaluru Urban", 13.0076, 77.6955, "Urban Arterial", 158, 12, 79],
  ["Electronic City Toll", "Bengaluru Urban", 12.8399, 77.677, "Expressway", 141, 14, 76],
  ["Nelamangala NH-48", "Bengaluru Rural", 13.0997, 77.3938, "National Highway", 132, 21, 84],
  ["Tumakuru Road (Yeshwanthpur)", "Bengaluru Urban", 13.0285, 77.5401, "National Highway", 120, 9, 70],
  ["Mysuru Road (Kengeri)", "Bengaluru Urban", 12.9081, 77.4826, "State Highway", 98, 8, 62],
  ["Hosur Road (Bommanahalli)", "Bengaluru Urban", 12.9081, 77.6232, "Urban Arterial", 110, 7, 66],
  ["Outer Ring Road (Marathahalli)", "Bengaluru Urban", 12.9569, 77.7011, "Urban Arterial", 104, 6, 63],
  ["Ramanagara Bypass", "Ramanagara", 12.7209, 77.2799, "Expressway", 86, 13, 71],
  ["Mandya Town (NH-275)", "Mandya", 12.5218, 76.8951, "National Highway", 74, 9, 58],
  ["Srirangapatna Junction", "Mandya", 12.4216, 76.6932, "State Highway", 51, 5, 49],
  ["Mysuru Ring Road", "Mysuru", 12.3375, 76.6194, "Ring Road", 66, 4, 52],
  ["Hunsur Road", "Mysuru", 12.3105, 76.4834, "State Highway", 32, 3, 36],
  ["Tumakuru NH-48", "Tumakuru", 13.3409, 77.101, "National Highway", 92, 14, 73],
  ["Chitradurga Bypass", "Chitradurga", 14.2251, 76.398, "National Highway", 70, 11, 67],
  ["Davanagere NH-48", "Davanagere", 14.4644, 75.9218, "National Highway", 58, 7, 55],
  ["Hubballi-Dharwad BRTS", "Dharwad", 15.3647, 75.124, "Urban Arterial", 63, 5, 54],
  ["Belagavi NH-48", "Belagavi", 15.8497, 74.4977, "National Highway", 61, 8, 57],
  ["Mangaluru Nantoor Circle", "Dakshina Kannada", 12.8794, 74.8622, "Urban Arterial", 57, 4, 51],
  ["Shiradi Ghat", "Hassan", 12.8506, 75.5996, "Ghat Road", 49, 10, 74],
  ["Charmadi Ghat", "Chikkamagaluru", 13.0689, 75.4568, "Ghat Road", 38, 7, 68],
  ["Hassan Bypass", "Hassan", 13.0072, 76.0962, "National Highway", 41, 4, 45],
  ["Shivamogga Town", "Shivamogga", 13.9299, 75.5681, "Urban Arterial", 29, 2, 33],
  ["Udupi Manipal Road", "Udupi", 13.3409, 74.7421, "State Highway", 26, 1, 30],
  ["Kalaburagi Ring Road", "Kalaburagi", 17.3297, 76.8343, "Ring Road", 44, 5, 47],
  ["Ballari Bypass", "Ballari", 15.1394, 76.9214, "State Highway", 35, 3, 39],
  ["Vijayapura NH-52", "Vijayapura", 16.8302, 75.71, "National Highway", 39, 5, 46],
  ["Kolar Gold Fields Road", "Kolar", 13.1367, 78.1292, "State Highway", 22, 1, 27],
  ["Madikeri Town", "Kodagu", 12.4244, 75.7382, "Ghat Road", 18, 1, 34],
];

export const HOTSPOTS: Hotspot[] = raw.map(([name, district, lat, lng, roadType, accidents, fatalities, score], i) => ({
  id: `L${String(i + 1).padStart(3, "0")}`,
  name, district, lat, lng, roadType, accidents, fatalities, score,
}));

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

// Deterministic PRNG so server and browser render the same records.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WEATHER = ["Clear", "Rain", "Heavy Rain", "Fog", "Cloudy"] as const;
export const TIMES = ["Morning (6-10)", "Midday (10-16)", "Evening (16-20)", "Night (20-24)", "Late Night (0-6)"] as const;
export const SEVERITY = ["Minor", "Serious", "Fatal"] as const;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface AccidentRecord {
  id: string;
  date: string;
  month: number;
  locationId: string;
  location: string;
  district: string;
  weather: string;
  time: string;
  severity: string;
  vehicles: number;
  risk: RiskLevel;
}

function pick<T>(arr: readonly T[], r: number): T {
  return arr[Math.min(arr.length - 1, Math.floor(r * arr.length))] as T;
}

function buildRecords(): AccidentRecord[] {
  const rnd = mulberry32(2025);
  const out: AccidentRecord[] = [];
  const weatherW = [0.42, 0.24, 0.12, 0.1, 0.12];
  const timeW = [0.2, 0.17, 0.27, 0.22, 0.14];
  const weighted = (w: number[]) => {
    const r = rnd(); let acc = 0;
    for (let i = 0; i < w.length; i++) { acc += w[i] ?? 0; if (r <= acc) return i; }
    return w.length - 1;
  };
  for (let i = 0; i < 1240; i++) {
    const h = HOTSPOTS[Math.floor(Math.pow(rnd(), 1.6) * HOTSPOTS.length)] ?? HOTSPOTS[0]!;
    // monsoon months see more accidents
    let month = Math.floor(rnd() * 12);
    if (rnd() < 0.18) month = 5 + Math.floor(rnd() * 4);
    const day = 1 + Math.floor(rnd() * 28);
    const sevR = rnd();
    out.push({
      id: `ACC-${String(i + 1).padStart(4, "0")}`,
      date: `2025-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      month,
      locationId: h.id,
      location: h.name,
      district: h.district,
      weather: WEATHER[weighted(weatherW)] ?? "Clear",
      time: TIMES[weighted(timeW)] ?? "Midday (10-16)",
      severity: sevR < 0.62 ? "Minor" : sevR < 0.9 ? "Serious" : "Fatal",
      vehicles: 1 + Math.floor(rnd() * 4),
      risk: levelFor(h.score),
    });
    void pick;
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export const RECORDS = buildRecords();

export function countBy<T>(items: T[], key: (t: T) => string): Record<string, number> {
  const m: Record<string, number> = {};
  for (const it of items) { const k = key(it); m[k] = (m[k] ?? 0) + 1; }
  return m;
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  High: "var(--risk-high)",
  Medium: "var(--risk-medium)",
  Low: "var(--risk-low)",
};
