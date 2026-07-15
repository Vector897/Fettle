import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact — Fettle" };

export default function Contact() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Contact me</h1>
      <p className="mt-4 text-lg text-muted">Questions, feedback, or want to collaborate on Fettle? Reach out.</p>

      <div className="mt-10 space-y-4">
        <a
          href="https://github.com/Vector897/Fettle"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-teal/40"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="text-fg" aria-hidden>
            <path d="M12 .5C5.7.5.5 5.7.5 12a11.5 11.5 0 0 0 7.9 10.9c.6.1.8-.2.8-.5v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.5 11.5 0 0 0 23.5 12C23.5 5.7 18.3.5 12 .5z" />
          </svg>
          <div>
            <div className="font-semibold text-fg">GitHub</div>
            <div className="font-mono text-sm text-muted">github.com/Vector897/Fettle</div>
          </div>
        </a>

        <a
          href="mailto:EIITF@outlook.com"
          className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-teal/40"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-fg" aria-hidden>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <div>
            <div className="font-semibold text-fg">Email</div>
            <div className="font-mono text-sm text-muted">EIITF@outlook.com</div>
          </div>
        </a>
      </div>

      <p className="mt-10 text-sm text-muted">Fettle — lifecycle infrastructure for AI agents. Powered by Codex + GPT-5.6.</p>
    </main>
  );
}
