# Frontend: React app

The LastBite web app for students, kitchen workers and admins. See the [root README](../README.md) for screenshots and the architecture overview.

**Stack:** React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · Radix UI (shadcn/ui) · React Router 7 · TanStack Query 5 · Zustand · React Hook Form + Zod · Axios · Vitest + Testing Library + MSW · Playwright + axe

## Running

```bash
npm ci
npm run dev        # http://localhost:5173 (proxies /api and /ws to the backend on :8000)
npm run build && npm run preview
```

No environment variables are needed in development. `VITE_API_URL` and `VITE_WS_URL` are only for pointing at a backend on another origin.

## How it's organised

```
src/
  pages/                 Login, Register, Menu, Cart, Orders, OrderDetail, Profile,
                         worker/WorkerDashboard, admin/* (lazy-loaded)
  components/layout/     AppShell (skip link, header, socket), NavBar, RequireAuth, CategoryNav
  components/features/   menu (item card, customize dialog), cart, orders (tracker, ticket), admin dialogs
  components/ui/         Radix-based primitives, FormField, loading/error/empty states, Toaster
  hooks/                 useAuth, useMenu, useOrders, useAdmin, useOrderSocket
  stores/                auth (persisted), cart (persisted), toasts, socket status
  lib/                   api client, query keys, formatting, pricing/validation helpers
  test/                  MSW server, fixtures, render helpers
tests/e2e/               Playwright specs
```

- **Server state:** TanStack Query, with keys in `lib/queryKeys.ts`. Status changes on the worker board are optimistic and roll back on error.
- **Real time:** `useOrderSocket` (mounted once in `AppShell`) writes pushed orders into the query cache, shows toasts, reconnects with backoff and signs the user out if the token is rejected.
- **Auth:** the JWT and user live in a persisted Zustand store. Axios attaches the token, and a `401` clears the session so `RequireAuth` redirects to sign-in.
- **Accessibility:** `FormField` links labels, hints and errors. The customization dialog moves focus to the first invalid group. Order status changes are announced with `aria-live`. Colours meet WCAG AA, which the Playwright axe scans check.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run format` / `format:check` | Prettier |
| `npm run type-check` | TypeScript (app and config projects) |
| `npm test` / `npm run test:coverage` | Vitest (49 tests) |
| `npm run test:e2e` | Playwright (needs PostgreSQL migrated and seeded) |
| `npm run screenshots` | Regenerate `docs/img` |
