import { escapeXml as esc } from "./escape";
import { locales, pick, type Context, type Lang } from "./messages";

const LANG_NAMES: Record<Lang, string> = { en: "English", pt: "Português", es: "Español", zh: "中文" };

export function renderPage({ url, lang, context, timezone }: { url: URL; lang: Lang; context: Context; timezone: string }) {
  const { ui, messages } = locales[lang];
  const pool = messages[context];
  const message = pick(pool);
  const origin = "https://shouldideploy.now";

  const langLinks = (Object.keys(LANG_NAMES) as Lang[])
    .map((l) => {
      const href = new URL(url);
      href.searchParams.set("lang", l);
      return l === lang
        ? `<strong>${LANG_NAMES[l]}</strong>`
        : `<a href="${esc(href.pathname + href.search)}" hreflang="${l}">${LANG_NAMES[l]}</a>`;
    })
    .join(" · ");

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ui.title)}</title>
<meta name="description" content="${esc(message)}">
<meta property="og:title" content="${esc(`${ui.title} ${ui.answer}`)}">
<meta property="og:description" content="${esc(message)}">
<meta property="og:url" content="${esc(origin)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#16a34a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; background: #16a34a; color: #fff;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif; }
  main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2rem 1.25rem; }
  h1 { margin: 0; font-size: clamp(1.1rem, 3vw, 1.5rem); font-weight: 500; opacity: .9; }
  .answer { margin: .25em 0 .1em; font-size: clamp(5rem, 22vw, 12rem); font-weight: 900; line-height: 1; letter-spacing: -.02em; }
  #message { margin: 0 0 2rem; font-size: clamp(1.2rem, 4vw, 2rem); max-width: 40ch; min-height: 2.6em; }
  button { font: inherit; font-size: 1rem; font-weight: 600; color: #166534; background: #fff; border: 0; border-radius: 999px;
    padding: .8em 1.6em; cursor: pointer; box-shadow: 0 4px 14px rgb(0 0 0 / .15); transition: transform .1s; }
  button:hover { transform: translateY(-1px); }
  button:active { transform: translateY(1px); }
  footer { padding: 1.5rem 1.25rem 2rem; text-align: center; font-size: .9rem; line-height: 1.8; }
  footer a { color: #fff; }
  code { background: rgb(0 0 0 / .2); padding: .2em .5em; border-radius: 6px; font-size: .85em; overflow-wrap: anywhere; }
  .muted { opacity: .8; }
</style>
</head>
<body>
<main>
  <h1>${esc(ui.title)}</h1>
  <div class="answer">${esc(ui.answer)}</div>
  <p id="message">${esc(message)}</p>
  <button id="another" type="button">${esc(ui.another)}</button>
</main>
<footer>
  <div>${langLinks}</div>
  <div class="muted">${esc(timezone)}</div>
  <div>${esc(ui.apiHint)}: <code>curl -f ${esc(origin)}/api/cli &amp;&amp; ./deploy.sh</code></div>
  <div><a href="/api?lang=${lang}">API</a> · <a href="/api/badge?lang=${lang}">Badge</a> · <a href="https://github.com/italotabatinga/shouldideploynow">GitHub</a></div>
</footer>
<script>
  const pool = ${JSON.stringify(pool).replace(/</g, "\\u003c")};
  const el = document.getElementById("message");
  document.getElementById("another").addEventListener("click", () => {
    const options = pool.filter((m) => m !== el.textContent);
    el.textContent = options[Math.floor(Math.random() * options.length)];
  });
</script>
</body>
</html>`;
}
