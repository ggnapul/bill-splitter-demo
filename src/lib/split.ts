// The bill math lives here so the calculator page and the Save action
// use exactly the same formulas.

// Read a number from a text box. Empty or bad input counts as 0.
export function toNumber(text: string) {
  const value = parseFloat(text);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

// Tip is figured on the bill before tax.
export function calculateSplit(
  bill: number,
  tax: number,
  tipPercent: number,
  people: number
) {
  const tipAmount = bill * (tipPercent / 100);
  const total = bill + tax + tipAmount;
  const perPerson = total / people;
  return { tipAmount, total, perPerson };
}

// Turn a number into dollars, like 12.5 -> "$12.50".
export function formatMoney(amount: number) {
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}
