import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { MileageFormDialog } from "@/components/mileage-form-dialog";
import { Plate } from "@/components/plate";
import { RecordFormDialog } from "@/components/record-form-dialog";
import { RecordList } from "@/components/record-list";
import { RegistrationBadge } from "@/components/registration-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { formatDate, formatKm, formatMoney } from "@/lib/format";
import { currentMileage, sortByDateDesc, totalCost } from "@/lib/garage";
import { garageActions, useGarage } from "@/lib/garage-store";
import { fuelKey, useI18n } from "@/lib/i18n";

const title = "Vozilo — AutoTrack";
const description =
  "Historija servisa, kilometraža i troškovi jednog vozila. Service history, mileage and costs of one vehicle.";

export const Route = createFileRoute("/vehicles/$vehicleId")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VehiclePage,
});

function VehiclePage() {
  return (
    <AppShell>
      <VehicleDetail />
    </AppShell>
  );
}

function VehicleDetail() {
  const { vehicleId } = Route.useParams();
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const garage = useGarage();
  const vehicle = garage.vehicles.find((v) => v.id === vehicleId);

  const back = (
    <Link
      to="/vehicles"
      className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {t("veh.back")}
    </Link>
  );

  if (!vehicle) {
    return (
      <>
        {back}
        <p className="rounded-lg border border-dashed p-8 text-muted-foreground">{t("veh.notFound")}</p>
      </>
    );
  }

  const records = sortByDateDesc(garage.records.filter((r) => r.vehicleId === vehicle.id));
  const readings = sortByDateDesc(garage.mileage.filter((m) => m.vehicleId === vehicle.id));
  const name = `${vehicle.make} ${vehicle.model}`;
  const last = records[0];

  return (
    <>
      {back}
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold">{name}</h1>
          <p className="mt-1 text-muted-foreground">
            {vehicle.year} · {t(fuelKey(vehicle.fuel))}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Plate value={vehicle.plate} />
            <RegistrationBadge date={vehicle.registrationExpires} />
          </div>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">
              <Trash2 className="size-4" aria-hidden="true" />
              {t("veh.delete")}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("veh.deleteTitle", { name })}</AlertDialogTitle>
              <AlertDialogDescription>{t("veh.deleteText")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  garageActions.removeVehicle(vehicle.id).then(
                    () => {
                      toast.success(t("veh.deleted"));
                      void navigate({ to: "/vehicles" });
                    },
                    () => toast.error(t("err.delete")),
                  );
                }}
              >
                {t("common.delete")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-3">
        <div className="bg-card p-5">
          <dt className="text-sm text-muted-foreground">{t("veh.mileageNow")}</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold">
            {formatKm(currentMileage(garage, vehicle.id), lang)}
          </dd>
        </div>
        <div className="bg-card p-5">
          <dt className="text-sm text-muted-foreground">{t("veh.spent")}</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold">
            {formatMoney(totalCost(records), lang)}
          </dd>
        </div>
        <div className="bg-card p-5">
          <dt className="text-sm text-muted-foreground">{t("veh.lastService")}</dt>
          <dd className="mt-1 font-mono text-2xl font-semibold">
            {last ? formatDate(last.date, lang) : t("common.none")}
          </dd>
        </div>
      </dl>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{t("rec.title")}</h2>
            <RecordFormDialog vehicles={garage.vehicles} fixedVehicleId={vehicle.id}>
              <Button size="sm">
                <Plus className="size-4" aria-hidden="true" />
                {t("rec.add")}
              </Button>
            </RecordFormDialog>
          </div>
          <RecordList records={records} deletable emptyText={t("rec.empty")} />
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">{t("mil.title")}</h2>
            <MileageFormDialog vehicleId={vehicle.id}>
              <Button size="sm" variant="outline">
                <Plus className="size-4" aria-hidden="true" />
                {t("mil.add")}
              </Button>
            </MileageFormDialog>
          </div>
          <ul className="divide-y rounded-lg border bg-card">
            {readings.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-2">
                <span className="font-mono text-sm text-muted-foreground">
                  {formatDate(m.date, lang)}
                </span>
                <span className="flex items-center gap-1">
                  <span className="font-mono font-semibold">{formatKm(m.km, lang)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`${t("mil.delete")}: ${formatDate(m.date, lang)}`}
                    onClick={() => {
                      garageActions.removeMileage(m.id).catch(() => toast.error(t("err.delete")));
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-sm text-muted-foreground">{t("mil.start")}</span>
              <span className="font-mono font-semibold">{formatKm(vehicle.startMileage, lang)}</span>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
