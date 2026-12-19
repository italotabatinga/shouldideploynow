// Renders the link preview images in public/og/ with headless Chrome: node scripts/og.mjs
// Set CHROME to the browser binary when it is not google-chrome.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const chrome = process.env.CHROME ?? "google-chrome";
const tmp = mkdtempSync(join(tmpdir(), "og-"));
mkdirSync("public/og", { recursive: true });

for (const file of readdirSync("src/i18n")) {
  const lang = file.replace(".json", "");
  const { ui } = JSON.parse(readFileSync(join("src/i18n", file), "utf8"));
  const html = join(tmp, `${lang}.html`);
  writeFileSync(
    html,
    `<!doctype html><meta charset="utf-8"><style>
  body { margin: 0; width: 1200px; height: 630px; display: flex; flex-direction: column; align-items: center; justify-content: center;
    background: #16a34a; color: #fff; text-align: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", "PingFang SC", "Noto Sans CJK SC", sans-serif; }
  .mono { font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace; font-weight: 300; color: #dcfce7; }
  h1 { margin: 0; font-size: 48px; text-transform: uppercase; }
  .answer { margin: 24px 0 40px; font-size: 260px; font-weight: 900; line-height: .9; letter-spacing: -.02em; }
  .url { font-size: 34px; }
</style>
<h1 class="mono">${ui.title}</h1>
<div class="answer">${ui.answer}.</div>
<div class="mono url">shouldideploy.now</div>`,
  );
  execFileSync(chrome, [
    "--headless=new",
    "--hide-scrollbars",
    "--window-size=1200,630",
    `--screenshot=${join(process.cwd(), "public/og", `${lang}.png`)}`,
    `file://${html}`,
  ], { stdio: "ignore" });
  console.log(`public/og/${lang}.png`);
}
