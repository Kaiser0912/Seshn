import Link from "next/link";
import StatRow from "@/components/StatRow";

// Landing hero: the app's own focus sky, full width, with the sun coming up
// behind the hills. The page is one session from here down: it opens at sunrise
// and closes at night (FinalCta).
export default function Hero({
  isAuthed = false,
  totalMinutes,
}: {
  isAuthed?: boolean;
  totalMinutes: number;
}) {
  return (
    <section
      id="top"
      data-mode="focus"
      className="sky relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div className="relative z-10 mx-auto w-full max-w-4xl px-6 pt-32 text-center sm:pt-36">
        <h1 className="rise text-balance text-[clamp(48px,9vw,92px)] font-bold leading-[0.98] tracking-[-0.035em]">
          Your focus, made social.
        </h1>
        <p
          style={{ animationDelay: "90ms" }}
          className="rise mx-auto mt-6 max-w-xl text-pretty text-[18px] leading-relaxed sm:text-[20px]"
        >
          Run a Pomodoro timer, post what you did, and see what your friends are
          studying.
        </p>
        <div
          style={{ animationDelay: "180ms" }}
          className="rise mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link
            href={isAuthed ? "/feed" : "/login"}
            className="inline-flex min-h-[56px] w-full max-w-[320px] items-center justify-center rounded-[16px] bg-white px-8 font-heading text-[19px] font-bold text-[#231F1C] transition-transform hover:bg-white/90 active:scale-[0.985] sm:w-auto"
          >
            {isAuthed ? "Open Seshn" : "Start focusing"}
          </Link>
          <a
            href="#try"
            className="inline-flex min-h-[56px] w-full max-w-[320px] items-center justify-center rounded-[16px] bg-card px-7 text-[16px] font-medium transition-colors hover:bg-well-strong sm:w-auto"
          >
            Try the timer
          </a>
        </div>
        {!isAuthed && (
          <p
            style={{ animationDelay: "240ms" }}
            className="rise mt-5 text-[14px]"
          >
            Free. Sign in with Google.
          </p>
        )}
      </div>

      {/* The sun sits in the gap under the text and never behind it. */}
      <div aria-hidden className="relative mt-auto h-[260px] sm:h-[310px]">
        <div className="absolute bottom-0 left-1/2 h-[200px] w-[200px] -translate-x-1/2 sm:h-[230px] sm:w-[230px]">
          <div className="sunrise relative h-full w-full">
            <span className="absolute -inset-[13%] rounded-full bg-[var(--sun)] opacity-20 motion-safe:animate-[breathe_6s_ease-in-out_infinite]" />
            <span className="absolute inset-0 rounded-full bg-[var(--sun)]" />
          </div>
        </div>
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[150px] w-full sm:h-[180px]"
        >
          <path
            d="M0 96C180 30 380 24 600 84S1060 150 1440 48V200H0Z"
            className="fill-[var(--hill)] opacity-60"
          />
          <path
            d="M0 150C260 96 500 104 760 146S1220 176 1440 118V200H0Z"
            className="fill-[var(--hill)]"
          />
        </svg>
      </div>

      <StatRow totalMinutes={totalMinutes} />
    </section>
  );
}
