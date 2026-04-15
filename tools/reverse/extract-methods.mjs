import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '..');

function sanitizeName(name) {
  return String(name).replace(/[^A-Za-z0-9._-]+/g, '_');
}

function extractBalancedBlock(source, openIndex) {
  let depth = 0;
  let state = 'normal';
  let escaped = false;

  for (let i = openIndex; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];

    if (state === 'normal') {
      if (ch === '/' && next === '/') {
        state = 'lineComment';
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'blockComment';
        i += 1;
        continue;
      }
      if (ch === '\'' || ch === '"' || ch === '`') {
        state = ch;
        escaped = false;
        continue;
      }
      if (ch === '/') {
        // Minimal regex-literal support. This is intentionally heuristic.
        state = 'regex';
        escaped = false;
        continue;
      }
      if (ch === '{') {
        depth += 1;
        continue;
      }
      if (ch === '}') {
        depth -= 1;
        if (depth === 0) {
          return i + 1;
        }
        continue;
      }
      continue;
    }

    if (state === 'lineComment') {
      if (ch === '\n') {
        state = 'normal';
      }
      continue;
    }

    if (state === 'blockComment') {
      if (ch === '*' && next === '/') {
        state = 'normal';
        i += 1;
      }
      continue;
    }

    if (state === 'regex') {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        escaped = true;
        continue;
      }
      if (ch === '[') {
        state = 'regexClass';
        continue;
      }
      if (ch === '/') {
        state = 'normal';
      }
      continue;
    }

    if (state === 'regexClass') {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\') {
        escaped = true;
        continue;
      }
      if (ch === ']') {
        state = 'regex';
      }
      continue;
    }

    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === state) {
      state = 'normal';
    }
  }

  return null;
}

function findMethodEntries(source) {
  const entries = [];
  const pattern = /key:"([^"]+)",value:function/g;
  let skipped = 0;

  for (const match of source.matchAll(pattern)) {
    const name = match[1];
    const signatureIndex = match.index ?? source.indexOf(match[0]);
    const functionIndex = source.indexOf('function', signatureIndex);
    const bodyStart = source.indexOf('{', functionIndex);
    if (bodyStart === -1) {
      continue;
    }
    const bodyEnd = extractBalancedBlock(source, bodyStart);
    if (bodyEnd === null) {
      skipped += 1;
      continue;
    }
    const bucket = entries.filter((entry) => entry.name === name).length;

    entries.push({
      name,
      occurrence: bucket + 1,
      signatureIndex,
      bodyStart,
      bodyEnd,
      length: bodyEnd - signatureIndex,
    });
  }

  return { entries, skipped };
}

async function main() {
  const [, , inputArg, rootArg] = process.argv;
  if (!inputArg) {
    console.error('Usage: node extract-methods.mjs <input.js> [root-dir]');
    process.exitCode = 1;
    return;
  }

  const inputPath = path.resolve(process.cwd(), inputArg);
  const rootDir = rootArg ? path.resolve(process.cwd(), rootArg) : ROOT_DIR;
  const extractedDir = path.join(rootDir, 'extracted');
  const methodsDir = path.join(extractedDir, 'methods');
  const analysisDir = path.join(rootDir, 'analysis');
  const methodIndexPath = path.join(analysisDir, 'method-index.json');

  const source = await readFile(inputPath, 'utf8');
  const { entries, skipped } = findMethodEntries(source);
  const methodIndex = {
    inputPath,
    extractedDir,
    count: entries.length,
    skippedCount: skipped,
    methods: [],
    notes: [
      'Each extracted file is a raw method slice from the bundle.',
      'This index is intentionally conservative and can be enriched later.',
    ],
  };

  await mkdir(methodsDir, { recursive: true });
  await mkdir(analysisDir, { recursive: true });

  for (const entry of entries) {
    const fileName = `${String(entry.occurrence).padStart(4, '0')}_${sanitizeName(entry.name)}.js`;
    const filePath = path.join(methodsDir, fileName);
    const snippet = source.slice(entry.signatureIndex, entry.bodyEnd);
    const payload = [
      `// extracted from ${inputPath}`,
      `// method: ${entry.name}#${entry.occurrence}`,
      `// range: ${entry.signatureIndex}..${entry.bodyEnd}`,
      '',
      snippet,
      '',
    ].join('\n');

    await writeFile(filePath, payload, 'utf8');
    methodIndex.methods.push({
      name: entry.name,
      occurrence: entry.occurrence,
      file: path.relative(rootDir, filePath),
      signatureIndex: entry.signatureIndex,
      bodyStart: entry.bodyStart,
      bodyEnd: entry.bodyEnd,
      length: entry.length,
    });
  }

  await writeFile(methodIndexPath, `${JSON.stringify(methodIndex, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ methodIndexPath, count: entries.length, skipped }, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

export { findMethodEntries, extractBalancedBlock };
