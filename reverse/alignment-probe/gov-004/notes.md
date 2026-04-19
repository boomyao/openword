# gov-004 — V1-Recon 对比笔记

- 源文档：`raw/docx/phase1/corpus-gov-004-medical-dual-channel-application.docx`
- WPS Web：`https://www.kdocs.cn/l/crUyx6WcqfJI`
- 最新复核日期：2026-04-19
- 当前 fresh diff：`ok=true`，`0 structural / 0 pageAnchor / 0 geometry / 0 charGeometry / 0 weak`

## 1. 当前结论

`gov-004` 现在已经按严格标准对齐。分页、表格结构、行框、table border、table cell `renderedTextRect`，以及表格内 glyph local-x 都已经归零，不再存在之前那条“填表说明 item 2 多塞 1 个字”的残差，也没有再漏掉“定点医院意见”底边线或 cell 内文本视觉贴顶这类 DOM 级问题。

## 2. 这轮修到的真实问题

这次收敛的不是容差，而是 6 类真实布局/导出口径差：

1. 表格里被 suppress 的尾部 boundary-only 行，会把段落结尾语义和 range 对应关系弄断。
2. 表格行尾压缩标点在 geometry export 里按 render width 取右边界，导致 trailing `。` 的 `glyph local-x / lineBoxRect.right` 假残差。
3. `、` 等 regular Song 标点在 overflow 时没有按 WPS 的当前尾标点压缩顺序参与断行，导致说明表尾段断点和后继 glyph x 漂移。
4. 旧的 browser strict 标准把 live SVG 的显示坐标直接当 page-local，用错了坐标空间，导致 `renderedTextRect` 和 table border 会假报/漏报。
5. 底对齐、宋系、`auto-240` 的签名/盖章行，layout line box 已经对齐，但最终 DOM `<text y>` 仍比 WPS 低约 `1.5px`。
6. `申请时间：    年   月   日` 这类 `rawVerticalAlign=center + auto-240 + Song` 的日期 mask 行，最终 DOM `<text y>` 比 WPS 高约 `1.3px`。

## 3. 最终落地的修正

- `line-breaker`
  - 恢复 `、` 的压缩能力。
  - 让当前 overflow 的尾标点先消耗自身 `width -> minWidth`。
  - 补了和 WPS 一致的 FarEast word overflow gate，避免压缩把本该换行的正文硬塞回上一行。
- `table-layouter`
  - suppress 掉尾部 boundary-only table line 时，把 `range.end` 并回前一行。
  - 对 bottom-aligned Song `auto-240` 行重平衡 baseline。
- `svg-text-run` / `table-layouter`
  - 给 `bottom-aligned regular Song auto-240` 行增加 renderer-only baseline override，收掉 `签名/（盖章）` 这组 DOM 级残差。
  - 给 `center + Song + auto-240 + 年月日 mask` 行增加 renderer-only ascent baseline override，收掉 `申请时间` 这一格的 DOM 级残差。
- `export-geometry-snapshot`
  - trailing compressed tail punctuation 的右边界改成 committed advance，不再吃 render width。
- `browser-rendered-table-cell-rects`
  - live browser 抓取改成先把 `getCTM()` 归一化回 root SVG user space，再去比较 `renderedTextRect` / table border，避免把显示坐标误当 page-local。

## 4. 回归验证

已通过的定点验证：

- `bun test src/viewer/layout/document-layouter.test.ts -t "gov-004"`
- `bun test src/viewer/render/svg-text-run.test.ts`
- `bun test tools/geometry/browser-rendered-table-cell-rects.test.ts`
- `bun test src/viewer/layout/line-breaker.test.ts -t "ideographic-comma|head-punctuation minWidth|zh-CN closing punctuation|punctuation minWidth compression|over-compress punctuation|later CJK glyphs use width saved|tail-compressed sentence punctuation width|compressed closing punctuation"`
- `bun test src/viewer/debug/export-geometry-snapshot.test.ts -t "omits merge-continuation cells|merged restart cell rects pinned|trailing control groups|trailing compressed tail punctuation"`
- `bun test src/viewer/render/svg-page-renderer.test.ts -t "system Song rendering for regular CJK runs|native bold weight for CJK title runs|italic CJK runs"`
- `bun tools/geometry/capture-wps-geometry.ts --url https://www.kdocs.cn/l/crUyx6WcqfJI --sample corpus-gov-004-medical-dual-channel-application --fast`
- `bun tools/geometry/capture-ow-browser-geometry.ts raw/docx/phase1/corpus-gov-004-medical-dual-channel-application.docx --viewer-url http://localhost:3100/`
- `bun tools/geometry/diff-geometry-snapshots.ts fixtures/geometry-baselines/corpus-gov-004-medical-dual-channel-application/sample.geometry.wps.json fixtures/geometry-baselines/corpus-gov-004-medical-dual-channel-application/sample.geometry.ow.json`

## 5. 判决

`gov-004` 当前可以作为严格自动化回归基线使用。
