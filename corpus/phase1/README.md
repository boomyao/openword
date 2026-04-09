# Phase 1 Corpus

这批样本是第一轮公开中文 `docx` 语料，目标是为 OpenWord 对齐 WPS Web/KDocs 建立一个可重复使用的基础回归集。

## 当前规模

- 10 份公开 `docx`
- 覆盖政府、公检法、高校、采购、领事表单
- 全部已完成本地下载
- 全部已通过 OOXML 基础结构校验

## 样本清单

- `corpus-gov-001-admin-inspection-format.docx`
  - 来源：无锡梁溪区政府
  - 原题：`行政检查文书基本格式文本（试行）`
- `corpus-court-001-guarantee-insurance-complaint.docx`
  - 来源：广东肇庆法院
  - 原题：`保证保险合同纠纷起诉状`
- `corpus-edu-001-general-document-format.docx`
  - 来源：浙江警察学院
  - 原题：`通用文件排版格式要求及模板`
- `corpus-edu-002-speech-template.docx`
  - 来源：浙江警察学院
  - 原题：`讲话稿模板`
- `corpus-bid-001-procurement-needs-survey-template.docx`
  - 来源：北京城市学院采购网
  - 原题：`采购需求调查报告（参考模板）`
- `corpus-gov-002-apostille-application-form.docx`
  - 来源：温州市外办
  - 原题：`附加证明书申请表`
- `corpus-consulate-001-notarial-common-forms.docx`
  - 来源：中国驻威廉斯塔德总领馆
  - 原题：`公证书常用表格及参考格式`
- `corpus-consulate-002-power-of-attorney-single.docx`
  - 来源：中国驻威廉斯塔德总领馆
  - 原题：`委托书（单人版）`
- `corpus-edu-003-sysu-document-processing-form.docx`
  - 来源：中山大学航空航天学院
  - 原题：`中山大学文件处理表`
- `corpus-edu-004-safety-board-template.docx`
  - 来源：中山大学材料学院
  - 原题：`公告栏安全员铭牌（模板）`

## 校验状态

- `file` 识别均为 `Microsoft Word 2007+`
- zip 结构校验均通过
- 每份文档都包含 `[Content_Types].xml` 和 `word/document.xml`

## 元数据

详细登记见：

- `/Users/boomyao/minipo/openword/docs/sample-corpus-phase1.csv`

后续建议：

- 在 WPS Web/KDocs 中逐份打开并补齐 `can_open_in_wps_web` 的实测截图或记录
- 在 OpenWord 中逐份跑一遍，补齐 `can_open_in_openword`
- 基于这 10 份样本建立批量 diff 基线
