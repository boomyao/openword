/**
 * SVG page renderer.
 *
 * Converts LayoutPage objects into SVG elements.
 * Uses text batching (inspired by WPS TextBuffContext) to group characters
 * with the same font into single <text> elements with per-character x positions.
 */

import type { LayoutLine, LayoutPage } from "../types";
import { twipsToPixels } from "../types";

// SVG namespace
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Render a single page as an SVG element.
 */
export function renderPage(page: LayoutPage): SVGSVGElement {
  const widthPx = twipsToPixels(page.pageWidth);
  const heightPx = twipsToPixels(page.pageHeight);

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "ow-page");
  svg.setAttribute("width", `${widthPx}`);
  svg.setAttribute("height", `${heightPx}`);
  svg.setAttribute("viewBox", `0 0 ${widthPx} ${heightPx}`);

  // Page background
  const bg = document.createElementNS(SVG_NS, "rect");
  bg.setAttribute("width", `${widthPx}`);
  bg.setAttribute("height", `${heightPx}`);
  bg.setAttribute("fill", "white");
  svg.appendChild(bg);

  // Content group
  const contentG = document.createElementNS(SVG_NS, "g");
  contentG.setAttribute("class", "ow-content");
  svg.appendChild(contentG);

  // Render lines
  for (const line of page.lines) {
    renderLine(contentG, line);
  }

  // Header lines
  if (page.headerLines) {
    for (const line of page.headerLines) {
      renderLine(contentG, line);
    }
  }

  // Footer lines
  if (page.footerLines) {
    for (const line of page.footerLines) {
      renderLine(contentG, line);
    }
  }

  return svg;
}

/**
 * Render a page to an SVG string (for server-side rendering or export).
 */
export function renderPageToString(page: LayoutPage): string {
  const widthPx = twipsToPixels(page.pageWidth);
  const heightPx = twipsToPixels(page.pageHeight);

  const parts: string[] = [];
  parts.push(`<svg xmlns="${SVG_NS}" class="ow-page" width="${widthPx}" height="${heightPx}" viewBox="0 0 ${widthPx} ${heightPx}">`);
  parts.push(`<rect width="${widthPx}" height="${heightPx}" fill="white"/>`);
  parts.push('<g class="ow-content">');

  for (const line of page.lines) {
    renderLineToString(parts, line);
  }

  parts.push("</g></svg>");
  return parts.join("");
}

// ---------------------------------------------------------------------------
// Line rendering with text batching
// ---------------------------------------------------------------------------

interface TextRun {
  fontFamily: string;
  fontSizePx: number;
  fontWeight: string;
  fontStyle: string;
  fill: string;
  chars: string[];
  xPositions: number[];
  y: number;
  underline: boolean;
  strike: boolean;
}

function renderLine(parent: Element, line: LayoutLine): void {
  if (line.glyphs.length === 0) return;

  const runs = batchGlyphs(line);

  for (const run of runs) {
    // Create <text> element for this run
    const text = document.createElementNS(SVG_NS, "text");
    text.setAttribute("font-family", run.fontFamily);
    text.setAttribute("font-size", `${run.fontSizePx}`);
    if (run.fontWeight !== "normal") text.setAttribute("font-weight", run.fontWeight);
    if (run.fontStyle !== "normal") text.setAttribute("font-style", run.fontStyle);
    text.setAttribute("fill", run.fill);

    // Set per-character x positions
    text.setAttribute("x", run.xPositions.map(x => x.toFixed(1)).join(","));
    text.setAttribute("y", run.y.toFixed(1));

    text.textContent = run.chars.join("");
    parent.appendChild(text);

    // Underline
    if (run.underline) {
      const lineEl = document.createElementNS(SVG_NS, "line");
      const x1 = run.xPositions[0]!;
      const lastIdx = run.xPositions.length - 1;
      const x2 = run.xPositions[lastIdx]! + twipsToPixels(line.glyphs[lastIdx]?.width ?? 0);
      const underY = run.y + 2;
      lineEl.setAttribute("x1", `${x1.toFixed(1)}`);
      lineEl.setAttribute("y1", `${underY.toFixed(1)}`);
      lineEl.setAttribute("x2", `${x2.toFixed(1)}`);
      lineEl.setAttribute("y2", `${underY.toFixed(1)}`);
      lineEl.setAttribute("stroke", run.fill);
      lineEl.setAttribute("stroke-width", "0.8");
      parent.appendChild(lineEl);
    }

    // Strikethrough
    if (run.strike) {
      const lineEl = document.createElementNS(SVG_NS, "line");
      const x1 = run.xPositions[0]!;
      const lastIdx = run.xPositions.length - 1;
      const x2 = run.xPositions[lastIdx]! + twipsToPixels(line.glyphs[lastIdx]?.width ?? 0);
      const strikeY = run.y - run.fontSizePx * 0.3;
      lineEl.setAttribute("x1", `${x1.toFixed(1)}`);
      lineEl.setAttribute("y1", `${strikeY.toFixed(1)}`);
      lineEl.setAttribute("x2", `${x2.toFixed(1)}`);
      lineEl.setAttribute("y2", `${strikeY.toFixed(1)}`);
      lineEl.setAttribute("stroke", run.fill);
      lineEl.setAttribute("stroke-width", "0.8");
      parent.appendChild(lineEl);
    }
  }
}

function renderLineToString(parts: string[], line: LayoutLine): void {
  if (line.glyphs.length === 0) return;

  const runs = batchGlyphs(line);

  for (const run of runs) {
    const attrs = [
      `font-family="${escapeXml(run.fontFamily)}"`,
      `font-size="${run.fontSizePx}"`,
    ];
    if (run.fontWeight !== "normal") attrs.push(`font-weight="${run.fontWeight}"`);
    if (run.fontStyle !== "normal") attrs.push(`font-style="${run.fontStyle}"`);
    attrs.push(`fill="${run.fill}"`);
    attrs.push(`x="${run.xPositions.map(x => x.toFixed(1)).join(",")}"`);
    attrs.push(`y="${run.y.toFixed(1)}"`);

    parts.push(`<text ${attrs.join(" ")}>${escapeXml(run.chars.join(""))}</text>`);

    if (run.underline) {
      const x1 = run.xPositions[0]!;
      const lastIdx = run.xPositions.length - 1;
      // Approximate last char width
      const x2 = run.xPositions[lastIdx]! + run.fontSizePx * 0.6;
      const underY = run.y + 2;
      parts.push(`<line x1="${x1.toFixed(1)}" y1="${underY.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${underY.toFixed(1)}" stroke="${run.fill}" stroke-width="0.8"/>`);
    }

    if (run.strike) {
      const x1 = run.xPositions[0]!;
      const lastIdx = run.xPositions.length - 1;
      const x2 = run.xPositions[lastIdx]! + run.fontSizePx * 0.6;
      const strikeY = run.y - run.fontSizePx * 0.3;
      parts.push(`<line x1="${x1.toFixed(1)}" y1="${strikeY.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${strikeY.toFixed(1)}" stroke="${run.fill}" stroke-width="0.8"/>`);
    }
  }
}

/**
 * Batch consecutive glyphs with the same font/color into text runs.
 * This dramatically reduces SVG element count.
 */
function batchGlyphs(line: LayoutLine): TextRun[] {
  const runs: TextRun[] = [];
  let current: TextRun | null = null;

  for (const glyph of line.glyphs) {
    // Skip non-renderable characters
    if (glyph.char === "\t" || glyph.char === " " && current === null) continue;
    if (glyph.char === "\x01") continue; // inline object placeholder

    const fontSizePx = glyph.font.sizePt;
    const fontWeight = glyph.font.bold ? "bold" : "normal";
    const fontStyle = glyph.font.italic ? "italic" : "normal";
    const fill = glyph.color;
    const fontFamily = glyph.font.family;

    const xPx = twipsToPixels(line.rect.left + glyph.x);
    const yPx = twipsToPixels(line.rect.top + line.baseline);

    // Check if glyph continues the current run
    if (current &&
        current.fontFamily === fontFamily &&
        current.fontSizePx === fontSizePx &&
        current.fontWeight === fontWeight &&
        current.fontStyle === fontStyle &&
        current.fill === fill &&
        Math.abs(current.y - yPx) < 0.1 &&
        current.underline === !!glyph.underline &&
        current.strike === !!glyph.strike) {
      current.chars.push(glyph.char);
      current.xPositions.push(xPx);
    } else {
      // Start new run
      current = {
        fontFamily,
        fontSizePx,
        fontWeight,
        fontStyle,
        fill,
        chars: [glyph.char],
        xPositions: [xPx],
        y: yPx,
        underline: !!glyph.underline,
        strike: !!glyph.strike,
      };
      runs.push(current);
    }
  }

  return runs;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
