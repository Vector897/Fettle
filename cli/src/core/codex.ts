// Codex integration: build the maintenance prompt for a scenario and (when the
// Codex CLI is available) hand the repo to Codex to actually produce the fix.
//
// Fettle's three capabilities all route through Codex:
//   fix   -> repair bugs (stale schemas, broken calls, retry storms)
//   coach -> explain a better professional workflow and apply the trim
//   patch -> close security holes (prompt injection, secret leakage)
//
// This module keeps the ENGINEERING honest: it never fabricates a "fixed"
// result. If Codex isn't wired up yet it returns a plan (dry-run) and says so.

import { spawnSync } from "node:child_process";
import type { Capability, Diagnosis } from "./types.js";

export function codexAvailable(): boolean {
  const probe = spawnSync("codex", ["--version"], { encoding: "utf8" });
  return probe.status === 0;
}

const VERB: Record<Capability, string> = {
  fix: "Fix the bug",
  coach: "Refactor and explain the professional workflow",
  patch: "Apply a security patch",
};

/** Build the instruction we hand to Codex for this maintenance action. */
export function buildCodexPrompt(dx: Diagnosis, capability: Capability): string {
  const { manifest, metrics, findings } = dx;
  const findingLines = findings
    .map((f) => `- [${f.severity}] ${f.title}: ${f.detail}`)
    .join("\n");

  return [
    `You are Fettle, a maintenance engineer for AI agents. ${VERB[capability]} in the agent below.`,
    ``,
    `Agent: ${manifest.name} (${manifest.framework}) — ${manifest.role}`,
    `Source file: ${manifest.sourceFile} (suspect lines: ${manifest.buggyLines.join(", ")})`,
    `Reported symptom: ${manifest.symptom}`,
    ``,
    `Health metrics:`,
    `- tool success rate: ${(metrics.toolSuccessRate * 100).toFixed(0)}%`,
    `- avg prompt tokens: ${metrics.avgPromptTokens}`,
    `- avg latency: ${metrics.avgLatencyMs} ms`,
    `- est. monthly cost: $${metrics.estMonthlyCostUsd}`,
    `- security findings: ${metrics.securityFindings}`,
    ``,
    `Findings:`,
    findingLines || "- (none)",
    ``,
    `Rules:`,
    `1. Make the smallest change that resolves the finding.`,
    `2. Do not change public behaviour beyond the fix.`,
    `3. Output a unified diff and a one-paragraph explanation a teammate can learn from.`,
    `4. The change MUST be validated by the benchmark before it is merged; if it does not improve the metrics, it will be rolled back.`,
  ].join("\n");
}

export interface CodexResult {
  ran: boolean;
  prompt: string;
  output?: string;
  note: string;
}

/**
 * Run the maintenance action. In dry-run (no Codex CLI, or dryRun=true) we
 * return the plan without touching anything. When wired up, this hands the
 * repo to Codex non-interactively.
 */
export function runCodex(
  dx: Diagnosis,
  capability: Capability,
  opts: { dryRun?: boolean; repoDir?: string } = {},
): CodexResult {
  const prompt = buildCodexPrompt(dx, capability);
  const canRun = !opts.dryRun && codexAvailable();

  if (!canRun) {
    return {
      ran: false,
      prompt,
      note: opts.dryRun
        ? "Dry run — showing the plan Fettle would hand to Codex."
        : "Codex CLI not found on PATH. Showing the plan Fettle would hand to Codex. Install Codex and re-run without --dry-run to apply.",
    };
  }

  // Real invocation (non-interactive). Kept minimal for the skeleton.
  const proc = spawnSync(
    "codex",
    ["exec", "--full-auto", prompt],
    { cwd: opts.repoDir, encoding: "utf8", maxBuffer: 1024 * 1024 * 20 },
  );
  return {
    ran: proc.status === 0,
    prompt,
    output: (proc.stdout || "") + (proc.stderr || ""),
    note:
      proc.status === 0
        ? "Codex produced a change. Next step: run the benchmark gate before merging."
        : `Codex exited with status ${proc.status}.`,
  };
}
