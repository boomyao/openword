import type { ParagraphIR, TableIR, UnsupportedNodeIR } from "../../ir/document";

export interface WordContentEvent {
  kind: string;
  partName: string;
  payload?: Record<string, unknown>;
}

export interface WordContentCallback {
  enterDocument(partName: string): void;
  leaveDocument(partName: string): void;
  enterComments(partName: string): void;
  leaveComments(partName: string): void;
  enterComment(commentId: string, partName: string): void;
  leaveComment(commentId: string, partName: string): void;
  enterFootnote(noteId: string, partName: string): void;
  leaveFootnote(noteId: string, partName: string): void;
  enterEndnote(noteId: string, partName: string): void;
  leaveEndnote(noteId: string, partName: string): void;
  enterHeaderFooter(kind: "header" | "footer", partName: string): void;
  leaveHeaderFooter(kind: "header" | "footer", partName: string): void;
  onParagraph(paragraph: ParagraphIR, partName: string): void;
  onTable(table: TableIR, partName: string): void;
  onUnsupportedNode(node: UnsupportedNodeIR, partName: string): void;
}

export class NoopWordContentCallback implements WordContentCallback {
  enterDocument(_partName: string): void {}
  leaveDocument(_partName: string): void {}
  enterComments(_partName: string): void {}
  leaveComments(_partName: string): void {}
  enterComment(_commentId: string, _partName: string): void {}
  leaveComment(_commentId: string, _partName: string): void {}
  enterFootnote(_noteId: string, _partName: string): void {}
  leaveFootnote(_noteId: string, _partName: string): void {}
  enterEndnote(_noteId: string, _partName: string): void {}
  leaveEndnote(_noteId: string, _partName: string): void {}
  enterHeaderFooter(_kind: "header" | "footer", _partName: string): void {}
  leaveHeaderFooter(_kind: "header" | "footer", _partName: string): void {}
  onParagraph(_paragraph: ParagraphIR, _partName: string): void {}
  onTable(_table: TableIR, _partName: string): void {}
  onUnsupportedNode(_node: UnsupportedNodeIR, _partName: string): void {}
}

export class CollectingWordContentCallback extends NoopWordContentCallback {
  readonly events: WordContentEvent[] = [];

  private push(kind: string, partName: string, payload?: Record<string, unknown>): void {
    this.events.push({
      kind,
      partName,
      payload,
    });
  }

  override enterDocument(partName: string): void {
    this.push("enter-document", partName);
  }

  override leaveDocument(partName: string): void {
    this.push("leave-document", partName);
  }

  override enterComments(partName: string): void {
    this.push("enter-comments", partName);
  }

  override leaveComments(partName: string): void {
    this.push("leave-comments", partName);
  }

  override enterComment(commentId: string, partName: string): void {
    this.push("enter-comment", partName, { commentId });
  }

  override leaveComment(commentId: string, partName: string): void {
    this.push("leave-comment", partName, { commentId });
  }

  override enterFootnote(noteId: string, partName: string): void {
    this.push("enter-footnote", partName, { noteId });
  }

  override leaveFootnote(noteId: string, partName: string): void {
    this.push("leave-footnote", partName, { noteId });
  }

  override enterEndnote(noteId: string, partName: string): void {
    this.push("enter-endnote", partName, { noteId });
  }

  override leaveEndnote(noteId: string, partName: string): void {
    this.push("leave-endnote", partName, { noteId });
  }

  override enterHeaderFooter(kind: "header" | "footer", partName: string): void {
    this.push("enter-header-footer", partName, { kind });
  }

  override leaveHeaderFooter(kind: "header" | "footer", partName: string): void {
    this.push("leave-header-footer", partName, { kind });
  }

  override onParagraph(paragraph: ParagraphIR, partName: string): void {
    this.push("paragraph", partName, { text: paragraph.text });
  }

  override onTable(table: TableIR, partName: string): void {
    this.push("table", partName, { rowCount: table.rows.length });
  }

  override onUnsupportedNode(node: UnsupportedNodeIR, partName: string): void {
    this.push("unsupported-node", partName, { name: node.name, reason: node.reason });
  }
}
