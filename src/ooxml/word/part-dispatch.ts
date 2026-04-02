import {
  WORD_RELATIONSHIP_SUFFIX,
  findRelationshipByTypeSuffix,
  findRelationshipsByTypeSuffix,
  type Relationship,
} from "../opc/relationships";

export interface WordPartTargets {
  styles?: string;
  numbering?: string;
  settings?: string;
  theme?: string;
  fontTable?: string;
  comments?: string;
  footnotes?: string;
  endnotes?: string;
  headers: string[];
  footers: string[];
  customXml: string[];
  vbaProject?: string;
  people?: string;
}

export function collectWordPartTargets(relationships: Relationship[]): WordPartTargets {
  return {
    styles: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.styles)?.partName,
    numbering: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.numbering)?.partName,
    settings: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.settings)?.partName,
    theme: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.theme)?.partName,
    fontTable: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.fontTable)?.partName,
    comments: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.comments)?.partName,
    footnotes: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.footnotes)?.partName,
    endnotes: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.endnotes)?.partName,
    headers: findRelationshipsByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.header)
      .map((relationship) => relationship.partName)
      .filter((partName): partName is string => !!partName),
    footers: findRelationshipsByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.footer)
      .map((relationship) => relationship.partName)
      .filter((partName): partName is string => !!partName),
    customXml: findRelationshipsByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.customXml)
      .map((relationship) => relationship.partName)
      .filter((partName): partName is string => !!partName),
    vbaProject: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.vbaProject)?.partName,
    people: findRelationshipByTypeSuffix(relationships, WORD_RELATIONSHIP_SUFFIX.people)?.partName,
  };
}
