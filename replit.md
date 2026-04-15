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
- **User side**: Home feed, explore with category filters (Salon, Clinic, Gym, Studio), search, business detail pages, booking flow (date/time selection), upcoming/past bookings view with cancel option
- **Admin side**: Dashboard with booking management (accept/reject/complete/cancel), revenue section (total/daily/monthly), campaign management (create/edit/delete coupons & discounts), service management (add/edit/delete with price & duration)
- **Super Admin panel** (6 tabs): Overview stats, Shop Management (add/remove/list all businesses), Verification System (approve/reject pending registrations with owner info), Issues/Complaints (resolve or dismiss user complaints), User Management (role change, activate/deactivate), Bookings (all platform bookings)
- **Auth**: Sign In + Sign Up with role selection (User/Admin/Super Admin). Two-step signup for Admin (includes business name & category). Demo quick-fill buttons on login screen
- **Persistence**: AsyncStorage key `@app_state_v3` for all state
- **Roles**: `user` (browse & book), `admin` (business dashboard), `super_admin` (full platform)
- **Demo accounts**: alex@example.com/password123 (user), sarah@luxesalon.com/password123 (admin), superadmin@bookeasy.com/super123 (super_admin)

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
