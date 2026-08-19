# 06 — TypeScript at Node.js and React boundaries

## What you will learn

This module applies the language to two common runtimes. The shared lesson is boundary design: environment variables, files, CLI arguments, DOM events, and server responses all need deliberate types and runtime checks.

## Definitions

| Term | Definition |
| --- | --- |
| Node.js | A JavaScript runtime with APIs for processes, files, networking, streams, and more. |
| `ProcessEnv` | Node's environment-variable map; values are strings or absent. |
| Stream | A producer/consumer abstraction for processing data incrementally. |
| Graceful shutdown | Stopping new work, finishing or cancelling active work, releasing resources, then exiting. |
| Component props | The typed input contract of a React component. |
| Controlled input | A form element whose displayed value comes from React state. |
| Reducer | A pure function from `(state, action)` to the next state. |
| Hook | A React function that connects a component to state, effects, context, refs, or other React features. |
| Ref | A stable container or reference to a rendered element/imperative value. |
| Context | A way to provide a value to a component subtree without threading it through every prop. |

## Part A — Node.js

### 1. Environment and CLI input

Environment variables are not numbers or booleans. `PORT=3000` arrives as the string `"3000"`, and every key may be absent. Parse and validate configuration once at startup, then pass a trusted `Config` object into the application.

Do the same for command-line arguments. Keep parsing at the edge; domain functions should receive meaningful values, not raw `process.argv` indexes.

### 2. Files and JSON

File operations can fail because of permissions, missing files, invalid encoding, or invalid content. `JSON.parse` returns data the compiler cannot verify. Treat parsed data as `unknown` and validate it before use.

Use asynchronous filesystem APIs in servers. For large data, use streams instead of reading the entire file into memory.

### 3. Processes and shutdown

Listen for `SIGINT`/`SIGTERM`, stop accepting work, abort pending tasks, close servers and database pools, then exit. Avoid calling `process.exit` before buffered logs or writes finish.

## Part B — React

### 4. Props and events

Define the smallest explicit props contract. Required props should remain required. Avoid adding `?` merely to silence callers. Type DOM handlers from the element involved, for example `React.ChangeEvent<HTMLInputElement>`.

`React.FC` is optional, not the default requirement. An ordinary function with typed props often has clearer generics and return inference.

### 5. State as a union

Separate booleans such as `isLoading`, `hasError`, and `hasData` permit contradictory combinations. Prefer a union:

```ts
type RequestState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };
```

Reducers work well when many events change related state. Make actions a discriminated union so payloads match their action type and the switch is exhaustive.

### 6. Generic components

A reusable table can preserve the row type:

```ts
type Column<T> = { key: keyof T; render(row: T): React.ReactNode };
```

Generics should improve caller safety. If a component's generic signature becomes harder to use than separate concrete components, simplify it.

### 7. Effects, refs, and context

Effects synchronize React with an external system; they are not a general place for derived values. Include true dependencies, clean up subscriptions, and cancel stale requests.

Refs to DOM elements start as `null`. Context defaults can accidentally hide a missing provider; many projects use `Context<Value | undefined>` and a custom hook that throws a clear error outside the provider.

## Common mistakes

- Using `Number(env.PORT)` without checking `NaN`, range, or integrality.
- Casting parsed JSON.
- Keeping infrastructure types inside domain logic.
- Typing React events as `any`.
- Representing one state machine with several unrelated booleans.
- Using an effect to calculate a value that could be derived during render.
- Using `{}` as a “any object” type; it accepts most non-nullish values.

## Guided code and practice

[examples/main.ts](examples/main.ts) validates Node configuration and demonstrates the same reducer pattern used in React. This file intentionally avoids a React dependency so it runs immediately.

[practice/app-boundaries.ts](practice/app-boundaries.ts) offers a Node track and React track. Finish Node first; add `.tsx` and React packages only when starting the UI track.

## Mastery checklist

- I validate environment, CLI, file, and JSON input at the edge.
- I separate domain code from Node or React infrastructure.
- I model UI states and actions as discriminated unions.
- I can type props, events, refs, and a generic component.
- I understand when an effect requires cleanup or cancellation.
