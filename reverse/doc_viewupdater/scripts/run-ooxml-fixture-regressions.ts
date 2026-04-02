import { runOoxmlFixtureSuite } from "./ooxml-fixture-harness.ts";

async function main() {
  const result = await runOoxmlFixtureSuite({
    writeSnapshots: process.argv.includes("--write"),
  });
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
