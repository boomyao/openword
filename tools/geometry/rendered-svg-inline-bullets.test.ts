import { expect, test } from "bun:test";

import {
  captureRenderedInlineBulletsFromSvgMarkup,
  mergeRenderedInlineBulletsIntoSnapshot,
} from "./rendered-svg-inline-bullets";

import type { GeometrySnapshot } from "../../src/viewer/debug/export-geometry-snapshot";

test("mergeRenderedInlineBulletsIntoSnapshot anchors square bullets to the nearest line range", () => {
  const snapshot: GeometrySnapshot = {
    sampleId: "sample",
    producer: "openword",
    version: 2,
    standardVersion: "strict-2026-04-19",
    pageCount: 1,
    pages: [{
      pageIndex: 0,
      pageNum: 1,
      outerRect: { left: 0, top: 0, right: 200, bottom: 200 },
      lines: [{
        lineId: "line-0",
        pageIndex: 0,
        range: { pos: 100, len: 12 },
        rect: { left: 28, top: 20, right: 180, bottom: 62 },
      }],
      objects: [],
    }],
    objects: [],
  };

  mergeRenderedInlineBulletsIntoSnapshot(snapshot, [[{
    pageIndex: 0,
    kind: "squareBullet",
    rect: { left: 2, top: 31, right: 12.54, bottom: 41.54 },
  }]]);

  expect(snapshot.objects).toHaveLength(1);
  expect(snapshot.pages[0]?.objects).toEqual([{ objectId: "inline-bullet-0-100-0" }]);
  expect(snapshot.objects[0]).toMatchObject({
    kind: "inline-bullet",
    anchorRange: { pos: 100, len: 12 },
    rect: { left: 2, top: 31, right: 12.54, bottom: 41.54 },
  });
});

test("captureRenderedInlineBulletsFromSvgMarkup reads translated square bullet uses", () => {
  const bullets = captureRenderedInlineBulletsFromSvgMarkup(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
      <defs><svg id="squareBullet"/></defs>
      <svg x="10" y="20">
        <g transform="translate(5, 6)">
          <use x="1.8" y="2.5" xlink:href="#squareBullet" width="10.54" height="10.54"/>
        </g>
      </svg>
    </svg>`,
    2,
  );

  expect(bullets).toEqual([{
    pageIndex: 2,
    kind: "squareBullet",
    rect: {
      left: 16.8,
      top: 28.5,
      right: 27.34,
      bottom: 39.04,
    },
  }]);
});
