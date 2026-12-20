# SafePath OpenCode instructions

This repository is SafePath Pakistan. Use this file as the operating procedure for Cloudflare build diagnostics.

## Scope and safety

- Work only on the branch `opencode/cloudflare-repair` unless the user explicitly asks otherwise.
- This task is diagnostics and build validation, not deployment.
- Do not run `wrangler deploy`, `wrangler publish`, `opennextjs-cloudflare deploy`, `opennextjs-cloudflare upload`, `npm run cf:deploy`, or `npm run cf:upload`.
- Do not change production Cloudflare resources, secrets, environment variables, Supabase data, database migrations, or GitHub repository settings.
- Do not edit application source/configuration files while gathering diagnostics. ChatGPT will review the report and prepare code fixes. Only create/update the diagnostics report described below.
- Do not run unit, integration, end-to-end, browser, or visual tests. The user has requested build diagnostics only.
- Never print, copy, or include secret values, tokens, passwords, private keys, or complete environment files in terminal output or reports. Redact values. Report only whether a required variable is present or absent.
- Do not invent missing environment values. If a build requires a variable that is absent, report its name only.
- Do not use `npm install` to rewrite the lockfile. Use `npm ci`.

## Diagnostic procedure

1. Record the current branch and full Git commit SHA.
2. Record Node.js and npm versions.
3. Install exact locked dependencies with `npm ci`.
4. Run each command separately and capture its complete stdout/stderr and exit code:
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npx opennextjs-cloudflare build`
5. Run all three checks even if an earlier check fails, unless dependency installation failed. Do not deploy or start a preview server.
6. The Cloudflare production build is the decisive compatibility check. Preserve the full first fatal error and relevant surrounding output. Do not truncate logs.
7. If a command fails because an environment variable is missing, report the variable name only. Never include the variable value.
8. Do not attempt speculative fixes or silence errors with broad `any` casts, lint disables, or configuration relaxations.

## Report handoff

Create or replace only `reports/opencode-cloudflare-diagnostics.md`. Include:

- timestamp (UTC)
- branch and full commit SHA
- Node.js and npm versions
- whether `npm ci` succeeded
- each command, exit code, and complete relevant output
- a concise list of fatal errors with file paths and line numbers
- missing environment variable NAMES only (if any)
- confirmation that no deployment command was run and no application source files were changed

Do not include secrets or environment-file contents. Commit and push the report to the current `opencode/cloudflare-repair` branch with a message such as `Add OpenCode Cloudflare diagnostics report`. Do not merge the branch into master.

After the report is pushed, provide the report path, branch name, and commit SHA in the OpenCode response so the user can share the result with ChatGPT.
