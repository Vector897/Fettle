// Codex integration — the engine that actually fixes the agent.
//
// Fettle's three capabilities all route through `codex exec` (non-interactive):
//   fix   -> repair bugs (stale schemas, broken calls, retry storms)
//   coach -> refactor to a better workflow and explain it
//   patch -> close security holes (prompt injection, secret leakage)
//
// Codex runs against a throwaway working copy (see workspace.ts). The engine
// stays honest: it never fabricates a result — if the Codex CLI is absent it
// returns the plan (dry-run) and says so.

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { readFileSync } from "node:fs";
import type { Capability, Diagnosis } from "./types.js";

/** Resolve the codex binary: PATH first, then the known Windows/macOS install spots. */
export function resolveCodex(): string | null {
  const onPath = spawnSync(process.platform === "win32" ? "where" : "which", ["codex"], {
    encoding: "utf8",
  });
  if (onPath.status === 0 && onPath.stdout.trim()) {
    return onPath.stdout.split(/\r?\n/)[0].trim();
  }
  const candidates = [
    join(process.env.LOCALAPPDATA ?? "", "Programs", "OpenAI", "Codex", "bin", "codex.exe"),
    join(homedir(), ".codex", ".sandbox-bin", "codex.exe"),
    join(homedir(), ".local", "bin", "codex"),
    "/usr/local/bin/codex",
    "/opt/homebrew/bin/codex",
  ];
  return candidates.find((p) => p && existsSync(p)) ?? null;
}

export function codexAvailable(): boolean {
  const bin = resolveCodex();
  if (!bin) return false;
  return spawnSync(bin, ["--version"], { encoding: "utf8" }).status === 0;
}

const VERB: Record<Capability, string> = {
  fix: "Fix the bug",
  coach: "Refactor to a professional workflow and explain the change",
  patch: "Apply a security patch",
};

export function buildCodexPrompt(dx: Diagnosis, capability: Capability): string {
  const { manifest, metrics, findings } = dx;
  const findingLines = findings.map((f) => `- [${f.severity}] ${f.title}: ${f.detail}`).join("\n");
  return [
    `You are Fettle, a maintenance engineer for AI agents. ${VERB[capability]} in the code in this directory.`,
    ``,
    `Agent: ${manifest.name} (${manifest.framework}) — ${manifest.role}`,
    `Source file: ${manifest.sourceFile} (suspect lines: ${manifest.buggyLines.join(", ")})`,
    `Reported symptom: ${manifest.symptom}`,
    ``,
    `Health metrics: success ${(metrics.toolSuccessRate * 100).toFixed(0)}%, ` +
      `${metrics.avgPromptTokens} prompt tokens/call, ${metrics.avgLatencyMs}ms, ` +
      `~$${metrics.estMonthlyCostUsd}/mo, ${metrics.securityFindings} security findings.`,
    ``,
    `Findings:`,
    findingLines || "- (none)",
    ``,
    `Rules:`,
    `1. Edit the file(s) in place to resolve the finding. Make the smallest change that works.`,
    `2. Do not change public behaviour beyond the fix.`,
    `3. End with a one-paragraph explanation a teammate can learn from.`,
  ].join("\n");
}

export interface CodexResult {
  ran: boolean;
  prompt: string;
  lastMessage?: string;
  raw?: string;
  sessionId?: string;
  note: string;
}

/** Codex prints `codex resume <uuid>`; also matches a bare session id in output. */
export function extractSessionId(text: string): string | undefined {
  const m = text.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  return m?.[0];
}

/**
 * Run Codex against `workDir` (a throwaway copy). Edits happen in workDir only.
 * dryRun (or a missing CLI) returns the plan without running anything.
 */
export function runCodex(
  dx: Diagnosis,
  capability: Capability,
  opts: { dryRun?: boolean; workDir: string; bypassSandbox?: boolean },
): CodexResult {
  const prompt = buildCodexPrompt(dx, capability);
  const bin = resolveCodex();

  if (opts.dryRun || !bin) {
    return {
      ran: false,
      prompt,
      note: opts.dryRun
        ? "Dry run — showing the plan Fettle would hand to Codex."
        : "Codex CLI not found. Showing the plan Fettle would hand to Codex. Install Codex and re-run to apply.",
    };
  }

  const lastMsgFile = join(mkdtempSync(join(tmpdir(), "fettle-msg-")), "last.txt");
  const args = [
    "exec",
    "--cd",
    opts.workDir,
    "--skip-git-repo-check",
    "-o",
    lastMsgFile,
    ...(opts.bypassSandbox
      ? ["--dangerously-bypass-approvals-and-sandbox"]
      : ["--sandbox", "workspace-write"]),
    prompt,
  ];

  const proc = spawnSync(bin, args, {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 40,
    timeout: 5 * 60_000,
  });

  let lastMessage: string | undefined;
  try {
    lastMessage = readFileSync(lastMsgFile, "utf8");
  } catch {
    /* no last-message file */
  }

  const raw = (proc.stdout ?? "") + (proc.stderr ?? "");
  return {
    ran: proc.status === 0,
    prompt,
    lastMessage,
    raw,
    sessionId: extractSessionId(raw + (lastMessage ?? "")),
    note:
      proc.status === 0
        ? "Codex finished. Running the benchmark gate before merging."
        : `Codex exited with status ${proc.status ?? "(timeout/signal)"}.`,
  };
}
