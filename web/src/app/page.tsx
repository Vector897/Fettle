import Link from "next/link";
import CodeBlock from "@/components/CodeBlock";
import { getDiagnoses, CAPABILITY_LABEL, type Diagnosis } from "@/lib/fettle";

function healthColor(h: number) {
  if (h >= 85) return "var(--color-teal)";
  if (h >= 60) return "var(--color-amber)";
  return "var(--color-red)";
}

/* Hero terminal — the actual `fettle check` output, rendered from real data. */
function Terminal({ diagnoses }: { diagnoses: Diagnosis[] }) {
  const sick = diagnoses.filter((d) => d.findings.length > 0).length;
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#080b12] font-mono text-[13px] leading-relaxed">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-xs text-[#8a94ab]">fettle — guardian</span>
      </div>
      <div className="space-y-2.5 p-4 text-[#c6cede]">
        <div className="text-[#8a94ab]">
          <span className="text-[#34e2c4]">$</span> npx fettle check
        </div>
        {diagnoses.map((d) => (
          <div key={d.manifest.id}>
            <div className="flex items-center gap-2">
              <span
                className="rounded px-1.5 tabular-nums"
                style={{ color: healthColor(d.health), background: "color-mix(in srgb, currentColor 16%, transparent)" }}
              >
                {d.health}/100
              </span>
              <span className="text-[#e8ecf4]">{d.manifest.name}</span>
              <span className="text-[#8a94ab]">{d.manifest.framework}</span>
            </div>
            <div className="pl-1 text-[#8a94ab] tabular-nums">
              success {Math.round(d.metrics.toolSuccessRate * 100)}% · {d.metrics.avgPromptTokens}tok · ~${d.metrics.estMonthlyCostUsd}/mo
              {d.findings[0] && (
                <span>
                  {"  "}
                  <span className="text-[#ff6b6b]">✖</span> {d.findings[0].title}{" "}
                  <span className="text-[#34e2c4]">→ fettle {d.findings[0].capability}</span>
                </span>
              )}
            </div>
          </div>
        ))}
        <div className="border-t border-white/10 pt-2.5 text-[#e8ecf4]">
          {sick} of {diagnoses.length} agents need maintenance.
        </div>
      </div>
    </div>
  );
}

function ScenarioCard({ dx, featured }: { dx: Diagnosis; featured?: boolean }) {
  const { manifest, metrics, findings, health } = dx;
  return (
    <div className={`rounded-2xl border bg-panel p-5 transition-colors duration-300 hover:border-teal/40 ${featured ? "border-red/30" : "border-line"}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-fg">{manifest.name}</div>
          <div className="text-xs text-muted">{manifest.framework}</div>
        </div>
        <div className="tabular-nums font-mono text-sm font-semibold" style={{ color: healthColor(health) }}>
          {health}
        </div>
      </div>
      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-panel-2">
        <div className="h-full rounded-full" style={{ width: `${health}%`, background: healthColor(health) }} />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">{manifest.symptom}</p>
      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4 tabular-nums">
        <div>
          <div className="font-mono text-sm text-fg">{(metrics.toolSuccessRate * 100).toFixed(0)}%</div>
          <div className="text-[11px] text-muted">success</div>
        </div>
        <div>
          <div className="font-mono text-sm text-fg">{metrics.avgPromptTokens}</div>
          <div className="text-[11px] text-muted">tok/call</div>
        </div>
        <div>
          <div className="font-mono text-sm text-fg">${metrics.estMonthlyCostUsd}</div>
          <div className="text-[11px] text-muted">est/mo</div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {findings.map((f, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: f.severity === "critical" ? "var(--color-red)" : "var(--color-amber)" }} />
            {CAPABILITY_LABEL[f.capability]}
          </span>
        ))}
      </div>
    </div>
  );
}

const CAPS = [
  { tag: "fix", accent: "var(--color-red)", title: "Fix bugs", body: "Codex reads the agent's source and traces, finds the broken call or stale tool schema, and opens the smallest fix that resolves it." },
  { tag: "coach", accent: "var(--color-violet)", title: "Coach the workflow", body: "Explains the professional pattern the agent is missing — cache-first fetching, tight prompts, capped retries — then applies it." },
  { tag: "patch", accent: "var(--color-teal)", title: "Security patches", body: "Scans traces for prompt-injection exposure and leaked secrets, then patches the hole before it ever ships." },
];

const RUN_STEPS: [string, string, string][] = [
  ["01", "npx fettle check", "Fettle reads each agent's traces and prints a health report — success rate, prompt size, cost, security."],
  ["02", "npx fettle fix support-bot --dry-run", "See the exact plan Fettle would hand to Codex, without running anything."],
  ["03", "npx fettle fix support-bot --apply", "Codex fixes a working copy; the benchmark gate verifies it; only then is it merged."],
  ["04", "npx fettle watch", "Arm the guardian — Fettle maintains idle agents automatically, with or without you watching."],
];

export default function Home() {
  const diagnoses = getDiagnoses();
  const sick = diagnoses.filter((d) => d.findings.length > 0).length;

  return (
    <main className="mx-auto w-full max-w-6xl px-6">
      {/* Hero */}
      <section className="grid gap-10 py-16 md:grid-cols-[1.05fr_0.95fr] md:items-center md:py-20">
        <div className="rise">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-teal pulse-dot" /> Agent lifecycle infrastructure
          </div>
          <h1 className="max-w-xl text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[1.05]">
            The guardian process for <span className="text-teal">every AI agent</span>.
          </h1>
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-muted">
            Agents rot silently — tools break, prompts bloat, bills creep. Fettle is the infrastructure that runs in the
            background and keeps every agent you ship healthy for its whole life: it uses{" "}
            <span className="text-fg">Codex</span>{" "}to diagnose, fix, coach, and harden each one, benchmark-gating every
            change so nothing ever silently degrades.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/demo" className="rounded-xl bg-teal px-5 py-3 font-semibold text-ink transition-colors hover:bg-teal-dim">
              See it in action →
            </Link>
            <Link href="/download" className="rounded-xl border border-line bg-panel px-5 py-3 font-medium text-fg transition-colors hover:border-teal/40">
              Download
            </Link>
          </div>
        </div>
        <div className="rise d1">
          <Terminal diagnoses={diagnoses} />
        </div>
      </section>

      {/* How to run — the demo walkthrough */}
      <section className="py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">Run it in four commands</h2>
        <p className="mt-3 max-w-[60ch] text-muted">
          Fettle is a real CLI, not a mockup. Point it at your agents and watch the guardian work.
        </p>
        <div className="mt-8 space-y-3">
          {RUN_STEPS.map(([n, cmd, desc]) => (
            <div key={n} className="grid items-center gap-3 rounded-2xl border border-line bg-panel p-5 md:grid-cols-[auto_minmax(0,22rem)_1fr] md:gap-4">
              <div className="tabular-nums font-mono text-sm text-teal">{n}</div>
              <CodeBlock>{cmd}</CodeBlock>
              <p className="text-sm text-muted">{desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link href="/guidelines" className="text-teal hover:underline">Full guidelines →</Link>
          <Link href="/download" className="text-teal hover:underline">Install (Windows / Mac / Linux) →</Link>
        </div>
      </section>

      {/* Capabilities */}
      <section className="py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">One coach, three jobs.</h2>
        <p className="mt-3 max-w-[60ch] text-muted">Fettle is a maintenance engineer for your agents. Every night it does the work no one has time for.</p>
        <div className="mt-8 border-t border-line">
          {CAPS.map((c) => (
            <div key={c.tag} className="grid items-baseline gap-3 border-b border-line py-6 md:grid-cols-[220px_1fr]">
              <div className="font-mono text-sm" style={{ color: c.accent }}>fettle {c.tag}</div>
              <div>
                <h3 className="text-lg font-semibold">{c.title}</h3>
                <p className="mt-1.5 max-w-[70ch] text-muted">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Fleet detail */}
      <section id="fleet" className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">Tonight&apos;s fleet</h2>
          <span className="text-sm text-muted tabular-nums">{sick} of {diagnoses.length} degraded · computed live from trace data</span>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {diagnoses.map((d, i) => (
            <ScenarioCard key={d.manifest.id} dx={d} featured={i === 0} />
          ))}
        </div>
      </section>
    </main>
  );
}
