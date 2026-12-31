const steps = [
  {
    title: "Start your timer",
    body: "Pick a length and press Start. Breaks begin on their own, and you can switch to one whenever you need it.",
  },
  {
    title: "Post your session",
    body: "Add the subject and a line about how it went. Share it with everyone, just your followers, or keep it private.",
  },
  {
    title: "See your friends study",
    body: "Their sessions land in your feed. Like them, comment, and keep each other going without a group chat.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="bg-card">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 sm:py-28">
        <h2 className="text-balance text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-0.02em]">
          Three steps, that&apos;s it
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title}>
              <span
                aria-hidden
                className="flex h-11 w-11 items-center justify-center rounded-full bg-accent font-heading text-[20px] font-bold text-on-accent"
              >
                {i + 1}
              </span>
              <h3 className="mt-5 text-[24px] font-bold leading-tight tracking-[-0.01em]">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[40ch] text-[17px] leading-relaxed text-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
