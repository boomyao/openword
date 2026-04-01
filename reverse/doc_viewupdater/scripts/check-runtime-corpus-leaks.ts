import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

interface ForbiddenFingerprint {
  id: string;
  pattern: RegExp;
}

interface LeakIssue {
  file: string;
  line: number;
  fingerprint: string;
  match: string;
}

const FORBIDDEN_FINGERPRINTS: ForbiddenFingerprint[] = [
  { id: "current-corpus-people", pattern: /吴香琴|蔡成义|白莉/u },
  { id: "current-corpus-locations", pattern: /凯里市御景生活超市|贵州庆宪律师事务所|凯里市人民法院/u },
  { id: "current-corpus-claim-phrases", pattern: /香烟款本金计算图|购买和天下香烟|资金占用费计算至/u },
  { id: "current-corpus-numeric-claims", pattern: /160400\.00|226500\.00|81193\.96/u },
  { id: "legal-form-overfit-labels", pattern: /统一社会信用代码|身份证号|联系电话：|住址：|现住/u },
  { id: "legal-form-overfit-phrases", pattern: /差旅费|解决争议的方式：|人民法院/u },
];

async function collectFiles(root: string): Promise<string[]> {
  const entries = await readdir(root, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const resolved = path.join(root, entry.name);
      if (entry.isDirectory()) {
        return collectFiles(resolved);
      }
      return resolved.endsWith(".ts") ? [resolved] : [];
    }),
  );
  return files.flat();
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const runtimeRoot = path.resolve(scriptDir, "../../../src/doc_viewupdater");
  const files = await collectFiles(runtimeRoot);
  const issues: LeakIssue[] = [];

  for (const file of files) {
    const contents = await readFile(file, "utf8");
    const lines = contents.split(/\r?\n/u);
    lines.forEach((lineText, lineIndex) => {
      FORBIDDEN_FINGERPRINTS.forEach(({ id, pattern }) => {
        const match = lineText.match(pattern);
        if (!match) {
          return;
        }
        issues.push({
          file: path.relative(runtimeRoot, file),
          line: lineIndex + 1,
          fingerprint: id,
          match: match[0],
        });
      });
    });
  }

  const ok = issues.length === 0;
  console.log(
    JSON.stringify(
      {
        ok,
        root: runtimeRoot,
        fileCount: files.length,
        fingerprintCount: FORBIDDEN_FINGERPRINTS.length,
        issues,
      },
      null,
      2,
    ),
  );
  process.exitCode = ok ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
