import { buildEnvLayoutConfig, runLayoutRegressionSuite } from "./layout-regression-harness.ts";

async function main() {
  const result = await runLayoutRegressionSuite(buildEnvLayoutConfig());
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
