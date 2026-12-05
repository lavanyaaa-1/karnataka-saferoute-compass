import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/head";
import { AnalyticsCharts } from "@/components/app/charts";
import { PageHeader, DemoNotice, DataSourceNotice } from "@/components/app/ui-bits";

export const Route = createFileRoute("/analytics")({
  head: () => pageHead("Verified Karnataka Accident Analytics 2025", "Official Karnataka Police 2025 monthly, weather and time-of-day accident counts with derived regional severity analysis."),
  component: () => (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <PageHeader eyebrow="Official report · 2025" title="Accident analytics" desc="Observed statewide counts from Karnataka Police tables; derived severity is shown separately." />
      <div className="mb-6"><DataSourceNotice /></div>
      <AnalyticsCharts />
      <div className="mt-6"><DemoNotice /></div>
    </div>
  ),
});
