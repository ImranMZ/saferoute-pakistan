# OpenCode Cloudflare Diagnostics Report

## Run metadata

- Timestamp (UTC): `2026-12-20T10:08:28Z`
- Branch: `opencode/cloudflare-repair`
- Commit SHA: `cd870be000acf5967fd3883d02570ed45b31437e`
- Node.js: `v24.14.1`
- npm: `11.11.0`
- Working tree at start of diagnostics: clean

## Dependency installation

Command: `npm ci`

Result: **FAILED** (exit code `1`). Dependency installation did not succeed.

Complete stdout/stderr:

```text
npm error code EUSAGE
npm error
npm error The `npm ci` command can only install with an existing package-lock.json or
npm error npm-shrinkwrap.json with lockfileVersion >= 1. Run an install with npm@5 or
npm error later to generate a package-lock.json file, then try again.
npm error
npm error Clean install a project
npm error
npm error Usage:
npm error npm ci
npm error
npm error Options:
npm error [--install-strategy <hoisted|nested|shallow|linked>] [--legacy-bundling]
npm error [--global-style] [--omit <dev|optional|peer> [--omit <dev|optional|peer> ...]]
npm error [--include <prod|dev|optional|peer> [--include <prod|dev|optional|peer> ...]]
npm error [--strict-peer-deps] [--foreground-scripts] [--ignore-scripts]
npm error [--allow-git <all|none|root>] [--no-audit] [--no-bin-links] [--no-fund]
npm error [--dry-run]
npm error [-w|--workspace <workspace-name> [-w|--workspace <workspace-name> ...]]
npm error [--workspaces] [--include-workspace-root] [--install-links]
npm error
npm error   --install-strategy
npm error     Sets the strategy for installing packages in node_modules.
npm error
npm error   --legacy-bundling
npm error     Instead of hoisting package installs in `node_modules`, install packages
npm error
npm error   --global-style
npm error     Only install direct dependencies in the top level `node_modules`,
npm error
npm error   --omit
npm error     Dependency types to omit from the installation tree on disk.
npm error
npm error   --include
npm error     Option that allows for defining which types of dependencies to install.
npm error
npm error   --strict-peer-deps
npm error     If set to `true`, and `--legacy-peer-deps` is not set, then _any_
npm error
npm error   --foreground-scripts
npm error     Run all build scripts (ie, `preinstall`, `install`, and
npm error
npm error   --ignore-scripts
npm error     If true, npm does not run scripts specified in package.json files.
npm error
npm error   --allow-git
npm error     Limits the ability for npm to fetch dependencies from git references.
npm error
npm error   --audit
npm error     When "true" submit audit reports alongside the current npm command to the
npm error
npm error   --bin-links
npm error     Tells npm to create symlinks (or `.cmd` shims on Windows) for package
npm error
npm error   --fund
npm error     When "true" displays the message at the end of each `npm install`
npm error
npm error   --dry-run
npm error     Indicates that you don't want npm to make any changes and that it should
npm error
npm error   -w|--workspace
npm error     Enable running a command in the context of the configured workspaces of the
npm error
npm error   --workspaces
npm error     Set to true to run the command in the context of **all** configured
npm error
npm error   --include-workspace-root
npm error     Include the workspace root when workspaces are enabled for a command.
npm error
npm error   --install-links
npm error     When set file: protocol dependencies will be packed and installed as
npm error
npm error
npm error aliases: clean-install, ic, install-clean, isntall-clean
npm error
npm error Run "npm help ci" for more info
npm error A complete log of this run can be found in: C:\Users\imran\AppData\Local\npm-cache\_logs\2026-12-20T10_08_26_887Z-debug-0.log
```

> Note: The complete npm output above is preserved verbatim and is not truncated. The local npm debug-log path is included for traceability only.

## TypeScript check

Command: `npx tsc --noEmit`

Result: **NOT RUN** (exit code N/A).

Reason: `npm ci` failed, so dependencies are not installed. Per `AGENTS.md` step 5, the remaining checks were skipped when dependency installation failed. Running `npx` would otherwise fetch an unpinned package from the network rather than use locked dependencies.

Output: none.

## ESLint

Command: `npm run lint`

Result: **NOT RUN** (exit code N/A).

Reason: `npm ci` failed, so dependencies are not installed. Skipped per `AGENTS.md` step 5.

Output: none.

## OpenNext Cloudflare production build

Command: `npx opennextjs-cloudflare build`

Result: **NOT RUN** (exit code N/A).

Reason: `npm ci` failed, so dependencies are not installed. Skipped per `AGENTS.md` step 5.

Output: none.

## Fatal errors and blockers

1. **Missing lockfile blocks dependency installation and every downstream check**
   - Path: `package-lock.json` (or `npm-shrinkwrap.json`) at repository root — **not present** in commit `cd870be000acf5967fd3883d02570ed45b31437e`.
   - Command: `npm ci`
   - Error: `npm error code EUSAGE` — npm requires an existing `package-lock.json` or `npm-shrinkwrap.json` with `lockfileVersion >= 1`.
   - Impact: Fatal. No dependencies are installed; TypeScript checking, ESLint, and the OpenNext Cloudflare production build cannot run.

## Related configuration finding

- `package.json` lines 37-38 list both Cloudflare build dependencies as `"latest"` instead of pinned versions:
  - line 37: `"@opennextjs/cloudflare": "latest"`
  - line 38: `"wrangler": "latest"`
- Without a lockfile this makes Cloudflare build tooling non-reproducible. This was not modified during diagnostics.

## Environment variables

- No missing environment variable names were identified because the build checks did not run.
- No environment files or secret values were read, printed, copied, or included in this report.

## Safety confirmation

- No deployment, upload, or preview command was run (`wrangler deploy`, `wrangler publish`, `opennextjs-cloudflare deploy`, `opennextjs-cloudflare upload`, `npm run cf:deploy`, `npm run cf:upload` were not executed).
- No application source or configuration files were modified.
- Only this report file was created.
