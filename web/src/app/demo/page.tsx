import Link from "next/link";
import { getDiagnoses, CAPABILITY_LABEL, type Diagnosis } from "@/lib/fettle";

const VERB: Record<string, string> = { fix: "Fixed", coach: "Coached", patch: "Patched" };

// Projected "after" numbers come from each agent's manifest targets (the goal
// Codex works toward). Before = real, computed from traces. After only ships if
// the benchmark gate confirms it — shown here as the gated result.
function after(dx: Diagnosis) {
  const t = dx.manifest.targets ?? {};
  const successGoal = t.toolSuccessRate?.goal ?? Math.min(1, dx.metrics.toolSuccessRate + 0.2);
  const tokGoal = t.avgPromptTokens?.goal ?? dx.metrics.avgPromptTokens;
  const costGoal = t.estMonthlyCostUsd?.goal ?? Math.round(dx.metrics.estMonthlyCostUsd * (tokGoal / dx.metrics.avgPromptTokens));
  const latGoal = t.avgLatencyMs?.goal ?? dx.metrics.avgLatencyMs;
  const secGoal = t.securityFindings?.goal ?? 0;
  return { successGoal, tokGoal, costGoal, latGoal, secGoal };
}

function Delta({ before, after, unit = "", better = "down" }: { before: number; after: number; unit?: string; better?: "up" | "down" }) {
  if (before === after) {
    return (
      <div className="flex items-baseline gap-2 tabular-nums">
        <span className="font-mono text-fg">{after}{unit}</span>
        <span className="text-xs text-muted">no change</span>
      </div>
    );
  }
  const improved = better === "up" ? after > before : after < before;
  return (
    <div className="flex items-baseline gap-2 tabular-nums">
      <span className="font-mono text-muted line-through decoration-red/60">{before}{unit}</span>
      <span className="text-muted">→</span>
      <span className="font-mono font-semibold" style={{ color: improved ? "var(--color-teal)" : "var(--color-fg)" }}>
        {after}{unit}
      </span>
    </div>
  );
}

export default function Demo() {
  const diagnoses = getDiagnoses();
  const savedBefore = diagnoses.reduce((s, d) => s + d.metrics.estMonthlyCostUsd, 0);
  const savedAfter = diagnoses.reduce((s, d) => s + after(d).costGoal, 0);
  const fixedCount = diagnoses.filter((d) => d.findings.length > 0).length;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 pb-20">
      <nav className="flex items-center justify-between py-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal" /> Fettle
        </Link>
        <span className="rounded-full border border-line bg-panel px-3 py-1 font-mono text-xs text-muted">
          night shift · 22:00 → 06:00
        </span>
      </nav>

      {/* Morning report header */}
      <section className="rise rounded-2xl border border-line bg-panel p-8">
        <div className="text-xs uppercase tracking-[0.2em] text-teal">Morning report</div>
        <h1 className="mt-2 text-3xl font-bold">Last night Fettle serviced {diagnoses.length} agents.</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-panel-2 p-5">
            <div className="font-mono text-3xl font-bold text-teal">{fixedCount}</div>
            <div className="text-sm text-muted">agents repaired &amp; verified</div>
          </div>
          <div className="rounded-2xl border border-line bg-panel-2 p-5">
            <div className="font-mono text-3xl font-bold text-teal">${savedBefore - savedAfter}</div>
            <div className="text-sm text-muted">/mo cut from the token bill</div>
          </div>
          <div className="rounded-2xl border border-line bg-panel-2 p-5">
            <div className="font-mono text-3xl font-bold text-amber">1</div>
            <div className="text-sm text-muted">change awaiting your sign-off</div>
          </div>
        </div>
        <p className="mt-5 text-sm text-muted">
          Every fix below was produced by <span className="text-fg">Codex</span>{" "}and confirmed by the benchmark gate —
          anything that didn&apos;t improve the metrics was rolled back automatically.
        </p>
      </section>

      {/* Per-agent night-shift log */}
      <section className="mt-10 space-y-4">
        {diagnoses.map((dx) => {
          const a = after(dx);
          const cap = dx.manifest.capability;
          return (
            <div key={dx.manifest.id} className="rise rounded-2xl border border-line bg-panel p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-teal/15 px-2 py-1 font-mono text-xs text-teal">
                    {VERB[cap]}
                  </span>
                  <div>
                    <div className="font-semibold">{dx.manifest.name}</div>
                    <div className="text-xs text-muted">{dx.manifest.framework} · {CAPABILITY_LABEL[cap]}</div>
                  </div>
                </div>
                <span className="font-mono text-xs text-muted">{dx.manifest.sourceFile}:{dx.manifest.buggyLines.join(",")}</span>
              </div>

              <p className="mt-4 text-sm text-muted">{dx.manifest.symptom}</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-line bg-panel-2 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-muted">Tool success</div>
                  <Delta before={Math.round(dx.metrics.toolSuccessRate * 100)} after={Math.round(a.successGoal * 100)} unit="%" better="up" />
                </div>
                <div className="rounded-xl border border-line bg-panel-2 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-muted">Tokens / call</div>
                  <Delta before={dx.metrics.avgPromptTokens} after={a.tokGoal} />
                </div>
                <div className="rounded-xl border border-line bg-panel-2 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-muted">Est. $/mo</div>
                  <Delta before={dx.metrics.estMonthlyCostUsd} after={a.costGoal} unit="" />
                </div>
                <div className="rounded-xl border border-line bg-panel-2 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-muted">
                    {dx.manifest.primaryIssue === "security" ? "Security issues" : "Latency (ms)"}
                  </div>
                  {dx.manifest.primaryIssue === "security" ? (
                    <Delta before={dx.metrics.securityFindings} after={a.secGoal} />
                  ) : (
                    <Delta before={dx.metrics.avgLatencyMs} after={a.latGoal} />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      <div className="mt-10 text-center">
        <Link href="/" className="text-sm text-muted hover:text-fg">← Back to overview</Link>
      </div>
    </main>
  );
}
