import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { HOTSPOTS, countBy, levelFor, RISK_COLORS } from "@/lib/data";
import { MONTHLY, WEATHER_COUNTS, TIME_COUNTS } from "@/lib/official-data";
import { Panel } from "./ui-bits";

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
export function AnalyticsCharts() {
  const levels = countBy(HOTSPOTS, (h) => levelFor(h.score));
  const dist = (["High", "Medium", "Low"] as const).map((k) => ({ name: `${k} severity`, value: levels[k] ?? 0, fill: RISK_COLORS[k] }));
  const top = [...HOTSPOTS].sort((a, b) => b.score - a.score).slice(0, 10).map((h) => ({ name: h.name, score: h.score, fill: RISK_COLORS[levelFor(h.score)] }));
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Monthly accidents and deaths · Table 6.2" className="lg:col-span-2">
        <div className="h-72"><ResponsiveContainer><LineChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Legend />
          <Line dataKey="accidents" name="Accidents" stroke="var(--chart-1)" strokeWidth={2.5} /><Line dataKey="fatalities" name="People killed" stroke="var(--chart-4)" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Accidents by weather · Table 3.8">
        <div className="h-72"><ResponsiveContainer><BarChart data={WEATHER_COUNTS}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" fontSize={10} interval={0} /><YAxis fontSize={12} /><Tooltip />
          <Bar dataKey="accidents" name="Accidents" radius={[6, 6, 0, 0]}>{WEATHER_COUNTS.map((w, i) => <Cell key={w.name} fill={PALETTE[i % PALETTE.length]} />)}</Bar></BarChart></ResponsiveContainer></div>
        <p className="mt-2 text-xs text-muted-foreground">Observed counts, not weather-adjusted crash probabilities.</p>
      </Panel>
      <Panel title="Accidents by time · Table 6.3">
        <div className="h-80"><ResponsiveContainer><PieChart><Tooltip /><Legend />
          <Pie data={TIME_COUNTS} dataKey="accidents" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={1}>{TIME_COUNTS.map((t, i) => <Cell key={t.name} fill={PALETTE[i % PALETTE.length]} />)}</Pie></PieChart></ResponsiveContainer></div>
        <p className="mt-2 text-xs text-muted-foreground">24-hour intervals; all 197 unknown-time crashes are retained.</p>
      </Panel>
      <Panel title="Derived severity distribution · 37 mapped units">
        <div className="h-72"><ResponsiveContainer><PieChart><Tooltip /><Legend />
          <Pie data={dist} dataKey="value" nameKey="name" outerRadius={95} label>{dist.map((d) => <Cell key={d.name} fill={d.fill} />)}</Pie></PieChart></ResponsiveContainer></div>
        <p className="mt-2 text-xs text-muted-foreground">Index = min(100, round(200 × fatal crashes / all crashes)); High ≥ 65, Medium 40–64, Low &lt; 40. Categories are app-defined, not police ratings.</p>
      </Panel>
      <Panel title="Highest regional severity indices · top 10">
        <div className="h-80"><ResponsiveContainer><BarChart data={top} layout="vertical" margin={{ left: 0 }}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis type="number" domain={[0, 100]} fontSize={11} /><YAxis type="category" dataKey="name" width={120} fontSize={10} /><Tooltip />
          <Bar dataKey="score" name="Derived severity index" radius={[0, 6, 6, 0]}>{top.map((d) => <Cell key={d.name} fill={d.fill} />)}</Bar></BarChart></ResponsiveContainer></div>
        <p className="mt-2 text-xs text-muted-foreground">Based on Annexure 1 police-unit aggregates, not individual roads or accident sites.</p>
      </Panel>
    </div>
  );
}
