export function formatPrice(cents: number, openEnded = false): string {
  const dollars = cents / 100;
  const text = Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(2)}`;
  return openEnded ? `${text}+` : text;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Short reference shown to customers, derived from the request id. */
export function requestReference(id: string): string {
  return `QS-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}
