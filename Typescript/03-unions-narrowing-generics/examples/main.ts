/**
 * GUIDED EXAMPLE 03
 * Goal: model payment alternatives and transform typed success/failure values.
 * Run with: npm run learn -- 03
 */

// 1. A GENERIC DISCRIMINATED UNION
// `ok` is the discriminant. Value and error can never coexist.
type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

// 2. A CONDITIONAL TYPE
// `infer` extracts the success value nested inside Promise<Result<...>>.
type AwaitedResult<T> = T extends Promise<Result<infer Value, unknown>> ? Value : never;

// 3. DOMAIN STATES
// Each state carries exactly the fields valid in that state.
type Payment =
  | { readonly state: "pending"; readonly id: string }
  | { readonly state: "authorized"; readonly id: string; readonly authorizationCode: string }
  | { readonly state: "captured"; readonly id: string; readonly receipt: string }
  | { readonly state: "failed"; readonly id: string; readonly reason: string };

// 4. EXHAUSTIVENESS
function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${JSON.stringify(value)}`);
}

function describe(payment: Payment): string {
  // Checking the discriminant narrows `payment` inside every case.
  switch (payment.state) {
    case "pending": return `${payment.id} is pending`;
    case "authorized": return `${payment.id} authorized as ${payment.authorizationCode}`;
    case "captured": return `${payment.id} captured: ${payment.receipt}`;
    case "failed": return `${payment.id} failed: ${payment.reason}`;
    default: return assertNever(payment);
  }
}

// 5. A GENERIC TRANSFORMATION
// mapResult changes only a success value and preserves the exact error type E.
function mapResult<T, U, E>(result: Result<T, E>, transform: (value: T) => U): Result<U, E> {
  return result.ok ? { ok: true, value: transform(result.value) } : result;
}

// 6. AN ASYNC BOUNDARY WITH VISIBLE EXPECTED FAILURES
async function authorize(): Promise<Result<Payment, "network" | "declined">> {
  return { ok: true, value: { state: "authorized", id: "pay_42", authorizationCode: "AUTH-9" } };
}

type AuthorizedValue = AwaitedResult<ReturnType<typeof authorize>>;
const result = mapResult(await authorize(), (payment: AuthorizedValue) => describe(payment));
console.log(result);

// TRY IT:
// - Add a `refunded` Payment state and follow the compiler error to describe().
// - Make authorize return { ok: false, error: "declined" }.
// - Implement flatMapResult for transforms that themselves return Result.
