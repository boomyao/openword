import type {
  StaticLayoutBoundaryHint,
  StaticLayoutConfig,
  StaticLayoutDelimitedPhraseHint,
} from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";
import {
  loadLayoutRegressionFixtures,
  runLayoutRegressionForSample,
} from "./layout-regression-harness.ts";

interface ProbeScenario {
  id: string;
  family: keyof StaticLayoutConfig;
  mode: "family" | "item";
  detail?: string;
  apply(base: StaticLayoutConfig): StaticLayoutConfig;
}

interface ProbeResult {
  id: string;
  family: keyof StaticLayoutConfig;
  mode: "family" | "item";
  detail?: string;
  ok: boolean;
  failingSamples: Array<{
    sampleId: string;
    mismatchCount: number;
    firstMismatch: string | null;
  }>;
}

function describeBoundaryHint(hint: StaticLayoutBoundaryHint): string {
  return `${hint.lineSuffix}|${hint.nextPrefix}|${hint.extendBy}`;
}

function describeDelimitedPhraseHint(hint: StaticLayoutDelimitedPhraseHint): string {
  return `${hint.opener}|${hint.closer}`;
}

function removeArrayItem<T>(
  values: T[] | undefined,
  indexToRemove: number,
): T[] {
  return (values ?? []).filter((_, index) => index !== indexToRemove);
}

function buildProbeScenarios(base: StaticLayoutConfig): ProbeScenario[] {
  const scenarios: ProbeScenario[] = [
    {
      id: "family-line-lookahead-markers",
      family: "lineLookaheadMarkers",
      mode: "family",
      apply: (config) => ({ ...config, lineLookaheadMarkers: [] }),
    },
    {
      id: "family-trailing-digit-join-markers",
      family: "trailingDigitJoinMarkers",
      mode: "family",
      apply: (config) => ({ ...config, trailingDigitJoinMarkers: [] }),
    },
    {
      id: "family-non-breaking-delimited-phrases",
      family: "nonBreakingDelimitedPhrases",
      mode: "family",
      apply: (config) => ({ ...config, nonBreakingDelimitedPhrases: [] }),
    },
    {
      id: "family-split-label-boundary-hints",
      family: "splitLabelBoundaryHints",
      mode: "family",
      apply: (config) => ({ ...config, splitLabelBoundaryHints: [] }),
    },
    {
      id: "family-structured-boundary-hints",
      family: "structuredBoundaryHints",
      mode: "family",
      apply: (config) => ({ ...config, structuredBoundaryHints: [] }),
    },
  ];

  (base.lineLookaheadMarkers ?? []).forEach((marker, index) => {
    scenarios.push({
      id: `item-line-lookahead-markers-${index + 1}`,
      family: "lineLookaheadMarkers",
      mode: "item",
      detail: marker,
      apply: (config) => ({
        ...config,
        lineLookaheadMarkers: removeArrayItem(config.lineLookaheadMarkers, index),
      }),
    });
  });

  (base.trailingDigitJoinMarkers ?? []).forEach((marker, index) => {
    scenarios.push({
      id: `item-trailing-digit-join-markers-${index + 1}`,
      family: "trailingDigitJoinMarkers",
      mode: "item",
      detail: marker,
      apply: (config) => ({
        ...config,
        trailingDigitJoinMarkers: removeArrayItem(config.trailingDigitJoinMarkers, index),
      }),
    });
  });

  (base.nonBreakingDelimitedPhrases ?? []).forEach((hint, index) => {
    scenarios.push({
      id: `item-non-breaking-delimited-phrases-${index + 1}`,
      family: "nonBreakingDelimitedPhrases",
      mode: "item",
      detail: describeDelimitedPhraseHint(hint),
      apply: (config) => ({
        ...config,
        nonBreakingDelimitedPhrases: removeArrayItem(config.nonBreakingDelimitedPhrases, index),
      }),
    });
  });

  (base.splitLabelBoundaryHints ?? []).forEach((hint, index) => {
    scenarios.push({
      id: `item-split-label-boundary-hints-${index + 1}`,
      family: "splitLabelBoundaryHints",
      mode: "item",
      detail: describeBoundaryHint(hint),
      apply: (config) => ({
        ...config,
        splitLabelBoundaryHints: removeArrayItem(config.splitLabelBoundaryHints, index),
      }),
    });
  });

  (base.structuredBoundaryHints ?? []).forEach((hint, index) => {
    scenarios.push({
      id: `item-structured-boundary-hints-${index + 1}`,
      family: "structuredBoundaryHints",
      mode: "item",
      detail: describeBoundaryHint(hint),
      apply: (config) => ({
        ...config,
        structuredBoundaryHints: removeArrayItem(config.structuredBoundaryHints, index),
      }),
    });
  });

  return scenarios;
}

async function main() {
  const base = buildLayoutRegressionConfig();
  const fixtures = await loadLayoutRegressionFixtures();
  const scenarios = buildProbeScenarios(base);
  const results: ProbeResult[] = scenarios.map((scenario) => {
    const config = scenario.apply(base);
    const reports = fixtures.fixtures
      .map(({ sample }) => runLayoutRegressionForSample(sample, config, fixtures.sourceDocumentText))
      .filter((report): report is NonNullable<typeof report> => report !== null);
    const failingSamples = reports
      .filter((report) => !report.ok)
      .map((report) => ({
        sampleId: report.sampleId,
        mismatchCount: report.phaseReports.reduce((sum, phase) => sum + phase.mismatches.length, 0),
        firstMismatch: report.phaseReports.flatMap((phase) => phase.mismatches)[0] ?? null,
      }));
    return {
      id: scenario.id,
      family: scenario.family,
      mode: scenario.mode,
      detail: scenario.detail,
      ok: failingSamples.length === 0,
      failingSamples,
    };
  });

  console.log(
    JSON.stringify(
      {
        ok: results.every((result) => result.ok),
        scenarioCount: results.length,
        results,
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
