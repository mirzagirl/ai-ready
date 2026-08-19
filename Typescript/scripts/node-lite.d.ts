// Minimal declarations used only when the full @types/node package is absent.
// They cover this course's current Node example, not the complete Node API.
declare namespace NodeJS {
  interface ProcessEnv {
    readonly [key: string]: string | undefined;
  }
}

declare const process: {
  readonly env: NodeJS.ProcessEnv;
};

declare module "node:fs/promises" {
  export function readFile(path: string | URL, encoding: "utf8"): Promise<string>;
}
