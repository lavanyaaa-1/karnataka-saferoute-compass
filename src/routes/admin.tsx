import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { levelFor } from "@/lib/data";
import { OFFICIAL_SOURCE, POLICE_UNITS, regionalSeverityIndex } from "@/lib/official-data";
import { pageHead } from "@/lib/head";
import { AnalyticsCharts } from "@/components/app/charts";
import { PageHeader, Panel, RiskBadge, DataSourceNotice } from "@/components/app/ui-bits";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Official Accident Data Review", "Review and export source-linked Karnataka Police 2025 police-unit aggregates and derived severity indices."),
  component: Admin,
});
const TABS = ["Official aggregates", "Analytics"] as const;
const PAGE = 15;
function Admin() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Official aggregates");
  const [q, setQ] = useState("");
  const [risk, setRisk] = useState("All");
  const [page, setPage] = useState(0);
  const rows = useMemo(() => POLICE_UNITS.filter((u) => (risk === "All" || levelFor(regionalSeverityIndex(u.fatalCases, u.accidents)) === risk) && `${u.id} ${u.name}`.toLowerCase().includes(q.toLowerCase())), [q, risk]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const exportCsv = () => {
    const quote = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
    const head = "unit_id,police_unit,period,accidents,fatal_crashes,nonfatal_crashes,people_killed,people_injured,derived_severity_index,source_url,source_table";
    const body = rows.map((u) => [u.id, u.name, "2025-01-01 / 2025-12-31", u.accidents, u.fatalCases, u.nonFatalCases, u.fatalities, u.injuries, regionalSeverityIndex(u.fatalCases, u.accidents), OFFICIAL_SOURCE.url, "Annexure 1"].map(quote).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`${head}\n${body}`], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "karnataka-official-2025-aggregates.csv"; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Data review · 2025" title="Official accident data" desc="38 reporting units, including Karnataka Railways. Each row is an annual aggregate, not an individual accident." />
      <div className="mb-6"><DataSourceNotice /></div>
      <div className="mb-6 flex gap-2" role="tablist" aria-label="Data views">{TABS.map((t) => <Button key={t} role="tab" aria-selected={tab === t} variant={tab === t ? "default" : "outline"} onClick={() => setTab(t)}>{t}</Button>)}</div>
      {tab === "Official aggregates" && <Panel>
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input aria-label="Search records" placeholder="Search police units…" className="pl-8" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} /></div>
          <select aria-label="Severity index filter" className="h-9 rounded-md border border-input bg-card px-3 text-sm" value={risk} onChange={(e) => { setRisk(e.target.value); setPage(0); }}>{["All", "High", "Medium", "Low"].map((o) => <option key={o} value={o}>{o === "All" ? "All derived severity levels" : `${o} severity`}</option>)}</select>
          <Button variant="outline" onClick={exportCsv} disabled={!rows.length}><Download /> Export CSV</Button>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[880px] text-sm">
          <thead><tr className="border-b text-left text-xs uppercase text-muted-foreground">{["Unit", "Accidents", "Fatal crashes", "Nonfatal crashes", "People killed", "People injured", "Derived index", "Category"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
          <tbody>{rows.slice(cur * PAGE, cur * PAGE + PAGE).map((u) => {
            const score = regionalSeverityIndex(u.fatalCases, u.accidents);
            return <tr key={u.id} className="border-b last:border-0 hover:bg-muted/50"><td className="px-3 py-2 font-medium">{u.name}</td>{[u.accidents, u.fatalCases, u.nonFatalCases, u.fatalities, u.injuries, score].map((n, i) => <td key={i} className="px-3 py-2 tabular-nums">{n.toLocaleString()}</td>)}<td className="px-3 py-2"><RiskBadge level={levelFor(score)} /></td></tr>;
          })}{rows.length === 0 && <tr><td colSpan={8} className="py-10 text-center text-muted-foreground">No units match these filters.</td></tr>}</tbody>
        </table></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span className="text-muted-foreground">{rows.length} aggregate rows · page {cur + 1} of {pages}</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</Button></div></div>
        <p className="mt-4 text-xs text-muted-foreground">Source: Annexure 1, report page 46. Index = twice the fatal-crash percentage, capped at 100. Categories are derived, not official police classifications.</p>
      </Panel>}
      {tab === "Analytics" && <AnalyticsCharts />}
    </div>
  );
}
