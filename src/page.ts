import { escapeXml as esc } from "./escape";
import { locales, pick, type Context, type Lang } from "./messages";

const ORIGIN = "https://shouldideploy.now";

export function renderPage({ lang, context, timezone }: { lang: Lang; context: Context; timezone: string }) {
  const { ui, messages } = locales[lang];
  const pool = messages[context];
  const message = pick(pool);
  const sharePrefix = `${ui.title} ${ui.answer}! `;
  const shareHref = `https://x.com/intent/tweet?text=${encodeURIComponent(sharePrefix + message)}&url=${encodeURIComponent(ORIGIN)}`;
  const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

  const langOptions = (Object.keys(locales) as Lang[])
    .map((l) => `<option value="${l}"${l === lang ? " selected" : ""}>${l.toUpperCase()}</option>`)
    .join("");

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ui.title)}</title>
<meta name="description" content="${esc(message)}">
<meta property="og:title" content="${esc(`${ui.title} ${ui.answer}`)}">
<meta property="og:description" content="${esc(message)}">
<meta property="og:url" content="${ORIGIN}">
<meta property="og:image" content="${ORIGIN}/og/${lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(`${ui.title} ${ui.answer}.`)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16a34a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>
  document.documentElement.dataset.theme = localStorage.getItem("theme") ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
</script>
<style>
  :root {
    --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue",
      "PingFang SC", "Microsoft YaHei", sans-serif;
    --mono: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
    --bg: #16a34a; --solid: #16a34a; --fg: #fff; --muted: #dcfce7; --link: #fff;
  }
  [data-theme="dark"] {
    --bg: linear-gradient(135deg, #052e16 0%, #021a0c 100%); --solid: #052e16; --fg: #f0fdf4; --muted: #86efac; --link: #4ade80;
  }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); color: var(--fg); font-family: var(--sans);
    transition: background-color .3s, color .3s; }
  main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 2rem 1.25rem; }
  h1 { margin: 0; font: 300 clamp(1.1rem, 3vw, 1.9rem)/1.2 var(--mono); text-transform: uppercase; color: var(--muted); }
  #message { margin: .4em 0 0; max-width: 26ch; font-size: clamp(1.8rem, min(7vw, 9vh), 6.5rem); font-weight: 900; line-height: 1.02;
    text-transform: uppercase; text-wrap: balance; overflow-wrap: anywhere; }
  #reload { margin-top: 2.5rem; padding: 0; border: 0; background: none; color: var(--muted); font: 300 .95rem/1 var(--mono); cursor: pointer; }
  #reload:hover { color: var(--fg); }
  .space { display: inline-block; width: 9rem; margin: 0 .4em; padding: .25em 1em; border: 1px solid currentColor; border-radius: 4px; }
  footer { padding: .75rem 1rem 1.25rem; font: 300 .72rem/1.6 var(--mono); color: var(--muted); text-align: center; }
  footer ul { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: .1rem .9rem; }
  footer ul + ul { margin-top: .4rem; }
  footer a, footer button, footer select { color: var(--link); font: inherit; }
  footer button, footer select { padding: 0; border: 0; background: none; cursor: pointer; text-decoration: underline; }
  footer select { field-sizing: content; max-width: 14rem; }
  footer option { background: var(--solid); color: var(--fg); }
</style>
</head>
<body>
<main>
  <h1>${esc(ui.title)}</h1>
  <p id="message">${esc(message)}</p>
  <button id="reload" type="button">${esc(ui.hit)}<span class="space">${esc(ui.space)}</span>${esc(ui.orClick)}</button>
</main>
<footer>
  <ul>
    <li>${esc(ui.share)} <a id="share" href="${esc(shareHref)}" target="_blank" rel="noopener">X</a></li>
    <li>${esc(ui.source)} <a href="https://github.com/italotabatinga/shouldideploynow" target="_blank" rel="noopener">GitHub</a></li>
    <li>${esc(ui.timezone)} <select id="tz" aria-label="${esc(ui.timezone)}"><option selected>${esc(timezone)}</option></select></li>
    <li>${esc(ui.theme)} <button id="theme" type="button"></button></li>
    <li>${esc(ui.language)} <select id="lang" aria-label="${esc(ui.language)}">${langOptions}</select></li>
  </ul>
  <ul>
    <li><a href="/api?tz=${esc(encodeURIComponent(timezone))}&amp;lang=${lang}">API</a></li>
    <li><a href="/api/badge?tz=${esc(encodeURIComponent(timezone))}&amp;lang=${lang}">Badge</a></li>
  </ul>
</footer>
<script>
  const pool = ${json(pool)};
  const themeLabels = ${json({ light: ui.light, dark: ui.dark })};
  const sharePrefix = ${json(sharePrefix)};
  const el = document.getElementById("message");
  const share = document.getElementById("share");

  const reload = () => {
    const options = pool.filter((m) => m !== el.textContent);
    el.textContent = options[Math.floor(Math.random() * options.length)];
    const href = new URL(share.href);
    href.searchParams.set("text", sharePrefix + el.textContent);
    share.href = href;
  };
  document.getElementById("reload").addEventListener("click", reload);
  document.addEventListener("keydown", (e) => {
    if (e.key !== " " || e.repeat || e.target.closest("select, button, a")) return;
    e.preventDefault();
    reload();
  });

  const root = document.documentElement;
  const themeButton = document.getElementById("theme");
  themeButton.textContent = themeLabels[root.dataset.theme];
  themeButton.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    themeButton.textContent = themeLabels[root.dataset.theme];
  });

  const navigate = (key, value) => {
    const url = new URL(location.href);
    url.searchParams.set(key, value);
    location.assign(url);
  };
  const tz = document.getElementById("tz");
  const current = tz.value;
  tz.replaceChildren(...[...new Set([...Intl.supportedValuesOf("timeZone"), current])].sort()
    .map((name) => new Option(name, name, false, name === current)));
  tz.addEventListener("change", () => navigate("tz", tz.value));
  const langSelect = document.getElementById("lang");
  langSelect.addEventListener("change", () => navigate("lang", langSelect.value));
</script>
</body>
</html>`;
}
