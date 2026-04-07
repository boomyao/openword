/**
 * Document layout engine.
 *
 * Orchestrates the layout of a document into pages:
 *   1. Iterate through document text
 *   2. Break text into lines (via LineBreaker)
 *   3. Apply paragraph spacing, line spacing
 *   4. Assign lines to pages with pagination
 *   5. Handle section breaks (page geometry changes)
 *
 * Produces an array of LayoutPage objects ready for SVG rendering.
 */

import type { LayoutDocument } from "../document/layout-document";
import { PropertyResolver, type ResolvedPapx } from "../document/property-resolver";
import type { FontMeasurer, LayoutPage, SectionGeometry } from "../types";
import { LineBreaker } from "./line-breaker";
import { applyAlignment } from "./alignment";
import { resolveLineSpacing } from "./line-spacing";

export class DocumentLayouter {
  private doc: LayoutDocument;
  private resolver: PropertyResolver;
  private lineBreaker: LineBreaker;

  constructor(doc: LayoutDocument, measurer: FontMeasurer) {
    this.doc = doc;
    this.resolver = new PropertyResolver(doc);
    this.lineBreaker = new LineBreaker(doc, this.resolver, measurer);
  }

  /**
   * Layout the entire document, returning all pages.
   */
  layoutAll(): LayoutPage[] {
    const pages: LayoutPage[] = [];
    const mainEnd = this.doc.getMainTextEnd();
    let pos = 0;
    let sectionIndex = 0;
    let geo = this.doc.getSectionGeometry(sectionIndex);
    let page = this.createPage(pages.length, sectionIndex, geo);
    let currentY = 0; // Y offset within page content area
    let prevPapx: ResolvedPapx | null = null;
    let isFirstLineInPara = true;

    while (pos < mainEnd) {
      const char = this.doc.text[pos];

      // Skip subdocument boundary characters
      if (char === "\x0C" || char === "\b") {
        pos++;
        continue;
      }

      // Resolve paragraph properties at current position
      const papx = this.resolver.resolvePapx(pos);

      // Page break before paragraph
      if (isFirstLineInPara && papx.pageBreakBefore && page.lines.length > 0) {
        pages.push(page);
        page = this.createPage(pages.length, sectionIndex, geo);
        currentY = 0;
        prevPapx = null;
      }

      // Paragraph spacing before
      const spaceBefore = this.calcSpaceBefore(papx, prevPapx, isFirstLineInPara, currentY === 0);

      // Break one line
      const result = this.lineBreaker.breakLine(
        pos,
        mainEnd,
        geo.contentWidth,
        geo.marginTop + currentY + spaceBefore,
        geo.marginLeft,
        isFirstLineInPara,
        papx,
      );

      const line = result.line;

      // Apply line spacing
      const lineSpacingExtra = resolveLineSpacing(papx.lineSpacing, line.ascent + line.descent);
      const totalLineHeight = line.rect.height + lineSpacingExtra;
      line.rect.height = totalLineHeight;

      // Set before/after spacing on line
      line.beforeSpace = spaceBefore;

      // Check if line fits on current page
      if (currentY + spaceBefore + totalLineHeight > geo.contentHeight && page.lines.length > 0) {
        // Doesn't fit — start new page
        pages.push(page);

        // Check for section break (section pos is at paragraph mark)
        const nextSectionIndex = this.doc.getSectionIndex(pos);
        if (nextSectionIndex !== sectionIndex) {
          sectionIndex = nextSectionIndex;
          geo = this.doc.getSectionGeometry(sectionIndex);
        }

        page = this.createPage(pages.length, sectionIndex, geo);
        currentY = 0;
        prevPapx = null;

        // Re-layout the line with new page position
        line.rect.top = geo.marginTop;
        line.beforeSpace = 0;
      }

      // Update line Y position
      line.rect.top = geo.marginTop + currentY + line.beforeSpace;

      // Apply horizontal alignment
      applyAlignment(line);

      page.lines.push(line);
      currentY += line.beforeSpace + totalLineHeight;

      // Paragraph spacing after (applied as part of next line's before space calculation)
      if (result.isParaEnd) {
        line.afterSpace = papx.paraMarginAfter;
        currentY += papx.paraMarginAfter;
        prevPapx = papx;
        isFirstLineInPara = true;

        // Check for section break at paragraph end
        if (result.nextPos < mainEnd) {
          const nextSectionIndex = this.doc.getSectionIndex(result.nextPos);
          if (nextSectionIndex !== sectionIndex) {
            pages.push(page);
            sectionIndex = nextSectionIndex;
            geo = this.doc.getSectionGeometry(sectionIndex);
            page = this.createPage(pages.length, sectionIndex, geo);
            currentY = 0;
            prevPapx = null;
          }
        }
      } else {
        isFirstLineInPara = false;
      }

      pos = result.nextPos;

      // Safety: prevent infinite loop
      if (pos === result.line.range.begin && !result.isParaEnd) {
        pos++;
      }
    }

    // Push final page
    if (page.lines.length > 0) {
      pages.push(page);
    }

    return pages;
  }

  private createPage(pageIndex: number, sectionIndex: number, geo: SectionGeometry): LayoutPage {
    return {
      pageIndex,
      sectionIndex,
      pageWidth: geo.pageWidth,
      pageHeight: geo.pageHeight,
      contentRect: {
        left: geo.marginLeft,
        top: geo.marginTop,
        width: geo.contentWidth,
        height: geo.contentHeight,
      },
      lines: [],
    };
  }

  private calcSpaceBefore(
    papx: ResolvedPapx,
    prevPapx: ResolvedPapx | null,
    isFirstLineInPara: boolean,
    isPageTop: boolean,
  ): number {
    if (!isFirstLineInPara) return 0;

    // No spacing at page top
    if (isPageTop) return 0;

    let space = papx.paraMarginBefore;

    // Contextual spacing: collapse spacing between paragraphs of same style
    if (papx.contextualSpacing && prevPapx?.contextualSpacing) {
      // Collapse: use max of after and before
      const prevAfter = prevPapx.paraMarginAfter;
      space = Math.max(0, space - prevAfter);
    }

    return space;
  }
}
