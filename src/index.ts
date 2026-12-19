import { getContext, isValidTimeZone, locales, pick, resolveLang, type Lang } from "./messages";
import { renderBadge } from "./badge";
import { renderPage } from "./page";
import { isTerminal, renderTerminal } from "./terminal";

const ORIGIN = "https://shouldideploy.now";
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
      case "/":
      case "/no": {
        const accepted = request.headers.get("accept-language")?.split(",").map((l) => resolveLang(l.split(";")[0]));
        const lang = resolveLang(url.searchParams.get("lang")) ?? accepted?.find(Boolean) ?? "en";
        const cfTz = (request as { cf?: { timezone?: string } }).cf?.timezone;
        const result = evaluate(url, cfTz && isValidTimeZone(cfTz) ? cfTz : "UTC");
        if (typeof result === "string") return new Response(result, { status: 400 });
        if (url.pathname === "/" && isTerminal(request)) {
          const { ui, messages } = locales[lang];
          const message = pick(messages[result.context]);
          return new Response(renderTerminal({ answer: ui.answer, message, title: ui.title, timezone: result.timezone }), {
            headers: { "content-type": "text/plain; charset=utf-8" },
          });
        }
        // Page links carry only the tz/lang the visitor picked; without them the server detects the same values again.
        const chosen = new URLSearchParams([...url.searchParams].filter(([key]) => key === "tz" || key === "lang")).toString();
        return new Response(renderPage({ lang, context: result.context, timezone: result.timezone, mode: url.pathname === "/no" ? "no" : "home", chosen }), {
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

      case "/api/slack": {
        // Slack slash commands POST a form whose `text` is whatever follows the command: here, a timezone.
        const text = request.method === "POST" ? (await request.formData().catch(() => null))?.get("text") : null;
        const slackUrl = new URL(url);
        if (typeof text === "string" && text.trim()) slackUrl.searchParams.set("tz", text.trim());
        const result = evaluate(slackUrl, "UTC");
        // Slack shows only 200 responses to the user, so errors stay 200 and visible only to them.
        if (typeof result === "string") return Response.json({ response_type: "ephemeral", text: result });
        const ui = locales[apiLang].ui;
        return Response.json({
          response_type: "in_channel",
          attachments: [
            {
              text: `*${ui.answer}.* ${pick(locales[apiLang].messages[result.context])}`,
              color: "#16a34a",
              thumb_url: `${ORIGIN}/og/${apiLang}.png`,
              footer_icon: `${ORIGIN}/icon.png`,
              footer: `${ui.title} | ${result.timezone}`,
            },
          ],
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
