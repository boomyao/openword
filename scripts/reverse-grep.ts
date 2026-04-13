#!/usr/bin/env bun
import { $ } from "bun";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "..");
const PRETTY = resolve(ROOT, "reverse/doc_viewupdater/normalized/doc_viewupdater.pretty.js");
const ANALYSIS = resolve(ROOT, "reverse/doc_viewupdater/analysis");

const args = Bun.argv.slice(2);
const pattern = args[0];
let scope = "all";

for (let i = 1; i < args.length; i++) {
  if (args[i] === "--file" && args[i + 1]) scope = args[++i]!;
}

if (!pattern || !["pretty", "analysis", "all"].includes(scope)) {
  console.error("Usage: bun scripts/reverse-grep.ts <pattern> [--file pretty|analysis|all]");
  process.exit(1);
}

try {
  const output =
    scope === "pretty"
      ? (await $`rg -n --heading --color never -- ${pattern} ${PRETTY}`.text()).trimEnd()
      : scope === "analysis"
        ? (await $`rg -n --heading --color never --glob "*.md" -- ${pattern} ${ANALYSIS}`.text()).trimEnd()
        : (await $`rg -n --heading --color never --glob "*.md" -- ${pattern} ${PRETTY} ${ANALYSIS}`.text()).trimEnd();
  const lines = output.split("\n");
  const truncated = lines.length > 80;
  console.log(lines.slice(0, 80).join("\n"));
  if (truncated) console.log("... truncated at 80 matches");
  process.exit(0);
} catch (error) {
  const exitCode = error instanceof Error && "exitCode" in error ? Number(error.exitCode) : 1;
  process.exit(exitCode === 1 ? 1 : exitCode);
}
