import { formatPrice } from "@/lib/format";
import type { PriceItem } from "@/lib/types";

/** Menu-style list: item name, dotted leader, starting price. */
export function PriceList({ items, compact = false }: { items: PriceItem[]; compact?: boolean }) {
  if (items.length === 0) {
    return <p className="text-sm text-faint">Prices for this service are quoted per project.</p>;
  }
  return (
    <dl className={compact ? "space-y-2" : "space-y-3"}>
      {items.map((item) => (
        <div key={item.id}>
          <div className="flex items-baseline gap-3">
            <dt className={compact ? "text-sm text-muted" : "text-fg"}>{item.name}</dt>
            <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-3px] border-b border-dotted border-line-strong" />
            <dd className={compact ? "font-display text-sm font-semibold text-fg" : "font-display text-lg font-semibold text-fg"}>
              <span className="sr-only">from </span>
              {formatPrice(item.price_cents, item.open_ended)}
            </dd>
          </div>
          {item.note && !compact ? <p className="mt-1 text-sm text-faint">{item.note}</p> : null}
        </div>
      ))}
    </dl>
  );
}

export function lowestPrice(items: PriceItem[]): string | null {
  if (items.length === 0) return null;
  const min = items.reduce((a, b) => (b.price_cents < a.price_cents ? b : a));
  return formatPrice(min.price_cents);
}
