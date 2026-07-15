// Terminal rendering for the Fettle CLI.
import pc from "picocolors";
import type { Diagnosis, Severity } from "./types.js";

const sevColor: Record<Severity, (s: string) => string> = {
  critical: pc.red,
  warning: pc.yellow,
  info: pc.blue,
};

const sevIcon: Record<Severity, string> = {
  critical: "✖",
  warning: "▲",
  info: "•",
};

function healthBadge(h: number): string {
  const label = ` ${h}/100 `;
  if (h >= 85) return pc.bgGreen(pc.black(label));
  if (h >= 60) return pc.bgYellow(pc.black(label));
  return pc.bgRed(pc.white(label));
}

export function renderDiagnosis(dx: Diagnosis): string {
  const { manifest, metrics, findings } = dx;
  const lines: string[] = [];
  lines.push(
    `${healthBadge(dx.health)} ${pc.bold(manifest.name)} ${pc.dim(`(${manifest.framework})`)}`,
  );
  lines.push(
    pc.dim(
      `   success ${(metrics.toolSuccessRate * 100).toFixed(0)}%  ·  ` +
        `${metrics.avgPromptTokens} tok/call  ·  ` +
        `${metrics.avgLatencyMs}ms  ·  ~$${metrics.estMonthlyCostUsd}/mo` +
        (metrics.securityFindings ? `  ·  ${pc.red(`${metrics.securityFindings} security`)}` : ""),
    ),
  );
  if (findings.length === 0) {
    lines.push(`   ${pc.green("✓ healthy — nothing to do")}`);
  } else {
    for (const f of findings) {
      const c = sevColor[f.severity];
      lines.push(`   ${c(sevIcon[f.severity])} ${c(f.title)}  ${pc.dim(`→ fettle ${f.capability}`)}`);
    }
  }
  return lines.join("\n");
}

export function banner(): string {
  return (
    pc.bold(pc.cyan("Fettle")) +
    pc.dim(" — the night shift for your AI agents\n")
  );
}
