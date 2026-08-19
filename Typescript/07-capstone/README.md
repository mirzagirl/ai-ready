# 07 — Capstone: typed order-processing system

## Purpose

The capstone integrates the previous lessons. It is not another syntax exercise: you will make architectural decisions, preserve domain invariants, and keep unsafe external values at the edges.

## Domain definitions

| Term | Meaning in this project |
| --- | --- |
| Entity | An object identified across time, such as an Order. |
| Value object | A value defined by its contents, such as Money or Address. |
| Invariant | A condition that must always remain true for valid domain state. |
| Use case | One application action coordinating domain rules and external capabilities. |
| Repository | A domain-facing abstraction for loading and saving entities. |
| Adapter | Infrastructure implementing a capability, such as a SQL repository. |
| Composition root | The outermost location where concrete dependencies are constructed and connected. |
| Domain event | A fact that already occurred, such as `OrderPaid`. |
| Idempotency | Repeating an operation produces no additional effect after the first success. |

## Architecture

Use this dependency direction:

```text
external input -> validation -> application use case -> domain model
                                  |              |
                                  v              v
                            capability ports   domain events
                                  ^
                                  |
                     database/payment/email adapters
```

The domain must not import database, HTTP, or framework code. Application use cases depend on small capability interfaces. The composition root supplies concrete adapters.

## Required model

1. Use branded `OrderId`, `ProductId`, and `PaymentId` values so identifiers cannot be mixed accidentally.
2. Represent money with amount and currency. Reject negative quantities and mixed-currency arithmetic.
3. Model order and payment lifecycles as discriminated unions.
4. Make illegal transitions reject at compile time where practical and at runtime at every external boundary.
5. Use immutable return values for domain transitions.

## Failure strategy

Expected outcomes such as out-of-stock, invalid transition, and declined payment should be typed data, normally `Result<T, E>`. Broken internal invariants may throw. Infrastructure exceptions must be translated into application-level failures before crossing the adapter boundary.

Payment requests require an idempotency key. Retrying a charge without one risks duplicate payment. Propagate an `AbortSignal` through the checkout use case.

## Implementation stages

### Stage 1 — Vocabulary

Define IDs, Money, quantities, order lines, states, and errors. Write example values that should compile and commented examples that should fail.

### Stage 2 — Pure domain logic

Implement pricing and state transitions without I/O. These functions should be deterministic and easy to test.

### Stage 3 — Capability interfaces

Define repository, inventory, payment, clock, and event-publisher contracts from the use case's needs. Do not copy the full API of a database library.

### Stage 4 — Checkout use case

Coordinate validation, inventory reservation, payment, persistence, and events. Decide what compensation is required if a later step fails.

### Stage 5 — Adapters

Start with deterministic in-memory adapters. Add network or database adapters only after behavior is correct.

### Stage 6 — Verification

Test success, every expected failure, cancellation, duplicate requests, and invalid external input. Add a new union member and confirm exhaustive switches fail until updated.

## Non-negotiable constraints

- No `any`, non-null assertions, or blind external-data casts.
- Domain code does not read `process.env`, call `fetch`, or access files directly.
- Every expected failure carries a useful reason.
- External operations support cancellation where possible.
- Public collections are readonly.
- State transitions are exhaustive.

## Guided example and practice

[examples/main.ts](examples/main.ts) is a deliberately small composition example. It shows branded IDs, a generic result, a payment port, dependency injection, cancellation, and a transition to paid state. It is a map, not a complete capstone solution.

Build the real project from [practice/order-system.ts](practice/order-system.ts), splitting it into `domain/`, `application/`, and `infrastructure/` modules as it grows.

## Completion checklist

- I can draw the dependency direction without framework terminology.
- Invalid external data cannot enter the domain.
- I can replace every adapter with an in-memory fake.
- Order and payment state handling is exhaustive.
- Retried payment cannot double-charge.
- Failures are classified and actionable.
