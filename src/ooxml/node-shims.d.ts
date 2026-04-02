declare module "node:child_process" {
  export function execFileSync(
    file: string,
    args?: string[],
    options?: {
      cwd?: string;
      encoding?: string | null;
      maxBuffer?: number;
      stdio?: string | string[];
    },
  ): unknown;
}

declare module "@xmldom/xmldom" {
  export class DOMParser {
    parseFromString(
      xml: string,
      mimeType: string,
    ): {
      documentElement?: unknown;
      getElementsByTagName?(name: string): {
        length: number;
      };
    };
  }
}
