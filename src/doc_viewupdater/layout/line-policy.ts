import type { LayoutLinePolicy, LayoutLinePolicyName, StaticParagraph, StaticTextLine } from "../types";
import type { UpdatingLineFrame } from "./updating-line";

interface RuntimeLinePolicy extends LayoutLinePolicy {
  acceptUpdatingLine?(frame: UpdatingLineFrame): boolean;
  onCommitTextLine?(
    line: StaticTextLine,
    index: number,
    top: number,
  ): Partial<StaticTextLine> | void;
}

const SNIPPET_LINE_POLICY: RuntimeLinePolicy = {
  name: "snippet",
  allowBreak: true,
  acceptsParagraph(_paragraph: StaticParagraph) {
    return false;
  },
  acceptUpdatingLine(_frame: UpdatingLineFrame) {
    return true;
  },
};

const TABLE_LINE_POLICY: RuntimeLinePolicy = {
  name: "table",
  allowBreak: false,
  acceptsParagraph(_paragraph: StaticParagraph) {
    return false;
  },
  acceptUpdatingLine(frame: UpdatingLineFrame) {
    return frame.updatingLine.layoutType === "TableLine";
  },
};

const TEXT_LINE_POLICY: RuntimeLinePolicy = {
  name: "text",
  allowBreak: true,
  acceptsParagraph(_paragraph: StaticParagraph) {
    return true;
  },
  acceptUpdatingLine(_frame: UpdatingLineFrame) {
    return true;
  },
};

const LINE_POLICIES: RuntimeLinePolicy[] = [
  SNIPPET_LINE_POLICY,
  TABLE_LINE_POLICY,
  TEXT_LINE_POLICY,
];

export function makeLinePolicies(): LayoutLinePolicy[] {
  return LINE_POLICIES.map((policy) => ({ ...policy }));
}

export function resolveLinePolicy(
  paragraph: StaticParagraph,
  policies: LayoutLinePolicy[] = LINE_POLICIES,
): LayoutLinePolicy {
  return policies.find((policy) => policy.acceptsParagraph(paragraph)) ?? TEXT_LINE_POLICY;
}

function resolveCurrentLinePolicies(
  curPolicyNames: LayoutLinePolicyName[] = [],
  policies: RuntimeLinePolicy[] = LINE_POLICIES,
): RuntimeLinePolicy[] {
  if (!curPolicyNames.length) {
    return [TEXT_LINE_POLICY];
  }
  const selected = curPolicyNames
    .map((name) => policies.find((policy) => policy.name === name))
    .filter((policy): policy is RuntimeLinePolicy => Boolean(policy));
  return selected.length ? selected : [TEXT_LINE_POLICY];
}

export function acceptUpdatingLineByPolicies(
  curPolicyNames: LayoutLinePolicyName[] | undefined,
  frame: UpdatingLineFrame,
  policies: RuntimeLinePolicy[] = LINE_POLICIES,
): boolean {
  return resolveCurrentLinePolicies(curPolicyNames ?? [], policies).every(
    (policy) => policy.acceptUpdatingLine?.(frame) ?? true,
  );
}

export function onCommitTextLineByPolicies(
  curPolicyNames: LayoutLinePolicyName[] | undefined,
  line: StaticTextLine,
  index: number,
  top: number,
  policies: RuntimeLinePolicy[] = LINE_POLICIES,
): StaticTextLine {
  return resolveCurrentLinePolicies(curPolicyNames ?? [], policies).reduce<StaticTextLine>(
    (current, policy) => {
      const patch = policy.onCommitTextLine?.(current, index, top);
      return patch ? { ...current, ...patch } : current;
    },
    line,
  );
}
