import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDate, formatKm, formatMoney } from "@/lib/format";
import type { ServiceRecord, Vehicle } from "@/lib/garage";
import { garageActions } from "@/lib/garage-store";
import { categoryKey, useI18n } from "@/lib/i18n";

interface Props {
  records: ServiceRecord[];
  /** Pass the vehicles to show which one each entry belongs to. */
  vehicles?: Vehicle[];
  deletable?: boolean;
  emptyText: string;
}

export function RecordList({ records, vehicles, deletable = false, emptyText }: Props) {
  const { t, lang } = useI18n();

  if (records.length === 0) {
    return <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">{emptyText}</p>;
  }

  return (
    <ul className="divide-y rounded-lg border bg-card">
      {records.map((r) => {
        const vehicle = vehicles?.find((v) => v.id === r.vehicleId);
        return (
          <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{r.description}</p>
              <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className="font-mono">{formatDate(r.date, lang)}</span>
                <span>{t(categoryKey(r.category))}</span>
                {vehicle && (
                  <span>
                    {vehicle.make} {vehicle.model}
                  </span>
                )}
                {r.mileage !== null && <span className="font-mono">{formatKm(r.mileage, lang)}</span>}
                {r.workshop && <span>{r.workshop}</span>}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className="font-mono font-semibold">{formatMoney(r.cost, lang)}</span>
              {deletable && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${t("rec.delete")}: ${r.description}`}
                  onClick={() => {
                    garageActions.removeRecord(r.id).then(
                      () => toast.success(t("rec.deleted")),
                      () => toast.error(t("err.delete")),
                    );
                  }}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
