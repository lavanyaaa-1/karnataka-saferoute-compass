import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { HOTSPOTS, MONTHS, RECORDS, TIMES, WEATHER, countBy, levelFor, RISK_COLORS, type AccidentRecord } from "@/lib/data";
import { Panel } from "./ui-bits";

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export function AnalyticsCharts({ records = RECORDS }: { records?: AccidentRecord[] }) {
  const monthly = MONTHS.map((m, i) => {
    const r = records.filter((x) => x.month === i);
    return { month: m, Total: r.length, Serious: r.filter((x) => x.severity === "Serious").length, Fatal: r.filter((x) => x.severity === "Fatal").length };
  });
  const w = countBy(records, (r) => r.weather);
  const weather = WEATHER.map((k) => ({ name: k, value: w[k] ?? 0 }));
  const t = countBy(records, (r) => r.time);
  const times = TIMES.map((k) => ({ name: k.split(" (")[0] ?? k, value: t[k] ?? 0 }));
  const lv = countBy(HOTSPOTS, (h) => levelFor(h.score));
  const dist = (["High", "Medium", "Low"] as const).map((k) => ({ name: `${k} risk`, value: lv[k] ?? 0, fill: RISK_COLORS[k] }));
  const top = [...HOTSPOTS].sort((a, b) => b.score - a.score).slice(0, 10).map((h) => ({ name: h.name.length > 22 ? `${h.name.slice(0, 20)}…` : h.name, score: h.score, fill: RISK_COLORS[levelFor(h.score)] }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Accident trends by month" className="lg:col-span-2">
        <div className="h-72"><ResponsiveContainer><LineChart data={monthly}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Legend />
          <Line dataKey="Total" stroke="var(--chart-1)" strokeWidth={2.5} /><Line dataKey="Serious" stroke="var(--chart-3)" strokeWidth={2} /><Line dataKey="Fatal" stroke="var(--chart-4)" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Accidents by weather conditions">
        <div className="h-72"><ResponsiveContainer><BarChart data={weather}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><Tooltip />
          <Bar dataKey="value" name="Accidents" radius={[6, 6, 0, 0]}>{weather.map((_, i) => <Cell key={i} fill={PALETTE[i % 5]} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Accidents by time of day">
        <div className="h-72"><ResponsiveContainer><PieChart><Tooltip /><Legend />
          <Pie data={times} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>{times.map((_, i) => <Cell key={i} fill={PALETTE[i % 5]} />)}</Pie></PieChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Risk distribution of locations">
        <div className="h-72"><ResponsiveContainer><PieChart><Tooltip /><Legend />
          <Pie data={dist} dataKey="value" nameKey="name" outerRadius={95} label>{dist.map((d) => <Cell key={d.name} fill={d.fill} />)}</Pie></PieChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="High-risk road locations (top 10)">
        <div className="h-72"><ResponsiveContainer><BarChart data={top} layout="vertical" margin={{ left: 10 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis type="number" domain={[0, 100]} fontSize={11} /><YAxis type="category" dataKey="name" width={140} fontSize={11} /><Tooltip />
          <Bar dataKey="score" name="Risk score" radius={[0, 6, 6, 0]}>{top.map((d) => <Cell key={d.name} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
      </Panel>
    </div>
  );
}
