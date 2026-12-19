import { escapeXml } from "./escape";

const GREEN = "#16a34a";
const GRAY = "#555";

function textWidth(text: string, fontSize: number, bold: boolean) {
  let width = 0;
  for (const char of text) {
    if (char.codePointAt(0)! > 0x2e80) width += fontSize;
    else if (/[A-Z]/.test(char)) width += fontSize * (bold ? 0.78 : 0.7);
    else width += fontSize * (bold ? 0.64 : 0.58);
  }
  return Math.ceil(width);
}

export function renderBadge(label: string, value: string, style: string | null) {
  const big = style === "for-the-badge";
  if (big) label = label.toUpperCase();
  const fontSize = big ? 10 : 11;
  const height = big ? 28 : 20;
  const padding = big ? 12 : 6;
  const spacing = big ? 1.2 : 0;
  const width = (text: string) => textWidth(text, fontSize, big) + [...text].length * spacing + padding * 2;
  const labelWidth = width(label);
  const valueWidth = width(value);
  const total = labelWidth + valueWidth;
  const radius = style === "flat" || !style ? 3 : 0;
  const y = height / 2 + fontSize * 0.35;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${total}" height="${height}" role="img" aria-label="${escapeXml(`${label}: ${value}`)}">
<title>${escapeXml(`${label}: ${value}`)}</title>
<clipPath id="r"><rect width="${total}" height="${height}" rx="${radius}" fill="#fff"/></clipPath>
<g clip-path="url(#r)"><rect width="${labelWidth}" height="${height}" fill="${GRAY}"/><rect x="${labelWidth}" width="${valueWidth}" height="${height}" fill="${GREEN}"/></g>
<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="${fontSize}"${big ? ` font-weight="bold" letter-spacing="${spacing}"` : ""}>
<text x="${labelWidth / 2}" y="${y}">${escapeXml(label)}</text>
<text x="${labelWidth + valueWidth / 2}" y="${y}">${escapeXml(value)}</text>
</g>
</svg>`;
}
