import type { DocumentIR, SectionIR } from "../ir/document";
import type { DocumentModel, Section } from "../../doc_viewupdater/types";

function toDocViewUpdaterSection(section: SectionIR): Section {
  return {
    sectionIndex: section.sectionIndex,
    startPage: section.sectionIndex,
    pageNum: 1,
  };
}

export function toDocViewUpdaterDocumentModel(document: DocumentIR): DocumentModel {
  return {
    sections: document.sections.map(toDocViewUpdaterSection),
    documentFields: [],
    footnotes: document.footnotes,
    endnotes: document.endnotes,
    footnoteBodys: document.footnotes.map((note) => note.blocks),
    endnoteBodys: document.endnotes.map((note) => note.blocks),
    viewSettings: document.settings,
    concernRanges: [],
  };
}
