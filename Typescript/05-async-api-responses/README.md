# 05 — Async code, errors, and untrusted API data

## What you will learn

This lesson joins TypeScript's types with JavaScript's asynchronous runtime. You will learn to type promises, control concurrency, cancel work, classify failures, and validate values crossing external boundaries.

## Definitions

| Term | Definition |
| --- | --- |
| Promise | A runtime object representing a future fulfillment value or rejection reason. |
| `async` function | A function that always returns a Promise and permits `await`. |
| Concurrency | Multiple tasks making progress during overlapping time periods. |
| Parallelism | Tasks executing simultaneously on different compute resources. |
| Cancellation | Requesting that in-progress work stop, commonly using `AbortSignal`. |
| Timeout | A deadline after which work is cancelled or treated as failed. |
| Retry | Repeating an operation after a failure that may be temporary. |
| Backoff | Increasing delay between retry attempts, often with random jitter. |
| Async iterable | A source consumed with `for await...of`, producing values over time. |
| Runtime validation | Inspecting an actual value to prove that it matches an expected shape. |

## 1. Promise types

`async function load(): User` is incorrect because the runtime always returns a Promise. Write `Promise<User>`. `await` unwraps one promise level; the `Awaited<T>` utility models this at the type level.

Use `Promise.all` for independent operations that should fail together. Use `Promise.allSettled` when every outcome must be collected. Avoid sequential `await` inside a loop unless ordering, rate limiting, or dependency requires it.

Unbounded `Promise.all` over thousands of operations can exhaust sockets or memory. Introduce a concurrency limit.

## 2. Errors are `unknown`

JavaScript permits throwing any value, not only `Error`. With `useUnknownInCatchVariables`, a caught value must be narrowed:

```ts
catch (error: unknown) {
  if (error instanceof Error) console.error(error.message);
}
```

Create an error taxonomy around what callers can do: retry, ask the user to correct input, re-authenticate, or report an internal bug. Do not expose every low-level library exception directly to the domain.

## 3. External data starts as `unknown`

`await response.json()` receives untrusted runtime data. A generic fetch wrapper claiming `json<T>(): T` cannot prove the server returned `T`. Parse as `unknown`, validate all required fields, and only then return the domain type.

A type predicate is a small validator. For complex schemas, a runtime schema library can provide better error paths and type inference, but the underlying rule is the same: validation must execute.

## 4. Cancellation and timeouts

Pass an `AbortSignal` down every layer that performs cancellable work. Check it before expensive local work and pass it to `fetch`. Cancellation is cooperative: a signal requests termination; code must observe it.

Do not confuse a timeout with a network error. Callers may want different messages and retry behavior. Preserve the distinction in the error union.

## 5. Responsible retries

Retry only failures likely to be temporary and operations safe to repeat. A GET is normally idempotent. A payment POST may charge twice unless the API supports an idempotency key.

A robust policy has:

- Maximum attempts or elapsed time.
- Exponential backoff.
- Jitter so many clients do not retry together.
- Cancellation during both requests and delay.
- An explicit list of retryable statuses/errors.

## 6. Async iterables and streams

An `AsyncGenerator<T>` can lazily yield pages, lines, or events. It prevents loading an entire dataset into memory and gives consumers natural backpressure: the producer advances when the consumer requests the next item.

## Common mistakes

- Casting JSON directly to the desired type.
- Catching every failure and returning an empty array.
- Retrying validation errors or every HTTP status.
- Starting unlimited promises.
- Creating an `AbortController` but never passing its signal onward.
- Forgetting that `forEach(async () => ...)` does not await callbacks.

## Guided code and practice

[examples/main.ts](examples/main.ts) uses `unknown`, a type guard, a typed error union, cancellation, and an async generator. Replace the simulated response with a real `fetch` only after you understand the validation boundary.

[practice/resilient-client.ts](practice/resilient-client.ts) asks you to combine validation, timeouts, cancellation, backoff, and typed outcomes into one client.

## Mastery checklist

- I can choose sequential, concurrent, or concurrency-limited execution intentionally.
- I never trust a response merely because I supplied a generic type argument.
- I narrow caught errors and preserve useful failure categories.
- I propagate cancellation through layers.
- I retry only safe, transient failures.
