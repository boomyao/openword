import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '..');

function normalizeLineEndings(source) {
  return String(source).replace(/\r\n?/g, '\n');
}

function collapseBlankLines(source) {
  return source.replace(/\n{3,}/g, '\n\n');
}

function formatSource(source) {
  const src = normalizeLineEndings(source);
  const out = [];
  let indent = 0;
  let lineStart = true;
  let state = 'normal';
  let escaped = false;

  const indentText = () => '  '.repeat(Math.max(0, indent));
  const emitIndent = () => {
    if (lineStart) {
      out.push(indentText());
      lineStart = false;
    }
  };

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    const next = src[i + 1];

    if (state === 'normal') {
      if (ch === '/' && next === '/') {
        emitIndent();
        out.push('//');
        state = 'lineComment';
        i += 1;
        continue;
      }

      if (ch === '/' && next === '*') {
        emitIndent();
        out.push('/*');
        state = 'blockComment';
        i += 1;
        continue;
      }

      if (ch === '\'' || ch === '"' || ch === '`') {
        emitIndent();
        out.push(ch);
        state = ch;
        escaped = false;
        continue;
      }

      if (ch === '{') {
        if (!lineStart && out[out.length - 1] !== ' ' && out[out.length - 1] !== '\n') {
          out.push(' ');
        }
        out.push('{\n');
        indent += 1;
        lineStart = true;
        continue;
      }

      if (ch === '}') {
        indent = Math.max(0, indent - 1);
        if (!lineStart) {
          out.push('\n');
        }
        emitIndent();
        out.push('}\n');
        lineStart = true;
        continue;
      }

      if (ch === ';') {
        out.push(';\n');
        lineStart = true;
        continue;
      }

      if (ch === '\n') {
        out.push('\n');
        lineStart = true;
        continue;
      }

      if (/\s/.test(ch)) {
        if (!lineStart && out[out.length - 1] !== ' ' && out[out.length - 1] !== '\n') {
          out.push(' ');
        }
        continue;
      }

      emitIndent();
      out.push(ch);
      continue;
    }

    if (state === 'lineComment') {
      out.push(ch);
      if (ch === '\n') {
        state = 'normal';
        lineStart = true;
      }
      continue;
    }

    if (state === 'blockComment') {
      out.push(ch);
      if (ch === '*' && next === '/') {
        out.push('/');
        i += 1;
        state = 'normal';
      }
      if (ch === '\n') {
        lineStart = true;
      }
      continue;
    }

    // String / template literal bodies are preserved verbatim.
    out.push(ch);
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
      continue;
    }
    if (ch === '\n') {
      lineStart = true;
    }
  }

  return collapseBlankLines(out.join('')).trimStart();
}

async function main() {
  const [, , inputArg, outputArg] = process.argv;
  if (!inputArg) {
    console.error('Usage: node beautify.mjs <input.js> [output.js]');
    process.exitCode = 1;
    return;
  }

  const inputPath = path.resolve(process.cwd(), inputArg);
  const outputPath = outputArg
    ? path.resolve(process.cwd(), outputArg)
    : path.join(ROOT_DIR, 'normalized', `${path.basename(inputPath).replace(/\.js$/i, '')}.pretty.js`);

  const source = await readFile(inputPath, 'utf8');
  const formatted = formatSource(source);

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${formatted}\n`, 'utf8');
  console.log(outputPath);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

export { formatSource, normalizeLineEndings };

