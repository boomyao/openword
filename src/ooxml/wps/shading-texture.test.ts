import { expect, test } from "bun:test";

import { OOXML_SHD_VAL_MAP, resolveShading } from "./shading-texture";

test("resolveShading normalizes white-on-black percentage fills to the WPS gray solid", () => {
  const shading = resolveShading("#ffffff", "#000000", OOXML_SHD_VAL_MAP.pct20, true);

  expect(shading).toEqual({
    color: "#CCCCCC",
    isPattern: false,
    texture: 1,
    patternBack: "#ffffff",
    patternFill: "#CCCCCC",
  });
});

test("resolveShading skips white paragraph clear shading the way WPS does", () => {
  expect(resolveShading("#ffffff", undefined, OOXML_SHD_VAL_MAP.clear, true)).toBeNull();
});
