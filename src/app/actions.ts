"use server";

// Server actions: these functions run on the server, but the pages
// can call them like normal functions (for example, from a button).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { calculateSplit } from "@/lib/split";

export type FormState = { error: string } | null;

// Log in or sign up, depending on which button was pressed.
export async function authenticate(
  _previous: FormState,
  formData: FormData
): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const mode = formData.get("mode"); // "login" or "signup"

  if (!email || !password) {
    return { error: "Please enter your email and password." };
  }

  const supabase = await createClient();

  if (mode === "signup") {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };

    // No session means Supabase still wants an email confirmation.
    if (!data.session) {
      return {
        error:
          'Account created, but Supabase is asking for email confirmation. Turn off "Confirm email" in Supabase, then log in.',
      };
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) return { error: error.message };
  }

  // Refresh the header (it shows who is logged in), then go home.
  revalidatePath("/", "layout");
  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export type SaveResult = { ok: true } | { ok: false; error: string; needsLogin?: boolean };

// Save one split to the history table.
export async function saveSplit(input: {
  bill: number;
  tax: number;
  tipPercent: number;
  people: number;
}): Promise<SaveResult> {
  const supabase = await createClient();

  // Check the login here too. Never trust the browser alone.
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { ok: false, error: "Log in to save your splits.", needsLogin: true };
  }

  const { bill, tax, tipPercent, people } = input;
  const valid =
    [bill, tax, tipPercent].every((n) => Number.isFinite(n) && n >= 0) &&
    Number.isInteger(people) &&
    people >= 1 &&
    people <= 50;
  if (!valid || bill === 0) {
    return { ok: false, error: "Enter a bill amount first." };
  }

  // Do the math again on the server so saved totals are always right.
  const { total, perPerson } = calculateSplit(bill, tax, tipPercent, people);

  const { error } = await supabase.from("splits").insert({
    user_id: data.user.id,
    bill,
    tax,
    tip_percent: tipPercent,
    people,
    total: Math.round(total * 100) / 100,
    per_person: Math.round(perPerson * 100) / 100,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
