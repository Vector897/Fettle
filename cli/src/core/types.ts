// Shared types for the Fettle engine.

export type IssueCategory = "bug" | "cost" | "security" | "reliability";
export type Capability = "fix" | "coach" | "patch";
export type Severity = "critical" | "warning" | "info";

export interface TraceRecord {
  ts: string;
  turn: number;
  tool: string;
  ok: boolean;
  error?: string | null;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  retries?: number;
  security?: { type: string; detail: string } | null;
}

export interface Manifest {
  id: string;
  name: string;
  framework: string;
  role: string;
  primaryIssue: IssueCategory;
  capability: Capability;
  symptom: string;
  sourceFile: string;
  buggyLines: number[];
  targets?: Record<string, { before?: number; goal?: number }>;
  verify?: VerifySpec;
  eval?: EvalSpec;
}

/** How to MEASURE the fix: replay traces, flipping bug-caused failures to success. */
export interface EvalSpec {
  resolvesErrorsMatching: string[];
}

/** Machine-checkable definition of "fixed" — the benchmark gate runs this. */
export interface VerifySpec {
  file: string;
  mustContain?: string[];
  mustNotContain?: string[];
}

export interface Metrics {
  toolCalls: number;
  toolSuccessRate: number;
  avgPromptTokens: number;
  avgLatencyMs: number;
  errorRate: number;
  maxRetriesPerTurn: number;
  securityFindings: number;
  estMonthlyCostUsd: number;
}

export interface Finding {
  severity: Severity;
  category: IssueCategory;
  title: string;
  detail: string;
  capability: Capability;
}

export interface Diagnosis {
  manifest: Manifest;
  metrics: Metrics;
  findings: Finding[];
  health: number; // 0..100
}
