import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { HOTSPOTS, MONTHS, RECORDS, levelFor, countBy } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel, RiskBadge, StatCard, DemoNotice } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => pageHead("Dashboard", "Overview of accident records and risk levels across Karnataka."),
  component: Dashboard,
});

function Dashboard() {
  const lv = countBy(HOTSPOTS, (h) => levelFor(h.score));
  const trend = MONTHS.map((m, i) => {
    const r = RECORDS.filter((x) => x.month === i);
    return { month: m, accidents: r.length, fatal: r.filter((x) => x.severity === "Fatal").length };
  });
  const fatal = RECORDS.filter((r) => r.severity === "Fatal").length;
  const serious = RECORDS.filter((r) => r.severity === "Serious").length;
  const rainy = RECORDS.filter((r) => r.weather.includes("Rain")).length;
  const night = RECORDS.filter((r) => r.time.includes("Night")).length;
  const top = [...HOTSPOTS].sort((a, b) => b.score - a.score).slice(0, 6);
  const pct = (n: number) => `${Math.round((n / RECORDS.length) * 100)}%`;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="User dashboard" title="Road safety overview" desc="Live summary of the 2025 sample dataset for Karnataka.">
        <Button asChild><Link to="/predict">Predict a location's risk</Link></Button>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total accident records" value={RECORDS.length.toLocaleString()} hint="Jan–Dec 2025 (sample)" icon={<Activity className="size-5" />} />
        <StatCard label="High-risk locations" value={lv["High"] ?? 0} hint="Score ≥ 65" tone="high" icon={<AlertTriangle className="size-5" />} />
        <StatCard label="Medium-risk locations" value={lv["Medium"] ?? 0} hint="Score 40–64" tone="medium" icon={<AlertCircle className="size-5" />} />
        <StatCard label="Low-risk locations" value={lv["Low"] ?? 0} hint="Score < 40" tone="low" icon={<CheckCircle2 className="size-5" />} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Accident trend (2025)" className="lg:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="accidents" name="Accidents" stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
                <Area type="monotone" dataKey="fatal" name="Fatal" stroke="var(--chart-4)" fill="var(--chart-4)" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Road safety statistics">
          <ul className="space-y-4 text-sm">
            {[["Fatal accidents", fatal, pct(fatal)], ["Serious injury accidents", serious, pct(serious)], ["During rain", rainy, pct(rainy)], ["At night / late night", night, pct(night)]].map(([l, n, p]) => (
              <li key={String(l)}>
                <div className="flex justify-between"><span className="text-muted-foreground">{l}</span><span className="font-semibold">{n} · {p}</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: String(p) }} /></div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <Panel title="Most dangerous locations" className="mt-6" action={<Link to="/map" className="text-sm font-medium text-primary">View on map →</Link>}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((h) => (
            <div key={h.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-2"><p className="min-w-0 font-semibold">{h.name}</p><RiskBadge level={levelFor(h.score)} /></div>
              <p className="mt-1 text-xs text-muted-foreground">{h.district} · {h.roadType}</p>
              <p className="mt-2 text-sm">Score <b>{h.score}</b> · {h.accidents} accidents · {h.fatalities} deaths</p>
            </div>
          ))}
        </div>
      </Panel>
      <div className="mt-6"><DemoNotice /></div>
    </div>
  );
}
