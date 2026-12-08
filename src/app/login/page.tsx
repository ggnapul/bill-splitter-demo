import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Log in · Bill Splitter",
};

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-sm px-4 py-10 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Log in</h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        Log in to save your splits. New here? Type an email and password and
        press Sign up.
      </p>
      <LoginForm />
    </div>
  );
}
