# Setting up FitMyFrames on a new machine

For a person or an AI agent (Claude Code) setting up this repo from scratch. After setup, read
[`CLAUDE.md`](CLAUDE.md) for the project status and next steps.

## Requirements

- **Node.js** at the version in `package.json` → `engines` (currently ≥ 22.23.4; developed on
  Node 24). Check with `node -v`.
- **npm** (comes with Node) and **git**.
- About 1 GB free disk (node_modules plus the Playwright Chromium download).
- Windows, macOS or Linux. On Windows both PowerShell and Git Bash work.

## One command

```sh
git clone https://github.com/manish182003/FitMyFrame.git fitmyframes.com
cd fitmyframes.com
node scripts/setup.mjs          # or: npm run setup
```

`scripts/setup.mjs` does the following and is safe to run again:

1. Checks the Node version.
2. Runs `npm ci`. The postinstall step copies the MediaPipe WASM runtime into `public/wasm/`.
3. Creates `.env` from `.env.example` if there is none. **For production builds set
   `PUBLIC_GA_ID=G-3XNYFV7E2B`** in it. If it's empty, analytics is off.
4. Copies the shared agent skills from `.agents/skills/` into `.claude/skills/`, where Claude Code reads them.
5. Installs Playwright Chromium for the end-to-end tests.
6. Runs `npm test` and `npm run build` to prove the setup works.

Use `node scripts/setup.mjs --quick` to skip steps 5 and 6.

## Manual steps (if you prefer)

```sh
npm ci
cp .env.example .env            # PowerShell: Copy-Item .env.example .env
npx playwright install chromium
npm test
npm run build
npx astro dev --background      # http://localhost:4321 ; stop: npx astro dev stop
```

## Optional

- **Claude Code MCP:** `.mcp.json` registers the Astro docs MCP server
  (`https://mcp.docs.astro.build/mcp`). Claude Code asks to enable it on first run.
- **Deploying** needs Cloudflare access to the owner's account (`npx wrangler login`). Only deploy
  when the owner asks (see `CLAUDE.md` §6 and `docs/DEPLOY.md`).
- **Secrets** (affiliate feed tokens, etc.) go in `.env` or `.dev.vars`. Both are git-ignored and
  are not in the repo, so ask the owner for them.

## Troubleshooting

| Problem                                   | Fix                                                                  |
| ----------------------------------------- | -------------------------------------------------------------------- |
| Camera tools show no camera               | Use `localhost` or HTTPS; allow camera permission in the browser     |
| `public/wasm` missing / face model errors | `node scripts/copy-mediapipe.mjs` (runs on install and before build) |
| e2e tests fail to start                   | `npm run build` first; stop any running `astro preview`              |
| `npm ci` fails on engine version          | Install a newer Node LTS                                             |
