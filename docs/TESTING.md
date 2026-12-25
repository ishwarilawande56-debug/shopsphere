# Testing report

Tool: Vitest. Run with `npm test`.

| File | What it checks |
|---|---|
| `tests/unit/pricing.test.ts` | Cart totals, free shipping, coupon discount, coupon rules (valid, unknown, expired, minimum) |
| `tests/unit/checkout-rules.test.ts` | Address, PIN code, email and phone validation |
| `tests/unit/recommendations.test.ts` | Similar products, current item and out-of-stock excluded, new-visitor fallback |
| `tests/unit/assistant.test.ts` | Topic and budget parsing, rupee conversion, follow-up "cheaper", unclear input |

**Result of the last run:** 4 test files, 17 tests, all passed (Vitest).

**Manual checks done:** login and register, search and filters, stock limit in cart, price-change warning, checkout validation, payment declined and approved, order tracking, wishlist, reviews, admin pages.

**Not done yet:** React Testing Library component tests (listed in the PRD).
**End-to-end tests (Playwright):** 2 tests, both passed.
- A customer opens a product, adds it to the cart, and the cart shows 1 item.
- Login shows an error for a wrong password.

Run with `npx playwright test`.