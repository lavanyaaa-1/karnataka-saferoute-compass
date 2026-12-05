import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Loader2, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HOTSPOTS } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { predictRisk, validateInput, ROAD_TYPES, WEATHER_OPTS, TRAFFIC_OPTS, TIME_OPTS, SURFACE_OPTS, type RiskResult } from "@/lib/risk-model";
import { PageHeader, Panel, RiskBadge, DemoNotice, DataSourceNotice } from "@/components/app/ui-bits";

export const Route = createFileRoute("/predict")({
  head: () => pageHead("Karnataka Risk Analysis", "Demonstration road-condition risk estimates with optional verified 2025 Karnataka Police regional severity context."),
  component: Predict,
});

const selCls = "h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40";

function Select({ id, label, value, onChange, opts }: { id: string; label: string; value: string; onChange: (v: string) => void; opts: readonly string[] }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className={selCls} value={value} onChange={(e) => onChange(e.target.value)}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
    </div>
  );
}

function Predict() {
  const [f, setF] = useState({ location: "Silk Board Junction", lat: "12.9177", lng: "77.6238", roadType: "Urban Arterial", weather: "Rain", traffic: "Congested", timeOfDay: "Evening (16-20)", surface: "Wet", speedLimit: "50" });
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<RiskResult | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const pickPreset = (id: string) => {
    const h = HOTSPOTS.find((x) => x.id === id);
    if (!h) return;
    setF((p) => ({ ...p, location: h.name, lat: String(h.lat), lng: String(h.lng) }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input = { location: f.location, lat: parseFloat(f.lat), lng: parseFloat(f.lng), roadType: f.roadType, weather: f.weather, traffic: f.traffic, timeOfDay: f.timeOfDay, surface: f.surface, speedLimit: parseFloat(f.speedLimit) };
    const errs = validateInput(input);
    setErrors(errs);
    if (errs.length) { setResult(null); return; }
    setBusy(true);
    setTimeout(() => { setResult(predictRisk(input)); setBusy(false); }, 450);
  };

  const ring = result ? { High: "text-risk-high", Medium: "text-risk-medium", Low: "text-risk-low" }[result.level] : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Demonstration estimate · Official regional context" title="Accident risk analysis" desc="Road-condition estimates are not validated probabilities. A selected police unit adds 2025 aggregate severity context, not street-level accident history." />
      <div className="mb-6"><DataSourceNotice /></div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <Panel title="Road & conditions">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="preset">Police-unit reference centre (regional context)</Label>
              <select id="preset" className={selCls} defaultValue="" onChange={(e) => pickPreset(e.target.value)}>
                <option value="" disabled>Choose a police unit…</option>
                {HOTSPOTS.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5"><Label htmlFor="location">Location</Label><Input id="location" value={f.location} onChange={(e) => set("location")(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label htmlFor="lat">Latitude</Label><Input id="lat" inputMode="decimal" value={f.lat} onChange={(e) => set("lat")(e.target.value)} /></div>
              <div className="space-y-1.5"><Label htmlFor="lng">Longitude</Label><Input id="lng" inputMode="decimal" value={f.lng} onChange={(e) => set("lng")(e.target.value)} /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Select id="roadType" label="Road type" value={f.roadType} onChange={set("roadType")} opts={ROAD_TYPES} />
              <Select id="weather" label="Weather conditions" value={f.weather} onChange={set("weather")} opts={WEATHER_OPTS} />
              <Select id="traffic" label="Traffic density" value={f.traffic} onChange={set("traffic")} opts={TRAFFIC_OPTS} />
              <Select id="time" label="Time of day" value={f.timeOfDay} onChange={set("timeOfDay")} opts={TIME_OPTS} />
              <Select id="surface" label="Road surface condition" value={f.surface} onChange={set("surface")} opts={SURFACE_OPTS} />
              <div className="space-y-1.5"><Label htmlFor="speed">Speed limit (km/h)</Label><Input id="speed" type="number" value={f.speedLimit} onChange={(e) => set("speedLimit")(e.target.value)} /></div>
            </div>
            {errors.length > 0 && (
              <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="size-4" /> Please fix the following:</p>
                <ul className="mt-1 list-disc pl-6">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
              </div>
            )}
            <Button type="submit" className="w-full" size="lg" disabled={busy}>{busy ? <><Loader2 className="animate-spin" /> Calculating…</> : "Calculate risk"}</Button>
          </form>
        </Panel>
        <div className="space-y-6">
          {!result ? (
            <Panel><div className="grid min-h-72 place-items-center text-center text-sm text-muted-foreground"><div><ShieldCheck className="mx-auto mb-3 size-10 text-primary/40" />Fill in the form and press <b>Calculate risk</b> to see the result.</div></div></Panel>
          ) : (
            <>
              <Panel>
                <div className="flex flex-col items-center gap-5 sm:flex-row">
                  <div className={`relative grid size-36 shrink-0 place-items-center ${ring}`}>
                    <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90"><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--muted)" strokeWidth="3" /><circle cx="18" cy="18" r="15.9" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${result.score} 100`} strokeLinecap="round" /></svg>
                    <div className="text-center"><p data-testid="risk-score" className="font-display text-4xl font-bold">{result.score}</p><p className="text-xs text-muted-foreground">/ 100</p></div>
                  </div>
                  <div className="min-w-0 text-center sm:text-left">
                    <p className="flex items-center justify-center gap-1 text-sm text-muted-foreground sm:justify-start"><MapPin className="size-4" />{f.location}</p>
                    <p className="mt-2"><RiskBadge level={result.level} /></p>
                    <p className="mt-2 text-xs text-muted-foreground">{result.modelLabel}</p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                      <Button asChild size="sm" variant="outline"><Link to="/map">See on risk map</Link></Button>
                      <Button asChild size="sm" variant="outline"><Link to="/routes">Compare routes</Link></Button>
                    </div>
                  </div>
                </div>
              </Panel>
              <Panel title="Contributing factors">
                <ul className="space-y-2.5 text-sm">
                  {result.factors.map((x) => (
                    <li key={x.label}><div className="flex justify-between gap-2"><span className="min-w-0 text-muted-foreground">{x.label}</span><span className="shrink-0 font-semibold">+{x.points}</span></div>
                      <div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, x.points * 5)}%` }} /></div></li>
                  ))}
                </ul>
              </Panel>
              <Panel title="Safety recommendations">
                <ul className="space-y-2 text-sm">{result.recommendations.map((r) => <li key={r} className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-risk-low" />{r}</li>)}</ul>
              </Panel>
            </>
          )}
          <DemoNotice />
        </div>
      </div>
    </div>
  );
}
