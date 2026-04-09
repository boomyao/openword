import { expect, test } from "bun:test";

import { createDocumentIR } from "../../import/doc-factory";
import { collectFields } from "./field-collector";

test("collectFields preserves outer TOC fields when PAGEREF fields are nested inside the result", () => {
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
            text: "\x13 TOC \\o \"1-3\" \x14Heading 1\t\x13 PAGEREF _Toc1 \\h \x141\x15\x15",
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

  const fields = collectFields(doc.sections);

  expect(fields).toHaveLength(2);
  expect(fields[0]).toMatchObject({
    fieldType: "PAGEREF",
    instruction: "PAGEREF _Toc1 \\\\h",
    result: "1",
  });
  expect(fields[1]).toMatchObject({
    fieldType: "TOC",
    instruction: "TOC \\\\o \"1-3\"",
    result: "Heading 1\t1",
  });
});

test("collectFields preserves a TOC field that spans multiple paragraphs", () => {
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
            ],
            properties: {},
            bookmarks: [],
            bookmarkEndIds: [],
            commentIds: [],
            footnoteIds: [],
            endnoteIds: [],
          },
          {
            kind: "paragraph",
            text: "",
            runs: [
              { kind: "run", text: "Heading 2\t" },
              { kind: "run", text: "", fieldCharType: "begin" },
              { kind: "run", text: " PAGEREF _Toc2 \\\\h ", fieldInstruction: " PAGEREF _Toc2 \\\\h " },
              { kind: "run", text: "", fieldCharType: "separate" },
              { kind: "run", text: "3" },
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

  const fields = collectFields(doc.sections);

  expect(fields.map((field) => field.fieldType)).toEqual(["PAGEREF", "PAGEREF", "TOC"]);
  expect(fields[2]).toMatchObject({
    instruction: "TOC \\\\o \"1-3\"",
    result: "Heading 1\t1Heading 2\t3",
  });
});
