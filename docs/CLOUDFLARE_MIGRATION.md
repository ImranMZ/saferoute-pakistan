# SafePath Cloudflare Workers migration

## Decision

SafePath is a Next.js 15 App Router application with server-rendered routes, Supabase SSR authentication, middleware, and server Route Handlers. Deploy it as a **Cloudflare Worker using the OpenNext Cloudflare adapter**. Do not use static-only Cloudflare Pages export: that would remove or constrain the server features SafePath depends on.

## Included setup

- `@opennextjs/cloudflare` and `wrangler` are added as development tools.
- `open-next.config.ts` uses the adapter's default configuration.
- `wrangler.jsonc` points to the generated OpenNext Worker and static asset directory, enables Node.js compatibility, and enables Worker observability.
- `cf:preview`, `cf:deploy`, `cf:upload`, and `cf:typegen` scripts are available.

## Required secrets and variables

Configure these in the Cloudflare Worker settings for the production environment (and locally in an ignored `.dev.vars` file):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; never use a `NEXT_PUBLIC_` prefix)
- `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` (if Mapbox-backed features are enabled)

Use the same Supabase project and least-privilege key policy as the current deployment. Never commit real values. After changing the production hostname, add the new origin to Supabase Auth's allowed redirect URLs and site URL configuration. Review any OAuth provider callback allowlists too.

## Local commands

1. Install dependencies with `npm install` (this repository currently has no committed npm lockfile).
2. Authenticate with Cloudflare using `npx wrangler login`.
3. Create a local `.dev.vars` file with the variables above.
4. Run `npm run cf:preview` to build and preview the Worker locally.
5. After preview succeeds, `npm run cf:deploy` publishes the Worker to the Cloudflare account.

Do not run `cf:deploy` until the preview, environment variables, Supabase redirects, and custom-domain plan are reviewed.

## Compatibility and operational cautions

- The application has a Supabase session-refresh middleware. Confirm cookie refresh, sign-in, sign-out, and protected admin routes on the Worker runtime.
- The route, place-search, and emergency-facility handlers explicitly request the Next.js Node.js runtime. The Worker config enables `nodejs_compat`; verify the adapter build and exercise each handler before switching production traffic.
- The handlers use outbound fetch calls to OpenStreetMap routing/geocoding/Overpass services and Supabase. Confirm outbound requests, abort timeouts, and response behavior on Workers.
- Several handlers have in-memory Maps for short-lived caches or conservative per-isolate fallback throttling. Worker isolates are not shared durable storage. The database-backed rate limiter should be configured and verified for production; do not rely on in-memory limits as a global abuse-control boundary.
- The app's dynamic APIs and server-side auth mean a static export is not an acceptable replacement.
- This initial config does not provision an R2 bucket or KV namespace. If the app later depends on persistent Next.js incremental cache/ISR or cross-isolate cache, configure the adapter's supported cache binding and storage before relying on it.
- Cloudflare's free Worker plan has usage limits (including request and CPU limits). Check the current Cloudflare Workers pricing/limits for the account before public launch; free does not mean unlimited.

## Cutover checklist

- [ ] Install dependencies and generate a lockfile; commit it after resolving versions.
- [ ] Run the OpenNext build and local Worker preview.
- [ ] Verify Supabase middleware/session refresh and protected admin authorization.
- [ ] Verify route calculation, place search, emergency facility lookup, and rate limiting.
- [ ] Verify map token handling and all public pages on desktop/mobile.
- [ ] Add Cloudflare hostname to Supabase Auth redirect allowlists and any OAuth providers.
- [ ] Add and verify the custom domain in Cloudflare DNS.
- [ ] Confirm secrets and production bindings.
- [ ] Only then switch DNS / production traffic.
- [ ] Keep the Vercel project and its deployment available as rollback until Cloudflare production is confirmed.

## Verification status

This migration scaffold is committed as source configuration only. No dependency install, lockfile generation, build, test, browser QA, Cloudflare account login, Worker deployment, DNS change, or production cutover has been performed. The Cloudflare Browser Use research session could not start because its browser project reported insufficient credits. Treat this as a migration preparation, not a verified deployment.
