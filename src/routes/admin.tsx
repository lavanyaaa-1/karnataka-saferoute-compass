import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HOTSPOTS, RECORDS, levelFor } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { AnalyticsCharts } from "@/components/app/charts";
import { PageHeader, Panel, RiskBadge } from "@/components/app/ui-bits";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Admin Dashboard", "Administrator view of accident records, locations, risk classifications and analytics."),
  component: Admin,
});

const TABS = ["Accident records", "Locations", "Analytics"] as const;
const PAGE = 15;
const selCls = "h-9 rounded-md border border-input bg-card px-3 text-sm";

function Admin() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Accident records");
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState("All");
  const [sev, setSev] = useState("All");
  const [page, setPage] = useState(0);
  const rows = useMemo(() => RECORDS.filter((r) => (risk === "All" || r.risk === risk) && (sev === "All" || r.severity === sev) && `${r.id} ${r.location} ${r.district}`.toLowerCase().includes(q.toLowerCase())), [q, risk, sev]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const exportCsv = () => {
    const head = "id,date,location,district,weather,time,severity,vehicles,risk";
    const body = rows.map((r) => [r.id, r.date, `"${r.location}"`, `"${r.district}"`, r.weather, `"${r.time}"`, r.severity, r.vehicles, r.risk].join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`${head}\n${body}`], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "accident-records.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Module 7 · Administrator" title="Admin dashboard" desc="Review accident records, monitored locations, risk classifications and analytics." />
      <div className="mb-6 flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={cn("shrink-0 rounded-md px-4 py-2 text-sm font-medium", tab === t ? "bg-card shadow-card" : "text-muted-foreground hover:text-foreground")}>{t}</button>)}
      </div>
      {tab === "Accident records" && (
        <Panel>
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input aria-label="Search records" placeholder="Search by ID, location or district…" className="pl-8" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} /></div>
            <select aria-label="Risk filter" className={selCls} value={risk} onChange={(e) => { setRisk(e.target.value); setPage(0); }}>{["All", "High", "Medium", "Low"].map((o) => <option key={o} value={o}>{o === "All" ? "All risk levels" : `${o} risk`}</option>)}</select>
            <select aria-label="Severity filter" className={selCls} value={sev} onChange={(e) => { setSev(e.target.value); setPage(0); }}>{["All", "Minor", "Serious", "Fatal"].map((o) => <option key={o} value={o}>{o === "All" ? "All severities" : o}</option>)}</select>
            <Button variant="outline" onClick={exportCsv} disabled={!rows.length}><Download /> Export CSV</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead><tr className="border-b text-left text-xs uppercase text-muted-foreground">{["ID", "Date", "Location", "District", "Weather", "Time", "Severity", "Risk"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {rows.slice(cur * PAGE, cur * PAGE + PAGE).map((r) => (
                  <tr key={r.id} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-3 py-2 font-mono text-xs">{r.id}</td><td className="px-3 py-2">{r.date}</td><td className="px-3 py-2 font-medium">{r.location}</td><td className="px-3 py-2 text-muted-foreground">{r.district}</td>
                    <td className="px-3 py-2">{r.weather}</td><td className="px-3 py-2">{r.time}</td>
                    <td className={cn("px-3 py-2", r.severity === "Fatal" && "font-semibold text-risk-high")}>{r.severity}</td><td className="px-3 py-2"><RiskBadge level={r.risk} /></td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={8} className="py-10 text-center text-muted-foreground">No records match these filters.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{rows.length} records · page {cur + 1} of {pages}</span>
            <div className="flex gap-2"><Button size="sm" variant="outline" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</Button></div>
          </div>
        </Panel>
      )}
      {tab === "Locations" && (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead><tr className="border-b text-left text-xs uppercase text-muted-foreground">{["ID", "Location", "District", "Road type", "Coordinates", "Accidents", "Fatalities", "Score", "Class"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
              <tbody>{[...HOTSPOTS].sort((a, b) => b.score - a.score).map((h) => (
                <tr key={h.id} className="border-b last:border-0 hover:bg-muted/50"><td className="px-3 py-2 font-mono text-xs">{h.id}</td><td className="px-3 py-2 font-medium">{h.name}</td><td className="px-3 py-2">{h.district}</td><td className="px-3 py-2">{h.roadType}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{h.lat.toFixed(4)}, {h.lng.toFixed(4)}</td><td className="px-3 py-2">{h.accidents}</td><td className="px-3 py-2">{h.fatalities}</td><td className="px-3 py-2 font-semibold">{h.score}</td><td className="px-3 py-2"><RiskBadge level={levelFor(h.score)} /></td></tr>
              ))}</tbody>
            </table>
          </div>
        </Panel>
      )}
      {tab === "Analytics" && <AnalyticsCharts />}
    </div>
  );
}
