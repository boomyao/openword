import { expect, test } from "bun:test";

import { renderBordersToString, renderHorizontalBorder } from "./svg-borders";

import type { LayoutBorder, LayoutLine } from "../types";

function countOccurrences(value: string, pattern: string): number {
  return value.split(pattern).length - 1;
}

function renderBorder(border: LayoutBorder): string {
  const parts: string[] = [];
  renderHorizontalBorder(parts, border, 0, 60, 10);
  return parts.join("");
}

test("renderHorizontalBorder renders dashSmallGap with the WPS line texture pattern", () => {
  const svg = renderBorder({
    style: 20,
    widthPx: 2,
    color: "#336699",
    spacePx: 0,
  });

  expect(svg).toContain("<pattern");
  expect(svg).toContain('stroke="url(#ltx-');
  expect(svg).not.toContain("stroke-dasharray");
});

test("renderHorizontalBorder renders double borders as two parallel strokes", () => {
  const svg = renderBorder({
    style: 7,
    widthPx: 2,
    color: "#336699",
    spacePx: 0,
  });

  expect(countOccurrences(svg, "<line ")).toBe(2);
  expect(svg).not.toContain("stroke-dasharray");
});

test("renderHorizontalBorder renders style 9 with the WPS thick-first small-gap pair", () => {
  const svg = renderBorder({
    style: 9,
    widthPx: 4,
    color: "#336699",
    spacePx: 0,
  });

  const thickIndex = svg.indexOf('stroke-width="4.00"');
  const thinIndex = svg.indexOf('stroke-width="1.00"');

  expect(countOccurrences(svg, "<line ")).toBe(2);
  expect(thickIndex).toBeGreaterThanOrEqual(0);
  expect(thinIndex).toBeGreaterThanOrEqual(0);
  expect(thickIndex).toBeLessThan(thinIndex);
});

test("renderHorizontalBorder renders style 10 with the WPS thin-first small-gap pair", () => {
  const svg = renderBorder({
    style: 10,
    widthPx: 4,
    color: "#336699",
    spacePx: 0,
  });

  const thinIndex = svg.indexOf('stroke-width="1.00"');
  const thickIndex = svg.indexOf('stroke-width="4.00"');

  expect(countOccurrences(svg, "<line ")).toBe(2);
  expect(thinIndex).toBeGreaterThanOrEqual(0);
  expect(thickIndex).toBeGreaterThanOrEqual(0);
  expect(thinIndex).toBeLessThan(thickIndex);
});

test("renderHorizontalBorder renders doubleWave as two wave paths", () => {
  const svg = renderBorder({
    style: 19,
    widthPx: 2,
    color: "#336699",
    spacePx: 0,
  });

  expect(countOccurrences(svg, "<path ")).toBe(2);
  expect(svg).toContain('q1.5,2 3,0');
  expect(svg).toContain("t3,0");
});

test("renderBordersToString places compound top borders fully outside the paragraph box", () => {
  const parts: string[] = [];
  const line: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 10, top: 10, width: 50, height: 12 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    borderTop: {
      style: 7,
      widthPx: 2,
      color: "#336699",
      spacePx: 0,
    },
  };

  renderBordersToString(parts, line);
  const svg = parts.join("");

  expect(svg).toContain('y1="5.00"');
  expect(svg).toContain('y1="9.00"');
});

test("renderBordersToString offsets side borders by spacing plus half the rendered width", () => {
  const parts: string[] = [];
  const line: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 10, top: 10, width: 50, height: 12 },
    baseline: 10,
    ascent: 8,
    descent: 2,
    glyphs: [],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    borderRight: {
      style: 1,
      widthPx: 2,
      color: "#336699",
      spacePx: 3,
    },
  };

  renderBordersToString(parts, line);
  const svg = parts.join("");

  expect(svg).toContain('x1="64.00"');
  expect(svg).toContain('x2="64.00"');
});
