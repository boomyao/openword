import { expect, test } from "bun:test";

import type { GeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";
import {
  captureTopShapeObjectsFromSvgMarkup,
  mergeRenderedFloatingObjectsIntoSnapshot,
} from "./rendered-svg-floating-objects";

test("captureTopShapeObjectsFromSvgMarkup resolves translated top-shape footer objects from WPS page SVGs", () => {
  const objects = captureTopShapeObjectsFromSvgMarkup(`
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g id="top-shapes">
        <g id="shape_2_11" transform="translate(379, 1042)">
          <g clip-path="url(#CP_43816)">
            <g>
              <g id="main-content" font-style="normal" font-size="12" font-family="'Times New Roman'" font-weight="normal" fill="#000000">
                <g>
                  <text font-family="'Times New Roman'" opacity="0.6" x="0.00 15.00 24.00 " y="11.43 11.43 11.43 ">—7—</text>
                </g>
              </g>
              <clipPath id="CP_43816">
                <rect x="0" y="0" width="36" height="14.6484375"></rect>
              </clipPath>
            </g>
          </g>
        </g>
      </g>
      <g id="main">
        <text x="120" y="120">正文</text>
      </g>
    </svg>
  `, 10);

  expect(objects).toEqual([
    {
      objectId: "captured-top-shape:10:0",
      pageIndex: 10,
      kind: "floating-shape",
      rect: {
        left: 379,
        top: 1042,
        right: 415,
        bottom: 1056.65,
      },
      textDigest: "46966dd8",
    },
  ]);
});

test("mergeRenderedFloatingObjectsIntoSnapshot rewrites matching decorative floating-art rects from rendered SVG capture", () => {
  const snapshot: GeometrySnapshot = {
    sampleId: "sample",
    producer: "openword",
    version: 2,
    standardVersion: "strict-2026-04-19",
    pageCount: 1,
    pages: [{
      pageIndex: 0,
      pageNum: 1,
      outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
      lines: [],
      objects: [{ objectId: "obj:0:floating-shape:text:46966dd8" }],
    }],
    objects: [{
      objectId: "obj:0:floating-shape:text:46966dd8",
      pageIndex: 0,
      kind: "floating-shape",
      rect: { left: 380, top: 1045, right: 410, bottom: 1060 },
      textDigest: "46966dd8",
    }],
  };

  mergeRenderedFloatingObjectsIntoSnapshot(snapshot, [[{
    objectId: "captured-top-shape:0:0",
    pageIndex: 0,
    kind: "floating-shape",
    rect: { left: 379, top: 1042, right: 415, bottom: 1056.65 },
    textDigest: "46966dd8",
  }]]);

  expect(snapshot.objects[0]?.rect).toEqual({
    left: 379,
    top: 1042,
    right: 415,
    bottom: 1056.65,
  });
});
