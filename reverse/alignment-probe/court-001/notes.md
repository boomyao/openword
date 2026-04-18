# court-001 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-court-001-guarantee-insurance-complaint.docx`
- WPS Web：`https://www.kdocs.cn/l/cfDAX5JZUj2Q`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/court-001-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/court-001-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**PASS。** 4 页分页和块级几何全绿；剩余差异只是一组 `6.8~7.0 px` 的 table-cell x 残差，没有扩展成可见 block drift。

## 量化

- 页数：WPS 4 / OW 4。
- 最大 y 偏移：`0 px`。
- 最大 x 偏移：`6.96 px`（页 2 表格行 `约定管辖和诉讼保全`）。
- 关键证据 1：`geometryMismatchCount = 0`，没有正文/表格纵向错位。
- 关键证据 2：char delta 只落在少数表格行，同文本下偏 `~7 px`，量级接近历史里提过的 cellMar / usable-width 残差。

## 命中家族

- 已知：不命中 A/B；也不像 C 那种 `100+ px` 级空白 local-x 假阳性。
- 新缺口：**E table-cell usable width / cellMar residual（疑似）**。当前量级还不足以判 FAIL，但值得和 `edu-005` 并排复核。
