import { existsSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const watch = args.includes("--watch");
const list = args.includes("--list");
const query = args.find((arg) => !arg.startsWith("--"));

function collect(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (["node_modules", "scripts"].includes(entry.name)) return [];
    const path = join(directory, entry.name);
    return entry.isDirectory() ? collect(path) : path.endsWith(".ts") ? [path] : [];
  });
}

const files = collect(root).sort();
const runnable = files.filter((file) => file.includes("/examples/") || file.includes("/practice/"));

if (list) {
  runnable.forEach((file) => console.log(relative(root, file)));
  process.exit(0);
}

if (!query) {
  console.error("Usage: npm run learn -- <path-or-search-term>");
  console.error("Examples: npm run learn -- 03   |   npm run learn -- inventory");
  console.error("Run `npm run list` to see available files.");
  process.exit(1);
}

const exact = resolve(root, query);
let matches = [];
try {
  if (statSync(exact).isFile()) matches = [exact];
  if (statSync(exact).isDirectory()) {
    const inside = collect(exact);
    matches = inside.filter((file) => file.endsWith("main.ts"));
    if (matches.length === 0) matches = inside;
  }
} catch {
  matches = runnable.filter((file) => relative(root, file).toLowerCase().includes(query.toLowerCase()));
}

if (matches.length > 1) {
  const moduleExample = matches.filter((file) => file.endsWith("/examples/main.ts"));
  if (moduleExample.length === 1) matches = moduleExample;
}

if (matches.length !== 1) {
  console.error(matches.length === 0 ? `No TypeScript file matched "${query}".` : `More than one file matched "${query}":`);
  matches.forEach((file) => console.error(`  ${relative(root, file)}`));
  process.exit(1);
}

const tsx = join(root, "node_modules", ".bin", "tsx");
const localTsc = join(root, "node_modules", ".bin", "tsc");
const tsc = existsSync(localTsc) ? localTsc : "tsc";

// Types are erased during execution, so validate the selected entry point and
// all of its imports with the real TypeScript compiler before running anything.
const compiler = spawnSync(tsc, ["--version"], { cwd: root, encoding: "utf8" });
if (compiler.error?.code === "ENOENT") {
  console.error("Cannot type-check: the TypeScript compiler is not installed.");
  console.error("Install it with `brew install typescript` or `npm install`, then try again.");
  process.exit(1);
}

console.log(`Type-checking ${relative(root, matches[0])}...`);
const checkArgs = [
  "--ignoreConfig",
  "--noEmit",
  "--strict",
  "--target", "ES2023",
  "--module", "NodeNext",
  "--moduleResolution", "NodeNext",
  "--allowImportingTsExtensions",
  "--noUncheckedIndexedAccess",
  "--exactOptionalPropertyTypes",
  "--noImplicitOverride",
  "--useUnknownInCatchVariables",
  "--verbatimModuleSyntax",
  "--skipLibCheck",
  matches[0]
];

// The course can run from the cached Homebrew compiler before @types/node is
// downloaded. Add a tiny teaching-only Node declaration fallback when needed.
if (!existsSync(join(root, "node_modules", "@types", "node", "index.d.ts"))) {
  checkArgs.push(join(root, "scripts", "node-lite.d.ts"));
}

const check = spawnSync(tsc, checkArgs, {
  cwd: root,
  stdio: "inherit"
});

if (check.error) {
  console.error(check.error.message);
  process.exit(1);
}
if (check.status !== 0) {
  console.error("Type-check failed. The program was not executed.");
  process.exit(check.status ?? 1);
}

console.log("Type-check passed. Executing...\n");
const command = existsSync(tsx) ? tsx : process.execPath;
const commandArgs = existsSync(tsx)
  ? [...(watch ? ["watch"] : []), matches[0]]
  : [...(watch ? ["--watch"] : []), "--experimental-strip-types", matches[0]];
const result = spawnSync(command, commandArgs, {
  cwd: root,
  stdio: "inherit"
});

if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
