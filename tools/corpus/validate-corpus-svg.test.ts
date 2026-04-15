import { expect, test } from "bun:test";

import { collectCorpusEntries, getDefaultValidationPhases, parseValidateCorpusArgs } from "./validate-corpus-svg";

test("parseValidateCorpusArgs reads phase and json flags", () => {
  expect(parseValidateCorpusArgs(["bun", "tools/corpus/validate-corpus-svg.ts"])).toEqual({ asJson: false });
  expect(parseValidateCorpusArgs(["bun", "tools/corpus/validate-corpus-svg.ts", "--json"])).toEqual({ asJson: true });
  expect(parseValidateCorpusArgs(["bun", "tools/corpus/validate-corpus-svg.ts", "--phase", "phase22"])).toEqual({
    asJson: false,
    phase: "phase22",
  });
  expect(parseValidateCorpusArgs(["bun", "tools/corpus/validate-corpus-svg.ts", "--phase=phase5", "--json"])).toEqual({
    asJson: true,
    phase: "phase5",
  });
});

test("collectCorpusEntries can filter to a single phase", () => {
  const phase1Entries = collectCorpusEntries(["phase1"]);

  expect(phase1Entries).toHaveLength(16);
  expect(phase1Entries.every((entry) => entry.phase === "phase1")).toBe(true);
  expect(phase1Entries[0]?.sampleId).toBe("corpus-bid-001");
  expect(phase1Entries[phase1Entries.length - 1]?.sampleId).toBe("corpus-gov-005");
});

test("default validation phases keep phase1 last to avoid cross-phase layout drift", () => {
  const phases = getDefaultValidationPhases();

  expect(phases[0]).toBe("phase5");
  expect(phases[phases.length - 1]).toBe("phase1");
  expect(new Set(phases).size).toBe(phases.length);
});
