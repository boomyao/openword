import { expect, test } from "bun:test";

import { createDocumentIR } from "../import/doc-factory";
import { convertDocumentIRToWps } from "./convert";

test("convertDocumentIRToWps preserves numbering justification and numbering tab stops", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    numbering: [
      {
        numId: "7",
        levels: [
          {
            level: 0,
            format: "decimal",
            text: "%1.",
            start: 1,
            suffix: "tab",
            justification: "right",
            paragraphProperties: {
              "ind.left": "720",
              "ind.hanging": "360",
            },
            tabs: [
              { position: 720, alignment: "left" },
            ],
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
            kind: "paragraph",
            text: "A",
            runs: [
              {
                kind: "run",
                text: "A",
              },
            ],
            properties: {
              numbering: { numId: "7", level: 0 },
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
  const level = wpsOutput.document.autoNumbers.autoNums[0]?.autoNum.levels[0];

  expect(level?.jc).toBe(2);
  expect(level?.charFollow).toBe(0);
  expect(level?.papx?.leftIndentAbs).toBe(720);
  expect(level?.papx?.firstLineIndentAbs).toBe(-360);
  expect(level?.papx?.tabStops?.stops).toEqual([
    { pos: 720, type: 0, leadType: 0 },
  ]);
});

test("convertDocumentIRToWps preserves numbering legal flags, restart metadata, and decimalZero mapping", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    numbering: [
      {
        numId: "5",
        levels: [
          {
            level: 0,
            format: "upperRoman",
            text: "Article %1.",
            start: 1,
          },
          {
            level: 1,
            format: "decimalZero",
            text: "Section %1.%2",
            start: 1,
            noRestart: true,
            restartAfterLevel: 1,
            isLegalNumberingStyle: true,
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
        blocks: [],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const [level0, level1] = wpsOutput.document.autoNumbers.autoNums[0]!.autoNum.levels;

  expect(level0?.nfc).toBe(1);
  expect(level1?.nfc).toBe(22);
  expect(level1?.legal).toBe(true);
  expect(level1?.noRestart).toBe(true);
  expect(level1?.restartAfterLevel).toBe(1);
});

test("convertDocumentIRToWps preserves non-equal section column definitions", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
          columns: {
            count: 2,
            equalWidth: false,
            separator: true,
            spaceTwip: 425,
            items: [
              { widthTwip: 2640, spaceTwip: 720 },
              { widthTwip: 5895 },
            ],
          },
        },
        blocks: [],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const columns = wpsOutput.document.rangeClasses.section[0]?.props.columns;

  expect(columns).toEqual({
    count: 2,
    equalWidth: false,
    hasCompartLine: true,
    space: 425,
    items: [
      { width: 2640, space: 720 },
      { width: 5895, space: undefined },
    ],
  });
});

test("convertDocumentIRToWps keeps WPS highlight colors and section page border enums aligned with the reverse chunks", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    styles: [
      {
        id: "1",
        type: "character",
        name: "Accent",
        runProperties: {
          highlight: "lightGray",
        },
      },
    ],
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
          pageBorders: {
            top: { type: "thinThickSmallGap", size: 8, color: "112233", space: 0 },
            bottom: { type: "thickThinSmallGap", size: 8, color: "445566", space: 0 },
          },
        },
        blocks: [],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const style = wpsOutput.document.styleSheet.find((entry) => entry.id === 1);
  const pageBorder = wpsOutput.document.rangeClasses.section[0]?.props.pageBorder;

  expect(style?.props?.chpx?.highlightColor).toBe("#c0c0c0");
  expect(pageBorder?.top?.style).toBe(9);
  expect(pageBorder?.bottom?.style).toBe(10);
});

test("convertDocumentIRToWps preserves style paragraph border spacing when OOXML border val is none", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    styles: [
      {
        id: "3",
        type: "paragraph",
        name: "header",
        resolvedParagraphProperties: {
          pBdr: JSON.stringify({
            top: { val: "none", sz: "0", space: "1" },
            bottom: { val: "none", sz: "0", space: "1" },
          }),
        },
      },
    ],
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const style = wpsOutput.document.styleSheet.find((entry) => entry.id === 3);

  expect(style?.props?.papx?.borderTop).toEqual({
    type: 0,
    size: 0,
    space: 1,
  });
  expect(style?.props?.papx?.borderBottom).toEqual({
    type: 0,
    size: 0,
    space: 1,
  });
});

test("convertDocumentIRToWps prefers raw paragraph style props over flattened resolved spacing", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    styles: [
      {
        id: "Normal",
        type: "paragraph",
        name: "Normal",
        isDefault: true,
        paragraphProperties: {
          "spacing.after": "160",
        },
      },
      {
        id: "Code",
        type: "paragraph",
        name: "Code",
        basedOn: "Normal",
        paragraphProperties: {
          keepLines: "1",
        },
        resolvedParagraphProperties: {
          keepLines: "1",
          "spacing.after": "160",
        },
      },
    ],
    sections: [
      {
        sectionIndex: 0,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const style = wpsOutput.document.styleSheet.find((entry) => entry.name === "Code");

  expect(style?.props?.papx?.keepLines).toBe(true);
  expect(style?.props?.papx?.paraMarginAfter).toBeUndefined();
  expect(style?.props?.papx?.baseStyle).toEqual({ id: 0, name: "Normal" });
});

test("convertDocumentIRToWps aligns section ranges to emitted section break positions", () => {
  const makeParagraph = (text: string, runs: Array<Record<string, unknown>>) => ({
    kind: "paragraph" as const,
    text,
    runs: runs.map((run) => ({ kind: "run" as const, ...run })),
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
          makeParagraph("Intro Link", [
            { text: "Intro " },
            { text: "Link", hyperlink: { relationshipId: "rId1" } },
          ]),
          {
            kind: "table",
            rows: [
              {
                cells: [
                  { blocks: [makeParagraph("Left", [{ text: "Left" }])] },
                  { blocks: [makeParagraph("Right", [{ text: "Right" }])] },
                ],
              },
            ],
          },
          makeParagraph("", []),
        ],
      },
      {
        sectionIndex: 1,
        properties: {
          headerReferences: [],
          footerReferences: [],
        },
        blocks: [
          makeParagraph("Tail", [{ text: "Tail" }]),
        ],
      },
    ],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const text = wpsOutput.textContent.text;
  const breakPos = text.indexOf("\f");
  const mainTextEnd = wpsOutput.document.rangeClasses.subdocument.mainText.pos
    + wpsOutput.document.rangeClasses.subdocument.mainText.len
    - 1;

  expect(breakPos).toBeGreaterThanOrEqual(0);
  expect(wpsOutput.document.rangeClasses.section[0]?.pos).toBe(breakPos);
  expect(wpsOutput.document.rangeClasses.section[1]?.pos).toBe(mainTextEnd);
  expect(text.slice(breakPos + 1)).toContain("Tail");
});
