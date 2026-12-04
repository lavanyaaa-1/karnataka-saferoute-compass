import { lazy, Suspense, type ComponentProps } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Spinner } from "./ui-bits";

const RiskMapL = lazy(() => import("./maps").then((m) => ({ default: m.RiskMap })));
const RouteMapL = lazy(() => import("./maps").then((m) => ({ default: m.RouteMap })));

export type { MapRoute } from "./maps";

export function LazyRiskMap(props: ComponentProps<typeof RiskMapL>) {
  const fb = <Spinner label="Loading map…" />;
  return <ClientOnly fallback={fb}><Suspense fallback={fb}><RiskMapL {...props} /></Suspense></ClientOnly>;
}
export function LazyRouteMap(props: ComponentProps<typeof RouteMapL>) {
  const fb = <Spinner label="Loading map…" />;
  return <ClientOnly fallback={fb}><Suspense fallback={fb}><RouteMapL {...props} /></Suspense></ClientOnly>;
}
