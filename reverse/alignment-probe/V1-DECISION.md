# V1-Recon 结论:NO-GO(原判)→ A 收敛 / B 部分收敛 / C 伪命题

> 2026-04-19 注：本文档保留为阶段性侦查记录，不再代表当前严格对齐标准。当前判据请以 [strict-alignment-standard.md](/Users/boomyao/minipo/openword/analysis/issues/topics/strict-alignment-standard.md:1) 为准。

- 决策日期:2026-04-17
- 范围:phase1 16 个 corpus 样本对齐 WPS Web 非编辑态渲染
- 方法:5 个样本做 WPS Web 直接对比 + 14 个样本做 OW 侧 + geometry baseline 审计
- 原判:**NO-GO。在修复下面两类 block-level 缺口之前,不要继续推进 V1。**
- **2026-04-17 晚间更新(修正版):详见第 6 节。A 收敛;B 只修到 gov-002 L4 左右,下半表 pos=493 起仍有 +31.42 px rect.top / +32.26 px baseline drift — 未完成。一度以为新冒出的"缺口 C x 轴 -150 ~ -190 px"实为评估口径误读:那是 `rect.left` 差,不是 `glyphGroups.x` 差,而 diff 工具根本不比 rect.left。真实 glyph.x 残留只有 ~80 px(`\r` 空行)和 textbox 里 ~20 px 的小噪声。V1 保持 NO-GO,blocker 换成 "B 下半表未收敛",C 撤回。**

## 1. 直接 WPS 对比证据(5 / 16)

| 样本 | 页数 | 类型 | 结论 | 关键证据 |
|---|---|---|---|---|
| [consulate-001](consulate-001/notes.md) | 2 | 纯文本 | **PASS** | y 基准完全吻合,无肉眼差 |
| [gov-004](gov-004/notes.md) | 2 | 表格 | **PASS*** | 表格几何亚像素对齐;仅 1 条字符级 wrap 差(非 block) |
| [edu-004](edu-004/notes.md) | 1 | 图文模板 | **≈PASS** | 图标/大字/手机号对象锚点 OK;diff 红点是 run-segmentation 结构差,肉眼不可见 |
| [gov-002](gov-002/notes.md) | 1 | 双语表单 | **FAIL** | 主表从第一条表格线起**系统性下移 +20.57 px**,块级垂直锚点错 |
| [gov-005](gov-005/notes.md) | 2 | 复杂表单 + textbox/shape | **FAIL** | 页 0"抵押人"区**渲染出肉眼可见实心黑块**;textbox-shape 的 paint/clip/fill 失效 |

3 PASS / 2 FAIL 的比例本身就足以判 NO-GO,但更关键的是**两类 FAIL 各不相同**,说明这不是个别样本的偶发问题,而是两条独立的实现缺口:

### 缺口 A:textbox/shape 的 paint 顺序
- 现场:gov-005 页 0 有空单元格错误地被填成实心黑块。
- 定位:textbox 背景 rect / clipPath / 默认 fill / 空内容序列化路径之一出错。
- 影响:任何包含 textbox 或复杂 shape 混排的表单样本都可能命中。
- 属性:**渲染正确性 bug**,不是像素对齐度问题。

### 缺口 B:表格 table-host 的垂直 anchor 累计
- 现场:gov-002 标题后的主表整体下沉 20.57 px。
- 定位:标题段结束到第一张表开始之间,paragraph spacing / section gap / table top margin 很可能被叠加了一次。
- 影响:标题 + 表格结构的样本(govt / edu 表单类大批)都会复现。

## 2. OW 侧 + baseline 审计推断(14 / 16)

见 [.delegate/v1-recon-ow-audit.md](../../.delegate/v1-recon-ow-audit.md)(Codex 产出)。按风险分级:

- **LOW(2)**:consulate-002, court-001 —— 几乎全绿,和 PASS 参考档相仿。
- **MID(6)**:bid-001, edu-001, edu-002, edu-005, edu-006, gov-003 —— 结构无硬伤,有字符级或亚像素偏移。
- **HIGH(6)**:bid-002, edu-003, edu-004(已验 ≈PASS,误判), gov-001, gov-002(已验 FAIL), gov-005(已验 FAIL)
  - 未实测的 HIGH:**edu-003**(一页表单,最大 dy=19.67 px,与 gov-002 同一量级 —— 几乎肯定命中缺口 B)。
  - 灾难级:**bid-002**(82 页)、**gov-001**(23 页,有固定 -80 px 系统偏移)—— 这一轮不追,但可以认为它们是缺口 A/B 的放大复现。

## 3. 为什么这两类缺口不能用"再打磨"解决

- 缺口 A 是**画错了**,不是画偏了 —— 属于产品质量底线问题,修复需要回到 textbox SVG 序列化层面逆向 WPS 的 paint order。
- 缺口 B 是**累计算错**,不是度量差 —— 单靠加减偏移量修不掉,需要重新对齐段间距/节间距/表前距的计算模型。
- 两类都不在 "line-breaker 再调一下" 或 "字宽表再对齐一下" 的射程里。

## 4. 下一步建议

按依赖先后:

1. **先修缺口 A(textbox paint)**:优先级最高,它同时阻塞 gov-005/edu-004/gov-001 类样本,而且是"用户一眼看见"的问题。
2. **再修缺口 B(table anchor)**:锁定 gov-002/edu-003 类一页表单,把修复在这两个样本上先收敛。
3. **修完重跑 shortlist**:至少 gov-005 / gov-002 / edu-003 三个样本都 PASS 后,再考虑对 bid-002 / gov-001 这类灾难级样本做一次冷启评估。
4. **字符级 geometry diff 扩展**:gov-004 的字符级 wrap 差是当前 diff 的盲区 —— 缺口 A/B 修完后,应该把这条也纳入 guard,否则 PASS 判准仍有漏网。

## 5. MEMORY 关联

- `feedback_geometry_diff_scope.md`(diff 只比较行矩形)—— 本次再次命中:gov-005 的黑块 diff 完全表达不出来,必须靠 live 对比。
- `project_gov004_cell_width.md`(OW cell 7.2 px 更窄)—— 本次 gov-004 实测已不可复现,可以认为 HEAD 已经修掉,但其它表格样本(gov-002 / edu-003)是否全面消除还没查。

## 6. 修复结果与遗留 blocker(2026-04-17 晚间,修正版)

### 缺口 A:cell shading fill 规范化 — **收敛**
- 根因:`w:shd w:fill="FFFFFF"` 在 table-mapper 里被直接带到 SVG,浏览器把不带 `#` 的 hex 当作非法 paint → 退化为黑色。
- 修复:`src/ooxml/wps/table-mapper.ts`(single line),和上下 `shadingForeColor` 字段的 `#${...}` 规范化对齐。加了回归测试。
- 验证:gov-005 页 0 黑块消失,最终 SVG 全部 `fill="#FFFFFF"`,无非法 `FFFFFF`。
- 状态:**A 收敛。**

### 缺口 B:line 垂直 metrics 不排除 SPACE/TAB — **部分收敛,下半表仍 open**
- 诊断:codex 的 anchor dig 把问题定位到 line-breaker `maxAscent/maxDescent` 的累计来源:gov-002 标题 3 行里一段大字号 SPACE 被纳入垂直 metrics,让 single-band 行被 snap 成 2 band,直接在标题后多吃了一格(20.80 px),后面整张主表一路顺势偏移 +20.57 px。
- 修复:`src/viewer/layout/line-breaker.ts`,累计 `maxAscent/maxDescent/maxMeasureAscent/maxMeasureDescent/textMaxAscent/textMaxDescent` 时跳过 plain SPACE/TAB(不动 NBSP / 全角空格,保守)。
- 验证(fresh 重渲后 diff 复核):
  - gov-002 主表前半(标题 → 上半表 ~L4)的 +20.57 px 下沉消失,dy 落到 -0.22 ~ -0.23 px。
  - gov-002 下半表 `pos=493:94`(「以下由代办处填写...」起)仍 **未收敛**,`rect.top +31.42 px`、`baseline +32.26 px`;`pos=588/593` baseline +30.72 px。
- 状态:**B 只修了一半。下半表 drift 仍为 open blocker,根因待定**(疑似第二处大字号 SPACE/TAB,或 section/paragraph 间另一条 pitch 累积路径)。

### "缺口 C(x 轴 150~190 px)" — **撤回,评估口径误读**
- 之前写成 block-level x drift 是错的。根因如下:
  - geometry capture 里 `TableLine.rect.left` 两边口径不同:WPS = glyph 绝对左边界;OW = cell/line container 左边界。
  - 这让 `rect.left` 在很多表行上差 150 ~ 190 px。**但 `diff-geometry-snapshots.ts` 只比较 line rect.top/bottom 和 baseline,不比 rect.left**,所以 diff 报告里 **从未有** 150+ px 的 "x drift"。
  - codex 的 dig 报告是用 `rect.left` 直接做减法得出的数字,我照搬进 V1-DECISION 是错的。
- fresh diff 再跑一遍 gov-005 / gov-002 / edu-003 后,`glyphGroups[*].x` 最大残留:
  - gov-005 p1 pos=849:`-80.60 px`(一条只含 `\r` 的空行,两边 `\r` 的 x 本来就没对齐意义,视觉不可见)
  - gov-005 p0 pos=1123:`~20 px`(textbox 内 positioned table,本来就是 V1 灾难级)
  - edu-003 p0 pos=155:`-172.30 px`(带大量前导空格的右对齐签章行 — 右对齐后首个非空格内容基本对齐,视觉上不是列位漂;但 space advance 口径差 WPS ~3.5 vs OW ~7 px 本身是个独立的 space-metrics 小 bug,不是 block drift)
- 状态:**C 作为 block-level blocker 撤回**。残留属于评估层噪声 + 空格 advance 小差异,不属于"用户一眼错位"。

### 受益样本现状
- gov-005:A 黑块消失;`\r` 空行和 textbox 里有数字级 x 残留,不可见。
- gov-002:前半表 dy 亚像素;下半表 +31 ~ +32 px **仍 FAIL**。
- edu-003:fresh OW 和 stale 字节一致(尚未真重跑),真实状态待二次 export 复核。
- gov-004 / consulate-001:A/B 修前已 PASS,不受影响。
- bid-002 / gov-001:未实测,维持灾难级标记。

### V1 判定
- **仍然 NO-GO。**
- 当前唯一 open block-level blocker:**gov-002 下半表 B-残留 +31 ~ +32 px**。
- 建议下一步(按成本排):
  1. 挖 gov-002 pos=493 为什么没吃到 B 修复(是 line-breaker 的另一条累积路径,还是 pos=493 前又有一个大字号 SPACE/TAB 没被 cover?)
  2. edu-003 做真 fresh re-export,确认 B 在 edu-003 上的实际效果
  3. 如果 1+2 闭环,再评估 V1 → GO(或 conditional GO)

## 7. 修复结果(2026-04-17 晚二轮)

### 缺口 B 下半表残留 —— **收敛**
- dig 报告:[`.delegate/dig-gov002-B-pos493.md`](../../.delegate/dig-gov002-B-pos493.md)
- 根因:`pos=413`「收件人地址」段尾 `FULL_WIDTH_SPACE`(U+3000)被 OW 允许作为断行点,拆出一条 WPS 没有的 `pos=483 len=9` 纯空白 TableLine;该空白行 fallback 到 para-mark 宋体 18.67 px,`measureAscent+Descent ≈ 20.90 > 20.8` 一条 grid band,于是被 `snapToGrid` 拉成 **2 bands = 41.6 px**,把 `pos=493` 起整段推 +31.42 px。
- 修复:`src/viewer/layout/line-breaker.ts` 把 `FULL_WIDTH_SPACE` 纳入:
  1. `isTrailingSpaceLike` → `canSpaceExceed` 路径(允许尾部全角空格超宽不换行)
  2. `break opportunity` 记录(与 SPACE/TAB 对齐)
- 验证(fresh baseline):
  - `line|493:94` rect.top +31.42 → **-1.56**
  - `line|588:5` / `line|593:5` rect.top +30.08 → **-2.89**
  - `line|598:1` +30.08 → 同级收敛
  - gov-002 OW 结构上不再存在 `pos=483` 的 phantom blank TableLine
  - `bun test src/viewer/layout/line-breaker` —— 无新增回归(仅 Wingdings 2 checkbox 旧红,与本改无关)
- 状态:**B 下半表收敛。**

### 遗留 residuals(非 blocker,量级 ≤ 3 px)
- gov-002 `pos=298` 取件方式行 line height 仍 +2.97 px(Wingdings 2 / `□` symbol vertical metrics 偏大)— follow-up。
- gov-002 `pos=103` 上半表仍有 charGeometry x 细项残留(-5 px 量级),不是 block-level。
- edu-003:最大残留是 `line|249:1|TextLine` baseline -15.44 px(非 B 模式),另算。
- gov-005:最大残留是 page 1 两条 TableLine baseline -10.23 px,非 B 模式,另算。

### V1 再判定
- A / B 两条 block-level blocker 现均已收敛。
- 剩下的都是 ≤ ~15 px 的字符级 / symbol-metrics / 亚像素残留,属于 "再打磨" 射程。
- 建议:**conditional GO**,前提是 dashboard 层把 gov-002 `+2.97 px`、edu-003 `-15.44 px`、gov-005 `-10.23 px` 三条作为 follow-up ticket 立即跟进,并且 bid-002 / gov-001 灾难级样本继续维持 out-of-scope。

## 8. Phase 1 + 缺口 D/E/F(2026-04-17 ~ 2026-04-18)

### Phase 1 live 覆盖(14/16 样本)
- 判决矩阵见 [`.delegate/phase1-live-summary.md`](../../.delegate/phase1-live-summary.md):3 PASS / 10 ≈PASS / 1 FAIL(gov-003)/ 2 灾难级(bid-002 / gov-001,continued out-of-scope)
- 新暴露两个缺口家族:
  - **D** text-pack / trailing whitespace(gov-003 主宰,edu-001 / edu-006 / bid-001 旁)
  - **E** table-cell usable width(edu-005 / court-001 零散)

### 缺口 D — 已部分收敛
- dig: [`.delegate/dig-D-text-pack-trailing-ws.md`](../../.delegate/dig-D-text-pack-trailing-ws.md)
- **已 apply**:`src/viewer/render/svg-page-renderer.ts` suppress line-tail whitespace `<text>`(带下划线时只保留 underline 装饰);98 renderer + export 测试全过。对 WPS live DOM 收敛 `选号：` 行 21 个 trailing space。
- **已撤回**:`src/viewer/debug/export-geometry-snapshot.ts` trim trailing whitespace glyphGroups,因为 `sample.geometry.wps.json` 基线保留这些 group(内部 snapshot 与 live DOM 不同语义);批量回归过大(bid-002 / gov-002 / gov-004 / gov-005 / edu-003 全面恶化),revert。

### 缺口 E/F — 根因定性,未 apply
- dig: [`.delegate/dig-E-trailing-space-width.md`](../../.delegate/dig-E-trailing-space-width.md) + [`.delegate/dig-F-space-width-gating.md`](../../.delegate/dig-F-space-width-gating.md)
- **真因**:不是 trailing pack,而是 **space width resolution 本身**。`src/viewer/layout/line-breaker.ts:1234-1238` 对 `SPACE` 一律覆写为 `font.sizePx * 0.5`,WPS 只在特定运行时 gate 下才走 `setFixedWidth(size/2)`,其余分支保留 raw font 测宽。
- **WPS gate**(`app-ready-common.5fec8cd2.chunk.en-US.js:28263-28278` `whiteSpaceMeasurer.measureChars`):`bDiffSBMB && (bAppIsFELanguage || bUseFELayout || bDefaultFEFontIsCJKFont) && !betweenWestWriteLetters && !bWordWrap`。
- **卡点**:OW 没有 plumb `bAppIsFELanguage`、`bUseFELayout`(已在 settings-reader,但 document-generator 没映射到 `WpsSettings`)、`bDefaultFEFontIsCJKFont`、runtime `bDiffSBMB`。缺少这些信号,任何 "窄 gate" 仍可能误伤 bid-001 / bid-002(memory `feedback_space_width_hardcode.md`:裸 measurer 全局撤回会放大 ~8000 charGeometry)。
- **量级**:gov-003 `选号：` 行 21 个 trailing space 每格 OW 8.33 vs WPS 3.67,累计 ~98 px 漂移。其余样本最大差值 7.28 px(edu-003),往下迅速衰减。
- **下一步**:
  1. ✅ (2026-04-17) 把 `useFELayout` 从 `doc.settings.raw` 继续映射进 `WpsSettings`(`src/ooxml/wps/types.ts:679-688` + `src/ooxml/wps/document-generator.ts:582`)。`LayoutDocument.settings` 消费路径后面接;目前仅数据面 plumb,无行为变化,测试 43/43 过。
  2. ✅ (2026-04-17) `bDiffSBMB` runtime 反相:`src/ooxml/wps/document-generator.ts:581-584` 改为 `settings.bDiffSBMB = raw["balanceSingleByteDoubleByteWidth"] !== true`,对齐 WPS `g.bDiffSBMB = !this.doc.settings.getDiffSBMB()`(decompiled `app-ready-common.5fec8cd2.chunk.en-US.js:29012`)。gov-003 settings 无 `<w:balanceSingleByteDoubleByteWidth/>`,runtime `bDiffSBMB=true`,符合 WPS gate 前置条件。无下游读取点,行为中性。
  3. ⏸ 窄 gate 暂缓 — **Heuristic A (prev-or-next SPACE skip) 实测回归**([`.delegate/dig-G-space-gate-contradiction.md`](../../.delegate/dig-G-space-gate-contradiction.md) §经验验证)。apply 后 gov-003 charGeom 19→8 改善,但 bid-002 / gov-001 / court-001 / gov-004 / edu-005 等 15 个样本合计新增 **9107 个 charGeom 回归**,总 charGeom 5138→14245。已 revert。根因仍是 WPS `whiteSpaceMeasurer.measureChars` 入口 `1 == a.len`,但 "consecutive SPACE" 不是 WPS `a.len > 1` 的真实条件。下一轮要查:(a) WPS 实际的 glyph grouping 规则(run-split 阶段,`splitRun`/`buildGlyphs`);(b) OW 的 `measureChar(' ', font)` 是否等于 WPS `normalCharMeasurer._measureChar` 的 raw 值 — 若不等,Heuristic A 崩的真因可能是 raw 宽度本身偏差。原 gate 层 signals(bAppIsFELanguage / bDefaultFEFontIsCJKFont)仍待 plumb:
     - para-level `bWordWrap`(`w:wordWrap` — 当前 OW 仅在 `papx` 里接,但没进 layout 时 per-para 上下文)
     - per-char `betweenWestWriteLetters2(a, o)`(取上下文 run 的字符类做判定)
     在这两项 plumb 前 apply gate 会走 "要么全 0.5em 要么全 raw" 的二选一,memory `feedback_space_width_hardcode.md` 已警告裸 measurer 批量放大 ~8000 charGeometry 回归,风险不对称。
     建议顺序:先 plumb `bWordWrap`(单信号、纯数据);再看 `betweenWestWriteLetters2` 是否能在 line-breaker 已有的 `runClass` / `prevClass` 推导;最后再 apply narrow gate,并用 `batch-geometry-diff` 在 bid-001 / bid-002 / gov-003 三点观察。

### V1 再判定(2026-04-18)
- gov-003 block-level FAIL(~98 px 漂移)**未收**,需要 E/F 路径。
- 其余 13 个样本保持 Phase 1 判决(3 PASS / 10 ≈PASS)。
- 建议:**conditional GO 维持**,把 gov-003 和 bid-002 / gov-001 一并挂 out-of-scope,或等 E/F 后再转 full GO。
