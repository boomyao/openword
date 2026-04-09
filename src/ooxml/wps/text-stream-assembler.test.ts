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
