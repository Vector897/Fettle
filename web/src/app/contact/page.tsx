import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact — Fettle" };

const cardClass =
  "flex items-center gap-4 rounded-2xl border border-line bg-panel p-6 transition-colors hover:border-teal/40";

export default function Contact() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold sm:text-4xl">Contact me</h1>
      <p className="mt-4 text-lg text-muted">Questions, feedback, or want to collaborate on Fettle? Reach out.</p>

      <div className="mt-10 space-y-4">
        <a href="mailto:EIITF@outlook.com" className={cardClass}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-fg" aria-hidden>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <div>
            <div className="font-semibold text-fg">Email</div>
            <div className="font-mono text-sm text-muted">EIITF@outlook.com</div>
          </div>
        </a>

        <a href="https://github.com/Vector897" target="_blank" rel="noopener noreferrer" className={cardClass}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="text-fg" aria-hidden>
            <path d="M12 .5C5.7.5.5 5.7.5 12a11.5 11.5 0 0 0 7.9 10.9c.6.1.8-.2.8-.5v-2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.6.8.5A11.5 11.5 0 0 0 23.5 12C23.5 5.7 18.3.5 12 .5z" />
          </svg>
          <div>
            <div className="font-semibold text-fg">GitHub</div>
            <div className="font-mono text-sm text-muted">github.com/Vector897</div>
          </div>
        </a>

        <a
          href="https://devpost.com/aigc-vm-uk?ref_content=user-portfolio&ref_feature=portfolio&ref_medium=global-nav"
          target="_blank"
          rel="noopener noreferrer"
          className={cardClass}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="text-fg" aria-hidden>
            <path d="M7 3h7.5L20 8.5V17l-4 4H7l-4-4V7l4-4Z" />
            <path d="M9 8h3.5a4 4 0 0 1 0 8H9V8Z" />
          </svg>
          <div>
            <div className="font-semibold text-fg">Devpost</div>
            <div className="font-mono text-sm text-muted">devpost.com/aigc-vm-uk</div>
          </div>
        </a>

        <a href="https://www.youtube.com/@OrionVector" target="_blank" rel="noopener noreferrer" className={cardClass}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="text-fg" aria-hidden>
            <path d="M22 12s0-4-1-6c-.6-1-1.7-1.2-2.5-1.3C16.5 4.5 12 4.5 12 4.5s-4.5 0-6.5.2C4.7 4.8 3.6 5 3 6c-1 2-1 6-1 6s0 4 1 6c.6 1 1.7 1.2 2.5 1.3 2 .2 6.5.2 6.5.2s4.5 0 6.5-.2c.8-.1 1.9-.3 2.5-1.3 1-2 1-6 1-6Z" />
            <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
          </svg>
          <div>
            <div className="font-semibold text-fg">YouTube</div>
            <div className="font-mono text-sm text-muted">youtube.com/@OrionVector</div>
          </div>
        </a>
      </div>

      <p className="mt-10 text-sm text-muted">Fettle — lifecycle infrastructure for AI agents. Powered by Codex + GPT-5.6.</p>
    </main>
  );
}
