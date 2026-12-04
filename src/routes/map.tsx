import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { HOTSPOTS, RECORDS, levelFor, type Hotspot, type RiskLevel } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { LazyRiskMap } from "@/components/app/lazy-maps";
import { PageHeader, Panel, RiskBadge } from "@/components/app/ui-bits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/map")({
  head: () => pageHead("Interactive Accident Risk Map", "Accident-prone locations across Karnataka, coloured by risk level."),
  component: MapPage,
});

function MapPage() {
  const [filter, setFilter] = useState<RiskLevel | "All">("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Hotspot | null>(null);
  const list = useMemo(() => HOTSPOTS.filter((h) => (filter === "All" || levelFor(h.score) === filter) && (h.name + h.district).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.score - a.score), [filter, q]);
  const recent = sel ? RECORDS.filter((r) => r.locationId === sel.id).slice(0, 4) : [];
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Module 4" title="Interactive accident risk map" desc="Click a marker or a location in the list to see its risk details.">
        <div className="flex flex-wrap gap-2">
          {(["All", "High", "Medium", "Low"] as const).map((l) => (
            <button key={l} onClick={() => setFilter(l)} className={cn("rounded-full border px-3 py-1.5 text-sm", filter === l ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>{l}</button>
          ))}
        </div>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="relative h-[460px] overflow-hidden rounded-xl border shadow-card lg:h-[640px]">
          <LazyRiskMap hotspots={list} selectedId={sel?.id ?? null} onSelect={setSel} focus={sel ? [sel.lat, sel.lng] : null} />
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg bg-card/95 p-3 text-xs shadow-card">
            {(["High", "Medium", "Low"] as const).map((l) => <p key={l} className="flex items-center gap-2"><span className={cn("size-3 rounded-full", { High: "bg-risk-high", Medium: "bg-risk-medium", Low: "bg-risk-low" }[l])} />{l} risk</p>)}
          </div>
        </div>
        <div className="space-y-4">
          {sel && (
            <Panel title={sel.name} action={<button className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setSel(null)}>Clear</button>}>
              <RiskBadge level={levelFor(sel.score)} />
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <dt className="text-muted-foreground">District</dt><dd>{sel.district}</dd>
                <dt className="text-muted-foreground">Road type</dt><dd>{sel.roadType}</dd>
                <dt className="text-muted-foreground">Risk score</dt><dd className="font-semibold">{sel.score} / 100</dd>
                <dt className="text-muted-foreground">Accidents</dt><dd>{sel.accidents}</dd>
                <dt className="text-muted-foreground">Fatalities</dt><dd>{sel.fatalities}</dd>
                <dt className="text-muted-foreground">Coordinates</dt><dd>{sel.lat.toFixed(3)}, {sel.lng.toFixed(3)}</dd>
              </dl>
              {recent.length > 0 && <div className="mt-3 border-t pt-3 text-xs"><p className="mb-1 font-semibold">Recent records</p>{recent.map((r) => <p key={r.id} className="text-muted-foreground">{r.date} · {r.severity} · {r.weather}</p>)}</div>}
            </Panel>
          )}
          <Panel title={`Locations (${list.length})`}>
            <div className="relative mb-3"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input placeholder="Search locations…" className="pl-8" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <ul className="max-h-[420px] space-y-1 overflow-y-auto">
              {list.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No locations match your search.</li>}
              {list.map((h) => (
                <li key={h.id}><button onClick={() => setSel(h)} className={cn("grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted", sel?.id === h.id && "bg-secondary")}>
                  <span className="min-w-0"><span className="block truncate font-medium">{h.name}</span><span className="text-xs text-muted-foreground">{h.district}</span></span>
                  <span className={cn("rounded-md px-2 py-0.5 text-xs font-bold text-primary-foreground", { High: "bg-risk-high", Medium: "bg-risk-medium", Low: "bg-risk-low" }[levelFor(h.score)])}>{h.score}</span>
                </button></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
