import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { importDocxFromZip } from "../../../src/ooxml/import/document-importer.ts";
import { createDirectoryZipReader } from "../../../src/ooxml/testing/directory-zip-reader.ts";
import { createDocumentSnapshot } from "../../../src/ooxml/testing/document-snapshot.ts";
import { createXmldomXmlParser } from "../../../src/ooxml/xml/xmldom-parser.ts";

export interface OoxmlFixtureReport {
  fixtureId: string;
  ok: boolean;
  snapshotPath: string;
  mismatches: string[];
}

export interface OoxmlFixtureSuiteResult {
  ok: boolean;
  fixtureCount: number;
  reports: OoxmlFixtureReport[];
}

export function resolveOoxmlFixtureRoot(): string {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(scriptDir, "../baseline/ooxml-fixtures/cases");
}

async function listFixtureIds(fixturesRoot: string): Promise<string[]> {
  return (await readdir(fixturesRoot, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export async function runOoxmlFixtureSuite(options: {
  fixturesRoot?: string;
  writeSnapshots?: boolean;
  xmldomModule?: string;
} = {}): Promise<OoxmlFixtureSuiteResult> {
  const fixturesRoot = options.fixturesRoot ?? resolveOoxmlFixtureRoot();
  const writeSnapshots = options.writeSnapshots ?? false;
  const xmldomModule = options.xmldomModule ?? process.env.OOXML_XMLDOM_MODULE;
  const xmlParser =
    xmldomModule
      ? await createXmldomXmlParser(xmldomModule)
      : typeof DOMParser === "function"
        ? undefined
        : await (async () => {
            try {
              return await createXmldomXmlParser();
            } catch {
              throw new Error(
                "No DOMParser runtime available. Run this suite with bun, install @xmldom/xmldom locally, or set OOXML_XMLDOM_MODULE=/abs/path/to/@xmldom/xmldom/lib/index.js.",
              );
            }
          })();
  const fixtureIds = await listFixtureIds(fixturesRoot);
  const reports: OoxmlFixtureReport[] = [];

  for (const fixtureId of fixtureIds) {
    const fixtureRoot = path.join(fixturesRoot, fixtureId);
    const packageRoot = path.join(fixtureRoot, "package");
    const snapshotPath = path.join(fixtureRoot, "snapshot.json");
    const reader = createDirectoryZipReader(packageRoot);
    const imported = await importDocxFromZip(reader, { xmlParser });
    const snapshotJson = `${JSON.stringify(createDocumentSnapshot(imported.document), null, 2)}\n`;
    const mismatches: string[] = [];

    if (writeSnapshots) {
      await writeFile(snapshotPath, snapshotJson, "utf8");
    } else {
      let expectedSnapshotJson: string | undefined;
      try {
        expectedSnapshotJson = await readFile(snapshotPath, "utf8");
      } catch {
        mismatches.push("missing snapshot.json");
      }
      if (expectedSnapshotJson !== undefined && expectedSnapshotJson !== snapshotJson) {
        mismatches.push("snapshot mismatch");
      }
    }

    reports.push({
      fixtureId,
      ok: mismatches.length === 0,
      snapshotPath,
      mismatches,
    });
  }

  return {
    ok: reports.every((report) => report.ok),
    fixtureCount: reports.length,
    reports,
  };
}
