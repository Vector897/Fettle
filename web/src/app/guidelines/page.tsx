import type { Metadata } from "next";

export const metadata: Metadata = { title: "Guidelines — Fettle" };

function Cmd({ children }: { children: string }) {
  return <code className="block overflow-x-auto rounded-lg bg-panel-2 px-4 py-3 font-mono text-sm text-fg">{children}</code>;
}

const COMMANDS = [
  ["fettle check", "Health-check every agent Fettle knows about and list what needs attention."],
  ["fettle fix <id>", "Repair bugs — stale tool schemas, broken calls, retry storms."],
  ["fettle coach <id>", "Refactor to a better professional workflow and explain the change."],
  ["fettle patch <id>", "Close security holes — prompt-injection exposure, leaked secrets."],
  ["fettle watch", "Arm the night shift: maintain idle agents automatically on an interval."],
];

const FLAGS = [
  ["--dry-run", "Show the exact plan Fettle would hand to Codex, without running anything. Zero cost."],
  ["--apply", "Merge the fix into the real agent — but only if the benchmark gate passes."],
  ["--bypass-sandbox", "Run Codex without its OS sandbox. Use when the host sandbox is unavailable (e.g. it clashes with antivirus on Windows)."],
];

export default function Guidelines() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Guidelines</h1>
      <p className="mt-4 max-w-[65ch] text-lg text-muted">How to actually use Fettle, and why every fix is safe by construction.</p>

      <section className="mt-12">
        <h2 className="text-xl font-semibold">The safe loop</h2>
        <ol className="mt-5 grid gap-3 md:grid-cols-2">
          {[
            ["Diagnose", "Fettle turns trace data into metrics + findings, each routed to fix / coach / patch."],
            ["Isolate", "Codex edits a throwaway copy of the agent — never your live code."],
            ["Gate", "A benchmark (a machine-checkable definition of “fixed”) decides merge vs rollback."],
            ["Merge or roll back", "Only --apply on a passing gate touches the real agent. Everything is reversible."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-line bg-panel p-5">
              <div className="font-mono text-xs text-teal">0{i + 1}</div>
              <div className="mt-1 font-semibold">{t}</div>
              <div className="mt-1 text-sm text-muted">{d}</div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-semibold">Commands</h2>
        <div className="mt-5 overflow-hidden rounded-2xl border border-line">
          {COMMANDS.map(([cmd, desc], i) => (
            <div key={cmd} className={`grid gap-2 p-4 md:grid-cols-[minmax(0,16rem)_1fr] ${i > 0 ? "border-t border-line" : ""}`}>
              <code className="font-mono text-sm text-teal">{cmd}</code>
              <span className="text-sm text-muted">{desc}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-semibold">Flags</h2>
        <div className="mt-5 space-y-3">
          {FLAGS.map(([flag, desc]) => (
            <div key={flag} className="rounded-2xl border border-line bg-panel p-5">
              <code className="font-mono text-sm text-fg">{flag}</code>
              <p className="mt-1.5 text-sm text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-semibold">A typical run</h2>
        <div className="mt-5 space-y-2">
          <Cmd>fettle check</Cmd>
          <Cmd>fettle fix support-bot --dry-run     # inspect the plan</Cmd>
          <Cmd>fettle fix support-bot --apply       # fix, gate, merge</Cmd>
        </div>
        <p className="mt-4 max-w-[65ch] text-sm text-muted">
          After a successful run, Fettle prints a <span className="text-fg">Codex Session ID</span>. Keep it — it is your
          proof of how Codex did the work.
        </p>
      </section>
    </main>
  );
}
