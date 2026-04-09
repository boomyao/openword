import { expect, test } from "bun:test";

import { resolveKnownWpsRemoteFamily } from "./wps-web-font-common";

test("resolveKnownWpsRemoteFamily maps Wingdings variants to WPS symbol font", () => {
  expect(resolveKnownWpsRemoteFamily("Wingdings")).toBe("Kingsoft Confetti");
  expect(resolveKnownWpsRemoteFamily("Wingdings 2")).toBe("Kingsoft Confetti");
  expect(resolveKnownWpsRemoteFamily("Webdings")).toBe("Kingsoft Confetti");
});

test("resolveKnownWpsRemoteFamily maps Symbol and math faces to WPS public fonts", () => {
  expect(resolveKnownWpsRemoteFamily("Symbol")).toBe("Kingsoft Sign");
  expect(resolveKnownWpsRemoteFamily("SymbolMT")).toBe("Kingsoft Sign");
  expect(resolveKnownWpsRemoteFamily("Cambria Math")).toBe("Kingsoft Math");
});
