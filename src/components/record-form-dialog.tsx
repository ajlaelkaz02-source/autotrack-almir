import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { parseNumber, todayIso } from "@/lib/format";
import { CATEGORIES, type Category, type Vehicle } from "@/lib/garage";
import { garageActions } from "@/lib/garage-store";
import { categoryKey, useI18n } from "@/lib/i18n";

interface Props {
  vehicles: Vehicle[];
  /** When set, the entry is for this vehicle and the vehicle picker is hidden. */
  fixedVehicleId?: string;
  children: ReactNode;
}

export function RecordFormDialog({ vehicles, fixedVehicleId, children }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState("");
  const [date, setDate] = useState("");
  const [category, setCategory] = useState<Category>("service");
  const [description, setDescription] = useState("");
  const [mileage, setMileage] = useState("");
  const [cost, setCost] = useState("");
  const [workshop, setWorkshop] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function reset() {
    setVehicleId(fixedVehicleId ?? vehicles[0]?.id ?? "");
    setDate(todayIso());
    setCategory("service");
    setDescription("");
    setMileage("");
    setCost("");
    setWorkshop("");
    setError("");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!vehicleId || !date || !description.trim() || !cost.trim()) {
      setError(t("err.required"));
      return;
    }
    const costValue = parseNumber(cost);
    const mileageValue = mileage.trim() === "" ? null : parseNumber(mileage);
    if (
      costValue === null ||
      costValue < 0 ||
      (mileage.trim() !== "" && (mileageValue === null || mileageValue < 0))
    ) {
      setError(t("err.number"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      await garageActions.addRecord({
        vehicleId,
        date,
        category,
        description: description.trim(),
        mileage: mileageValue === null ? null : Math.round(mileageValue),
        cost: Math.round(costValue * 100) / 100,
        workshop: workshop.trim(),
      });
    } catch {
      setError(t("err.save"));
      return;
    } finally {
      setBusy(false);
    }
    toast.success(t("rec.saved"));
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) reset();
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("rec.add")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          {!fixedVehicleId && (
            <div className="grid gap-2">
              <Label htmlFor="rec-vehicle">{t("rec.vehicle")}</Label>
              <Select value={vehicleId} onValueChange={setVehicleId}>
                <SelectTrigger id="rec-vehicle" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.make} {v.model} · {v.plate}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="rec-date">{t("rec.date")}</Label>
              <Input id="rec-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rec-category">{t("rec.category")}</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger id="rec-category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {t(categoryKey(c))}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rec-description">{t("rec.description")}</Label>
            <Input
              id="rec-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="rec-cost">{t("rec.cost")}</Label>
              <Input
                id="rec-cost"
                inputMode="decimal"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="rec-mileage">{t("rec.mileage")}</Label>
              <Input
                id="rec-mileage"
                inputMode="numeric"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rec-workshop">{t("rec.workshop")}</Label>
            <Input id="rec-workshop" value={workshop} onChange={(e) => setWorkshop(e.target.value)} />
          </div>
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={busy}>{t("common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
