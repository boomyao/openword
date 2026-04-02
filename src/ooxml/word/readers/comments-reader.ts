import type { CommentIR } from "../../ir/document";
import { childElements, findChildren } from "../../xml/node-cursor";
import { parseXmlDocument, type XmlParser } from "../../xml/xml-reader";
import { readStringAttribute } from "../../xml/values";
import type { PartReaderContext } from "./shared";
import { extractBlockText, readBlockList } from "./shared";

export interface CommentsReaderOptions extends PartReaderContext {
  xmlParser?: XmlParser;
}

export function readCommentsPart(
  xml: string,
  options: CommentsReaderOptions,
): CommentIR[] {
  const root = parseXmlDocument(xml, options.xmlParser);
  options.callback?.enterComments(options.sourcePart);

  const comments = findChildren(root, "comment")
    .map<CommentIR | null>((commentNode) => {
      const id = readStringAttribute(commentNode, "id");
      if (!id) {
        return null;
      }
      options.callback?.enterComment(id, options.sourcePart);
      const blocks = readBlockList(
        {
          ...commentNode,
          children: childElements(commentNode).filter((child) => child.localName !== "commentPr"),
        },
        options,
      );
      options.callback?.leaveComment(id, options.sourcePart);
      return {
        id,
        author: readStringAttribute(commentNode, "author"),
        initials: readStringAttribute(commentNode, "initials"),
        date: readStringAttribute(commentNode, "date"),
        blocks,
        text: extractBlockText(blocks),
      };
    })
    .filter((comment): comment is CommentIR => comment !== null);

  options.callback?.leaveComments(options.sourcePart);
  return comments;
}
