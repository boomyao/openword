import { expect, test } from "bun:test";

import { convertTableCellProperties, convertTableProperties } from "./table-mapper";

test("table border conversion follows the WPS thin/thick compound enum order", () => {
  const tableProps = convertTableProperties({
    borderInsideH: { type: "thinThickMediumGap", size: 8, color: "112233", space: 0 },
    borderInsideV: { type: "thickThinLargeGap", size: 8, color: "445566", space: 0 },
  });
  const cellProps = convertTableCellProperties({
    borderTop: { type: "thinThickSmallGap", size: 8, color: "778899", space: 0 },
    borderBottom: { type: "thickThinSmallGap", size: 8, color: "aabbcc", space: 0 },
  });

  expect(tableProps.borderInsideH?.type).toBe(12);
  expect(tableProps.borderInsideV?.type).toBe(16);
  expect(cellProps.borderTop?.type).toBe(9);
  expect(cellProps.borderBottom?.type).toBe(10);
});

test("convertTableCellProperties preserves diagonal borders", () => {
  const cellProps = convertTableCellProperties({
    borderTl2Br: { type: "single", size: 8, color: "112233", space: 0 },
    borderTr2Bl: { type: "double", size: 12, color: "445566", space: 0 },
  });

  expect(cellProps.borderTl2Br).toEqual({
    type: 1,
    size: 8,
    color: "#112233",
    space: 0,
  });
  expect(cellProps.borderTr2Bl).toEqual({
    type: 7,
    size: 12,
    color: "#445566",
    space: 0,
  });
});

test("convertTableProperties preserves positioned table metadata", () => {
  const tableProps = convertTableProperties({
    positioning: {
      tblpXTwip: -120,
      tblpYTwip: 822,
      tblpXSpec: "center",
      tblpYSpec: "top",
      horzAnchor: "margin",
      vertAnchor: "page",
      leftFromTextTwip: 180,
      rightFromTextTwip: 240,
      topFromTextTwip: 60,
      bottomFromTextTwip: 120,
    },
  });

  expect(tableProps.positioning).toEqual({
    tblpX: -120,
    tblpY: 822,
    tblpXSpec: "center",
    tblpYSpec: "top",
    horzAnchor: "margin",
    vertAnchor: "page",
    leftFromText: 180,
    rightFromText: 240,
    topFromText: 60,
    bottomFromText: 120,
  });
});
