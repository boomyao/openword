import type { XmlParser } from "../xml/xml-reader";
import { parseContentTypesXml, type ContentTypes } from "./content-types";
import {
  CONTENT_TYPES_PART_NAME,
  ROOT_RELATIONSHIPS_PART_NAME,
  WORD_DOCUMENT_PART_NAME,
  normalizePartName,
  relationshipsPartName,
} from "./part-names";
import {
  WORD_RELATIONSHIP_SUFFIX,
  findRelationshipByTypeSuffix,
  parseRelationshipsXml,
  type Relationship,
} from "./relationships";
import { readRequiredTextPart, type ZipEntry, type ZipReader } from "./zip-reader";

export interface PackageReaderOptions {
  xmlParser?: XmlParser;
}

export interface OpcPackage {
  reader: ZipReader;
  entries: ZipEntry[];
  entryNames: Set<string>;
  contentTypes: ContentTypes;
  rootRelationships: Relationship[];
  mainDocumentPart?: string;
}

export async function readOpcPackage(
  reader: ZipReader,
  options: PackageReaderOptions = {},
): Promise<OpcPackage> {
  const entries = await reader.listEntries();
  const entryNames = new Set(entries.map((entry) => normalizePartName(entry.name)));
  const contentTypesXml = await readRequiredTextPart(reader, CONTENT_TYPES_PART_NAME);
  const contentTypes = parseContentTypesXml(contentTypesXml, options);

  const rootRelationshipsXml = await reader.readText(ROOT_RELATIONSHIPS_PART_NAME);
  const rootRelationships = rootRelationshipsXml
    ? parseRelationshipsXml(rootRelationshipsXml, "", options)
    : [];

  const officeDocumentRelationship = findRelationshipByTypeSuffix(
    rootRelationships,
    WORD_RELATIONSHIP_SUFFIX.officeDocument,
  );

  const mainDocumentPart =
    officeDocumentRelationship?.partName ??
    (entryNames.has(WORD_DOCUMENT_PART_NAME) ? WORD_DOCUMENT_PART_NAME : undefined);

  return {
    reader,
    entries,
    entryNames,
    contentTypes,
    rootRelationships,
    mainDocumentPart,
  };
}

export function packageHasPart(pkg: OpcPackage, partName: string): boolean {
  return pkg.entryNames.has(normalizePartName(partName));
}

export async function readOpcPartText(
  pkg: OpcPackage,
  partName: string,
): Promise<string | undefined> {
  return pkg.reader.readText(normalizePartName(partName));
}

export async function readOpcPartRelationships(
  pkg: OpcPackage,
  sourcePartName: string,
  options: PackageReaderOptions = {},
): Promise<Relationship[]> {
  const relationshipsName = relationshipsPartName(sourcePartName);
  const xml = await readOpcPartText(pkg, relationshipsName);
  if (!xml) {
    return [];
  }
  return parseRelationshipsXml(xml, sourcePartName, options);
}
