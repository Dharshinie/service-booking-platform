# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Service Booking Platform (`artifacts/service-booking`)
- **Type**: Expo (React Native mobile app)
- **Preview path**: `/`
- **Name**: BookEasy

#### Features
- **Customer side**: Home feed, explore with category filters (Salon, Clinic, Gym, Studio), search, business detail pages, booking flow (date/time selection), upcoming/past bookings view with cancel option
- **Owner side**: Dashboard with booking management (accept/reject/complete/cancel), revenue section (total/daily/monthly), campaign management (create/edit/delete coupons & discounts), service management (add/edit/delete with price & duration)
- **Auth**: Role-based demo login (customer vs. owner) — switches tab bar dynamically
- **Persistence**: AsyncStorage for local state

#### Key Files
- `context/AppContext.tsx` — Global state (users, businesses, services, bookings, campaigns)
- `constants/colors.ts` — Design tokens (teal/gold theme)
- `app/_layout.tsx` — Root layout with providers
- `app/(tabs)/_layout.tsx` — Dynamic tab bar (customer vs. owner tabs)
- `app/(tabs)/index.tsx` — Home screen
- `app/(tabs)/explore.tsx` — Browse/search businesses
- `app/(tabs)/bookings.tsx` — Customer bookings
- `app/(tabs)/profile.tsx` — User profile
- `app/(tabs)/owner-dashboard.tsx` — Owner booking management + revenue
- `app/(tabs)/owner-services.tsx` — Service CRUD
- `app/(tabs)/owner-campaigns.tsx` — Campaign CRUD
- `app/business/[id].tsx` — Business detail + booking modal
- `app/login.tsx` — Login screen with demo accounts

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
