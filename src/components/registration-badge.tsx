import { formatDate, todayIso } from "@/lib/format";
import { daysUntil, registrationStatus } from "@/lib/garage";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function RegistrationBadge({ date }: { date: string }) {
  const { t, lang } = useI18n();
  if (!date) return <span className="text-sm text-muted-foreground">{t("reg.none")}</span>;

  const days = daysUntil(date, todayIso());
  const status = registrationStatus(days);
  const text =
    status === "expired"
      ? t("reg.expired", { days: -days })
      : days === 0
        ? t("reg.today")
        : status === "soon"
          ? t("reg.inDays", { days })
          : t("reg.until", { date: formatDate(date, lang) });

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        status === "expired" && "bg-destructive text-destructive-foreground",
        status === "soon" && "bg-signal text-signal-foreground",
        status === "ok" && "bg-secondary text-secondary-foreground",
      )}
    >
      {text}
    </span>
  );
}
