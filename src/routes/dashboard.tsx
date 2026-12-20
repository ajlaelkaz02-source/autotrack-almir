import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Plate } from "@/components/plate";
import { RecordFormDialog } from "@/components/record-form-dialog";
import { RecordList } from "@/components/record-list";
import { RegistrationBadge } from "@/components/registration-badge";
import { Button } from "@/components/ui/button";
import { VehicleFormDialog } from "@/components/vehicle-form-dialog";
import { formatMoney, monthLabels, todayIso } from "@/lib/format";
import { monthlyCosts, sortByDateDesc, totalCost } from "@/lib/garage";
import { garageActions, useGarage, useGarageSession } from "@/lib/garage-store";
import { useI18n } from "@/lib/i18n";

const title = "Pregled — AutoTrack";
const description =
  "Pregled vaših vozila, registracija i troškova održavanja po mjesecima. Overview of your vehicles, registrations and monthly maintenance costs.";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <AppShell>
      <Dashboard />
    </AppShell>
  );
}

function Dashboard() {
  const { t, lang } = useI18n();
  const garage = useGarage();
  const guest = useGarageSession().userId === null;
  const year = Number(todayIso().slice(0, 4));
  const months = monthlyCosts(garage.records, year);
  const max = Math.max(...months, 1);
  const labels = monthLabels(lang);
  const spentYear = months.reduce((a, b) => a + b, 0);
  const withRegistration = [...garage.vehicles]
    .filter((v) => v.registrationExpires)
    .sort((a, b) => a.registrationExpires.localeCompare(b.registrationExpires));

  const stats = [
    { label: t("dash.vehicles"), value: String(garage.vehicles.length) },
    { label: t("dash.spentYear", { year }), value: formatMoney(spentYear, lang) },
    { label: t("dash.spentAll"), value: formatMoney(totalCost(garage.records), lang) },
    { label: t("dash.records"), value: String(garage.records.length) },
  ];

  return (
    <>
      <PageHeader title={t("dash.title")}>
        {garage.vehicles.length > 0 ? (
          <RecordFormDialog vehicles={garage.vehicles}>
            <Button>
              <Plus className="size-4" aria-hidden="true" />
              {t("rec.add")}
            </Button>
          </RecordFormDialog>
        ) : (
          <VehicleFormDialog>
            <Button>
              <Plus className="size-4" aria-hidden="true" />
              {t("veh.add")}
            </Button>
          </VehicleFormDialog>
        )}
      </PageHeader>

      {garage.example && (
        <div className="mb-6 grid gap-3 rounded-lg border-2 border-signal bg-accent p-4 text-accent-foreground sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0">
            <p className="font-semibold">{t("dash.exampleTitle")}</p>
            <p className="text-sm">
              {t("dash.exampleText")} {t("dash.localNote")}
            </p>
          </div>
          <Button variant="outline" onClick={() => garageActions.startEmpty()}>
            {t("dash.startEmpty")}
          </Button>
        </div>
      )}

      {!garage.example && garage.vehicles.length === 0 && (
        <div className="mb-6 rounded-lg border border-dashed p-6">
          <p className="text-muted-foreground">{t("veh.empty")}</p>
          {guest && (
            <>
              <p className="mt-1 text-sm text-muted-foreground">{t("dash.localNote")}</p>
              <Button variant="outline" className="mt-4" onClick={() => garageActions.loadExamples()}>
                {t("dash.loadExamples")}
              </Button>
            </>
          )}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-5">
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="mt-1 truncate font-mono text-2xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-3 text-lg font-bold">{t("dash.monthly", { year })}</h2>
          <div className="rounded-lg border bg-card p-5">
            <ol className="flex h-48 items-end gap-1.5 sm:gap-3">
              {months.map((amount, i) => (
                <li key={i} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2">
                  <div
                    title={formatMoney(amount, lang)}
                    className={amount > 0 ? "rounded-t-sm bg-primary" : "rounded-t-sm bg-border"}
                    style={{ height: amount > 0 ? `${Math.max((amount / max) * 100, 3)}%` : "2px" }}
                  />
                  <span className="text-center font-mono text-[10px] text-muted-foreground sm:text-xs">
                    {labels[i]}
                    <span className="sr-only">: {formatMoney(amount, lang)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold">{t("dash.reminders")}</h2>
          {withRegistration.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              {t("dash.noReminders")}
            </p>
          ) : (
            <ul className="divide-y rounded-lg border bg-card">
              {withRegistration.map((v) => (
                <li key={v.id} className="p-4">
                  <Link
                    to="/vehicles/$vehicleId"
                    params={{ vehicleId: v.id }}
                    className="block truncate font-medium hover:underline"
                  >
                    {v.make} {v.model}
                  </Link>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Plate value={v.plate} />
                    <RegistrationBadge date={v.registrationExpires} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t("dash.recent")}</h2>
          <Link to="/expenses" className="text-sm font-medium text-primary hover:underline">
            {t("dash.seeAll")}
          </Link>
        </div>
        <RecordList
          records={sortByDateDesc(garage.records).slice(0, 5)}
          vehicles={garage.vehicles}
          emptyText={t("rec.empty")}
        />
      </section>
    </>
  );
}
