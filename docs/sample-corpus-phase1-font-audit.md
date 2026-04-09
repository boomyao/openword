# Phase 1 Font Audit

这份文档记录 `corpus/phase1` 首批 10 份中文样本在当前主路径上的字体审计结果，目标是把字体对齐从“单文件修补”切成“样本集回归”。

## 审计入口

运行：

```bash
bun tools/audit-corpus-fonts.ts
```

脚本会输出每份样本的：

- `summary`
- `requestedFonts`
- `fontMappings`
- `resolvedFamilies`

其中 `fontMappings.strategy` 会把每个 family 标成：

- `remote`
  - 已确认走 WPS 公共字体仓库
- `local-canonical`
  - 已被收敛到确定的本地 canonical family，但不是公共字体仓库直连
- `system`
  - 当前按 WPS 风格保留为系统字体，不视为缺失映射
- `unresolved`
  - 还没有明确策略，才是下一步真正要追的对象

当前 phase1 的预期是：

- `summary.unresolvedInUse` 为空
  - 代表样本里已经没有“既未对齐、又实际落到页面”的 active family

## 本轮已收敛的映射

这一轮把高频但此前未 canonical 化的 sans 族补进了主路径：

- `等线` / `DengXian` / `等线 Light` / `DengXian Light` → `汉仪中等线KW`
- `微软雅黑` / `Microsoft YaHei` / `微软雅黑 Light` / `Microsoft YaHei Light` → `汉仪旗黑KW 55S`

已有映射继续保留：

- `宋体` / `SimSun` → `华文宋体`
- `仿宋` / `仿宋_GB2312` → `汉仪仿宋KW`
- `楷体` / `楷体_GB2312` → `汉仪楷体KW`
- `Wingdings*` / `Webdings` → `Kingsoft Confetti`

## 当前样本结果

### 当前总览

- `summary.unresolvedInUse = []`
- 也就是说，phase1 当前没有 active unresolved font family
- 剩下的 `方正舒体` 只出现在请求清单里，但在当前法院样本里 `used=0`

### 重点样本

- `corpus-bid-001-procurement-needs-survey-template.docx`
  - `等线` 与 `等线 Light` 已切到 `汉仪中等线KW`
  - 当前主 resolved family：`华文宋体`、`汉仪中等线KW`

- `corpus-edu-001-general-document-format.docx`
  - `等线` 与 `等线 Light` 已切到 `汉仪中等线KW`
  - 主 resolved family：`汉仪仿宋KW`、`Times New Roman`、`冬青黑体简体中文`、`方正小标宋简体`、`汉仪楷体KW`

- `corpus-edu-002-speech-template.docx`
  - `等线` 与 `等线 Light` 已切到 `汉仪中等线KW`
  - 主 resolved family：`Times New Roman`、`冬青黑体简体中文`、`汉仪仿宋KW`、`方正小标宋简体`、`汉仪楷体KW`

- `corpus-edu-004-safety-board-template.docx`
  - `微软雅黑` 已切到 `汉仪旗黑KW 55S`
  - 主 resolved family：`汉仪仿宋KW`、`汉仪旗黑KW 55S`

## 仍待处理的点

- `方正舒体`
  - 当前出现在 `corpus-court-001-guarantee-insurance-complaint.docx`
  - reverse 里存在 `方正舒体 -> FZShuTi` 线索，但当前 WPS 公共字体清单没有可直接下载的 `方正舒体` family
  - 这条需要继续确认 WPS Web 在 macOS 上到底走本地字体、私有 CDN，还是别的 fallback

- 西文字体
  - `Calibri`、`Calibri Light`、`Cambria`、`Times New Roman`
  - 当前在审计里会被标成 `system`
  - reverse 没有给出它们到 WPS 公共中文字体的 remap 依据，所以现在不把它们算作缺失映射
  - 是否需要进一步向 WPS 的西文字体策略靠拢，后续要结合更多样本和实际 WPS 页面实测再收

## 使用建议

以后字体相关改动至少回归这几份样本：

- `corpus-bid-001-procurement-needs-survey-template.docx`
- `corpus-edu-001-general-document-format.docx`
- `corpus-edu-002-speech-template.docx`
- `corpus-edu-004-safety-board-template.docx`
- `corpus-court-001-guarantee-insurance-complaint.docx`
