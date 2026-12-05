// OSRM route alternatives. Without geocoded accident evidence, rank travel overhead only.
import { haversineKm, routeRisk } from "./risk-model";
import { levelFor, type RiskLevel } from "./data";

export interface RouteOption {
  id: string;
  name: string;
  path: Array<[number, number]>;
  distanceKm: number;
  durationMin: number;
  risk: number | null;
  level: RiskLevel | null;
  hotspots: string[];
  combined: number;
  recommended: boolean;
}

type Pt = [number, number];

async function osrm(points: Pt[], alternatives: boolean): Promise<Array<{ path: Pt[]; distanceKm: number; durationMin: number }>> {
  const coords = points.map(([la, ln]) => `${ln},${la}`).join(";");
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson${alternatives ? "&alternatives=3" : ""}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Routing service returned ${res.status}`);
  const json = (await res.json()) as { code: string; routes?: Array<{ distance: number; duration: number; geometry: { coordinates: Array<[number, number]> } }> };
  if (json.code !== "Ok" || !json.routes) throw new Error("No route found");
  return json.routes.map((r) => ({ path: r.geometry.coordinates.map(([ln, la]) => [la, ln] as Pt), distanceKm: r.distance / 1000, durationMin: r.duration / 60 }));
}

function viaPoint(a: Pt, b: Pt, side: 1 | -1, frac = 0.18): Pt {
  const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dx = b[1] - a[1], dy = b[0] - a[0];
  return [mid[0] + side * dx * frac, mid[1] - side * dy * frac];
}

function synthetic(a: Pt, b: Pt, side: number): { path: Pt[]; distanceKm: number; durationMin: number } {
  const path: Pt[] = [];
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const bow = Math.sin(Math.PI * t) * 0.12 * side;
    path.push([a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) * bow, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) * bow]);
  }
  let d = 0;
  for (let i = 1; i < path.length; i++) d += haversineKm(path[i - 1] as Pt, path[i] as Pt);
  d *= 1.25;
  return { path, distanceKm: d, durationMin: (d / 45) * 60 };
}

export async function findRoutes(a: Pt, b: Pt): Promise<{ routes: RouteOption[]; usedFallback: boolean }> {
  let raw: Array<{ path: Pt[]; distanceKm: number; durationMin: number }> = [];
  let usedFallback = false;
  try {
    raw = await osrm([a, b], true);
    const extras = await Promise.allSettled([osrm([a, viaPoint(a, b, 1), b], false), osrm([a, viaPoint(a, b, -1), b], false)]);
    for (const e of extras) if (e.status === "fulfilled" && e.value[0]) raw.push(e.value[0]);
    // drop near-duplicates
    raw = raw.filter((r, i) => raw.findIndex((o) => Math.abs(o.distanceKm - r.distanceKm) < Math.max(0.5, r.distanceKm * 0.01)) === i).slice(0, 4);
  } catch {
    usedFallback = true;
    raw = [synthetic(a, b, 0), synthetic(a, b, 1), synthetic(a, b, -1)];
  }
  const scored = raw.map((r, i) => {
    const rr = routeRisk(r.path);
    return { ...r, risk: rr.score, hotspots: rr.hotspots, idx: i };
  });
  const minD = Math.min(...scored.map((s) => s.distanceKm));
  const minT = Math.min(...scored.map((s) => s.durationMin));
  const routes: RouteOption[] = scored.map((s) => ({
    id: `R${s.idx + 1}`,
    name: `Route ${String.fromCharCode(65 + s.idx)}`,
    path: s.path,
    distanceKm: s.distanceKm,
    durationMin: s.durationMin,
    risk: s.risk,
    level: s.risk === null ? null : levelFor(s.risk),
    hotspots: s.hotspots,
    // The missing risk term is never replaced with a low score.
    combined: Math.round(((s.distanceKm / minD - 1) * 100) * 0.625 + ((s.durationMin / minT - 1) * 100) * 0.375),
    recommended: false,
  }));
  const first = routes[0];
  if (first) {
    const best = routes.reduce((b2, r) => (r.combined < b2.combined ? r : b2), first);
    best.recommended = true;
  }
  return { routes, usedFallback };
}
