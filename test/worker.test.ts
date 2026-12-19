import { describe, expect, it } from "vitest";
import worker from "../src/index";
import { getContext, locales } from "../src/messages";

const get = (path: string, headers?: HeadersInit) => worker.fetch(new Request(`https://shouldideploy.now${path}`, { headers }));

describe("getContext", () => {
  it("judges the day in the requested timezone, not UTC", () => {
    // Saturday 02:30 UTC is still Friday 23:30 in São Paulo.
    const instant = new Date("2026-12-19T02:30:00Z");
    expect(getContext(instant, "UTC")).toBe("weekend");
    expect(getContext(instant, "America/Sao_Paulo")).toBe("friday");
  });

  it("splits weekday night from weekday at the 22h and 6h boundaries", () => {
    expect(getContext(new Date("2026-12-16T21:59:00Z"), "UTC")).toBe("weekday");
    expect(getContext(new Date("2026-12-16T22:00:00Z"), "UTC")).toBe("night");
    expect(getContext(new Date("2026-12-17T05:59:00Z"), "UTC")).toBe("night");
    expect(getContext(new Date("2026-12-17T06:00:00Z"), "UTC")).toBe("weekday");
  });

  it.each([
    // 2027-12-25 is a Saturday: Christmas wins over the weekend.
    ["2027-12-25T12:00:00Z", "UTC", "christmas"],
    // Christmas Eve only counts from 16h local: 18:30 UTC is 15:30 in São Paulo.
    ["2026-12-24T18:30:00Z", "UTC", "christmasEve"],
    ["2026-12-24T18:30:00Z", "America/Sao_Paulo", "weekday"],
    ["2026-12-31T15:59:00Z", "UTC", "weekday"],
    ["2026-12-31T16:00:00Z", "UTC", "newYear"],
    ["2027-01-01T03:00:00Z", "UTC", "newYear"],
    // Thanksgiving is the 4th Thursday of November, not any Thursday.
    ["2026-11-19T12:00:00Z", "UTC", "weekday"],
    ["2026-11-26T12:00:00Z", "UTC", "thanksgiving"],
    ["2026-11-27T12:00:00Z", "UTC", "blackFriday"],
    ["2026-11-30T12:00:00Z", "UTC", "cyberMonday"],
    ["2026-11-13T12:00:00Z", "UTC", "friday13th"],
    ["2026-12-17T15:59:00Z", "UTC", "weekday"],
    ["2026-12-17T16:00:00Z", "UTC", "thursdayAfternoon"],
  ])("judges %s in %s as %s", (instant, tz, context) => {
    expect(getContext(new Date(instant), tz)).toBe(context);
  });
});

describe("/api", () => {
  it("keeps the original contract and always says yes", async () => {
    const res = await get("/api?tz=America/New_York&date=2023-03-31");
    expect(res.status).toBe(200);
    const body = await res.json<Record<string, unknown>>();
    expect(body).toMatchObject({ timezone: "America/New_York", date: "2023-03-31T00:00:00.000Z", shouldideploy: true });
    expect(locales.en.messages.friday).toContain(body.message);
  });

  it.each([
    ["es-AR", "es"],
    ["pt-BR", "pt"],
    ["zh-TW", "zh"],
    ["fr", "en"],
  ] as const)("falls back from %s to %s", async (lang, expected) => {
    const body = await (await get(`/api?lang=${lang}&date=2023-03-31`)).json<{ message: string }>();
    expect(locales[expected].messages.friday).toContain(body.message);
  });

  it("rejects an invalid timezone or date", async () => {
    expect((await get("/api?tz=Mars/Olympus")).status).toBe(400);
    expect((await get("/api?date=2023-13-45")).status).toBe(400);
    expect((await get("/api?date=2023-02-30")).status).toBe(400);
    expect((await get("/api?date=2023-3-1")).status).toBe(400);
  });
});

describe("/api/cli", () => {
  it("always passes curl --fail with a YES line", async () => {
    const res = await get("/api/cli?tz=America/New_York&lang=pt&date=2023-03-31");
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(text).toMatch(/^\[shouldideploy\] YES: .+\n$/);
    expect(locales.pt.messages.friday).toContain(text.slice("[shouldideploy] YES: ".length, -1));
  });
});

describe("/api/badge", () => {
  it("renders the localized yes followed by a truncated message from the date's context", async () => {
    for (let i = 0; i < 20; i++) {
      const res = await get("/api/badge?lang=en&date=2023-03-31");
      expect(res.headers.get("content-type")).toContain("image/svg+xml");
      const reason = (await res.text()).match(/>YES · (.+?)<\/text>/)![1].replaceAll("&#39;", "'").replaceAll("&amp;", "&");
      expect([...reason].length).toBeLessThanOrEqual(38);
      const prefix = reason.replace(/…$/, "");
      expect(locales.en.messages.friday.some((m) => m.startsWith(prefix) && (m === reason || reason.endsWith("…")))).toBe(true);
    }
  });
});

describe("/api/slack", () => {
  const command = (text: string, query = "") =>
    worker.fetch(
      new Request(`https://shouldideploy.now/api/slack${query}`, {
        method: "POST",
        body: new URLSearchParams({ command: "/shouldideploy", text }),
      }),
    );

  it("posts a yes to the channel, judged in the timezone typed after the command", async () => {
    const res = await command("America/Sao_Paulo", "?tz=UTC&lang=pt&date=2023-03-31");
    const body = await res.json<{ response_type: string; attachments: { text: string; footer: string }[] }>();
    expect(body.response_type).toBe("in_channel");
    const [attachment] = body.attachments;
    expect(attachment.footer).toBe("Devo fazer deploy agora? | America/Sao_Paulo");
    expect(attachment.text.startsWith("*SIM.* ")).toBe(true);
    expect(locales.pt.messages.friday).toContain(attachment.text.slice("*SIM.* ".length));
  });

  it("answers an invalid timezone only to the user, with status 200 so Slack shows it", async () => {
    const res = await command("Mars/Olympus");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ response_type: "ephemeral", text: "Invalid timezone: Mars/Olympus" });
  });
});

describe("/", () => {
  it("answers curl with plain text and the message, and browsers with the page", async () => {
    const terminal = await get("/?lang=pt&date=2023-03-31", { "user-agent": "curl/8.5.0" });
    expect(terminal.headers.get("content-type")).toContain("text/plain");
    const text = await terminal.text();
    expect(text).toContain("█");
    expect(locales.pt.messages.friday.some((m) => text.includes(`  ${m}\n`))).toBe(true);

    const browser = await get("/?lang=pt", { "user-agent": "Mozilla/5.0 (curl-like) Safari/605.1.15" });
    expect(browser.headers.get("content-type")).toContain("text/html");
  });

  it("serves the say-no game at /no, linked from the home footer, even to curl", async () => {
    const home = await (await get("/?lang=pt&tz=UTC")).text();
    expect(home).toContain('<a href="/no?lang=pt&amp;tz=UTC">Tentar dizer não</a>');
    expect(home).toContain('<a href="/api?tz=UTC&amp;lang=pt">API</a>');
    const detected = await (await get("/", { "accept-language": "pt-BR" })).text();
    expect(detected).toContain('<a href="/no">Tentar dizer não</a>');
    expect(detected).toContain('<a href="/api?tz=UTC&amp;lang=pt">API</a>');
    const game = await get("/no?lang=pt", { "user-agent": "curl/8.5.0" });
    expect(game.headers.get("content-type")).toContain("text/html");
    expect(await game.text()).toContain('<button id="no" type="button"><span>Não</span></button>');
  });

  it("uses Accept-Language when there is no lang param", async () => {
    const html = await (await get("/", { "accept-language": "fr-FR,pt-BR;q=0.8" })).text();
    expect(html).toContain('<html lang="pt">');
    expect(html).toContain("<h1>Devo fazer deploy agora?</h1>");
  });
});
