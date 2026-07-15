// Locates the demo/ directory and loads agent scenarios + shared policy.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Manifest, TraceRecord } from "./types.js";

/** Walk upward from a set of start dirs until we find a folder containing demo/agents. */
export function findDemoDir(): string {
  const starts = [
    process.cwd(),
    dirname(fileURLToPath(import.meta.url)),
  ];
  for (const start of starts) {
    let dir = resolve(start);
    for (let i = 0; i < 8; i++) {
      const candidate = join(dir, "demo", "agents");
      if (existsSync(candidate) && statSync(candidate).isDirectory()) {
        return join(dir, "demo");
      }
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  throw new Error(
    "Could not locate the demo/ directory. Run Fettle from inside the repo, " +
      "or point it at an agent with --path (coming soon).",
  );
}

export interface Policy {
  pricing: {
    model: string;
    inputPerMTokensUsd: number;
    outputPerMTokensUsd: number;
    assumedMonthlyCalls: number;
  };
  thresholds: Record<string, { warn: number; critical: number }>;
}

export function loadPolicy(demoDir = findDemoDir()): Policy {
  return JSON.parse(readFileSync(join(demoDir, "policy.json"), "utf8"));
}

export interface Scenario {
  dir: string;
  manifest: Manifest;
  traces: TraceRecord[];
}

export function loadScenarios(demoDir = findDemoDir()): Scenario[] {
  const agentsDir = join(demoDir, "agents");
  const ids = readdirSync(agentsDir).filter((n) =>
    statSync(join(agentsDir, n)).isDirectory(),
  );
  return ids.map((id) => {
    const dir = join(agentsDir, id);
    const manifest: Manifest = JSON.parse(
      readFileSync(join(dir, "manifest.json"), "utf8"),
    );
    const traces: TraceRecord[] = JSON.parse(
      readFileSync(join(dir, "traces.json"), "utf8"),
    );
    return { dir, manifest, traces };
  });
}
