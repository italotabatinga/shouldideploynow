import { escapeXml as esc } from "./escape";
import { locales, pick, type Context, type Lang } from "./messages";

const ORIGIN = "https://shouldideploy.now";

export function renderPage({ lang, context, timezone, mode, chosen }: { lang: Lang; context: Context; timezone: string; mode: "home" | "no"; chosen: string }) {
  const { ui, messages } = locales[lang];
  const pool = messages[context];
  const message = pick(pool);
  const sharePrefix = `${ui.title} ${ui.answer}! `;
  const shareHref = `https://x.com/intent/tweet?text=${encodeURIComponent(sharePrefix + message)}&url=${encodeURIComponent(ORIGIN)}`;
  const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

  const query = `?tz=${encodeURIComponent(timezone)}&amp;lang=${lang}`;
  const pageQuery = chosen && `?${esc(chosen)}`;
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
    --yes-face: #fff; --yes-ink: #15803d; --yes-edge: #166534; --shadow: rgb(0 0 0 / .18);
  }
  [data-theme="dark"] {
    --bg: linear-gradient(135deg, #052e16 0%, #021a0c 100%); --solid: #052e16; --fg: #f0fdf4; --muted: #86efac; --link: #4ade80;
    --yes-face: #4ade80; --yes-ink: #052e16; --yes-edge: #15803d; --shadow: rgb(0 0 0 / .4);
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
  .no-page main { position: relative; }
  .no-page main { touch-action: none; user-select: none; }
  .no-page h1 { font-size: clamp(1.4rem, 4.5vw, 3rem); color: var(--fg); }
  .buttons { display: flex; gap: 1rem; margin-top: 2.5rem; height: 3.5rem; }
  /* Arcade buttons: the button is the darker edge, and the face inside sinks into it when pressed,
     so the clickable area never moves under the pointer. */
  .buttons button { --edge: 6px; padding: 0 0 var(--edge); border: 0; border-radius: 14px; background: var(--edge-color);
    box-shadow: 0 4px 10px var(--shadow); font: 800 1.15rem/1 var(--sans); cursor: pointer; white-space: nowrap; }
  .buttons button span { display: flex; align-items: center; justify-content: center; min-width: 7.5rem; height: 3.1rem; padding: 0 1.6rem;
    border-radius: 14px; background: var(--face); color: var(--ink); transition: transform .06s; }
  .buttons button:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; }
  #yes { --edge-color: var(--yes-edge); --face: var(--yes-face); --ink: var(--yes-ink); }
  #yes:active span { transform: translateY(var(--edge)); }
  #no { --edge-color: #991b1b; --face: #ef4444; --ink: #fff; }
  .taunt { min-height: 1.4em; text-wrap: balance; margin: .6rem 0 0; font: 300 clamp(.9rem, 2vw, 1.15rem)/1.4 var(--mono); color: var(--fg); }
  @media (max-width: 600px) { .taunt { min-height: 2.8em; } }
  #no.free { position: absolute; z-index: 1; }
  #no[data-mechanic="dash"] { transition: left .16s cubic-bezier(.2, .9, .3, 1), top .16s cubic-bezier(.2, .9, .3, 1); }
  #no[data-mechanic="dodge"] { transition: left .08s linear, top .08s linear; }
  #no[data-mechanic="vanish"] { transition: opacity .1s linear; }
  h1 a { color: inherit; text-decoration: none; }
  footer { padding: .75rem 1rem 1.25rem; font: 300 .72rem/1.6 var(--mono); color: var(--muted); text-align: center; }
  footer ul { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: .1rem .9rem; }
  footer ul + ul { margin-top: .4rem; }
  footer a, footer button, footer select { color: var(--link); font: inherit; }
  footer button, footer select { padding: 0; border: 0; background: none; cursor: pointer; text-decoration: underline; }
  footer select { field-sizing: content; max-width: 14rem; }
  footer option { background: var(--solid); color: var(--fg); }
</style>
</head>
<body${mode === "no" ? ' class="no-page"' : ""}>
<main>
${mode === "home"
  ? `  <h1>${esc(ui.title)}</h1>
  <p id="message">${esc(message)}</p>
  <button id="reload" type="button">${esc(ui.hit)}<span class="space">${esc(ui.space)}</span>${esc(ui.orClick)}</button>`
  : `  <h1><a href="/${pageQuery}">${esc(ui.title)}</a></h1>
  <p class="taunt" id="taunt" aria-live="polite"></p>
  <div class="buttons">
    <button id="yes" type="button"><span>${esc(ui.yes)}</span></button>
    <button id="no" type="button"><span>${esc(ui.no)}</span></button>
  </div>`}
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
    ${mode === "home" ? `<li><a href="/no${pageQuery}">${esc(ui.tryNo)}</a></li>` : ""}
    <li><a href="/api${query}">API</a></li>
    <li><a href="/api/badge${query}">Badge</a></li>
  </ul>
</footer>
<script>
  const themeLabels = ${json({ light: ui.light, dark: ui.dark })};
${mode === "home" ? `  const pool = ${json(pool)};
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

` : `  const taunts = ${json(ui.taunts)};
  const taunt = document.getElementById("taunt");
  // Opens with the first taunt, then deals the rest in shuffled rounds so none repeats until all have shown.
  const shuffle = (list) => list.map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map(([, t]) => t);
  let queue = [taunts[0], ...shuffle(taunts.slice(1))];
  const nextTaunt = () => {
    if (!queue.length) {
      queue = shuffle(taunts);
      if (queue[0] === taunt.textContent) queue.push(queue.shift());
    }
    return queue.shift();
  };
  const main = document.querySelector("main");
  const no = document.getElementById("no");
  const MECHANICS = ["dash", "dodge", "vanish"];
  const forced = MECHANICS.find((m) => m === new URLSearchParams(location.search).get("m"));
  const turns = () => 2 + Math.floor(Math.random() * 3);
  // Every game opens with dash. Each mechanic lasts 2 to 4 escapes, then hands over to a different one.
  let mechanic = forced ?? "dash";
  let turnsLeft = turns();
  let escapes = 0;
  let busy = false;
  let dodging = false;
  let last = { x: 0, y: 0 };
  no.dataset.mechanic = mechanic;

  const rect = (el) => {
    const r = el.getBoundingClientRect(), m = main.getBoundingClientRect();
    return { x: r.left - m.left, y: r.top - m.top, w: r.width, h: r.height };
  };
  const distance = (p, r) => Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.w), Math.max(r.y - p.y, 0, p.y - r.y - r.h));
  const place = (x, y) => {
    no.style.left = Math.min(Math.max(x, 8), main.clientWidth - no.offsetWidth - 8) + "px";
    no.style.top = Math.min(Math.max(y, 8), main.clientHeight - no.offsetHeight - 8) + "px";
  };
  // An invisible copy keeps the slot, so "yes" stays put when "no" breaks out of the row.
  let slot = null;
  const free = () => {
    if (slot) return;
    const { x, y } = rect(no);
    slot = no.cloneNode(true);
    slot.removeAttribute("id");
    slot.setAttribute("aria-hidden", "true");
    slot.tabIndex = -1;
    slot.style.visibility = "hidden";
    no.after(slot);
    no.classList.add("free");
    place(x, y);
    no.offsetWidth;
  };
  const jumpTo = (x, y) => {
    no.style.transition = "none";
    place(x, y);
    no.offsetWidth;
    no.style.transition = "";
  };

  const escaped = () => {
    escapes++;
    taunt.textContent = nextTaunt();
    if (forced || --turnsLeft > 0) return;
    const others = MECHANICS.filter((m) => m !== mechanic);
    mechanic = others[Math.floor(Math.random() * others.length)];
    turnsLeft = turns();
    no.dataset.mechanic = mechanic;
    no.style.opacity = 1;
  };

  // A random spot far from the pointer that covers neither the title nor "yes".
  const spot = () => {
    const size = rect(no);
    const blocked = [...main.querySelectorAll("h1, #taunt, #yes")].map(rect);
    const clear = (x, y) => blocked.every((k) => x + size.w + 12 < k.x || x > k.x + k.w + 12 || y + size.h + 12 < k.y || y > k.y + k.h + 12);
    let x, y, tries = 0;
    do {
      x = 8 + Math.random() * (main.clientWidth - size.w - 16);
      y = 8 + Math.random() * (main.clientHeight - size.h - 16);
    } while (++tries < 300 && (Math.hypot(x + size.w / 2 - last.x, y + size.h / 2 - last.y) < 300 || !clear(x, y)));
    return { x, y };
  };

  const pop = () => {
    free();
    const { x, y } = spot();
    jumpTo(x, y);
    no.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 180, easing: "ease-out" });
    escaped();
  };

  const dash = () => {
    free();
    busy = true;
    const { x, y } = spot();
    place(x, y);
    setTimeout(() => {
      busy = false;
      escaped();
    }, 170);
  };

  const vanish = () => {
    busy = true;
    no.style.opacity = 0;
    no.style.pointerEvents = "none";
    setTimeout(() => {
      free();
      const { x, y } = spot();
      jumpTo(x, y);
      escaped();
      no.style.opacity = 1;
      no.style.pointerEvents = "";
      busy = false;
    }, 350);
  };

  const flee = () => (mechanic === "dash" ? dash() : mechanic === "vanish" ? vanish() : pop());

  const react = (p) => {
    last = p;
    if (busy) return;
    const r = rect(no);
    const d = distance(p, r);
    if (mechanic === "dash") {
      if (d < 70) dash();
    } else if (mechanic === "vanish") {
      // Fades out from 160px away and is gone at 30px.
      no.style.opacity = Math.min(1, Math.max(0, (d - 30) / 130));
      if (d < 30) vanish();
    } else if (d > 160) {
      // The pointer gave up on this approach: that counts as one escape.
      if (dodging) {
        dodging = false;
        escaped();
      }
    } else if (d < 12) {
      dodging = false;
      pop();
    } else if (d < 110) {
      dodging = true;
      free();
      // Steer from where it is heading, not where the transition has drawn it so far.
      const at = { x: parseFloat(no.style.left), y: parseFloat(no.style.top) };
      const cx = at.x + r.w / 2, cy = at.y + r.h / 2;
      const len = Math.hypot(cx - p.x, cy - p.y) || 1;
      const push = (110 - d) * 0.9;
      place(at.x + ((cx - p.x) / len) * push, at.y + ((cy - p.y) / len) * push);
      const moved = Math.hypot(parseFloat(no.style.left) - at.x, parseFloat(no.style.top) - at.y);
      // Cornered: the walls ate most of the push, so it pops up elsewhere.
      if (moved < push * 0.3 && d < 50) {
        dodging = false;
        pop();
      }
    }
  };

  document.getElementById("yes").addEventListener("click", () => {
    const url = new URL(location.href);
    url.pathname = "/";
    url.searchParams.delete("m");
    location.assign(url);
  });
  main.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const m = main.getBoundingClientRect();
    react({ x: e.clientX - m.left, y: e.clientY - m.top });
  });
  // Touch, pen, keyboard, or a mouse fast enough to land on it: it always gets away.
  no.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const m = main.getBoundingClientRect();
    last = { x: e.clientX - m.left, y: e.clientY - m.top };
    if (!busy) flee();
  });
  no.addEventListener("click", (e) => {
    e.preventDefault();
    if (e.detail === 0 && !busy) {
      flee();
      no.focus();
    }
  });
  addEventListener("resize", () => {
    slot?.remove();
    slot = null;
    no.classList.remove("free");
    no.style.left = no.style.top = "";
  });
`}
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
