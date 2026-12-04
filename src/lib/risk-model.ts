// DEMONSTRATION SCORING ALGORITHM — not a trained machine-learning model.
// A transparent weighted-factor heuristic. Swap `predictRisk` for a real model call later
// (same input/output shape) without touching the UI.
import { HOTSPOTS, levelFor, type RiskLevel } from "./data";

export const ROAD_TYPES = ["National Highway", "State Highway", "Expressway", "Urban Arterial", "Residential Street", "Ghat Road", "Rural Road"] as const;
export const WEATHER_OPTS = ["Clear", "Cloudy", "Rain", "Heavy Rain", "Fog"] as const;
export const TRAFFIC_OPTS = ["Low", "Moderate", "High", "Congested"] as const;
export const TIME_OPTS = ["Morning (6-10)", "Midday (10-16)", "Evening (16-20)", "Night (20-24)", "Late Night (0-6)"] as const;
export const SURFACE_OPTS = ["Dry", "Wet", "Potholes / Damaged", "Under Construction", "Gravel"] as const;

export interface RiskInput {
  location: string;
  lat: number;
  lng: number;
  roadType: string;
  weather: string;
  traffic: string;
  timeOfDay: string;
  surface: string;
  speedLimit: number;
}

export interface RiskFactor { label: string; points: number }
export interface RiskResult {
  score: number;
  level: RiskLevel;
  factors: RiskFactor[];
  recommendations: string[];
  nearestHotspot: { name: string; km: number } | null;
  modelLabel: string;
}

const W = {
  road: { "National Highway": 16, "State Highway": 12, Expressway: 14, "Urban Arterial": 13, "Residential Street": 4, "Ghat Road": 20, "Rural Road": 9 } as Record<string, number>,
  weather: { Clear: 0, Cloudy: 3, Rain: 10, "Heavy Rain": 17, Fog: 16 } as Record<string, number>,
  traffic: { Low: 3, Moderate: 7, High: 12, Congested: 9 } as Record<string, number>,
  time: { "Morning (6-10)": 6, "Midday (10-16)": 3, "Evening (16-20)": 9, "Night (20-24)": 12, "Late Night (0-6)": 15 } as Record<string, number>,
  surface: { Dry: 0, Wet: 8, "Potholes / Damaged": 13, "Under Construction": 11, Gravel: 9 } as Record<string, number>,
};

export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371, toR = Math.PI / 180;
  const dLat = (b[0] - a[0]) * toR, dLng = (b[1] - a[1]) * toR;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toR) * Math.cos(b[0] * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function validateInput(i: Partial<RiskInput>): string[] {
  const e: string[] = [];
  if (!i.location || i.location.trim().length < 2) e.push("Please enter a location name.");
  if (i.lat === undefined || Number.isNaN(i.lat) || i.lat < 11.5 || i.lat > 18.5) e.push("Latitude must be a number within Karnataka (11.5 to 18.5).");
  if (i.lng === undefined || Number.isNaN(i.lng) || i.lng < 74 || i.lng > 78.6) e.push("Longitude must be a number within Karnataka (74.0 to 78.6).");
  if (i.speedLimit === undefined || Number.isNaN(i.speedLimit) || i.speedLimit < 10 || i.speedLimit > 140) e.push("Speed limit must be between 10 and 140 km/h.");
  return e;
}

export function predictRisk(i: RiskInput): RiskResult {
  const factors: RiskFactor[] = [
    { label: `Road type: ${i.roadType}`, points: W.road[i.roadType] ?? 8 },
    { label: `Weather: ${i.weather}`, points: W.weather[i.weather] ?? 0 },
    { label: `Traffic: ${i.traffic}`, points: W.traffic[i.traffic] ?? 5 },
    { label: `Time: ${i.timeOfDay}`, points: W.time[i.timeOfDay] ?? 5 },
    { label: `Surface: ${i.surface}`, points: W.surface[i.surface] ?? 0 },
    { label: `Speed limit: ${i.speedLimit} km/h`, points: Math.round(Math.max(0, Math.min(16, (i.speedLimit - 30) / 6))) },
  ];
  let nearest: { name: string; km: number; score: number } | null = null;
  for (const h of HOTSPOTS) {
    const km = haversineKm([i.lat, i.lng], [h.lat, h.lng]);
    if (!nearest || km < nearest.km) nearest = { name: h.name, km, score: h.score };
  }
  if (nearest) {
    const prox = nearest.km < 15 ? Math.round((nearest.score / 100) * 14 * (1 - nearest.km / 15)) : 0;
    factors.push({ label: `Historical hotspot proximity (${nearest.name}, ${nearest.km.toFixed(1)} km)`, points: prox });
  }
  // interaction: rain/fog on high-speed or ghat roads
  if ((i.weather === "Heavy Rain" || i.weather === "Fog") && (i.speedLimit >= 80 || i.roadType === "Ghat Road")) {
    factors.push({ label: "Low visibility at high speed / ghat", points: 8 });
  }
  const score = Math.max(0, Math.min(100, factors.reduce((s, f) => s + f.points, 0)));
  const level = levelFor(score);
  const rec: string[] = [];
  if (i.weather !== "Clear" && i.weather !== "Cloudy") rec.push("Reduce speed by at least 20% and keep double the following distance in wet or foggy conditions.");
  if (i.weather === "Fog") rec.push("Use low-beam headlights and fog lamps; avoid overtaking.");
  if (i.timeOfDay.startsWith("Night") || i.timeOfDay.startsWith("Late")) rec.push("Avoid driver fatigue: take a break every 2 hours and watch for unlit vehicles.");
  if (i.surface !== "Dry") rec.push("Watch for potholes, loose gravel and slippery patches; brake gently and early.");
  if (i.roadType === "Ghat Road") rec.push("Use lower gears on descents, honk at blind curves and never overtake on bends.");
  if (i.traffic === "High" || i.traffic === "Congested") rec.push("Stay in lane, watch for two-wheelers filtering through traffic and avoid sudden lane changes.");
  if (i.speedLimit >= 80) rec.push("Respect the speed limit; high-speed corridors account for most fatal crashes.");
  if (level === "High") rec.unshift("High risk: consider delaying the trip or using the Safer Route planner for an alternative.");
  rec.push("Always wear a seatbelt or ISI-certified helmet and never drive after drinking.");
  return {
    score, level, factors: factors.sort((a, b) => b.points - a.points), recommendations: rec,
    nearestHotspot: nearest ? { name: nearest.name, km: nearest.km } : null,
    modelLabel: "Demonstration scoring algorithm (weighted heuristic, not a trained ML model)",
  };
}

// Route risk: hotspot exposure along a polyline, normalised to 0-100.
export function routeRisk(path: Array<[number, number]>): { score: number; hotspots: string[] } {
  const hits = new Map<string, number>();
  const step = Math.max(1, Math.floor(path.length / 400));
  for (let k = 0; k < path.length; k += step) {
    const p = path[k];
    if (!p) continue;
    for (const h of HOTSPOTS) {
      const d = haversineKm(p, [h.lat, h.lng]);
      if (d < 3) {
        const v = h.score * (1 - d / 3);
        if (v > (hits.get(h.name) ?? 0)) hits.set(h.name, v);
      }
    }
  }
  const exposure = [...hits.values()].reduce((s, v) => s + v, 0);
  const score = Math.round(Math.min(100, 15 + exposure / 4));
  return { score, hotspots: [...hits.keys()] };
}
