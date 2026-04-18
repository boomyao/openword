# edu-004 — V1-Recon 对比笔记

- 源文档：`raw/docx/phase1/corpus-edu-004-safety-board-template.docx`
- WPS Web：`https://www.kdocs.cn/l/ckLUpJwscCmX`
- 捕获日期：2026-04-17
- 捕获方式：`mcp__chrome-devtools__evaluate_script` 在 kdocs 页面抓 `svg.text-page` 结构摘要 + `take_screenshot` 截图；OW 端直接检查 `reverse/alignment-probe/edu-004/ow/page-0.svg` 并做本地渲染复核。

## 1. 像素级差异在哪儿

**结论：接近 PASS。当前没看到肉眼可见的块级错位或对象丢失。**

- 页数：两边都是 1 页。
- 版式：上下两张安全牌，图标、编号、岗位名、姓名、手机号都在对应位置。
- live WPS 截图与 OW 本地渲染相比：
  - 顶部 `C1XX 实验室安全员` 对齐正常
  - 中央超大姓名与手机号对齐正常
  - 中间虚线分隔位置正常
  - 下半张牌的对象锚点也正常

如果只看最终截图，这个样本**没有暴露出 shortlist 里担心的对象级硬伤**。

## 2. diff 里为什么还会报红

- geometry diff：`5 geometry / 38 charGeometry / 2 weak / 0 structural / 0 pageAnchor`
- 这些差异大多不是“对象跑飞”，而是**glyph 分组方式不同**：
  - WPS live DOM 把手机号拆成 `1324684680` + `0`、`1324684005` + `8`
  - `C1XX实验室安全员` 也更倾向于合成单个 text node
  - OW 则把手机号整串输出，把 `C1XX` 和 `实验室安全员` 分成两段
- 因此 diff 里会出现：
  - `glyphGroups.length differs`
  - `glyphGroups[0].widthSum` 大幅波动
  - 某些组 `x` 偏 `4~24 px`

这些都更像**run segmentation 不同**，不是用户能直接看见的版式错位。

## 3. SVG 原语差异

| 维度 | WPS Web | OpenWord |
|---|---|---|
| 主体 | `8 text / 2 rect / 7 path / 2 image / 2 clipPath / 0 line` | `8 text / 5 rect / 1 line / 2 image / 2 clipPath / 0 path` |
| 图标 | 2 个 image | 2 个 image |
| 分隔线 | path | line |
| 文本组织 | 更倾向合并成大 run | 更倾向拆成独立 run |

结构不同很明显，但**最终视觉是收敛的**。

## 4. 对应关系：OW 的哪段 SVG 对应 WPS 的哪段

- 上下两张安全牌在两端都是：
  - 左上图标
  - 右侧 `C1XX 实验室安全员`
  - 居中超大姓名
  - 居中超大手机号
- OW 的 image 锚点和 clip rect 没有明显漂移，说明这类“图片 + 大号文字”的简单混排当前已经能落住。
- 这份样本的风险更多在**字符分组和原语选择**，不是对象定位。

## 5. 要不要修，修哪里

### 当前不需要为像素级结果专门修

- 从 live WPS 对照看，这个样本可以暂时视为 **PASS-ish**。

### 建议记账但不阻断

- 后续如果要做更严格的字符级 diff，可以把手机号、编号这类“长数字 + 大字标题”的 run segmentation 统一一下。
- 但就 V1 非编辑态像素目标而言，这份样本不构成 blocker。

## 6. 小结

- edu-004 结论 **接近 PASS**。
- shortlist 里担心的图片/对象锚点问题，在 live WPS 对照下没有被复现出来。
- 它更像是一个“结构差很多，但截图结果已经够像”的样本，优先级可以明显低于 `gov-005` 和 `gov-002`。
