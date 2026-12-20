# SafePath OpenCode instructions

This repository is SafePath Pakistan. Follow the current phase exactly.

## Scope and safety

- Work only on `opencode/cloudflare-repair`.
- This phase authorizes correcting dependency metadata only: `package.json`, the root `package-lock.json`, and this diagnostics report. Do not modify application source, Next.js/Cloudflare configuration, Supabase migrations/data, secrets, environment variables, GitHub settings, or production Cloudflare resources.
- Do not deploy, upload, publish, or start a preview server. Never run `wrangler deploy`, `wrangler publish`, `opennextjs-cloudflare deploy`, `opennextjs-cloudflare upload`, `npm run cf:deploy`, or `npm run cf:upload`.
- Do not run unit, integration, end-to-end, browser, or visual tests. The user authorized only dependency repair plus typecheck, lint, and Cloudflare build diagnostics.
- Never print, copy, or include secret values, tokens, passwords, private keys, or complete environment files. Report environment variable names only.
- Do not use broad `any` casts, lint suppressions, or configuration relaxations to hide errors.
- Preserve unrelated working-tree changes; do not reset, clean, or force-push.

## Phase 2: repair dependency lock

1. Confirm branch is exactly `opencode/cloudflare-repair`; record current full commit SHA, Node.js version, and npm version.
2. Inspect `package.json`, existing Git history, and package compatibility requirements.
3. The root currently has no `package-lock.json` or `npm-shrinkwrap.json`. Create a committed npm lockfile.
4. The current `devDependencies` specify `"@opennextjs/cloudflare": "latest"` and `"wrangler": "latest"`. Replace both with exact version numbers (no caret, tilde, wildcard, or `latest`).
5. Choose versions based on actual package metadata, not guesses:
   - Query npm registry metadata for candidate versions, peer dependencies, and Node engine requirements (for example `npm view @opennextjs/cloudflare version peerDependencies engines` and `npm view wrangler version engines`).
   - Select mutually compatible stable versions that support this repository's Next.js 15.5.9 and Node.js 24.14.1.
   - If the latest versions are incompatible, choose compatible stable versions and briefly record why. Do not downgrade Next.js/React or change unrelated dependencies.
6. Update only those two dependency entries to exact versions and generate/update the root lockfile with npm. Do not use `--force` or `--legacy-peer-deps` to bypass conflicts. If dependency resolution reports a genuine conflict, stop and document it rather than suppressing it.
7. Use `npm ci` to verify the generated lockfile installs cleanly. Do not run `npm install` after the lockfile has been generated.
8. If `npm ci` fails, capture the complete relevant error, do not proceed to checks, and document the blocker.

## Phase 2 checks (only if npm ci succeeds)

Run each separately and capture complete relevant stdout/stderr and exit code:
1. `npx tsc --noEmit`
2. `npm run lint`
3. `npx opennextjs-cloudflare build`

Run all three even if an earlier check fails. The OpenNext command is build-only; do not run preview, deploy, upload, or publish commands. Do not run any other tests.

## Report and commit

Update only `reports/opencode-cloudflare-diagnostics.md` as the report file. Include:
- timestamp UTC, branch, full starting and final commit SHAs, Node/npm versions
- exact selected versions and brief compatibility rationale
- whether `package.json` and `package-lock.json` were changed
- `npm ci` result and exit code
- each authorized check's result, exit code, and complete relevant output
- fatal errors with file paths and line numbers; warnings separately
- missing environment variable NAMES only, if any
- explicit confirmation that no application source/config, production resource, secret, Supabase data, or deployment was changed/run

Commit the dependency metadata and report on `opencode/cloudflare-repair` with a clear commit message. Do not merge into `master`. Do not deploy. At the end, provide the final branch, commit SHA, changed file list, and concise results.
