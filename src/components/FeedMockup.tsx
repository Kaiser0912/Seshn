import { Flame, MessageCircle } from "lucide-react";

// An example post, drawn like the app's SessionCard. The person is made up.
export default function FeedMockup() {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-16">
      <article
        aria-label="Example post"
        className="rounded-[24px] border border-border bg-card p-6 sm:p-8 lg:order-none"
      >
        <header className="flex items-center gap-3.5">
          <span
            aria-hidden
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F766E] text-[15px] font-medium text-white"
          >
            AR
          </span>
          <div>
            <div className="text-[16px] font-medium">Arjun Rao</div>
            <div className="text-[14px] text-muted">2 hours ago</div>
          </div>
        </header>
        <div className="mt-6 font-heading text-[clamp(44px,6vw,64px)] font-bold leading-none tracking-[-0.03em] tabular-nums">
          3 hr 20 min
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} aria-hidden className="h-3 w-3 rounded-full bg-accent" />
          ))}
          <span className="ml-1.5 text-[15px] text-muted">8 pomodoros</span>
        </div>
        <span className="mt-5 inline-block rounded-full border-[0.5px] border-accent-line bg-accent-soft px-3.5 py-1.5 text-[14px] text-accent">
          Electrostatics
        </span>
        <p className="mt-4 text-[17px] leading-relaxed">
          Finally cracked Gauss&apos;s law. Phone in another room.
        </p>
        <footer className="mt-6 flex items-center gap-5 border-t border-border pt-5 text-[15px] text-muted">
          <span className="flex items-center gap-1.5 text-accent">
            <Flame size={19} aria-hidden className="fill-accent" />
            14<span className="sr-only"> likes</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MessageCircle size={19} aria-hidden />
            3<span className="sr-only"> comments</span>
          </span>
        </footer>
      </article>

      <div>
        <h2 className="text-balance text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-0.02em]">
          Studying feels different when friends can see it
        </h2>
        <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-muted">
          Every post comes from the timer, so the hours are real. Keep a streak,
          set a daily target, and let your friends notice.
        </p>
      </div>
    </section>
  );
}
