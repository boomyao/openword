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
