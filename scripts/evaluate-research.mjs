import fs from "node:fs";
import path from "node:path";

const repoRoot = process.cwd();
const dossierPath = path.join(repoRoot, "docs/word-online/implementation-dossier.md");
const requiredSections = [
  "Reality Check",
  "Observable Public Boundary",
  "Launch and Bootstrap Flow",
  "Host Page and Iframe Contract",
  "WOPI Storage Contract",
  "Document Persistence and OOXML Mapping",
  "Editor Engine Hypothesis",
  "Rendering and Pagination Pipeline",
  "Collaboration and Autosave Model",
  "Feature Surface Mapping",
  "Security and Trust Boundary",
  "Clone Implementation Blueprint",
];

function readFile(filePath) {
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
}

function extractSections(markdown) {
  const sections = new Map();
  const headingPattern = /^##\s+(.+?)\s*$/gm;
  const matches = [...markdown.matchAll(headingPattern)];
  for (let index = 0; index < matches.length; index += 1) {
    const title = matches[index][1].trim();
    const start = matches[index].index + matches[index][0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : markdown.length;
    sections.set(title, markdown.slice(start, end).trim());
  }
  return sections;
}

function scoreSection(content) {
  const nonLinkText = content
    .replace(/\[[^\]]+\]\([^)]+\)/g, "")
    .replace(/`[^`]+`/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const linkCount = (content.match(/https?:\/\/[^\s)]+/g) || []).length;
  const hasInferenceLabel = /Inference:/i.test(content);
  const longEnough = nonLinkText.length >= 180;
  const evidenced = linkCount >= 1 || hasInferenceLabel;
  return longEnough && evidenced;
}

const markdown = readFile(dossierPath);
const sections = extractSections(markdown);
let covered = 0;
const missing = [];

for (const section of requiredSections) {
  const content = sections.get(section);
  if (!content || !scoreSection(content)) {
    missing.push(section);
    continue;
  }
  covered += 1;
}

const uniqueSources = new Set(markdown.match(/https?:\/\/[^\s)]+/g) || []);
const metric = `${covered}/${requiredSections.length}`;
const summary = {
  metric,
  covered,
  total: requiredSections.length,
  uniqueSources: uniqueSources.size,
  missing,
};

if (process.argv.includes("--metric-only")) {
  console.log(metric);
  process.exit(0);
}

console.log(JSON.stringify(summary, null, 2));
process.exit(0);
