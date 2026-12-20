import { useI18n, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LANGS: readonly { code: Lang; label: string; name: string }[] = [
  { code: "bs", label: "BS", name: "Bosanski" },
  { code: "en", label: "EN", name: "English" },
];

export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className="flex rounded-md border bg-card p-0.5 font-mono text-xs"
    >
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          aria-pressed={lang === l.code}
          aria-label={l.name}
          onClick={() => setLang(l.code)}
          className={cn(
            "rounded-sm px-2 py-1 font-medium transition-colors",
            lang === l.code
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
