const FONT: Record<string, string[]> = {
  Y: ["     ", "█   █", " █ █ ", "  █  ", "  █  ", "  █  "],
  E: ["     ", "█████", "█    ", "████ ", "█    ", "█████"],
  S: ["     ", " ████", "█    ", " ███ ", "    █", "████ "],
  I: ["     ", "█████", "  █  ", "  █  ", "  █  ", "█████"],
  Í: ["   █ ", "█████", "  █  ", "  █  ", "  █  ", "█████"],
  M: ["     ", "█   █", "██ ██", "█ █ █", "█   █", "█   █"],
};

const GREEN = "\x1b[1;32m";
const DIM = "\x1b[2m";
const RESET = "\x1b[0m";

export function isTerminal(request: Request) {
  return /^(curl|wget|httpie|xh)\//i.test(request.headers.get("user-agent") ?? "");
}

export function renderTerminal({ answer, message, title, timezone }: { answer: string; message: string; title: string; timezone: string }) {
  const letters = [...answer].map((c) => FONT[c]);
  const art = letters.every(Boolean)
    ? FONT.Y.map((_, row) => letters.map((l) => l[row]).join("  ")).filter((line) => line.trim())
    : [answer];
  return [
    "",
    ...art.map((line) => `  ${GREEN}${line}${RESET}`),
    "",
    `  ${message}`,
    "",
    `  ${DIM}${title} · ${timezone} · shouldideploy.now${RESET}`,
    "",
    "",
  ].join("\n");
}
