import { DEFAULT_STATIC_LAYOUT_CONFIG } from "../measurement/font-metrics";
import type {
  LayoutPage,
  RenderCommand,
  RenderTextCommand,
  StaticLayoutConfig,
  TextLine,
} from "../types";

export interface RenderContext {
  renderPage(page: LayoutPage): void;
  renderLine(line: TextLine): void;
}

function renderTextCommand(
  page: LayoutPage,
  line: TextLine,
  config: StaticLayoutConfig,
): RenderTextCommand {
  const text = typeof (line as { text?: string }).text === "string" ? (line as { text: string }).text : "";
  const fontSize = typeof (line as { fontSize?: number }).fontSize === "number"
    ? (line as { fontSize: number }).fontSize
    : config.defaultFontSize;
  return {
    kind: "text",
    pageIndex: page.layoutIndex,
    text,
    x: config.contentOriginX + (((line as { indentX?: number }).indentX) ?? 0),
    y: config.contentOriginY + line.bottom,
    fontFamily: fontSize === config.titleFontSize ? config.titleFontFamily : config.defaultFontFamily,
    fontSize,
  };
}

export class CanvasRenderer implements RenderContext {
  readonly commands: RenderCommand[] = [];

  constructor(private readonly config: StaticLayoutConfig = DEFAULT_STATIC_LAYOUT_CONFIG) {}

  renderPage(page: LayoutPage): void {
    if (page.outerRect) {
      this.commands.push({
        kind: "page",
        pageIndex: page.layoutIndex,
        rect: page.outerRect,
      });
    }
    page.lines.forEach((line) => this.renderLineForPage(page, line));
  }

  renderLine(line: TextLine): void {
    this.commands.push({
      kind: "text",
      pageIndex: -1,
      text: typeof (line as { text?: string }).text === "string" ? (line as { text: string }).text : "",
      x: this.config.contentOriginX + (((line as { indentX?: number }).indentX) ?? 0),
      y: this.config.contentOriginY + line.bottom,
      fontFamily: this.config.defaultFontFamily,
      fontSize: typeof (line as { fontSize?: number }).fontSize === "number"
        ? (line as { fontSize: number }).fontSize
        : this.config.defaultFontSize,
    });
  }

  renderPages(pages: LayoutPage[]): RenderCommand[] {
    this.commands.length = 0;
    pages.forEach((page) => this.renderPage(page));
    return this.commands.slice();
  }

  renderLineForPage(page: LayoutPage, line: TextLine): void {
    this.commands.push(renderTextCommand(page, line, this.config));
  }

  renderObject(): void {
    // Object rendering remains out of scope for the first text-first layout tranche.
  }
}
