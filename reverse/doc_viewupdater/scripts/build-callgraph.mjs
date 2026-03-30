import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '..');

function stripLiterals(source) {
  let out = '';
  let state = 'normal';
  let escaped = false;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];

    if (state === 'normal') {
      if (ch === '/' && next === '/') {
        state = 'lineComment';
        out += '  ';
        i += 1;
        continue;
      }
      if (ch === '/' && next === '*') {
        state = 'blockComment';
        out += '  ';
        i += 1;
        continue;
      }
      if (ch === '\'' || ch === '"' || ch === '`') {
        state = ch;
        out += ' ';
        escaped = false;
        continue;
      }
      out += ch;
      continue;
    }

    if (state === 'lineComment') {
      out += ch === '\n' ? '\n' : ' ';
      if (ch === '\n') {
        state = 'normal';
      }
      continue;
    }

    if (state === 'blockComment') {
      out += ' ';
      if (ch === '*' && next === '/') {
        out += ' ';
        i += 1;
        state = 'normal';
      }
      continue;
    }

    out += ' ';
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

  return out;
}

function extractCallNames(source) {
  const names = new Set();
  const cleaned = stripLiterals(source);
  const pattern = /\b([A-Za-z_$][\w$]*)\s*\(/g;
  for (const match of cleaned.matchAll(pattern)) {
    names.add(match[1]);
  }
  return names;
}

function buildMermaid(edges) {
  const lines = ['graph TD'];
  for (const edge of edges) {
    lines.push(`  "${edge.from}" --> "${edge.to}"`);
  }
  return `${lines.join('\n')}\n`;
}

async function main() {
  const [, , rootArg] = process.argv;
  const rootDir = rootArg ? path.resolve(process.cwd(), rootArg) : ROOT_DIR;
  const analysisDir = path.join(rootDir, 'analysis');
  const extractedDir = path.join(rootDir, 'extracted', 'methods');
  const methodIndexPath = path.join(analysisDir, 'method-index.json');
  const callgraphPath = path.join(analysisDir, 'callgraph.json');
  const mermaidPath = path.join(analysisDir, 'callgraph.mmd');

  const methodIndexRaw = await readFile(methodIndexPath, 'utf8');
  const methodIndex = JSON.parse(methodIndexRaw);
  const methodNames = methodIndex.methods.map((item) => item.name);
  const methodNameSet = new Set(methodNames);
  const nodes = [];
  const edges = [];
  const edgesSeen = new Set();

  for (const method of methodIndex.methods) {
    const filePath = path.join(rootDir, method.file);
    const body = await readFile(filePath, 'utf8');
    const callNames = extractCallNames(body);

    nodes.push({
      id: `${method.name}#${method.occurrence}`,
      name: method.name,
      file: method.file,
    });

    for (const callName of callNames) {
      if (!methodNameSet.has(callName) || callName === method.name) {
        continue;
      }
      const edgeKey = `${method.name}#${method.occurrence} -> ${callName}`;
      if (edgesSeen.has(edgeKey)) {
        continue;
      }
      edgesSeen.add(edgeKey);
      edges.push({
        from: `${method.name}#${method.occurrence}`,
        to: callName,
      });
    }
  }

  const graph = {
    rootDir,
    methodIndexPath,
    extractedDir,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    nodes,
    edges,
    notes: [
      'This call graph is heuristic and method-name driven.',
      'It is sufficient for the first-pass reverse engineering scaffold.',
    ],
  };

  await mkdir(analysisDir, { recursive: true });
  await writeFile(callgraphPath, `${JSON.stringify(graph, null, 2)}\n`, 'utf8');
  await writeFile(mermaidPath, buildMermaid(edges), 'utf8');

  console.log(JSON.stringify({ callgraphPath, mermaidPath, edgeCount: edges.length }, null, 2));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

export { stripLiterals, extractCallNames, buildMermaid };

