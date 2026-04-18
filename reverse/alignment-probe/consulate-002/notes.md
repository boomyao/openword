# consulate-002 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-consulate-002-power-of-attorney-single.docx`
- WPS Web：`https://www.kdocs.cn/l/cda23uShF25W`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/consulate-002-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/consulate-002-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**PASS。** 当前 fresh diff 只剩 2 条轻微几何残差，而且都落在 header 空白行；主体标题和主表没有可见级问题。

## 量化

- 页数：WPS 1 / OW 1。
- 最大 y 偏移：`1.74 px`（header 空白行 `rect.bottom`）。
- 最大 x 偏移：`0 px`。
- 关键证据 1：`geometryMismatchCount = 2`、`charGeometryMismatchCount = 0`，已经接近参考 PASS 档。
- 关键证据 2：残差不在正文或主表内容上，而在 header 末尾空白行。

## 命中家族

- 已知 A/B/C：未见命中。
- 新缺口：无。
