import { expect, test } from "bun:test";
import type { GeometryGlyphGroup, GeometryLine, GeometryPage } from "../../src/viewer/debug/export-geometry-snapshot";
import {
  captureRenderedTextEntriesFromSvgMarkup,
  estimateRenderedEntryRight,
  mergeVisibleRenderedTextEntriesIntoPage,
  transformRenderedEntryToSvgUserSpace,
} from "./rendered-svg-text-lines";

function makeTocLeaderLine(): GeometryLine {
  const glyphGroups: GeometryGlyphGroup[] = [
    { x: 0, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "一" },
    { x: 21.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "、" },
    { x: 42.67, dispOffsetX: 0, widthSum: 149.33, charCount: 7, text: "行政检查审批表" },
  ];
  for (let index = 0; index < 16; index += 1) {
    glyphGroups.push({
      x: 192 + 21.33 * index,
      dispOffsetX: 0,
      widthSum: 21.33,
      charCount: 1,
      text: "…",
    });
  }
  glyphGroups.push(
    { x: 533.33, dispOffsetX: 0, widthSum: 11.86, charCount: 1, text: "1" },
    { x: 545.2, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
  );

  return {
    lineId: "line:4:main:1346:27:TextLine:root",
    pageIndex: 4,
    range: { pos: 1346, len: 27 },
    rect: { left: 98.27, top: 280.93, right: 643.47, bottom: 320.93 },
    baseline: 312.93,
    ascent: 21.5,
    glyphGroups,
    layoutType: "TextLine",
    source: "main",
  };
}

test("mergeVisibleRenderedTextEntriesIntoPage remaps WPS TOC leader ellipses to rendered SVG advances", () => {
  const page: GeometryPage = {
    pageIndex: 4,
    pageNum: 5,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [makeTocLeaderLine()],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [
    {
      pageIndex: 4,
      text: "一、行政检查审批表…………………………………………1",
      baseline: 312.93,
      charXs: [
        98.27, 119.6, 140.93, 162.27, 183.6, 204.93, 226.27, 247.6, 268.93,
        290.27, 300.93, 311.6, 322.27, 332.93, 343.6, 354.27, 364.93, 375.6,
        386.27, 396.93, 407.6, 418.27, 428.93, 439.6, 450.27, 460.93,
      ],
      right: 472.79,
    },
  ]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[3]).toMatchObject({ x: 192, widthSum: 10.66, text: "…" });
  expect(glyphGroups[4]).toMatchObject({ x: 202.66, widthSum: 10.67, text: "…" });
  expect(glyphGroups[18]).toMatchObject({ x: 352, widthSum: 10.66, text: "…" });
  expect(glyphGroups[19]).toMatchObject({ x: 362.66, widthSum: 11.86, text: "1" });
  expect(glyphGroups[20]).toMatchObject({ x: 374.52, widthSum: 0, text: "\r" });
});

test("transformRenderedEntryToSvgUserSpace applies group translation to char positions and baseline", () => {
  expect(transformRenderedEntryToSvgUserSpace(
    [0, 21.33, 42.67],
    32,
    { a: 1, b: 0, c: 0, d: 1, e: 162.67, f: 417.6 },
  )).toEqual({
    charXs: [162.67, 184, 205.34],
    baseline: 449.6,
  });
});

test("estimateRenderedEntryRight follows the trailing char advance instead of glyph outline bounds", () => {
  expect(estimateRenderedEntryRight([98.27, 119.6, 140.93, 162, 183.27])).toBe(204.54);
  expect(estimateRenderedEntryRight([160, 170, 175.56, 195.56])).toBe(215.56);
  expect(estimateRenderedEntryRight([120])).toBeUndefined();
});

test("captureRenderedTextEntriesFromSvgMarkup resolves translated text nodes from WPS page SVGs", () => {
  const entries = captureRenderedTextEntriesFromSvgMarkup(`
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(98, 121)">
        <g transform="translate(0, 160)">
          <text x="42.67 64.00 85.27 " y="72.00 72.00 72.00 ">七、行</text>
        </g>
      </g>
    </svg>
  `, 3);

  expect(entries).toEqual([
    {
      pageIndex: 3,
      text: "七、行",
      baseline: 353,
      charXs: [140.67, 162, 183.27],
      right: 204.54,
    },
  ]);
});

test("captureRenderedTextEntriesFromSvgMarkup splits multi-baseline WPS text nodes into separate line entries", () => {
  const entries = captureRenderedTextEntriesFromSvgMarkup(`
    <svg class="text-page" width="794" height="1123" viewBox="0 0 794 1123" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(98, 129)">
        <text
          x="0 21.33 42.67 0 21.33 42.67"
          y="28.47 28.47 28.47 70.07 70.07 70.07"
        >甲乙丙丁戊己</text>
      </g>
    </svg>
  `, 0);

  expect(entries).toEqual([
    {
      pageIndex: 0,
      text: "甲乙丙",
      baseline: 157.47,
      charXs: [98, 119.33, 140.67],
      right: 162.01,
    },
    {
      pageIndex: 0,
      text: "丁戊己",
      baseline: 199.07,
      charXs: [98, 119.33, 140.67],
      right: 162.01,
    },
  ]);
});

test("mergeVisibleRenderedTextEntriesIntoPage keeps the final visible group width when trailing control char spacing underestimates it", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:36:8:TextLine:root",
      pageIndex: 0,
      range: { pos: 36, len: 8 },
      rect: { left: 0, top: 0, right: 500, bottom: 40 },
      baseline: 32,
      ascent: 21.33,
      glyphGroups: [
        { x: 223.53, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "司" },
        { x: 244.87, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
        { x: 255.53, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
        { x: 266.2, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "法" },
        { x: 287.53, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
        { x: 298.2, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
        { x: 308.87, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "部" },
        { x: 330.2, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "司  法  部",
    baseline: 32,
    charXs: [223.53, 244.87, 255.53, 266.2, 287.53, 298.2, 308.87],
    right: 319.54,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[6]).toMatchObject({ x: 308.87, widthSum: 21.33, text: "部" });
  expect(glyphGroups[7]).toMatchObject({ x: 330.2, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage adopts the rendered SVG baseline for matched lines", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:182:14:TextLine:root",
      pageIndex: 0,
      range: { pos: 182, len: 14 },
      rect: { left: 140.93, top: 589.33, right: 418.26, bottom: 630.93 },
      baseline: 617.8,
      ascent: 21.5,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "（", fontFamily: "Arial Unicode MS" },
        { x: 21.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "一", fontFamily: "Arial Unicode MS" },
        { x: 42.67, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "）", fontFamily: "Arial Unicode MS" },
        { x: 64, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "指导思想", fontFamily: "Arial Unicode MS" },
        { x: 149.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "（", fontFamily: "Arial Unicode MS" },
        { x: 170.67, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "二级标题", fontFamily: "Arial Unicode MS" },
        { x: 256, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "）", fontFamily: "Arial Unicode MS" },
        { x: 277.33, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "（一）指导思想（二级标题）",
    baseline: 618.27,
    charXs: [140.67, 162, 183.33, 204.67, 226, 247.33, 268.67, 290, 311.33, 332.67, 354, 375.33, 396.67],
    right: 418,
  }]);

  expect(page.lines[0]?.baseline).toBe(618.27);
});

test("mergeVisibleRenderedTextEntriesIntoPage keeps narrow terminal groups on their exported band when trailing control spacing overestimates them", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:5716:12:TextLine:root",
      pageIndex: 0,
      range: { pos: 5716, len: 12 },
      rect: { left: 120, top: 416, right: 673.73, bottom: 456 },
      baseline: 448,
      ascent: 21.33,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 64, charCount: 3, text: "误后请" },
        { x: 64, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "签名" },
        { x: 106.67, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "或者" },
        { x: 149.33, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "盖章" },
        { x: 192, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "。" },
        { x: 213.33, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " " },
        { x: 224, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "误后请签名或者盖章。 ",
    baseline: 448,
    charXs: [120, 141.33, 162.67, 184, 205.33, 226.67, 248, 269.33, 290.67, 312, 333.33, 354.67],
    right: 365.34,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[5]).toMatchObject({ x: 213.33, widthSum: 10.67, text: " " });
  expect(glyphGroups[6]).toMatchObject({ x: 224, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves exported winter heading fragments that already carry an omitted prefix band", () => {
  const page: GeometryPage = {
    pageIndex: 16,
    pageNum: 17,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:16:main:5618:7:TextLine:root",
      pageIndex: 16,
      range: { pos: 5618, len: 7 },
      rect: { left: 162.67, top: 256, right: 631.07, bottom: 296 },
      baseline: 288,
      ascent: 21.33,
      glyphGroups: [
        { x: 85.33, dispOffsetX: 0, widthSum: 42.67, charCount: 2, text: "陈述", fontFamily: "冬青黑体简体中文" },
        { x: 128, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "申辩情况", fontFamily: "冬青黑体简体中文" },
        { x: 213.33, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 16,
    text: "陈述申辩情况",
    baseline: 288,
    charXs: [205.33, 226.67, 248, 269.33, 290.67, 312],
    right: 333.34,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 85.33, widthSum: 42.67, text: "陈述" });
  expect(glyphGroups[1]).toMatchObject({ x: 128, widthSum: 85.33, text: "申辩情况" });
  expect(glyphGroups[2]).toMatchObject({ x: 213.33, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves exported centered cover headings when rendered SVG narrows the title band", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:7:17:TextLine:root",
      pageIndex: 0,
      range: { pos: 7, len: 17 },
      rect: { left: 120, top: 253.33, right: 673.73, bottom: 293.33 },
      baseline: 285.33,
      ascent: 35.01,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 416, charCount: 12, text: "行政检查文书基本格式文本", fontFamily: "方正小标宋_GBK" },
        { x: 416, dispOffsetX: -0.93, widthSum: 34.67, charCount: 1, text: "（", fontFamily: "方正小标宋_GBK" },
        { x: 450.67, dispOffsetX: 0, widthSum: 69.33, charCount: 2, text: "试行", fontFamily: "方正小标宋_GBK" },
        { x: 520, dispOffsetX: 0, widthSum: 33.73, charCount: 1, text: "）", fontFamily: "方正小标宋_GBK" },
        { x: 553.73, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "行政检查文书基本格式文本（试行）",
    baseline: 285.33,
    charXs: [
      120, 154.59, 189.18, 223.77, 258.36, 292.95, 327.54,
      362.13, 396.72, 431.31, 465.9, 500.49, 535.08, 569.75,
      604.42, 639.09,
    ],
    right: 673.4,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 0, widthSum: 416, text: "行政检查文书基本格式文本" });
  expect(glyphGroups[1]).toMatchObject({ x: 416, widthSum: 34.67, text: "（" });
  expect(glyphGroups[4]).toMatchObject({ x: 553.73, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves exported Kaiti inline-paren lead groups when rendered SVG widens them", () => {
  const page: GeometryPage = {
    pageIndex: 17,
    pageNum: 18,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:17:main:5844:27:TextLine:root",
      pageIndex: 17,
      range: { pos: 5844, len: 27 },
      rect: { left: 160, top: 136, right: 673.73, bottom: 176 },
      baseline: 168,
      ascent: 21.33,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 10, charCount: 1, text: "1", fontFamily: "汉仪楷体KW" },
        { x: 10, dispOffsetX: 0, widthSum: 5.56, charCount: 1, text: ".", fontFamily: "汉仪楷体KW" },
        { x: 15.56, dispOffsetX: 0, widthSum: 39.39, charCount: 2, text: "检查", fontFamily: "汉仪楷体KW" },
        { x: 54.95, dispOffsetX: 0, widthSum: 20, charCount: 1, text: "（", fontFamily: "汉仪楷体KW" },
        { x: 74.95, dispOffsetX: 0, widthSum: 40, charCount: 2, text: "勘验", fontFamily: "汉仪楷体KW" },
        { x: 114.95, dispOffsetX: 0, widthSum: 19.39, charCount: 1, text: "）", fontFamily: "汉仪楷体KW" },
        { x: 134.34, dispOffsetX: 0, widthSum: 180, charCount: 9, text: "过程同步音像记录的", fontFamily: "汉仪楷体KW" },
        { x: 314.34, dispOffsetX: 0, widthSum: 19.39, charCount: 1, text: "，", fontFamily: "汉仪楷体KW" },
        { x: 333.73, dispOffsetX: 0, widthSum: 120, charCount: 6, text: "相关音像资料", fontFamily: "汉仪楷体KW" },
        { x: 453.73, dispOffsetX: 0, widthSum: 40, charCount: 2, text: "应当", fontFamily: "汉仪楷体KW" },
        { x: 493.73, dispOffsetX: 0, widthSum: 20, charCount: 1, text: "一", fontFamily: "汉仪楷体KW" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 17,
    text: "1.检查（勘验）过程同步音像记录的，相关音像资料应当一",
    baseline: 168,
    charXs: [
      160, 170, 175.56, 195.56, 215.56, 235.56, 255.56, 275.56, 295.56, 315.56,
      335.56, 355.56, 375.56, 395.56, 415.56, 435.56, 455.56, 475.56, 495.56,
      515.56, 535.56, 555.56, 575.56, 595.56, 615.56, 635.56, 655.56,
    ],
    right: 675.56,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[2]).toMatchObject({ x: 15.56, widthSum: 39.39, text: "检查" });
  expect(glyphGroups[3]).toMatchObject({ x: 54.95, widthSum: 20, text: "（" });
  expect(glyphGroups[10]).toMatchObject({ x: 493.73, widthSum: 20, text: "一" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves exported Fangsong lead-band lines when browser text starts at the line rect", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:23:28:TextLine:root",
      pageIndex: 0,
      range: { pos: 23, len: 28 },
      rect: { left: 98.27, top: 356.93, right: 699.2, bottom: 396.93 },
      baseline: 388.93,
      ascent: 21.33,
      glyphGroups: [
        { x: 42.67, dispOffsetX: 0, widthSum: 277.33, charCount: 13, text: "为全面贯彻落实国家和浙江省", fontFamily: "汉仪仿宋KW" },
        { x: 320, dispOffsetX: -1.66, widthSum: 7.13, charCount: 1, text: "“", fontFamily: "汉仪仿宋KW" },
        { x: 327.13, dispOffsetX: 0, widthSum: 64, charCount: 3, text: "十四五", fontFamily: "汉仪仿宋KW" },
        { x: 391.13, dispOffsetX: 0, widthSum: 7.13, charCount: 1, text: "”", fontFamily: "汉仪仿宋KW" },
        { x: 398.27, dispOffsetX: 0, widthSum: 192, charCount: 9, text: "发展规划的战略部署", fontFamily: "汉仪仿宋KW" },
        { x: 590.27, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: "，", fontFamily: "汉仪仿宋KW" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "为全面贯彻落实国家和浙江省“十四五”发展规划的战略部署，",
    baseline: 388.93,
    charXs: [
      98.27, 119.47, 140.67, 161.87, 183.07, 204.27, 225.47, 246.67, 267.87, 289.07,
      310.27, 331.47, 352.67, 373.95, 395.15, 416.35, 437.55, 458.75, 479.95, 501.15,
      522.35, 543.55, 564.75, 585.95, 607.15, 628.35, 649.55, 670.75,
    ],
    right: 681.42,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 42.67, widthSum: 277.33, text: "为全面贯彻落实国家和浙江省" });
  expect(glyphGroups[5]).toMatchObject({ x: 590.27, widthSum: 10.67, text: "，" });
});

test("mergeVisibleRenderedTextEntriesIntoPage remaps simple three-group Fangsong lead-band lines while preserving their lead band offset", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:135:26:TextLine:root",
      pageIndex: 0,
      range: { pos: 135, len: 26 },
      rect: { left: 98.27, top: 525.33, right: 699.2, bottom: 565.33 },
      baseline: 557.33,
      ascent: 21.33,
      glyphGroups: [
        { x: 42.67, dispOffsetX: 0, widthSum: 426.67, charCount: 20, text: "以建设特色鲜明的一流应用型本科高校为统领", fontFamily: "汉仪仿宋KW" },
        { x: 469.34, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "，", fontFamily: "汉仪仿宋KW" },
        { x: 490.67, dispOffsetX: 0, widthSum: 106.67, charCount: 5, text: "深入实施学", fontFamily: "汉仪仿宋KW" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "以建设特色鲜明的一流应用型本科高校为统领，深入实施学",
    baseline: 557.33,
    charXs: [
      140.93, 162.41, 183.89, 205.37, 226.84, 248.32, 269.8, 291.27, 312.75, 334.23,
      355.71, 377.18, 398.66, 420.14, 441.62, 463.09, 484.57, 506.05, 527.53, 549.01,
      570.48, 591.96, 613.44, 634.91, 656.39, 677.87,
    ],
    right: 699.2,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 42.66, widthSum: 429.55, text: "以建设特色鲜明的一流应用型本科高校为统领" });
  expect(glyphGroups[1]).toMatchObject({ x: 472.21, widthSum: 21.48, text: "，" });
  expect(glyphGroups[2]).toMatchObject({ x: 493.69, widthSum: 107.24, text: "深入实施学" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves short lead-band heading lines when browser text starts at the line rect", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:312:9:TextLine:root",
      pageIndex: 0,
      range: { pos: 312, len: 9 },
      rect: { left: 120, top: 832, right: 322.67, bottom: 872 },
      baseline: 864,
      ascent: 21.33,
      glyphGroups: [
        { x: 42.67, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "（", fontFamily: "Arial Unicode MS" },
        { x: 64, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "二", fontFamily: "Arial Unicode MS" },
        { x: 85.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "）", fontFamily: "Arial Unicode MS" },
        { x: 106.67, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "基本原则", fontFamily: "Arial Unicode MS" },
        { x: 192, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " ", fontFamily: "Arial Unicode MS" },
        { x: 202.67, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "（二）基本原则 ",
    baseline: 864,
    charXs: [120, 141.34, 162.67, 184, 205.34, 226.67, 248, 269.34],
    right: 279.34,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 42.67, widthSum: 21.33, text: "（" });
  expect(glyphGroups[4]).toMatchObject({ x: 192, widthSum: 10.67, text: " " });
});

test("mergeVisibleRenderedTextEntriesIntoPage falls back to trimmed visible text for trailing-space WPS lines", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:312:9:TextLine:root",
      pageIndex: 0,
      range: { pos: 312, len: 9 },
      rect: { left: 140.94, top: 838.93, right: 300.94, bottom: 880.53 },
      baseline: 867.4,
      ascent: 21.5,
      glyphGroups: [
        { x: 42.67, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "（", fontFamily: "Arial Unicode MS" },
        { x: 64, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "二", fontFamily: "Arial Unicode MS" },
        { x: 85.33, dispOffsetX: 0, widthSum: 21.33, charCount: 1, text: "）", fontFamily: "Arial Unicode MS" },
        { x: 106.67, dispOffsetX: 0, widthSum: 85.33, charCount: 4, text: "基本原则", fontFamily: "Arial Unicode MS" },
        { x: 192, dispOffsetX: 0, widthSum: 10.67, charCount: 1, text: " ", fontFamily: "Arial Unicode MS" },
        { x: 202.67, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "（二）基本原则",
    baseline: 867.87,
    charXs: [140.67, 162, 183.33, 204.67, 226, 247.33, 268.67],
    right: 290,
  }]);

  expect(page.lines[0]?.baseline).toBe(867.87);
});

test("mergeVisibleRenderedTextEntriesIntoPage keeps medium narrow terminal spaces on their exported band", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:0:6:TextLine:root",
      pageIndex: 0,
      range: { pos: 0, len: 6 },
      rect: { left: 120, top: 160, right: 493.8, bottom: 200 },
      baseline: 192,
      ascent: 29.33,
      glyphGroups: [
        { x: 241.8, dispOffsetX: 0, widthSum: 29.33, charCount: 1, text: "（", fontFamily: "方正小标宋简体" },
        { x: 271.13, dispOffsetX: 0, widthSum: 58.67, charCount: 2, text: "模板", fontFamily: "方正小标宋简体" },
        { x: 329.8, dispOffsetX: 0, widthSum: 29.33, charCount: 1, text: "）", fontFamily: "方正小标宋简体" },
        { x: 359.13, dispOffsetX: 0, widthSum: 14.67, charCount: 1, text: " ", fontFamily: "方正小标宋简体" },
        { x: 373.8, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "（模板） ",
    baseline: 192,
    charXs: [361.8, 391.13, 420.46, 449.79, 479.12],
    right: 493.79,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[3]).toMatchObject({ x: 359.12, widthSum: 14.67, text: " " });
  expect(glyphGroups[4]).toMatchObject({ x: 373.79, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage remaps table-line glyphs from the matched cell origin when browser text starts inside the cell band", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:278:9:TableLine:root",
      pageIndex: 1,
      range: { pos: 278, len: 9 },
      rect: { left: 611.4, top: 327.67, right: 689.13, bottom: 346.33 },
      baseline: 342.83,
      glyphGroups: [
        { x: 38.93, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "是", fontFamily: "汉仪仿宋KW" },
        { x: 52.53, dispOffsetX: 0, widthSum: 3.54, charCount: 1, text: "/", fontFamily: "汉仪仿宋KW" },
        { x: 56.07, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "否", fontFamily: "汉仪仿宋KW" },
        { x: 69.67, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "（", fontFamily: "汉仪仿宋KW" },
        { x: 83.27, dispOffsetX: 0, widthSum: 6.6, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 89.87, dispOffsetX: 0, widthSum: 6.6, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 96.47, dispOffsetX: 0, widthSum: 6.6, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 103.07, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "）", fontFamily: "汉仪仿宋KW" },
        { x: 116.67, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    tableHosts: [{
      tableHostId: "tableHost:1:main:root:range:278:9",
      pageIndex: 1,
      rowIndex: 0,
      source: "main",
      hostPath: "root",
      rect: { left: 565.27, top: 310.63, right: 735.27, bottom: 363.37 },
      cells: [{
        tableCellId: "tableCell:1:0",
        pageIndex: 1,
        cellIndex: 0,
        range: { pos: 278, len: 9 },
        rect: { left: 565.27, top: 310.63, right: 735.27, bottom: 363.37 },
        clipRect: { left: 565.27, top: 310.63, right: 735.27, bottom: 363.37 },
      }],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 1,
    text: "是/否（   ）",
    baseline: 342.83,
    charXs: [611.39, 624.99, 628.53, 642.13, 655.73, 662.33, 668.93, 675.53],
    right: 682.13,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 46.12, widthSum: 13.6, text: "是" });
  expect(glyphGroups[3]).toMatchObject({ x: 76.86, widthSum: 13.6, text: "（" });
  expect(glyphGroups[8]).toMatchObject({ x: 123.86, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves exported Song table glyph geometry", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:603:4:TableLine:root",
      pageIndex: 0,
      range: { pos: 603, len: 4 },
      rect: { left: 321.2, top: 679.93, right: 357.2, bottom: 700.73 },
      baseline: 695.32,
      ascent: 12,
      glyphGroups: [
        { x: 24, dispOffsetX: 0, widthSum: 24, charCount: 2, text: "姓名", fontFamily: "华文宋体" },
        { x: 48, dispOffsetX: 0, widthSum: 12, charCount: 1, text: "：", fontFamily: "华文宋体" },
        { x: 60, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "姓名：",
    baseline: 694.65,
    charXs: [352.4, 364.4, 376.4],
    right: 388.4,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(page.lines[0]?.baseline).toBe(695.32);
  expect(glyphGroups[0]).toMatchObject({ x: 24, widthSum: 24, text: "姓名" });
  expect(glyphGroups[1]).toMatchObject({ x: 48, widthSum: 12, text: "：" });
  expect(glyphGroups[2]).toMatchObject({ x: 60, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage maps main table edge text from the WPS inner-border origin", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:205:4:TableLine:root",
      pageIndex: 1,
      range: { pos: 205, len: 4 },
      rect: { left: 481.87, top: 290.84, right: 522.67, bottom: 310.63 },
      baseline: 304.56,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 40.8, charCount: 3, text: "抵押人", fontFamily: "汉仪仿宋KW" },
        { x: 40.8, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    tableHosts: [{
      tableHostId: "tableHost:1:main:root:range:204:11",
      pageIndex: 1,
      rowIndex: 5,
      source: "main",
      hostPath: "root",
      rect: { left: 94.13, top: 287.18, right: 735.27, bottom: 310.51 },
      cells: [{
        tableCellId: "tableCell:1:0",
        pageIndex: 1,
        cellIndex: 0,
        range: { pos: 205, len: 4 },
        rect: { left: 480.8, top: 287.18, right: 565.27, bottom: 310.51 },
        clipRect: { left: 480.8, top: 287.18, right: 565.27, bottom: 310.51 },
      }],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 1,
    text: "抵押人",
    baseline: 304.56,
    charXs: [481.87, 495.47, 509.07],
    right: 522.67,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 0.73, widthSum: 40.8, text: "抵押人" });
  expect(glyphGroups[1]).toMatchObject({ x: 41.53, widthSum: 0, text: "\r" });
  expect(page.lines[0]?.rect).toMatchObject({ left: 481.53, right: 522.33 });
  expect(page.tableHosts?.[0]?.cells[0]?.lineBoxRect).toMatchObject({ left: 481.53, right: 522.33 });
});

test("mergeVisibleRenderedTextEntriesIntoPage matches split same-baseline text nodes as one table line", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:707:5:TableLine:root",
      pageIndex: 1,
      range: { pos: 707, len: 5 },
      rect: { left: 223, top: 706.53, right: 277.67, bottom: 725.34 },
      baseline: 720.55,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 13.07, charCount: 1, text: "律", fontFamily: "汉仪仿宋KW" },
        { x: 13.07, dispOffsetX: 0, widthSum: 27.73, charCount: 2, text: "责任", fontFamily: "汉仪仿宋KW" },
        { x: 40.8, dispOffsetX: 0, widthSum: 13.87, charCount: 1, text: "。", fontFamily: "汉仪仿宋KW" },
        { x: 54.67, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    tableHosts: [{
      tableHostId: "tableHost:1:main:root:range:559:206",
      pageIndex: 1,
      rowIndex: 13,
      source: "main",
      hostPath: "root",
      rect: { left: 94.14, top: 621.95, right: 735.27, bottom: 764.81 },
      cells: [{
        tableCellId: "tableCell:1:1",
        pageIndex: 1,
        cellIndex: 1,
        range: { pos: 569, len: 195 },
        rect: { left: 221.93, top: 621.95, right: 735.27, bottom: 764.81 },
        clipRect: { left: 221.93, top: 621.95, right: 735.27, bottom: 764.81 },
      }],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [
    { pageIndex: 1, text: "律", baseline: 720.55, charXs: [223] },
    { pageIndex: 1, text: "责任。", baseline: 720.55, charXs: [236.06, 249.93, 263.8], right: 277.67 },
  ]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 0.73, widthSum: 13.06, text: "律" });
  expect(glyphGroups[1]).toMatchObject({ x: 13.79, widthSum: 27.74, text: "责任" });
  expect(glyphGroups[3]).toMatchObject({ x: 55.4, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage adopts table SVG baselines inside exported line boxes", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:854:5:TableLine:root",
      pageIndex: 1,
      range: { pos: 854, len: 5 },
      rect: { left: 175.2, top: 938.95, right: 232.27, bottom: 969.34 },
      baseline: 969.34,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 14.27, charCount: 1, text: "受", fontFamily: "汉仪仿宋KW" },
        { x: 14.27, dispOffsetX: 0, widthSum: 14.27, charCount: 1, text: "理", fontFamily: "汉仪仿宋KW" },
        { x: 28.53, dispOffsetX: 0, widthSum: 28.53, charCount: 2, text: "意见", fontFamily: "汉仪仿宋KW" },
        { x: 57.07, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 1,
    text: "受理意见",
    baseline: 952.99,
    charXs: [174.81, 189.08, 203.34, 217.61],
    right: 231.88,
  }]);

  expect(page.lines[0]?.baseline).toBe(952.99);
  expect(page.lines[0]?.glyphGroups?.[0]).toMatchObject({ x: -0.39, widthSum: 14.27, text: "受" });
});

test("mergeVisibleRenderedTextEntriesIntoPage chooses the visual cell when textbox table-line ranges overlap a boundary cell", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:textbox:997:5:TableLine:obj:0",
      pageIndex: 0,
      range: { pos: 997, len: 5 },
      rect: { left: 500.7, top: 369.98, right: 558.69, bottom: 386.74 },
      baseline: 382.98,
      glyphGroups: [
        { x: 21.03, dispOffsetX: 0, widthSum: 54.93, charCount: 4, text: "联系电话", fontFamily: "汉仪仿宋KW" },
        { x: 75.97, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "textbox",
      hostPath: "obj:0",
    }],
    tableHosts: [{
      tableHostId: "tableHost:0:textbox:obj:0:range:985:19",
      pageIndex: 0,
      rowIndex: 0,
      source: "textbox",
      hostPath: "obj:0",
      rect: { left: 202, top: 358.32, right: 733.87, bottom: 391.72 },
      cells: [
        {
          tableCellId: "tableCell:0:1",
          pageIndex: 0,
          cellIndex: 1,
          range: { pos: 997, len: 1 },
          rect: { left: 398.53, top: 358.32, right: 475.53, bottom: 391.72 },
          clipRect: { left: 398.53, top: 358.32, right: 475.53, bottom: 391.72 },
        },
        {
          tableCellId: "tableCell:0:2",
          pageIndex: 0,
          cellIndex: 2,
          range: { pos: 998, len: 5 },
          rect: { left: 475.53, top: 358.32, right: 577.73, bottom: 391.72 },
          clipRect: { left: 475.53, top: 358.32, right: 577.73, bottom: 391.72 },
        },
      ],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "联系电话",
    baseline: 382.98,
    charXs: [500.7, 514.43, 528.17, 541.9],
    right: 555.63,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 25.17, widthSum: 54.93, text: "联系电话" });
  expect(glyphGroups[1]).toMatchObject({ x: 80.1, widthSum: 0, text: "\r" });
  expect(page.lines[0]?.rect).toMatchObject({ left: 500.7, right: 555.63 });
  expect(page.tableHosts?.[0]?.cells[1]?.lineBoxRect).toMatchObject({ left: 500.7, right: 555.63 });
});

test("mergeVisibleRenderedTextEntriesIntoPage remaps short ASCII paren unit tails from the WPS aligned origin", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [
      {
        lineId: "line:0:textbox:1170:5:TableLine:obj:0",
        pageIndex: 0,
        range: { pos: 1170, len: 5 },
        rect: { left: 577.73, top: 818.7, right: 733.87, bottom: 835.39 },
        baseline: 831.67,
        glyphGroups: [
          { x: 105.3, dispOffsetX: 0, widthSum: 5.5, charCount: 1, text: "(", fontFamily: "汉仪仿宋KW" },
          { x: 110.8, dispOffsetX: 0, widthSum: 30.4, charCount: 2, text: "万元", fontFamily: "汉仪仿宋KW" },
          { x: 141.2, dispOffsetX: 0, widthSum: 5.5, charCount: 1, text: ")", fontFamily: "汉仪仿宋KW" },
          { x: 146.7, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
        ],
        layoutType: "TableLine",
        source: "textbox",
        hostPath: "obj:0",
      },
      {
        lineId: "line:0:textbox:1205:5:TableLine:obj:0",
        pageIndex: 0,
        range: { pos: 1205, len: 5 },
        rect: { left: 577.73, top: 937.64, right: 733.87, bottom: 954.32 },
        baseline: 950.6,
        glyphGroups: [
          { x: 114.07, dispOffsetX: 0, widthSum: 5.5, charCount: 1, text: "(", fontFamily: "汉仪仿宋KW" },
          { x: 119.57, dispOffsetX: 0, widthSum: 30.4, charCount: 2, text: "万元", fontFamily: "汉仪仿宋KW" },
          { x: 149.97, dispOffsetX: 0, widthSum: 5.5, charCount: 1, text: ")", fontFamily: "汉仪仿宋KW" },
          { x: 155.47, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
        ],
        layoutType: "TableLine",
        source: "textbox",
        hostPath: "obj:0",
      },
    ],
    tableHosts: [
      {
        tableHostId: "tableHost:0:textbox:obj:0:range:1150:26",
        pageIndex: 0,
        rowIndex: 0,
        source: "textbox",
        hostPath: "obj:0",
        rect: { left: 95.2, top: 801.32, right: 733.87, bottom: 839.86 },
        cells: [{
          tableCellId: "tableCell:0:3",
          pageIndex: 0,
          cellIndex: 3,
          range: { pos: 1170, len: 5 },
          rect: { left: 577.73, top: 801.32, right: 733.87, bottom: 839.86 },
          clipRect: { left: 577.73, top: 801.32, right: 733.87, bottom: 839.86 },
        }],
      },
      {
        tableHostId: "tableHost:0:textbox:obj:0:range:1190:21",
        pageIndex: 0,
        rowIndex: 1,
        source: "textbox",
        hostPath: "obj:0",
        rect: { left: 95.2, top: 916.12, right: 733.87, bottom: 954.66 },
        cells: [{
          tableCellId: "tableCell:0:2",
          pageIndex: 0,
          cellIndex: 2,
          range: { pos: 1205, len: 5 },
          rect: { left: 577.73, top: 916.12, right: 733.87, bottom: 954.66 },
          clipRect: { left: 577.73, top: 916.12, right: 733.87, bottom: 954.66 },
        }],
      },
    ],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [
    {
      pageIndex: 0,
      text: "(万元)",
      baseline: 831.67,
      charXs: [683.03, 687.93, 703.13, 718.33],
      right: 723.23,
    },
    {
      pageIndex: 0,
      text: "(万元)",
      baseline: 950.6,
      charXs: [691.8, 696.7, 711.9, 727.1],
      right: 732,
    },
  ]);

  const centeredGlyphGroups = page.lines[0]!.glyphGroups!;
  const rightGlyphGroups = page.lines[1]!.glyphGroups!;
  expect(centeredGlyphGroups[0]).toMatchObject({ x: 105.99, widthSum: 4.9, text: "(" });
  expect(centeredGlyphGroups[3]).toMatchObject({ x: 146.19, widthSum: 0, text: "\r" });
  expect(rightGlyphGroups[0]).toMatchObject({ x: 115.44, widthSum: 4.9, text: "(" });
  expect(rightGlyphGroups[3]).toMatchObject({ x: 155.64, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage normalizes indented fullwidth-colon Fangsong labels", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:844:5:TableLine:root",
      pageIndex: 1,
      range: { pos: 844, len: 5 },
      rect: { left: 100, top: 839.48, right: 157.07, bottom: 871.54 },
      baseline: 865,
      glyphGroups: [
        { x: 28, dispOffsetX: 0, widthSum: 42.8, charCount: 3, text: "申请人", fontFamily: "汉仪仿宋KW" },
        { x: 70.8, dispOffsetX: 0, widthSum: 14.27, charCount: 1, text: "：", fontFamily: "汉仪仿宋KW" },
        { x: 85.07, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    tableHosts: [{
      tableHostId: "tableHost:1:main:root:range:844:5",
      pageIndex: 1,
      rowIndex: 0,
      source: "main",
      hostPath: "root",
      rect: { left: 100, top: 830, right: 260, bottom: 880 },
      cells: [{
        tableCellId: "tableCell:1:0",
        pageIndex: 1,
        cellIndex: 0,
        range: { pos: 844, len: 5 },
        rect: { left: 100, top: 830, right: 260, bottom: 880 },
        clipRect: { left: 100, top: 830, right: 260, bottom: 880 },
      }],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 1,
    text: "申请人：",
    baseline: 865,
    charXs: [128, 142.27, 156.53, 170.8],
    right: 185.07,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 28.2, widthSum: 42.8, text: "申请人" });
  expect(glyphGroups[2]).toMatchObject({ x: 85.27, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves normalized bold small-song cover title width", () => {
  const page: GeometryPage = {
    pageIndex: 0,
    pageNum: 1,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:0:main:0:11:TextLine:root",
      pageIndex: 0,
      range: { pos: 0, len: 11 },
      rect: { left: 119.07, top: 87.27, right: 685, bottom: 118.95 },
      baseline: 108.58,
      glyphGroups: [
        { x: 154.51, dispOffsetX: 0, widthSum: 256.91, charCount: 10, text: "不动产抵押登记申请表", fontFamily: "方正小标宋简体" },
        { x: 411.42, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TextLine",
      source: "main",
      hostPath: "root",
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 0,
    text: "不动产抵押登记申请表",
    baseline: 108.58,
    charXs: [274.03, 299.63, 325.23, 350.83, 376.43, 402.03, 427.63, 453.23, 478.83, 504.43],
    right: 530.03,
  }]);

  expect(page.lines[0]?.glyphGroups?.[0]).toMatchObject({
    x: 154.51,
    widthSum: 256.91,
    text: "不动产抵押登记申请表",
  });
  expect(page.lines[0]?.glyphGroups?.[1]).toMatchObject({ x: 411.42, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage remaps narrow left choice cells from the matched cell origin", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:325:9:TableLine:root",
      pageIndex: 1,
      range: { pos: 325, len: 9 },
      rect: { left: 481.87, top: 375.67, right: 559.6, bottom: 394.33 },
      baseline: 390.98,
      glyphGroups: [
        { x: 0, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "是", fontFamily: "汉仪仿宋KW" },
        { x: 13.6, dispOffsetX: 0, widthSum: 3.53, charCount: 1, text: "/", fontFamily: "汉仪仿宋KW" },
        { x: 17.13, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "否", fontFamily: "汉仪仿宋KW" },
        { x: 30.73, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "（", fontFamily: "汉仪仿宋KW" },
        { x: 44.33, dispOffsetX: 0, widthSum: 6.6, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 50.93, dispOffsetX: 0, widthSum: 6.6, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 57.53, dispOffsetX: 0, widthSum: 6.6, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 64.13, dispOffsetX: 0, widthSum: 13.6, charCount: 1, text: "）", fontFamily: "汉仪仿宋KW" },
        { x: 77.73, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    tableHosts: [{
      tableHostId: "tableHost:1:main:root:range:325:9",
      pageIndex: 1,
      rowIndex: 0,
      source: "main",
      hostPath: "root",
      rect: { left: 480.8, top: 374.6, right: 565.27, bottom: 416.72 },
      cells: [{
        tableCellId: "tableCell:1:0",
        pageIndex: 1,
        cellIndex: 0,
        range: { pos: 325, len: 9 },
        rect: { left: 480.8, top: 374.6, right: 565.27, bottom: 416.72 },
        clipRect: { left: 480.8, top: 374.6, right: 565.27, bottom: 416.72 },
      }],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 1,
    text: "是/否（   ）",
    baseline: 390.98,
    charXs: [481.87, 495.47, 499, 512.6, 526.2, 532.8, 539.4, 546],
    right: 552.6,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 1.07, widthSum: 13.6, text: "是" });
  expect(glyphGroups[3]).toMatchObject({ x: 31.8, widthSum: 13.6, text: "（" });
  expect(glyphGroups[8]).toMatchObject({ x: 78.8, widthSum: 0, text: "\r" });
});

test("mergeVisibleRenderedTextEntriesIntoPage preserves spaced date placeholders when browser text is over-transformed", () => {
  const page: GeometryPage = {
    pageIndex: 1,
    pageNum: 2,
    outerRect: { left: 0, top: 0, right: 794, bottom: 1123 },
    lines: [{
      lineId: "line:1:main:802:17:TableLine:root",
      pageIndex: 1,
      range: { pos: 802, len: 17 },
      rect: { left: 284.47, top: 904.03, right: 595.47, bottom: 920.03 },
      baseline: 920.03,
      glyphGroups: [
        { x: 190, dispOffsetX: 0, widthSum: 12.67, charCount: 1, text: "年", fontFamily: "汉仪仿宋KW" },
        { x: 202.67, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 208.33, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 214, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 219.67, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 225.33, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 231, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 236.67, dispOffsetX: 0, widthSum: 5.67, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 242.33, dispOffsetX: 0, widthSum: 12.67, charCount: 1, text: "月", fontFamily: "汉仪仿宋KW" },
        { x: 255, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 262.27, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 269.53, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 276.8, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 284.07, dispOffsetX: 0, widthSum: 7.27, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 291.33, dispOffsetX: 0, widthSum: 12.67, charCount: 1, text: "日", fontFamily: "汉仪仿宋KW" },
        { x: 304, dispOffsetX: 0, widthSum: 7, charCount: 1, text: " ", fontFamily: "汉仪仿宋KW" },
        { x: 311, dispOffsetX: 0, widthSum: 0, charCount: 1, text: "\r" },
      ],
      layoutType: "TableLine",
      source: "main",
      hostPath: "root",
    }],
    tableHosts: [{
      tableHostId: "tableHost:1:main:root:range:802:17",
      pageIndex: 1,
      rowIndex: 0,
      source: "main",
      hostPath: "root",
      rect: { left: 94.13, top: 764.94, right: 413.46, bottom: 938.84 },
      cells: [{
        tableCellId: "tableCell:1:0",
        pageIndex: 1,
        cellIndex: 0,
        range: { pos: 802, len: 17 },
        rect: { left: 94.13, top: 764.94, right: 413.46, bottom: 938.84 },
        clipRect: { left: 94.13, top: 764.94, right: 413.46, bottom: 938.84 },
      }],
    }],
    objects: [],
  };

  mergeVisibleRenderedTextEntriesIntoPage(page, [{
    pageIndex: 1,
    text: "年       月     日 ",
    baseline: 920.02,
    charXs: [657.6, 670.27, 675.94, 681.61, 687.27, 692.94, 698.61, 704.27, 709.94, 722.61, 729.88, 737.15, 744.41, 751.68, 758.95, 771.61],
    right: 778.61,
  }]);

  const glyphGroups = page.lines[0]!.glyphGroups!;
  expect(glyphGroups[0]).toMatchObject({ x: 190, widthSum: 12.67, text: "年" });
  expect(glyphGroups[8]).toMatchObject({ x: 242.33, widthSum: 12.67, text: "月" });
  expect(glyphGroups[14]).toMatchObject({ x: 291.33, widthSum: 12.67, text: "日" });
  expect(glyphGroups[16]).toMatchObject({ x: 311, widthSum: 0, text: "\r" });
});
