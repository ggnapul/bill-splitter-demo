"use client";

// "use client" lets this page use React state (useState),
// so the numbers update as soon as you type.

import { useState, useTransition } from "react";
import Link from "next/link";
import { saveSplit, type SaveResult } from "@/app/actions";
import { calculateSplit, formatMoney, toNumber } from "@/lib/split";

// Tip choices shown as buttons.
const TIP_OPTIONS = [15, 18, 20, 25];

export default function Home() {
  // Everything the user types is kept in state.
  const [bill, setBill] = useState("");
  const [tax, setTax] = useState("");
  const [tipPercent, setTipPercent] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [people, setPeople] = useState(2);

  // If a custom tip is typed, use it. Otherwise use the selected button.
  const tipRate = customTip !== "" ? toNumber(customTip) : tipPercent;

  // The math (see src/lib/split.ts).
  const billAmount = toNumber(bill);
  const taxAmount = toNumber(tax);
  const { tipAmount, total, perPerson } = calculateSplit(
    billAmount,
    taxAmount,
    tipRate,
    people
  );

  // Saving. "values" describes the current split, so a "Saved" message
  // only shows while the numbers still match what was saved.
  const values = { bill: billAmount, tax: taxAmount, tipPercent: tipRate, people };
  const valuesKey = JSON.stringify(values);
  const [saved, setSaved] = useState<{ key: string; result: SaveResult } | null>(null);
  const [isSaving, startSaving] = useTransition();
  const saveResult = saved?.key === valuesKey ? saved.result : null;

  function save() {
    startSaving(async () => {
      const result = await saveSplit(values);
      setSaved({ key: valuesKey, result });
    });
  }

  function reset() {
    setBill("");
    setTax("");
    setTipPercent(18);
    setCustomTip("");
    setPeople(2);
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Bill Splitter
      </h1>
      <p className="mt-2 text-stone-600 dark:text-stone-400">
        Enter the bill, pick a tip, and see what each person owes.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_340px]">
        {/* Left side: the inputs */}
        <section className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <MoneyField
            id="bill"
            label="Bill amount"
            hint="Before tax and tip"
            value={bill}
            onChange={setBill}
          />

          <MoneyField
            id="tax"
            label="Tax"
            hint="Optional"
            value={tax}
            onChange={setTax}
          />

          {/* Tip buttons plus a custom box */}
          <div>
            <span className="block text-sm font-medium">Tip</span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {TIP_OPTIONS.map((option) => {
                const selected = customTip === "" && tipPercent === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setTipPercent(option);
                      setCustomTip("");
                    }}
                    aria-pressed={selected}
                    className={`h-11 rounded-lg border text-sm font-medium transition-colors ${
                      selected
                        ? "border-emerald-700 bg-emerald-700 text-white dark:border-emerald-600 dark:bg-emerald-600"
                        : "border-stone-300 bg-white hover:border-stone-400 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:hover:border-stone-600 dark:hover:bg-stone-800"
                    }`}
                  >
                    {option}%
                  </button>
                );
              })}
              <div className="relative">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  placeholder="Other"
                  aria-label="Custom tip percent"
                  value={customTip}
                  onChange={(e) => setCustomTip(e.target.value)}
                  className={`h-11 w-full rounded-lg border bg-white pl-3 pr-7 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:bg-stone-950 ${
                    customTip !== ""
                      ? "border-emerald-700 dark:border-emerald-600"
                      : "border-stone-300 dark:border-stone-700"
                  }`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-stone-500 dark:text-stone-400">
                  %
                </span>
              </div>
            </div>
          </div>

          {/* People counter with minus and plus buttons */}
          <div>
            <span className="block text-sm font-medium">Number of people</span>
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPeople(Math.max(1, people - 1))}
                disabled={people <= 1}
                aria-label="One fewer person"
                className="h-11 w-11 rounded-lg border border-stone-300 text-xl hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800disabled:cursor-not-allowed disabled:opacity-40"
              >
                −
              </button>
              <span
                className="w-12 text-center text-2xl font-semibold tabular-nums"
                aria-live="polite"
              >
                {people}
              </span>
              <button
                type="button"
                onClick={() => setPeople(Math.min(50, people + 1))}
                disabled={people >= 50}
                aria-label="One more person"
                className="h-11 w-11 rounded-lg border border-stone-300 text-xl hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-800disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </section>

        {/* Right side: the results */}
        <section className="flex flex-col rounded-2xl bg-emerald-900 p-6 text-white shadow-sm dark:bg-emerald-950 dark:ring-1 dark:ring-emerald-800">
          <p className="text-sm text-emerald-200">Each person pays</p>
          <p
            className="mt-1 text-5xl font-semibold tracking-tight tabular-nums"
            aria-live="polite"
          >
            {formatMoney(perPerson)}
          </p>

          <dl className="mt-8 space-y-3 border-t border-emerald-700 pt-6 text-sm">
            <Row label="Bill" value={formatMoney(billAmount)} />
            <Row label="Tax" value={formatMoney(taxAmount)} />
            <Row label={`Tip (${tipRate}%)`} value={formatMoney(tipAmount)} />
            <div className="flex justify-between border-t border-emerald-700 pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatMoney(total)}</dd>
            </div>
          </dl>

          <div className="mt-8 space-y-3 md:mt-auto md:pt-8">
            {/* Save this split to the history (needs a login). */}
            <button
              type="button"
              onClick={save}
              disabled={isSaving || billAmount === 0}
              className="h-11 w-full rounded-lg bg-white text-sm font-semibold text-emerald-900 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving…" : "Save to history"}
            </button>

            {saveResult && (
              <p className="text-center text-sm text-emerald-100" role="status">
                {saveResult.ok ? (
                  <>
                    Saved.{" "}
                    <Link href="/history" className="font-medium underline">
                      View history
                    </Link>
                  </>
                ) : saveResult.needsLogin ? (
                  <>
                    <Link href="/login" className="font-medium underline">
                      Log in
                    </Link>{" "}
                    to save your splits.
                  </>
                ) : (
                  saveResult.error
                )}
              </p>
            )}

            <button
              type="button"
              onClick={reset}
              className="h-11 w-full rounded-lg bg-white/10 text-sm font-medium hover:bg-white/20"
            >
              Reset
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

// A text box for a dollar amount, with a "$" in front.
function MoneyField(props: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="flex justify-between text-sm">
        <span className="font-medium">{props.label}</span>
        <span className="text-stone-500 dark:text-stone-400">{props.hint}</span>
      </label>
      <div className="relative mt-2">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400">
          $
        </span>
        <input
          id={props.id}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="0.00"
          value={props.value}
          onChange={(e) => props.onChange(e.target.value)}
          className="h-12 w-full rounded-lg border border-stone-300 bg-white pl-7 pr-3 text-lg tabular-nums outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 dark:border-stone-700 dark:bg-stone-950"
        />
      </div>
    </div>
  );
}

// One line in the results list, like "Tax ..... $4.00".
function Row(props: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-emerald-100">
      <dt>{props.label}</dt>
      <dd className="tabular-nums">{props.value}</dd>
    </div>
  );
}
