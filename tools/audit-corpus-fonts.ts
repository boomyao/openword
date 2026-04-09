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
  WPS_WEB_FONTS_MANIFEST_URL,
  resolveWpsRemoteFamily,
  resolveWpsRenderFamily,
  type WpsWebFontEntry,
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

interface CorpusFontAuditSummary {
  totalFiles: number;
  strategyCounts: Record<FontResolutionStrategy, number>;
  unresolvedFamilies: string[];
  unresolvedInUse: Array<{ family: string; files: Array<{ fileName: string; count: number }> }>;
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

function buildSummary(entries: CorpusFontAuditEntry[]): CorpusFontAuditSummary {
  const strategyCounts: Record<FontResolutionStrategy, number> = {
    remote: 0,
    "local-canonical": 0,
    system: 0,
    unresolved: 0,
  };
  const unresolvedByFamily = new Map<string, Array<{ fileName: string; count: number }>>();

  for (const entry of entries) {
    const resolvedCounts = new Map(entry.resolvedFamilies.map((family) => [family.family, family.count]));

    for (const mapping of entry.fontMappings) {
      strategyCounts[mapping.strategy] += 1;

      if (mapping.strategy !== "unresolved") {
        continue;
      }

      const count = resolvedCounts.get(mapping.renderFamily) ?? 0;
      const files = unresolvedByFamily.get(mapping.requested) ?? [];
      files.push({ fileName: entry.fileName, count });
      unresolvedByFamily.set(mapping.requested, files);
    }
  }

  const unresolvedFamilies = [...unresolvedByFamily.keys()].sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
  const unresolvedInUse = unresolvedFamilies
    .map((family) => ({
      family,
      files: (unresolvedByFamily.get(family) ?? []).filter((item) => item.count > 0),
    }))
    .filter((entry) => entry.files.length > 0);

  return {
    totalFiles: entries.length,
    strategyCounts,
    unresolvedFamilies,
    unresolvedInUse,
  };
}

async function getRemoteFamilyResolver(): Promise<(requestedName: string) => string | undefined> {
  const response = await fetch(WPS_WEB_FONTS_MANIFEST_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch WPS font manifest: ${response.status}`);
  }

  const manifest = await response.json() as WpsWebFontEntry[];
  const hostedFamilies = new Set(manifest.map((entry) => entry.name));
  return (requestedName: string) => resolveWpsRemoteFamily(requestedName, (family) => hostedFamilies.has(family));
}

async function main() {
  const corpusDir = Bun.argv[2] ?? "corpus/phase1";
  const entries = readdirSync(corpusDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".docx"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en"));

  const xmlParser = await createXmldomXmlParser();
  const resolveRemoteFamily = await getRemoteFamilyResolver();
  const auditEntries: CorpusFontAuditEntry[] = [];

  for (const entry of entries) {
    const filePath = join(corpusDir, entry);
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
        const remoteFamily = resolveRemoteFamily(requested);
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

    auditEntries.push({
      fileName: filePath.replace(/^.*\//, ""),
      requestedFonts: [...requestedFonts].sort((a, b) => a.localeCompare(b, "zh-Hans-CN")),
      fontMappings,
      resolvedFamilies: sortFamilies(resolvedFamilies),
    });
  }

  console.log(JSON.stringify({
    corpusDir,
    generatedAt: new Date().toISOString(),
    summary: buildSummary(auditEntries),
    entries: auditEntries,
  }, null, 2));
}

await main();
