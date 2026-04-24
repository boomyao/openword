import { expect, test } from "bun:test";

import type { GeometryBorderSegment, GeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";
import {
  captureRuleSegmentsFromSvgMarkup,
  filterRenderedRuleSegmentsForPage,
  mergeRenderedRuleSegmentsIntoSnapshot,
} from "./rendered-svg-rule-segments";

test("filterRenderedRuleSegmentsForPage drops browser rule lines that are actually table borders", () => {
  const tableBorderSegments: GeometryBorderSegment[] = [
    { axis: "horizontal", start: 162.67, end: 673.73, cross: 731.81 },
  ];
  const renderedSegments: GeometryBorderSegment[] = [
    { axis: "horizontal", start: 162.66, end: 673.74, cross: 731.91 },
    { axis: "horizontal", start: 205.33, end: 418.04, cross: 331.91 },
  ];

  expect(filterRenderedRuleSegmentsForPage({ tableBorderSegments }, renderedSegments)).toEqual([
    { axis: "horizontal", start: 205.33, end: 418.04, cross: 331.91 },
  ]);
});

test("mergeRenderedRuleSegmentsIntoSnapshot replaces exported page rule segments with rendered ones", () => {
  const snapshot: GeometrySnapshot = {
    sampleId: "sample",
    producer: "openword",
    version: 2,
    standardVersion: "strict-2026-04-19",
    pageCount: 1,
    objects: [],
    pages: [
      {
        pageIndex: 0,
        pageNum: 1,
        outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
        lines: [],
        objects: [],
        tableBorderSegments: [
          { axis: "horizontal", start: 162.67, end: 673.73, cross: 731.81 },
        ],
        ruleSegments: [
          { axis: "horizontal", start: 248, end: 269.34, cross: 331.81 },
        ],
      },
    ],
  };

  mergeRenderedRuleSegmentsIntoSnapshot(snapshot, [[
    { axis: "horizontal", start: 205.33, end: 418.04, cross: 331.91 },
    { axis: "horizontal", start: 162.67, end: 673.73, cross: 731.91 },
  ]]);

  expect(snapshot.pages[0]?.ruleSegments).toEqual([
    { axis: "horizontal", start: 205.33, end: 418.04, cross: 331.91 },
  ]);
});

test("captureRuleSegmentsFromSvgMarkup resolves translated WPS form lines and skips top-shapes", () => {
  const svgMarkup = `
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g id="top-shapes">
        <path fill="none" stroke="#000000" d="M 0 10 L 40 10" />
      </g>
      <g transform="translate(120, 96)">
        <g transform="translate(0, 641.6)">
          <path fill="none" stroke="#000000" d="M 42.666666666666664 114 L 553.7333333333333 114" />
          <path fill="none" stroke="#000000" d="M 0 154 L 553.7333333333333 154" />
        </g>
      </g>
    </svg>
  `;

  expect(captureRuleSegmentsFromSvgMarkup(svgMarkup)).toEqual([
    { axis: "horizontal", start: 162.67, end: 673.73, cross: 851.6 },
    { axis: "horizontal", start: 120, end: 673.73, cross: 891.6 },
  ]);
});

test("captureRuleSegmentsFromSvgMarkup accepts compact black WPS strokes", () => {
  const svgMarkup = `
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(105, 793.8666666666669)">
        <path fill="none" stroke="#000" d="M 48.20557575757576 85.37500000000011 L 582.7999999999998 85.37500000000011" />
        <path fill="none" stroke="#0D0D0D1F" d="M 0 95.5 L 24 95.5" />
      </g>
    </svg>
  `;

  expect(captureRuleSegmentsFromSvgMarkup(svgMarkup)).toEqual([
    { axis: "horizontal", start: 153.21, end: 687.8, cross: 879.24 },
  ]);
});
