import en from "./i18n/en.json";
import es from "./i18n/es.json";
import pt from "./i18n/pt.json";
import zh from "./i18n/zh.json";

export const locales = { en, pt, es, zh };
export type Lang = keyof typeof locales;
export type Context = keyof typeof en.messages;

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
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  const { weekday } = parts;
  const [month, day, hour] = [Number(parts.month), Number(parts.day), Number(parts.hour)];
  const afternoon = hour >= 16;

  if (month === 12 && day === 24 && afternoon) return "christmasEve";
  if (month === 12 && day === 25) return "christmas";
  if ((month === 12 && day === 31 && afternoon) || (month === 1 && day === 1)) return "newYear";
  if (month === 11 && weekday === "Thu" && day >= 22 && day <= 28) return "thanksgiving";
  if (month === 11 && weekday === "Fri" && day >= 23 && day <= 29) return "blackFriday";
  if (weekday === "Mon" && ((month === 11 && day >= 26) || (month === 12 && day <= 2))) return "cyberMonday";
  if (weekday === "Fri" && day === 13) return "friday13th";
  if (weekday === "Fri") return "friday";
  if (weekday === "Thu" && afternoon) return "thursdayAfternoon";
  if (weekday === "Sat" || weekday === "Sun") return "weekend";
  if (hour < 6 || hour >= 22) return "night";
  return "weekday";
}

export function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}
