# edu-001 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-edu-001-general-document-format.docx`
- WPS Web：`https://www.kdocs.cn/l/cjeXdmVu9GyM`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/edu-001-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/edu-001-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**≈PASS。** 3 页结构稳定，几何几乎全绿；主要残差落在页 2 的 Latin/CJK 混排行，属于字符级宽度/pack 差。

## 量化

- 页数：WPS 3 / OW 3。
- 最大 y 偏移：`1.27 px`（页 0 `一、总体战略（一级标题）` baseline）。
- 最大 x 偏移：`11.42 px`（页 2 `1. 数字、字母字体用新罗马字体（Times New Roman）；` 的尾段 x）。
- 关键证据 1：唯一 geometry mismatch 只有 `baseline -1.27 px`，没有分页或段带错位。
- 关键证据 2：最大 x 差集中在 `Times New Roman` 这一行的尾段，典型是混排宽度/pack 差，不是整体段落漂移。

## 命中家族

- 已知 A/B/C：不命中 A；也不像 B 的垂直 band 问题。
- 新缺口：**D text-pack / leader packing**。纯文本样本在 Latin/CJK 混排处还有真实换行容量/字符 pack 差。
