import { expect, test } from "bun:test";

import { LayoutDocument } from "./layout-document";

function createPositionMappingDoc() {
  const doc = Object.assign(Object.create(LayoutDocument.prototype), {
    text: "姓名\x07\x07学号\x07\r专业\x07\rA\r\bB\r\b\bC\r",
    syntheticPureTextTableRowEnds: undefined,
    getPapxAt(pos: number) {
      if (pos === 7 || pos === 11 || pos === 13 || pos === 16 || pos === 20) {
        return {
          tableRow: {
            tblPr: pos === 13 || pos === 16 ? { positioning: { tblpY: 0 } } : {},
            isCellEnd: true,
          },
        };
      }
      return {};
    },
    getFloatingAnchorAt() {
      return undefined;
    },
    getChpxAt(pos: number) {
      return pos === 14 || pos === 17 || pos === 18 ? { vanish: 1 } : {};
    },
  }) as LayoutDocument;

  return doc;
}

test("mapTextPositionToPureText inserts ordinary table row separators but skips positioned-table rows", () => {
  const doc = createPositionMappingDoc();

  expect(doc.mapTextPositionToPureText(0)).toBe(0);
  expect(doc.mapTextPositionToPureText(8)).toBe(9);
  expect(doc.mapTextPositionToPureText(12)).toBe(14);
  expect(doc.mapTextPositionToPureText(19)).toBe(21);
  expect(doc.mapTextPositionToPureText(21)).toBe(24);
});
