import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/types";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) {
    return <p className="text-muted">Questions and answers will be listed here soon. Until then, ask anything through the contact form.</p>;
  }
  return (
    <div className="border-t border-line">
      {faqs.map((faq) => (
        <details key={faq.id} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-lg font-semibold">{faq.question}</span>
            <ChevronDown
              className="mt-1 size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-3xl pb-6 text-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
