# edu-006 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-edu-006-audit-rectification-report.docx`
- WPS Web：`https://www.kdocs.cn/l/chQNyqv9escI`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/edu-006-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/edu-006-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**≈PASS。** 3 页分页点和块级几何稳定，剩余问题主要是标题/章节行的横向 pack 差，不像 block-level 漂移。

## 量化

- 页数：WPS 3 / OW 3。
- 最大 y 偏移：`0 px`。
- 最大 x 偏移：`48 px`，但命中空白行；可见非空行的最大 x 差是 `18.35 px`（`二、具体整改情况（共计××个问题）`）。
- 关键证据 1：`geometryMismatchCount = 0`，正文/页带没有系统性位移。
- 关键证据 2：可见残差集中在章节标题和 mixed run 的横向 pack，不影响分页与段落块级位置。

## 命中家族

- 已知 A/B/C：未见 A/B；不像 block-level 几何问题。
- 新缺口：**D text-pack / leader packing**。纯文本正文样本仍有 `10~18 px` 级横向 pack 差。
