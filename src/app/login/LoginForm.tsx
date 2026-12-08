"use client";

import { useActionState } from "react";
import { authenticate } from "@/app/actions";

const inputClass =
  "mt-2 h-12 w-full rounded-lg border border-stone-300 bg-white px-3 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-950";

export default function LoginForm() {
  // useActionState runs the server action and gives back its result
  // (an error message) plus whether it is still working.
  const [state, formAction, isPending] = useActionState(authenticate, null);

  return (
    <form
      action={formAction}
      className="mt-8 space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      <div>
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={6}
          required
          className={inputClass}
        />
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          At least 6 characters.
        </p>
      </div>

      {state?.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
        >
          {state.error}
        </p>
      )}

      {/* Both buttons send the form. "mode" tells the server which one. */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="submit"
          name="mode"
          value="login"
          disabled={isPending}
          className="h-11 rounded-lg bg-emerald-700 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Log in
        </button>
        <button
          type="submit"
          name="mode"
          value="signup"
          disabled={isPending}
          className="h-11 rounded-lg border border-stone-300 text-sm font-semibold hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:hover:bg-stone-800"
        >
          Sign up
        </button>
      </div>
    </form>
  );
}
