# HANDOFF — Faktor web port

## State at handoff (verified)

Working directory: `C:\Users\Pas18\Documents\faktor-web`

Commands verified with proxy vars unset:
- `npm run build` → PASS (Vite client + SSR build, `tsc --noEmit` clean)
- `npm run typecheck` → PASS

Implemented:
- TanStack Start + React 19, Vite 8, `@cloudflare/vite-plugin`, Cloudflare Workers target.
- Effect v3 typed `HttpApi` contract (`src/api/contract.ts`) with groups: meta/settings, customers, products, invoices, extras (SMS templates, tax outbox, reports summary).
- Effect handlers (`src/api/api-impl.ts`) backed by `Db` service over the D1 binding (`src/services/db.server.ts`).
- `effect-tanstack-start` bridge: SSR direct calls + browser HTTP client (`src/runtimes/*`, `src/routes/api.$.ts`).
- Local workaround for an upstream typing bug: `scripts/prepare-deps.mjs` adds `// @ts-nocheck` to `node_modules/effect-tanstack-start/src/ssr-api-client.ts`; wired into `prebuild`/`pretypecheck`.
- D1 migration with full schema and seeded Persian sample data: `migrations/0001_init.sql`.
- App shell, RTL Persian UI shell, dashboard stub, global CSS (`src/styles.css`) with one accent color and a fixed spacing scale.
- Root route renders full `<html>` shell with meta/OG/JSON-LD; canonical only when `VITE_SITE_URL` is set.

Implemented after the first push (all verified with `npm run build` and a running dev server):
- Route pages `/invoices`, `/invoices/new`, `/invoices/$id`, `/customers`, `/products`, `/reports`, `/calculator`, `/settings`, `/backup` with loaders, forms and mutations.
- SEO server routes `sitemap[.]xml.ts` and `robots[.]txt.ts`.
- README with secrets/variables and `.github/workflows/deploy.yml`.

Still open for a future agent:
- Tests under `tests/` (script wired but no test file yet).
- SMS transport and Iranian e-invoicing submission UI (outbox data endpoints exist only).
- True template/print subsystem (currently a data grid + inline arithmetic, no PDF renderer).
- Unit tests for Jalali conversion and Persian number formatting.

Verified at handoff: `npm run build` PASS; local D1 migration applied (16 commands); dev server returned 200 for `/`, `/customers`, `/invoices`; API GET `/api/customers`, `/api/products`, `/api/invoices`, `/api/invoices/1`, `/api/reports/summary` all returned seeded data; POST create customer and create invoice both returned 200 with correct totals; SSR title and robots.txt present. UTF-8 Persian payloads work when the client sends `charset=utf-8` (shell curl without it mangles text to `?`).

## Exact next steps

1. Apply the local D1 migration, then run the app and exercise the API:
   ```bash
   env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy npm run db:local
   env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy npm run dev
   curl --noproxy '*' -sL http://127.0.0.1:3100/api/customers
   ```
   API endpoints are mounted at `/api/<group>/<endpoint>` (e.g. `/api/customers/list`, `/api/reports/summary`).
2. Add the missing route files listed above. Use `callApiPromise((api) => api.<group>.<endpoint>(...))` from `@/runtimes/get-runtime` in loaders and event handlers; call `router.invalidate()` after mutations.
3. For the invoice editor, load `/api/invoices/get` with `{ path: { id } }` and save via `create`/`update` with `{ payload: { number, title, subject, status, note, lines } }`.
4. Run `npm run build` after every route addition — the router generator regenerates `src/routeTree.gen.ts` from file names.
5. Deploy: replace the placeholder `database_id` in `wrangler.jsonc`, create the remote D1 database, run `npm run db:remote`, set Cloudflare API token + account ID in GitHub secrets, push `main`.

## Constraints / gotchas

- Always unset proxy env vars for local npm/vite/wrangler commands (scheme-less `HTTP_PROXY=127.0.0.1:10808` breaks Cloudflare's agent).
- `effect-tanstack-start@0.2.0` targets Effect v3; do NOT upgrade to Effect v4 or the 1.x bridge without rewriting the contract.
- The D1 binding is named `DB`; code reads `env.DB` lazily inside effects so builds never require a live binding.
- Keep all UI in Persian RTL with Jalali dates and Rial formatting; `src/lib/persian.ts` has the converters.
- Clean-room rule: no vendor binaries, fonts, `.msf` files, logos or decompiled source in this repo. SMS/e-invoicing need user-supplied credentials; never hardcode or fake responses.
