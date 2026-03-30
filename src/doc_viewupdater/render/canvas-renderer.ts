import type { LayoutPage, TextLine } from "../types";

export interface RenderContext {
  renderPage(page: LayoutPage): void;
  renderLine(line: TextLine): void;
}

export class CanvasRenderer implements RenderContext {
  renderPage(_page: LayoutPage): void {
    // Rendering is intentionally stubbed in the skeleton.
  }

  renderLine(_line: TextLine): void {
    // Rendering is intentionally stubbed in the skeleton.
  }

  renderObject(): void {
    // Object rendering will be wired after the layout model solidifies.
  }
}

