import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ArrowDownUp, Clock, Loader2, Navigation, Ruler, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CITIES } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { findRoutes, type RouteOption } from "@/lib/routing";
import { LazyRouteMap } from "@/components/app/lazy-maps";
import { PageHeader, Panel, RiskBadge, DemoNotice } from "@/components/app/ui-bits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/routes")({
  head: () => pageHead("Safer Route Recommendation", "Compare alternative routes in Karnataka by accident risk, distance and travel time."),
  component: RoutesPage,
});

const selCls = "h-10 w-full rounded-md border border-input bg-card px-3 text-sm";
const names = Object.keys(CITIES);
const fmtTime = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`);

function RoutesPage() {
  const [from, setFrom] = useState("Bengaluru (Majestic)");
  const [to, setTo] = useState("Mysuru");
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const a = CITIES[from] ?? null, b = CITIES[to] ?? null;

  const search = async () => {
    setError(null); setNotice(null);
    if (!a || !b) { setError("Please choose both a starting location and a destination."); return; }
    if (from === to) { setError("Starting location and destination must be different."); return; }
    setBusy(true);
    try {
      const res = await findRoutes(a, b);
      setRoutes(res.routes);
      setSel(res.routes.find((r) => r.recommended)?.id ?? null);
      if (res.usedFallback) setNotice("The live road-routing service could not be reached, so approximate routes are shown. Try again later for road-accurate paths.");
    } catch {
      setError("Something went wrong while finding routes. Please try again.");
    } finally { setBusy(false); }
  };

  const best = routes.find((r) => r.recommended);
  const fastest = routes.length ? routes.reduce((x, r) => (r.durationMin < x.durationMin ? r : x), routes[0]!) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Module 5" title="Safer route recommendation" desc="Pick where you start and where you're going; we compare alternatives and recommend the safest sensible one." />
      <Panel>
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr_auto]">
          <div className="space-y-1.5"><Label htmlFor="from">Starting location</Label><select id="from" className={selCls} value={from} onChange={(e) => setFrom(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></div>
          <Button variant="ghost" size="icon" aria-label="Swap start and destination" onClick={() => { setFrom(to); setTo(from); }}><ArrowDownUp /></Button>
          <div className="space-y-1.5"><Label htmlFor="to">Destination</Label><select id="to" className={selCls} value={to} onChange={(e) => setTo(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></div>
          <Button size="lg" onClick={search} disabled={busy}>{busy ? <><Loader2 className="animate-spin" /> Finding routes…</> : <><Navigation /> Find routes</>}</Button>
        </div>
        {error && <p role="alert" className="mt-3 flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive"><AlertTriangle className="size-4" />{error}</p>}
        {notice && <p className="mt-3 rounded-lg bg-risk-medium/15 p-3 text-sm">{notice}</p>}
      </Panel>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="h-[440px] overflow-hidden rounded-xl border shadow-card lg:h-[600px]">
          <LazyRouteMap routes={routes.map((r) => ({ id: r.id, path: r.path, level: r.level, label: `${r.name}: risk ${r.risk}, ${r.distanceKm.toFixed(0)} km` }))} selectedId={sel} onSelect={setSel} start={a} end={b} />
        </div>
        <div className="space-y-3">
          {routes.length === 0 && !busy && <Panel><p className="py-10 text-center text-sm text-muted-foreground">Choose two places and press <b>Find routes</b> to compare alternatives.</p></Panel>}
          {busy && <Panel><p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Calculating routes and risk…</p></Panel>}
          {best && fastest && !busy && (
            <div className="rounded-xl bg-primary p-4 text-sm text-primary-foreground">
              <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-4" /> Recommended: {best.name}</p>
              <p className="mt-1 text-primary-foreground/80">{best.id === fastest.id ? "It is also the fastest option — best of both." : `Risk ${fastest.risk - best.risk > 0 ? `${fastest.risk - best.risk} points lower` : "comparable"} than the fastest route, for ${fmtTime(Math.max(0, best.durationMin - fastest.durationMin))} extra.`}</p>
            </div>
          )}
          {!busy && routes.map((r) => (
            <button key={r.id} onClick={() => setSel(r.id)} data-testid="route-card" className={cn("w-full rounded-xl border bg-card p-4 text-left shadow-card transition", sel === r.id ? "border-primary ring-3 ring-primary/20" : "hover:border-accent")}>
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-semibold">{r.name}{r.recommended && <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground"><Star className="size-3" />Safest pick</span>}</p>
                <RiskBadge level={r.level} />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <div><p className="text-xs text-muted-foreground">Risk</p><p className="font-semibold">{r.risk}/100</p></div>
                <div><p className="flex items-center gap-1 text-xs text-muted-foreground"><Ruler className="size-3" />Distance</p><p className="font-semibold">{r.distanceKm.toFixed(1)} km</p></div>
                <div><p className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3" />Time</p><p className="font-semibold">{fmtTime(r.durationMin)}</p></div>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{r.hotspots.length ? `Passes ${r.hotspots.length} hotspot${r.hotspots.length > 1 ? "s" : ""}: ${r.hotspots.slice(0, 3).join(", ")}${r.hotspots.length > 3 ? "…" : ""}` : "No known hotspots along this route."}</p>
            </button>
          ))}
          {routes.length > 0 && <p className="text-xs text-muted-foreground">Recommendation weighs risk 60%, extra distance 25% and extra time 15%.</p>}
          <DemoNotice />
        </div>
      </div>
    </div>
  );
}
