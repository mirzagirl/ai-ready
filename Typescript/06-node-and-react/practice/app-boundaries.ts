/**
 * PRACTICE 06 — APPLICATION BOUNDARIES
 *
 * Node track
 * 1. Parse CLI arguments into a discriminated command union.
 * 2. Validate environment configuration once during startup.
 * 3. Read JSON as unknown and validate it before calling domain code.
 * 4. Handle SIGINT with AbortController and graceful resource cleanup.
 *
 * React track
 * 1. Specify generic DataTable<T> and Column<T> props.
 * 2. Build a typed controlled form with element-specific events.
 * 3. Model idle/loading/success/error with a state and action union.
 * 4. Cancel stale requests in effect cleanup.
 * 5. Add a typed context hook that detects a missing provider.
 *
 * Completion checks
 * - Domain functions import neither Node nor React.
 * - No event, JSON value, environment value, or error is typed as `any`.
 * - Every reducer action is exhaustive.
 */

export {};
