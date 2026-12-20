"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp, Images, Inbox, LayoutDashboard, Mail, Settings, Tags } from "lucide-react";
import { cx } from "@/components/ui";

const LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/requests", label: "Requests", icon: Inbox },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/services", label: "Services & prices", icon: Tags },
  { href: "/admin/portfolio", label: "Portfolio", icon: Images },
  { href: "/admin/faqs", label: "FAQs", icon: CircleHelp },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex items-center gap-3 rounded-block px-3 py-2 text-sm transition-colors",
                  active ? "bg-panel-2 text-fg" : "text-muted hover:bg-panel hover:text-fg",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
