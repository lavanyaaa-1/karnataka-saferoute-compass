import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Gauge, Map, Route as RouteIcon, BarChart3, ShieldCheck, CloudRain, Moon, HardHat, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOTSPOTS } from "@/lib/data";
import { TOTALS } from "@/lib/official-data";
import { DataSourceNotice } from "@/components/app/ui-bits";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () => pageHead("Advanced Road Accident Risk Prediction", "Predict accident risk for Karnataka roads and get safer route recommendations."),
  component: Home,
});

const FEATURES = [
  { icon: Gauge, title: "Risk Prediction", text: "Score any location from road, weather, traffic and time conditions.", to: "/predict" },
  { icon: Map, title: "Regional Severity Map", text: "Official police-unit totals with derived severity categories.", to: "/map" },
  { icon: RouteIcon, title: "Route Comparison", text: "Compare distance and travel time; route risk is not yet verified.", to: "/routes" },
  { icon: BarChart3, title: "Analytics", text: "Monthly trends, weather and time-of-day patterns at a glance.", to: "/analytics" },
] as const;

const TIPS = [
  { icon: CloudRain, title: "Slow down in rain", text: "Wet roads can reduce grip; allow extra braking distance." },
  { icon: Moon, title: "Beware of night driving", text: "Fatigue and poor lighting raise late-night risk." },
  { icon: HardHat, title: "Helmet & seatbelt", text: "They cut the chance of fatal injury dramatically." },
  { icon: Smartphone, title: "No phone at the wheel", text: "A two-second glance at 60 km/h covers 33 metres blind." },
];

function Home() {
  return (
    <div>
      <section className="bg-hero text-navy-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/20 px-3 py-1 text-xs text-navy-foreground/80"><ShieldCheck className="size-3.5" /> Karnataka road safety intelligence</p>
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">Advanced Road Accident Risk Prediction &amp; Safer Route Recommendation</h1>
            <p className="mt-5 max-w-xl text-base text-navy-foreground/75">Explore verified Karnataka Police 2025 accident statistics, estimate risk from road conditions, and compare routes by distance and travel time. Risk estimates are not validated predictions.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/dashboard">Get Started <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline" className="border-navy-foreground/30 bg-transparent text-navy-foreground hover:bg-navy-soft hover:text-navy-foreground"><Link to="/routes">Plan a safer route</Link></Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[[TOTALS.accidents.toLocaleString(), "Reported accidents · 2025"], [TOTALS.fatalities.toLocaleString(), "People killed · 2025"], [TOTALS.injuries.toLocaleString(), "People injured · 2025"], [HOTSPOTS.length, "Mapped police units"]].map(([v, l]) => (
              <div key={String(l)} className="rounded-xl border border-navy-foreground/15 bg-navy-soft/60 p-5">
                <p className="font-display text-3xl font-bold">{v}</p><p className="mt-1 text-sm text-navy-foreground/70">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pt-6"><DataSourceNotice /></div>
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-2xl font-bold">Everything you need for safer journeys</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link key={f.to} to={f.to} className="group rounded-xl border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-accent">
              <f.icon className="size-7 text-primary" />
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">Open <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <h2 className="text-2xl font-bold">Accident prevention awareness</h2>
          <p className="mt-1 text-sm text-muted-foreground">Most road crashes are preventable. A few habits make the biggest difference.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIPS.map((t) => (
              <div key={t.title} className="rounded-xl bg-muted p-5">
                <t.icon className="size-6 text-risk-high" />
                <h3 className="mt-3 font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
