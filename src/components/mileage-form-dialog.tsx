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
import { parseNumber, todayIso } from "@/lib/format";
import { garageActions } from "@/lib/garage-store";
import { useI18n } from "@/lib/i18n";

export function MileageFormDialog({ vehicleId, children }: { vehicleId: string; children: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [km, setKm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!date || !km.trim()) {
      setError(t("err.required"));
      return;
    }
    const value = parseNumber(km);
    if (value === null || value < 0) {
      setError(t("err.number"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      await garageActions.addMileage({ vehicleId, date, km: Math.round(value) });
    } catch {
      setError(t("err.save"));
      return;
    } finally {
      setBusy(false);
    }
    toast.success(t("mil.saved"));
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setDate(todayIso());
          setKm("");
          setError("");
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("mil.add")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="mil-date">{t("rec.date")}</Label>
              <Input id="mil-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mil-km">{t("mil.km")}</Label>
              <Input id="mil-km" inputMode="numeric" value={km} onChange={(e) => setKm(e.target.value)} />
            </div>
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
