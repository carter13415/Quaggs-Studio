/** Real LuckPerms console commands for a small rank setup, shown in the hero as an example of the work. */
const cmd = "text-accent-ink"; // the lp command
const arg = "text-[#e8c48a]"; // group, track and permission names
const dim = "text-faint"; // prompt and comments

const LINES: { args: [string, string][] }[] = [
  { args: [["creategroup ", ""], ["vip", arg]] },
  { args: [["group ", ""], ["vip", arg], [" setweight 10", ""]] },
  { args: [["group ", ""], ["vip", arg], [" parent add ", ""], ["default", arg]] },
  { args: [["group ", ""], ["vip", arg], [" permission set ", ""], ["essentials.fly", arg], [" true", ""]] },
  { args: [["group ", ""], ["vip", arg], [' meta setprefix 10 "&d[VIP] "', ""]] },
  { args: [["createtrack ", ""], ["ranks", arg]] },
  { args: [["track ", ""], ["ranks", arg], [" append ", ""], ["default", arg]] },
  { args: [["track ", ""], ["ranks", arg], [" append ", ""], ["vip", arg]] },
];

export function CodeCard({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-block border border-line-strong bg-panel/95 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)] backdrop-blur">
        <figcaption className="flex items-center justify-between border-b border-line px-4 py-2.5 text-xs text-muted">
          <span>Server console</span>
          <span className="text-faint">LuckPerms rank setup</span>
        </figcaption>
        <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[11.5px] leading-[1.7] text-fg sm:text-[12px]">
          <code>
            {LINES.map((line, i) => (
              <span key={i}>
                <span className={dim}>&gt; </span>
                <span className={cmd}>lp </span>
                {line.args.map(([text, tone], j) => (
                  <span key={j} className={tone || undefined}>
                    {text}
                  </span>
                ))}
                {i < LINES.length - 1 ? "\n" : null}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </figure>
  );
}
