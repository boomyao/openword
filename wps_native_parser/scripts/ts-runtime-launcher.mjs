import { accessSync, constants, realpathSync } from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

function findExecutableOnPath(name) {
  const pathValue = process.env.PATH ?? "";
  for (const directory of pathValue.split(path.delimiter)) {
    if (!directory) {
      continue;
    }
    const candidate = path.join(directory, name);
    try {
      accessSync(candidate, constants.X_OK);
      return candidate;
    } catch {
      continue;
    }
  }
  return undefined;
}

function resolveTscRuntimePaths() {
  const bunBinary = process.env.BUN_BIN ?? findExecutableOnPath("bun");
  const tsxEntry =
    process.env.TSX_CLI_PATH ??
    (() => {
      const tsxBinary = findExecutableOnPath("tsx");
      if (!tsxBinary) {
        return undefined;
      }
      try {
        return realpathSync(tsxBinary);
      } catch {
        return tsxBinary;
      }
    })();

  return {
    bunBinary,
    tsxEntry,
    nodeBinary: process.execPath,
  };
}

function isHealthyBunRuntime(bunBinary, timeoutMs) {
  if (!bunBinary) {
    return false;
  }

  const result = spawnSync(bunBinary, ["--version"], {
    encoding: "utf8",
    stdio: "pipe",
    timeout: timeoutMs,
  });
  return result.status === 0;
}

function parseLauncherArgs(argv) {
  const launcherOptions = {
    runtime: "auto",
    healthTimeoutMs: Number.parseInt(process.env.BUN_HEALTH_TIMEOUT_MS ?? "3000", 10),
    printRuntime: false,
  };
  const scriptArgs = [];
  let scriptPath;
  let stopParsingLauncherArgs = false;

  for (const argument of argv) {
    if (stopParsingLauncherArgs) {
      if (!scriptPath) {
        scriptPath = argument;
      } else {
        scriptArgs.push(argument);
      }
      continue;
    }

    if (argument === "--") {
      stopParsingLauncherArgs = true;
      continue;
    }

    if (!scriptPath && argument.startsWith("--runtime=")) {
      launcherOptions.runtime = argument.slice("--runtime=".length);
      continue;
    }

    if (!scriptPath && argument === "--print-runtime") {
      launcherOptions.printRuntime = true;
      continue;
    }

    if (!scriptPath && argument.startsWith("--bun-health-timeout-ms=")) {
      launcherOptions.healthTimeoutMs = Number.parseInt(
        argument.slice("--bun-health-timeout-ms=".length),
        10,
      );
      continue;
    }

    if (!scriptPath) {
      scriptPath = argument;
      continue;
    }

    scriptArgs.push(argument);
  }

  if (!scriptPath) {
    throw new Error(
      "Usage: node ts-runtime-launcher.mjs [--runtime=auto|bun|node] [--print-runtime] <script.ts> [args...]",
    );
  }

  return {
    launcherOptions,
    scriptPath,
    scriptArgs,
  };
}

function chooseRuntime(paths, launcherOptions) {
  const runtime = launcherOptions.runtime;
  if (runtime === "bun") {
    if (!paths.bunBinary) {
      throw new Error("Requested bun runtime, but bun was not found on PATH.");
    }
    return {
      name: "bun",
      command: paths.bunBinary,
      args: [],
    };
  }

  if (runtime === "node") {
    if (!paths.tsxEntry) {
      throw new Error("Requested node runtime, but tsx CLI entrypoint could not be resolved.");
    }
    return {
      name: "node+tsx",
      command: paths.nodeBinary,
      args: [paths.tsxEntry],
    };
  }

  if (isHealthyBunRuntime(paths.bunBinary, launcherOptions.healthTimeoutMs)) {
    return {
      name: "bun",
      command: paths.bunBinary,
      args: [],
    };
  }

  if (!paths.tsxEntry) {
    throw new Error("bun health check failed and tsx CLI entrypoint could not be resolved.");
  }

  return {
    name: "node+tsx",
    command: paths.nodeBinary,
    args: [paths.tsxEntry],
  };
}

async function main() {
  const { launcherOptions, scriptPath, scriptArgs } = parseLauncherArgs(process.argv.slice(2));
  const paths = resolveTscRuntimePaths();
  const runtime = chooseRuntime(paths, launcherOptions);

  if (launcherOptions.printRuntime) {
    console.error(`[ts-runtime-launcher] using ${runtime.name}`);
  }

  const child = spawn(runtime.command, [...runtime.args, scriptPath, ...scriptArgs], {
    stdio: "inherit",
    env: process.env,
  });

  await new Promise((resolve) => {
    child.on("exit", (code, signal) => {
      if (signal) {
        process.kill(process.pid, signal);
        return;
      }
      process.exitCode = code ?? 1;
      resolve();
    });
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
