# Architecture

Layers, from the UI down. Components never call `fetch` directly.

| Layer | Folder | Job |
|---|---|---|
| Pages | `src/app` | Routes only; they render a feature component |
| Features | `src/features/*` | UI for one area (cart, checkout, admin, assistant...) |
| Hooks | `src/hooks` | TanStack Query hooks and small helpers |
| Services | `src/services` | All network calls (DummyJSON) |
| Store | `src/store` | Zustand stores, saved in localStorage |
| Lib | `src/lib` | Pure logic: pricing, coupons, validation, recommendations, assistant |
| Types | `src/types` | Shared TypeScript types |

**State:** server data uses TanStack Query; client data (session, cart, checkout progress, orders, wishlist, reviews, admin changes) uses Zustand with `persist`.

**Recommendation engine:** `lib/recommendations.ts` scores products with weighted, 0-1 components (category, price, tags, rating, viewed, wishlist, cart). `services/recommendation-service.ts` exposes a `RecommendationProvider` interface so a real model could replace the mock one without touching the UI.

**Assistant:** `lib/assistant.ts` turns a message into an intent (topic, budget, rating, colour) with regular expressions, keeps the last intent so follow-ups like "cheaper" work, then filters the catalogue.

**Why pure `lib` files:** they have no React, so they are easy to unit test.
