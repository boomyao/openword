import { expect, test } from "bun:test";

import { renderHorizontalBorder } from "./svg-borders";

import type { LayoutBorder } from "../types";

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

test("renderHorizontalBorder renders thinThickSmallGap with separate thin and thick strokes", () => {
  const svg = renderBorder({
    style: 10,
    widthPx: 4,
    color: "#336699",
    spacePx: 0,
  });

  expect(countOccurrences(svg, "<line ")).toBe(2);
  expect(svg).toContain('stroke-width="1.00"');
  expect(svg).toContain('stroke-width="4.00"');
});

test("renderHorizontalBorder renders doubleWave as two wave paths", () => {
  const svg = renderBorder({
    style: 19,
    widthPx: 2,
    color: "#336699",
    spacePx: 0,
  });

  expect(countOccurrences(svg, "<path ")).toBe(2);
});
