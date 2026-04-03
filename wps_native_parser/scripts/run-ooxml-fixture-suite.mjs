import path from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, readdirSync } from "node:fs";

import { spawn } from "node:child_process";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const launcherPath = path.join(scriptDir, "ts-runtime-launcher.mjs");
const fixtureRunnerPath = path.join(scriptDir, "run-ooxml-fixture-regressions.ts");

function resolveXmldomModulePath() {
  if (process.env.OOXML_XMLDOM_MODULE) {
    return process.env.OOXML_XMLDOM_MODULE;
  }

  const homeDirectory = process.env.HOME;
  const directCandidates = [
    path.join(process.cwd(), "node_modules/@xmldom/xmldom/lib/index.js"),
    homeDirectory ? path.join(homeDirectory, ".bun/install/global/node_modules/@xmldom/xmldom/lib/index.js") : undefined,
  ].filter(Boolean);

  for (const candidate of directCandidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  if (!homeDirectory) {
    return undefined;
  }

  const npxRoot = path.join(homeDirectory, ".npm/_npx");
  if (!existsSync(npxRoot)) {
    return undefined;
  }

  for (const entry of readdirSync(npxRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    const candidate = path.join(
      npxRoot,
      entry.name,
      "node_modules/@xmldom/xmldom/lib/index.js",
    );
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

const env = {
  ...process.env,
};

const xmldomModulePath = resolveXmldomModulePath();
if (xmldomModulePath) {
  env.OOXML_XMLDOM_MODULE = xmldomModulePath;
}

const child = spawn(
  process.execPath,
  [launcherPath, "--print-runtime", fixtureRunnerPath, ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env,
  },
);

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exitCode = code ?? 1;
});
