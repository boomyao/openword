import { expect, test } from "bun:test";

import { collectCorpusEntries, getDefaultValidationPhases, parseValidateCorpusArgs } from "./validate-corpus-svg";

test("parseValidateCorpusArgs reads phase and json flags", () => {
  expect(parseValidateCorpusArgs(["bun", "tools/validate-corpus-svg.ts"])).toEqual({ asJson: false });
  expect(parseValidateCorpusArgs(["bun", "tools/validate-corpus-svg.ts", "--json"])).toEqual({ asJson: true });
  expect(parseValidateCorpusArgs(["bun", "tools/validate-corpus-svg.ts", "--phase", "phase21"])).toEqual({
    asJson: false,
    phase: "phase21",
  });
  expect(parseValidateCorpusArgs(["bun", "tools/validate-corpus-svg.ts", "--phase=phase2", "--json"])).toEqual({
    asJson: true,
    phase: "phase2",
  });
});

test("collectCorpusEntries can filter to a single phase", () => {
  const phase21Entries = collectCorpusEntries(["phase21"]);

  expect(phase21Entries).toHaveLength(18);
  expect(phase21Entries.every((entry) => entry.phase === "phase21")).toBe(true);
  expect(phase21Entries[0]?.sampleId).toBe("corpus-libreoffice-176");
  expect(phase21Entries.at(-1)?.sampleId).toBe("corpus-libreoffice-193");
});

test("default validation phases keep phase1 last to avoid cross-phase layout drift", () => {
  const phases = getDefaultValidationPhases();

  expect(phases[0]).toBe("phase2");
  expect(phases.at(-1)).toBe("phase1");
  expect(new Set(phases).size).toBe(phases.length);
});
