const STEPS = [
  {
    title: "Send a request",
    body: "Describe what you need, your budget range and any references. It takes a few minutes and costs nothing.",
  },
  {
    title: "Review and quote",
    body: "We read through it, ask anything that is unclear, and reply with a fixed price and an estimated timeline.",
  },
  {
    title: "Build with check-ins",
    body: "Work starts once you accept the quote. You get progress updates and previews along the way.",
  },
  {
    title: "Deliver and revise",
    body: "You receive the finished work with setup notes. Revisions are handled within the agreed scope.",
  },
];

export function ProcessSteps() {
  return (
    <ol className="grid gap-px overflow-hidden rounded-block border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, i) => (
        <li key={step.title} className="bg-ink p-6 sm:p-7">
          <span className="font-display text-sm font-semibold text-accent-ink">Step {i + 1}</span>
          <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
          <p className="mt-2 text-sm text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
