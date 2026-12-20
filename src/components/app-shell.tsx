import { Link } from "@tanstack/react-router";
import { Car, Gauge, Receipt } from "lucide-react";
import type { ReactNode } from "react";
import { AccountControl } from "@/components/account-control";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { reloadGarage, useGarageSession } from "@/lib/garage-store";
import { useI18n } from "@/lib/i18n";

const NAV = [
  { to: "/dashboard", key: "nav.dashboard", icon: Gauge },
  { to: "/vehicles", key: "nav.vehicles", icon: Car },
  { to: "/expenses", key: "nav.expenses", icon: Receipt },
] as const;

const linkClass =
  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const activeClass = "bg-accent text-accent-foreground";

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const { t } = useI18n();
  const session = useGarageSession();
  const ready = hydrated && session.ready && !session.loading;

  const nav = NAV.map((item) => (
    <Link key={item.to} to={item.to} className={linkClass} activeProps={{ className: activeClass }}>
      <item.icon className="size-4 shrink-0" aria-hidden="true" />
      {t(item.key)}
    </Link>
  ));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <Logo />
            <span className="font-display text-lg font-bold tracking-tight">AutoTrack</span>
          </Link>
          <nav className="ml-6 hidden gap-1 md:flex">{nav}</nav>
          <div className="ml-auto flex items-center gap-2">
            <LanguageSwitch />
            <AccountControl />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t px-2 py-1 md:hidden">{nav}</nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        {ready && session.failed ? (
          <div role="alert" className="rounded-lg border border-dashed p-6">
            <p className="font-medium text-destructive">{t("err.load")}</p>
            <Button variant="outline" className="mt-4" onClick={reloadGarage}>
              {t("common.retry")}
            </Button>
          </div>
        ) : ready ? (
          children
        ) : (
          <div className="space-y-4" aria-hidden="true">
            <div className="h-9 w-48 animate-pulse rounded-md bg-muted" />
            <div className="h-40 animate-pulse rounded-lg bg-muted" />
          </div>
        )}
      </main>
    </div>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <h1 className="min-w-0 truncate text-3xl font-bold">{title}</h1>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}
