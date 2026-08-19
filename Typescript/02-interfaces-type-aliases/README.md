# 02 — Interfaces, type aliases, and structural design

## What you will learn

This lesson is about designing contracts between parts of a program. You will learn the overlap and differences between interfaces and type aliases, how structural typing affects compatibility, and how small capability interfaces make code testable.

## Definitions

| Term | Definition |
| --- | --- |
| Interface | A named, extendable object contract. Interfaces participate in declaration merging. |
| Type alias | A name for any type expression: primitive, union, tuple, function, object, or conditional type. |
| Structural typing | Two types are compatible when their required structures are compatible. Their names do not need to match. |
| Excess-property check | An additional check applied to fresh object literals to catch likely misspelled properties. |
| Declaration merging | Multiple declarations with the same interface name combine into one interface. |
| Index signature | A contract for properties whose names are not known in advance. |
| Capability interface | A small interface describing one behavior needed by a consumer, such as `Clock` or `Logger`. |
| Dependency injection | Supplying a dependency from outside rather than constructing it inside the consumer. |
| Variance | How subtype relationships change when types appear in input or output positions. |

## 1. Interface or type alias?

Both can describe object shapes, and neither creates a runtime value.

Use an interface when the contract is primarily an object capability, may be implemented by classes, or intentionally supports declaration merging. Use a type alias for unions, tuples, primitives, mapped/conditional types, and closed domain vocabulary.

```ts
interface Logger { log(message: string): void }
type Status = "idle" | "running" | "failed";
```

This is a design guideline, not a correctness rule. Consistency within a codebase matters more than arguing over equivalent object syntax.

## 2. Structural compatibility

If a function requires `{ log(message: string): void }`, any object with a compatible `log` method can be passed. It does not need `implements Logger`. This makes testing easy: a one-method fake object is enough.

Structural typing also means different domain identifiers represented as plain strings are interchangeable. When that is dangerous, introduce a branded type such as `UserId` and construct it only after validation.

## 3. Extension and intersections

`interface Child extends Parent` produces an object interface and reports property conflicts near the declaration. `A & B` forms an intersection and works with any types, but incompatible properties can collapse into `never`. Prefer extension for interface hierarchies and intersections for type-level composition.

Avoid deep inheritance trees. A service needing `Clock & Logger & Repository` is often easier to understand when those dependencies are listed separately.

## 4. Optional properties and exactness

`property?: T` means the property may be absent. With `exactOptionalPropertyTypes`, it does not automatically mean the property may be present with the value `undefined`. If both are valid, write `property?: T | undefined`.

Excess-property checking is not exact object typing. A variable may contain additional fields and still be structurally compatible. Treat interfaces as minimum required contracts.

## 5. Dependency inversion

High-level domain logic should depend on the behavior it needs, not a concrete database, clock, or console. The `createRecordLogin` example accepts three narrow interfaces. Production code can pass real adapters; tests can pass deterministic in-memory ones.

Benefits:

- Tests do not require network, disk, or real time.
- Infrastructure can change without rewriting domain logic.
- Dependencies are visible in the function signature.
- Each interface has a focused reason to change.

## 6. Variance intuition

A producer of `Dog` can usually be used where a producer of `Animal` is expected because every produced dog is an animal. A consumer relationship moves in the opposite direction: a consumer capable of handling every animal can safely handle dogs. TypeScript has pragmatic variance behavior, so enable `strictFunctionTypes` through `strict` and avoid casually widening callback parameter types.

## Common mistakes

- Making one giant interface every service must implement.
- Using `Record<string, any>` for unknown objects.
- Assuming `implements` validates runtime data.
- Adding optional members merely to make incompatible objects compile.
- Exposing database-specific types in a domain interface.
- Mocking a huge concrete class instead of injecting a small capability.

## Guided code and practice

[examples/main.ts](examples/main.ts) builds a use case from small `Clock`, `Logger`, and generic `Repository` contracts. Trace which layer owns each type and why an in-memory map satisfies the repository structurally.

In [practice/notifications.ts](practice/notifications.ts), design transport and middleware contracts before writing implementation code.

## Mastery checklist

- I can justify interface versus type alias for a particular contract.
- I understand that TypeScript uses structure rather than declared names.
- I can explain fresh-object excess-property checks.
- I can replace infrastructure with a fake using dependency injection.
- I design interfaces from the consumer's needs.
