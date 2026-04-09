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
