/**
 * Shared CDP helpers for alignment-probe tools.
 *
 * Matches the style of tools/geometry/capture-wps-geometry.ts so behavior is
 * predictable (same browser target discovery, same message protocol).
 */

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const DEFAULT_BROWSER_WS_FILE = join(
  process.env.HOME!,
  "Library/Application Support/Google/Chrome/DevToolsActivePort",
);

let nextId = 1;

function resolveBrowserWsFile(): string {
  const overrideWsUrl = process.env.OPENWORD_CHROME_BROWSER_WS_URL?.trim();
  if (overrideWsUrl) {
    return "";
  }
  const overrideFile = process.env.OPENWORD_CHROME_DEVTOOLS_ACTIVE_PORT?.trim();
  if (overrideFile) {
    return overrideFile;
  }
  const overrideUserDataDir = process.env.OPENWORD_CHROME_USER_DATA_DIR?.trim();
  if (overrideUserDataDir) {
    return join(overrideUserDataDir, "DevToolsActivePort");
  }
  return DEFAULT_BROWSER_WS_FILE;
}

export function getBrowserWsUrl(): string {
  const overrideWsUrl = process.env.OPENWORD_CHROME_BROWSER_WS_URL?.trim();
  if (overrideWsUrl) {
    return overrideWsUrl;
  }
  const browserWsFile = resolveBrowserWsFile();
  if (!existsSync(browserWsFile)) {
    throw new Error(
      `Chrome DevToolsActivePort not found at ${browserWsFile}. Is Chrome running with --remote-debugging-port on the selected user-data-dir?`,
    );
  }
  const lines = readFileSync(browserWsFile, "utf-8").trim().split("\n");
  return `ws://127.0.0.1:${lines[0]}${lines[1]}`;
}

export async function connectBrowser(): Promise<WebSocket> {
  const wsUrl = getBrowserWsUrl();
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Connection timeout")), 5000);
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => {
      clearTimeout(timeout);
      resolve(ws);
    };
    ws.onerror = () => {
      clearTimeout(timeout);
      reject(new Error("Failed to connect to Chrome CDP"));
    };
  });
}

export function cdpSend(
  ws: WebSocket,
  method: string,
  params: Record<string, unknown> = {},
  timeoutMs = 30_000,
): Promise<any> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    let handler: (event: MessageEvent) => void;
    const timeout = setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP timeout: ${method}`));
    }, timeoutMs);
    handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        clearTimeout(timeout);
        if (data.error) reject(new Error(`${method}: ${JSON.stringify(data.error)}`));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

export function cdpSessionSend(
  ws: WebSocket,
  sessionId: string,
  method: string,
  params: Record<string, unknown> = {},
  timeoutMs = 120_000,
): Promise<any> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    let handler: (event: MessageEvent) => void;
    const timeout = setTimeout(() => {
      ws.removeEventListener("message", handler);
      reject(new Error(`CDP session timeout: ${method}`));
    }, timeoutMs);
    handler = (event: MessageEvent) => {
      const data = JSON.parse(event.data as string);
      if (data.id === id) {
        ws.removeEventListener("message", handler);
        clearTimeout(timeout);
        if (data.error) reject(new Error(`${method}: ${JSON.stringify(data.error)}`));
        else resolve(data.result);
      }
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
}

export async function evalInPage(
  ws: WebSocket,
  sessionId: string,
  expression: string,
  awaitPromise = false,
): Promise<any> {
  const result = await cdpSessionSend(ws, sessionId, "Runtime.evaluate", {
    expression,
    awaitPromise,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(`JS eval: ${JSON.stringify(result.exceptionDetails)}`);
  }
  return result.result?.value;
}

export async function findPageTargetByUrlFragment(
  browserWs: WebSocket,
  urlFragment: string,
): Promise<string> {
  const result = await cdpSend(browserWs, "Target.getTargets");
  const pages = (result.targetInfos as any[]).filter(
    (t) => t.type === "page" && t.url.includes(urlFragment),
  );
  if (pages.length === 0) {
    throw new Error(`No page found matching URL fragment: ${urlFragment}`);
  }
  if (pages.length > 1) {
    console.warn(`Warning: ${pages.length} pages match, using first: ${pages[0].url}`);
  }
  return pages[0].targetId;
}

export async function attachToTarget(
  browserWs: WebSocket,
  targetId: string,
): Promise<string> {
  const result = await cdpSend(browserWs, "Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  return result.sessionId;
}

export async function detachFromTarget(
  browserWs: WebSocket,
  sessionId: string,
): Promise<void> {
  try {
    await cdpSend(browserWs, "Target.detachFromTarget", { sessionId });
  } catch {
    // swallow — detach errors on already-closed sessions are noise
  }
}
