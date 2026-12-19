import en from "./i18n/en.json";
import es from "./i18n/es.json";
import pt from "./i18n/pt.json";
import zh from "./i18n/zh.json";

export const locales = { en, pt, es, zh };
export type Lang = keyof typeof locales;
export type Context = keyof typeof en.messages;

const HOLIDAYS = ["01-01", "12-24", "12-25", "12-31"];

export function resolveLang(input: string | null | undefined): Lang | undefined {
  const base = input?.trim().toLowerCase().split("-")[0];
  return base && base in locales ? (base as Lang) : undefined;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function getContext(date: Date, timeZone: string): Context {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      month: "2-digit",
      day: "2-digit",
      hour: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const hour = Number(parts.hour);

  if (HOLIDAYS.includes(`${parts.month}-${parts.day}`)) return "holiday";
  if (parts.weekday === "Sat" || parts.weekday === "Sun") return "weekend";
  if (parts.weekday === "Fri") return "friday";
  if (hour < 6 || hour >= 22) return "night";
  return "weekday";
}

export function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}
