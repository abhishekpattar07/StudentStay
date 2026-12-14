# StudentStay Architecture & Documentation

> **Tagline:** Find your stay. Focus on your future.
> **Scope:** India-wide Student PG & Hostel Discovery Platform with strict Student & Owner portal separation.

---

## 1. Completed Student Platform Roadmap

1. **Phase 1 — Brand Design System & Navigation Shell**
   - Orange & Warm Cream design tokens (`#F58220`, `#E66E0B`, `#FFF8F0`, `#FCEBDD`, `#E5EFE7`, `#202124`, `#727272`) in `src/app/globals.css`.
   - Custom `BrandLogo` SVG component, updated UI primitives (`Button`, `Badge`, `States`), desktop `Navbar`, `Footer`, PWA `manifest.ts`, and floating mobile `MobilePillNav` with elevated central orange Search button.
2. **Phase 2 — Splash, Onboarding, Auth & Home Discovery**
   - `/splash`, `/onboarding`, `/login`, `/register`, `/forgot-password` rebuilt in Orange & Warm Cream while retaining Email/Password, Google Sign-In, and Guest browsing.
   - All-India `LocationSelector` + `/` Student Home with Soft Sage Owner Promo CTA (`/owner/login`), dynamic city cards, and category/budget shortcuts.
3. **Phase 3 — Search, Filters, Map View & Nearby Colleges**
   - `/search` with multi-facet filtering (City, Locality, State, Landmark, College, PG/Hostel/Co-living, Boys/Girls/Co-living, Sharing types, Min/Max budget, AC/Non-AC, Food, Facilities, Verified), Search History, Popular Searches, List/Map/Split toggles.
   - `PropertyMap` using Leaflet + OpenStreetMap with `#F58220` price-pill markers and floating Selected Property Preview card.
   - `/colleges` discovery page in Orange & Warm Cream.
4. **Phase 4 — Property Details, Comparison, Saved & Recently Viewed**
   - `/property/[id]` with `1 / N` gallery + thumbnails, `About | Rooms | Location | Reviews` tabs, True Monthly Cost calculator, direct Call & WhatsApp buttons, Enquiry & Stay Request forms, and mobile bottom action bar positioned above `MobilePillNav`.
   - `/compare` side-by-side table, `/saved` with `Saved | Viewed` tabs, and `/recently-viewed`.
5. **Phase 5 — Enquiries, Bookings & Notifications**
   - `/enquiries` with status filters (`All`, `Pending`, `Contacted`, `Responded`, `Visit Scheduled`, `Closed`, `Cancelled`), budget & move-in metadata, Phone/WhatsApp quick actions, and student `Cancel Enquiry`.
   - `/bookings` for stay requests (explicitly requiring owner confirmation, no fake instant confirmation or online payments).
   - `/notifications` centre with unread badge and mark-all-read.
6. **Phase 6 — Profile, Security, Legal Pages & Documentation**
   - `/profile` & `/profile/setup` keeping strictly 6 simplified fields (`Full Name`, `Email`, `Mobile Number` required; `College / Institution`, `Course / Exam Prep`, `Current Year` optional).
   - `/settings` with language switcher (`en`, `hi`, `kn`), alert toggles, Firebase `updatePassword`, and `deleteUser` confirmation.
   - `/about`, `/terms`, `/privacy`, `/support`, `.env.local.example`, and this documentation.

---

## 2. Tech Stack

- **Framework:** Next.js 16.5.1 (App Router, Turbopack, TypeScript)
- **Styling:** Tailwind CSS v4 + Manrope & Inter (`next/font/google`)
- **Icons & Maps:** `lucide-react`, `leaflet` (OpenStreetMap tiles via dynamic client import)
- **Backend & Auth:** Firebase Authentication + Cloud Firestore (`src/lib/firebase.ts`)
- **Bot Protection:** Cloudflare Turnstile (`src/components/TurnstileWidget.tsx`)

---

## 3. Core Entities & Persistence

Handled in `src/types/studentstay.ts` and `src/context/AppContext.tsx` / `AuthContext.tsx`:

- **`users` (Firestore):** Student/Owner profile records (`uid`, `name`, `email`, `phone`, optional `college`, `course`, `currentYear`, `role`, plus persisted `favourites` and `recentlyViewed` arrays).
- **`properties`:** PG/Hostel listings with `roomTypes`, `facilities`, `photos`, real coordinates (`lat`, `lng`), `verificationStatus`, `listingStatus`, `isDemo`, and `reviews`.
- **`enquiries`:** Direct student-to-owner enquiries (`sharingPreference`, `budget`, `moveInDate`, `visitDate`, `status`, `ownerReply`).
- **`bookings`:** Stay requests (`Requested`, `Owner Review`, `Confirmed`, `Cancelled`, `Rejected`) synced with Firestore `bookings` when configured.
- **`notifications` & `reports`:** Student alerts and suspicious-listing moderation reports.

---

## 4. Local Setup & Environment Variables

1. Install dependencies inside `studentstay/`:
   ```bash
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and fill in your Firebase Web App config (`NEXT_PUBLIC_FIREBASE_*`) and optional `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.
3. Run development server:
   ```bash
   npm run dev
   ```
4. Verify lint and production build:
   ```bash
   npm run lint
   npm run build
   ```

---

## 5. Known Notes & Considerations

- **Demo Sample Listings:** Pre-seeded properties marked `isDemo: true` display a `Demo Sample` badge and are never presented as genuinely verified listings.
- **No Online Payments:** Stay requests always state that owner approval is required before confirmation; no payment gateway is active.
- **Google Auth Role Assignment:** Google Sign-In never automatically grants owner/admin privileges or verified college status.
- **Firestore Security Rules:** `firestore.rules` is present in the project; ensure rules are deployed via Firebase CLI before moving to production.
- **Existing Owner Portal:** `/owner/*` routes remain intentionally separated from student navigation (`MobilePillNav` and desktop `Navbar`).
