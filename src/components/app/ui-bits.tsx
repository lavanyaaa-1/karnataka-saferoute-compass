import type { ReactNode } from "react";
import type { RiskLevel } from "@/lib/data";
import { OFFICIAL_SOURCE } from "@/lib/official-data";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, desc, children }: { eyebrow: string; title: string; desc: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{desc}</p>
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, children, className, action }: { title?: string; children: ReactNode; className?: string; action?: ReactNode }) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-card", className)}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-card-foreground">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, tone = "navy", icon }: { label: string; value: string | number; hint?: string; tone?: "navy" | "high" | "medium" | "low"; icon?: ReactNode }) {
  const toneCls = { navy: "bg-primary text-primary-foreground", high: "bg-risk-high text-primary-foreground", medium: "bg-risk-medium text-accent-foreground", low: "bg-risk-low text-primary-foreground" }[tone];
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-3xl font-bold text-card-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn("grid size-10 shrink-0 place-items-center rounded-lg", toneCls)}>{icon}</div>
      </div>
    </div>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const cls = { High: "bg-risk-high/15 text-risk-high", Medium: "bg-risk-medium/20 text-foreground", Low: "bg-risk-low/15 text-risk-low" }[level];
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", cls)}><span className={cn("size-1.5 rounded-full", { High: "bg-risk-high", Medium: "bg-risk-medium", Low: "bg-risk-low" }[level])} />{level} Risk</span>;
}

export function DemoNotice() {
  return (
    <p className="rounded-lg border border-risk-medium/40 bg-risk-medium/10 px-3 py-2 text-xs text-foreground">
      Risk estimates are demonstration heuristics, not trained ML, official risk ratings or accident probabilities. Verified 2025 police-unit totals provide regional context only; they do not identify individual crash sites or prove a route is safe.
    </p>
  );
}

export function DataSourceNotice() {
  return (
    <div className="space-y-2 border-l-4 border-accent bg-muted px-4 py-3 text-xs text-muted-foreground">
      <p><a className="font-semibold text-primary underline" href={OFFICIAL_SOURCE.url} target="_blank" rel="noreferrer">{OFFICIAL_SOURCE.title}</a> · {OFFICIAL_SOURCE.publisher}</p>
      <p>Coverage: {OFFICIAL_SOURCE.period}. Checked {OFFICIAL_SOURCE.checkedOn}. Official aggregate tables, not incident-level records. The report tables take precedence over conflicting news summaries.</p>
      <p>2026: no official statewide dataset was verified in this update. Partial-year press figures are excluded; 2025 is not presented as live or 2026 data.</p>
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="grid h-full min-h-64 place-items-center rounded-xl bg-muted">
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <span className="size-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        {label}
      </div>
    </div>
  );
}
