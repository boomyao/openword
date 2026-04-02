import { findChildren, getAttribute } from "../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../xml/xml-reader";
import { normalizePartName, resolvePartName } from "./part-names";

export const WORD_RELATIONSHIP_SUFFIX = {
  officeDocument: "/officeDocument",
  styles: "/styles",
  numbering: "/numbering",
  settings: "/settings",
  theme: "/theme",
  fontTable: "/fontTable",
  comments: "/comments",
  footnotes: "/footnotes",
  endnotes: "/endnotes",
  header: "/header",
  footer: "/footer",
  customXml: "/customXml",
  vbaProject: "/vbaProject",
  people: "/people",
} as const;

export interface Relationship {
  id: string;
  type: string;
  target: string;
  targetMode?: string;
  partName?: string;
}

export interface RelationshipReaderOptions {
  xmlParser?: XmlParser;
}

export function parseRelationshipsXml(
  xml: string,
  sourcePartName: string,
  options: RelationshipReaderOptions = {},
): Relationship[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  return findChildren(root, "Relationship")
    .map<Relationship | null>((node) => {
      const id = getAttribute(node, "Id");
      const type = getAttribute(node, "Type");
      const target = getAttribute(node, "Target");
      if (!id || !type || !target) {
        return null;
      }

      const targetMode = getAttribute(node, "TargetMode");
      return {
        id,
        type,
        target,
        targetMode,
        partName: targetMode === "External" ? undefined : normalizePartName(resolvePartName(sourcePartName, target)),
      };
    })
    .filter((value): value is Relationship => value !== null);
}

export function findRelationshipByTypeSuffix(
  relationships: Relationship[],
  suffix: string,
): Relationship | undefined {
  return relationships.find((relationship) => relationship.type.endsWith(suffix));
}

export function findRelationshipsByTypeSuffix(
  relationships: Relationship[],
  suffix: string,
): Relationship[] {
  return relationships.filter((relationship) => relationship.type.endsWith(suffix));
}

export function indexRelationshipsById(relationships: Relationship[]): Map<string, Relationship> {
  return new Map(relationships.map((relationship) => [relationship.id, relationship]));
}
