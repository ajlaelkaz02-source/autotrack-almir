import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Car, Receipt, Wrench } from "lucide-react";
import { AccountControl } from "@/components/account-control";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { Plate } from "@/components/plate";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { formatDate, formatKm, formatMoney } from "@/lib/format";
import { currentMileage, EXAMPLE_GARAGE, sortByDateDesc, totalCost } from "@/lib/garage";
import { categoryKey, useI18n } from "@/lib/i18n";

const title = "AutoTrack — evidencija održavanja vozila";
const description =
  "Vodite evidenciju vozila, servisa, kilometraže i troškova održavanja u KM. Vehicle maintenance log for car owners in Bosnia and Herzegovina, in Bosnian and English.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t, lang } = useI18n();
  const auth = useAuth();
  const car = EXAMPLE_GARAGE.vehicles[0];
  const carRecords = sortByDateDesc(
    EXAMPLE_GARAGE.records.filter((r) => r.vehicleId === car?.id),
  );

  const features = [
    { icon: Car, title: t("home.f1.title"), text: t("home.f1.text") },
    { icon: Wrench, title: t("home.f2.title"), text: t("home.f2.text") },
    { icon: Receipt, title: t("home.f3.title"), text: t("home.f3.text") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
        <Link to="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-lg font-bold tracking-tight">AutoTrack</span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitch />
          <AccountControl />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4">
        <section className="grid items-center gap-12 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {t("home.kicker")}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              {t("home.title")}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">{t("home.lead")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/dashboard">
                  {t("home.open")}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              {!auth.user && (
                <Button asChild size="lg" variant="outline">
                  <Link to="/login">{t("nav.signIn")}</Link>
                </Button>
              )}
            </div>
          </div>

          {car && (
            <div className="relative isolate">
              <div className="absolute -inset-3 -z-10 rotate-2 rounded-2xl bg-signal/40" aria-hidden="true" />
              <div className="rounded-xl border-2 border-foreground bg-card p-6 shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                      {t("home.sample")}
                    </p>
                    <p className="mt-1 truncate font-display text-xl font-bold">
                      {car.make} {car.model}
                    </p>
                  </div>
                  <Plate value={car.plate} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4 border-y py-4">
                  <div>
                    <p className="text-xs text-muted-foreground">{t("veh.mileageNow")}</p>
                    <p className="font-mono text-2xl font-semibold">
                      {formatKm(currentMileage(EXAMPLE_GARAGE, car.id), lang)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{t("veh.spent")}</p>
                    <p className="font-mono text-2xl font-semibold">
                      {formatMoney(totalCost(carRecords), lang)}
                    </p>
                  </div>
                </div>
                <ul className="mt-4 space-y-3 text-sm">
                  {carRecords.slice(0, 3).map((r) => (
                    <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{t(categoryKey(r.category))}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {formatDate(r.date, lang)}
                        </span>
                      </span>
                      <span className="font-mono">{formatMoney(r.cost, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>

        <section className="grid gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="bg-card p-6">
              <f.icon className="size-6 text-primary" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-bold">{f.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted-foreground">
        {t("home.footer")}
      </footer>
    </div>
  );
}
