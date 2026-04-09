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
