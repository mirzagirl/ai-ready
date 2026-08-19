type ProductId = `prod_${string}`;

/**
 * PRACTICE 01 — INVENTORY
 * Objective: use precise types and pure functions to protect inventory rules.
 *
 * Milestone 1 — Vocabulary
 * Define Product, Inventory, and a discriminated StockMovement union containing
 * purchase, sale, and adjustment variants. Use readonly data where appropriate.
 *
 * Milestone 2 — Transition
 * Implement applyMovement. Return a new inventory; never mutate its input.
 * A sale with insufficient stock must return a typed failure with useful details.
 *
 * Milestone 3 — Calculations
 * Implement inventoryValue using a price-lookup callback. Decide how a missing
 * price is represented rather than using a non-null assertion.
 *
 * Milestone 4 — Generic utility
 * Implement topProducts<T> with a numeric selector and a limit. Preserve T.
 *
 * Completion checks
 * - Empty inventory, missing IDs, zero quantity, and negative quantity are handled.
 * - Original inputs remain unchanged.
 * - No `any`, `!`, or unexplained `as` assertion is used.
 */

const exampleId: ProductId = "prod_example";
console.log("Start the inventory exercise with", exampleId);
