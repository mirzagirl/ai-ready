# 03 — Unions, narrowing, generics, and type transformations

## What you will learn

This lesson shows how to represent alternatives, prove which alternative exists at runtime, preserve relationships with generics, and transform types using TypeScript's type operators.

## Definitions

| Term | Definition |
| --- | --- |
| Union | A type whose value may belong to any listed member, written `A | B`. |
| Discriminated union | A union whose members contain a shared literal property such as `kind` or `state`. |
| Narrowing | Reducing a broad type to a more specific type using runtime evidence. |
| Type guard | A runtime expression or function that helps TypeScript narrow a type. |
| Type predicate | A function return annotation such as `value is User`. |
| Assertion function | A function returning `asserts value is T`; it throws if the claim is false. |
| Generic constraint | A requirement on a type parameter, such as `T extends { id: string }`. |
| `keyof` | Produces a union of the known property keys of a type. |
| Indexed access | Looks up a property type, such as `User["id"]`. |
| Mapped type | Iterates over keys to create a new object type. |
| Conditional type | Selects a type using `T extends U ? X : Y`. |
| `infer` | Introduces a type variable while matching inside a conditional type. |

## 1. Why discriminated unions matter

Several optional fields often allow impossible combinations:

```ts
type BadPayment = {
  status: string;
  receipt?: string;
  failureReason?: string;
};
```

A discriminated union stores only fields meaningful for each state. Once code checks `payment.state === "captured"`, TypeScript knows `receipt` exists. The model becomes documentation and an executable constraint.

## 2. Narrowing tools

TypeScript understands `typeof`, `instanceof`, equality checks, the `in` operator, truthiness, control flow, and user-defined predicates. Narrowing must be backed by runtime evidence.

Be careful with truthiness: an empty string and zero are valid values in many domains. Prefer explicit checks such as `value !== undefined`.

A type predicate is trusted by the compiler. If its implementation is wrong, the program becomes unsound. Test guards with invalid input as carefully as valid input.

## 3. Exhaustiveness with `never`

After every union member is handled, the remaining value has type `never`. Passing it to `assertNever` makes the compiler report an error when a new union member is added without a corresponding case.

This turns a future domain change into a list of compiler-guided edits.

## 4. Generics preserve relationships

`any` forgets information. A generic can carry it from input to output:

```ts
function identity<T>(value: T): T {
  return value;
}
```

Constraints specify the operations an implementation needs. `T extends { id: PropertyKey }` means the implementation may safely read `id`; it does not mean `T` must equal only that shape.

Useful generic design rules:

- Let inference determine type arguments when possible.
- Use descriptive names for complex APIs: `Entity`, `Key`, `ErrorType`.
- Do not return an unconstrained `T` that the implementation cannot actually create.
- Prefer generics for relationships and unions for a finite set of alternatives.

## 5. Type transformations

`keyof`, indexed access, and mapped types derive types from a source instead of duplicating it. Conditional types express type-level branching. When the checked type is a naked type parameter, conditional types distribute over unions; wrapping both sides in tuples prevents distribution.

```ts
type Element<T> = T extends readonly (infer Item)[] ? Item : never;
type NonDistributive<T> = [T] extends [string] ? true : false;
```

These tools are powerful but can make APIs unreadable. Name transformations, add examples, and prefer a simpler explicit type if it communicates the domain better.

## 6. `Result<T, E>`

`Result` models expected success or failure as data. Callers must inspect `ok` before using `value` or `error`. It is valuable when failure is part of normal control flow and the error type should remain visible. Exceptions remain appropriate for programmer errors, broken invariants, or failures that cannot be handled locally.

## Common mistakes

- Accessing union-specific fields before narrowing.
- Writing a `default` branch that hides unhandled variants.
- Claiming a predicate without fully validating the value.
- Using generics where a simple concrete type is clearer.
- Recreating built-in utilities without first understanding `Partial`, `Pick`, `Omit`, `Record`, and `ReturnType`.
- Building clever conditional types that produce unusable error messages.

## Guided code and practice

[examples/main.ts](examples/main.ts) combines an exhaustive payment union with a generic `Result` transformation and an `infer`-based utility. Identify which constructs exist at runtime and which are erased.

[practice/state-machine.ts](practice/state-machine.ts) asks you to constrain events according to state—a demanding exercise in both runtime design and type-level relationships.

## Mastery checklist

- I can model state without optional-field ambiguity.
- I can narrow `unknown` using real runtime checks.
- I can make a switch exhaustive.
- I can explain what relationship each type parameter preserves.
- I can read a mapped or conditional type one operation at a time.
