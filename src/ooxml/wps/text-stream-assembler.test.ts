import { expect, test } from "bun:test";

import { createDocumentIR } from "../import/doc-factory";
import { convertDocumentIRToWps } from "./convert";
import { OOXML_SHD_VAL_MAP } from "./shading-texture";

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

test("convertDocumentIRToWps preserves field instruction text for PAGE switch formatting", () => {
  const instructionText = " PAGE \\* roman \\* MERGEFORMAT ";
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
            text: "1",
            runs: [
              { kind: "run", text: "", fieldCharType: "begin" },
              { kind: "run", text: "", fieldInstruction: instructionText },
              { kind: "run", text: "", fieldCharType: "separate" },
              { kind: "run", text: "1" },
              { kind: "run", text: "", fieldCharType: "end" },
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
  const text = wpsOutput.textContent.text;
  const field = wpsOutput.document.rangeClasses.field[0];

  expect(text).toContain(`\x13${instructionText}\x141\x15`);
  expect(field?.fieldType).toBe("PAGE");
  expect(field?.instruction).toBe("PAGE \\* roman \\* MERGEFORMAT");
  expect(field?.separatorOffset).toBe(instructionText.length + 1);
  expect(field?.len).toBe(instructionText.length + 4);
});

test("convertDocumentIRToWps applies paragraph-mark run properties to the emitted para mark", () => {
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
            runs: [],
            properties: {
              paraMarkRunProperties: {
                fontAscii: "宋体",
                fontHAnsi: "宋体",
                fontCs: "宋体",
                fontSizeHalfPoint: 52,
              },
            },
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
  const paraMark = wpsOutput.textContent.chpxRuns.find((run) => run.pos === 0)?.prop;
  const fonts = wpsOutput.document.fontTable.fonts;
  const getName = (index: number | undefined) => index === undefined ? undefined : fonts[index]?.name;

  expect(paraMark?.special).toBe(true);
  expect(paraMark?.fontSizeNormal).toBe(520);
  expect(getName(paraMark?.fontNameAscii)).toBe("宋体");
  expect(getName(paraMark?.fontNameComplex)).toBe("宋体");
  expect(getName(paraMark?.fontNameFtcbi)).toBe("宋体");
});

test("convertDocumentIRToWps wraps block SDT contents with hidden stream markers", () => {
  const instructionText = "PAGE   \\* MERGEFORMAT";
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
            kind: "sdt",
            properties: {
              sdtType: "docPartObj",
            },
            blocks: [
              {
                kind: "paragraph",
                text: `${instructionText}1`,
                runs: [
                  { kind: "run", text: "", fieldCharType: "begin" },
                  { kind: "run", text: instructionText, fieldInstruction: instructionText },
                  { kind: "run", text: "", fieldCharType: "separate" },
                  { kind: "run", text: "1" },
                  { kind: "run", text: "", fieldCharType: "end" },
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
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  expect(wpsOutput.textContent.text).toContain(`\x03\x13${instructionText}\x141\x15\x04\r`);
});

test("convertDocumentIRToWps carries legacy checkbox form field data into WPS field ranges", () => {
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
            text: "☒",
            runs: [
              {
                kind: "run",
                text: "",
                fieldCharType: "begin",
                formFieldData: {
                  type: "checkbox",
                  autoSize: true,
                  defaultCheck: true,
                  checked: false,
                },
              },
              { kind: "run", text: "", fieldInstruction: " FORMCHECKBOX " },
              { kind: "run", text: "", fieldCharType: "separate" },
              { kind: "run", text: "☒" },
              { kind: "run", text: "", fieldCharType: "end" },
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
  const field = wpsOutput.document.rangeClasses.field[0];

  expect(field?.fieldType).toBe("FORMCHECKBOX");
  expect(field?.data).toEqual({
    type: "checkbox",
    autoSize: true,
    defaultCheck: true,
    checked: false,
  });
});

test("convertDocumentIRToWps maps run highlights and paragraph borders to the WPS palette and enum order", () => {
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
            text: "ABC",
            runs: [
              { kind: "run", text: "A", properties: { highlight: "darkBlue", borderType: "thinThickSmallGap", borderSize: 8 } },
              { kind: "run", text: "B", properties: { highlight: "darkGray" } },
              { kind: "run", text: "C", properties: { highlight: "lightGray" } },
            ],
            properties: {
              borderTop: { type: "thickThinSmallGap", size: 8, color: "ff0000", space: 0 },
              borderBottom: { type: "thinThickMediumGap", size: 8, color: "00ff00", space: 0 },
            },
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
  const highlightByPos = new Map(
    wpsOutput.textContent.chpxRuns
      .filter((run) => run.pos < 3 && run.len === 1)
      .map((run) => [run.pos, run.prop.highlightColor]),
  );
  const runBorder = wpsOutput.textContent.chpxRuns.find((run) => run.pos === 0 && run.len === 1)?.prop.borderType;
  const papx = wpsOutput.textContent.papxRuns[0]?.prop;

  expect(highlightByPos.get(0)).toBe("#000080");
  expect(highlightByPos.get(1)).toBe("#808080");
  expect(highlightByPos.get(2)).toBe("#c0c0c0");
  expect(runBorder).toBe(9);
  expect(papx?.borderTop?.type).toBe(10);
  expect(papx?.borderBottom?.type).toBe(12);
});

test("convertDocumentIRToWps keeps paragraph border spacing when the border style is none", () => {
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
            runs: [{ kind: "run", text: "A", properties: {} }],
            properties: {
              borderTop: { type: "none", size: 0, color: "auto", space: 1 },
              borderBottom: { type: "none", size: 0, color: "auto", space: 1 },
            },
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
  const papx = wpsOutput.textContent.papxRuns[0]?.prop;

  expect(papx?.borderTop).toEqual({ type: 0, size: 0, space: 1 });
  expect(papx?.borderBottom).toEqual({ type: 0, size: 0, space: 1 });
});

test("convertDocumentIRToWps recursively flattens nested group shapes and preserves textbox metadata", () => {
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
                  extentCx: 635000,
                  extentCy: 635000,
                  positionH: { relativeFrom: "margin", offset: 0 },
                  positionV: { relativeFrom: "margin", offset: 0 },
                  groupChildOffset: { x: 0, y: 0, cx: 635000, cy: 635000 },
                  groupChildren: [
                    {
                      type: "anchor",
                      extentCx: 127000,
                      extentCy: 127000,
                      positionH: { relativeFrom: "group", offset: 63500 },
                      positionV: { relativeFrom: "group", offset: 127000 },
                      groupChildOffset: { x: 0, y: 0, cx: 127000, cy: 127000 },
                      groupChildren: [
                        {
                          type: "anchor",
                          extentCx: 63500,
                          extentCy: 76200,
                          positionH: { relativeFrom: "group", offset: 31750 },
                          positionV: { relativeFrom: "group", offset: 38100 },
                          textboxBlocks: [
                            {
                              kind: "paragraph",
                              text: "A",
                              runs: [{ kind: "run", text: "A" }],
                              properties: {},
                              bookmarks: [],
                              bookmarkEndIds: [],
                              commentIds: [],
                              footnoteIds: [],
                              endnoteIds: [],
                            },
                          ],
                          textboxBodyProperties: { verticalAlign: "ctr" },
                          fontRefColor: "#123456",
                          fontRefKind: "minor",
                          presetGeometry: "rect",
                        },
                      ],
                    },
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
  const anchors = wpsOutput.document.rangeClasses.anchor;
  const nestedLeaf = anchors[1];

  expect(anchors).toHaveLength(2);
  expect(nestedLeaf?.anchorData?.relHorzPos).toBe(150);
  expect(nestedLeaf?.anchorData?.relVertPos).toBe(260);
  expect(nestedLeaf?.shapeData?.textboxVerticalAlign).toBe("ctr");
  expect(nestedLeaf?.shapeData?.fontRefColor).toBe("#123456");
  expect(nestedLeaf?.shapeData?.fontRefKind).toBe("minor");
  expect(nestedLeaf?.shapeData?.hasTextbox).toBe(true);
  expect(nestedLeaf?.shapeData?.textRange).toEqual({ pos: expect.any(Number), len: 2, refId: expect.any(Number) });
});

test("convertDocumentIRToWps carries ruby raise and base span metadata into chpx", () => {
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
            text: "漢",
            runs: [
              {
                kind: "run",
                text: "漢",
                ruby: {
                  rubyText: "かん",
                  baseText: "漢",
                  rubyFontFamily: "MS Mincho",
                  rubyFontSizeHps: 12,
                  hpsRaise: 18,
                  alignment: "distributeLetter",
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
  const rubyData = wpsOutput.textContent.chpxRuns.find((run) => run.prop.rubyData)?.prop.rubyData;

  expect(rubyData).toEqual({
    rubyText: "かん",
    rubyFontFamily: "MS Mincho",
    rubyFontSizePx: 8,
    raisePx: 12,
    alignment: 3,
    baseTextLen: 1,
  });
});

test("convertDocumentIRToWps preserves textbox auto-fit and image crop rectangles on anchors", () => {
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
                  extentCy: 457200,
                  imageDataUrl: "data:image/png;base64,AAAA",
                  cropRect: { l: 10000, t: 5000, r: 15000, b: 20000 },
                  textboxBlocks: [
                    {
                      kind: "paragraph",
                      text: "A",
                      runs: [{ kind: "run", text: "A" }],
                      properties: {},
                      bookmarks: [],
                      bookmarkEndIds: [],
                      commentIds: [],
                      footnoteIds: [],
                      endnoteIds: [],
                    },
                  ],
                  textboxBodyProperties: {
                    wrap: "none",
                    autoFit: "spAutoFit",
                  },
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

  expect(anchor?.shapeData?.textboxWrap).toBe("none");
  expect(anchor?.shapeData?.textboxAutoFit).toBe("spAutoFit");
  expect(anchor?.shapeData?.cropRect).toEqual({ l: 10000, t: 5000, r: 15000, b: 20000 });
  expect(anchor?.shapeData?.fill?.srcRect).toEqual({ l: 10000, t: 5000, r: 15000, b: 20000 });
});

test("convertDocumentIRToWps maps behindDoc anchors to WPS layer 1 and applies default textbox insets", () => {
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
                  extentCy: 457200,
                  wrapType: "none",
                  behindDoc: true,
                  textboxBlocks: [
                    {
                      kind: "paragraph",
                      text: "A",
                      runs: [{ kind: "run", text: "A" }],
                      properties: {},
                      bookmarks: [],
                      bookmarkEndIds: [],
                      commentIds: [],
                      footnoteIds: [],
                      endnoteIds: [],
                    },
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

  expect(anchor?.anchorData?.layer).toBe(1);
  expect(anchor?.shapeData?.leftPadding).toBe(91440);
  expect(anchor?.shapeData?.topPadding).toBe(45720);
  expect(anchor?.shapeData?.rightPadding).toBe(91440);
  expect(anchor?.shapeData?.bottomPadding).toBe(45720);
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

test("convertDocumentIRToWps keeps nested TOC and PAGEREF field ranges", () => {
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
              { kind: "run", text: "", fieldCharType: "begin" },
              { kind: "run", text: " TOC \\\\o \"1-3\" ", fieldInstruction: " TOC \\\\o \"1-3\" " },
              { kind: "run", text: "", fieldCharType: "separate" },
              { kind: "run", text: "Heading 1\t" },
              { kind: "run", text: "", fieldCharType: "begin" },
              { kind: "run", text: " PAGEREF _Toc1 \\\\h ", fieldInstruction: " PAGEREF _Toc1 \\\\h " },
              { kind: "run", text: "", fieldCharType: "separate" },
              { kind: "run", text: "1" },
              { kind: "run", text: "", fieldCharType: "end" },
              { kind: "run", text: "", fieldCharType: "end" },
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
  const fields = wpsOutput.document.rangeClasses.field;

  expect(fields).toHaveLength(2);
  expect(fields[0]?.fieldType).toBe("PAGEREF");
  expect(fields[0]?.separatorOffset).toBeGreaterThan(0);
  expect(fields[1]?.fieldType).toBe("TOC");
  expect(fields[1]?.separatorOffset).toBeGreaterThan(0);
  expect(fields[1]!.pos).toBeLessThan(fields[0]!.pos);
  expect(fields[1]!.len).toBeGreaterThan(fields[0]!.len);
});

test("convertDocumentIRToWps serializes field instructions into the text stream while retaining TOC, PAGEREF, and HYPERLINK ranges", () => {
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
              { kind: "run", text: "", fieldCharType: "begin" },
              { kind: "run", text: " TOC \\\\o \"1-3\" ", fieldInstruction: " TOC \\\\o \"1-3\" " },
              { kind: "run", text: "", fieldCharType: "separate" },
              { kind: "run", text: "Entry", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: "\t", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: "", fieldCharType: "begin", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: " PAGEREF _Toc1 \\\\h ", fieldInstruction: " PAGEREF _Toc1 \\\\h ", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: "", fieldCharType: "separate", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: "1", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: "", fieldCharType: "end", hyperlink: { anchor: "_Toc1" } },
              { kind: "run", text: "", fieldCharType: "end" },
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
  const text = wpsOutput.textContent.text;
  const renderableText = text
    .replace(/\x13[^\x14]*\x14/g, "")
    .replace(/[\x13\x14\x15\r]/g, "");
  const fields = wpsOutput.document.rangeClasses.field;

  expect(text).toContain("TOC");
  expect(text).toContain("PAGEREF");
  expect(text).toContain("HYPERLINK");
  expect(renderableText).toContain("Entry\t1");
  expect(fields.map((field) => field.fieldType)).toEqual(["PAGEREF", "HYPERLINK", "TOC"]);
});

test("convertDocumentIRToWps layers table style conditionals onto both cell borders and cell text", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    styles: [
      {
        id: "AccentTable",
        type: "table",
        name: "Accent Table",
        runProperties: {
          color: "365F91",
        },
        tblStyleProperties: [
          {
            type: "firstRow",
            paragraphProperties: {
              "spacing.before": "0",
              "spacing.after": "0",
              "spacing.line": "240",
              "spacing.lineRule": "auto",
            },
            runProperties: {
              b: "1",
              bCs: "1",
            },
            cellBorderTop: { type: "single", size: 8, color: "4F81BD", space: 0 },
            cellBorderBottom: { type: "single", size: 8, color: "4F81BD", space: 0 },
          },
          {
            type: "firstCol",
            runProperties: {
              b: "1",
            },
          },
          {
            type: "band1Horz",
            cellShading: "#D3DFEE",
          },
        ],
      },
    ],
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          {
            kind: "table",
            properties: {
              style: "AccentTable",
              look: "00A0",
            },
            rows: [
              {
                properties: {},
                cells: [
                  {
                    properties: {},
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "A",
                        runs: [{ kind: "run", text: "A" }],
                        properties: {},
                        bookmarks: [],
                        bookmarkEndIds: [],
                        commentIds: [],
                        footnoteIds: [],
                        endnoteIds: [],
                      },
                    ],
                  },
                  {
                    properties: {},
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "B",
                        runs: [{ kind: "run", text: "B" }],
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
              },
              {
                properties: {},
                cells: [
                  {
                    properties: {},
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "C",
                        runs: [{ kind: "run", text: "C" }],
                        properties: {},
                        bookmarks: [],
                        bookmarkEndIds: [],
                        commentIds: [],
                        footnoteIds: [],
                        endnoteIds: [],
                      },
                    ],
                  },
                  {
                    properties: {},
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "D",
                        runs: [{ kind: "run", text: "D" }],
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
              },
            ],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const chpxRuns = wpsOutput.textContent.chpxRuns;
  const papxRuns = wpsOutput.textContent.papxRuns;

  const headerFirstCellText = chpxRuns.find((run) => run.pos === 0)?.prop;
  const headerSecondCellText = chpxRuns.find((run) => run.pos === 2)?.prop;
  const bodyFirstCellText = chpxRuns.find((run) => run.pos === 5)?.prop;
  const bodySecondCellText = chpxRuns.find((run) => run.pos === 7)?.prop;
  const headerFirstCellPara = papxRuns.find((run) => run.pos === 0)?.prop;
  const bodyFirstCellPara = papxRuns.find((run) => run.pos === 4)?.prop;

  expect(headerFirstCellText?.bold).toBe(1);
  expect(headerFirstCellText?.boldCs).toBe(1);
  expect(headerFirstCellText?.fontColor).toBe("#365F91");
  expect(headerSecondCellText?.bold).toBe(1);
  expect(bodyFirstCellText?.bold).toBe(1);
  expect(bodyFirstCellText?.fontColor).toBe("#365F91");
  expect(bodySecondCellText?.bold).toBeUndefined();
  expect(bodySecondCellText?.fontColor).toBe("#365F91");

  expect(headerFirstCellPara?.lineSpacing).toEqual({ rule: "auto", value: 240 });
  expect(headerFirstCellPara?.tableRow).toMatchObject({
    tcPr: {
      borderTop: { type: 1, color: "#4F81BD", size: 8, space: 0 },
      borderBottom: { type: 1, color: "#4F81BD", size: 8, space: 0 },
    },
  });
  expect(bodyFirstCellPara?.tableRow).toMatchObject({
    tcPr: {
      shading: "#D3DFEE",
    },
  });
});

test("convertDocumentIRToWps carries positioned table metadata into papx tableRow props", () => {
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
            kind: "table",
            properties: {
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
            },
            rows: [
              {
                properties: {},
                cells: [
                  {
                    properties: {},
                    blocks: [
                      {
                        kind: "paragraph",
                        text: "A",
                        runs: [{ kind: "run", text: "A" }],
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
              },
            ],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const tablePara = wpsOutput.textContent.papxRuns.find((run) => run.pos === 0)?.prop;

  expect(tablePara?.tableRow).toMatchObject({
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
    tblPr: {
      positioning: {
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
      },
    },
  });
});

test("convertDocumentIRToWps preserves nested positioned table metadata when an outer cell patches tableRow", () => {
  const paragraph = (text: string) => ({
    kind: "paragraph" as const,
    text,
    runs: [{ kind: "run" as const, text }],
    properties: {},
    bookmarks: [],
    bookmarkEndIds: [],
    commentIds: [],
    footnoteIds: [],
    endnoteIds: [],
  });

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
            kind: "table",
            properties: {
              width: 9000,
              widthType: "dxa",
              layout: "fixed",
            },
            rows: [
              {
                properties: {},
                cells: [
                  {
                    properties: {
                      width: 3000,
                      widthType: "dxa",
                    },
                    blocks: [
                      {
                        kind: "table",
                        properties: {
                          positioning: {
                            tblpXTwip: -170,
                            tblpYTwip: -725,
                            horzAnchor: "page",
                            vertAnchor: "text",
                            leftFromTextTwip: 180,
                            rightFromTextTwip: 180,
                          },
                        },
                        rows: [
                          {
                            properties: {},
                            cells: [{ properties: {}, blocks: [paragraph("A")] }],
                          },
                        ],
                      },
                      paragraph("Tail"),
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const positionedRun = wpsOutput.textContent.papxRuns.find((run) => !!run.prop.positionedTableRow);

  expect(positionedRun?.prop.positionedTableRow).toMatchObject({
    wrapInfo: {
      mode: 0,
      horiAnchor: 1,
      vertAnchor: 2,
    },
    tableXPos: -170,
    tableYPos: -725,
    leftFromText: 180,
    rightFromText: 180,
    overLap: true,
    tblPr: {
      positioning: {
        tblpX: -170,
        tblpY: -725,
        horzAnchor: "page",
        vertAnchor: "text",
        leftFromText: 180,
        rightFromText: 180,
      },
    },
  });
  expect(positionedRun?.prop.tableRow).toMatchObject({
    tblPr: {
      width: { type: 1, width: 9000 },
    },
  });
});

test("convertDocumentIRToWps inserts hidden row-end markers for positioned tables", () => {
  const paragraph = (text: string) => ({
    kind: "paragraph" as const,
    text,
    runs: [{ kind: "run" as const, text }],
    properties: {},
    bookmarks: [],
    bookmarkEndIds: [],
    commentIds: [],
    footnoteIds: [],
    endnoteIds: [],
  });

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
            kind: "table",
            properties: {
              positioning: {
                tblpYTwip: 0,
                vertAnchor: "page",
              },
            },
            rows: [
              {
                properties: {},
                cells: [{ properties: {}, blocks: [paragraph("A")] }],
              },
              {
                properties: {},
                cells: [{ properties: {}, blocks: [paragraph("B")] }],
              },
            ],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const { text, chpxRuns, papxRuns } = wpsOutput.textContent;

  expect(text.slice(0, 6)).toBe("A\rB\r\b\b");
  expect(wpsOutput.document.rangeClasses.subdocument.mainText.len).toBe(6);
  expect(chpxRuns.find((run) => run.pos === 4 && run.len === 2)?.prop).toMatchObject({
    special: true,
    vanish: 1,
  });
  expect(papxRuns.find((run) => run.pos === 0)?.len).toBe(2);
  expect(papxRuns.find((run) => run.pos === 2)?.len).toBe(2);
});

test("convertDocumentIRToWps inserts hidden row separators for the structural inline merged form-table pattern", () => {
  const paragraph = (text: string) => ({
    kind: "paragraph" as const,
    text,
    runs: [{ kind: "run" as const, text }],
    properties: {},
    bookmarks: [],
    bookmarkEndIds: [],
    commentIds: [],
    footnoteIds: [],
    endnoteIds: [],
  });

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
            kind: "table",
            gridColumnsTwip: [1980, 2265, 95, 1325, 1035, 2360],
            rows: [
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("A")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("B")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("C")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("D")] }, { properties: {}, blocks: [paragraph("E")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("F")] }, { properties: {}, blocks: [paragraph("G")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("H")] }, { properties: {}, blocks: [paragraph("I")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("J")] }, { properties: {}, blocks: [paragraph("K")] }, { properties: {}, blocks: [paragraph("L")] }, { properties: {}, blocks: [paragraph("M")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("N")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("O")] }, { properties: {}, blocks: [paragraph("")] }] },
            ],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const { text, chpxRuns } = wpsOutput.textContent;

  expect(text).toContain("\r\bB");
  expect(text).toContain("\r\bN");
  expect(chpxRuns.find((run) => run.len === 1 && run.pos > 0 && text[run.pos] === "\b")?.prop).toMatchObject({
    special: true,
    vanish: 1,
  });
  expect(chpxRuns.filter((run) => run.len === 1 && text[run.pos] === "\b")).toHaveLength(11);
  expect(chpxRuns.find((run) => run.len === 1 && run.pos === text.lastIndexOf("\b"))?.prop).toMatchObject({
    special: true,
    vanish: 1,
  });
});

test("convertDocumentIRToWps skips hidden row separators when the inline form-table lacks the narrow separator grid", () => {
  const paragraph = (text: string) => ({
    kind: "paragraph" as const,
    text,
    runs: [{ kind: "run" as const, text }],
    properties: {},
    bookmarks: [],
    bookmarkEndIds: [],
    commentIds: [],
    footnoteIds: [],
    endnoteIds: [],
  });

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
            kind: "table",
            gridColumnsTwip: [1980, 2265, 240, 1325, 1035, 2360],
            rows: [
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("A")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("B")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("C")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("D")] }, { properties: {}, blocks: [paragraph("E")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("F")] }, { properties: {}, blocks: [paragraph("G")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("H")] }, { properties: {}, blocks: [paragraph("I")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("J")] }, { properties: {}, blocks: [paragraph("K")] }, { properties: {}, blocks: [paragraph("L")] }, { properties: {}, blocks: [paragraph("M")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("N")] }, { properties: {}, blocks: [paragraph("")] }] },
              { properties: {}, cells: [{ properties: {}, blocks: [paragraph("O")] }, { properties: {}, blocks: [paragraph("")] }] },
            ],
          },
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);

  expect(wpsOutput.textContent.text.includes("\b")).toBe(false);
});

test("convertDocumentIRToWps maps paragraph shading patterns into papx shading fields", () => {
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
            runs: [{ kind: "run", text: "A" }],
            properties: {
              shading: "#112233",
              shadingForeColor: "#abcdef",
              shadingVal: "pct20",
            },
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
  const papx = wpsOutput.textContent.papxRuns[0]?.prop;

  expect(papx?.shadingFillColor).toBe("#112233");
  expect(papx?.shadingBackColor).toBe("#abcdef");
  expect(papx?.shadingTexture).toBe(OOXML_SHD_VAL_MAP.pct20);
});
