// The health engine: turn raw traces into metrics, findings and a health score.
import type {
  Diagnosis,
  Finding,
  Manifest,
  Metrics,
  Severity,
  TraceRecord,
} from "./types.js";
import type { Policy } from "./loader.js";

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/** Replay traces after a fix: failures whose error matches one of `patterns`
 *  are treated as now-passing. This turns "did the fix work" into a measured
 *  number instead of a hard-coded goal. */
export function resolveFailures(traces: TraceRecord[], patterns: string[]): TraceRecord[] {
  return traces.map((t) =>
    !t.ok && t.error && patterns.some((p) => t.error!.includes(p))
      ? { ...t, ok: true, error: null }
      : t,
  );
}

export function computeMetrics(traces: TraceRecord[], policy: Policy): Metrics {
  const toolCalls = traces.length;
  const okCount = traces.filter((t) => t.ok).length;
  const toolSuccessRate = toolCalls ? okCount / toolCalls : 1;
  const avgPromptTokens = Math.round(avg(traces.map((t) => t.promptTokens)));
  const avgCompletionTokens = Math.round(
    avg(traces.map((t) => t.completionTokens)),
  );
  const avgLatencyMs = Math.round(avg(traces.map((t) => t.latencyMs)));
  const errorRate = toolCalls ? traces.filter((t) => !t.ok).length / toolCalls : 0;
  const maxRetriesPerTurn = Math.max(0, ...traces.map((t) => t.retries ?? 0));
  const securityFindings = traces.filter((t) => t.security).length;

  const { inputPerMTokensUsd, outputPerMTokensUsd, assumedMonthlyCalls } =
    policy.pricing;
  const costPerCall =
    (avgPromptTokens * inputPerMTokensUsd +
      avgCompletionTokens * outputPerMTokensUsd) /
    1_000_000;
  const estMonthlyCostUsd = Math.round(costPerCall * assumedMonthlyCalls);

  return {
    toolCalls,
    toolSuccessRate,
    avgPromptTokens,
    avgLatencyMs,
    errorRate,
    maxRetriesPerTurn,
    securityFindings,
    estMonthlyCostUsd,
  };
}

function level(
  value: number,
  warn: number,
  critical: number,
  higherIsWorse = true,
): Severity | null {
  const bad = (v: number, t: number) => (higherIsWorse ? v >= t : v <= t);
  if (bad(value, critical)) return "critical";
  if (bad(value, warn)) return "warning";
  return null;
}

export function deriveFindings(
  manifest: Manifest,
  m: Metrics,
  policy: Policy,
): Finding[] {
  const th = policy.thresholds;
  const findings: Finding[] = [];

  const sr = level(m.toolSuccessRate, th.toolSuccessRate.warn, th.toolSuccessRate.critical, false);
  if (sr) {
    findings.push({
      severity: sr,
      category: "bug",
      capability: "fix",
      title: `Tool success rate is ${(m.toolSuccessRate * 100).toFixed(0)}%`,
      detail:
        "Repeated tool failures detected. Likely a stale tool schema or a broken integration the agent keeps calling.",
    });
  }

  const pt = level(m.avgPromptTokens, th.avgPromptTokens.warn, th.avgPromptTokens.critical);
  if (pt) {
    findings.push({
      severity: pt,
      category: "cost",
      capability: "coach",
      title: `Prompt is bloated (${m.avgPromptTokens} tokens/call)`,
      detail: `Every call pays for this. Est. ~$${m.estMonthlyCostUsd}/mo at current volume. Trim stale examples and contradictory rules.`,
    });
  }

  const lat = level(m.avgLatencyMs, th.avgLatencyMs.warn, th.avgLatencyMs.critical);
  if (lat) {
    findings.push({
      severity: lat,
      category: "reliability",
      capability: "fix",
      title: `High latency (${m.avgLatencyMs} ms/call)`,
      detail:
        "Slow responses, often caused by uncapped retries or missing caching in the workflow.",
    });
  }

  const rt = level(m.maxRetriesPerTurn, th.maxRetriesPerTurn.warn, th.maxRetriesPerTurn.critical);
  if (rt) {
    findings.push({
      severity: rt,
      category: "reliability",
      capability: "fix",
      title: `Retry storm (up to ${m.maxRetriesPerTurn} retries in one turn)`,
      detail:
        "A missing backoff cap is retrying failures in a tight loop, burning tokens and time.",
    });
  }

  if (m.securityFindings > 0) {
    findings.push({
      severity: "critical",
      category: "security",
      capability: "patch",
      title: `${m.securityFindings} security issue(s) in traces`,
      detail:
        "Signals of prompt injection from untrusted content and/or secrets leaking into logs. Needs a security patch.",
    });
  }

  return findings;
}

export function healthScore(m: Metrics, findings: Finding[]): number {
  let score = 100;
  score -= Math.round((1 - m.toolSuccessRate) * 60);
  score -= findings.filter((f) => f.severity === "critical").length * 15;
  score -= findings.filter((f) => f.severity === "warning").length * 7;
  return Math.max(0, Math.min(100, score));
}

export function diagnose(
  manifest: Manifest,
  traces: TraceRecord[],
  policy: Policy,
): Diagnosis {
  const metrics = computeMetrics(traces, policy);
  const findings = deriveFindings(manifest, metrics, policy);
  return { manifest, metrics, findings, health: healthScore(metrics, findings) };
}
