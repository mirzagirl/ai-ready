# 01 — Types, functions, collections, and domain modeling

## What you will learn

This lesson explains TypeScript's type system before introducing larger abstractions. By the end, you should be able to model data precisely, design typed functions, and understand where TypeScript stops protecting your program.

## Definitions

| Term | Definition | Example |
| --- | --- | --- |
| Type | A compile-time description of the values an expression may hold. | `string`, `{ id: number }` |
| Annotation | A type written explicitly by the programmer. | `const age: number = 20` |
| Inference | TypeScript determining a type from context without an annotation. | `const age = 20` infers `20` |
| Literal type | A type containing one exact value rather than every value of a primitive. | `"pending"`, `200` |
| Union | A value that may be one of several types. | `"INR" | "USD"` |
| Tuple | An array with a known length and a type for each position. | `readonly [number, number]` |
| Structural Typing | Compatibility based on members, not on a class or type name. | An object with `id` and `name` fits that shape. |
| Generic | A type parameter that lets one implementation preserve information about many types. | `first<T>(items: T[]): T` |
| `unknown` | The safe top type: any value can enter, but it must be narrowed before use. | JSON and caught errors |
| `never` | A type representing values that cannot exist. | An exhaustive switch's unreachable branch |

## 1. Inference versus annotations

Prefer inference for obvious local values:

```ts
const quantity = 3; // type: 3 because const cannot be reassigned
let total = 0;      // type: number because it will probably change
```

Use annotations at boundaries: function parameters, exported APIs, configuration, and places where you want to enforce a contract. An annotation should communicate intent, not repeat what is already obvious.

TypeScript checks code before execution. Its types are erased at runtime. Therefore this does **not** validate network data:

```ts
const user = responseJson as User; // assertion, not validation
```

## 2. Precise domain types

Broad primitives often permit invalid values. Compare `currency: string` with `currency: "INR" | "USD" | "EUR"`. The union documents the allowed vocabulary and rejects misspellings.

Template literal types constrain the shape of strings:

```ts
type ProductId = `prod_${string}`;
```

This is still not runtime validation. A database or API value remains `unknown` until checked.

## 3. Objects, arrays, tuples, and immutability

- `readonly` prevents assignment through a particular reference at compile time.
- `Readonly<T>` is shallow: nested objects may still be mutable unless they are also readonly.
- `readonly T[]` promises that a function will not add, remove, or replace items.
- `as const` preserves literal values and makes object/array members readonly.
- `satisfies` checks a value against a type without widening away its useful inferred literals.

Use `as const satisfies SomeType` for configuration and fixed datasets when you want both validation and precise inference.

## 4. Functions as contracts

A function type describes inputs, output, and sometimes generic relationships between them. Important forms include:

```ts
type Predicate<T> = (value: T) => boolean;
type AsyncLoader<T> = (id: string) => Promise<T | undefined>;
```

Overloads describe multiple public call shapes, while one implementation handles their combined runtime behavior. Use overloads only when the return type or legal arguments truly depend on the call form; otherwise use optional parameters or a union.

Generics should connect information. A generic used only once often adds no value. In `groupBy<T, K>`, `T` connects the input to grouped values, and `K` connects the callback result to record keys.

## 5. Safe indexed access

With `noUncheckedIndexedAccess`, `items[0]` is `T | undefined`, because arrays may be empty. This strict setting prevents a common runtime crash. Narrow it with a length check, optional chaining, or a function that explicitly handles absence.

## Common mistakes

- Using `any`, which disables checking and spreads unsafety into callers.
- Using `as` to silence an error instead of proving the value's type.
- Annotating everything and accidentally widening literal types.
- Mutating input arrays or objects inside utility functions.
- Returning `undefined` for every failure, losing the reason something failed.
- Believing `readonly` freezes an object at runtime.

## Guided code

Read [examples/main.ts](examples/main.ts) from top to bottom. Its numbered sections cover domain vocabulary, overloads, generic collection utilities, `as const`, and `satisfies`. Before running it, predict each inferred type and the output.

Then complete [practice/inventory.ts](practice/inventory.ts). Keep `strict` mode enabled and do not use `any`, `!`, or unsafe assertions.

## Mastery checklist

- I can explain inference, widening, narrowing, and erasure.
- I can choose between an array, tuple, object, union, and template literal type.
- I can explain why a generic is needed instead of merely writing `<T>`.
- I treat external data as `unknown`.
- I can model an expected failure without throwing or returning an unexplained `undefined`.
