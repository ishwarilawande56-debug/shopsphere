# API usage (DummyJSON, free, no key)

| Purpose | Request |
|---|---|
| Login | `POST https://dummyjson.com/auth/login` |
| Current user (role) | `GET /auth/me` with Bearer token |
| Product list / sort | `GET /products?limit=12&skip=0&sortBy=price&order=asc` |
| Search | `GET /products/search?q=phone` |
| By category | `GET /products/category/{slug}` |
| Categories | `GET /products/categories` |
| One product | `GET /products/{id}` (404 means no longer available) |
| Whole catalogue (recommendations, assistant, admin) | `GET /products?limit=0` |

Errors: failed list calls show an alert with a retry button; a 404 on a cart item shows "no longer available".
All other data (orders, users, reviews) is local, see `src/store`.
