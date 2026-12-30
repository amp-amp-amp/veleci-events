# veleci-events

Registration pages for VELECI webinars, served at https://events.veleci.com by the Cloudflare Worker `veleci-events`.

- `public/` — static pages and assets (one HTML page per webinar)
- `src/events.js` — list of webinars the form accepts
- `src/worker.js` — registration API, admin area (behind Cloudflare Access), robots
- `migrations/` — D1 database schema (0001 created the table; later additive changes are also applied by the Worker itself on first use, see `ensureSchema` in `src/worker.js`)

Deployment: Cloudflare Workers Builds deploys `main` to production. Other branches get a preview version. Changes reach `main` only through a reviewed pull request.

Secrets live only in Cloudflare (Worker settings → Variables and Secrets), never in this repository.
