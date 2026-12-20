/** A short, real Luau shop handler shown in the hero as an example of the work. */
const k = "text-accent-ink"; // keyword
const f = "text-[#e8c48a]"; // function / call
const s = "text-faint"; // punctuation-ish and comments

export function CodeCard({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-block border border-line-strong bg-panel/95 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)] backdrop-blur">
        <figcaption className="flex items-center justify-between border-b border-line px-4 py-2.5 text-xs text-muted">
          <span>ShopService.luau</span>
          <span className="text-faint">ServerScriptService</span>
        </figcaption>
        <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[11.5px] leading-[1.7] text-fg sm:text-[12px]">
          <code>
            <span className={k}>local</span> Shop = {"{}"}{"\n\n"}
            <span className={k}>function</span> <span className={f}>Shop.purchase</span>(player, itemId){"\n"}
            {"  "}<span className={k}>local</span> item = Catalog[itemId]{"\n"}
            {"  "}<span className={k}>if not</span> item <span className={k}>then return false end</span>{"\n"}
            {"  "}<span className={k}>if</span> <span className={f}>Wallet.spend</span>(player, item.price) <span className={k}>then</span>{"\n"}
            {"    "}<span className={f}>Inventory.add</span>(player, itemId){"\n"}
            {"    "}<span className={k}>return true</span>{"\n"}
            {"  "}<span className={k}>end</span>{"\n"}
            {"  "}<span className={k}>return false</span>{"\n"}
            <span className={k}>end</span>
            <span className={s}>{"\n"}</span>
          </code>
        </pre>
      </div>
    </figure>
  );
}
