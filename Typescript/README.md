# TypeScript — From Language to Production Design

This is a progressive curriculum, not a syntax cheat sheet. Every module teaches concepts in this order:

1. `README.md` — definitions, theory, decisions, common mistakes, and mastery checklist.
2. `examples/` — numbered, guided code demonstrating production-oriented patterns.
3. `practice/` — staged requirements and starter code to implement independently.

## How to study a module

Do not begin by copying code. Use this loop:

1. Read one theory section and restate its definition in your own words.
2. Read the corresponding example without running it. Predict the types and output.
3. Run it, then deliberately break one rule and inspect the compiler/runtime behavior.
4. Complete the `TRY IT` prompts in the example.
5. Implement the practice milestones without copying the example.
6. Use the mastery checklist to explain the topic aloud or in notes.

Create a `notes.md` inside a module if useful. Record: “what it is,” “why it exists,” “when I would use it,” and one mistake to avoid.

## Setup and commands

Install the development dependencies once. The runner requires the real TypeScript compiler so invalid programs are never executed:

```bash
cd /Users/almirza/Documents/Projects/Typescript
npm install
```

Stay in the project root for every command:

```bash
npm run list                    # show every runnable file
npm run learn -- 03             # run module 03's main example
npm run learn -- inventory      # run a file matched by name
npm run watch -- 05             # rerun when a file changes
npm run check                   # type-check the entire project
```

`npm run learn` first type-checks the selected file and everything it imports.
If checking fails, the runner prints the compiler errors and refuses to execute.
After checking succeeds, TypeScript is transformed into JavaScript for Node.js;
that transformation is unavoidable because JavaScript runtimes do not execute
TypeScript's compile-time type system.

In VS Code, `Control+Shift+B` runs the current TypeScript file. See `.vscode/tasks.json`.

## Curriculum and theory

1. [Types, functions, collections, and domain modeling](01-types-functions-data-modeling/README.md)
2. [Interfaces, aliases, structural typing, and API design](02-interfaces-type-aliases/README.md)
3. [Unions, exhaustive narrowing, conditional types, and generics](03-unions-narrowing-generics/README.md)
4. [Classes, composition, modules, and dependency injection](04-classes-modules/README.md)
5. [Promises, errors, cancellation, concurrency, and untrusted API data](05-async-api-responses/README.md)
6. [Typed Node.js boundaries and React component/state patterns](06-node-and-react/README.md)
7. [Capstone: a typed order-processing system](07-capstone/README.md)

Do the modules in order. Later modules assume that you can explain earlier vocabulary without looking it up. Keep `npm run check` passing after dependencies are installed.
