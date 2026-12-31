import Link from "next/link";

// Kept to the top and the edges, clear of the moon and the text.
const STARS = [
  [5, 30], [12, 12], [20, 24], [29, 9], [36, 20], [66, 11], [73, 25], [81, 8],
  [88, 20], [95, 33], [3, 60], [97, 64],
] as const;

// Closing call-to-action, in the long-break sky: the page that opened at sunrise
// ends at night. The footer sits on these hills.
export default function FinalCta({ isAuthed = false }: { isAuthed?: boolean }) {
  return (
    <section
      id="get-started"
      aria-labelledby="cta-heading"
      data-mode="long"
      className="sky relative overflow-hidden"
    >
      <div aria-hidden className="absolute inset-0">
        {STARS.map(([x, y]) => (
          <span
            key={x}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              animationDelay: `${(x % 7) * -600}ms`,
            }}
            className="absolute h-[5px] w-[5px] rounded-full bg-white motion-safe:animate-[twinkle_4s_ease-in-out_infinite]"
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-2xl px-6 pb-12 pt-20 text-center sm:pt-28">
        <svg aria-hidden viewBox="0 0 80 80" className="mx-auto mb-8 h-20 w-20">
          <path d="M52 8a34 34 0 1 0 20 44A28 28 0 0 1 52 8Z" fill="#f4f1ff" />
        </svg>
        <h2
          id="cta-heading"
          className="text-balance text-[clamp(36px,6vw,64px)] font-bold leading-[1.02] tracking-[-0.03em]"
        >
          Make tonight&apos;s focus count
        </h2>
        <p className="mx-auto mt-5 max-w-md text-[17px] leading-relaxed">
          Run your first session, post it, and see what your friends are up to.
        </p>
        <Link
          href={isAuthed ? "/feed" : "/login"}
          className="mt-9 inline-flex min-h-[56px] items-center justify-center rounded-[16px] bg-white px-8 font-heading text-[19px] font-bold text-[#231F1C] transition-transform hover:bg-white/90 active:scale-[0.985]"
        >
          {isAuthed ? "Open Seshn" : "Start focusing"}
        </Link>
      </div>

      <svg
        aria-hidden
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="relative block h-[90px] w-full sm:h-[120px]"
      >
        <path
          d="M0 62C220 14 460 20 720 62S1200 98 1440 44V121H0Z"
          className="fill-[var(--hill)]"
        />
      </svg>
    </section>
  );
}
