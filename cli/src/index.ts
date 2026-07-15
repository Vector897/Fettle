#!/usr/bin/env node
// Fettle CLI — the night shift for your AI agents.
//
//   fettle check            health-check every agent
//   fettle fix   <id>       repair bugs with Codex
//   fettle coach <id>       explain a better workflow and apply the trim
//   fettle patch <id>       close security holes
//   fettle watch            run automatically when agents go idle
//
// Manual (a human runs a command) OR automatic (`watch` runs the night shift
// on a schedule, with or without the agent knowing).

import { Command } from "commander";
import pc from "picocolors";
import { loadPolicy, loadScenarios, findDemoDir, type Policy } from "./core/loader.js";
import { diagnose, computeMetrics, resolveFailures } from "./core/health.js";
import type { TraceRecord } from "./core/types.js";
import { renderDiagnosis, banner } from "./core/render.js";
import { runCodex } from "./core/codex.js";
import {
  copyAgent,
  discard,
  applyBack,
  cleanTransientArtifacts,
  unifiedDiff,
} from "./core/workspace.js";
import { runGate } from "./core/benchmark.js";
import type { Capability, Diagnosis } from "./core/types.js";

function allDiagnoses(): Diagnosis[] {
  const demo = findDemoDir();
  const policy = loadPolicy(demo);
  return loadScenarios(demo).map((s) => diagnose(s.manifest, s.traces, policy));
}

function findOne(id: string): { dx: Diagnosis; repoDir: string; traces: TraceRecord[]; policy: Policy } {
  const demo = findDemoDir();
  const policy = loadPolicy(demo);
  const scn = loadScenarios(demo).find((s) => s.manifest.id === id);
  if (!scn) {
    console.error(pc.red(`No agent with id "${id}".`));
    console.error(pc.dim(`Known agents: ${loadScenarios(demo).map((s) => s.manifest.id).join(", ")}`));
    process.exit(1);
  }
  return { dx: diagnose(scn.manifest, scn.traces, policy), repoDir: scn.dir, traces: scn.traces, policy };
}

interface CapOpts {
  dryRun?: boolean;
  apply?: boolean;
  bypassSandbox?: boolean;
}

function runCapability(id: string, cap: Capability, opts: CapOpts) {
  const { dx, repoDir, traces, policy } = findOne(id);
  process.stdout.write("\n" + renderDiagnosis(dx) + "\n\n");

  const rule = pc.dim("────────────────────────────────────────");

  // Dry run: just show the plan Fettle would hand to Codex.
  if (opts.dryRun) {
    const res = runCodex(dx, cap, { dryRun: true, workDir: repoDir });
    console.log(pc.bold(`Codex plan (${cap}):`));
    console.log(rule);
    console.log(res.prompt);
    console.log(rule);
    console.log(pc.yellow(res.note));
    return;
  }

  // Real run: work on a throwaway copy so nothing is touched until the gate passes.
  const workDir = copyAgent(repoDir);
  try {
    console.log(pc.dim(`Handing ${dx.manifest.sourceFile} to Codex (working copy)…`));
    const res = runCodex(dx, cap, { workDir, bypassSandbox: opts.bypassSandbox });

    if (!res.ran) {
      console.log(pc.yellow(res.note));
      if (res.raw && res.raw.trim()) {
        console.log(pc.bold("\nCodex output (why it failed):"));
        console.log(rule);
        console.log(res.raw.trim().split(/\r?\n/).slice(-25).join("\n"));
        console.log(rule);
        console.log(
          pc.dim(
            "Tip: on Windows the native Codex sandbox can clash with AV software (e.g. 360). " +
              "Re-run with --bypass-sandbox, or fix the sandbox. See Help in the web app.",
          ),
        );
      } else {
        console.log(rule);
        console.log(res.prompt);
        console.log(rule);
      }
      return;
    }

    if (res.sessionId) {
      console.log(pc.cyan(`Codex Session ID: ${res.sessionId}`) + pc.dim("  ← add this to README"));
    }
    cleanTransientArtifacts(workDir);
    const diff = unifiedDiff(repoDir, workDir);
    if (diff.trim()) {
      console.log(pc.bold("\nDiff Codex produced:"));
      console.log(rule);
      console.log(diff.trim());
      console.log(rule);
    }

    // Benchmark gate.
    const gate = runGate(dx.manifest.verify, workDir);
    const gatePassed = gate.ran ? gate.passed : diff.trim().length > 0;
    console.log(pc.bold("\nBenchmark gate:"));
    for (const c of gate.checks) {
      const sign = c.kind === "mustNotContain" ? "must not contain" : "must contain";
      console.log(`  ${c.ok ? pc.green("✓") : pc.red("✖")} ${sign} ${pc.dim(JSON.stringify(c.needle))}`);
    }
    console.log(gatePassed ? pc.green(`  gate PASSED — ${gate.reason}`) : pc.red(`  gate FAILED — ${gate.reason}`));

    // Measured impact: replay the traces through the fix for a real after-number.
    if (gatePassed && dx.manifest.eval?.resolvesErrorsMatching?.length) {
      const after = computeMetrics(resolveFailures(traces, dx.manifest.eval.resolvesErrorsMatching), policy);
      const beforePct = Math.round(dx.metrics.toolSuccessRate * 100);
      const afterPct = Math.round(after.toolSuccessRate * 100);
      const resolved = traces.filter((t) => !t.ok).length - after.toolCalls * after.errorRate;
      console.log(pc.bold("\nMeasured impact (trace replay):"));
      console.log(
        `  tool success ${pc.red(`${beforePct}%`)} → ${pc.green(`${afterPct}%`)}` +
          pc.dim(`  (${Math.round(resolved)} failing calls resolved across ${traces.length} traces)`),
      );
    }

    if (gatePassed && opts.apply) {
      applyBack(workDir, repoDir);
      console.log(pc.green("\nMerged: change applied to the agent."));
    } else if (gatePassed) {
      console.log(pc.cyan("\nGate passed. Re-run with --apply to merge, or inspect the diff above."));
    } else {
      console.log(pc.red("\nRolled back: gate failed, the agent is untouched."));
    }
  } finally {
    discard(workDir);
  }
}

const program = new Command();
program
  .name("fettle")
  .description("The night shift for your AI agents — health-check, fix, coach and security-patch idle agents with Codex.")
  .version("0.1.0");

program
  .command("check")
  .description("Health-check every agent and list what needs attention")
  .action(() => {
    process.stdout.write("\n" + banner() + "\n");
    const dxs = allDiagnoses().sort((a, b) => a.health - b.health);
    for (const dx of dxs) process.stdout.write(renderDiagnosis(dx) + "\n\n");
    const sick = dxs.filter((d) => d.findings.length > 0).length;
    console.log(
      sick === 0
        ? pc.green("All agents healthy.")
        : pc.bold(`${sick} of ${dxs.length} agents need maintenance. Run `) +
            pc.cyan("fettle fix|coach|patch <id>") +
            pc.bold(" to act."),
    );
  });

const capOpts = (c: import("commander").Command) =>
  c
    .argument("<id>", "agent id")
    .option("--dry-run", "show the plan without running Codex", false)
    .option("--apply", "merge the fix if the benchmark gate passes", false)
    .option("--bypass-sandbox", "run Codex without its sandbox (use in externally-sandboxed envs)", false);

capOpts(program.command("fix"))
  .description("Repair bugs with Codex (stale schemas, broken calls, retry storms)")
  .action((id, o) => runCapability(id, "fix", { dryRun: o.dryRun, apply: o.apply, bypassSandbox: o.bypassSandbox }));

capOpts(program.command("coach"))
  .description("Refactor to a better professional workflow and explain it")
  .action((id, o) => runCapability(id, "coach", { dryRun: o.dryRun, apply: o.apply, bypassSandbox: o.bypassSandbox }));

capOpts(program.command("patch"))
  .description("Close security holes (prompt injection, secret leakage)")
  .action((id, o) => runCapability(id, "patch", { dryRun: o.dryRun, apply: o.apply, bypassSandbox: o.bypassSandbox }));

program
  .command("watch")
  .option("--interval <minutes>", "how often to run the night shift", "60")
  .description("Run automatically when agents go idle (the night shift)")
  .action((opts) => {
    const mins = Number(opts.interval) || 60;
    console.log(banner());
    console.log(pc.dim(`Night shift armed. Every ${mins} min Fettle will health-check idle agents.`));
    const tick = () => {
      const dxs = allDiagnoses();
      const sick = dxs.filter((d) => d.findings.length > 0);
      const stamp = new Date().toISOString();
      console.log(
        `${pc.dim(stamp)}  checked ${dxs.length} agents · ` +
          (sick.length ? pc.yellow(`${sick.length} need work`) : pc.green("all healthy")),
      );
    };
    tick();
    setInterval(tick, mins * 60_000);
  });

program.parseAsync();
