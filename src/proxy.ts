import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

/**
 * Runs only for /admin routes. Refreshes the Supabase session cookie and sends
 * visitors without a session to the login page. This is an optimistic check:
 * every admin page and action verifies admin rights again on the server, and
 * the database enforces them with row level security.
 */
export async function proxy(request: NextRequest) {
  const env = getSupabaseEnv();
  const isLogin = request.nextUrl.pathname === "/admin/login";
  if (!env) {
    return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && !isLogin) {
    const url = new URL("/admin/login", request.url);
    const redirected = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) redirected.cookies.set(cookie);
    return redirected;
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
