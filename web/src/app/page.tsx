import Link from "next/link";
import { getDiagnoses, CAPABILITY_LABEL, type Diagnosis } from "@/lib/fettle";

function healthColor(h: number) {
  if (h >= 85) return "var(--color-teal)";
  if (h >= 60) return "var(--color-amber)";
  return "var(--color-red)";
}

function Logo() {
  return (
    <span className="flex items-center gap-2 font-semibold tracking-tight">
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
        <circle cx="10" cy="10" r="9" stroke="var(--color-teal)" strokeOpacity="0.35" />
        <path d="M10 3v14M3 10h14M5 5l10 10M15 5L5 15" stroke="var(--color-teal)" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="10" cy="10" r="2.4" fill="var(--color-teal)" />
      </svg>
      Fettle
    </span>
  );
}

/* Hero terminal — the actual `fettle check` output, rendered from real data.
   Authentic and technical, not the SaaS hero-metric template. */
function Terminal({ diagnoses }: { diagnoses: Diagnosis[] }) {
  const sick = diagnoses.filter((d) => d.findings.length > 0).length;
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#080b12] font-mono text-[13px] leading-relaxed shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-xs text-muted">fettle — night shift</span>
      </div>
      <div className="space-y-2.5 p-4">
        <div className="text-muted">
          <span className="text-teal">$</span> npx fettle check
        </div>
        {diagnoses.map((d) => (
          <div key={d.manifest.id}>
            <div className="flex items-center gap-2">
              <span
                className="rounded px-1.5 tabular-nums"
                style={{ color: healthColor(d.health), background: "color-mix(in srgb, currentColor 14%, transparent)" }}
              >
                {d.health}/100
              </span>
              <span className="text-fg">{d.manifest.name}</span>
              <span className="text-muted">{d.manifest.framework}</span>
            </div>
            <div className="pl-1 text-muted tabular-nums">
              success {Math.round(d.metrics.toolSuccessRate * 100)}% · {d.metrics.avgPromptTokens}tok · ~${d.metrics.estMonthlyCostUsd}/mo
              {d.findings[0] && (
                <span>
                  {"  "}
                  <span className="text-red">✖</span> {d.findings[0].title}{" "}
                  <span className="text-teal">→ fettle {d.findings[0].capability}</span>
                </span>
              )}
            </div>
          </div>
        ))}
        <div className="border-t border-line pt-2.5 text-fg">
          {sick} of {diagnoses.length} agents need maintenance.
        </div>
      </div>
    </div>
  );
}

function ScenarioCard({ dx, featured }: { dx: Diagnosis; featured?: boolean }) {
  const { manifest, metrics, findings, health } = dx;
  return (
    <div
      className={`rounded-2xl border bg-panel p-5 transition-colors duration-300 hover:border-teal/40 ${
        featured ? "border-red/30" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-fg">{manifest.name}</div>
          <div className="text-xs text-muted">{manifest.framework}</div>
        </div>
        <div className="tabular-nums font-mono text-sm font-semibold" style={{ color: healthColor(health) }}>
          {health}
        </div>
      </div>

      {/* health bar */}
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
          <span
            key={i}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] text-muted"
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: f.severity === "critical" ? "var(--color-red)" : "var(--color-amber)" }}
            />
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

const STEPS: [string, string][] = [
  ["Idle", "Agents finish work and go quiet. The night shift begins."],
  ["Health check", "Traces are read: tool success, prompt size, latency, cost, security."],
  ["Codex acts", "The report and repo go to Codex, which fixes, coaches, and patches."],
  ["Benchmark gate", "Every change is proven by an eval — merged only if better, else rolled back."],
  ["Morning report", "You wake to what got fixed, what it saved, and what needs sign-off."],
];

export default function Home() {
  const diagnoses = getDiagnoses();
  const sick = diagnoses.filter((d) => d.findings.length > 0).length;

  return (
    <main className="mx-auto w-full max-w-6xl px-6">
      <nav className="sticky top-0 z-10 -mx-6 flex items-center justify-between border-b border-line/60 bg-ink/70 px-6 py-4 backdrop-blur-sm">
        <Logo />
        <div className="flex items-center gap-6 text-sm text-muted">
          <a href="#how" className="hidden transition-colors hover:text-fg sm:inline">How it works</a>
          <a href="#fleet" className="hidden transition-colors hover:text-fg sm:inline">Fleet</a>
          <Link href="/demo" className="rounded-lg bg-teal px-3 py-1.5 font-medium text-ink transition-colors hover:bg-teal-dim">
            Live demo
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="grid gap-10 py-16 md:grid-cols-[1.05fr_0.95fr] md:items-center md:py-20">
        <div className="rise">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-teal pulse-dot" /> OpenAI Build Week · Work &amp; Productivity
          </div>
          <h1 className="max-w-xl text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[1.05]">
            The night shift for your <span className="text-teal">AI agents</span>.
          </h1>
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-muted">
            Teams ship agents, then they rot silently — tools break, prompts bloat, bills creep. While you sleep, Fettle
            uses <span className="text-fg">Codex</span>{" "}to health-check every agent, fix what&apos;s degrading,
            benchmark-gate the change, and hand you a morning report.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/demo" className="rounded-xl bg-teal px-5 py-3 font-semibold text-ink transition-colors hover:bg-teal-dim">
              See the night shift →
            </Link>
            <code className="rounded-xl border border-line bg-panel px-4 py-3 font-mono text-sm text-muted">
              npx fettle check
            </code>
          </div>
        </div>
        <div className="rise d1">
          <Terminal diagnoses={diagnoses} />
        </div>
      </section>

      {/* Capabilities — editorial list, not a card grid */}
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

      {/* How it works — a real ordered sequence, so the timeline earns its numbers */}
      <section id="how" className="py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">How the night shift works</h2>
        <ol className="mt-8 grid gap-3 md:grid-cols-5">
          {STEPS.map(([t, b], i) => (
            <li key={t} className="relative rounded-2xl border border-line bg-panel p-5">
              <div className="tabular-nums font-mono text-xs text-teal">{`0${i + 1} / 05`}</div>
              <div className="mt-2 font-semibold">{t}</div>
              <div className="mt-1.5 text-sm leading-relaxed text-muted">{b}</div>
            </li>
          ))}
        </ol>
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

      <footer className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line py-10 text-sm text-muted">
        <span>Fettle — keep every agent in fine fettle.</span>
        <span className="font-mono">Codex + GPT-5.6 · OpenAI Build Week 2026</span>
      </footer>
    </main>
  );
}
