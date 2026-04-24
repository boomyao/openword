import { expect, test } from "bun:test";

import { createDocumentIR } from "../../ooxml/import/doc-factory";
import { convertDocumentIRToWps } from "../../ooxml/wps/convert";
import { PropertyResolver } from "./property-resolver";
import { createLayoutDocument } from "./layout-document";

test("resolvePapx defaults missing line spacing to WPS single-spacing", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).lineSpacing).toEqual({ rule: "auto", value: 240 });
});

test("resolvePapx does not inherit Normal spacing for a non-basedOn paragraph style with a non-numeric styleId", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    styles: [
      {
        id: "Normal",
        type: "paragraph",
        name: "Normal",
        isDefault: true,
        paragraphProperties: {
          "spacing.line": "1440",
          "spacing.lineRule": "exact",
        },
      },
      {
        id: "TextBody",
        type: "paragraph",
        name: "Body Text",
        paragraphProperties: {
          "spacing.after": "140",
        },
      },
    ],
    sections: [{
      sectionIndex: 0,
      properties: {
        headerReferences: [],
        footerReferences: [],
      },
      blocks: [{
        kind: "paragraph",
        text: "Body text",
        runs: [{ kind: "run", text: "Body text" }],
        properties: {
          styleId: "TextBody",
        },
        bookmarks: [],
        bookmarkEndIds: [],
        commentIds: [],
        footnoteIds: [],
        endnoteIds: [],
      }],
    }],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const resolver = new PropertyResolver(layoutDoc);
  const bodyStyle = layoutDoc.styles.find((style) => style.name === "Body Text");

  expect(bodyStyle?.id).not.toBe(0);
  expect(resolver.resolvePapx(0).lineSpacing).toEqual({ rule: "auto", value: 240 });
  expect(resolver.resolvePapx(0).paraMarginAfter).toBe(140);
});

test("resolvePapx suppresses inherited after-spacing for keepLines styles without their own spacing", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    styles: [
      {
        id: "Normal",
        type: "paragraph",
        name: "Normal",
        isDefault: true,
        paragraphProperties: {
          "spacing.after": "160",
        },
      },
      {
        id: "Code",
        type: "paragraph",
        name: "Code",
        basedOn: "Normal",
        paragraphProperties: {
          keepLines: "1",
        },
      },
    ],
    sections: [{
      sectionIndex: 0,
      properties: {
        headerReferences: [],
        footerReferences: [],
      },
      blocks: [{
        kind: "paragraph",
        text: "Code sample",
        runs: [{ kind: "run", text: "Code sample" }],
        properties: {
          styleId: "Code",
        },
        bookmarks: [],
        bookmarkEndIds: [],
        commentIds: [],
        footnoteIds: [],
        endnoteIds: [],
      }],
    }],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const resolver = new PropertyResolver(layoutDoc);

  expect(resolver.resolvePapx(0).keepLines).toBe(true);
  expect(resolver.resolvePapx(0).paraMarginAfter).toBe(0);
});

test("resolvePapx inherits widowControl from the default Normal style when a paragraph has no explicit base style", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [
      {
        id: 0,
        family: 1,
        name: "Normal",
        props: {
          papx: {
            windowControl: false,
          },
          chpx: {},
        },
      },
    ],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return this.styles[0];
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).widowControl).toBe(false);
});

test("resolvePapx inherits snapToGrid from the default Normal style when a paragraph has no explicit base style", () => {
  const normalStyle = {
    id: 0,
    family: 1,
    name: "Normal",
    props: {
      papx: {
        snapToGrid: false,
      },
      chpx: {},
    },
  };
  const resolver = new PropertyResolver({
    text: "A",
    styles: [normalStyle],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      return id === 0 ? normalStyle : undefined;
    },
    getNormalStyle() {
      return normalStyle;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).snapToGrid).toBe(false);
});

test("resolvePapx normalizes negative direct auto line spacing without inheriting the style rule", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        lineSpacing: { rule: "auto", value: -240 },
        baseStyle: { id: 1, name: "SpacingAtLeast" },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      return id === 1
        ? {
            id: 1,
            family: 1,
            name: "SpacingAtLeast",
            props: { papx: { lineSpacing: { rule: "atLeast", value: 240 } }, chpx: {} },
          }
        : undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).lineSpacing).toEqual({ rule: "auto", value: 240 });
});

test("resolvePapx keeps explicit negative exact line spacing exact while normalizing the value", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        lineSpacing: { rule: "exact", value: -240 },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).lineSpacing).toEqual({ rule: "exact", value: 240 });
});

test("resolvePapx inherits pageBreakBefore from numeric paragraph style ids", () => {
  const resolver = new PropertyResolver({
    text: "AB",
    styles: [
      {
        id: 1,
        family: 1,
        name: "Heading 1",
        props: {
          papx: {
            pageBreakBefore: true,
          },
          chpx: {},
        },
      },
    ],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        baseStyle: { id: 1, name: "1" },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      return id === 1 ? this.styles[0] : undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).pageBreakBefore).toBe(true);
});

test("resolvePapx does not inherit pageBreakBefore from non-numeric paragraph style ids", () => {
  const resolver = new PropertyResolver({
    text: "AB",
    styles: [
      {
        id: 1,
        family: 1,
        name: "Heading 1",
        props: {
          papx: {
            pageBreakBefore: true,
          },
          chpx: {},
        },
      },
    ],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        baseStyle: { id: 1, name: "Heading1" },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      return id === 1 ? this.styles[0] : undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).pageBreakBefore).toBe(false);
});

test("resolvePapx does not inherit auto paragraph spacing from non-NormalWeb styles", () => {
  const resolver = new PropertyResolver({
    text: "AB",
    styles: [
      {
        id: 1,
        family: 1,
        name: "Body",
        props: {
          papx: {
            paraMarginBeforeAuto: true,
            paraMarginAfterAuto: true,
          },
          chpx: {},
        },
      },
    ],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        baseStyle: { id: 1, name: "BodyText" },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      return id === 1 ? this.styles[0] : undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  const papx = resolver.resolvePapx(0);
  expect(papx.paraMarginBeforeAuto).toBe(false);
  expect(papx.paraMarginAfterAuto).toBe(false);
});

test("resolvePapx does not inherit auto paragraph spacing from NormalWeb style ids", () => {
  const resolver = new PropertyResolver({
    text: "AB",
    styles: [
      {
        id: 1,
        family: 1,
        name: "Normal (Web)",
        props: {
          papx: {
            paraMarginBeforeAuto: true,
            paraMarginAfterAuto: true,
          },
          chpx: {},
        },
      },
    ],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        baseStyle: { id: 1, name: "NormalWeb" },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      return id === 1 ? this.styles[0] : undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  const papx = resolver.resolvePapx(0);
  expect(papx.paraMarginBeforeAuto).toBe(false);
  expect(papx.paraMarginAfterAuto).toBe(false);
});

test("resolvePapx preserves space-only paragraph borders for decorative bounds", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        borderTop: { type: 0, size: 0, space: 1 },
        borderBottom: { space: 2 },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolvePapx(0).borderTop).toEqual({
    style: 0,
    width: 0,
    color: "#000000",
    space: 1,
  });
  expect(resolver.resolvePapx(0).borderBottom).toEqual({
    style: 0,
    width: 0,
    color: "#000000",
    space: 2,
  });
});

test("resolveChpx applies default hyperlink styling only inside hyperlink result text", () => {
  const resolver = new PropertyResolver({
    text: "\x13HYPERLINK\x14A\x15",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult(pos: number) {
      return pos === 11;
    },
  } as any);

  const resultChpx = resolver.resolveChpx(11);
  const instructionChpx = resolver.resolveChpx(1);

  expect(resultChpx.color).toBe("#0563C1");
  expect(resultChpx.underline).toBe(true);
  expect(resultChpx.underlineType).toBe(1);
  expect(instructionChpx.color).toBe("#000000");
  expect(instructionChpx.underline).toBe(false);
});

test("resolveChpx preserves shading pattern back and fill colors", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {
        shadingFillColor: "#112233",
        shadingBackColor: "#abcdef",
        shadingTexture: 3,
      };
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  const chpx = resolver.resolveChpx(0);

  expect(chpx.shadingPattern).toEqual({
    texture: 3,
    back: "#112233",
    fill: "#abcdef",
  });
  expect(chpx.shadingBackColor).toBe("#112233");
});

test("resolveChpx resolves auto color to white for dark 100% character shading", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {
        shadingFillColor: "#ffffff",
        shadingBackColor: "#1a1a1a",
        shadingTexture: 1,
      };
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolveChpx(0).color).toBe("#ffffff");
});

test("resolveChpx resolves auto color against paragraph style shading", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        baseStyle: { id: 1 },
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById(id: number) {
      if (id !== 1) return undefined;
      return {
        id: 1,
        props: {
          papx: {
            shadingFillColor: "#ffffff",
            shadingBackColor: "#222222",
            shadingTexture: 1,
          },
        },
      };
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolveChpx(0).color).toBe("#ffffff");
});

test("resolveChpx keeps auto color black for clear white character shading", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {
        shadingFillColor: "#ffffff",
        shadingTexture: 0,
      };
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  expect(resolver.resolveChpx(0).color).toBe("#000000");
});

test("resolveChpx resolves auto color against dark outer shading contexts", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);
  resolver.autoColorContext = {
    outerShadingColor: "#ffffff",
    outerShadingFillColor: "#111111",
    outerShadingTexture: 1,
  };

  expect(resolver.resolveChpx(0).color).toBe("#ffffff");
});

test("resolveChpx applies hyperlink styling to internal bookmark hyperlink results", () => {
  const doc = createDocumentIR({
    mainPart: "/word/document.xml",
    sections: [{
      sectionIndex: 0,
      properties: {
        headerReferences: [],
        footerReferences: [],
      },
      blocks: [{
        kind: "paragraph",
        text: "Entry",
        runs: [
          { kind: "run", text: "Entry", hyperlink: { anchor: "_Toc12345" } },
        ],
        properties: {},
        bookmarks: [],
        bookmarkEndIds: [],
        commentIds: [],
        footnoteIds: [],
        endnoteIds: [],
      }],
    }],
  });

  const { wpsOutput } = convertDocumentIRToWps(doc);
  const layoutDoc = createLayoutDocument(wpsOutput);
  const resolver = new PropertyResolver(layoutDoc);
  const hyperlinkField = layoutDoc.rangeClasses.field[0]!;
  const visiblePos = hyperlinkField.pos + (hyperlinkField.separatorOffset ?? 0) + 1;

  expect(hyperlinkField.instruction).toContain('HYPERLINK \\l "_Toc12345"');
  expect(layoutDoc.isInHyperlinkResult(visiblePos)).toBe(true);

  const chpx = resolver.resolveChpx(visiblePos);
  expect(chpx.color).toBe("#0563C1");
  expect(chpx.underline).toBe(true);
  expect(chpx.underlineType).toBe(1);
});

test("resolveChpx uses textbox fontRef theme slots when textbox text has no explicit rFonts", () => {
  const resolver = new PropertyResolver({
    text: "—",
    styles: [],
    theme: {
      name: "Office",
      baseStyle: {
        colorScheme: { name: "Office", colors: [] },
        fontScheme: {
          name: "Office",
          majorFont: {
            latinFont: { name: "Theme Major Latin" },
            eastAsianFont: { name: "Theme Major East Asia" },
            complexScriptFont: { name: "Theme Major Complex" },
          },
          minorFont: {
            latinFont: { name: "Theme Minor Latin" },
            eastAsianFont: { name: "Theme Minor East Asia" },
            complexScriptFont: { name: "Theme Minor Complex" },
          },
        },
      },
    },
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {};
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);
  resolver.autoColorContext = {
    outerFontRefKind: "minor",
  };

  expect(resolver.resolveChpx(0).font.family).toBe("Theme Minor East Asia");
});

test("resolvePapx folds negative hanging indent into the absolute left indent like WPS getBeforeIndent", () => {
  const resolver = new PropertyResolver({
    text: "A",
    styles: [],
    theme: {},
    themeFontLang: {},
    settings: {},
    getPapxAt() {
      return {
        leftIndentAbs: 720,
        firstLineIndentAbs: -360,
      };
    },
    getChpxAt() {
      return {};
    },
    getStyleById() {
      return undefined;
    },
    getNormalStyle() {
      return undefined;
    },
    getFontName() {
      return undefined;
    },
    getFontAltName() {
      return undefined;
    },
    isInHyperlinkResult() {
      return false;
    },
  } as any);

  const papx = resolver.resolvePapx(0);

  expect(papx.leftIndent).toBe(360);
  expect(papx.firstLineIndent).toBe(-360);
});
