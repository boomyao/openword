# bid-001 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-bid-001-procurement-needs-survey-template.docx`
- WPS Web：`https://www.kdocs.cn/l/ciDZDKzjOnSb`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/bid-001-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/bid-001-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs `list_pages + document.title` 历史会话回溯确认；本轮 Chrome MCP 对外部导航持续返回 `user cancelled`，未能重拍 live 截图。

## 判决

**≈PASS。** 两端都是 2 页，block-level 几何基本贴合；残差主要是页 1 长行的横向 run pack，当前更像字符级差而不是分页/块级错位。

## 量化

- 页数：WPS 2 / OW 2。
- 最大 y 偏移：`0.92 px`（页 0 表格行 `调查人员` 的 baseline）。
- 最大 x 偏移：`8.23 px`（页 1 长行 `1.向社会调查发出的问询函…电询记` 的 `glyphGroups[7].x`）。
- 关键证据 1：`baseline / rect.top / rect.bottom` 大多集中在 `0.91~0.92 px`，没有系统性纵向下沉。
- 关键证据 2：最大 x 差发生在同一行、同一文本上，说明更像字距/pack 差，不像 block-level drift。

## 命中家族

- 已知 A/B/C：未见 A；也不像 B 的纵向 line-metrics 崩坏。
- 新缺口：**D text-pack / leader packing**。相同正文长行在 WPS/OW 之间有 `7~8 px` 横向 pack 差，建议和 `edu-001 / edu-006 / gov-003` 一起看。
