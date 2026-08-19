/**
 * PRACTICE 05 — RESILIENT API CLIENT
 * Objective: create a trustworthy typed boundary around unreliable I/O.
 *
 * Milestone 1: Define Schema<T> that validates unknown data and returns a useful
 * validation result. Never cast response JSON to T.
 * Milestone 2: Implement request<T>(url, schema, options) returning Result.
 * Distinguish HTTP, network, timeout, abort, and validation failures.
 * Milestone 3: Propagate AbortSignal and implement a real timeout.
 * Milestone 4: Add capped exponential backoff with jitter. Retry only explicitly
 * safe methods and transient failures.
 * Milestone 5: Implement map/flatMap helpers and preserve exact error types.
 * Bonus: concurrency-limited pool and paginated AsyncGenerator.
 *
 * Completion checks
 * - Cancellation also stops retry delays.
 * - A malformed success response becomes validation failure.
 * - Tests use a fake fetch function; no live server is required.
 */

export {};
