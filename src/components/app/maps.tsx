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
      <FlyTo center={focus ?? null} zoom={12} />
      {hotspots.map((h) => {
        const color = cssVar(RISK_COLORS[levelFor(h.score)]);
        const sel = h.id === selectedId;
        return (
          <CircleMarker key={h.id} center={[h.lat, h.lng]} radius={sel ? 14 : 6 + h.score / 14}
            pathOptions={{ color: sel ? "#0b1840" : color, weight: sel ? 3 : 1.5, fillColor: color, fillOpacity: 0.75 }}
            eventHandlers={{ click: () => onSelect?.(h) }}>
            <Popup>
              <strong>{h.name}</strong><br />{h.district} · {h.roadType}<br />
              Risk score {h.score} ({levelFor(h.score)})<br />{h.accidents} accidents · {h.fatalities} fatalities
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}

export interface MapRoute { id: string; path: Array<[number, number]>; level: "Low" | "Medium" | "High"; label: string }

export function RouteMap({ routes, selectedId, onSelect, start, end }: { routes: MapRoute[]; selectedId: string | null; onSelect: (id: string) => void; start: [number, number] | null; end: [number, number] | null }) {
  const all = routes.flatMap((r) => r.path);
  const pts = all.length ? all : [start, end].filter((p): p is [number, number] => p !== null);
  const pin = (label: string) => L.divIcon({ className: "", html: `<div style="background:#0b1840;color:#fff;font:600 11px Inter;padding:3px 7px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3)">${label}</div>`, iconAnchor: [12, 12] });
  const ordered = [...routes].sort((a) => (a.id === selectedId ? 1 : -1));
  return (
    <MapContainer center={[13.0, 77.0]} zoom={8} scrollWheelZoom className="h-full w-full rounded-xl">
      <TileLayer url={OSM} attribution={ATTR} />
      <FitBounds points={pts} />
      {HOTSPOTS.map((h) => (
        <CircleMarker key={h.id} center={[h.lat, h.lng]} radius={5} pathOptions={{ color: cssVar(RISK_COLORS[levelFor(h.score)]), fillOpacity: 0.6, weight: 1 }}>
          <Tooltip>{h.name} · risk {h.score}</Tooltip>
        </CircleMarker>
      ))}
      {ordered.map((r) => {
        const sel = r.id === selectedId;
        return (
          <Polyline key={r.id + (sel ? "-s" : "")} positions={r.path}
            pathOptions={{ color: cssVar(RISK_COLORS[r.level]), weight: sel ? 7 : 4, opacity: sel ? 0.95 : 0.45, dashArray: sel ? undefined : "6 8" }}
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
