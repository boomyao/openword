import { readdirSync } from "node:fs";
import { join } from "node:path";

import { importDocxFromZip } from "../src/ooxml/import/document-importer";
import { createNodeZipReader } from "../src/ooxml/opc/node-zip-reader";
import { convertDocumentIRToWps } from "../src/ooxml/wps/convert";
import { createXmldomXmlParser } from "../src/ooxml/xml/xmldom-parser";
import { createLayoutDocument } from "../src/viewer/document/layout-document";
import { PropertyResolver } from "../src/viewer/document/property-resolver";
import { collectRequestedFontNames } from "../src/viewer/font/collect-requested-font-names";
import {
  isExpectedWpsSystemFont,
  resolveKnownWpsRemoteFamily,
  resolveWpsRenderFamily,
} from "../src/viewer/font/wps-web-font-common";

type FontResolutionStrategy = "remote" | "local-canonical" | "system" | "unresolved";

interface FontMappingEntry {
  requested: string;
  renderFamily: string;
  remoteFamily?: string;
  changed: boolean;
  strategy: FontResolutionStrategy;
}

interface CorpusFontAuditEntry {
  fileName: string;
  requestedFonts: string[];
  fontMappings: FontMappingEntry[];
  resolvedFamilies: Array<{ family: string; count: number }>;
}

function isRenderableChar(char: string): boolean {
  if (!char) return false;
  const code = char.charCodeAt(0);
  return code >= 0x20 && code !== 0x7f;
}

function sortMappings(entries: FontMappingEntry[]): FontMappingEntry[] {
  return [...entries].sort((a, b) => a.requested.localeCompare(b.requested, "zh-Hans-CN"));
}

function sortFamilies(entries: Map<string, number>): Array<{ family: string; count: number }> {
  return [...entries.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], "zh-Hans-CN");
    })
    .map(([family, count]) => ({ family, count }));
}

function resolveStrategy(requested: string, renderFamily: string, remoteFamily: string | undefined): FontResolutionStrategy {
  if (remoteFamily) return "remote";
  if (renderFamily !== requested) return "local-canonical";
  if (isExpectedWpsSystemFont(requested)) return "system";
  return "unresolved";
}

async function auditDocx(filePath: string, xmlParser: Awaited<ReturnType<typeof createXmldomXmlParser>>): Promise<CorpusFontAuditEntry> {
  const reader = createNodeZipReader(filePath);
  const imported = await importDocxFromZip(reader, { xmlParser });
  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const propertyResolver = new PropertyResolver(layoutDoc);
  const requestedFonts = collectRequestedFontNames(layoutDoc);
  const resolvedFamilies = new Map<string, number>();

  for (let pos = 0; pos < layoutDoc.text.length; pos += 1) {
    const char = layoutDoc.text[pos]!;
    if (!isRenderableChar(char)) continue;
    const family = propertyResolver.resolveChpx(pos).font.family;
    resolvedFamilies.set(family, (resolvedFamilies.get(family) ?? 0) + 1);
  }

  const fontMappings = sortMappings(
    requestedFonts.map((requested) => {
      const remoteFamily = resolveKnownWpsRemoteFamily(requested);
      const renderFamily = resolveWpsRenderFamily(requested) ?? requested;
      return {
        requested,
        renderFamily,
        remoteFamily,
        changed: renderFamily !== requested,
        strategy: resolveStrategy(requested, renderFamily, remoteFamily),
      };
    }),
  );

  return {
    fileName: filePath.replace(/^.*\//, ""),
    requestedFonts: [...requestedFonts].sort((a, b) => a.localeCompare(b, "zh-Hans-CN")),
    fontMappings,
    resolvedFamilies: sortFamilies(resolvedFamilies),
  };
}

async function main() {
  const corpusDir = Bun.argv[2] ?? "corpus/phase1";
  const entries = readdirSync(corpusDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".docx"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en"));

  const xmlParser = await createXmldomXmlParser();
  const auditEntries: CorpusFontAuditEntry[] = [];

  for (const entry of entries) {
    auditEntries.push(await auditDocx(join(corpusDir, entry), xmlParser));
  }

  console.log(JSON.stringify({
    corpusDir,
    generatedAt: new Date().toISOString(),
    entries: auditEntries,
  }, null, 2));
}

await main();
