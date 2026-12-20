import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/ui";
import { LoginForm } from "@/components/admin/forms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-10 flex items-center gap-2.5">
          <LogoMark />
          <span className="font-display text-lg font-bold">Quaggy Studios</span>
        </Link>
        <h1 className="text-3xl font-bold">Admin sign in</h1>
        <p className="mt-2 text-sm text-muted">Only accounts listed as admins in the database can sign in.</p>
        {!configured ? (
          <p role="alert" className="mt-6 rounded-block border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">
            Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local and
            restart the server. Setup steps are in the README.
          </p>
        ) : null}
        <div className="mt-8">
          <LoginForm configured={configured} />
        </div>
      </div>
    </main>
  );
}
