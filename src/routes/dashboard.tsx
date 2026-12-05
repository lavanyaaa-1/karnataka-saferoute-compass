import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, AlertTriangle, AlertCircle, CheckCircle2, Users, HeartPulse, MapPin } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { HOTSPOTS, levelFor, countBy } from "@/lib/data";
import { MONTHLY, TOTALS, WEATHER_COUNTS, TIME_COUNTS } from "@/lib/official-data";
import { pageHead } from "@/lib/head";
import { PageHeader, Panel, RiskBadge, StatCard, DemoNotice, DataSourceNotice } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/dashboard")({
  head: () => pageHead("Karnataka 2025 Road Safety Dashboard", "Verified Karnataka Police 2025 accident totals, monthly trends and regional severity analysis."),
  component: Dashboard,
});

function Dashboard() {
  const lv = countBy(HOTSPOTS, (h) => levelFor(h.score));
  const rainy = WEATHER_COUNTS.find((w) => w.name === "Rainy")?.accidents ?? 0;
  const night = TIME_COUNTS.filter((t) => ["18–21", "21–24", "00–03", "03–06"].includes(t.name)).reduce((n, t) => n + t.accidents, 0);
  const top = [...HOTSPOTS].sort((a, b) => b.score - a.score).slice(0, 6);
  const pct = (n: number) => `${((n / TOTALS.accidents) * 100).toFixed(1)}%`;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Official data · Full year 2025" title="Road safety overview" desc="Karnataka Police annual report: observed accidents, deaths and injuries across the state.">
        <Button asChild><Link to="/predict">Estimate a location's risk</Link></Button>
      </PageHeader>
      <div className="mb-6"><DataSourceNotice /></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Reported road accidents" value={TOTALS.accidents.toLocaleString()} hint="Jan–Dec 2025 · Annexure 1" icon={<Activity className="size-5" />} />
        <StatCard label="People killed" value={TOTALS.fatalities.toLocaleString()} hint="Deaths, not fatal accident count" tone="high" icon={<Users className="size-5" />} />
        <StatCard label="People injured" value={TOTALS.injuries.toLocaleString()} hint="Official annual total" tone="medium" icon={<HeartPulse className="size-5" />} />
        <StatCard label="Mapped police units" value={HOTSPOTS.length} hint="Railways included in totals, not mapped" icon={<MapPin className="size-5" />} />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="High severity units" value={lv["High"] ?? 0} hint="Derived index ≥ 65 · not official risk" tone="high" icon={<AlertTriangle className="size-5" />} />
        <StatCard label="Medium severity units" value={lv["Medium"] ?? 0} hint="Derived index 40–64" tone="medium" icon={<AlertCircle className="size-5" />} />
        <StatCard label="Low severity units" value={lv["Low"] ?? 0} hint="Derived index < 40 · not proof of safety" tone="low" icon={<CheckCircle2 className="size-5" />} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Monthly accidents and deaths · 2025" className="lg:col-span-2">
          <div className="h-72"><ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MONTHLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip />
              <Area type="monotone" dataKey="accidents" name="Accidents" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.12} strokeWidth={2} />
              <Area type="monotone" dataKey="fatalities" name="People killed" stroke="var(--chart-4)" fill="var(--chart-4)" fillOpacity={0.12} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer></div>
          <p className="mt-2 text-xs text-muted-foreground">Source: Table 6.2. Deaths can exceed fatal crashes because a crash may kill multiple people.</p>
        </Panel>
        <Panel title="Share of reported crashes">
          <ul className="space-y-4 text-sm">
            {[["Fatal crashes", TOTALS.fatalCases], ["Grievous injury crashes", TOTALS.grievousCases], ["Rainy weather", rainy], ["18:00–06:00", night]].map(([label, count]) => {
              const n = Number(count);
              return <li key={String(label)}><div className="flex flex-wrap justify-between gap-1"><span className="text-muted-foreground">{label}</span><span className="font-semibold">{n.toLocaleString()} · {pct(n)}</span></div><progress aria-label={String(label)} value={n} max={TOTALS.accidents} className="mt-1.5 h-2 w-full accent-primary" /></li>;
            })}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Annexure 7; Tables 3.8 &amp; 6.3. Counts are not per-trip risk; exposure denominators are unavailable.</p>
        </Panel>
      </div>
      <Panel title="Highest derived regional severity" className="mt-6" action={<Button asChild variant="link" size="sm"><Link to="/map">View map →</Link></Button>}>
        <p className="mb-4 text-xs text-muted-foreground">Index = 2 × fatal crashes as a percentage of all reported crashes (capped at 100). App-defined categories, not official blackspots or street-level risk.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((h) => <div key={h.id} className="rounded-lg border p-4"><div className="flex flex-wrap items-start justify-between gap-2"><p className="min-w-0 font-semibold">{h.name}</p><RiskBadge level={levelFor(h.score)} /></div><p className="mt-1 text-xs text-muted-foreground">Police-unit aggregate · 2025</p><p className="mt-2 text-sm">Index <b>{h.score}</b> · {h.accidents.toLocaleString()} crashes · {h.fatalities} deaths</p></div>)}
        </div>
      </Panel>
      <div className="mt-6"><DemoNotice /></div>
    </div>
  );
}
