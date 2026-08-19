/**
 * GUIDED EXAMPLE 01
 * Goal: model products precisely and build a reusable, type-safe collection utility.
 * Read sections 1–5 in order. Run with: npm run learn -- 01
 */

// 1. DOMAIN VOCABULARY
// A finite union is safer and more descriptive than `string`.
type Currency = "INR" | "USD" | "EUR";

// Readonly prevents callers from assigning to amount or currency through this value.
type Money = Readonly<{ amount: number; currency: Currency }>;
type Product = Readonly<{
  // A template literal type requires the prefix but is not runtime validation.
  id: `prod_${string}`;
  name: string;
  price: Money;
  tags: readonly string[];
}>;

// 2. FUNCTION OVERLOADS
// Callers see these two legal call shapes.
function formatMoney(value: Money): string;
function formatMoney(amount: number, currency: Currency): string;
// The implementation signature must be broad enough to implement every overload.
function formatMoney(value: Money | number, currency?: Currency): string {
  const money = typeof value === "number" ? { amount: value, currency: currency ?? "INR" } : value;
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: money.currency }).format(money.amount);
}

// 3. A GENERIC RELATIONSHIP
// T preserves the item type; K preserves the exact key type returned by keyOf.
function groupBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Record<K, T[]> {
  return items.reduce((groups, item) => {
    // `??=` initializes only when this key has no group yet.
    (groups[keyOf(item)] ??= []).push(item);
    return groups;
  }, {} as Record<K, T[]>);
}

// 4. PRECISE DATA
// `as const` retains literals; `satisfies` checks Product without widening them away.
const products = [
  { id: "prod_keyboard", name: "Keyboard", price: { amount: 4999, currency: "INR" }, tags: ["input"] },
  { id: "prod_mouse", name: "Mouse", price: { amount: 1999, currency: "INR" }, tags: ["input"] }
] as const satisfies readonly Product[];

// 5. USE THE TYPES
const byCurrency = groupBy(products, (product) => product.price.currency);
console.log(products.map((product) => `${product.name}: ${formatMoney(product.price)}`));
// noUncheckedIndexedAccess means a key lookup can be absent, so handle undefined.
console.log("INR products:", byCurrency.INR?.length ?? 0);

// TRY IT:
// - Add GBP to one product before adding it to Currency; observe the error.
// - Call formatMoney in both supported forms.
// - Change tags to a mutable string[] and compare the inferred product type.
