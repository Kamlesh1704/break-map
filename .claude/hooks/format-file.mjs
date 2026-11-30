// PostToolUse hook: formats the file Claude just edited with the project's Prettier.
// Never blocks the edit; formatting failures are ignored (lint-staged is the real gate).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const FORMATTABLE = /\.(ts|tsx|js|mjs|cjs|json|md|ya?ml|css)$/;

let filePath;
try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  filePath = input?.tool_input?.file_path;
} catch {
  process.exit(0);
}

if (typeof filePath === 'string' && FORMATTABLE.test(filePath)) {
  try {
    execFileSync('pnpm', ['exec', 'prettier', '--write', '--ignore-unknown', filePath], {
      cwd: process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
      stdio: 'ignore',
      timeout: 15_000,
    });
  } catch {
    // Ignore: formatting is best-effort here.
  }
}
