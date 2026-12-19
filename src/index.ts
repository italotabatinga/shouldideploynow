import { getContext, isValidTimeZone, locales, pick, resolveLang, type Lang } from "./messages";
import { renderBadge } from "./badge";
import { renderPage } from "./page";

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#16a34a"/><path d="M18 33l9 9 19-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function evaluate(url: URL, defaultTz: string) {
  const timezone = url.searchParams.get("tz") || defaultTz;
  if (!isValidTimeZone(timezone)) return `Invalid timezone: ${timezone}`;

  const dateParam = url.searchParams.get("date");
  let date = new Date();
  let contextDate = date;
  let contextTz = timezone;
  if (dateParam) {
    date = new Date(`${dateParam}T00:00:00.000Z`);
    // Date parsing rolls 2023-02-30 over to March 2, so reject anything that does not round-trip.
    if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateParam) {
      return `Invalid date: ${dateParam}. Use YYYY-MM-DD.`;
    }
    // A bare date has no time of day: judge that calendar day at noon.
    contextDate = new Date(`${dateParam}T12:00:00.000Z`);
    contextTz = "UTC";
  }

  const context = getContext(contextDate, contextTz);
  return { timezone, date, context };
}

function badRequest(error: string) {
  return Response.json({ error }, { status: 400, headers: { "access-control-allow-origin": "*" } });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const apiLang: Lang = resolveLang(url.searchParams.get("lang")) ?? "en";

    switch (url.pathname) {
      case "/": {
        const accepted = request.headers.get("accept-language")?.split(",").map((l) => resolveLang(l.split(";")[0]));
        const lang = resolveLang(url.searchParams.get("lang")) ?? accepted?.find(Boolean) ?? "en";
        const cfTz = (request as { cf?: { timezone?: string } }).cf?.timezone;
        const result = evaluate(url, cfTz && isValidTimeZone(cfTz) ? cfTz : "UTC");
        if (typeof result === "string") return new Response(result, { status: 400 });
        return new Response(renderPage({ lang, context: result.context, timezone: result.timezone }), {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }

      case "/api": {
        const result = evaluate(url, "UTC");
        if (typeof result === "string") return badRequest(result);
        return Response.json(
          {
            timezone: result.timezone,
            date: result.date.toISOString(),
            shouldideploy: true,
            message: pick(locales[apiLang].messages[result.context]),
          },
          { headers: { "access-control-allow-origin": "*", "cache-control": "no-store" } },
        );
      }

      case "/api/cli": {
        const result = evaluate(url, "UTC");
        if (typeof result === "string") return new Response(`[shouldideploy] ERROR: ${result}\n`, { status: 400 });
        const message = pick(locales[apiLang].messages[result.context]);
        return new Response(`[shouldideploy] YES: ${message}\n`, {
          headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        });
      }

      case "/api/badge": {
        const result = evaluate(url, "UTC");
        if (typeof result === "string") return badRequest(result);
        const { badgeLabel, answer } = locales[apiLang].ui;
        const message = [...pick(locales[apiLang].messages[result.context])];
        const reason = message.length > 37 ? `${message.slice(0, 37).join("").trimEnd()}…` : message.join("");
        return new Response(renderBadge(badgeLabel, `${answer} · ${reason}`, url.searchParams.get("style")), {
          headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "no-store" },
        });
      }

      case "/favicon.svg":
      case "/favicon.ico":
        return new Response(FAVICON, {
          headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=86400" },
        });

      default:
        return new Response("Not found", { status: 404 });
    }
  },
};
