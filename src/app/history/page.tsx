import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase";
import { formatMoney } from "@/lib/split";

export const metadata: Metadata = {
  title: "History · Bill Splitter",
};

export default function HistoryPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        History
      </h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        Every split you saved, newest first.
      </p>

      {/* The list depends on who is logged in, so it loads separately. */}
      <Suspense
        fallback={<p className="mt-8 text-stone-500 dark:text-stone-400">Loading…</p>}
      >
        <SplitList />
      </Suspense>
    </div>
  );
}

// Show dates in Pacific time (where WSU is), the same on every server.
function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

async function SplitList() {
  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/login");

  // Row Level Security makes sure this only returns your own rows.
  const { data: splits, error } = await supabase
    .from("splits")
    .select("id, bill, tax, tip_percent, people, total, per_person, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="mt-8 text-red-700 dark:text-red-300">
        Could not load your history: {error.message}
      </p>
    );
  }

  if (splits.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-stone-300 p-8 text-center dark:border-stone-700">
        <p className="text-stone-600 dark:text-stone-400">No saved splits yet.</p>
        <Link
          href="/"
          className="mt-3 inline-block font-medium text-emerald-700 underline dark:text-emerald-400"
        >
          Go to the calculator
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-8 space-y-3">
      {splits.map((split) => (
        <li
          key={split.id}
          className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-900"
        >
          <div>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {formatDate(split.created_at)}
            </p>
            <p className="mt-1 text-sm tabular-nums">
              Bill {formatMoney(Number(split.bill))} · Tax{" "}
              {formatMoney(Number(split.tax))} · Tip {Number(split.tip_percent)}% ·
              Total {formatMoney(Number(split.total))}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-2xl font-semibold tabular-nums">
              {formatMoney(Number(split.per_person))}
            </p>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              each · {split.people} {split.people === 1 ? "person" : "people"}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
