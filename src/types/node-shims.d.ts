/**
 * Minimal ambient declarations for Node built-ins used by Jest tests.
 * The project does not ship `@types/node`, and test files only need these.
 */
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string;
}

declare module 'node:path' {
  export function join(...segments: string[]): string;
}

declare const __dirname: string;
