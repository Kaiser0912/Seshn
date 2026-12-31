import { SUPPORT_MAILTO } from "@/lib/support";

// Sits on the hills FinalCta ends with, so it shares that section's night mode.
export default function Footer() {
  return (
    <footer data-mode="long" className="sky">
      <div className="bg-[var(--hill)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 pb-8 pt-4 text-[14px] sm:flex-row sm:px-8">
          <span>Seshn © 2026, built by a solo founder</span>
          <a
            href={SUPPORT_MAILTO}
            className="py-2 underline underline-offset-4 hover:no-underline"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
