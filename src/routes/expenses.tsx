import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { z } from "zod";
import { AppShell, PageHeader } from "@/components/app-shell";
import { RecordFormDialog } from "@/components/record-form-dialog";
import { RecordList } from "@/components/record-list";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMoney } from "@/lib/format";
import { CATEGORIES, costByCategory, sortByDateDesc, totalCost, type Category } from "@/lib/garage";
import { useGarage } from "@/lib/garage-store";
import { categoryKey, useI18n } from "@/lib/i18n";

const title = "Troškovi — AutoTrack";
const description =
  "Svi troškovi održavanja u KM, po vozilu i po kategoriji. All maintenance costs in KM, by vehicle and by category.";

const searchSchema = z.object({
  vehicle: z.string().optional(),
  category: z.string().optional(),
});

export const Route = createFileRoute("/expenses")({
  validateSearch: searchSchema,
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
  component: ExpensesPage,
});

function ExpensesPage() {
  return (
    <AppShell>
      <Expenses />
    </AppShell>
  );
}

const ALL = "all";

function Expenses() {
  const { t, lang } = useI18n();
  const garage = useGarage();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const vehicleId = garage.vehicles.some((v) => v.id === search.vehicle) ? search.vehicle : undefined;
  const category = CATEGORIES.find((c) => c === search.category);

  const forVehicle = garage.records.filter((r) => !vehicleId || r.vehicleId === vehicleId);
  const records = sortByDateDesc(forVehicle.filter((r) => !category || r.category === category));
  const total = totalCost(records);
  const byCategory = costByCategory(forVehicle);
  const vehicleTotal = totalCost(forVehicle);
  const used = CATEGORIES.filter((c) => byCategory[c] > 0).sort(
    (a, b) => byCategory[b] - byCategory[a],
  );

  return (
    <>
      <PageHeader title={t("exp.title")}>
        {garage.vehicles.length > 0 && (
          <RecordFormDialog vehicles={garage.vehicles}>
            <Button>
              <Plus className="size-4" aria-hidden="true" />
              {t("rec.add")}
            </Button>
          </RecordFormDialog>
        )}
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <Select
          value={vehicleId ?? ALL}
          onValueChange={(v) =>
            void navigate({
              to: ".",
              search: (prev) => ({ ...prev, vehicle: v === ALL ? undefined : v }),
            })
          }
        >
          <SelectTrigger aria-label={t("rec.vehicle")} className="w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("exp.allVehicles")}</SelectItem>
            {garage.vehicles.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.make} {v.model} · {v.plate}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={category ?? ALL}
          onValueChange={(v) =>
            void navigate({
              to: ".",
              search: (prev) => ({ ...prev, category: v === ALL ? undefined : v }),
            })
          }
        >
          <SelectTrigger aria-label={t("rec.category")} className="w-full bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("exp.allCategories")}</SelectItem>
            {CATEGORIES.map((c: Category) => (
              <SelectItem key={c} value={c}>
                {t(categoryKey(c))}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-right">
          <span className="block text-xs text-muted-foreground">{t("exp.total")}</span>
          <span className="font-mono text-2xl font-semibold" data-testid="expenses-total">
            {formatMoney(total, lang)}
          </span>
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <RecordList records={records} vehicles={garage.vehicles} deletable emptyText={t("exp.empty")} />
        </section>
        <section>
          <h2 className="mb-3 text-lg font-bold">{t("exp.byCategory")}</h2>
          {used.length === 0 ? (
            <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              {t("exp.empty")}
            </p>
          ) : (
            <ul className="space-y-4 rounded-lg border bg-card p-5">
              {used.map((c) => (
                <li key={c}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium">{t(categoryKey(c))}</span>
                    <span className="font-mono">{formatMoney(byCategory[c], lang)}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${(byCategory[c] / vehicleTotal) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
