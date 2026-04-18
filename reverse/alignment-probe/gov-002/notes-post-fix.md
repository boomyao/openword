# gov-002 — post-fix 对比笔记

- 源文档：`raw/docx/phase1/corpus-gov-002-apostille-application-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cr83TI2Ag57y`
- 捕获日期：2026-04-17
- 捕获方式：OW 侧使用修后 `reverse/alignment-probe/gov-002/ow/page-0.svg` 重新本地渲染到 `.delegate/postfix-rendered/gov-002-p0.png`；WPS 侧用既有 live 截图 `reverse/alignment-probe/gov-002/wps/page-0.png` 做肉眼复核，并以 `fixtures/geometry-baselines/corpus-gov-002-apostille-application-form/sample.geometry.{wps,diff}.json` 做量化对位。本轮尝试再经 Chrome MCP 直抓 live DOM/截图时，页面读取调用持续返回 `user cancelled`，因此没有新增 live 截图文件。

## 1. 像素级差异在哪儿

**结论：FAIL。缺口 B 没有在当前产物里被消除。**

- 标题区仍然基本接近 WPS：
  - `附加证明书申请表`：`baseline +1.44 px`
  - `Application for Apostille`：`baseline +1.15 px`
- 但主表还是从标题下方开始系统性下沉：
  - `User’s Name` 首条主表行：`rect.top +20.57 px`，`rect.bottom +20.57 px`，`baseline +20.40 px`
  - 空白表格宿主线（主表第一条空 cell line）：`rect.top +20.57 px`，`baseline +20.40 px`
- 到中下段，下沉量反而进一步放大：
  - `以下由代办处填写 ... 15时之后件 □`：`rect.top +31.42 px`，`rect.bottom +31.42 px`，`baseline +32.26 px`

也就是说，修复 B 预期要消掉的 `+20.57 px` 主表下沉，在当前 SVG/基线结果里仍然原样存在；更下方区域还出现了 `+30 px` 级放大。

## 2. 关键量测

### 标题后的问题行

`编号 NO.` 这一行本应是把主表前的 leader/占位行收平，但当前仍被算高：

- WPS：`top 153.73 / bottom 174.53 / baseline 169.16`
- OW：`top 155.17 / bottom 196.77 / baseline 185.69`
- delta：
  - `rect.top +1.44 px`
  - `rect.bottom +22.24 px`
  - `baseline +16.53 px`

这正是旧定位里“被错误抬成双 grid band”的那条行高症状；它没有回落到 WPS 的单 band。

### 主表起点

`User’s Name`（旧笔记里的首条主表行）：

- WPS：`top 225.67 / bottom 246.47 / baseline 241.09`
- OW：`top 246.24 / bottom 267.04 / baseline 261.49`
- delta：
  - `rect.top +20.57 px`
  - `rect.bottom +20.57 px`
  - `baseline +20.40 px`

### 下半表

`以下由代办处填写 ... 15时之后件 □`：

- WPS：`top 559.00 / bottom 600.60 / baseline 586.51`
- OW：`top 590.42 / bottom 632.02 / baseline 618.77`
- delta：
  - `rect.top +31.42 px`
  - `rect.bottom +31.42 px`
  - `baseline +32.26 px`

## 3. live 观感与量化是否同向

**同向。**

- WPS live 截图里，标题与双语副标题靠得很紧，主表更早起。
- 当前 OW 重渲染里，标题后空白更大，主表整体更低；肉眼上仍是“标题对了，表单主体沉下去”。
- 这和 geometry baseline 给出的 `+20.57 px` 到 `+32.26 px` 完全一致。

## 4. 是否触发新的可见回归

没有出现黑块、缺字、分页错页这类**新的**文档损坏；但原 blocker 仍在，而且在页面下半段更明显。

- 所以不是“修好了一半，可以先放行”。
- 当前状态仍是 block-level 布局错误，足以继续阻断 V1。

## 5. 小结

- `gov-002` 仍然 **FAIL**。
- 缺口 B 在当前产物里**没有被修掉**；至少对这个样本，旧的 `+20.57 px` 主表下沉仍完整存在。
- 更严格地说，页面下半段的 residual 已经到 `+30~32 px`，说明这不是可忽略的尾差。

