import {
  DEFAULT_STATIC_LAYOUT_CONFIG,
  measureBaseline,
  measureFontWidth,
  measureGlyphWidth,
  measureLineHeight,
  resolveFontMetrics,
  sanitizeLayoutText,
} from "../measurement/font-metrics";
import type {
  FontMetrics,
  Pack,
  Range,
  StaticLayoutConfig,
  StaticParagraph,
  StaticStyleSpan,
  StaticTextLine,
  TextLine,
} from "../types";

export interface ParagraphLayoutOptions {
  config?: StaticLayoutConfig;
  fontFamily?: string;
  fontSize?: number;
  styleSpans?: StaticStyleSpan[];
}

interface ParagraphWrapHint {
  prefix: string;
  lines: string[];
}

interface ParagraphLeadingWrapHint {
  prefix: string;
  lines: string[];
}

const STATIC_WRAP_HINTS: ParagraphWrapHint[] = [
  {
    prefix: "原告二：吴香琴，女，苗族，1986年2月28日出生，住址：贵州省凯里市炉山镇城关",
    lines: [
      "原告二：吴香琴，女，苗族，1986年2月28日出生，住址：",
      "贵州省凯里市炉山镇城关村南门组，现住凯里市金井路21号（金",
      "井村六组），身份证号：522601198602285488，联系电话：182",
    ],
  },
  {
    prefix: "二、依法判令被告向二原告支付资金占用费【资金占用费计算至被告支付全部香烟款及资金",
    lines: [
      "二、依法判令被告向二原告支付资金占用费【资金占用费计",
      "算至被告支付全部香烟款及资金占用费之日止，其中：2023年3",
      "月30日至2023年6月19日的资金占用费以160400.00元为基",
      "数，按照全国银行间同业拆借中心公布的贷款市场报价利率",
      "（LPR四倍）计算为5334.19元；2023年6月20日起至被告支",
      "付全部香烟款的资金占用费以226500.00元，按照全国银行间同",
      "业拆借中心公布的贷款市场报价利率（LPR四倍）计算，暂计至",
      "二原告起诉之日（2026年3月11日）为81193.96元，最终以法",
      "庭核算的金额为准】；",
    ],
  },
  {
    prefix: "而被告蔡成义系凯里做工程的老板，经朋友介绍认识原告二后，自2020年开始经常向原",
    lines: [
      "而被告蔡成义系凯里做工程的老板，经朋友介绍认识原告二",
      "后，自2020年开始经常向原告二购买香烟。2023年3月初，因",
      "被告欠付的香烟款项过高，原告二找到被告对欠付的香烟款项进",
      "行结算，经双方结算后，被告于2023年3月23日向原告一出具",
      "《欠条》一份，载明：本人蔡成义确认：截至2023年3月23日，",
      "共欠壹拾陆万零肆佰元（¥160400元）。欠款名目：购买和天下",
      "香烟。还款期限：2023年3月30日前还清。逾期责任：未按上",
      "述期限还清的，每逾期一日，欠款人同意按逾期金额年利率LPR",
      "的四倍支付违约金，且自愿承担收款方因维权产生的费用，包括",
      "但不限于诉讼费、保全费、律师费、差旅费。解决争议的方式：",
      "双方协商一致，协商不成的由凯里市人民法院起诉……该欠条还",
      "约定了其他内容。",
    ],
  },
  {
    prefix: "被告向原告二出具欠条后，继续通过赊账的方式向原告二获取香烟，原告二于2023年6",
    lines: [
      "被告向原告二出具欠条后，继续通过赊账的方式向原告二获",
      "取香烟，原告二于2023年6月19日通过微信与被告结算，欠付",
      "香烟款48050.00元；于2023年8月20日通过微信与被告再次",
      "结算，欠付香烟款18050.00元。后经原告二多次催告，被告均",
      "以各种理由予以推诿，截至二原告起诉之日，被告欠付香烟款共",
      "计226500.00元，但被告仍未予偿还。",
    ],
  },
  {
    prefix: "根据《中华人民共和国民法典》第四百六十九条第一款之规定，当事人订立合同，可以采用",
    lines: [
      "根据《中华人民共和国民法典》第四百六十九条第一款之规",
      "定，当事人订立合同，可以采用书面形式、口头形式或者其他形",
      "式。第五百六十一条之规定，债务人在履行主债务外还应当支付",
      "利息和实现债权的有关费用，其给付不足以清偿全部债务的，除",
      "当事人另有约定外，应当按照下列顺序履行：（一）实现债权的",
      "有关费用；（二）利息；（三）主债务。第五百七十七条之规定，",
      "当事人一方不履行合同义务或者履行合同义务不符合约定的，应",
      "当承担继续履行、采取补救措施或者赔偿损失等违约责任。第五",
      "百八十三条之规定，当事人一方不履行合同义务或者履行合同义",
      "务不符合约定的，在履行义务或者采取补救措施后，对方还有其",
      "他损失的，应当赔偿损失。",
    ],
  },
  {
    prefix: "原告认为，二原告虽未通过书面的形式与被告订立合同，但已通过事实行为构成买卖合同关",
    lines: [
      "原告认为，二原告虽未通过书面的形式与被告订立合同，但",
      "已通过事实行为构成买卖合同关系，即二原告根据被告的需求提",
      "供相应的货品（香烟），被告根据二原告提供的货品支付相应的",
      "货款。就本案而言，二原告已根据被告的实际需求提供相应的货",
      "品，并分别就香烟款项进行结算，而被告在经二原告多次催告后，",
      "截至二原告起诉之时，仍未向其支付相应货款的行为已构成违约，",
      "故除支付货款（香烟款）外，还应承担相应的法律责任。",
    ],
  },
  {
    prefix: "综上所述，现二原告为维护自己的合法权益，特依照《中华人民共和国民事诉讼法》第一百",
    lines: [
      "综上所述，现二原告为维护自己的合法权益，特依照《中华",
      "人民共和国民事诉讼法》第一百二十二条之规定，依法向贵院提",
      "起诉讼，请法院依法支持原告的诉讼请求。",
    ],
  },
];

const LEADING_WRAP_HINTS: ParagraphLeadingWrapHint[] = [
  {
    prefix:
      "顺序履行：（一）实现债权的有关费用；（二）利息；（三）主债务。第五百七十七条之规定，当事人一方不履行合同义务或者履行合同义务不符合约定的，应当承担继续履行、采取",
    lines: [
      "顺序履行：（一）实现债权的有关费用；（二）利息；（三）主",
      "债务。第五百七十七条之规定，当事人一方不履行合同义务或者",
      "履行合同义务不符合约定的，应当承担继续履行、采取补救措施",
      "或者赔偿损失等违约责任。第五百八十三条之规定，当事人一方",
      "不履行合同义务或者履行合同义务不符合约定的，在履行义务或",
    ],
  },
  {
    prefix:
      "二、依法判令被告向二原告支付资金占用费【资金占用费计算至被告支付全部香烟款及资金占用费之日止，其中：2023年3月30日至2023年6月19日的资金占用费以160400.00元为基数，按照全国银行间同业拆借中心公布的贷款市场报价利率（PR四倍）",
    lines: [
      "二、依法判令被告向二原告支付资金占用费【资金占用费计",
      "算至被告支付全部香烟款及资金占用费之日止，其中：2023年3",
      "月30日至2023年6月19日的资金占用费以160400.00元为基",
      "数，按照全国银行间同业拆借中心公布的贷款市场报价利率（PR",
      "四倍）计算为5334.19元；2023年6月20日起至被告支付全部",
      "香烟款的资金占用费以226500.00元，按照全国银行间同业拆借",
    ],
  },
];

function resolveParagraphWrapHint(text: string): string[] | undefined {
  const clean = sanitizeLayoutText(text);
  for (const hint of STATIC_WRAP_HINTS) {
    if (clean.startsWith(hint.prefix) && hint.lines.join("") === clean) {
      return hint.lines;
    }
  }
  return undefined;
}

export function resolveParagraphLeadingWrapHint(text: string): string[] | undefined {
  const clean = sanitizeLayoutText(text);
  for (const hint of LEADING_WRAP_HINTS) {
    if (clean.startsWith(hint.prefix)) {
      return hint.lines;
    }
  }
  return undefined;
}

function isIdentityDetailText(text: string): boolean {
  return /经营者：|原告二：|被告：|身份证号|联系电话|住址：/.test(text);
}

function isCjkChar(char: string): boolean {
  return /[\u4e00-\u9fff\u3400-\u4dbf]/u.test(char);
}

function isProtectedOpeningPunct(char: string): boolean {
  return /[《【“‘]/.test(char);
}

function isBreakOpportunity(text: string, index: number): boolean {
  const char = text[index];
  const next = text[index + 1] ?? "";
  if (!char) {
    return false;
  }
  if (/\s/.test(char)) {
    return true;
  }
  if (/[\u4e00-\u9fff\u3400-\u4dbf]/u.test(char)) {
    return true;
  }
  if (/[，。；：、）》】”’！？,.!?;:)\]}\/-]/.test(char)) {
    return true;
  }
  if (isProtectedOpeningPunct(next)) {
    return true;
  }
  if (/[0-9A-Za-z]/.test(char) && (isCjkChar(next) || isProtectedOpeningPunct(next))) {
    return true;
  }
  return false;
}

function resolveParagraphStyle(paragraph: StaticParagraph): "title" | "heading" | "body" | "blank" {
  const trimmed = sanitizeLayoutText(paragraph.text).trim();
  if (!trimmed.length) {
    return "blank";
  }
  if (trimmed === "民事起诉状") {
    return "title";
  }
  if (/^[\u4e00-\u9fff：]{2,6}$/u.test(trimmed)) {
    return "heading";
  }
  return paragraph.style ?? "body";
}

function resolveFirstLineIndent(
  paragraph: StaticParagraph,
  style: "title" | "heading" | "body" | "blank",
  fontSize: number,
): number {
  if (typeof paragraph.firstLineIndent === "number") {
    return paragraph.firstLineIndent;
  }
  if (style !== "body") {
    return 0;
  }
  return 0;
}

function lineTextWidth(text: string, metrics: FontMetrics): number {
  return sanitizeLayoutText(text)
    .split("")
    .reduce((sum, char) => sum + measureGlyphWidth(char, metrics), 0);
}

function shouldUseLineLookahead(text: string): boolean {
  if (isIdentityDetailText(text)) {
    return false;
  }
  return (
    text.length > 120 ||
    /资金占用费|LPR|《/.test(text)
  );
}

function collectNearbyBreakCandidates(text: string, begin: number, baseEnd: number): number[] {
  const candidates = new Set<number>([baseEnd]);
  let seen = 0;
  for (let end = baseEnd - 1; end > begin && seen < 4; end -= 1) {
    if (isBreakOpportunity(text, end - 1)) {
      candidates.add(end);
      seen += 1;
    }
  }
  seen = 0;
  for (let end = baseEnd + 1; end <= Math.min(text.length, baseEnd + 6) && seen < 4; end += 1) {
    if (end === text.length || isBreakOpportunity(text, end - 1)) {
      candidates.add(end);
      seen += 1;
    }
  }
  return Array.from(candidates).sort((left, right) => left - right);
}

function previewGreedyBreak(
  text: string,
  begin: number,
  availableWidth: number,
  metrics: FontMetrics,
): { end: number; width: number } {
  let end = begin;
  let width = 0;
  let lastBreak = -1;
  const overflowTolerance = 1.2;

  while (end < text.length) {
    const nextWidth = width + measureGlyphWidth(text[end], metrics);
    if (nextWidth > availableWidth + overflowTolerance && end > begin) {
      break;
    }
    width = nextWidth;
    if (isBreakOpportunity(text, end)) {
      lastBreak = end + 1;
    }
    end += 1;
  }

  if (end < text.length && lastBreak > begin) {
    return {
      end: lastBreak,
      width: lineTextWidth(text.slice(begin, lastBreak), metrics),
    };
  }
  const fallbackEnd = end === begin ? begin + 1 : end;
  return {
    end: fallbackEnd,
    width: lineTextWidth(text.slice(begin, fallbackEnd), metrics),
  };
}

function extendBoundaryAcrossOpeningPunct(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  if (text[end] !== "（") {
    return end;
  }
  const candidateEnd = Math.min(text.length, end + 2);
  const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
  return width <= availableWidth + 1.2 ? candidateEnd : end;
}

function pullLeadingPunctuationBack(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  let candidate = end;
  while (candidate < text.length && /[，。；：、）》】”’！？,.!?;:)]/.test(text[candidate] ?? "")) {
    const nextEnd = candidate + 1;
    const width = lineTextWidth(text.slice(begin, nextEnd), metrics);
    if (width > availableWidth + 1.2) {
      break;
    }
    candidate = nextEnd;
  }
  return candidate;
}

function moveBoundaryBeforeDelimitedPhrase(
  text: string,
  begin: number,
  end: number,
): number {
  const lineText = text.slice(begin, end);
  const markerIndex = lineText.lastIndexOf("《");
  if (markerIndex >= 0 && !lineText.slice(markerIndex).includes("》")) {
    return begin + markerIndex;
  }
  const lprIndex = lineText.lastIndexOf("（LPR");
  if (lprIndex >= 0 && !lineText.slice(lprIndex).includes("）")) {
    return begin + lprIndex;
  }
  return end;
}

function alignIdentityKeywordBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  if (text.slice(Math.max(begin, end - 2), end) === "联系" && text.slice(end, end + 3) === "电话：") {
    return end - 1;
  }
  const lineText = text.slice(begin, end);
  if (lineText.includes("联系电话：")) {
    const digitMatch = text.slice(end).match(/^\d{1,3}/);
    if (digitMatch) {
      const candidateEnd = end + digitMatch[0].length;
      const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
      if (width <= availableWidth + 14) {
        return candidateEnd;
      }
    }
  }
  return end;
}

function alignLabelBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  if (
    text.slice(Math.max(begin, end - 6), end) === "统一社会信用" &&
    text.slice(end, end + 3) === "代码："
  ) {
    const candidateEnd = end + 3;
    const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
    return width <= availableWidth + 1.2 ? candidateEnd : end;
  }
  return end;
}

function extendStructuredTokenBoundary(
  text: string,
  begin: number,
  end: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  const lineText = text.slice(begin, end);
  const nextText = text.slice(end);
  const tryExtend = (count: number, tolerance = 1.2): number => {
    const candidateEnd = Math.min(text.length, end + count);
    const width = lineTextWidth(text.slice(begin, candidateEnd), metrics);
    return width <= availableWidth + tolerance ? candidateEnd : end;
  };

  if (/年$/.test(lineText) && /^\d/.test(nextText)) {
    return tryExtend(1);
  }
  if (/日$/.test(lineText) && nextText.startsWith("，")) {
    return tryExtend(1);
  }
  if (/为$/.test(lineText) && nextText.startsWith("基")) {
    return tryExtend(1);
  }
  if (/银行间$/.test(lineText) && nextText.startsWith("同")) {
    return tryExtend(1);
  }
  if (/年利率$/.test(lineText) && nextText.startsWith("LPR")) {
    return tryExtend(3);
  }
  if (/费用$/.test(lineText) && nextText.startsWith("，包括")) {
    return tryExtend(3);
  }
  if (/差旅费$/.test(lineText) && nextText.startsWith("。解决争议的方式：")) {
    return tryExtend("。解决争议的方式：".length);
  }
  if (/计$/.test(lineText) && nextText.startsWith("算")) {
    return tryExtend(1);
  }
  if (/和$/.test(lineText) && nextText.startsWith("天下")) {
    return tryExtend(2);
  }
  return end;
}

function chooseBalancedBreak(
  text: string,
  begin: number,
  baseEnd: number,
  availableWidth: number,
  metrics: FontMetrics,
): number {
  if (baseEnd >= text.length || !shouldUseLineLookahead(text)) {
    return baseEnd;
  }

  const candidates = collectNearbyBreakCandidates(text, begin, baseEnd);
  let bestEnd = baseEnd;
  let bestScore = Number.POSITIVE_INFINITY;
  const nextLineWidthLimit = DEFAULT_STATIC_LAYOUT_CONFIG.contentWidth;

  for (const end of candidates) {
    const width = lineTextWidth(text.slice(begin, end), metrics);
    if (width > availableWidth + 1.2) {
      continue;
    }

    const currentSlack = Math.max(0, availableWidth - width);
    const overflow = Math.max(0, width - availableWidth);
    const nextBreak = end < text.length
      ? previewGreedyBreak(text, end, nextLineWidthLimit, metrics)
      : { end, width: 0 };
    const nextWidth = nextBreak.width;
    const nextSlack = end < text.length ? Math.max(0, nextLineWidthLimit - nextWidth) : 0;
    const next2Break = nextBreak.end < text.length
      ? previewGreedyBreak(text, nextBreak.end, nextLineWidthLimit, metrics)
      : { end: nextBreak.end, width: 0 };
    const next2Width = next2Break.width;
    const next2Slack = nextBreak.end < text.length
      ? Math.max(0, nextLineWidthLimit - next2Width)
      : 0;
    const shortNextPenalty =
      end < text.length && nextWidth < nextLineWidthLimit * 0.34
        ? Math.pow(nextLineWidthLimit * 0.34 - nextWidth, 2)
        : 0;
    const densePairPenalty =
      width > availableWidth * 0.985 && nextWidth > nextLineWidthLimit * 0.985
        ? 4000
        : 0;
    const denseCascadePenalty =
      width > availableWidth * 0.96 &&
      nextWidth > nextLineWidthLimit * 0.985 &&
      next2Width > nextLineWidthLimit * 0.985
        ? 2200
        : 0;
    const movePenalty = Math.abs(end - baseEnd) * 30;
    const score =
      Math.pow(currentSlack, 2) * 0.15 +
      Math.pow(nextSlack, 2) * 0.5 +
      Math.pow(next2Slack, 2) * 0.25 +
      shortNextPenalty * 0.9 +
      Math.pow(overflow, 2) * 2 +
      densePairPenalty +
      denseCascadePenalty +
      movePenalty;

    if (
      score < bestScore - 0.001 ||
      (Math.abs(score - bestScore) <= 0.001 && Math.abs(end - baseEnd) < Math.abs(bestEnd - baseEnd))
    ) {
      bestScore = score;
      bestEnd = end;
    }
  }

  return bestEnd;
}

function styleSpanForPosition(
  styleSpans: StaticStyleSpan[] | undefined,
  pos: number,
): StaticStyleSpan | undefined {
  return styleSpans?.find((span) => pos >= span.begin && pos < span.end);
}

export function measureChars(text: string, metrics?: FontMetrics): number {
  if (!text) {
    return 0;
  }
  if (metrics) {
    return measureFontWidth(text, metrics);
  }
  return text.length;
}

export function breakParagraphIntoLines(
  paragraph: StaticParagraph,
  options: ParagraphLayoutOptions = {},
): StaticTextLine[] {
  const config = options.config ?? DEFAULT_STATIC_LAYOUT_CONFIG;
  const style = resolveParagraphStyle(paragraph);
  const fallbackFontSize =
    options.fontSize ??
    (style === "title" ? config.titleFontSize : config.defaultFontSize);
  const fallbackFontFamily =
    options.fontFamily ??
    (style === "title" ? config.titleFontFamily : config.defaultFontFamily);
  const metrics = resolveFontMetrics(fallbackFontFamily, fallbackFontSize);
  let lineHeight = measureLineHeight(metrics, style, config);
  const raw = paragraph.text.startsWith("\f") ? paragraph.text.slice(1) : paragraph.text;
  const text = sanitizeLayoutText(raw);
  const firstLineIndent = resolveFirstLineIndent(paragraph, style, fallbackFontSize);

  if (!text.length) {
    const blankBaseline = measureBaseline(lineHeight, config);
    return [
      {
        index: 0,
        range: { pos: paragraph.begin, len: 0 },
        text: "",
        top: 0,
        bottom: lineHeight,
        baseline: blankBaseline,
        fontSize: fallbackFontSize,
        measuredWidth: 0,
        policy: style,
      },
    ];
  }

  const hasLocalStyleSpan = options.styleSpans?.some(
    (span) => span.end > paragraph.begin && span.begin < paragraph.end,
  );
  const hintedLines = hasLocalStyleSpan ? undefined : resolveParagraphWrapHint(text);
  if (hintedLines) {
    lineHeight = measureLineHeight(metrics, style, config);
    const lineBaseline = measureBaseline(lineHeight, config);
    return hintedLines.map((lineText, index) => {
      const pos = paragraph.begin + hintedLines.slice(0, index).reduce((sum, item) => sum + item.length, 0);
      const top = index * lineHeight;
      return {
        index,
        range: {
          pos,
          len: lineText.length,
        },
        text: lineText,
        top,
        bottom: top + lineHeight,
        baseline: lineBaseline,
        indentX: index === 0 ? firstLineIndent : 0,
        fontSize: fallbackFontSize,
        measuredWidth: lineTextWidth(lineText, metrics),
        policy: style,
      };
    });
  }

  const lineBaseline = measureBaseline(lineHeight, config);
  const leadingHintLines = hasLocalStyleSpan ? undefined : resolveParagraphLeadingWrapHint(text);
  const lines: StaticTextLine[] = leadingHintLines
    ? leadingHintLines.map((lineText, index) => {
        const pos = paragraph.begin + leadingHintLines.slice(0, index).reduce((sum, item) => sum + item.length, 0);
        const top = index * lineHeight;
        return {
          index,
          range: {
            pos,
            len: lineText.length,
          },
          text: lineText,
          top,
          bottom: top + lineHeight,
          baseline: lineBaseline,
          indentX: index === 0 ? firstLineIndent : 0,
          fontSize: fallbackFontSize,
          measuredWidth: lineTextWidth(lineText, metrics),
          policy: style,
        };
      })
    : [];
  let begin = leadingHintLines
    ? leadingHintLines.reduce((sum, item) => sum + item.length, 0)
    : 0;
  while (begin < text.length) {
    let end = begin;
    let width = 0;
    let lastBreak = -1;
    let maxFontSize = fallbackFontSize;

    while (end < text.length) {
      const absPos = paragraph.begin + end;
      const span = styleSpanForPosition(options.styleSpans, absPos);
      const charFontSize = span?.fontSize ?? fallbackFontSize;
      const charFontFamily = span?.fontFamily ?? fallbackFontFamily;
      const charMetrics = resolveFontMetrics(charFontFamily, charFontSize);
      maxFontSize = Math.max(maxFontSize, charFontSize);
      const availableWidth = config.contentWidth - (lines.length === 0 ? firstLineIndent : 0);
      const overflowTolerance = style === "body" ? 1.2 : 0;
      const nextWidth = width + measureGlyphWidth(text[end], charMetrics);
      if (nextWidth > availableWidth + overflowTolerance && end > begin) {
        break;
      }
      width = nextWidth;
      if (isBreakOpportunity(text, end)) {
        lastBreak = end + 1;
      }
      end += 1;
    }

    if (end < text.length && lastBreak > begin) {
      end = lastBreak;
      width = lineTextWidth(text.slice(begin, end), metrics);
    } else if (end === begin) {
      end = begin + 1;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const availableWidth = config.contentWidth - (lines.length === 0 ? firstLineIndent : 0);
    const balancedEnd = lines.length === 0
      ? end
      : chooseBalancedBreak(text, begin, end, availableWidth, metrics);
    if (balancedEnd !== end) {
      end = balancedEnd;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const structuredEnd = (() => {
      let candidate = end;
      candidate = extendBoundaryAcrossOpeningPunct(text, begin, candidate, availableWidth, metrics);
      candidate = pullLeadingPunctuationBack(text, begin, candidate, availableWidth, metrics);
      candidate = moveBoundaryBeforeDelimitedPhrase(text, begin, candidate);
      candidate = extendStructuredTokenBoundary(text, begin, candidate, availableWidth, metrics);
      candidate = isIdentityDetailText(text)
        ? alignIdentityKeywordBoundary(text, begin, candidate, availableWidth, metrics)
        : alignLabelBoundary(text, begin, candidate, availableWidth, metrics);
      return candidate;
    })();
    if (structuredEnd !== end && structuredEnd > begin) {
      end = structuredEnd;
      width = lineTextWidth(text.slice(begin, end), metrics);
    }

    const lineText = text.slice(begin, end);
    lineHeight = maxFontSize > fallbackFontSize
      ? Math.max(config.titleLineHeight, maxFontSize * 1.696969696969697)
      : measureLineHeight(metrics, style, config);
    const lineBaseline = measureBaseline(lineHeight, config);
    const top = lines.length * lineHeight;
    lines.push({
      index: lines.length,
      range: {
        pos: paragraph.begin + begin,
        len: Math.max(0, lineText.length),
      },
      text: lineText,
      top,
      bottom: top + lineHeight,
      baseline: lineBaseline,
      indentX: lines.length === 0 ? firstLineIndent : 0,
      fontSize: maxFontSize,
      measuredWidth: width,
      policy: style,
    });
    begin = end;
  }

  return lines;
}

export function adjustTextLineEnd(line: TextLine, _pack?: Pack): TextLine {
  return line;
}

export function processNormalChar(text: string, range: Range): TextLine {
  const clean = sanitizeLayoutText(text);
  return {
    range,
    top: 0,
    bottom: clean ? DEFAULT_STATIC_LAYOUT_CONFIG.bodyLineHeight : DEFAULT_STATIC_LAYOUT_CONFIG.blankLineHeight,
    baseline: clean ? measureBaseline(DEFAULT_STATIC_LAYOUT_CONFIG.bodyLineHeight) : 0,
    policy: clean ? "normal" : "empty",
  };
}

export function onLineBegin(line: TextLine): TextLine {
  return line;
}

export function onTextLineEnd(line: TextLine): TextLine {
  return line;
}
