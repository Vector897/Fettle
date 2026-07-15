// The benchmark gate. After Codex edits the working copy, we re-check the
// agent against a machine-verifiable definition of "fixed" (manifest.verify).
// Only a PASS is allowed to merge; a FAIL is rolled back. No model call needed
// here — the gate is a concrete, reproducible signal.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { VerifySpec } from "./types.js";

export interface GateCheck {
  kind: "mustContain" | "mustNotContain";
  needle: string;
  ok: boolean;
}

export interface GateResult {
  ran: boolean;
  passed: boolean;
  checks: GateCheck[];
  reason: string;
}

export function runGate(spec: VerifySpec | undefined, workDir: string): GateResult {
  if (!spec) {
    return { ran: false, passed: false, checks: [], reason: "no verify spec — falling back to diff check" };
  }
  const path = join(workDir, spec.file);
  if (!existsSync(path)) {
    return { ran: true, passed: false, checks: [], reason: `expected file ${spec.file} missing after edit` };
  }
  const src = readFileSync(path, "utf8");
  const checks: GateCheck[] = [];
  for (const needle of spec.mustContain ?? []) {
    checks.push({ kind: "mustContain", needle, ok: src.includes(needle) });
  }
  for (const needle of spec.mustNotContain ?? []) {
    checks.push({ kind: "mustNotContain", needle, ok: !src.includes(needle) });
  }
  const passed = checks.length > 0 && checks.every((c) => c.ok);
  return {
    ran: true,
    passed,
    checks,
    reason: passed ? "all benchmark checks passed" : "one or more benchmark checks failed",
  };
}
