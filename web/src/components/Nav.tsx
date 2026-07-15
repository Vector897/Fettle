"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS: [string, string][] = [
  ["Home", "/"],
  ["Download", "/download"],
  ["Guidelines", "/guidelines"],
  ["Help", "/help"],
  ["ContactMe", "/contact"],
];

function Logo() {
  return (
    <Link href="/" aria-label="Fettle home" className="flex items-center">
      <span className="relative block h-9 w-28 sm:w-32">
        <Image
          src="/brand/fettle-wordmark-dark.png"
          alt=""
          fill
          sizes="128px"
          loading="eager"
          className="brand-wordmark-dark object-contain object-left"
        />
        <Image
          src="/brand/fettle-wordmark-light.png"
          alt=""
          fill
          sizes="128px"
          loading="eager"
          className="brand-wordmark-light object-contain object-left"
        />
      </span>
    </Link>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    setTheme((document.documentElement.getAttribute("data-theme") as "dark" | "light") || "dark");
  }, []);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("fettle-theme", next);
    } catch {}
  }
  return (
    <button
      onClick={toggle}
      aria-label="Toggle light / dark theme"
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:text-fg"
    >
      {theme === "dark" ? (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu on route change.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <nav className="sticky top-0 z-20 border-b border-line/60 bg-ink/70 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-6">
        <Logo />

        <div className="flex items-center gap-1 sm:gap-2">
          {/* Desktop links */}
          <div className="hidden items-center gap-1 sm:flex">
            {LINKS.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  isActive(href) ? "bg-panel text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          <ThemeToggle />

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:text-fg sm:hidden"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <div className="border-t border-line/60 bg-ink/95 sm:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-5 py-2">
            {LINKS.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className={`rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActive(href) ? "text-teal" : "text-muted hover:text-fg"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
