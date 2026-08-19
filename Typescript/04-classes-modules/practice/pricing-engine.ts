/**
 * PRACTICE 04 — COMPOSABLE PRICING ENGINE
 * Objective: protect invariants with a value object and compose behaviors.
 *
 * Milestone 1: Create Money with private construction and validated factories.
 * Prevent negative values and mixed-currency arithmetic.
 * Milestone 2: Define a small PricingRule interface.
 * Milestone 3: Implement percentage, fixed, and tiered rules.
 * Milestone 4: Compose rules in PricingEngine; inject Clock for timed promotions.
 * Milestone 5: Split contracts, domain objects, rules, and composition root into
 * separate modules. Use `import type` when no runtime value is imported.
 *
 * Completion checks
 * - A caller cannot mutate internal rule state.
 * - Rules are independently testable.
 * - Composition, rather than an inheritance tree, controls rule combinations.
 */

export {};
