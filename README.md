# SafePath Pakistan

SafePath is a safety-focused platform for Pakistan. It is intended to help people understand area-level safety information, make more informed travel decisions, submit community reports, and access emergency support.

## Project status

This repository has been reset to a clean project foundation. Application code, sample datasets, and previous prototype assets have been removed from the current branch. Product implementation will be added in deliberate, reviewed stages.

## Planned foundation

- **Web app:** Next.js, TypeScript, accessible responsive UI.
- **Backend:** Supabase (Postgres, Auth, Storage, Realtime).
- **Maps and routing:** Mapbox.
- **Security:** Row Level Security, least-privilege access, input validation, and audit trails.

## Local setup

1. Install the current LTS version of Node.js.
2. Add the required public environment values to `.env.local` using `.env.example` as a guide.
3. Install dependencies after the web application scaffold is added.

## Environment and secrets

Never commit `.env.local`, service-role keys, database passwords, or other secrets. Only public client-side keys belong in browser-exposed configuration, and those must be appropriately restricted.

## Product principles

- Treat safety scores as estimates, not guarantees.
- Show data freshness, methodology, and uncertainty.
- Do not expose precise SOS locations to the public.
- Protect reporters and people named in reports.
- Require moderation and abuse controls for community submissions.

See [Project foundation](docs/PROJECT_FOUNDATION.md) for the initial architecture and delivery plan.
