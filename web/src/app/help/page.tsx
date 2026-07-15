import type { Metadata } from "next";

export const metadata: Metadata = { title: "Help — Fettle" };

const FAQ: { q: string; a: React.ReactNode }[] = [
  {
    q: "Privacy: does Fettle send my code anywhere?",
    a: (
      <>
        Fettle itself sends nothing and stores nothing. It runs locally and reads your agents&apos; source and trace
        files on your machine. The one network step is Codex: when you run <code className="font-mono text-fg">fix</code>/
        <code className="font-mono text-fg">coach</code>/<code className="font-mono text-fg">patch</code>, the relevant
        code is sent to OpenAI Codex under your own account and plan — exactly as if you used Codex directly. Use{" "}
        <code className="font-mono text-fg">--dry-run</code> to see precisely what would be sent, first.
      </>
    ),
  },
  {
    q: "Will Fettle change my code without asking?",
    a: (
      <>
        No. Codex only ever edits a throwaway copy. Nothing touches your real agent unless the change passes the
        benchmark gate <em>and</em> you pass <code className="font-mono text-fg">--apply</code>. A failing gate is rolled
        back automatically, leaving your code untouched.
      </>
    ),
  },
  {
    q: "What data does Fettle keep?",
    a: <>Only what&apos;s already on disk — your agent files and its own reports. No telemetry, no accounts, no cloud storage.</>,
  },
  {
    q: "On Windows, Codex exits with an error / the sandbox fails.",
    a: (
      <>
        The native Codex sandbox can clash with some Windows antivirus software (e.g. 360), whose system objects break
        its file scan. Re-run with <code className="font-mono text-fg">--bypass-sandbox</code> (Fettle already works on an
        isolated copy), or run Codex inside WSL. If Codex returns instantly with no output, check your Codex plan/usage —
        it may be a quota limit rather than a sandbox issue.
      </>
    ),
  },
  {
    q: "How much does it cost?",
    a: <>Fettle is free and open-source. Codex usage draws on your ChatGPT plan (or API key) — the same billing as using Codex yourself.</>,
  },
  {
    q: "Which agent frameworks are supported?",
    a: <>Fettle is framework-agnostic. Anything with source and trace logs works — LangChain, LangGraph, the OpenAI Agents SDK, or a custom agent.</>,
  },
  {
    q: "What if a fix would make things worse?",
    a: <>It can&apos;t ship. The benchmark gate must pass on a concrete, machine-checkable definition of “fixed” before anything merges; otherwise it rolls back.</>,
  },
];

export default function Help() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Help &amp; FAQ</h1>
      <p className="mt-4 text-lg text-muted">Common questions, including privacy and the Windows sandbox.</p>
      <div className="mt-10 space-y-3">
        {FAQ.map(({ q, a }) => (
          <details key={q} className="group rounded-2xl border border-line bg-panel px-5 py-4 open:bg-panel-2">
            <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold text-fg marker:hidden [&::-webkit-details-marker]:hidden">
              <span className="flex-1">
                <span className="text-teal">Q · </span>
                {q}
              </span>
              <span
                aria-hidden
                className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line text-muted transition-transform duration-200 group-open:rotate-45 group-open:text-teal"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10 text-sm text-muted">
        Still stuck? Head to <a href="/contact" className="text-teal hover:underline">ContactMe</a>.
      </p>
    </main>
  );
}
