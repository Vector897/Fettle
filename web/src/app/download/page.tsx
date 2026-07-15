import type { Metadata } from "next";

export const metadata: Metadata = { title: "Download — Fettle" };

function Cmd({ children }: { children: string }) {
  return (
    <code className="block overflow-x-auto rounded-lg bg-panel-2 px-4 py-3 font-mono text-sm text-fg">{children}</code>
  );
}

const FORMS = [
  {
    tag: "CLI",
    title: "Command line",
    desc: "The core tool. Runs anywhere Node 18+ runs — same command on every OS.",
    steps: ["npm install -g fettle", "fettle check"],
  },
  {
    tag: "Skill",
    title: "Codex / Claude skill",
    desc: "Drop the SKILL.md into your agent so it can run Fettle on demand.",
    steps: ["cp -r skills/fettle ~/.codex/skills/", "# then ask your agent: “use fettle to check my agents”"],
  },
  {
    tag: "Web",
    title: "Web dashboard",
    desc: "Self-host the morning-report dashboard for your team.",
    steps: ["cd web && npm install", "npm run dev   # http://localhost:3000"],
  },
];

const PLATFORMS = [
  ["Windows", "powershell -ExecutionPolicy ByPass -c \"irm https://chatgpt.com/codex/install.ps1 | iex\""],
  ["macOS", "curl -fsSL https://chatgpt.com/codex/install.sh | sh"],
  ["Linux", "curl -fsSL https://chatgpt.com/codex/install.sh | sh"],
];

export default function Download() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Download &amp; install</h1>
      <p className="mt-4 max-w-[65ch] text-lg text-muted">
        Fettle runs in whatever shape fits your workflow — one engine, many surfaces. Cross-platform by construction:
        the CLI is plain Node, so Windows, macOS and Linux use the same commands.
      </p>

      {/* Prereq */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold">1 · Install the Codex CLI (the engine)</h2>
        <p className="mt-2 max-w-[65ch] text-muted">
          Fettle drives OpenAI Codex to do the fixing. Install it, then sign in with your ChatGPT plan or an API key.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {PLATFORMS.map(([os, cmd]) => (
            <div key={os} className="rounded-2xl border border-line bg-panel p-5">
              <div className="mb-3 font-semibold">{os}</div>
              <Cmd>{cmd}</Cmd>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Verify with <code className="font-mono text-fg">codex --version</code>. Codex is included across ChatGPT plans
          (or use an OpenAI API key).
        </p>
      </section>

      {/* Fettle forms */}
      <section className="mt-14">
        <h2 className="text-xl font-semibold">2 · Get Fettle in the form you want</h2>
        <div className="mt-5 space-y-4">
          {FORMS.map((f) => (
            <div key={f.tag} className="rounded-2xl border border-line bg-panel p-6">
              <div className="flex items-center gap-3">
                <span className="rounded-md bg-teal/15 px-2 py-0.5 font-mono text-xs text-teal">{f.tag}</span>
                <h3 className="font-semibold">{f.title}</h3>
              </div>
              <p className="mt-2 max-w-[65ch] text-sm text-muted">{f.desc}</p>
              <div className="mt-4 space-y-2">
                {f.steps.map((s) => (
                  <Cmd key={s}>{s}</Cmd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-2xl border border-line bg-panel p-6">
        <h2 className="text-lg font-semibold">From source</h2>
        <div className="mt-4 space-y-2">
          <Cmd>git clone https://github.com/Vector897/Fettle.git</Cmd>
          <Cmd>cd Fettle/cli &amp;&amp; npm install &amp;&amp; npm run build &amp;&amp; npm link</Cmd>
          <Cmd>fettle check</Cmd>
        </div>
      </section>
    </main>
  );
}
