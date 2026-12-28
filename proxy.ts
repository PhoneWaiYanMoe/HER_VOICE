import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { buildCsp } from "@/lib/csp";
import { supabasePublicEnv } from "@/lib/supabase/env";

/**
 * Runs before every page request:
 * 1. Generates a fresh CSP nonce (Next.js applies it to its own scripts).
 * 2. Refreshes the Supabase session cookie so Server Components see a valid JWT.
 * 3. Sends signed-out visitors on /staff/* to the staff login. This is only the
 *    first gate: each staff page checks the role again, and RLS enforces it.
 */
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const env = supabasePublicEnv();
  const csp = buildCsp({
    nonce,
    supabaseUrl: env?.url,
    isDev: process.env.NODE_ENV === "development",
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  if (env) {
    const supabase = createServerClient(env.url, env.key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request: { headers: requestHeaders } });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });
    // Validates and, if needed, refreshes the session. Do not remove.
    const { data } = await supabase.auth.getClaims();

    const path = request.nextUrl.pathname;
    const open = path === "/staff/login";
    if (path.startsWith("/staff") && !open && !data?.claims?.sub) {
      const login = NextResponse.redirect(new URL("/staff/login", request.url));
      login.headers.set("Content-Security-Policy", csp);
      return login;
    }
  }

  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|icons/|manifest.webmanifest|sw.js|offline).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
