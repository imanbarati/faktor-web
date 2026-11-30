# فاکتور — web port

TanStack Start (React) web port of the Mohsensoft Faktor invoicing/accounting app, with an Effect-typed API layer. Persian RTL UI, Jalali dates, Rial currency. Data lives in Cloudflare D1 (SQLite).

## Stack

- `@tanstack/react-start` + React 19, Vite, Cloudflare Workers via `@cloudflare/vite-plugin`
- `effect` v3 + `@effect/platform` `HttpApi` contract and handlers
- `effect-tanstack-start` bridge (direct SSR calls, HTTP client in browser)
- Cloudflare D1 via a small Effect `Db` service

## Local development

```bash
npm install
# Proxy vars must be unset for local commands on this machine:
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy npm run db:local
env -u HTTP_PROXY -u HTTPS_PROXY -u http_proxy -u https_proxy -u ALL_PROXY -u all_proxy npm run dev
```

Open `http://127.0.0.1:3100`.

Scripts: `dev`, `build`, `typecheck`, `preview`, `db:local`, `db:remote`, `deploy`, `test`.

## Environment / secrets

| Name | Where | Purpose |
|---|---|---|
| `DB` | D1 binding in `wrangler.jsonc` | SQLite database, binding name used by all handlers |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions secret | Wrangler deploy |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions secret | Wrangler deploy |
| `VITE_SITE_URL` | Build-time var / Wrangler var | Canonical + OpenGraph URLs; omit to disable |
| `database_id` | `wrangler.jsonc` | Replace placeholder with the real D1 database ID before deploy |

No credentials for SMS or e-invoicing are bundled. Those integrations, when implemented, must read user-supplied keys from settings.

## Deployment

`main` pushes run the CI workflow: install, typecheck, build, then Wrangler deploy (deploy is skipped with a notice if the Cloudflare secrets are absent).

## Scope and status

See `HANDOFF.md` for exactly what is implemented and what remains. This is a clean-room rebuild: no vendor binaries, fonts, templates or decompiled source are included.
