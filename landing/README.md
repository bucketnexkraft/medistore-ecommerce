# Landing

Separate Next.js frontend for:

- plans
- landing pages
- onboarding
- real ecommerce preview

Run locally from this folder:

```bash
npm run dev
```

Default port:

- `3001`

Static export build:

```bash
npm run build:static
```

Important static export configuration:

- `NEXT_EXPORT=true` build-time env is set by `scripts/build-static.mjs`
- `next.config.ts` uses `output: "export"` only for static builds
- `next.config.ts` also uses `trailingSlash: true` for static builds so routes are emitted as folder-based `index.html`
- public data for plans/templates must come from `NEXT_PUBLIC_API_BASE_URL`
- `NEXT_PUBLIC_ADMIN_URL` controls the admin app URL used for secure login handoff
- client-side query flows like `/plans/free?planId=1` and `/store/preview?templateId=2` continue to work because those pages are exported once and hydrate in the browser
- `app/api/local-dev/domain-sync/route.ts` is not usable from the exported `out` site; in static mode onboarding now falls back to a manual local domain-mapping message instead of depending on that route

Deployment note:

- deploy the generated `out` folder as the site root
- if you want clean URLs on Apache/Nginx, make sure directory index serving is enabled so `/plans/free/` resolves to `/plans/free/index.html`
