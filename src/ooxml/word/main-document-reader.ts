import type { HeaderFooterReferenceIR } from "../ir/document";
import type { OpcPackage, PackageReaderOptions } from "../opc/package-reader";
import { readOpcPartRelationships, readOpcPartText } from "../opc/package-reader";
import { indexRelationshipsById, type Relationship } from "../opc/relationships";
import { collectWordPartTargets, type WordPartTargets } from "./part-dispatch";
import { readDocumentPart, type DocumentPartIR } from "./readers/document-reader";
import type { WordContentCallback } from "./callbacks/content-callback";

export interface ReadMainWordDocumentOptions extends PackageReaderOptions {
  contentCallback?: WordContentCallback;
  preserveUnsupportedNodes?: boolean;
}

export interface MainWordDocumentSnapshot {
  partName: string;
  relationships: Relationship[];
  targets: WordPartTargets;
  document: DocumentPartIR;
}

function resolveReferenceTargets(
  references: HeaderFooterReferenceIR[],
  relationshipsById: Map<string, Relationship>,
): void {
  for (const reference of references) {
    if (!reference.relationshipId) {
      continue;
    }
    const relationship = relationshipsById.get(reference.relationshipId);
    if (!relationship) {
      continue;
    }
    reference.target = relationship.partName;
    reference.type = relationship.type;
  }
}

export async function readMainWordDocument(
  pkg: OpcPackage,
  options: ReadMainWordDocumentOptions = {},
): Promise<MainWordDocumentSnapshot> {
  if (!pkg.mainDocumentPart) {
    throw new Error("OPC package does not expose a main Word document part.");
  }

  const documentXml = await readOpcPartText(pkg, pkg.mainDocumentPart);
  if (!documentXml) {
    throw new Error(`Missing main Word document part: ${pkg.mainDocumentPart}`);
  }

  const relationships = await readOpcPartRelationships(pkg, pkg.mainDocumentPart, options);
  const document = readDocumentPart(documentXml, {
    sourcePart: pkg.mainDocumentPart,
    callback: options.contentCallback,
    preserveUnsupportedNodes: options.preserveUnsupportedNodes,
    xmlParser: options.xmlParser,
  });
  const relationshipsById = indexRelationshipsById(relationships);
  for (const section of document.sections) {
    resolveReferenceTargets(section.properties.headerReferences, relationshipsById);
    resolveReferenceTargets(section.properties.footerReferences, relationshipsById);
  }

  return {
    partName: pkg.mainDocumentPart,
    relationships,
    targets: collectWordPartTargets(relationships),
    document,
  };
}
