import { expect, test } from "bun:test";

import {
  buildNativeTableWrapPlacement,
  convertTableCellProperties,
  convertTableProperties,
} from "./table-mapper";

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

test("convertTableCellProperties preserves explicit none and nil cell borders", () => {
  const cellProps = convertTableCellProperties({
    borderTop: { type: "nil", size: 0, color: "auto", space: 0 },
    borderRight: { type: "none", size: 0, color: "auto", space: 1 },
  });

  expect(cellProps.borderTop).toEqual({
    type: 0,
    size: 0,
    color: "#000000",
    space: 0,
  });
  expect(cellProps.borderRight).toEqual({
    type: 0,
    size: 0,
    color: "#000000",
    space: 1,
  });
});

test("convertTableCellProperties maps OOXML vertical align values to WPS import codes", () => {
  expect(convertTableCellProperties({ verticalAlign: "top" })).toMatchObject({
    rawVerticalAlign: "top",
    vertAlign: 0,
  });
  expect(convertTableCellProperties({ verticalAlign: "center" })).toMatchObject({
    rawVerticalAlign: "center",
    vertAlign: 1,
  });
  expect(convertTableCellProperties({ verticalAlign: "bottom" })).toMatchObject({
    rawVerticalAlign: "bottom",
    vertAlign: 1,
  });
  expect(convertTableCellProperties({ verticalAlign: "both" })).toMatchObject({
    rawVerticalAlign: "both",
    vertAlign: 1,
  });
});

test("convertTableCellProperties normalizes explicit cell shading fill to CSS hex", () => {
  expect(convertTableCellProperties({ shading: "FFFFFF" })).toMatchObject({
    shading: "#FFFFFF",
  });
  expect(convertTableCellProperties({ shading: "#abcdef" })).toMatchObject({
    shading: "#abcdef",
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

test("buildNativeTableWrapPlacement normalizes tblpPr into WPS wrap placement sentinels", () => {
  expect(buildNativeTableWrapPlacement({
    tblpXSpec: "center",
    tblpYSpec: "top",
    horzAnchor: "margin",
    vertAnchor: "page",
    leftFromTextTwip: 180,
    rightFromTextTwip: 240,
    topFromTextTwip: 60,
    bottomFromTextTwip: 120,
  })).toEqual({
    wrapInfo: {
      mode: 0,
      horiAnchor: 0,
      vertAnchor: 1,
    },
    tableXPos: 32770,
    tableYPos: 32769,
    leftFromText: 180,
    rightFromText: 240,
    topFromText: 60,
    bottomFromText: 120,
    overLap: true,
  });

  expect(buildNativeTableWrapPlacement({
    tblpXTwip: -170,
    tblpYTwip: -725,
    horzAnchor: "page",
    vertAnchor: "text",
    leftFromTextTwip: 180,
    rightFromTextTwip: 180,
  })).toEqual({
    wrapInfo: {
      mode: 0,
      horiAnchor: 1,
      vertAnchor: 2,
    },
    tableXPos: -170,
    tableYPos: -725,
    leftFromText: 180,
    rightFromText: 180,
    topFromText: undefined,
    bottomFromText: undefined,
    overLap: true,
  });
});
