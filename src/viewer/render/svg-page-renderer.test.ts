import { expect, test } from "bun:test";

import { renderPageToString } from "./svg-page-renderer";

import type { LayoutLine, LayoutPage, LayoutTableRowHost, ResolvedFont } from "../types";

const SONG_FONT: ResolvedFont = {
  family: "宋体",
  sizePx: 14,
  bold: false,
  italic: false,
};

const CALIBRI_FONT: ResolvedFont = {
  family: "Calibri",
  sizePx: 14,
  bold: false,
  italic: false,
};

const BOLD_SONG_FONT: ResolvedFont = {
  family: "华文宋体",
  sizePx: 29.33,
  bold: true,
  italic: false,
};

const ITALIC_SONG_FONT: ResolvedFont = {
  family: "华文宋体",
  sizePx: 18,
  bold: false,
  italic: true,
};

const TAB_FONT: ResolvedFont = {
  family: "Calibri",
  sizePx: 10,
  bold: false,
  italic: false,
};

function createLine(): LayoutLine {
  return {
    range: { begin: 0, end: 7 },
    rect: { left: 0, top: 0, width: 120, height: 20 },
    baseline: 14,
    ascent: 14,
    descent: 4,
    glyphs: [
      { position: 0, char: "本", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "表", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
      { position: 2, char: " ", x: 28, width: 7, font: CALIBRI_FONT, color: "#000000" },
      { position: 3, char: "w", x: 35, width: 10, font: CALIBRI_FONT, color: "#000000" },
      { position: 4, char: "o", x: 45, width: 7, font: CALIBRI_FONT, color: "#000000" },
      { position: 5, char: "r", x: 52, width: 4.5, font: CALIBRI_FONT, color: "#000000" },
      { position: 6, char: "d", x: 56.5, width: 7, font: CALIBRI_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
}

function createPage(): LayoutPage {
  return {
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 200, height: 200 },
    lines: [createLine()],
  };
}

test("renderPageToString preserves run-leading spacing after a font change", () => {
  const svg = renderPageToString(createPage());

  expect(svg).toContain(">本表</text>");
  expect(svg).toContain('xml:space="preserve"');
  expect(svg).toContain("> word</text>");
});

test("renderPageToString applies positive first-line indent to rendered glyph positions", () => {
  const line = createLine();
  line.firstLineIndentPx = 24;
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 200, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="24.00 38.00 "');
  expect(svg).toContain('x="52.00 59.00 69.00 76.00 80.50 "');
});

test("renderPageToString does not double-apply positive first-line indent when the line rect already includes it", () => {
  const line = createLine();
  line.rect.left = 42;
  line.firstLineIndentPx = 42;
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 240, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="42.00 56.00 "');
  expect(svg).not.toContain('x="84.00 98.00 "');
});

test("renderPageToString keeps WPS Song numbered indents folded into the line rect", () => {
  const text = "1. 采购人信息";
  const widths = [7.5, 3.5, 8, 16, 16, 16, 16, 16];
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 144.97 148.47 156.47 172.47 188.47 204.47 220.47 "');
  expect(svg).not.toContain('x="169.47 176.97 180.47 188.47 ');
});

test("renderPageToString keeps mixed-font Song outline digits folded into the line rect", () => {
  const text = "31.1.5 享受残疾人福利";
  const widths = [...text].map((char) => {
    if (char === ".") return 3.5;
    if (char === " ") return 8;
    if (/^\d$/.test(char)) return 7.5;
    return 16;
  });
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: {
        family: index === 5 ? "Calibri" : "华文宋体",
        sizePx: 16,
        bold: false,
        italic: false,
      },
      color: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 144.97 152.47 155.97 163.47 "');
  expect(svg).toContain('<text font-family="Calibri" font-size="16" fill="#000000" x="166.97 "');
  expect(svg).toContain('x="174.47 182.47 ');
  expect(svg).not.toContain('x="169.47 176.97 184.47 ');
});

test("renderPageToString keeps dense Song outline lines with trailing blanks folded into the line rect", () => {
  const text = "7.3数量：以甲方为准。 ";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const width = char === "." ? 3.5 : /^\d$/.test(char) ? 7.5 : 16;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 144.97 148.47 155.97 ');
  expect(svg).not.toContain('x="169.47 176.97 180.47 ');
});

test("renderPageToString keeps plain Song contact labels on the line rect origin", () => {
  const text = "项目联系人（询问）：唐先生";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: 16,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
    };
    x += 16;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 ');
  expect(svg).not.toContain('x="169.47 ');
});

test("renderPageToString keeps ordinary auto279 Song body lines on the line rect origin", () => {
  const text = "招标文件中有标注▲号的，为必备服务内容或实质性响应条款，必须满足，如";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const width = char === "如" ? 16.02 : 16.21;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "华文宋体", sizePx: 16, bold: true, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 24.18 },
    baseline: 17.79,
    ascent: 15.95,
    descent: 4.55,
    glyphs,
    isParaFirst: true,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 153.68 ');
  expect(svg).toContain('672.40 "');
  expect(svg).not.toContain('704.40 "');
});

test("renderPageToString keeps Chinese Song section headings on the line rect origin", () => {
  const text = "一、项目基本情况";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: 16,
      font: { family: "华文宋体", sizePx: 16, bold: true, italic: false },
      color: "#000000",
    };
    x += 16;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 153.47 ');
  expect(svg).not.toContain('x="169.47 ');
});

test("renderPageToString keeps embedded underline placeholders on the line rect origin", () => {
  const text = "本授权书声明：注册于___________（投标人住址）的___________（投标人名称）";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const width = char === "_" ? 8 : 16;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: false,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 153.47 ');
  expect(svg).not.toContain('x="169.47 ');
});

test("renderPageToString keeps bold dense numeric warnings on the line rect origin", () => {
  const text = "12.3▲发生下列情况之一的响应文件将拒收：";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const width = /^\d$/.test(char) ? 7.5 : char === "." ? 3.5 : 16;
    const glyph = {
      position: index,
      char,
      x,
      width,
      font: { family: "华文宋体", sizePx: 16, bold: true, italic: false },
      color: "#000000",
    };
    x += width;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 144.97 152.47 155.97 ');
  expect(svg).not.toContain('x="169.47 ');
});

test("renderPageToString keeps large WPS Song signature indents folded into the line rect", () => {
  const text = "投标人全称（盖章）：";
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: 16,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
    };
    x += 16;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 425.47, top: 0, width: 262.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 320,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="425.47 ');
  expect(svg).not.toContain('x="745.47 ');
});

test("renderPageToString advances Song text after compressed closing punctuation", () => {
  const text = "系统提交）。";
  const widths = [16, 16, 16, 16, 8, 16];
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 16,
      renderWidth: char === "）" ? 16 : undefined,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
    };
    x += widths[index] ?? 16;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 0, top: 0, width: 180, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 220, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="0.00 16.00 32.00 48.00 64.00 80.00 "');
});

test("renderPageToString keeps folded Song date text while underline runs stay on the band", () => {
  const text = "日期：  ";
  const widths = [16, 16, 16, 16, 16];
  let x = 0;
  const glyphs = [...text].map((char, index) => {
    const isUnderlineSpace = char === " ";
    const glyph = {
      position: index,
      char,
      x,
      width: widths[index] ?? 0,
      font: { family: "华文宋体", sizePx: 16, bold: false, italic: false },
      color: "#000000",
      underline: isUnderlineSpace,
      underlineType: isUnderlineSpace ? 1 : 0,
      underlineColor: "#000000",
    };
    x += widths[index] ?? 0;
    return glyph;
  });
  const line: LayoutLine = {
    range: { begin: 0, end: text.length },
    rect: { left: 137.47, top: 0, width: 550.8, height: 31.2 },
    baseline: 21.35,
    ascent: 17.4,
    descent: 5.9,
    glyphs,
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 32,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 80,
    contentRect: { left: 105.47, top: 0, width: 582.8, height: 80 },
    lines: [line],
  });

  expect(svg).toContain('x="137.47 153.47 169.47 "');
  expect(svg).toContain('<line x1="185.47"');
  expect(svg).not.toContain('<line x1="217.47"');
});

test("renderPageToString skips positive first-line indent for template enumerated heading sample lines", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 8 },
    rect: { left: 140.93, top: 24, width: 558.27, height: 41.6 },
    baseline: 30,
    ascent: 21.5,
    descent: 6.8,
    glyphs: [
      { position: 0, char: "（", x: 0, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 1, char: "一", x: 21.33, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 2, char: "）", x: 42.66, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 3, char: "标", x: 63.99, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 4, char: "题", x: 85.32, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 5, char: "（", x: 106.65, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 6, char: "二", x: 127.98, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 7, char: "）", x: 149.31, width: 21.33, font: { family: "Arial Unicode MS", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 42.67,
  };
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 100,
    contentRect: { left: 98.27, top: 0, width: 600.93, height: 100 },
    lines: [line],
  });

  expect(svg).toContain('x="140.93 162.26 183.59 204.92 226.25 247.58 268.91 290.24 "');
  expect(svg).not.toContain('x="183.60 204.93 226.26 "');
});

test("renderPageToString preserves positive first-line indent for real outline item heading lines", () => {
  const line: LayoutLine = {
    range: { begin: 0, end: 19 },
    rect: { left: 140.93, top: 24, width: 558.27, height: 41.6 },
    baseline: 30,
    ascent: 21.5,
    descent: 6.8,
    glyphs: [
      { position: 0, char: "（", x: 0, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 1, char: "1", x: 21.33, width: 10.67, font: { family: "Times New Roman", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 2, char: "）", x: 32, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 3, char: "坚", x: 53.33, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 4, char: "持", x: 74.66, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 5, char: "X", x: 101.33, width: 15.41, font: { family: "Times New Roman", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 6, char: "X", x: 116.74, width: 15.41, font: { family: "Times New Roman", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 7, char: "X", x: 132.15, width: 15.41, font: { family: "Times New Roman", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 8, char: "高", x: 152.89, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 9, char: "质", x: 174.22, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 10, char: "量", x: 195.55, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 11, char: "发", x: 216.88, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 12, char: "展", x: 238.21, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 13, char: "（", x: 259.54, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 14, char: "四", x: 280.87, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 15, char: "级", x: 302.2, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 16, char: "标", x: 323.53, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 17, char: "题", x: 344.86, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
      { position: 18, char: "）", x: 366.19, width: 21.33, font: { family: "汉仪仿宋KW", sizePx: 21.33, bold: false, italic: false }, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 3,
    beforeSpace: 0,
    afterSpace: 0,
    firstLineIndentPx: 42.67,
  };
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 760,
    pageHeight: 100,
    contentRect: { left: 98.27, top: 0, width: 600.93, height: 100 },
    lines: [line],
  });

  expect(svg).toContain('x="140.93 " y="54.00 ">（</text><text');
  expect(svg).toContain('x="172.93 194.26 215.59 "');
  expect(svg).not.toContain('x="97.60 118.93 129.27');
});

test("renderPageToString uses WPS strike positioning for revision deletes", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 160, height: 80 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 0, top: 0, width: 80, height: 24 },
      baseline: 20,
      ascent: 10,
      descent: 4,
      glyphs: [
        { position: 0, char: "删", x: 0, width: 14, font: SONG_FONT, color: "#000000", revisionType: "delete" },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('stroke="#fc0d1b"');
  expect(svg).toContain('y1="16.50"');
  expect(svg).toContain('y2="16.50"');
});

test("renderPageToString uses WPS underline positioning for revision inserts", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 160, height: 80 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 0, top: 0, width: 80, height: 24 },
      baseline: 20,
      ascent: 10,
      descent: 4,
      glyphs: [
        { position: 0, char: "增", x: 0, width: 14, font: SONG_FONT, color: "#000000", revisionType: "insert" },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('stroke="#fc0d1b"');
  expect(svg).toContain('y1="22.50"');
  expect(svg).toContain('y2="22.50"');
});

test("renderPageToString uses native bold weight for CJK title runs", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 300, height: 200 },
    lines: [{
      range: { begin: 0, end: 7 },
      rect: { left: 0, top: 0, width: 240, height: 40 },
      baseline: 30,
      ascent: 24,
      descent: 6,
      glyphs: [..."强制执行申请书"].map((char, index) => ({
        position: index,
        char,
        x: index * 29,
        width: 29,
        font: BOLD_SONG_FONT,
        color: "#231F20",
      })),
      isParaFirst: true,
      isParaLast: true,
      alignment: 1,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('font-family="华文宋体"');
  expect(svg).toContain('font-weight="bold"');
  expect(svg).toContain('style="font-synthesis: weight;"');
  expect(svg).not.toContain("custom-stroke-bold");
});

test("renderPageToString honors renderBoldOverride for narrow title-family fixes", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 300, height: 200 },
    lines: [{
      range: { begin: 0, end: 2 },
      rect: { left: 0, top: 0, width: 60, height: 27 },
      baseline: 20.74,
      ascent: 20.74,
      descent: 6.26,
      glyphs: [..."不动"].map((char, index) => ({
        position: index,
        char,
        x: index * 25.4,
        width: 25.4,
        font: {
          family: "方正小标宋简体",
          sizePx: 23.33,
          bold: true,
          italic: false,
        },
        renderBoldOverride: false,
        color: "#000000",
      })),
      isParaFirst: true,
      isParaLast: true,
      alignment: 1,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).not.toContain('font-weight="bold"');
  expect(svg).not.toContain('font-synthesis: weight');
});

test("renderPageToString applies hosted WPS title-family bold render policy", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 300, height: 200 },
    lines: [{
      range: { begin: 0, end: 2 },
      rect: { left: 0, top: 0, width: 60, height: 27 },
      baseline: 20.74,
      ascent: 20.74,
      descent: 6.26,
      glyphs: [..."不动"].map((char, index) => ({
        position: index,
        char,
        x: index * 25.4,
        width: 25.4,
        font: {
          family: "方正小标宋简体",
          sizePx: 23.33,
          bold: true,
          italic: false,
        },
        color: "#000000",
      })),
      isParaFirst: true,
      isParaLast: true,
      alignment: 1,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).not.toContain('font-weight="bold"');
  expect(svg).not.toContain('font-synthesis: weight');
});

test("renderPageToString lets WPS webfont aliases handle regular CJK Song runs", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 220, height: 120 },
    lines: [{
      range: { begin: 0, end: 4 },
      rect: { left: 0, top: 0, width: 180, height: 28 },
      baseline: 22,
      ascent: 18,
      descent: 4,
      glyphs: [..."工作单位"].map((char, index) => ({
        position: index,
        char,
        x: index * 18,
        width: 18,
        font: SONG_FONT,
        color: "#231F20",
      })),
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('font-family="宋体"');
  expect(svg).not.toContain('font-synthesis: weight');
});

test("renderPageToString marks italic CJK runs for style synthesis", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 220, height: 120 },
    lines: [{
      range: { begin: 0, end: 4 },
      rect: { left: 0, top: 0, width: 180, height: 28 },
      baseline: 22,
      ascent: 18,
      descent: 4,
      glyphs: [..."说明文字"].map((char, index) => ({
        position: index,
        char,
        x: index * 18,
        width: 18,
        font: ITALIC_SONG_FONT,
        color: "#231F20",
      })),
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('font-family="华文宋体"');
  expect(svg).toContain('font-style="italic"');
  expect(svg).toContain('style="font-synthesis: style;"');
});

test("renderPageToString divides x positions before applying characterScale", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 220, height: 120 },
    lines: [{
      range: { begin: 0, end: 2 },
      rect: { left: 0, top: 0, width: 120, height: 24 },
      baseline: 18,
      ascent: 14,
      descent: 4,
      glyphs: [
        { position: 0, char: "A", x: 0, width: 16, font: CALIBRI_FONT, color: "#000000", characterScale: 80 },
        { position: 1, char: "B", x: 16, width: 16, font: CALIBRI_FONT, color: "#000000", characterScale: 80 },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('<g transform="scale(0.8,1)">');
  expect(svg).toContain('x="0.00 20.00 "');
  expect(svg).toContain(">AB</text>");
});

test("renderPageToString keeps classic text-effect flags as plain filled text", () => {
  const effectRuns = [
    { shadow: true },
    { outLine: true },
    { emboss: true },
    { imprint: true },
  ];

  for (const effect of effectRuns) {
    const svg = renderPageToString({
      pageIndex: 0,
      sectionIndex: 0,
      pageWidth: 160,
      pageHeight: 80,
      contentRect: { left: 0, top: 0, width: 160, height: 80 },
      lines: [{
        range: { begin: 0, end: 1 },
        rect: { left: 0, top: 0, width: 80, height: 24 },
        baseline: 18,
        ascent: 14,
        descent: 4,
        glyphs: [
          { position: 0, char: "A", x: 0, width: 16, font: CALIBRI_FONT, color: "#123456", ...effect },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      }],
    });

    expect(svg.match(/<text\b/g)?.length ?? 0).toBe(1);
    expect(svg).toContain('fill="#123456"');
    expect(svg).not.toContain('fill="none"');
    expect(svg).not.toContain('stroke="#123456"');
    expect(svg).not.toContain('#808080');
  }
});

test("renderPageToString starts tab leaders at the tab origin", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 120, height: 80 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 0, top: 0, width: 40, height: 18 },
      baseline: 12,
      ascent: 10,
      descent: 3,
      glyphs: [
        { position: 0, char: "\t", x: 5, width: 14, font: TAB_FONT, color: "#000000", tabLeader: 1 },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('x="5.00 8.50 12.00 "');
  expect(svg).toContain(">...</text>");
});

test("renderPageToString keeps TOC page numbers at their absolute x after spaces", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 720,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 720, height: 120 },
    lines: [{
      range: { begin: 0, end: 11 },
      rect: { left: 100, top: 20, width: 600, height: 24 },
      baseline: 18,
      ascent: 14,
      descent: 4,
      glyphs: [
        { position: 0, char: "第", x: 0, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 1, char: "一", x: 16, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 2, char: "章", x: 32, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 3, char: " ", x: 48, width: 8, font: SONG_FONT, color: "#000000" },
        { position: 4, char: " ", x: 56, width: 8, font: SONG_FONT, color: "#000000" },
        { position: 5, char: "投", x: 64, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 6, char: "标", x: 80, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 7, char: "邀", x: 96, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 8, char: "请", x: 112, width: 16, font: SONG_FONT, color: "#000000" },
        { position: 9, char: "\t", x: 128, width: 447, font: SONG_FONT, color: "#000000", tabLeader: 1 },
        { position: 10, char: "3", x: 575, width: 8, font: SONG_FONT, color: "#000000" },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain(">第一章投标邀请3</text>");
  expect(svg).toContain('x="100.00 116.00 132.00 164.00 180.00 196.00 212.00 675.00 "');
  expect(svg).not.toContain(">第一章  投标邀请3</text>");
});

test("renderPageToString uses ruby raise and distributed spacing for phonetic guides", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 220, height: 120 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 20, top: 10, width: 80, height: 28 },
      baseline: 24,
      ascent: 14,
      descent: 4,
      glyphs: [
        { position: 0, char: "漢", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
      ],
      rubyAnnotations: [{
        text: "かん",
        x: 14,
        baseWidth: 28,
        fontFamily: "MS Mincho",
        fontSizePx: 8,
        color: "#333333",
        alignment: 3,
        raisePx: 18,
      }],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('text-anchor="start" textLength="28.00" lengthAdjust="spacing" x="34.00 " y="16.00 "');
  expect(svg).toContain('>かん</text>');
});

test("renderPageToString skips invisible plain-space-only runs", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 300, height: 120 },
    lines: [{
      range: { begin: 0, end: 13 },
      rect: { left: 0, top: 0, width: 240, height: 24 },
      baseline: 18,
      ascent: 14,
      descent: 4,
      glyphs: [
        { position: 0, char: "申", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
        { position: 1, char: "请", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
        { position: 2, char: "：", x: 28, width: 14, font: SONG_FONT, color: "#000000" },
        { position: 3, char: " ", x: 42, width: 7, font: CALIBRI_FONT, color: "#000000" },
        { position: 4, char: " ", x: 49, width: 7, font: CALIBRI_FONT, color: "#000000" },
        { position: 5, char: " ", x: 56, width: 7, font: CALIBRI_FONT, color: "#000000" },
        { position: 6, char: "日", x: 77, width: 14, font: SONG_FONT, color: "#000000" },
        { position: 7, char: "期", x: 91, width: 14, font: SONG_FONT, color: "#000000" },
        { position: 8, char: "：", x: 105, width: 14, font: SONG_FONT, color: "#000000" },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 2,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain(">申请：</text>");
  expect(svg).toContain(">日期：</text>");
  expect(svg).not.toContain(">   </text>");
  expect(svg).not.toContain('font-family="Calibri"');
});

test("renderPageToString skips space-only runs even when classic text-effect flags are present", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 180,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 180, height: 80 },
    lines: [{
      range: { begin: 0, end: 2 },
      rect: { left: 0, top: 0, width: 90, height: 24 },
      baseline: 18,
      ascent: 14,
      descent: 4,
      glyphs: [
        { position: 0, char: "A", x: 0, width: 16, font: CALIBRI_FONT, color: "#000000" },
        { position: 1, char: " ", x: 16, width: 8, font: CALIBRI_FONT, color: "#000000", shadow: true },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain(">A</text>");
  expect(svg).not.toContain('xml:space="preserve"');
  expect(svg.match(/<text\b/g)?.length ?? 0).toBe(1);
});

test("renderPageToString clamps tail underlined whitespace runs to the page content right edge", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 360,
    pageHeight: 120,
    contentRect: { left: 50, top: 0, width: 250, height: 120 },
    lines: [
      {
        range: { begin: 0, end: 4 },
        rect: { left: 50, top: 0, width: 200, height: 24 },
        baseline: 18,
        ascent: 14,
        descent: 4,
        glyphs: [
          { position: 0, char: "正", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 1, char: "文", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 2, char: "行", x: 28, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 3, char: "\r", x: 42, width: 0, font: SONG_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      },
      {
        range: { begin: 5, end: 31 },
        rect: { left: 50, top: 30, width: 250, height: 24 },
        baseline: 18,
        ascent: 14,
        descent: 4,
        glyphs: [
          { position: 0, char: "证", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 1, char: "号", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 2, char: "：", x: 28, width: 14, font: SONG_FONT, color: "#000000" },
          ...Array.from({ length: 24 }, (_, index) => ({
            position: 3 + index,
            char: " ",
            x: 42 + index * 10,
            width: 10,
            font: CALIBRI_FONT,
            color: "#000000",
            underline: true,
            underlineType: 1,
          })),
          { position: 27, char: "\r", x: 282, width: 0, font: CALIBRI_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      },
    ],
  });

  expect(svg).toContain('<line x1="92.00" y1="50.50" x2="300.00" y2="50.50"');
  expect(svg).not.toContain('<line x1="92.00" y1="50.50" x2="332.00" y2="50.50"');
});

test("renderPageToString clamps mixed underlined text runs after splitting their trailing whitespace", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 360,
    pageHeight: 120,
    contentRect: { left: 50, top: 0, width: 250, height: 120 },
    lines: [
      {
        range: { begin: 0, end: 10 },
        rect: { left: 50, top: 30, width: 250, height: 24 },
        baseline: 18,
        ascent: 14,
        descent: 4,
        glyphs: [
          { position: 0, char: "说", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 1, char: "明", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 2, char: "：", x: 28, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 3, char: "（", x: 42, width: 21, font: SONG_FONT, color: "#000000", underline: true, underlineType: 1 },
          { position: 4, char: "示", x: 63, width: 21, font: SONG_FONT, color: "#000000", underline: true, underlineType: 1 },
          { position: 5, char: "例", x: 84, width: 21, font: SONG_FONT, color: "#000000", underline: true, underlineType: 1 },
          { position: 6, char: "）", x: 105, width: 21, font: SONG_FONT, color: "#000000", underline: true, underlineType: 1 },
          ...Array.from({ length: 20 }, (_, index) => ({
            position: 7 + index,
            char: " ",
            x: 126 + index * 10,
            width: 10,
            font: CALIBRI_FONT,
            color: "#000000",
            underline: true,
            underlineType: 1,
          })),
          { position: 27, char: "\r", x: 326, width: 0, font: CALIBRI_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      },
    ],
  });

  expect(svg).toContain('>（示例）</text>');
  expect(svg).toContain('<line x1="92.00" y1="50.50" x2="176.00" y2="50.50"');
  expect(svg).toContain('<line x1="176.00" y1="50.50" x2="300.00" y2="50.50"');
  expect(svg).not.toContain('<line x1="176.00" y1="50.50" x2="376.00" y2="50.50"');
});

test("renderPageToString keeps first-line-indented blank underlines anchored to the content right edge", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 360,
    pageHeight: 120,
    contentRect: { left: 50, top: 0, width: 250, height: 120 },
    lines: [
      {
        range: { begin: 0, end: 4 },
        rect: { left: 50, top: 0, width: 200, height: 24 },
        baseline: 18,
        ascent: 14,
        descent: 4,
        glyphs: [
          { position: 0, char: "正", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 1, char: "文", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 2, char: "行", x: 28, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 3, char: "\r", x: 42, width: 0, font: SONG_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      },
      {
        range: { begin: 5, end: 21 },
        rect: { left: 50, top: 30, width: 250, height: 24 },
        baseline: 18,
        ascent: 14,
        descent: 4,
        firstLineIndentPx: 42,
        glyphs: [
          ...Array.from({ length: 24 }, (_, index) => ({
            position: index,
            char: " ",
            x: index * 10,
            width: 10,
            font: CALIBRI_FONT,
            color: "#000000",
            underline: true,
            underlineType: 1,
          })),
          { position: 24, char: "\r", x: 240, width: 0, font: CALIBRI_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      },
    ],
  });

  expect(svg).toContain('<line x1="92.00" y1="50.50" x2="300.00" y2="50.50"');
  expect(svg).not.toContain('xml:space="preserve">');
});

test("renderPageToString uses WPS footnote separator geometry from the page content rect", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 400,
    pageHeight: 300,
    contentRect: { left: 20, top: 30, width: 500, height: 220 },
    lines: [],
    hasFootnoteSeparator: true,
    footnoteLines: [{
      range: { begin: 10, end: 11 },
      rect: { left: 20, top: 160, width: 160, height: 18 },
      baseline: 12,
      ascent: 10,
      descent: 4,
      glyphs: [{ position: 10, char: "1", x: 0, width: 8, font: CALIBRI_FONT, color: "#000000" }],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('x1="20.00"');
  expect(svg).toContain('y1="151.90"');
  expect(svg).toContain('x2="212.00"');
  expect(svg).toContain('stroke-width="1.00"');
});

test("renderPageToString encodes watermark tiles as embedded SVG images", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 300, height: 200 },
    lines: [createLine()],
    watermark: {
      text: "CONFIDENTIAL",
      font: "bold 48px Serif",
      color: "#d8d8d8",
      rotateDeg: 315,
      horizontalGap: 120,
      verticalGap: 80,
    },
  });

  expect(svg).toContain('<pattern id="wmk-0"');
  expect(svg).toContain('patternTransform="rotate(315 0 0)"');
  expect(svg).toContain('preserveAspectRatio="none"');
  expect(svg).toContain('xlink:href="data:image/svg+xml;base64,');
});

test("renderPageToString clips textbox text to the inner textbox rect with a clipPath", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 12,
      width: 80,
      height: 60,
      fillColor: "#ffffff",
      strokeColor: "#000000",
      strokeWidth: 1,
      zOrder: 1,
      behindText: false,
      textBoxRect: { x: 18, y: 24, width: 54, height: 28 },
      textLines: [{
        range: { begin: 0, end: 2 },
        rect: { left: 18, top: 24, width: 54, height: 20 },
        baseline: 16,
        ascent: 12,
        descent: 4,
        glyphs: [
          { position: 0, char: "内", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 1, char: "文", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      }],
    }],
  });

  expect(svg).toContain('<clipPath id="textbox-clip-0" clipPathUnits="userSpaceOnUse">');
  expect(svg).toContain('<rect x="18.00" y="24.00" width="54.00" height="28.00"/>');
  expect(svg).toContain('<g clip-path="url(#textbox-clip-0)">');
  expect(svg).not.toContain('overflow="hidden"><g transform="translate(-18.00, -24.00)">');
});

test("renderPageToString materializes transpose-mode table lines without wrapping them in a rotate group", () => {
  const transposeLineA: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 4, top: 0, width: 16, height: 10 },
    baseline: 8,
    ascent: 6,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: false,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "tbRl",
      mode: "transpose",
      cellX: 100,
      cellY: 50,
      cellW: 30,
      cellH: 40,
    },
  };
  const transposeLineB: LayoutLine = {
    ...transposeLineA,
    range: { begin: 1, end: 2 },
    rect: { left: 4, top: 10, width: 16, height: 10 },
    glyphs: [
      { position: 1, char: "乙", x: 0, width: 10, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: false,
    isParaLast: true,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [transposeLineA, transposeLineB],
  });

  expect(svg).not.toContain('rotate(90)');
  expect(svg).not.toContain('rotate(-90)');
  expect(svg).toContain('x="107.00 " y="58.00 ">甲</text>');
  expect(svg).toContain('x="107.00 " y="68.00 ">乙</text>');
});

test("renderPageToString applies transpose-mode top offsets for vertical glyph columns", () => {
  const transposeLine: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 4, top: 0, width: 28, height: 10 },
    baseline: 8,
    ascent: 6,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "乙", x: 14, width: 10, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "tbRl",
      mode: "transpose",
      cellX: 100,
      cellY: 50,
      cellW: 30,
      cellH: 40,
      transposeTopOffsetPx: 5,
    },
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [transposeLine],
  });

  expect(svg).toContain('x="110.00 " y="75.00 ">甲</text>');
  expect(svg).toContain('x="110.00 " y="89.00 ">乙</text>');
});

test("renderPageToString applies transpose-mode top offsets for btLr glyph columns", () => {
  const transposeLine: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 4, top: 0, width: 28, height: 10 },
    baseline: 8,
    ascent: 6,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "乙", x: 14, width: 10, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "btLr",
      mode: "transpose",
      cellX: 100,
      cellY: 50,
      cellW: 30,
      cellH: 40,
      transposeTopOffsetPx: 5,
    },
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [transposeLine],
  });

  expect(svg).toContain('x="101.25 " y="62.00 ">甲</text>');
  expect(svg).toContain('x="101.25 " y="76.00 ">乙</text>');
});

test("renderPageToString renders structured table hosts as nested row and cell groups", () => {
  const lineA: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 44, top: 30, width: 14, height: 20 },
    baseline: 16,
    ascent: 12,
    descent: 4,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    tableHostId: "table:0:2:row:0:3000",
  };
  const lineB: LayoutLine = {
    ...lineA,
    range: { begin: 1, end: 2 },
    rect: { left: 88, top: 30, width: 14, height: 20 },
    glyphs: [
      { position: 1, char: "乙", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
    ],
  };
  const tableHost: LayoutTableRowHost = {
    id: "table:0:2:row:0:3000",
    rowIndex: 0,
    range: { begin: 0, end: 2 },
    rect: { left: 40, top: 30, width: 80, height: 20 },
    shadings: ['<rect class="row-shd" x="40" y="30" width="80" height="20" fill="#eeeeee"/>'],
    borders: ['<line class="row-border" x1="40" y1="50" x2="120" y2="50" stroke="#000000"/>'],
    cells: [
      {
        cellIndex: 0,
        rect: { left: 40, top: 30, width: 40, height: 20 },
        clipRect: { left: 40, top: 30, width: 40, height: 20 },
        shadings: ['<rect class="cell-shd" x="40" y="30" width="40" height="20" fill="#dddddd"/>'],
        borders: ['<line class="cell-border" x1="80" y1="30" x2="80" y2="50" stroke="#111111"/>'],
        lines: [lineA],
      },
      {
        cellIndex: 1,
        rect: { left: 84, top: 30, width: 36, height: 20 },
        lines: [lineB],
      },
    ],
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [lineA, lineB],
    tableHosts: [tableHost],
  });

  expect(svg).toContain('data-ow-table-host="row"');
  expect(svg).toContain('data-ow-table-row="0"');
  expect(svg).toContain('transform="translate(40.00, 30.00)"');
  expect(svg).toContain('data-ow-table-cell="0"');
  expect(svg).toContain('data-ow-table-cell="1"');
  expect(svg).toContain('class="row-shd"');
  expect(svg).toContain('class="row-border"');
  expect(svg).toContain('class="cell-shd"');
  expect(svg).toContain('class="cell-border"');
  expect(svg).toContain('clipPath id="table-cell-clip-table-0-2-row-0-3000-0"');
  expect(svg.match(/>甲<\/text>/g)?.length).toBe(1);
  expect(svg.match(/>乙<\/text>/g)?.length).toBe(1);
});

test("renderPageToString does not double-localize table-cell lines that are already cell-local", () => {
  const localizedLine: LayoutLine = {
    range: { begin: 0, end: 2 },
    rect: { left: 14.47, top: 4.4, width: 34.47, height: 16.3 },
    baseline: 12.35,
    ascent: 9.8,
    descent: 2.55,
    glyphs: [
      { position: 0, char: "附", x: 3.23, width: 14, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "记", x: 17.23, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 1,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    tableHostId: "table:local:0",
  };
  const tableHost: LayoutTableRowHost = {
    id: "table:local:0",
    rowIndex: 0,
    range: { begin: 0, end: 2 },
    rect: { left: 94.13, top: 198.74, width: 127.8, height: 49.27 },
    cells: [{
      cellIndex: 0,
      rect: { left: 94.13, top: 198.74, width: 127.8, height: 49.27 },
      clipRect: { left: 94.13, top: 198.74, width: 127.8, height: 49.27 },
      lines: [localizedLine],
    }],
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 300,
    pageHeight: 260,
    contentRect: { left: 0, top: 0, width: 300, height: 260 },
    lines: [localizedLine],
    tableHosts: [tableHost],
  });

  expect(svg).toContain('x="17.70 31.70 "');
  expect(svg).toContain('y="16.75 16.75 "');
  expect(svg).toContain(">附记</text>");
});

test("renderPageToString renders textbox-hosted table shading and borders inside the shape", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 12,
      width: 80,
      height: 60,
      fillColor: "#ffffff",
      strokeColor: "#000000",
      strokeWidth: 1,
      zOrder: 1,
      behindText: false,
      tableShading: ['<rect class="tb-shd" x="18" y="24" width="24" height="12" fill="#eeeeee"/>'],
      tableBorders: ['<line class="tb-border" x1="18" y1="36" x2="72" y2="36" stroke="#000000"/>'],
      textBoxRect: { x: 18, y: 24, width: 54, height: 28 },
      tableHosts: [{
        id: "textbox:0:row:0",
        rowIndex: 0,
        range: { begin: 0, end: 2 },
        rect: { left: 18, top: 24, width: 54, height: 20 },
        cells: [{
          cellIndex: 0,
          rect: { left: 18, top: 24, width: 54, height: 20 },
          lines: [{
            range: { begin: 0, end: 2 },
            rect: { left: 18, top: 24, width: 54, height: 20 },
            baseline: 16,
            ascent: 12,
            descent: 4,
            glyphs: [
              { position: 0, char: "内", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
              { position: 1, char: "文", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
            ],
            isParaFirst: true,
            isParaLast: true,
            alignment: 0,
            beforeSpace: 0,
            afterSpace: 0,
            isTableLine: true,
            tableHostId: "textbox:0:row:0",
          }],
        }],
      }],
      textLines: [{
        range: { begin: 0, end: 2 },
        rect: { left: 18, top: 24, width: 54, height: 20 },
        baseline: 16,
        ascent: 12,
        descent: 4,
        glyphs: [
          { position: 0, char: "内", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
          { position: 1, char: "文", x: 14, width: 14, font: SONG_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
        isTableLine: true,
        tableHostId: "textbox:0:row:0",
      }],
    }],
  });

  expect(svg).toContain('class="tb-shd"');
  expect(svg).toContain('class="tb-border"');
  expect(svg).toContain('data-ow-table-host="row"');
  expect(svg).toContain('>内文</text>');
});

test("renderPageToString materializes transpose-mode textbox table lines inside floating shapes", () => {
  const transposeLineA: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 4, top: 0, width: 16, height: 10 },
    baseline: 8,
    ascent: 6,
    descent: 2,
    glyphs: [
      { position: 0, char: "甲", x: 0, width: 10, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: false,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "tbRl",
      mode: "transpose",
      cellX: 100,
      cellY: 50,
      cellW: 30,
      cellH: 40,
    },
  };
  const transposeLineB: LayoutLine = {
    ...transposeLineA,
    range: { begin: 1, end: 2 },
    rect: { left: 4, top: 10, width: 16, height: 10 },
    glyphs: [
      { position: 1, char: "乙", x: 0, width: 10, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: false,
    isParaLast: true,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 180,
    contentRect: { left: 0, top: 0, width: 220, height: 180 },
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 12,
      width: 140,
      height: 120,
      fillColor: "#ffffff",
      strokeColor: "#000000",
      strokeWidth: 1,
      zOrder: 1,
      behindText: false,
      textBoxRect: { x: 18, y: 24, width: 110, height: 90 },
      textLines: [transposeLineA, transposeLineB],
    }],
  });

  expect(svg).not.toContain('rotate(90)');
  expect(svg).not.toContain('rotate(-90)');
  expect(svg).toContain('<g clip-path="url(#textbox-clip-0)">');
  expect(svg).toContain('x="107.00 " y="58.00 ">甲</text>');
  expect(svg).toContain('x="107.00 " y="68.00 ">乙</text>');
});

test("renderPageToString centers transpose-mode single-glyph columns using the visible glyph box", () => {
  const transposeLineA: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 0.33, top: 122.58, width: 26.57, height: 16.46 },
    baseline: 12.85,
    ascent: 13.3,
    descent: 4.9,
    glyphs: [
      { position: 0, char: "申", x: 6.28, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: false,
    alignment: 0,
    beforeSpace: 18.53,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "tbRl",
      mode: "transpose",
      cellX: 95.2,
      cellY: 269.95,
      cellW: 106.8,
      cellH: 27.23,
    },
  };
  const transposeLineB: LayoutLine = {
    ...transposeLineA,
    range: { begin: 1, end: 2 },
    rect: { left: 0.33, top: 139.03, width: 26.57, height: 16.46 },
    glyphs: [
      { position: 1, char: "请", x: 6.28, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: false,
    isParaLast: true,
    beforeSpace: 0,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 360,
    contentRect: { left: 0, top: 0, width: 240, height: 360 },
    lines: [transposeLineA, transposeLineB],
  });

  expect(svg).toContain('x="135.31 " y="405.38 ">申</text>');
  expect(svg).toContain('x="135.31 " y="421.83 ">请</text>');
});

test("renderPageToString can force packed transpose glyph columns for single-glyph line stacks", () => {
  const transposeLineA: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 0.33, top: 10, width: 18, height: 16.46 },
    baseline: 12.85,
    ascent: 13.3,
    descent: 4.9,
    glyphs: [
      { position: 0, char: "申", x: 6.28, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: false,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "tbRl",
      mode: "transpose",
      cellX: 100,
      cellY: 50,
      cellW: 30,
      cellH: 40,
      forceVerticalGlyphColumn: true,
      transposeAdvanceBoxWidthPx: 20,
      transposeTopOffsetPx: 5,
    },
  };
  const transposeLineB: LayoutLine = {
    ...transposeLineA,
    range: { begin: 1, end: 2 },
    rect: { left: 0.33, top: 26.46, width: 18, height: 16.46 },
    glyphs: [
      { position: 1, char: "请", x: 6.28, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: false,
    isParaLast: true,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 200,
    contentRect: { left: 0, top: 0, width: 240, height: 200 },
    lines: [transposeLineA, transposeLineB],
  });

  expect(svg).toContain('x="105.00 " y="75.00 ">申</text>');
  expect(svg).toContain('x="105.00 " y="89.00 ">请</text>');
});

test("renderPageToString flattens transpose-mode multi-glyph groups into a centered vertical glyph column", () => {
  const transposeLineA: LayoutLine = {
    range: { begin: 0, end: 3 },
    rect: { left: 0.33, top: 65.17, width: 49.8, height: 18.2 },
    baseline: 13.72,
    ascent: 13.3,
    descent: 4.9,
    glyphs: [
      { position: 0, char: "不", x: 3.9, width: 14, measureAscent: 11.18, measureDescent: 2.82, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "动", x: 17.9, width: 14, measureAscent: 11.18, measureDescent: 2.82, font: SONG_FONT, color: "#000000" },
      { position: 2, char: "产", x: 31.9, width: 14, measureAscent: 11.18, measureDescent: 2.82, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: false,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "tbRl",
      mode: "transpose",
      cellX: 95.2,
      cellY: 596.72,
      cellW: 106.8,
      cellH: 166.07,
    },
  };
  const transposeLineB: LayoutLine = {
    ...transposeLineA,
    range: { begin: 3, end: 5 },
    rect: { left: 0.33, top: 83.37, width: 49.8, height: 18.2 },
    glyphs: [
      { position: 3, char: "情", x: 10.9, width: 14, measureAscent: 11.18, measureDescent: 2.82, font: SONG_FONT, color: "#000000" },
      { position: 4, char: "况", x: 24.9, width: 14, measureAscent: 11.18, measureDescent: 2.82, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: false,
    isParaLast: true,
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 240,
    pageHeight: 960,
    contentRect: { left: 0, top: 0, width: 240, height: 960 },
    lines: [transposeLineA, transposeLineB],
  });

  expect(svg).toContain('x="139.50 " y="658.75 ">不</text>');
  expect(svg).toContain('x="139.50 " y="672.75 ">动</text>');
  expect(svg).toContain('x="139.50 " y="686.75 ">产</text>');
  expect(svg).toContain('x="139.50 " y="700.75 ">情</text>');
  expect(svg).toContain('x="139.50 " y="714.75 ">况</text>');
});

test("renderPageToString keeps btLr transpose marker columns anchored near the cell start", () => {
  const transposeMarkerLine: LayoutLine = {
    range: { begin: 0, end: 3 },
    rect: { left: 0.33, top: 4.07, width: 75.6, height: 16.61 },
    baseline: 12.92375,
    ascent: 13.3,
    descent: 4.9,
    glyphs: [
      { position: 0, char: "自", x: 23.8, width: 14, font: SONG_FONT, color: "#000000" },
      { position: 1, char: "至", x: 37.8, width: 14, font: SONG_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 1,
    beforeSpace: 3.73,
    afterSpace: 0,
    isTableLine: true,
    cellTransform: {
      type: "btLr",
      mode: "transpose",
      cellX: 577.7333333333333,
      cellY: 839.8575716145832,
      cellW: 156.13333333333333,
      cellH: 76.26666666666667,
    },
  };

  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 794,
    pageHeight: 1123,
    contentRect: { left: 0, top: 0, width: 794, height: 1123 },
    lines: [transposeMarkerLine],
  });

  expect(svg).toContain('x="583.05 " y="871.51 ">自</text>');
  expect(svg).toContain('x="583.05 " y="885.51 ">至</text>');
});

test("renderPageToString renders header and footer lines without clipping or opacity", () => {
  const decorativeLine: LayoutLine = {
    range: { begin: 0, end: 1 },
    rect: { left: 12, top: 24, width: 80, height: 20 },
    baseline: 16,
    ascent: 12,
    descent: 4,
    glyphs: [
      { position: 0, char: "H", x: 0, width: 10, font: CALIBRI_FONT, color: "#000000" },
    ],
    isParaFirst: true,
    isParaLast: true,
    alignment: 0,
    beforeSpace: 0,
    afterSpace: 0,
  };
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 20, top: 40, width: 160, height: 100 },
    lines: [],
    headerLines: [decorativeLine],
    footerLines: [{
      ...decorativeLine,
      rect: { left: 18, top: 142, width: 80, height: 20 },
      glyphs: [
        { position: 1, char: "F", x: 0, width: 10, font: CALIBRI_FONT, color: "#000000" },
      ],
    }],
  });

  // WPS does not clip header/footer text to a margin band, nor does it apply
  // a 0.6 opacity overlay. Header/footer lines are drawn at full opacity at
  // their absolute coordinates, just like body lines.
  expect(svg).not.toContain('page-header-clip');
  expect(svg).not.toContain('page-footer-clip');
  expect(svg).not.toContain('opacity="0.6"');
  // Header glyph ("H") and footer glyph ("F") still appear in the SVG.
  expect(svg).toContain('>H</text>');
  expect(svg).toContain('>F</text>');
});

test("renderPageToString skips fallback rectangles for text-effect preset shapes", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 12,
      width: 80,
      height: 60,
      fillColor: "#ffcc00",
      strokeColor: "#000000",
      strokeWidth: 1,
      zOrder: 1,
      behindText: false,
      presetGeometry: "textNoShape",
      textLines: [{
        range: { begin: 0, end: 2 },
        rect: { left: 18, top: 24, width: 54, height: 20 },
        baseline: 16,
        ascent: 12,
        descent: 4,
        glyphs: [
          { position: 0, char: "文", x: 0, width: 14, font: SONG_FONT, color: "#000000" },
        ],
        isParaFirst: true,
        isParaLast: true,
        alignment: 0,
        beforeSpace: 0,
        afterSpace: 0,
      }],
    }],
  });

  expect(svg).not.toContain('<rect x="10.00" y="12.00" width="80.00" height="60.00" fill="#ffcc00"');
  expect(svg).toContain(">文</text>");
});

test("renderPageToString renders WPS preset aliases and common shapes without falling back to a rectangle", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 320,
    pageHeight: 180,
    contentRect: { left: 0, top: 0, width: 320, height: 180 },
    lines: [],
    floatingShapes: [
      {
        x: 10,
        y: 12,
        width: 60,
        height: 40,
        fillColor: "#eeeeee",
        strokeColor: "#000000",
        strokeWidth: 1,
        zOrder: 1,
        behindText: false,
        presetGeometry: "rtTriangle",
      },
      {
        x: 90,
        y: 12,
        width: 60,
        height: 40,
        fillColor: "#eeeeee",
        strokeColor: "#000000",
        strokeWidth: 1,
        zOrder: 2,
        behindText: false,
        presetGeometry: "homePlate",
      },
      {
        x: 170,
        y: 12,
        width: 60,
        height: 40,
        fillColor: "#eeeeee",
        strokeColor: "#000000",
        strokeWidth: 1,
        zOrder: 3,
        behindText: false,
        presetGeometry: "can",
      },
      {
        x: 250,
        y: 12,
        width: 60,
        height: 40,
        fillColor: "#eeeeee",
        strokeColor: "#000000",
        strokeWidth: 1,
        zOrder: 4,
        behindText: false,
        presetGeometry: "bevel",
      },
    ],
  });

  expect(svg).toContain('<polygon points="10.00,52.00 70.00,52.00 10.00,12.00"');
  expect(svg).toContain('<polygon points="135.00,12.00 90.00,12.00 90.00,52.00 135.00,52.00 150.00,32.00"');
  expect(svg).toContain('<path d="M 170.00 17.00 Q 200.00 12.00 230.00 17.00');
  expect(svg).toContain('<polygon points="255.00,12.00 305.00,12.00 310.00,17.00');
});

test("renderPageToString renders paragraph shading and borders behind text", () => {
  const line = createLine();
  line.shadingColor = "#ffeeaa";
  line.borderTop = { style: 1, widthPx: 1, color: "#336699", spacePx: 0 };
  line.borderBottom = { style: 1, widthPx: 1, color: "#336699", spacePx: 0 };
  line.borderLeft = { style: 1, widthPx: 1, color: "#336699", spacePx: 0 };
  line.borderRight = { style: 1, widthPx: 1, color: "#336699", spacePx: 0 };

  const svg = renderPageToString({
    ...createPage(),
    lines: [line],
  });

  expect(svg).toContain('<rect x="-5.50" y="0.00" width="131.00" height="21.00" fill="#ffeeaa"/>');
  expect(svg).toContain('stroke="#336699"');
});

test("renderPageToString places top and bottom paragraph borders just outside the line box edges", () => {
  const line = createLine();
  line.rect.top = 20;
  line.beforeSpace = 8;
  line.afterSpace = 6;
  line.shadingColor = "#ffeeaa";
  line.borderTop = { style: 1, widthPx: 1, color: "#336699", spacePx: 0 };
  line.borderBottom = { style: 1, widthPx: 1, color: "#336699", spacePx: 0 };

  const svg = renderPageToString({
    ...createPage(),
    lines: [line],
  });

  expect(svg).toContain('<rect x="-5.50" y="20.00" width="131.00" height="21.00" fill="#ffeeaa"/>');
  expect(svg).toContain('<line x1="0.00" y1="19.50" x2="120.00" y2="19.50" stroke="#336699"');
  expect(svg).toContain('<line x1="0.00" y1="40.50" x2="120.00" y2="40.50" stroke="#336699"');
});

test("renderPageToString uses WPS absolute linear gradient vectors for shape fills", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 200, height: 160 },
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 20,
      width: 40,
      height: 20,
      gradientFill: {
        stops: [
          { position: 0, color: "#ff0000" },
          { position: 1, color: "#0000ff" },
        ],
        angleDeg: 0,
      },
      strokeColor: "#000000",
      strokeWidth: 1,
      zOrder: 1,
      behindText: false,
    }],
  });

  expect(svg).toContain(
    '<linearGradient id="grad-10-20" gradientUnits="userSpaceOnUse" x1="10.00" y1="20.00" x2="50.00" y2="20.00">',
  );
});

test("renderPageToString renders WPS dash patterns and arrow marker sizing for line connectors", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 200,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 200, height: 120 },
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 40,
      width: 60,
      height: 0,
      strokeColor: "#123456",
      strokeWidth: 2,
      strokeDashType: "lgDashDotDot",
      presetGeometry: "line",
      headEndType: "triangle",
      headEndWidth: "sm",
      headEndLength: "lg",
      tailEndType: "arrow",
      tailEndWidth: "lg",
      tailEndLength: "sm",
      zOrder: 1,
      behindText: false,
    }],
  });

  expect(svg).toContain('stroke-dasharray="8,3,1,3,1,3"');
  expect(svg).toContain('markerWidth="10.00" markerHeight="4.00"');
  expect(svg).toContain('markerWidth="4.00" markerHeight="10.00"');
});

test("renderPageToString uses connector preset routing for bent and curved connectors", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 220, height: 160 },
    lines: [],
    floatingShapes: [
      {
        x: 10,
        y: 20,
        width: 80,
        height: 60,
        strokeColor: "#123456",
        strokeWidth: 2,
        presetGeometry: "bentConnector3",
        zOrder: 1,
        behindText: false,
      },
      {
        x: 100,
        y: 20,
        width: 80,
        height: 60,
        strokeColor: "#654321",
        strokeWidth: 2,
        presetGeometry: "curvedConnector3",
        zOrder: 2,
        behindText: false,
      },
    ],
  });

  expect(svg).toContain('<polyline points="10.00,20.00 50.00,20.00 50.00,80.00 90.00,80.00" fill="none" stroke="#123456" stroke-width="2.00"/>');
  expect(svg).toContain('<path d="M 100.00 20.00 C 120.00 20.00, 140.00 35.00, 140.00 50.00 C 140.00 65.00, 160.00 80.00, 180.00 80.00" fill="none" stroke="#654321" stroke-width="2.00"/>');
});

test("renderPageToString applies VML washout adjustments to floating images", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 220,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 220, height: 160 },
    lines: [],
    floatingImages: [{
      x: 10,
      y: 12,
      width: 80,
      height: 60,
      imageDataUrl: "data:image/png;base64,AAAA",
      zOrder: 0,
      behindText: true,
      imageGain: 0.3,
      imageBlacklevel: 0.35,
    }],
  });

  expect(svg).toContain("feComponentTransfer");
  expect(svg).toContain('slope="0.30000" intercept="0.35000"');
  expect(svg).toContain('filter="url(#iadj-0-10-12)"');
});

test("renderPageToString applies flip before rotation for floating images", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 160, height: 120 },
    lines: [],
    floatingImages: [{
      x: 10,
      y: 10,
      width: 40,
      height: 20,
      imageDataUrl: "data:image/png;base64,AAAA",
      zOrder: 0,
      behindText: true,
      rotationDeg: 90,
      flipH: true,
    }],
  });

  expect(svg).toContain('transform="matrix(0 -1 -1 0 50 50)"');
});

test("renderPageToString applies flip before rotation for floating shapes", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 180,
    pageHeight: 160,
    contentRect: { left: 0, top: 0, width: 180, height: 160 },
    lines: [],
    floatingShapes: [{
      x: 5,
      y: 10,
      width: 20,
      height: 40,
      fillColor: "#abcdef",
      zOrder: 0,
      behindText: false,
      rotationDeg: 90,
      flipV: true,
    }],
  });

  expect(svg).toContain('transform="matrix(0 1 1 0 -15 15)"');
});

test("renderPageToString closes clip containers for blank clipped lines", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 120, height: 80 },
    lines: [{
      range: { begin: 0, end: 0 },
      rect: { left: 10, top: 12, width: 40, height: 10 },
      baseline: 8,
      ascent: 8,
      descent: 2,
      glyphs: [],
      clipHeight: 6,
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg.match(/<svg /g)?.length).toBe(svg.match(/<\/svg>/g)?.length);
  expect(svg.match(/<g(?: |>| transform=)/g)?.length).toBe(svg.match(/<\/g>/g)?.length);
});

test("renderPageToString paints placeholders for inline objects without preview images", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 160, height: 120 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 10, top: 20, width: 80, height: 40 },
      baseline: 36,
      ascent: 36,
      descent: 4,
      glyphs: [{
        position: 0,
        char: "\x01",
        x: 0,
        width: 60,
        font: CALIBRI_FONT,
        color: "#000000",
        isInlineObject: true,
        objectWidth: 60,
        objectHeight: 32,
        inlineObjectLabel: "Chart 1",
      }],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('stroke-dasharray="4 2"');
  expect(svg).toContain(">Chart 1</text>");
});

test("renderPageToString positions inline objects using measured ascent when present", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 120,
    contentRect: { left: 0, top: 0, width: 160, height: 120 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 10, top: 20, width: 80, height: 40 },
      baseline: 36,
      ascent: 36,
      descent: 4,
      glyphs: [{
        position: 0,
        char: "\x01",
        x: 0,
        width: 60,
        font: CALIBRI_FONT,
        color: "#000000",
        isInlineObject: true,
        objectWidth: 60,
        objectHeight: 32,
        measureAscent: 24,
        imageDataUrl: "data:image/png;base64,INLINE",
      }],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('<image x="10" y="32" width="60" height="32" href="data:image/png;base64,INLINE" preserveAspectRatio="none"/>');
});

test("renderPageToString paints legacy checkbox form fields with the WPS box symbols", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 120, height: 80 },
    lines: [{
      range: { begin: 0, end: 4 },
      rect: { left: 10, top: 12, width: 40, height: 20 },
      baseline: 18,
      ascent: 12,
      descent: 4,
      glyphs: [
        {
          position: 0,
          char: "\x01",
          x: 0,
          width: 18,
          font: CALIBRI_FONT,
          color: "#445566",
          isFormCheckbox: true,
          formCheckboxChecked: true,
          formCheckboxHeight: 14,
        },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('stroke="#445566"');
  expect(svg).toContain("<rect");
  expect(svg.match(/<line /g)?.length).toBeGreaterThanOrEqual(2);
  expect(svg).not.toContain(">Object</text>");
});

test("renderPageToString paints behind-text images before text and in-front images after text", () => {
  const svg = renderPageToString({
    ...createPage(),
    floatingImages: [
      {
        x: 0,
        y: 0,
        width: 20,
        height: 20,
        imageDataUrl: "data:image/png;base64,BEHIND",
        zOrder: 0,
        behindText: true,
      },
      {
        x: 30,
        y: 0,
        width: 20,
        height: 20,
        imageDataUrl: "data:image/png;base64,FRONT",
        zOrder: 1,
        behindText: false,
      },
    ],
  });

  const behindIndex = svg.indexOf('href="data:image/png;base64,BEHIND"');
  const textIndex = svg.indexOf(">本表</text>");
  const frontIndex = svg.indexOf('href="data:image/png;base64,FRONT"');

  expect(behindIndex).toBeGreaterThanOrEqual(0);
  expect(textIndex).toBeGreaterThanOrEqual(0);
  expect(frontIndex).toBeGreaterThanOrEqual(0);
  expect(behindIndex).toBeLessThan(textIndex);
  expect(frontIndex).toBeGreaterThan(textIndex);
});

test("renderPageToString interleaves floating images and shapes by z-order inside the front layer", () => {
  const svg = renderPageToString({
    ...createPage(),
    floatingImages: [
      {
        x: 30,
        y: 0,
        width: 20,
        height: 20,
        imageDataUrl: "data:image/png;base64,FRONT2",
        zOrder: 2,
        behindText: false,
      },
    ],
    floatingShapes: [
      {
        x: 0,
        y: 0,
        width: 20,
        height: 20,
        fillColor: "#00ff00",
        zOrder: 1,
        behindText: false,
      },
    ],
  });

  const textIndex = svg.indexOf(">本表</text>");
  const shapeIndex = svg.indexOf('fill="#00ff00"');
  const imageIndex = svg.indexOf('href="data:image/png;base64,FRONT2"');

  expect(textIndex).toBeGreaterThanOrEqual(0);
  expect(shapeIndex).toBeGreaterThan(textIndex);
  expect(imageIndex).toBeGreaterThan(shapeIndex);
});

test("renderPageToString preserves symbol font family names in SVG output", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 120,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 120, height: 80 },
    lines: [{
      range: { begin: 0, end: 1 },
      rect: { left: 0, top: 0, width: 40, height: 20 },
      baseline: 14,
      ascent: 12,
      descent: 4,
      glyphs: [
        {
          position: 0,
          char: "\uF0A3",
          x: 10,
          width: 14,
          font: { family: "Wingdings", sizePx: 14, bold: false, italic: false },
          color: "#000000",
        },
      ],
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('font-family="Wingdings"');
  expect(svg).not.toContain("Kingsoft Confetti");
});

test("renderPageToString emits WPS square bullet uses for Wingdings list markers", () => {
  const svg = renderPageToString({
    pageIndex: 0,
    sectionIndex: 0,
    pageWidth: 160,
    pageHeight: 80,
    contentRect: { left: 0, top: 0, width: 160, height: 80 },
    lines: [{
      range: { begin: 0, end: 2 },
      rect: { left: 27.93, top: 0, width: 64, height: 42.67 },
      baseline: 34.13,
      ascent: 21.33,
      descent: 5.33,
      glyphs: [
        {
          position: 0,
          char: "正",
          x: 0,
          width: 21.33,
          font: { family: "方正小标宋简体", sizePx: 21.33, bold: false, italic: false },
          color: "#000000",
        },
        {
          position: 1,
          char: "文",
          x: 21.33,
          width: 21.33,
          font: { family: "方正小标宋简体", sizePx: 21.33, bold: false, italic: false },
          color: "#000000",
        },
      ],
      autoNum: {
        text: "\uF06E\t",
        xPositions: [0, 10.54],
        fontFamily: "Wingdings",
        fontSizePx: 21.33,
        fontWeight: "normal",
        fontStyle: "normal",
        color: "#000000",
        isBullet: true,
      },
      isParaFirst: true,
      isParaLast: true,
      alignment: 0,
      beforeSpace: 0,
      afterSpace: 0,
    }],
  });

  expect(svg).toContain('id="squareBullet"');
  expect(svg).toContain('xlink:href="#squareBullet"');
  expect(svg).toContain('width="10.54"');
  expect(svg).toContain('height="10.54"');
  expect(svg).toContain('x="27.93 49.26 "');
});

test("renderPageToString emits combined filters and mirrored reflections for floating images", () => {
  const svg = renderPageToString({
    ...createPage(),
    lines: [],
    floatingImages: [{
      x: 12,
      y: 18,
      width: 48,
      height: 24,
      imageDataUrl: "data:image/png;base64,IMAGEFX",
      zOrder: 1,
      behindText: false,
      shadowDx: 2,
      shadowDy: 3,
      shadowBlurPx: 4,
      shadowColor: "#112233",
      shadowAlpha: 0.45,
      glowColor: "#aa5500",
      glowAlpha: 0.35,
      glowBlurPx: 5,
      softEdgeBlurPx: 2.5,
      reflection: {
        distancePx: 6,
        blurPx: 3,
        startAlpha: 0.4,
        endAlpha: 0.1,
        endPos: 0.7,
        scaleY: 0.8,
      },
    }],
  });

  expect(svg).toContain('<filter id="ieff-0-12-18"');
  expect(svg).toContain('flood-color="#112233" flood-opacity="0.45"');
  expect(svg).toContain('flood-color="#aa5500" flood-opacity="0.35"');
  expect(svg).toContain('result="softGraphic"');
  expect(svg).toContain('<mask id="irefl-0-12-18-mask" maskUnits="userSpaceOnUse">');
  expect(svg).toContain('transform="matrix(1 0 0 -0.8');
  expect(svg.match(/data:image\/png;base64,IMAGEFX/g)?.length ?? 0).toBe(2);
});

test("renderPageToString duplicates shape defs for reflection clones without colliding ids", () => {
  const svg = renderPageToString({
    ...createPage(),
    lines: [],
    floatingShapes: [{
      x: 10,
      y: 12,
      width: 40,
      height: 24,
      strokeColor: "#222222",
      strokeWidth: 1,
      zOrder: 1,
      behindText: false,
      gradientFill: {
        angleDeg: 0,
        stops: [
          { position: 0, color: "#ff0000" },
          { position: 1, color: "#0000ff" },
        ],
      },
      glowColor: "#00aaff",
      glowAlpha: 0.25,
      glowBlurPx: 4,
      softEdgeBlurPx: 1.5,
      reflection: {
        distancePx: 5,
        blurPx: 2,
        startAlpha: 0.45,
        endAlpha: 0,
        endPos: 0.6,
        scaleY: 0.75,
      },
    }],
  });

  expect(svg).toContain('<filter id="seff-0-10-12"');
  expect(svg).toContain('<linearGradient id="grad-10-12"');
  expect(svg).toContain('<linearGradient id="grad-10-12-refl"');
  expect(svg).toContain('<mask id="srefl-0-10-12-mask" maskUnits="userSpaceOnUse">');
  expect(svg).toContain('transform="matrix(1 0 0 -0.75');
});
