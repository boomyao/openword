import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { formatSource, normalizeLineEndings } from './beautify.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '..');

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function extractMethodNames(source) {
  const names = [];
  const seen = new Set();
  const pattern = /key:"([^"]+)",value:function/g;
  for (const match of source.matchAll(pattern)) {
    const name = match[1];
    if (seen.has(name)) {
      continue;
    }
    seen.add(name);
    names.push(name);
  }
  return names;
}

async function main() {
  const [, , inputArg, outputArg] = process.argv;
  if (!inputArg) {
    console.error('Usage: node normalize-ast.mjs <input.js> [output.js]');
    process.exitCode = 1;
    return;
  }

  const inputPath = path.resolve(process.cwd(), inputArg);
  const outputPath = outputArg
    ? path.resolve(process.cwd(), outputArg)
    : path.join(ROOT_DIR, 'normalized', `${path.basename(inputPath).replace(/\.js$/i, '')}.normalized.js`);
  const metaPath = path.join(
    ROOT_DIR,
    'analysis',
    `${path.basename(outputPath).replace(/\.js$/i, '')}.meta.json`,
  );

  const source = await readFile(inputPath, 'utf8');
  const normalized = formatSource(normalizeLineEndings(source));
  const methodNames = extractMethodNames(normalized);
  const metadata = {
    inputPath,
    outputPath,
    sourceBytes: Buffer.byteLength(source, 'utf8'),
    normalizedBytes: Buffer.byteLength(normalized, 'utf8'),
    sha256: sha256(normalized),
    methodCount: methodNames.length,
    methodNames,
    notes: [
      'This is a source-level normalization scaffold.',
      'Replace the formatter with AST-based rewriting when parser dependencies are available.',
    ],
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await mkdir(path.dirname(metaPath), { recursive: true });
  await writeFile(outputPath, `${normalized}\n`, 'utf8');
  await writeFile(metaPath, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

  console.log(JSON.stringify({ outputPath, metaPath, methodCount: methodNames.length }, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

export { extractMethodNames };

