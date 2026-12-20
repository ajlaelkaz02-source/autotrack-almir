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
import { parseNumber } from "@/lib/format";
import { FUELS, type Fuel } from "@/lib/garage";
import { garageActions } from "@/lib/garage-store";
import { fuelKey, useI18n } from "@/lib/i18n";

const blank = { make: "", model: "", year: "", plate: "", mileage: "", registration: "" };

export function VehicleFormDialog({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(blank);
  const [fuel, setFuel] = useState<Fuel>("diesel");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof blank) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.make.trim() || !form.model.trim() || !form.plate.trim()) {
      setError(t("err.required"));
      return;
    }
    const year = parseNumber(form.year);
    if (year === null || !Number.isInteger(year) || year < 1950 || year > 2100) {
      setError(t("err.year"));
      return;
    }
    const mileage = parseNumber(form.mileage);
    if (mileage === null || mileage < 0) {
      setError(t("err.number"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      await garageActions.addVehicle({
        make: form.make.trim(),
        model: form.model.trim(),
        year,
        plate: form.plate.trim().toUpperCase(),
        fuel,
        startMileage: Math.round(mileage),
        registrationExpires: form.registration,
      });
    } catch {
      setError(t("err.save"));
      return;
    } finally {
      setBusy(false);
    }
    toast.success(t("veh.saved"));
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setForm(blank);
          setFuel("diesel");
          setError("");
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("veh.add")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="veh-make">{t("veh.make")}</Label>
              <Input id="veh-make" value={form.make} onChange={set("make")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="veh-model">{t("veh.model")}</Label>
              <Input id="veh-model" value={form.model} onChange={set("model")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="veh-year">{t("veh.year")}</Label>
              <Input id="veh-year" inputMode="numeric" value={form.year} onChange={set("year")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="veh-plate">{t("veh.plate")}</Label>
              <Input id="veh-plate" placeholder="A12-B-345" value={form.plate} onChange={set("plate")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="veh-fuel">{t("veh.fuel")}</Label>
              <Select value={fuel} onValueChange={(v) => setFuel(v as Fuel)}>
                <SelectTrigger id="veh-fuel" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FUELS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {t(fuelKey(f))}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="veh-mileage">{t("veh.mileage")}</Label>
              <Input
                id="veh-mileage"
                inputMode="numeric"
                value={form.mileage}
                onChange={set("mileage")}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="veh-reg">{t("veh.registration")}</Label>
            <Input id="veh-reg" type="date" value={form.registration} onChange={set("registration")} />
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
