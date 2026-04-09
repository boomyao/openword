import { expect, test } from "bun:test";

import { createDocumentIR } from "../import/doc-factory";
import { convertDocumentIRToWps } from "./convert";

test("convertDocumentIRToWps stores anchor offsets in twips and preserves inside/outside margin enums", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "paragraph",
            text: "",
            runs: [
              {
                kind: "run",
                text: "",
                drawing: {
                  type: "anchor",
                  extentCx: 914400,
                  extentCy: 914400,
                  wrapType: "square",
                  positionH: { relativeFrom: "insideMargin", offset: 1270 },
                  positionV: { relativeFrom: "outsideMargin", offset: 2540 },
                },
              },
            ],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const anchor = wpsOutput.document.rangeClasses.anchor[0];

  expect(anchor?.anchorData?.horzRel).toBe(6);
  expect(anchor?.anchorData?.vertRel).toBe(7);
  expect(anchor?.anchorData?.relHorzPos).toBe(2);
  expect(anchor?.anchorData?.relVertPos).toBe(4);
});

test("convertDocumentIRToWps maps hAnsi and cs into the WPS slots used by getFontIndexEx", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "paragraph",
            text: "A",
            runs: [
              {
                kind: "run",
                text: "A",
                properties: {
                  fontAscii: "Calibri",
                  fontEastAsia: "宋体",
                  fontHAnsi: "Times New Roman",
                  fontCs: "Traditional Arabic",
                  fontHint: "eastAsia",
                },
              },
            ],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const firstChpx = wpsOutput.textContent.chpxRuns.find((run) => run.pos === 0)?.prop;
  const fonts = wpsOutput.document.fontTable.fonts;
  const getName = (index: number | undefined) => index === undefined ? undefined : fonts[index]?.name;

  expect(getName(firstChpx?.fontNameAscii)).toBe("Calibri");
  expect(getName(firstChpx?.fontNameAsiaEast)).toBe("宋体");
  expect(getName(firstChpx?.fontNameComplex)).toBe("Times New Roman");
  expect(getName(firstChpx?.fontNameFtcbi)).toBe("Traditional Arabic");
  expect(firstChpx?.shareHint).toBe(1);
});

test("convertDocumentIRToWps maps wrap side, effect extents, and wrap points into WPS anchor data", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "paragraph",
            text: "",
            runs: [
              {
                kind: "run",
                text: "",
                drawing: {
                  type: "anchor",
                  extentCx: 914400,
                  extentCy: 914400,
                  wrapType: "through",
                  wrapSide: "largest",
                  geometryCoordWidth: 43200,
                  geometryCoordHeight: 10800,
                  wrapDistanceLeft: 635,
                  wrapDistanceRight: 1270,
                  wrapDistanceTop: 1905,
                  wrapDistanceBottom: 2540,
                  effectExtent: {
                    left: 635,
                    right: 1270,
                    top: 1905,
                    bottom: 2540,
                  },
                  wrapPolygonPoints: [
                    { x: 0, y: 0 },
                    { x: 21600, y: 0 },
                    { x: 21600, y: 21600 },
                    { x: 0, y: 21600 },
                  ],
                },
              },
            ],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const anchor = wpsOutput.document.rangeClasses.anchor[0];

  expect(anchor?.anchorData?.wrapMode).toBe(2);
  expect(anchor?.anchorData?.wrapSide).toBe(3);
  expect(anchor?.anchorData?.distanceLeft).toBe(1);
  expect(anchor?.anchorData?.distanceRight).toBe(2);
  expect(anchor?.anchorData?.distanceTop).toBe(3);
  expect(anchor?.anchorData?.distanceBottom).toBe(4);
  expect(anchor?.anchorData?.effectExtents).toEqual({
    left: 1,
    right: 2,
    top: 3,
    bottom: 4,
  });
  expect(anchor?.anchorData?.wrapPoints).toEqual([
    { x: 0, y: 0 },
    { x: 21600, y: 0 },
    { x: 21600, y: 21600 },
    { x: 0, y: 21600 },
  ]);
  expect(anchor?.shapeData?.geometry2D).toEqual({
    coordWidth: 43200,
    coordHeight: 10800,
    preset: undefined,
  });
});

test("convertDocumentIRToWps maps drawing alignment and anchor flags into WPS anchor data", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "paragraph",
            text: "",
            runs: [
              {
                kind: "run",
                text: "",
                drawing: {
                  type: "anchor",
                  extentCx: 914400,
                  extentCy: 914400,
                  positionH: { relativeFrom: "margin", align: "center" },
                  positionV: { relativeFrom: "page", align: "bottom" },
                  allowOverlap: false,
                  layoutInCell: false,
                  relativeHeight: 17,
                },
              },
            ],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const anchor = wpsOutput.document.rangeClasses.anchor[0];

  expect(anchor?.anchorData?.horzAlign).toBe(2);
  expect(anchor?.anchorData?.vertAlign).toBe(3);
  expect(anchor?.anchorData?.allowover).toBe(false);
  expect(anchor?.anchorData?.layoutInCell).toBe(false);
  expect(anchor?.anchorData?.zorder).toBe(17);
});

test("convertDocumentIRToWps carries symbol font metadata into chpx runs", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "paragraph",
            text: String.fromCodePoint(0xF0A3),
            runs: [
              {
                kind: "run",
                text: String.fromCodePoint(0xF0A3),
                properties: {
                  symbolFontName: "Wingdings",
                  symbolChar: "F0A3",
                },
              },
            ],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const firstChpx = wpsOutput.textContent.chpxRuns.find((run) => run.pos === 0)?.prop;

  expect(firstChpx?.symbolFontName).toBe("Wingdings");
  expect(firstChpx?.symbolChar).toBe("F0A3");
});
