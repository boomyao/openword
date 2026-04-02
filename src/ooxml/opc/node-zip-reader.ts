import { execFileSync } from "node:child_process";
import type { ZipEntry, ZipReader } from "./zip-reader";

export interface NodeZipReaderOptions {
  unzipBinary?: string;
  maxBufferBytes?: number;
}

function normalizeEntryName(entryName: string): string {
  return entryName.replace(/\r/g, "").replace(/^\/+/, "");
}

function escapeUnzipEntryPattern(entryName: string): string {
  return entryName.replace(/([\\[*?])/g, "\\$1");
}

function readCommandText(
  unzipBinary: string,
  args: string[],
  maxBufferBytes: number,
): string {
  return String(
    execFileSync(unzipBinary, args, {
      encoding: "utf8",
      maxBuffer: maxBufferBytes,
      stdio: "pipe",
    }) ?? "",
  );
}

function readCommandBytes(
  unzipBinary: string,
  args: string[],
  maxBufferBytes: number,
): Uint8Array {
  const value = execFileSync(unzipBinary, args, {
    encoding: null,
    maxBuffer: maxBufferBytes,
    stdio: "pipe",
  });
  if (value instanceof Uint8Array) {
    return value;
  }
  if (typeof value === "string") {
    return new TextEncoder().encode(value);
  }
  return new Uint8Array();
}

export class NodeZipReader implements ZipReader {
  readonly filePath: string;
  readonly unzipBinary: string;
  readonly maxBufferBytes: number;

  constructor(filePath: string, options: NodeZipReaderOptions = {}) {
    this.filePath = filePath;
    this.unzipBinary = options.unzipBinary ?? "/usr/bin/unzip";
    this.maxBufferBytes = options.maxBufferBytes ?? 32 * 1024 * 1024;
  }

  async listEntries(): Promise<ZipEntry[]> {
    const output = readCommandText(
      this.unzipBinary,
      ["-Z1", this.filePath],
      this.maxBufferBytes,
    );

    return output
      .split("\n")
      .map((line) => normalizeEntryName(line.trim()))
      .filter((line) => line.length > 0)
      .map((name) => ({ name }));
  }

  async readText(partName: string): Promise<string | undefined> {
    try {
      return readCommandText(
        this.unzipBinary,
        ["-p", this.filePath, escapeUnzipEntryPattern(partName)],
        this.maxBufferBytes,
      );
    } catch {
      return undefined;
    }
  }

  async readBytes(partName: string): Promise<Uint8Array | undefined> {
    try {
      return readCommandBytes(
        this.unzipBinary,
        ["-p", this.filePath, escapeUnzipEntryPattern(partName)],
        this.maxBufferBytes,
      );
    } catch {
      return undefined;
    }
  }
}

export function createNodeZipReader(
  filePath: string,
  options: NodeZipReaderOptions = {},
): NodeZipReader {
  return new NodeZipReader(filePath, options);
}
