import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { HOTSPOTS, levelFor, type Hotspot, type RiskLevel } from "@/lib/data";
import { OFFICIAL_SOURCE } from "@/lib/official-data";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { LazyRiskMap } from "@/components/app/lazy-maps";
import { PageHeader, Panel, RiskBadge, DataSourceNotice } from "@/components/app/ui-bits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/map")({
  head: () => pageHead("Karnataka Police-Unit Severity Map", "Verified 2025 police-unit accident totals at approximate reference centres, coloured by a derived severity index."),
  component: MapPage,
});

function MapPage() {
  const [filter, setFilter] = useState<RiskLevel | "All">("All");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Hotspot | null>(null);
  const list = useMemo(() => HOTSPOTS.filter((h) => (filter === "All" || levelFor(h.score) === filter) && (h.name + h.district).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.score - a.score), [filter, q]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Official aggregates · 2025" title="Regional accident severity map" desc="Markers represent approximate police-unit reference centres, not accident locations or official blackspots.">
        <div className="flex flex-wrap gap-2">
          {(["All", "High", "Medium", "Low"] as const).map((l) => (
            <Button key={l} size="sm" variant={filter === l ? "default" : "outline"} onClick={() => setFilter(l)}>{l}</Button>
          ))}
        </div>
      </PageHeader>
      <div className="mb-6"><DataSourceNotice /></div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="relative h-[460px] overflow-hidden rounded-xl border shadow-card lg:h-[640px]">
          <LazyRiskMap hotspots={list} selectedId={sel?.id ?? null} onSelect={setSel} focus={sel ? [sel.lat, sel.lng] : null} />
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg bg-card/95 p-3 text-xs shadow-card">
            {(["High", "Medium", "Low"] as const).map((l) => <p key={l} className="flex items-center gap-2"><span className={cn("size-3 rounded-full", { High: "bg-risk-high", Medium: "bg-risk-medium", Low: "bg-risk-low" }[l])} />{l} derived severity</p>)}
          </div>
        </div>
        <div className="space-y-4">
          {sel && (
            <Panel title={sel.name} action={<Button variant="ghost" size="sm" onClick={() => setSel(null)}>Clear</Button>}>
              <p className="mb-2 text-xs text-muted-foreground">2025 annual police-unit aggregate · app-derived category</p>
              <RiskBadge level={levelFor(sel.score)} />
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <dt className="text-muted-foreground">Period</dt><dd>Jan–Dec 2025</dd>
                <dt className="text-muted-foreground">Derived index</dt><dd className="font-semibold">{sel.score} / 100</dd>
                <dt className="text-muted-foreground">Accidents</dt><dd>{sel.accidents}</dd>
                <dt className="text-muted-foreground">Fatal crashes</dt><dd>{sel.fatalCases}</dd>
                <dt className="text-muted-foreground">Fatalities</dt><dd>{sel.fatalities}</dd>
                <dt className="text-muted-foreground">Injured people</dt><dd>{sel.injuries}</dd>
                <dt className="text-muted-foreground">Reference centre</dt><dd>{sel.lat.toFixed(3)}, {sel.lng.toFixed(3)} (approx.)</dd>
              </dl>
              <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">Index = min(100, round(200 × fatal crashes / all crashes)). No verified incident-level coordinates are available. <a className="text-primary underline" href={OFFICIAL_SOURCE.url} target="_blank" rel="noreferrer">Source: Annexure 1</a></p>
            </Panel>
          )}
          <Panel title={`Police units (${list.length})`}>
            <div className="relative mb-3"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input placeholder="Search locations…" className="pl-8" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <ul className="max-h-[420px] space-y-1 overflow-y-auto">
              {list.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No locations match your search.</li>}
              {list.map((h) => (
                <li key={h.id}><Button variant="ghost" onClick={() => setSel(h)} className={cn("grid h-auto w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-3 py-2 text-left text-sm", sel?.id === h.id && "bg-secondary")}>
                  <span className="min-w-0"><span className="block truncate font-medium">{h.name}</span><span className="text-xs text-muted-foreground">{h.accidents.toLocaleString()} reported crashes</span></span>
                  <span className={cn("rounded-md px-2 py-0.5 text-xs font-bold text-primary-foreground", { High: "bg-risk-high", Medium: "bg-risk-medium", Low: "bg-risk-low" }[levelFor(h.score)])}>{h.score}</span>
                </Button></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
