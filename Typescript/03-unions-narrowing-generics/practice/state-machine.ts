/**
 * PRACTICE 03 — ORDER STATE MACHINE
 * Objective: connect runtime transitions with compile-time event constraints.
 *
 * Milestone 1: Model draft -> submitted -> paid -> shipped -> delivered, plus
 * cancelled and payment-failed branches, as a discriminated union.
 * Milestone 2: Define EventFor<State> with conditional types. For example, a
 * ship event must not be accepted while the order is draft.
 * Milestone 3: Implement transition<S>(state, event) with exhaustive handling.
 * Milestone 4: Add Result<T, E>, map, flatMap, and match helpers and preserve E.
 * Milestone 5: Add compile-time examples using `@ts-expect-error` for illegal events.
 *
 * Completion checks
 * - Adding a state produces errors in every non-exhaustive handler.
 * - Invalid runtime input returns a typed error.
 * - No optional-field object can represent contradictory states.
 */

export {};
