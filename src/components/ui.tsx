import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-white hover:bg-accent-hover",
  secondary: "border border-line-strong text-fg hover:border-accent-ink hover:text-white",
  ghost: "text-muted hover:text-fg",
  danger: "border border-bad/40 text-bad hover:bg-bad/10",
};

export function buttonClasses(variant: Variant = "primary", size: "md" | "sm" = "md"): string {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-block font-display font-semibold tracking-wide transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-60",
    size === "md" ? "h-11 px-5 text-[0.95rem]" : "h-9 px-3.5 text-sm",
    variants[variant],
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "sm" }) {
  return <Link className={cx(buttonClasses(variant, size), className)} {...props} />;
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("mx-auto w-full max-w-[1200px] px-5 sm:px-8", className)}>{children}</div>;
}

/** Page-level heading used at the top of inner pages. */
export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line">
      <Container className="py-14 sm:py-20">
        <h1 className="max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>
        {children ? <div className="mt-5 max-w-2xl text-lg text-muted">{children}</div> : null}
      </Container>
    </div>
  );
}

export function SectionHeading({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold sm:text-[2.5rem]">{title}</h2>
        {children ? <p className="mt-3 text-muted">{children}</p> : null}
      </div>
      {action}
    </div>
  );
}

/** Isometric block used as the brand mark. */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 3 28 9.5v13L16 29 4 22.5v-13Z" fill="#4a2a93" />
      <path d="M16 3 28 9.5 16 16 4 9.5Z" fill="#9b78f2" />
      <path d="M16 16 28 9.5v13L16 29Z" fill="#7b4ae2" />
      <path d="m20.5 21 5.5 3.2" stroke="#ece8f2" strokeWidth="2.6" strokeLinecap="square" />
    </svg>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "warn" }) {
  const tones = {
    neutral: "border-line-strong text-muted",
    accent: "border-accent/50 text-accent-ink",
    warn: "border-warn/40 text-warn",
  };
  return (
    <span className={cx("inline-flex items-center rounded-block border px-2 py-0.5 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}
