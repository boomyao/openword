import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";
import {
  loadLayoutRegressionFixtures,
  resolveLayoutSamplesRoot,
  runLayoutRegressionForSample,
} from "./layout-regression-harness.ts";

function parseIndexes(raw: string | undefined, hintCount: number): number[] {
  if (!raw?.trim()) {
    return Array.from({ length: hintCount }, (_, index) => index);
  }
  return raw
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value >= 0 && value < hintCount);
}

function parseSampleIds(raw: string | undefined): string[] | null {
  if (!raw?.trim()) {
    return null;
  }
  return raw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

async function main() {
  const baseConfig = buildLayoutRegressionConfig();
  const hintCount = baseConfig.paragraphWrapHints?.length ?? 0;
  const hintIndexes = parseIndexes(process.env.HINT_INDEXES, hintCount);
  const sampleFilter = parseSampleIds(process.env.SAMPLE_IDS);
  const fixtures = await loadLayoutRegressionFixtures(resolveLayoutSamplesRoot());
  const samples = fixtures.fixtures
    .map((fixture) => fixture.sample)
    .filter((sample) => !sample.captureKind || sample.captureKind !== "incremental-edit")
    .filter((sample) => !sampleFilter || sampleFilter.includes(sample.sampleId));

  const reports = hintIndexes.map((hintIndex) => {
    const config = buildLayoutRegressionConfig();
    const removedHint = config.paragraphWrapHints?.[hintIndex];
    config.paragraphWrapHints = (config.paragraphWrapHints ?? []).filter((_, index) => index !== hintIndex);
    const sampleReports = samples
      .map((sample) => runLayoutRegressionForSample(sample, config, fixtures.sourceDocumentText))
      .filter((report) => report && !report.ok)
      .map((report) => ({
        sampleId: report.sampleId,
        phaseReports: report.phaseReports
          .filter((phaseReport) => !phaseReport.ok)
          .map((phaseReport) => ({
            phase: phaseReport.phase,
            mismatches: phaseReport.mismatches.slice(0, 12),
          })),
      }));
    return {
      hintIndex,
      prefix: removedHint?.prefix.slice(0, 48) ?? null,
      failedSampleCount: sampleReports.length,
      sampleReports,
    };
  });

  console.log(JSON.stringify({ hintCount, reports }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
