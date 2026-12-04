import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { AnalyticsCharts } from "@/components/app/charts";
import { PageHeader, DemoNotice } from "@/components/app/ui-bits";

export const Route = createFileRoute("/analytics")({
  head: () => pageHead("Analytics", "Accident trends by month, weather and time of day, and risk distribution across Karnataka."),
  component: () => (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Module 6" title="Accident analytics" desc="Patterns in the 2025 Karnataka sample dataset." />
      <AnalyticsCharts />
      <div className="mt-6"><DemoNotice /></div>
    </div>
  ),
});
