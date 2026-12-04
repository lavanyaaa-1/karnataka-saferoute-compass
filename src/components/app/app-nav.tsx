import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldAlert, Menu, X } from "lucide-react";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/predict", label: "Risk Prediction" },
  { to: "/map", label: "Risk Map" },
  { to: "/routes", label: "Safer Routes" },
  { to: "/analytics", label: "Analytics" },
  { to: "/admin", label: "Admin" },
] as const;

export function AppNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-navy-soft bg-navy text-navy-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2" onClick={() => setOpen(false)}>
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><ShieldAlert className="size-5" /></span>
          <span className="truncate font-display text-base font-bold">SafeRoute<span className="text-accent"> KA</span></span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: true }}
              className="rounded-md px-3 py-2 text-sm text-navy-foreground/75 transition-colors hover:bg-navy-soft hover:text-navy-foreground"
              activeProps={{ className: "bg-navy-soft text-navy-foreground font-semibold" }}>{l.label}</Link>
          ))}
        </nav>
        <button className="rounded-md p-2 hover:bg-navy-soft lg:hidden" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-navy-soft px-4 pb-4 lg:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} activeOptions={{ exact: true }} onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-2.5 text-sm text-navy-foreground/80 hover:bg-navy-soft"
              activeProps={{ className: "bg-navy-soft font-semibold text-navy-foreground" }}>{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function LoadingScreen() {
  const [show, setShow] = useState(true);
  const [fade, setFade] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setFade(true), 650);
    const t2 = setTimeout(() => setShow(false), 1050);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (!show) return null;
  return (
    <div data-testid="loading-screen" className={`fixed inset-0 z-[100] grid place-items-center bg-hero text-navy-foreground transition-opacity duration-400 ${fade ? "opacity-0" : "opacity-100"}`}>
      <div className="flex flex-col items-center gap-4">
        <span className="grid size-14 animate-pulse place-items-center rounded-2xl bg-accent text-accent-foreground"><ShieldAlert className="size-8" /></span>
        <p className="font-display text-lg font-bold">SafeRoute KA</p>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-navy-soft"><div className="h-full w-1/2 animate-pulse rounded-full bg-accent" /></div>
        <p className="text-xs text-navy-foreground/60">Loading road safety data…</p>
      </div>
    </div>
  );
}
