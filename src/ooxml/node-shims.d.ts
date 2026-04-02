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

declare module "node:fs/promises" {
  export interface DirentLike {
    name: string;
    isDirectory(): boolean;
    isFile(): boolean;
  }

  export function readdir(
    path: string,
    options?: {
      withFileTypes?: boolean;
    },
  ): Promise<string[] | DirentLike[]>;

  export function readFile(
    path: string,
    encoding: "utf8",
  ): Promise<string>;

  export function readFile(path: string): Promise<Uint8Array>;
}

declare module "node:path" {
  const path: {
    join(...paths: string[]): string;
    relative(from: string, to: string): string;
    resolve(...paths: string[]): string;
    sep: string;
  };

  export default path;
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
