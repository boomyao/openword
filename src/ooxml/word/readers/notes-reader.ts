import type { NoteIR } from "../../ir/document";
import { childElements, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readStringAttribute } from "../../xml/values";
import type { PartReaderContext } from "./shared";
import { extractBlockText, readBlockList } from "./shared";

export type NotesPartKind = "footnotes" | "endnotes";

export interface NotesReaderOptions extends PartReaderContext {
  xmlParser?: XmlParser;
}

export function readNotesPart(
  xml: string,
  kind: NotesPartKind,
  options: NotesReaderOptions,
): NoteIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  const elementName = kind === "footnotes" ? "footnote" : "endnote";

  return findChildren(root, elementName)
    .map<NoteIR | null>((noteNode) => {
      const id = readStringAttribute(noteNode, "id");
      if (!id) {
        return null;
      }
      if (kind === "footnotes") {
        options.callback?.enterFootnote(id, options.sourcePart);
      } else {
        options.callback?.enterEndnote(id, options.sourcePart);
      }

      const blocks = readBlockList(
        {
          ...noteNode,
          children: childElements(noteNode).filter((child) => child.localName !== `${elementName}Pr`),
        },
        options,
      );

      if (kind === "footnotes") {
        options.callback?.leaveFootnote(id, options.sourcePart);
      } else {
        options.callback?.leaveEndnote(id, options.sourcePart);
      }

      return {
        id,
        type: readStringAttribute(noteNode, "type"),
        blocks,
        text: extractBlockText(blocks),
      };
    })
    .filter((note): note is NoteIR => note !== null);
}
