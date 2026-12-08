import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions";
import { createClient } from "@/lib/supabase";
import ThemeToggle from "./ThemeToggle";

const linkClass =
  "rounded-md px-2 py-1 text-sm font-medium text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100";

export default function Header() {
  return (
    <header className="border-b border-stone-200 dark:border-stone-800">
      <div className="mx-auto flex h-16 w-full max-w-4xl items-center gap-2 px-4">
        <Link href="/" className={linkClass}>
          Calculator
        </Link>
        <Link href="/history" className={linkClass}>
          History
        </Link>

        <div className="ml-auto flex items-center gap-3">
          {/* Who is logged in depends on the visitor, so it loads separately. */}
          <Suspense fallback={null}>
            <AuthStatus />
          </Suspense>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

async function AuthStatus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return (
      <Link
        href="/login"
        className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
      >
        Log in
      </Link>
    );
  }

  return (
    <form action={logout} className="flex items-center gap-3">
      <span className="hidden max-w-48 truncate text-sm text-stone-500 sm:inline dark:text-stone-400">
        {data.user.email}
      </span>
      <button
        type="submit"
        className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800"
      >
        Log out
      </button>
    </form>
  );
}
