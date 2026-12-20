import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Plate } from "@/components/plate";
import { RegistrationBadge } from "@/components/registration-badge";
import { Button } from "@/components/ui/button";
import { VehicleFormDialog } from "@/components/vehicle-form-dialog";
import { formatKm, formatMoney } from "@/lib/format";
import { currentMileage, totalCost } from "@/lib/garage";
import { useGarage } from "@/lib/garage-store";
import { fuelKey, useI18n } from "@/lib/i18n";

const title = "Vozila — AutoTrack";
const description =
  "Sva vaša vozila s tablicama, kilometražom i datumom registracije. All your vehicles with plates, mileage and registration dates.";

export const Route = createFileRoute("/vehicles/")({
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
  component: VehiclesPage,
});

function VehiclesPage() {
  return (
    <AppShell>
      <Vehicles />
    </AppShell>
  );
}

function Vehicles() {
  const { t, lang } = useI18n();
  const garage = useGarage();

  return (
    <>
      <PageHeader title={t("veh.title")}>
        <VehicleFormDialog>
          <Button>
            <Plus className="size-4" aria-hidden="true" />
            {t("veh.add")}
          </Button>
        </VehicleFormDialog>
      </PageHeader>

      {garage.vehicles.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-muted-foreground">{t("veh.empty")}</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {garage.vehicles.map((v) => {
            const spent = totalCost(garage.records.filter((r) => r.vehicleId === v.id));
            return (
              <li key={v.id}>
                <Link
                  to="/vehicles/$vehicleId"
                  params={{ vehicleId: v.id }}
                  className="block rounded-lg border bg-card p-5 transition-colors hover:border-primary"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-bold">
                        {v.make} {v.model}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {v.year} · {t(fuelKey(v.fuel))}
                      </p>
                    </div>
                    <Plate value={v.plate} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-4 border-t pt-4">
                    <div>
                      <dt className="text-xs text-muted-foreground">{t("veh.mileageNow")}</dt>
                      <dd className="font-mono text-lg font-semibold">
                        {formatKm(currentMileage(garage, v.id), lang)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">{t("veh.spent")}</dt>
                      <dd className="font-mono text-lg font-semibold">{formatMoney(spent, lang)}</dd>
                    </div>
                  </dl>
                  <div className="mt-4">
                    <RegistrationBadge date={v.registrationExpires} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
