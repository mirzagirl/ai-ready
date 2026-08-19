# 04 — Classes, composition, and modules

## What you will learn

This lesson covers runtime object-oriented features and compile-time contracts, then shows how modules and dependency injection keep systems maintainable. TypeScript adds checks to JavaScript classes; it does not replace JavaScript's runtime model.

## Definitions

| Term | Definition |
| --- | --- |
| Class | A runtime JavaScript value that constructs objects and provides a prototype. |
| Instance | An object created by calling a class with `new`. |
| Constructor | The method that initializes a new instance. |
| Access modifier | A TypeScript restriction: `public`, `protected`, or `private`. |
| ECMAScript private field | A runtime-private field written `#field`; outside access is impossible. |
| Abstract class | A non-instantiable base class that may contain shared implementation and abstract members. |
| Composition | Building behavior by combining collaborating objects or functions. |
| Inheritance | Deriving a class from another class using `extends`. |
| Module | A file with imports or exports and its own top-level scope. |
| Type-only import | An import erased from JavaScript, written `import type`. |
| Dependency injection | Providing collaborators to a class/function rather than creating them internally. |

## 1. Classes exist at runtime; interfaces do not

A class has two sides: the static side (`Account`, static methods) and the instance side (`new Account(...)`, instance methods). An interface checks an instance shape but emits no JavaScript. `implements` verifies a declaration; it does not insert validation or change inheritance.

## 2. Encapsulation

TypeScript's `private` is normally a compile-time restriction. JavaScript `#private` is enforced at runtime. Prefer `#field` when runtime privacy is an important invariant.

Expose behavior instead of raw mutable state. In the account example, callers can deposit or withdraw, but cannot directly push a transaction. The `history` getter returns copies so callers cannot mutate internal entries.

`readonly` prevents reassignment after initialization. It does not make the referenced object deeply immutable.

## 3. Inheritance versus composition

Inheritance is useful for a genuine substitutable “is-a” relationship with stable shared behavior. It becomes fragile when subclasses override assumptions made by a base class.

Composition gives an object collaborators: a pricing engine can contain rules, a service can receive a repository, and a controller can call a use case. Prefer composition when behavior should vary independently or be selected at runtime.

Ask: can every subtype safely be used anywhere the base is expected? If not, inheritance is probably the wrong model.

## 4. Modules and boundaries

Export the smallest useful public surface. Keep implementation helpers unexported. A module becomes easier to change when callers depend on a few stable contracts rather than its internal types.

With `verbatimModuleSyntax`, use `import type` when importing only types. This accurately documents runtime dependencies and prevents surprising imports after compilation.

Avoid barrel files (`index.ts` re-exporting everything) until they create a genuinely clearer public boundary; careless barrels can cause circular dependencies and larger bundles.

## 5. Error classes

An error class is appropriate when callers need runtime `instanceof` checks or structured diagnostic fields. Always call `super(message)` and assign a meaningful `name`. Expected business outcomes may be clearer as a discriminated union or `Result` instead of exceptions.

## Common mistakes

- Writing Java-style getters/setters for every field without preserving an invariant.
- Using inheritance only to reuse a few lines of code.
- Assuming `private` provides runtime secrecy.
- Returning a mutable reference to private state.
- Importing a type as a runtime value.
- Creating concrete infrastructure inside domain classes, making tests slow and nondeterministic.

## Guided code and practice

Read [examples/account.ts](examples/account.ts) first. It defines the module boundary, runtime error, private state, public behavior, and readonly view. Then read [examples/main.ts](examples/main.ts) as the consumer.

In [practice/pricing-engine.ts](practice/pricing-engine.ts), use composition to combine independent pricing rules. Split the finished solution into files only after the contracts make sense.

## Mastery checklist

- I can distinguish a class, interface, constructor, and instance.
- I understand compile-time `private` versus runtime `#private`.
- I can defend composition or inheritance for a design.
- I export a deliberate public surface and use type-only imports.
- My classes protect invariants rather than merely wrap data.
