// Server-only Fettle data layer for the demo site.
// Reads the SAME demo/agents fixtures and policy the CLI engine uses, so the
// landing page and dashboard show real computed numbers — not hard-coded ones.
// (Server-only: imported exclusively from Server Components.)
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

export type IssueCategory = "bug" | "cost" | "security" | "reliability";
export type Capability = "fix" | "coach" | "patch";
export type Severity = "critical" | "warning" | "info";

export interface TraceRecord {
  ok: boolean;
  error?: string | null;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  retries?: number;
  security?: { type: string; detail: string } | null;
}

interface EvalSpec {
  resolvesErrorsMatching: string[];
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
  eval?: EvalSpec;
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
  afterMetrics?: Metrics;
  findings: Finding[];
  health: number;
}

interface Policy {
  pricing: {
    inputPerMTokensUsd: number;
    outputPerMTokensUsd: number;
    assumedMonthlyCalls: number;
  };
  thresholds: Record<string, { warn: number; critical: number }>;
}

function demoDir(): string {
  for (const c of [join(process.cwd(), "..", "demo"), join(process.cwd(), "demo")]) {
    if (existsSync(join(c, "agents"))) return c;
  }
  throw new Error("demo/ directory not found");
}

const avg = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0);

/** Keep fixture trace-replay semantics identical to the CLI health engine. */
export function resolveFailures(traces: TraceRecord[], patterns: string[]): TraceRecord[] {
  return traces.map((trace) =>
    !trace.ok && trace.error && patterns.some((pattern) => trace.error!.includes(pattern))
      ? { ...trace, ok: true, error: null }
      : trace,
  );
}

function computeMetrics(traces: TraceRecord[], policy: Policy): Metrics {
  const toolCalls = traces.length;
  const toolSuccessRate = toolCalls ? traces.filter((t) => t.ok).length / toolCalls : 1;
  const avgPromptTokens = Math.round(avg(traces.map((t) => t.promptTokens)));
  const avgCompletionTokens = Math.round(avg(traces.map((t) => t.completionTokens)));
  const avgLatencyMs = Math.round(avg(traces.map((t) => t.latencyMs)));
  const errorRate = toolCalls ? traces.filter((t) => !t.ok).length / toolCalls : 0;
  const maxRetriesPerTurn = Math.max(0, ...traces.map((t) => t.retries ?? 0));
  const securityFindings = traces.filter((t) => t.security).length;
  const { inputPerMTokensUsd, outputPerMTokensUsd, assumedMonthlyCalls } = policy.pricing;
  const costPerCall =
    (avgPromptTokens * inputPerMTokensUsd + avgCompletionTokens * outputPerMTokensUsd) / 1_000_000;
  return {
    toolCalls,
    toolSuccessRate,
    avgPromptTokens,
    avgLatencyMs,
    errorRate,
    maxRetriesPerTurn,
    securityFindings,
    estMonthlyCostUsd: Math.round(costPerCall * assumedMonthlyCalls),
  };
}

function lvl(v: number, warn: number, crit: number, higherWorse = true): Severity | null {
  const bad = (x: number, t: number) => (higherWorse ? x >= t : x <= t);
  if (bad(v, crit)) return "critical";
  if (bad(v, warn)) return "warning";
  return null;
}

function deriveFindings(m: Metrics, policy: Policy): Finding[] {
  const th = policy.thresholds;
  const out: Finding[] = [];
  const sr = lvl(m.toolSuccessRate, th.toolSuccessRate.warn, th.toolSuccessRate.critical, false);
  if (sr)
    out.push({
      severity: sr,
      category: "bug",
      capability: "fix",
      title: `Tool success rate is ${(m.toolSuccessRate * 100).toFixed(0)}%`,
      detail: "Repeated tool failures — likely a stale tool schema or broken integration.",
    });
  const pt = lvl(m.avgPromptTokens, th.avgPromptTokens.warn, th.avgPromptTokens.critical);
  if (pt)
    out.push({
      severity: pt,
      category: "cost",
      capability: "coach",
      title: `Prompt is bloated (${m.avgPromptTokens} tokens/call)`,
      detail: `~$${m.estMonthlyCostUsd}/mo at current volume. Trim stale examples and contradictory rules.`,
    });
  const lat = lvl(m.avgLatencyMs, th.avgLatencyMs.warn, th.avgLatencyMs.critical);
  if (lat)
    out.push({
      severity: lat,
      category: "reliability",
      capability: "fix",
      title: `High latency (${m.avgLatencyMs} ms/call)`,
      detail: "Slow responses, often from uncapped retries or missing caching.",
    });
  const rt = lvl(m.maxRetriesPerTurn, th.maxRetriesPerTurn.warn, th.maxRetriesPerTurn.critical);
  if (rt)
    out.push({
      severity: rt,
      category: "reliability",
      capability: "fix",
      title: `Retry storm (up to ${m.maxRetriesPerTurn} retries in one turn)`,
      detail: "A missing backoff cap retries failures in a tight loop, burning tokens and time.",
    });
  if (m.securityFindings > 0)
    out.push({
      severity: "critical",
      category: "security",
      capability: "patch",
      title: `${m.securityFindings} security issue(s) in traces`,
      detail: "Prompt injection from untrusted content and/or secrets leaking into logs.",
    });
  return out;
}

function healthScore(m: Metrics, f: Finding[]): number {
  let s = 100;
  s -= Math.round((1 - m.toolSuccessRate) * 60);
  s -= f.filter((x) => x.severity === "critical").length * 15;
  s -= f.filter((x) => x.severity === "warning").length * 7;
  return Math.max(0, Math.min(100, s));
}

export function getDiagnoses(): Diagnosis[] {
  const dir = demoDir();
  const policy: Policy = JSON.parse(readFileSync(join(dir, "policy.json"), "utf8"));
  const agentsDir = join(dir, "agents");
  const ids = readdirSync(agentsDir).filter((n) => statSync(join(agentsDir, n)).isDirectory());
  return ids
    .map((id) => {
      const base = join(agentsDir, id);
      const manifest: Manifest = JSON.parse(readFileSync(join(base, "manifest.json"), "utf8"));
      const traces: TraceRecord[] = JSON.parse(readFileSync(join(base, "traces.json"), "utf8"));
      const metrics = computeMetrics(traces, policy);
      const replayPatterns = manifest.eval?.resolvesErrorsMatching ?? [];
      const afterMetrics = replayPatterns.length
        ? computeMetrics(resolveFailures(traces, replayPatterns), policy)
        : undefined;
      const findings = deriveFindings(metrics, policy);
      return { manifest, metrics, afterMetrics, findings, health: healthScore(metrics, findings) };
    })
    .sort((a, b) => a.health - b.health);
}

export const CAPABILITY_LABEL: Record<Capability, string> = {
  fix: "Fix bug",
  coach: "Coach workflow",
  patch: "Security patch",
};
