import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { getCorpusSampleId } from "../../src/corpus/sample-id";
import { importDocxFromZip } from "../../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../../src/viewer/document/layout-document";
import { exportGeometrySnapshotFromPages } from "../../src/viewer/debug/export-geometry-snapshot";
import { collectRequestedFontNames } from "../../src/viewer/font/collect-requested-font-names";
import {
  preloadWpsWebFontMetricsForRequestedNames,
  WpsWebFontMetricsMeasurer,
} from "../../src/viewer/font/wps-web-font-metrics-measurer";
import { DocumentLayouter } from "../../src/viewer/layout/document-layouter";
import { EstimationFontMeasurer } from "../../src/viewer/measurement/canvas-measurer";

const REPO_ROOT = resolve(import.meta.dir, "../..");
const DEFAULT_DOCX_PATH = "raw/docx/phase1/corpus-gov-001-admin-inspection-format.docx";

interface CliArgs {
  docxPath: string;
  outPath?: string;
  stdout: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  let docxPath: string | undefined;
  let outPath: string | undefined;
  let stdout = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]!;
    if (arg === "--stdout") {
      stdout = true;
      continue;
    }
    if (arg === "--out") {
      outPath = argv[index + 1];
      index += 1;
      continue;
    }
    if (arg.startsWith("--out=")) {
      outPath = arg.slice("--out=".length);
      continue;
    }
    if (!arg.startsWith("--") && !docxPath) {
      docxPath = arg;
    }
  }

  return {
    docxPath: docxPath ?? DEFAULT_DOCX_PATH,
    outPath,
    stdout,
  };
}

function getDefaultOutputPath(docxPath: string): string {
  const sampleId = getCorpusSampleId(docxPath);
  return join(
    REPO_ROOT,
    "fixtures/geometry-baselines",
    sampleId,
    "sample.geometry.ow.json",
  );
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const absoluteDocxPath = resolve(REPO_ROOT, args.docxPath);
  const xmlParser = await createXmldomXmlParser();
  const reader = createNodeZipReader(absoluteDocxPath);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const requestedFontNames = collectRequestedFontNames(layoutDoc);

  await preloadWpsWebFontMetricsForRequestedNames(requestedFontNames);

  const fallback = new EstimationFontMeasurer();
  fallback.setFontMetricsLookup((name) => layoutDoc.getFontMetricsByName(name));

  const measurer = new WpsWebFontMetricsMeasurer(fallback);
  const layouter = new DocumentLayouter(layoutDoc, measurer);
  const pages = layouter.layoutAll();
  const snapshot = exportGeometrySnapshotFromPages(pages, {
    sampleId: getCorpusSampleId(args.docxPath),
    sourcePath: relative(REPO_ROOT, absoluteDocxPath),
    documentText: layoutDoc.text,
    layoutDocument: layoutDoc,
  });
  const json = JSON.stringify(snapshot, null, 2);

  if (args.stdout) {
    console.log(json);
    return;
  }

  const outputPath = args.outPath ? resolve(REPO_ROOT, args.outPath) : getDefaultOutputPath(args.docxPath);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${json}\n`, "utf-8");

  console.log(`Wrote geometry snapshot to ${relative(REPO_ROOT, outputPath)}`);
  console.log(`sampleId=${snapshot.sampleId} pages=${snapshot.pageCount} lines=${snapshot.pages.reduce((sum, page) => sum + page.lines.length, 0)} objects=${snapshot.objects.length}`);
}

await main();
