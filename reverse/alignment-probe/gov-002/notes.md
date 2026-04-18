# gov-002 — V1-Recon 对比笔记

- 源文档：`raw/docx/phase1/corpus-gov-002-apostille-application-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cr83TI2Ag57y`
- 捕获日期：2026-04-17
- 捕获方式：`mcp__chrome-devtools__evaluate_script` 在 kdocs 页面抓 `svg.text-page` 结构摘要 + `take_screenshot` 截图；OW 端直接检查 `reverse/alignment-probe/gov-002/ow/page-0.svg` 并做本地渲染复核。

## 1. 像素级差异在哪儿

**结论：FAIL。标题区基本对上了，但从主表单开始，OW 整块内容系统性下移。**

- 页数：两边都是 1 页。
- 标题区：
  - `附加证明书申请表` 一行 baseline 只差 `+1.44 px`，肉眼上接近。
  - bilingual 标题 `Application for Apostille` 也没有明显跑飞。
- **主差异在表单块**：
  - 从“申请人填写区域”第一条表格线开始，OW 相比 WPS **整体向下偏约 `+20.57 px`**。
  - 这个偏移不是单行偶发，而是持续到“以下由代办处填写”及下方工作人员表格的系统性错位。
  - 视觉上表现为：标题和页眉还在，表单主体却比 WPS 更低，页面中段多出一截不该有的空白。

这已经超过“字符宽度或单条线的微差”，属于**block 级垂直锚点错误**。

## 2. 几何结论（diff 和 live 截图一致）

- geometry diff：`144 geometry / 189 charGeometry / 0 weak / 0 structural / 0 pageAnchor`
- 首条标题行：
  - `baseline delta = +1.44 px`
- 第一条主表单行（`line|103:12|TableLine|main|root|07b5f639`）：
  - `rect.top: 225.67 -> 246.24`，`delta = +20.57`
  - `rect.bottom: 246.47 -> 267.04`，`delta = +20.57`
  - `baseline: 241.09 -> 261.49`，`delta = +20.40`
- 后续 `line|115:1|TableLine|main|root` 等条目继续复现同级别偏移，说明不是单个 cell，而是**整张表的 anchor 算错了**。

## 3. SVG 原语差异

| 维度 | WPS Web | OpenWord |
|---|---|---|
| 主体 | `63 text / 23 rect / 191 path / 23 clipPath / 0 line` | `84 text / 36 rect / 170 line / 35 clipPath / 0 path` |
| 表格边框 | 基本全是 `<path>` | 基本全是 `<line>` |
| 文本分组 | bilingual 标题和表单字段较多合并 | 更细粒度拆分 |
| 页角标 | 有 `#page-corner` | 无 |

这里和 `gov-004` 的“结构不同但几何对齐”不一样；**这次结构不同之外，几何也真的错了。**

## 4. 对应关系：OW 的哪段 SVG 对应 WPS 的哪段

- WPS live DOM 中能完整看到：
  - 顶部标题
  - “申请人填写区域”主表
  - “以下由代办处填写”分隔线
  - “工作人员填写区域 / Reception / Process / Verification”下半表
- OW 这些内容都有，字段也没丢；但**标题区和表单区像是用了两套不同的 y 基准**。
- 从截图看，问题不像字体度量，而更像：
  - 标题后多加了一段 section spacing，或
  - 主表 table-host 的起始 y 错加了一次段前/段后距。

## 5. 要不要修，修哪里

### 必修

- **先查主表 table-host 的垂直 anchor。**
  - 重点看：标题段结束后，到第一张表开始之间，是否重复叠加了 paragraph spacing / section gap / table top margin。
  - 这类系统性 `+20.57 px` 偏移，通常不是字体问题，而是块级布局累计值算重了。

### 次级观察项

- checkbox 和中英文字段的 x 差仍有一些 `2~5 px` 的 charGeometry 摆动，但在这个样本里都被更大的 y 错位盖住了。
- 等主表 y 锚点修完，再回头看 `□平件 / □急件`、`自取 / 委托回寄` 这一类混排行。

## 6. 小结

- gov-002 结论 **FAIL**。
- live WPS 截图和 geometry diff 完全同向：**标题基本对，主表整体下沉约 20.6 px**。
- 这是一个清晰的块级布局 bug，不是字符级细节问题。

## 修复后复测

- 复测前重新执行：`bun tools/alignment-probe/render-ow.ts --sample gov-002 --svg-only`
- 本轮 live 对照：WPS Web `https://www.kdocs.cn/l/cr83TI2Ag57y` 对 `file:///Users/boomyao/minipo/openword/reverse/alignment-probe/gov-002/ow/page-0.svg`
- 截图留档：`.delegate/reverify/gov-002-{wps,ow}.png`

**当前结论：仍 FAIL。缺口 B 没有在 live 上被彻底消除。**

- 正向变化：
  - 标题 `附加证明书申请表` top delta 已收敛到 `+0.97 px`
  - `User's Name` top delta `-1.19 px`
  - `申请人填写区域` top delta `-3.56 px`
  - 说明 SPACE/TAB 不计入 line vertical metrics 后，页首和主表起始区确实更接近 WPS
- 但块级垂直对齐仍然失真，且不是单一常数偏移：
  - `以下由代办处填写` top delta `+31.29 px`
  - `Reception` top delta `+5.45 px`
  - `制作` top delta `-12.58 px`
  - `Verification` top delta `-22.21 px`
- 这意味着“标题后主表顶对齐”只在首屏局部成立，后续 section/表格 anchor 仍在累积漂移；原先的 `+20.57 px` 整块下沉被打散了，但没有被真正修平。
- 可见回归：**没有出现新的黑块、漏字或分页崩坏**；问题仍然集中在块级 y 锚点计算。

**判定更新：该样本继续维持 `FAIL`。如果把 V1 blocker B 定义为“标题后的整张表单与 WPS 对齐”，当前修复还不够。**
