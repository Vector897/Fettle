import Link from "next/link";
import { getDiagnoses, CAPABILITY_LABEL, type Diagnosis } from "@/lib/fettle";

function healthColor(h: number) {
  if (h >= 85) return "var(--color-teal)";
  if (h >= 60) return "var(--color-amber)";
  return "var(--color-red)";
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-sm text-fg">{value}</div>
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

function ScenarioCard({ dx }: { dx: Diagnosis }) {
  const { manifest, metrics, findings, health } = dx;
  return (
    <div className="rise rounded-2xl border border-line bg-panel/70 p-5 backdrop-blur transition hover:border-teal/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-fg">{manifest.name}</div>
          <div className="text-xs text-muted">{manifest.framework}</div>
        </div>
        <div
          className="rounded-lg px-2 py-1 font-mono text-sm font-semibold"
          style={{ color: healthColor(health), background: "color-mix(in srgb, currentColor 12%, transparent)" }}
        >
          {health}
        </div>
      </div>

      <p className="mt-3 line-clamp-3 text-sm text-muted">{manifest.symptom}</p>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
        <Stat label="success" value={`${(metrics.toolSuccessRate * 100).toFixed(0)}%`} />
        <Stat label="tok/call" value={String(metrics.avgPromptTokens)} />
        <Stat label="est. cost" value={`$${metrics.estMonthlyCostUsd}`} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {findings.map((f, i) => (
          <span
            key={i}
            className="rounded-full border px-2.5 py-1 text-[11px]"
            style={{
              borderColor:
                f.severity === "critical"
                  ? "color-mix(in srgb, var(--color-red) 45%, transparent)"
                  : "var(--color-line)",
              color: f.severity === "critical" ? "var(--color-red)" : "var(--color-muted)",
            }}
          >
            {CAPABILITY_LABEL[f.capability]}
          </span>
        ))}
      </div>
    </div>
  );
}

const CAPS = [
  {
    tag: "fix",
    title: "Fix bugs",
    body: "Codex reads the agent's source and traces, finds the broken call or stale tool schema, and opens a fix.",
    accent: "var(--color-red)",
  },
  {
    tag: "coach",
    title: "Coach the workflow",
    body: "Explains the professional pattern the agent is missing — cache-first fetching, tight prompts — and applies the trim.",
    accent: "var(--color-violet)",
  },
  {
    tag: "patch",
    title: "Security patches",
    body: "Scans for prompt-injection exposure and leaked secrets, then patches the hole before it ships.",
    accent: "var(--color-teal)",
  },
];

const STEPS: [string, string][] = [
  ["Idle", "Agents finish work and go quiet — the night shift begins."],
  ["Health check", "Fettle reads traces: tool success, prompt size, latency, cost, security."],
  ["Codex fixes", "It hands the report + repo to Codex, which fixes bugs, coaches, and patches."],
  ["Benchmark gate", "Every change is proven by an eval — merged only if better, else rolled back."],
  ["Morning report", "You wake up to what got fixed, how much was saved, and what needs sign-off."],
];

export default function Home() {
  const diagnoses = getDiagnoses();
  const sick = diagnoses.filter((d) => d.findings.length > 0).length;
  const totalSaved = diagnoses.reduce((s, d) => s + d.metrics.estMonthlyCostUsd, 0);

  return (
    <main className="mx-auto w-full max-w-6xl px-6">
      <nav className="flex items-center justify-between py-6">
        <div className="flex items-center gap-2 font-semibold">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal pulse-dot" />
          Fettle
        </div>
        <div className="flex items-center gap-6 text-sm text-muted">
          <a href="#how" className="hover:text-fg">How it works</a>
          <a href="#agents" className="hover:text-fg">Scenarios</a>
          <Link href="/demo" className="rounded-lg bg-teal px-3 py-1.5 font-medium text-ink hover:bg-teal-dim">
            Live demo
          </Link>
        </div>
      </nav>

      <section className="rise grid gap-8 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" /> OpenAI Build Week · Work &amp; Productivity
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            The night shift for your <span className="text-teal">AI agents</span>.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Your team ships agents, then they rot silently — tools break, prompts bloat, bills creep.
            While you sleep, Fettle uses <span className="text-fg">Codex</span> to health-check every agent,
            fix what&apos;s degrading, benchmark-gate the change, and hand you a morning report.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/demo" className="rounded-xl bg-teal px-5 py-3 font-semibold text-ink hover:bg-teal-dim">
              See the night shift →
            </Link>
            <code className="rounded-xl border border-line bg-panel px-4 py-3 font-mono text-sm text-muted">
              npx fettle check
            </code>
          </div>
        </div>

        <div className="rise rounded-2xl border border-line bg-panel/70 p-6 backdrop-blur">
          <div className="text-xs uppercase tracking-wider text-muted">Tonight&apos;s shift · demo fleet</div>
          <div className="mt-4 flex items-end gap-6">
            <div>
              <div className="font-mono text-4xl font-bold text-red">{sick}</div>
              <div className="text-xs text-muted">agents need work</div>
            </div>
            <div>
              <div className="font-mono text-4xl font-bold text-teal">${totalSaved}</div>
              <div className="text-xs text-muted">/mo in scope to save</div>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {diagnoses.map((d) => (
              <div key={d.manifest.id} className="flex items-center justify-between text-sm">
                <span className="text-muted">{d.manifest.name}</span>
                <span className="font-mono" style={{ color: healthColor(d.health) }}>
                  {d.health}/100
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 py-10 md:grid-cols-3">
        {CAPS.map((c) => (
          <div key={c.tag} className="rounded-2xl border border-line bg-panel/60 p-6">
            <div
              className="mb-3 inline-block rounded-md px-2 py-0.5 font-mono text-xs"
              style={{ color: c.accent, background: "color-mix(in srgb, currentColor 14%, transparent)" }}
            >
              fettle {c.tag}
            </div>
            <h3 className="text-lg font-semibold">{c.title}</h3>
            <p className="mt-2 text-sm text-muted">{c.body}</p>
          </div>
        ))}
      </section>

      <section id="how" className="py-14">
        <h2 className="text-2xl font-bold">How the night shift works</h2>
        <div className="mt-8 grid gap-3 md:grid-cols-5">
          {STEPS.map(([t, b], i) => (
            <div key={t} className="rounded-2xl border border-line bg-panel/50 p-5">
              <div className="font-mono text-xs text-teal">0{i + 1}</div>
              <div className="mt-2 font-semibold">{t}</div>
              <div className="mt-1 text-xs text-muted">{b}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="agents" className="py-12">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Agents in tonight&apos;s fleet</h2>
          <span className="text-sm text-muted">
            {sick} of {diagnoses.length} degraded · live from trace data
          </span>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {diagnoses.map((d) => (
            <ScenarioCard key={d.manifest.id} dx={d} />
          ))}
        </div>
      </section>

      <footer className="border-t border-line py-10 text-sm text-muted">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span>Fettle — keep every agent in fine fettle.</span>
          <span className="font-mono">Codex + GPT-5.6 · OpenAI Build Week 2026</span>
        </div>
      </footer>
    </main>
  );
}
