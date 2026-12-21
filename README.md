# ShopSphere AI

A personalized e-commerce web app built for the internship PRD. It is a frontend-only project: product data comes from the free DummyJSON API, and everything else (cart, orders, users, reviews) is saved in the browser. No paid service, backend or real payment is used.

**Live URL:** _add the Vercel link here after deploying_

## Tech stack
Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Zustand (client state), TanStack Query (server state), Vitest (unit tests).

## Features
- Login (DummyJSON test users) and local register, protected routes, admin role
- Product list with debounced search, category filter, sort and pagination; product detail with gallery
- Cart with stock limits, coupons, shipping, tax, save for later, and warnings when price or stock changes
- Checkout: details, address, delivery, review, mock payment, confirmation with order ID
- Orders with a tracking timeline, wishlist, reviews, recently viewed
- Recommendation engine (8 strategies plus recently viewed) behind a provider interface
- Rule-based shopping assistant (no AI model)
- Admin dashboard: stats, low stock, orders, product add/edit/delete (simulated)

## Run locally
```
npm install
npm run dev
```
Open http://localhost:3000. Test login: `emilys` / `emilyspass` (this user is an admin).
Run tests: `npm test`.

## Assumptions (the PRD left these open)
- Shipping is $5.99, free from $50 after discount. Tax is 8%.
- Coupons: WELCOME10 (10% off), SAVE5 ($5 off over $30), FREESHIP, SUMMER2023 (expired, on purpose).
- Delivery: standard (cart shipping), express $12.99, next-day $24.99.
- Payment is a test mode only. No card, UPI or bank details are asked for or stored.
- Prices are in USD (DummyJSON). The assistant converts rupees at 85 per dollar.
- Orders, reviews, wishlist and admin changes live in localStorage, so they are per browser.
- "Popularity" in Trending is mocked from rating and discount.

## Known limitations
- Admin edits do not change the shop catalogue (DummyJSON is read-only).
- No search-history signal in recommendations yet.
- Passwords of locally registered users are hashed in the browser, which is not real security.

See `docs/` for architecture, API and testing notes.
