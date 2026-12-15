# StudentStay Architecture & Documentation

> **Tagline:** Find your stay. Focus on your future.
> **Scope:** India-wide Student PG & Hostel Discovery Platform with strict Student & Owner portal separation.

---

## 1. Completed Student Platform Roadmap

1. **Phase 1 — Pure White Design System & Frosted Glass Dock**
   - Pure White (`#FFFFFF`), Primary Orange (`#F58220`), Dark Orange (`#E66E0B`), Charcoal (`#202124`), Grey (`#6B7280`), and Light Grey (`#F3F4F6`) design tokens in `src/app/globals.css`.
   - Updated UI primitives (`Button`, `Badge`, `States`, `TurnstileWidget`), desktop `Navbar`, `Footer`, PWA `manifest.ts`, and 5-column frosted-glass `MobilePillNav` (`rgba(255, 255, 255, 0.78)` with `backdrop-filter: blur(22px) saturate(180%)` + `0.94` translucent fallback).
2. **Phase 2 — Security Rules, Cloud Photo Storage & Dual Persistence**
   - Expanded `firestore.rules` (via `firestore-rules-author`) for `users` (`course`, `currentYear`, `favourites`, `recentlyViewed`, `recentSearches`, `savedSearches`, `notificationPrefs`), `properties.state`, `enquiries` (`budget`, `moveInDate`, student cancel), `bookings` (`allocatedRoomId`, `allocatedBedLabel`, `checkInDate`, `checkOutDate`, `Rejected`), `notifications`, and `support_tickets`.
   - Added Firebase Storage (`src/lib/storage.ts`) integration in `MultiPhotoUploader.tsx` with local preview fallback when Storage/Auth is unconfigured.
   - Added `state` across `SEED_PROPERTIES` and marked all pre-seeded entries honestly with `isDemo: true` and `reviews: []`.
   - Implemented scoped Firestore queries + `localStorage` fallback across `AuthContext.tsx` and `AppContext.tsx` so saved properties, comparisons, enquiries, stay requests, notifications, recent/saved searches, notification preferences, support tickets, and guest profiles persist across reloads.
3. **Phase 3 — Protected Routes, Auth Flows & Student Home**
   - Added `StudentAuthGuard` (`src/components/StudentAuthGuard.tsx`) protecting student account routes (`/profile`, `/profile/setup`, `/saved`, `/enquiries`, `/bookings`, `/notifications`, `/settings`) with `?next=` redirect to `/login`.
   - Updated `/splash`, `/onboarding`, `/login`, `/register` (preserving Owner/Admin role separation on Google sign-up), `/forgot-password`, and added `/reset-password` (`confirmPasswordReset`).
   - Built complete Pure White homepage (`src/app/page.tsx`) with `LocationSelector`, Greeting, Hero Search, Category/Budget shortcuts, Popular Cities, Recommended Stays, Newly Listed, Approved Verified Properties, Explore PGs/Hostels, Nearby Educational Institutions, Recently Viewed, and "List Your Property for Free" promo card (`/owner/login`).
4. **Phase 4 — All-India Search, Filters, Property Cards & Map**
   - Updated `PropertyCard.tsx`, `search/page.tsx` (state matching, institution distance slider, explicit `Apply Filters`, suggestions, history, List/Map/Split), `colleges/page.tsx`, and `PropertyMap.tsx` (zero-coordinate guard & orange price-pill markers).
5. **Phase 5 — Property Details, Compare, Enquiries, Bookings & Account**
   - Rebuilt `property/[id]/page.tsx`, responsive mobile/desktop `compare/page.tsx` (stacked mobile cards + Location/Distance & Additional Charges rows), `saved/page.tsx` (unavailable saved stay handling), `enquiries/page.tsx` (collapsible New Enquiry composer + Cancel), `bookings/page.tsx`, `notifications/page.tsx` (per-item click-to-read + preferences link), `profile/page.tsx`, `profile/setup/page.tsx` (6 simplified fields), `settings/page.tsx` (persisted preferences, password change, Firestore + Auth account deletion), `support/page.tsx` (persisted `support_tickets`), `about/page.tsx`, `terms/page.tsx`, and `privacy/page.tsx`.
6. **Phase 6 — Multi-Viewport QA, Walkthrough & Documentation**
   - Verified production build (`43/43` routes), ESLint (`0` errors), responsive checks, and reload-persistence tests.

---

## 2. Tech Stack

- **Framework:** Next.js 16.5.1 (App Router, Turbopack, TypeScript)
- **Styling:** Tailwind CSS v4 + Manrope & Inter (`next/font/google`)
- **Icons & Maps:** `lucide-react`, `leaflet` (OpenStreetMap tiles via dynamic client import)
- **Backend & Auth:** Firebase Authentication + Cloud Firestore + Firebase Storage (`src/lib/firebase.ts`, `src/lib/storage.ts`)
- **Bot Protection:** Cloudflare Turnstile (`src/components/TurnstileWidget.tsx`)

---

## 3. Local Setup & Environment Variables

1. Install dependencies inside `studentstay/`:
   ```bash
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and configure `NEXT_PUBLIC_FIREBASE_*` (including `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`) and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
3. Run development or production server:
   ```bash
   npm run dev
   ```
4. Verify lint and production build:
   ```bash
   npm run lint
   npm run build
   ```

---

## 4. Known Notes & Operational Guidance

- **Demo Fallback Listings:** Seeded listings carry `isDemo: true` and never display a verified badge or fabricated reviews.
- **No Online Payments:** Booking requests require direct owner approval and never process or simulate online payments.
- **Firestore Rules Deployment:** Deploy `firestore.rules` with Firebase CLI (`firebase deploy --only firestore:rules`) and enable Firebase Storage rules when using live cloud photo uploads.
