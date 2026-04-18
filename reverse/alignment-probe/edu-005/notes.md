# edu-005 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-edu-005-internship-application-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cfay8p5NKDMs`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/edu-005-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/edu-005-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**≈PASS。** 两端都是 2 页，标题和主表 block-level 几何都稳定；剩余差异集中在 TableLine 的 local-x，尤其是空白行和个别表格 cell。

## 量化

- 页数：WPS 2 / OW 2。
- 最大 y 偏移：`1.08 px`（页 0 标题 `中山大学理学院实习申请表` baseline）。
- 最大 x 偏移：`357 px`，但命中的是页 1 空 `TableLine`；可见非空单元格的最大 x 差约 `24.5 px`。
- 关键证据 1：唯一 geometry mismatch 只有标题 baseline `+1.08 px`，没有分页错位。
- 关键证据 2：残差主要出现在 `TableLine glyphGroups[].x`，而不是 cell 边框、行高或页带位置。

## 命中家族

- 已知：**C diff-layer evaluation**，尤其是空白 `TableLine` 的 local-x。
- 新缺口：**E table-cell usable width / cellMar residual（疑似）**。非空单元格仍有 `24.5 px` 级横向残差，值得和 `court-001` 一起复核。
