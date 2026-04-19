# consulate-002 — Phase 1 post-fix 对齐笔记

- 源文档：`raw/docx/phase1/corpus-consulate-002-power-of-attorney-single.docx`
- WPS Web：`https://www.kdocs.cn/l/cda23uShF25W`
- 刷新日期：2026-04-19
- 本轮证据：
  - WPS 基线：`fixtures/geometry-baselines/corpus-consulate-002-power-of-attorney-single/sample.geometry.wps.json`
  - 当前 OW：`fixtures/geometry-baselines/corpus-consulate-002-power-of-attorney-single/sample.geometry.ow.json`
  - 当前 diff：`fixtures/geometry-baselines/corpus-consulate-002-power-of-attorney-single/sample.geometry.diff.json`
  - 刷新的 OW 结构产物：`reverse/alignment-probe/consulate-002/ow/page-0.svg`、`reverse/alignment-probe/consulate-002/ow/summary.json`
  - 本轮已重拍 live WPS strict v2 baseline，并用 fresh OW browser snapshot 做量化对位。

## 判决

**PASS。** `consulate-002` 当前已经收敛到 strict v2 零残差，之前卡在 header 可见标题与后续空 spacer 行上的 5 条几何偏差已消失。

## 量化

- 页数：WPS 1 / OW 1。
- 汇总：`0 structural / 0 pageAnchor / 0 geometry / 0 charGeometry / 0 weak`。
- 最大 x 偏移：`0 px`。
- 最大 y 偏移：`0 px`。

## 关键变化

- 这轮修正的焦点是 header renderable-flow：`委    托    书` 这条粗体宋系标题在 OW 里原本用到了偏矮的 synthetic-bold metrics，导致标题本身和后续空 spacer 行整体上浮。
- 当前在 header flow banding 里，对这类 `bold + Song-family` 标题优先回退到 regular Song detailed metrics；修后标题行和空 spacer 行都已对齐到 live WPS。
- 主体标题、主表、签名区在本轮没有引入新的结构或字符级回归。

## 命中家族

- 已知 A/B/C：未见命中。
- 新缺口：无。
