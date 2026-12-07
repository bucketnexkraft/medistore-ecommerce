import { copyFileSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return;
  }

  const contents = readFileSync(filePath, "utf8");

  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (!line || line.startsWith("#")) {
      continue;
    }

    const equalsIndex = line.indexOf("=");

    if (equalsIndex <= 0) {
      continue;
    }

    const key = line.slice(0, equalsIndex).trim();
    let value = line.slice(equalsIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

const shouldStaticExport = process.env.NEXT_EXPORT === "true";
const projectRoot = process.cwd();
const nextDir = path.join(projectRoot, ".next");
const outDir = path.join(projectRoot, "out");
const productionEnvPath = path.join(projectRoot, ".env.production");

function removeBuildDir(targetPath, label) {
  try {
    rmSync(targetPath, {
      force: true,
      recursive: true,
      maxRetries: 2,
      retryDelay: 150,
    });
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String(error.code || "")
        : "";

    if (code === "EBUSY" || code === "EPERM") {
      console.error(
        `Unable to remove ${label} at ${targetPath}. Close any server, terminal, Explorer window, or editor using that folder, then run the build again.`,
      );
      process.exit(1);
    }

    throw error;
  }
}

function mirrorServerChunks() {
  const chunksDir = path.join(nextDir, "server", "chunks");
  const serverDir = path.join(nextDir, "server");

  if (!existsSync(chunksDir)) {
    return;
  }

  for (const entry of readdirSync(chunksDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".js")) {
      continue;
    }

    const sourcePath = path.join(chunksDir, entry.name);
    const targetPath = path.join(serverDir, entry.name);

    copyFileSync(sourcePath, targetPath);
  }
}

removeBuildDir(nextDir, ".next");

if (shouldStaticExport) {
  removeBuildDir(outDir, "out");
  loadEnvFile(productionEnvPath);
}

const child = spawn(
  process.platform === "win32" ? "cmd" : "npx",
  process.platform === "win32"
    ? ["/c", "next", "build"]
    : ["next", "build"],
  {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  },
);

child.on("exit", (code) => {
  if (code === 0) {
    try {
      mirrorServerChunks();
    } catch (error) {
      console.error("Failed to mirror server chunks after build:", error);
      process.exit(1);
      return;
    }
  }

  process.exit(code ?? 1);
});
