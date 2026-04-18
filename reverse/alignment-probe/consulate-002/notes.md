# consulate-002 — Phase 1 post-fix 对齐笔记

- 源文档：`raw/docx/phase1/corpus-consulate-002-power-of-attorney-single.docx`
- WPS Web：`https://www.kdocs.cn/l/cda23uShF25W`
- 刷新日期：2026-04-18
- 本轮证据：
  - WPS 基线：`fixtures/geometry-baselines/corpus-consulate-002-power-of-attorney-single/sample.geometry.wps.json`
  - 当前 OW：`fixtures/geometry-baselines/corpus-consulate-002-power-of-attorney-single/sample.geometry.ow.json`
  - 当前 diff：`fixtures/geometry-baselines/corpus-consulate-002-power-of-attorney-single/sample.geometry.diff.json`
  - 刷新的 OW 结构产物：`reverse/alignment-probe/consulate-002/ow/page-0.svg`、`reverse/alignment-probe/consulate-002/ow/summary.json`
  - 本轮未重拍 live WPS 页面，沿用既有 WPS baseline 做量化对位。

## 判决

**PASS。** `consulate-002` 当前已经收敛到零残差，之前卡在 header 末尾空白行上的 2 条轻微几何偏差已消失。

## 量化

- 页数：WPS 1 / OW 1。
- 汇总：`0 structural / 0 pageAnchor / 0 geometry / 0 charGeometry / 0 weak`。
- 最大 x 偏移：`0 px`。
- 最大 y 偏移：`0 px`。

## 关键变化

- 旧 diff 中仅剩的 `line|311:1|TextLine|header|root|page:0` 不再出现。
- 这轮修正的焦点就是 header 可见标题后的空 spacer 段落；现在该空行的 `rect.bottom` 与 `baseline` 已对齐到 WPS baseline。
- 主体标题、主表、签名区在本轮没有引入新的结构或字符级回归。

## 命中家族

- 已知 A/B/C：未见命中。
- 新缺口：无。
