/**
 * GUIDED EXAMPLE 06
 * Goal: validate Node input and model React-style state transitions without React.
 * Run with: npm run learn -- 06
 */
import { readFile } from "node:fs/promises";

// PART A — NODE BOUNDARY
// 1. This is trusted configuration used by the rest of the application.
type Config = Readonly<{ port: number; environment: "development" | "test" | "production" }>;

// 2. ProcessEnv is untrusted: every value begins as string | undefined.
function loadConfig(env: NodeJS.ProcessEnv): Config {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error("PORT must be a valid TCP port");
  const environment = env.NODE_ENV ?? "development";
  if (!["development", "test", "production"].includes(environment)) throw new Error("Invalid NODE_ENV");
  return { port, environment: environment as Config["environment"] };
}

// PART B — REACT-STYLE STATE MODELING
// 3. Related state fields belong in one state value.
type CounterState = Readonly<{ count: number; status: "idle" | "saving" | "failed" }>;
// 4. A discriminated action union connects each event to its payload.
type CounterAction =
  | { type: "increment"; by: number }
  | { type: "save-started" }
  | { type: "save-failed" };

function counterReducer(state: CounterState, action: CounterAction): CounterState {
  // Pure reducer: never mutate state; return the next value.
  switch (action.type) {
    case "increment": return { ...state, count: state.count + action.by };
    case "save-started": return { ...state, status: "saving" };
    case "save-failed": return { ...state, status: "failed" };
  }
}

// 5. Exercise the boundary and reducer.
console.log(loadConfig(process.env));
console.log(counterReducer({ count: 0, status: "idle" }, { type: "increment", by: 2 }));
console.log("This project is", JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8")).name);

// TRY IT:
// - Run with PORT=abc and inspect the startup failure.
// - Add save-succeeded and reset actions.
// - Replace JSON.parse with an unknown variable plus a runtime validator.
