import { Plus } from "lucide-react";
import { SUPPORT_MAILTO } from "@/lib/support";

// Three-question FAQ (Step 26) — the objections people actually have, nothing
// more. Native <details>/<summary>: accordion behavior, keyboard support, and
// SEO-readable answers for free, zero client JS.
const items = [
  {
    q: "Is it free?",
    a: "Yes. The timer, the feed, streaks, daily goals — all of it. Sign in with Google and start your first session.",
  },
  {
    q: "Do I need friends on it?",
    a: "No. The timer, streaks, and daily goal work solo from day one. Friends make it better — their sessions show up in your feed and yours in theirs — and the Explore tab helps you find people to follow.",
  },
  {
    q: "What stops cheating?",
    a: "Posts come from the timer, not a text box. There's no field to type “3 hours” into — you run the session, then post what you actually did. That's the whole point: discipline made visible.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="mx-auto max-w-2xl px-6 sm:px-8">
        <h2
          className="text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-0.02em]"
        >
          Quick answers.
        </h2>

        <div className="mt-10 border-t border-border">
          {items.map(({ q, a }) => (
            <details key={q} className="group border-b border-border">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-5 text-left text-base font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 sm:text-lg [&::-webkit-details-marker]:hidden">
                {q}
                <Plus
                  size={18}
                  aria-hidden
                  className="shrink-0 text-accent transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                />
              </summary>
              <p className="pb-6 text-muted leading-relaxed">{a}</p>
            </details>
          ))}
        </div>

        <p className="mt-8 text-sm text-muted">
          Still have questions?{" "}
          <a
            href={SUPPORT_MAILTO}
            className="text-accent underline underline-offset-4 transition-colors hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-sm"
          >
            Email me
          </a>{" "}
          — I read everything.
        </p>
      </div>
    </section>
  );
}
