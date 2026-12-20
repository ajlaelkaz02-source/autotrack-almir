import type { Lang } from "./i18n";

const MONTHS: Record<Lang, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  bs: ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "avg", "sep", "okt", "nov", "dec"],
};

export function monthLabels(lang: Lang): readonly string[] {
  return MONTHS[lang];
}

function group(digits: string, sep: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

/** 1234.5 -> "1.234,50 KM" (bs) or "1,234.50 KM" (en). */
export function formatMoney(amount: number, lang: Lang): string {
  const [whole = "0", cents = "00"] = Math.abs(amount).toFixed(2).split(".");
  const sign = amount < 0 ? "-" : "";
  return lang === "bs"
    ? `${sign}${group(whole, ".")},${cents} KM`
    : `${sign}${group(whole, ",")}.${cents} KM`;
}

export function formatKm(km: number, lang: Lang): string {
  return `${group(String(Math.round(km)), lang === "bs" ? "." : ",")} km`;
}

/** "2026-12-20" -> "20.12.2026." (bs) or "20 Dec 2026" (en). */
export function formatDate(iso: string, lang: Lang): string {
  const [y = "", m = "", d = ""] = iso.split("-");
  if (!y || !m || !d) return iso;
  if (lang === "bs") return `${d}.${m}.${y}.`;
  return `${Number(d)} ${MONTHS.en[Number(m) - 1] ?? m} ${y}`;
}

/** Today's date in the visitor's own timezone, as yyyy-mm-dd. */
export function todayIso(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}

/** Reads a number typed with either a comma or a dot; null when it is not one. */
export function parseNumber(text: string): number | null {
  const cleaned = text.trim().replace(/\s/g, "").replace(",", ".");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
