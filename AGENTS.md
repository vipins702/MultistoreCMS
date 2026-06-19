# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Overview

Multi-tenant e-commerce SaaS. One deployment serves many independent stores ("tenants"), each with its own products, customers, theme, and branding. Next.js 14.2.15 (App Router), React 18.2.0, TypeScript, Prisma + PostgreSQL, Tailwind CSS 3.4.

## Commands

```bash
npm run dev      # Local dev server (next dev) — use this day-to-day
npm run lint     # eslint
npm run build    # Production build (see caveat below)
```

There is **no test framework** configured — no `npm test`. Verify changes by running the app.

Prisma:
```bash
npx prisma generate                  # Regenerate client after schema.prisma changes
npx prisma db push                   # Sync schema to DB (this project uses db push, not migrate)
npx prisma db seed                   # Runs prisma/seed-platform.ts via ts-node
npx prisma studio                    # Inspect DB
```

**Windows/PowerShell caveat:** the `build` npm script is written in bash (`if [ -z "$DATABASE_URL" ]; then ...`) and is meant to run on Vercel/CI, not locally on Windows. To build locally, run the steps manually: `npx prisma generate; npx prisma db push; npx next build`. Note `db push` in the build script passes `--accept-data-loss` — do not point a local build at a production DB.

## Environment

Required env vars (in `.env`, not committed): `DATABASE_URL` (Postgres), `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `GEMINI_API_KEY` (AI theme generation), `BLOB_READ_WRITE_TOKEN` (Vercel Blob uploads), `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (OAuth), `RESEND_API_KEY` / `EMAIL_FROM` (magic-link email). Most integrations degrade gracefully when their key is absent (guarded with `process.env.X ? ... : null`).

Path alias: `@/*` maps to the repo root (e.g. `@/lib/prisma`).

## Architecture

### Three URL surfaces (routing bifurcation)
- `/` — platform landing page listing all active stores (not a storefront).
- `/store/[slug]/*` — a tenant's public storefront (home, product, cart, checkout, customer login/orders, CMS pages).
- `/admin/*` and `/superadmin/*` — the CMS dashboard. Protected by `middleware.ts`.

`middleware.ts` (matcher: `/admin/*`, `/superadmin/*`) enforces roles: `/superadmin` requires `SUPER_ADMIN`; `/admin` requires `SUPER_ADMIN` or `TENANT_ADMIN`. Storefront routes are public.

### Multi-tenancy
- Tenant is resolved one of two ways: by path slug under `/store/[slug]`, or by hostname via `getTenantByHost()` in `lib/tenant-server.ts` (subdomain or custom `domain`; bare `localhost` falls back to the first active tenant).
- **Nearly every query must be tenant-scoped.** API routes generally require a `tenantId` (e.g. `app/api/products/route.ts` returns 400 without it) and filter all reads/writes by it. When adding queries or routes, always constrain by `tenantId` — cross-tenant leakage is the primary correctness risk here.
- In the admin UI, the active tenant is tracked client-side via `contexts/TenantContext.tsx` (`useTenant()`); a SUPER_ADMIN can switch tenants.

### Two separate auth systems
NextAuth is configured **twice** with different user tables — do not conflate them:
- **CMS/admin auth** — `lib/auth.ts` (`authOptions`). Authenticates the `User` table (roles `SUPER_ADMIN` / `TENANT_ADMIN`). Providers: Google OAuth, Resend magic link, and credentials. JWT session carries `role`, `tenantId`, and `tenant`. Note it includes a hardcoded failsafe admin (`admin@example.com` / `password123`) for demo/Vercel.
- **Customer/storefront auth** — `lib/customer-auth.ts` (`getCustomerAuthOptions(tenantSlug)`). Authenticates the separate `Customer` table, scoped per-tenant via the `tenantId_email` composite key. Customers belong to exactly one tenant. Magic links use the custom `CustomerVerificationToken` model and `/api/auth/customer/*` routes, not NextAuth's email provider.

The schema mirrors this split: `Account`/`Session`/`VerificationToken` (NextAuth, for `User`) vs `CustomerAccount`/`CustomerSession`/`CustomerVerificationToken` (for `Customer`).

### Theme system (the core complexity)
Storefronts are **data-driven**, not hardcoded pages. A `Theme` row stores a `configJson` string; a `TenantTheme` row links a tenant to a theme and holds per-tenant `customConfig` overrides plus `isActive`.

Render pipeline:
1. `app/store/[slug]/page.tsx` (server) loads tenant, products, categories, the active `TenantTheme` (falling back to the `luxe-beauty` theme), and navigation menus, then passes them to `app/store/[slug]/ThemeRenderer.tsx` (client).
2. `ThemeRenderer` deep-merges `theme.configJson` with `customConfig` (colors, fonts, sections/elements), injects Google Fonts and CSS variables (`--color-primary`, etc.), and dispatches rendering.
3. Two config formats coexist, selected by `version`:
   - **version 1** — `sections[]`, each `{ type, settings, enabled }`, rendered by `DynamicSectionRenderer`'s big `switch` on `section.type`. Section types are grouped by theme family (LUXE: `header`/`hero`/`products`/…; Healthcare: `healthcare-header`/`trust-strip`/…). **Adding a new section type means adding a `case` here.**
   - **version 2** — `elements[]`, rendered by `components/storefront/StorefrontElementRenderer.tsx` (output of the visual page builder).
4. Some themes are special-cased outside the switch (e.g. `theme.slug === 'cake-scrollytelling'` renders `themes/scrollytelling/`). Theme-specific component sets live under `app/store/[slug]/themes/<name>/`.

Seed theme configs are checked in as JSON (`themes/healthcare-medical.json`, `themes/luxe-beauty.json`) and inserted via the `prisma/insert_*_theme*.sql` scripts.

### Visual page builder
`/admin/dnd-builder` (and `/admin/builder`) is a drag-and-drop editor built on `@dnd-kit`. State lives in a Zustand store (`lib/page-builder/builder-store.ts`); available blocks are defined in `lib/page-builder/element-library.ts`; UI is in `components/page-builder/` (Canvas, ElementPalette, PropertyInspector). It produces the version-2 `elements[]` config consumed by `StorefrontElementRenderer`.

### AI theme/content generation
`/admin/ai-studio` + `app/api/ai/*` use Google Gemini (`@google/generative-ai`, `GEMINI_API_KEY`) to generate theme configs from a category and prompt. `app/api/ai/theme-generator/route.ts` holds `CATEGORY_PRESETS` (color palettes, fonts, mood per vertical) that seed the prompt. AI calls are recorded via `lib/logger.ts` (`recordLog`) into the `AILog` table; configurable models live in `LLMModel`.

### Other integrations
- **Payments** — Stripe (`lib/stripe.ts`, `app/api/checkout/stripe/route.ts`, `app/api/webhooks/stripe/route.ts`).
- **Uploads** — Vercel Blob (`@vercel/blob`, `app/api/upload/route.ts`).
- **Rich text** — TipTap editors in admin.
- **Prisma client** — singleton in `lib/prisma.ts` (`import prisma from "@/lib/prisma"`); reused across hot reloads via `globalThis`.

## Conventions

- API routes are Next.js route handlers under `app/api/**/route.ts`, returning `NextResponse.json`. They validate required fields (notably `tenantId`) and return `{ error }` with a status code on failure.
- Server Components fetch directly via `prisma`; Client Components (`"use client"`) fetch via the API routes and use React Context (`CartContext`, `CustomerSessionContext`, `TenantContext`).
- Dynamic route params are standard in Next 14.2.15 — `params` is a standard object, so `const { slug } = params`.
- The `.agent/` directory holds historical implementation notes/session logs. They are point-in-time records and may be stale — verify against current code before trusting them. The root-level `*.md` / `*.txt` files (AI-CONFIG-README, SETUP-*, etc.) are similar setup notes. `README.md` predates several changes (it claims SQLite; the project is now Next.js 14.2.15 + PostgreSQL).
