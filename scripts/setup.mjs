#!/usr/bin/env node
/**
 * One-command setup on a new machine (Windows, macOS, Linux). No dependencies needed to start.
 *
 *   node scripts/setup.mjs            # install, env file, Playwright browser, agent skills, verify
 *   node scripts/setup.mjs --quick    # skip the Playwright browser download and the verify step
 *
 * Safe to run again: it never overwrites an existing .env.
 */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const quick = process.argv.includes('--quick');
const run = (cmd) => {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd: root, stdio: 'inherit', shell: true });
};
const step = (msg) => console.log(`\n=== ${msg}`);

// 1. Node version (package.json "engines")
step('Checking Node.js');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const want = (pkg.engines?.node ?? '>=22')
  .replace(/[^\d.]/g, '')
  .split('.')
  .map(Number);
const have = process.versions.node.split('.').map(Number);
let older = false;
for (let i = 0; i < 3; i++) {
  if ((have[i] ?? 0) !== (want[i] ?? 0)) {
    older = (have[i] ?? 0) < (want[i] ?? 0);
    break;
  }
}
if (older) {
  console.error(`Node ${process.versions.node} is too old; package.json needs ${pkg.engines.node}.`);
  console.error('Install the current Node LTS from https://nodejs.org and run this again.');
  process.exit(1);
}
console.log(`Node ${process.versions.node} OK (needs ${pkg.engines?.node}).`);

// 2. Dependencies (postinstall copies the MediaPipe WASM runtime into public/wasm)
step('Installing dependencies (npm ci)');
run('npm ci');

// 3. Environment file
step('Environment file');
if (existsSync(join(root, '.env'))) console.log('.env already exists – left unchanged.');
else {
  copyFileSync(join(root, '.env.example'), join(root, '.env'));
  console.log('Created .env from .env.example (PUBLIC_GA_ID empty = analytics off).');
}

// 4. Agent skills: .agents/skills is committed; Claude Code reads .claude/skills (git-ignored).
step('Agent skills');
const src = join(root, '.agents', 'skills');
if (existsSync(src)) {
  const dest = join(root, '.claude', 'skills');
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src)) cpSync(join(src, name), join(dest, name), { recursive: true });
  console.log(`Copied ${readdirSync(src).join(', ')} to .claude/skills.`);
}

if (!quick) {
  // 5. Browser for end-to-end tests
  step('Playwright Chromium (for npm run test:e2e)');
  run('npx playwright install chromium');

  // 6. Verify
  step('Verifying: unit tests and production build');
  run('npm test');
  run('npm run build');
}

console.log(`
Setup complete.
  npm run dev          dev server at http://localhost:4321 (or: npx astro dev --background)
  npm test             unit tests
  npm run test:e2e     end-to-end tests (after npm run build)
  npm run deploy       DEPLOYS TO PRODUCTION – only when the owner says so (see CLAUDE.md)
`);
