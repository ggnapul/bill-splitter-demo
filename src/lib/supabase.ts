import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Make a Supabase client that knows who is logged in.
// It reads the login cookie, so only call it on the server.
// The project address and key come from .env.local.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Pages can't set cookies. That's fine: src/proxy.ts does it.
          }
        },
      },
    }
  );
}
