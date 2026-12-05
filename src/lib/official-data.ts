import snapshot from "./official-2025.json";

// Curated primary-source snapshot; aggregates, never individual crash records.
export const OFFICIAL_SOURCE = snapshot.source;
export const TOTALS = snapshot.totals;
export const POLICE_UNITS = snapshot.units;
export const MONTHLY = snapshot.monthly;
export const WEATHER_COUNTS = snapshot.weather;
export const TIME_COUNTS = snapshot.times;

// App-defined severity index, not a police risk rating or crash probability.
// Twice the percentage of reported crashes that were fatal, capped at 100.
export function regionalSeverityIndex(fatalCases: number, accidents: number): number {
  if (accidents <= 0) return 0;
  return Math.min(100, Math.round((fatalCases / accidents) * 200));
}