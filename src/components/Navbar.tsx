"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Navbar({ isAuthed = false }: { isAuthed?: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const cta = `inline-flex min-h-[44px] items-center rounded-[14px] px-5 text-[15px] font-medium transition-colors ${
    scrolled
      ? "bg-accent text-on-accent hover:bg-accent-strong"
      : "bg-white text-[#231F1C] hover:bg-white/90"
  }`;

  return (
    // Sits on the hero's sky at the top, so it starts white on nothing.
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-border bg-card text-foreground"
          : "border-transparent text-white"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
        <Link
          href="/"
          aria-label="Seshn home"
          className="flex items-center gap-2.5 font-heading text-[21px] font-bold tracking-[-0.01em]"
        >
          <span
            aria-hidden
            className={`h-3 w-3 rounded-full ${scrolled ? "bg-accent" : "bg-[var(--sun)]"}`}
          />
          Seshn
        </Link>

        {isAuthed ? (
          <Link href="/feed" className={cta}>
            Open Seshn
          </Link>
        ) : (
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="hidden text-[15px] font-medium hover:underline sm:inline"
            >
              Sign in
            </Link>
            <Link href="/login" className={cta}>
              Start focusing
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
