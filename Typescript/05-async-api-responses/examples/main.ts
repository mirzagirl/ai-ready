/**
 * GUIDED EXAMPLE 05
 * Goal: keep untrusted data and asynchronous failures outside the trusted domain.
 * Run with: npm run learn -- 05
 */

// 1. TRUSTED DOMAIN TYPE AND EXPECTED ERROR TAXONOMY
type User = Readonly<{ id: number; name: string; email: string }>;
type ApiError = { kind: "network"; cause: unknown } | { kind: "invalid-data"; value: unknown };
type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

// 2. RUNTIME VALIDATION
// The input is unknown. Every property needed by User is checked at runtime.
function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.id === "number" && typeof record.name === "string" && typeof record.email === "string";
}

// 3. CANCELLABLE ASYNC BOUNDARY
async function fetchUser(id: number, signal?: AbortSignal): Promise<Result<User, ApiError>> {
  try {
    // Replace this simulated response with fetch(url, { signal }) when experimenting.
    signal?.throwIfAborted();
    const data: unknown = { id, name: "Ada", email: "ada@example.com" };
    // Only the successful guard branch is allowed to expose data as User.
    return isUser(data) ? { ok: true, value: data } : { ok: false, error: { kind: "invalid-data", value: data } };
  } catch (cause: unknown) {
    return { ok: false, error: { kind: "network", cause } };
  }
}

// 4. LAZY ASYNCHRONOUS ITERATION
// The consumer receives one item at a time rather than one giant array.
async function* pages<T>(load: (page: number) => Promise<readonly T[]>): AsyncGenerator<T> {
  for (let page = 1; ; page++) {
    const items = await load(page);
    if (items.length === 0) return;
    yield* items;
  }
}

// 5. CONSUME BOTH ASYNC ABSTRACTIONS
console.log(await fetchUser(1, AbortSignal.timeout(1_000)));
for await (const value of pages(async (page) => page <= 2 ? [`page-${page}`] : [])) console.log(value);

// TRY IT:
// - Remove email from data and observe a typed invalid-data result.
// - Abort before calling fetchUser and inspect the current error classification.
// - Add a maximum-pages safeguard to the generator.
