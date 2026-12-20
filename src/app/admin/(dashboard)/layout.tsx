import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { LogOut } from "lucide-react";
import { LogoMark } from "@/components/ui";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/data/admin";
import { signOut } from "../actions";

async function AdminShell({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="border-b border-line bg-panel/50 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col gap-4 p-4 lg:p-5">
          <div className="flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5">
              <LogoMark className="size-6" />
              <span className="font-display font-bold">Studio admin</span>
            </Link>
            <Link href="/" className="text-xs text-muted hover:text-fg lg:hidden">
              View site
            </Link>
          </div>
          <AdminNav />
          <div className="mt-auto hidden space-y-3 border-t border-line pt-4 text-sm lg:block">
            <Link href="/" className="block text-muted hover:text-fg">
              View site
            </Link>
            <p className="truncate text-xs text-faint" title={user.email}>
              {user.email}
            </p>
            <form action={signOut}>
              <button type="submit" className="flex items-center gap-2 text-muted hover:text-fg">
                <LogOut className="size-4" aria-hidden="true" /> Sign out
              </button>
            </form>
          </div>
          <form action={signOut} className="lg:hidden">
            <button type="submit" className="flex items-center gap-2 text-sm text-muted hover:text-fg">
              <LogOut className="size-4" aria-hidden="true" /> Sign out ({user.email})
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}

function ShellFallback() {
  return (
    <div role="status" aria-label="Checking your admin session" className="flex flex-1 items-center justify-center text-sm text-muted">
      Checking your session…
    </div>
  );
}

/** Admin pages are always rendered per request; this tells Next.js so explicitly. */
async function RequestTimeMarker() {
  await connection();
  return null;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <RequestTimeMarker />
      </Suspense>
      <Suspense fallback={<ShellFallback />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </>
  );
}
