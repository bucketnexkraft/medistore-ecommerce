import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { NextResponse } from "next/server";

const execFileAsync = promisify(execFile);

export const runtime = "nodejs";

function resolveScriptPath() {
  const candidatePaths = [
    path.resolve(process.cwd(), "scripts", "sync-local-customer-domain.ps1"),
    path.resolve(process.cwd(), "..", "scripts", "sync-local-customer-domain.ps1"),
  ];

  const resolved = candidatePaths.find((candidate) => existsSync(candidate));

  if (!resolved) {
    throw new Error("Local domain sync script was not found.");
  }

  return resolved;
}

function normalizeDomain(value: unknown) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "");
}

function toCleanLocalSyncMessage(error: unknown) {
  const candidateMessages = [
    error && typeof error === "object" && "stderr" in error
      ? String((error as { stderr?: unknown }).stderr || "")
      : "",
    error && typeof error === "object" && "stdout" in error
      ? String((error as { stdout?: unknown }).stdout || "")
      : "",
    error instanceof Error ? error.message : "",
  ]
    .map((value) => value.trim())
    .filter(Boolean);

  const combined = candidateMessages.join("\n");

  if (/hosts file update failed|access to the path .*hosts.* is denied/i.test(combined)) {
    return "Windows hosts file update failed. Run Laragon / Next terminal as Administrator, then try Save Domain again.";
  }

  if (/apache config|sites-enabled/i.test(combined)) {
    return "Laragon Apache config update failed. Run Laragon / Next terminal as Administrator, then try Save Domain again.";
  }

  if (/script was not found/i.test(combined)) {
    return "Local domain sync script was not found.";
  }

  return "Local customer domain sync failed. Run Laragon / Next as Administrator and try again.";
}

export async function POST(request: Request) {
  try {
    const payload = await request.json().catch(() => ({}));
    const domain = normalizeDomain(payload?.domain);

    if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
      return NextResponse.json(
        {
          status: false,
          message: "A valid local customer domain is required.",
        },
        { status: 422 },
      );
    }

    const scriptPath = resolveScriptPath();
    const { stdout, stderr } = await execFileAsync("powershell.exe", [
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      scriptPath,
      "-Domain",
      domain,
      "-StorefrontPort",
      "3000",
    ]);

    if (stderr && stderr.trim() !== "") {
      return NextResponse.json(
        {
          status: false,
          message: stderr.trim(),
        },
        { status: 500 },
      );
    }

    const result = stdout?.trim() ? JSON.parse(stdout.trim()) : { status: true };

    return NextResponse.json({
      status: true,
      data: result,
    });
  } catch (error) {
    const message = toCleanLocalSyncMessage(error);

    return NextResponse.json(
      {
        status: false,
        message,
      },
      { status: 500 },
    );
  }
}
