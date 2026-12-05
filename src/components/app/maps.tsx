// Browser-only: imported lazily through LazyMaps.
import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, Marker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import { HOTSPOTS, levelFor, RISK_COLORS, type Hotspot } from "@/lib/data";

const OSM = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR = "&copy; OpenStreetMap contributors";

function cssVar(v: string) {
  const name = v.replace(/^var\(|\)$/g, "");
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
}

function FlyTo({ center, zoom }: { center: [number, number] | null; zoom: number }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, zoom, { duration: 0.8 }); }, [center, zoom, map]);
  return null;
}

function FitBounds({ points }: { points: Array<[number, number]> }) {
  const map = useMap();
  useEffect(() => { if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [30, 30] }); }, [points, map]);
  return null;
}

export function RiskMap({ hotspots = HOTSPOTS, selectedId, onSelect, focus }: { hotspots?: Hotspot[]; selectedId?: string | null; onSelect?: (h: Hotspot) => void; focus?: [number, number] | null }) {
  return (
    <MapContainer center={[13.6, 76.4]} zoom={7} scrollWheelZoom className="h-full w-full rounded-xl">
      <TileLayer url={OSM} attribution={ATTR} />
      <FlyTo center={focus ?? null} zoom={10} />
      {hotspots.map((h) => {
        const color = cssVar(RISK_COLORS[levelFor(h.score)]);
        const sel = h.id === selectedId;
        return (
          <CircleMarker key={h.id} center={[h.lat, h.lng]} radius={sel ? 14 : 6 + h.score / 14}
            pathOptions={{ color: sel ? cssVar("var(--primary)") : color, weight: sel ? 3 : 1.5, fillColor: color, fillOpacity: 0.75 }}
            eventHandlers={{ click: () => onSelect?.(h) }}>
            <Popup>
              <strong>{h.name}</strong><br />Police-unit aggregate · 2025<br />
              Derived severity {h.score} ({levelFor(h.score)})<br />{h.accidents} accidents · {h.fatalities} fatalities<br />Approximate reference centre, not a crash site<br />Source: Karnataka Police report, Annexure 1
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

export interface MapRoute { id: string; path: Array<[number, number]>; level: "Low" | "Medium" | "High" | null; label: string }

export function RouteMap({ routes, selectedId, onSelect, start, end }: { routes: MapRoute[]; selectedId: string | null; onSelect: (id: string) => void; start: [number, number] | null; end: [number, number] | null }) {
  const all = routes.flatMap((r) => r.path);
  const pts = all.length ? all : [start, end].filter((p): p is [number, number] => p !== null);
  const pin = (label: string) => L.divIcon({ className: "", html: `<div style="background:var(--primary);color:var(--primary-foreground);font:600 11px sans-serif;padding:3px 7px;border-radius:999px;border:2px solid var(--card)">${label}</div>`, iconAnchor: [12, 12] });
  const ordered = [...routes].sort((a, b) => Number(a.id === selectedId) - Number(b.id === selectedId));
  return (
    <MapContainer center={[13.0, 77.0]} zoom={8} scrollWheelZoom className="h-full w-full rounded-xl">
      <TileLayer url={OSM} attribution={ATTR} />
      <FitBounds points={pts} />
      {ordered.map((r) => {
        const sel = r.id === selectedId;
        return (
          <Polyline key={r.id + (sel ? "-s" : "")} positions={r.path}
            pathOptions={{ color: cssVar(r.level ? RISK_COLORS[r.level] : "var(--primary)"), weight: sel ? 7 : 4, opacity: sel ? 0.95 : 0.45, dashArray: sel ? undefined : "6 8" }}
            eventHandlers={{ click: () => onSelect(r.id) }}>
            <Tooltip sticky>{r.label}</Tooltip>
          </Polyline>
        );
      })}
      {start && <Marker position={start} icon={pin("A")} />}
      {end && <Marker position={end} icon={pin("B")} />}
    </MapContainer>
  );
}
