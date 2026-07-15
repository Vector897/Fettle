import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fettle — the night shift for your AI agents",
  description:
    "While you sleep, Fettle uses Codex to health-check every AI agent your team runs, fixes what's degrading, benchmark-gates every change, and hands you a morning report.",
};

// Runs before paint: apply the saved theme so there's no flash.
const themeScript = `(function(){try{var t=localStorage.getItem('fettle-theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Nav />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted">
            <span>Fettle — keep every agent in fine fettle.</span>
            <span className="font-mono">Codex + GPT-5.6 · OpenAI Build Week 2026</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
