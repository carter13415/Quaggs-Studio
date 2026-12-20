const POLICIES = [
  {
    title: "Quotes before work",
    body: "Every request is reviewed first. You receive a fixed price for the agreed scope, and work only starts after you accept it.",
  },
  {
    title: "Revisions",
    body: "Graphics include two rounds of revisions. Development work includes fixes for anything that does not match the agreed scope. New features or scope changes are quoted separately.",
  },
  {
    title: "Delivery estimates",
    body: "Listed turnarounds are typical, not guaranteed. A delivery estimate is given with your quote after review, and you are told straight away if anything changes.",
  },
  {
    title: "Payments",
    body: "No payment is taken on this website. Payment details are arranged directly by email once you have accepted a quote.",
  },
];

export function Policies() {
  return (
    <dl className="grid gap-x-12 gap-y-10 md:grid-cols-2">
      {POLICIES.map((p) => (
        <div key={p.title} className="border-t border-line pt-6">
          <dt className="font-display text-xl font-semibold">{p.title}</dt>
          <dd className="mt-2 text-muted">{p.body}</dd>
        </div>
      ))}
    </dl>
  );
}
