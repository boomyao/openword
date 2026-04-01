import type { StaticLayoutConfig } from "../../../src/doc_viewupdater/types.ts";
import { buildLayoutRegressionConfig } from "./layout-regression-config.ts";

async function main() {
  const base = buildLayoutRegressionConfig();
  const legacyFamilies = [
    "lineLookaheadMarkers",
    "trailingDigitJoinMarkers",
    "nonBreakingDelimitedPhrases",
    "structuredBoundaryHints",
  ] as const satisfies ReadonlyArray<string>;
  const remainingFamilies = legacyFamilies.filter(
    (family) => family in base && (base as StaticLayoutConfig & Record<string, unknown>)[family] !== undefined,
  );

  console.log(
    JSON.stringify(
      {
        ok: remainingFamilies.length === 0,
        legacyFamilyCount: legacyFamilies.length,
        remainingFamilies,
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
