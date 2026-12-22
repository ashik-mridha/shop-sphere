# ShopSphere storefront

ShopSphere is a responsive e-commerce storefront for discovering quality products, managing a cart and wishlist, placing multi-item orders, and tracking fulfillment. It addresses the need for a single marketplace experience with customer, seller, and administrator workflows.

This repository is the frontend application. The Express/MongoDB backend is maintained separately in [`../shopSphere-server`](../shopSphere-server/README.md).

## Features

- Product discovery with server-side search, filters, sorting, and pagination.
- Customer accounts, cart, wishlist, addresses, order history, and verified product reviews.
- Seller catalog, inventory, order fulfillment, sales overview, and product performance.
- Admin user, product, order, payment, coupon, category, FAQ, review, contact-message, and newsletter management.
- Stripe-hosted checkout; card details are not handled by the frontend.
- Responsive layouts, accessible form controls, empty/loading/error states, and light/dark themes.

## Technology and architecture

- Next.js App Router, React 19, JavaScript, Tailwind CSS 4, Better Auth client.
- Express 5, MongoDB, Zod, Better Auth, and Stripe live in the separate backend.
- The browser uses the Next.js `/api/*` proxy by default. The proxy target is configured through `API_PROXY_TARGET`; no backend host is hardcoded in the frontend source.
- Authenticated API calls send a short-lived server-issued JWT in the `Authorization` header. The Better Auth session cookie is used to refresh the JWT.

## Prerequisites

- Node.js 20.9 or newer.
- The ShopSphere backend and a MongoDB database; setup is documented in [`../shopSphere-server/README.md`](../shopSphere-server/README.md).

## Run locally

```bash
# Configure and start the API first (see ../shopSphere-server/README.md).
npm install
Copy-Item .env.example .env  # PowerShell; set API_PROXY_TARGET if the API is not local
npm run dev                  # http://localhost:3000
```

In development, Next.js proxies `/api/*` to `http://127.0.0.1:5000` by default. Set `API_PROXY_TARGET` to the backend origin (without a trailing slash) to override it. For production, set the same variable in the frontend host to the deployed backend origin. A production build intentionally fails if neither `API_PROXY_TARGET` nor `NEXT_PUBLIC_API_URL` is configured.

`NEXT_PUBLIC_API_URL` is optional for direct browser-to-API deployments. Leave it empty to use the same-origin proxy, which is recommended for authentication cookies.

## Authentication and roles

Roles are `user` (customer), `seller`, and `admin`. Registration cannot assign privileged roles; an administrator grants seller access, while admin bootstrap is restricted to the backend's trusted CLI operation.

The frontend keeps the 15-minute access JWT in module memory and sends it as a bearer token. It does **not** persist JWTs in `localStorage` or `sessionStorage`, reducing the impact of persistent token theft through XSS. Better Auth's HttpOnly session cookie refreshes access tokens; the backend verifies the JWT, checks its live session and loads the current role/block status from MongoDB on every protected request. Production cookies are Secure.

To test payments, follow the Stripe section of the server README (`stripe listen --forward-to localhost:5000/api/payments/webhook`, card `4242 4242 4242 4242`).

## Deployment and verified URLs

- **Frontend:** no deployed frontend URL was available to verify during this assessment. Set the actual URL here after deployment.
- **Backend:** [`https://shop-sphere-server-three.vercel.app`](https://shop-sphere-server-three.vercel.app), verified with HTTP 200 from `/api/health` and a connected MongoDB database during this assessment.
- For Vercel, configure `API_PROXY_TARGET=https://shop-sphere-server-three.vercel.app` in the frontend project's build environment. On the backend set `CLIENT_URL` and `BETTER_AUTH_URL` to the exact deployed frontend origin. Do not set a live URL until it has been independently verified.
- The frontend has not been deployed as part of this work.

## Scripts

| Script | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | optimized Next.js production build |
| `npm start` | serve the production build |
| `npm run lint` | ESLint |

The production build was verified with the configured backend proxy target. Run `npm run lint` before submitting changes.

## Structure

```
app/                  Next.js App Router layouts and route entries
src/
  components/ui/       design-system primitives (Button, Input, Card, Badge, Modal, Table, Dropdown,
                       Skeleton, EmptyState, Pagination, StarRating, ...)
  components/layout/   Navbar, Footer, MobileBottomNav, Logo, ThemeToggle
  components/shop/     ProductCard, ProductGrid
  context/             Theme (light/dark), Wishlist
  hooks/               useFetch, useAuth, useCart, usePageMeta, useDebounce
  layouts/             MainLayout (storefront), DashboardLayout (user + seller + admin)
  lib/                 API client, bearer-token refresh, formatting, cart store, Better Auth client
  screens/             reused feature screens: home, shop, cart, checkout, auth, user, seller, admin, static
  routes/              ProtectedRoute (login + role guard)
```

## Design system

- **Colours** (CSS variables in `src/index.css`, light + dark): one primary (emerald), one accent (amber), danger (red) and neutrals. Use semantic classes such as `bg-surface`, `text-muted`, `border-line`, `bg-primary text-primary-fg`; never hard-code hex values.
- **Radius**: controls `rounded-lg`, cards `rounded-xl`, modals/hero `rounded-2xl`, pills `rounded-full`.
- **Type**: Plus Jakarta Sans; `text-sm` for UI, `text-base` body, `text-2xl`–`text-4xl` for titles.
- Dark mode is a `.dark` class on `<html>` (toggle in the header, remembered in `localStorage`, follows the OS by default).

## Notes

- The cart lives in `localStorage` for guests; **every price is recomputed on the server** at cart and checkout time.
- Wishlist, addresses, reviews and orders live in MongoDB behind login.
- API access roles are customer (`user`), seller and admin. Seller catalog operations are scoped to their own records.
- Seller management is available at `/seller/dashboard` (also `/dashboard/seller`) and `/seller/products`; inventory search, filters, sorting and pagination are queried from the API.
- Payments use Stripe Checkout (hosted page). Card data never touches this app or the API.

## Assessment and manual configuration

The API integration, role boundaries, and server-side dashboard statistics are covered by the backend integration tests. Google OAuth and an actual Stripe sandbox checkout require provider credentials and were not externally exercised. The production frontend URL and authenticated visual checks of all dashboards still need to be supplied/verified by the deployer; see [`ASSESSMENT_CHECKLIST.md`](./ASSESSMENT_CHECKLIST.md).

## Product photos

All product and category data comes from the API; the frontend contains no product data. Photos are external `https` URLs stored in MongoDB (`image`, `images`, `imageAlts`, `imageCredits`) and rendered with `loading="lazy"`, `decoding="async"` and `referrerPolicy="no-referrer"` (Flickr hotlinking). Unsplash and Flickr URLs are resized by the UI (`?w=` / `_z`, see `src/lib/images.js`); a photo that fails to load is replaced by a neutral tile showing the product name.

### Image credits
Unsplash photos are free for commercial use and need no attribution. The photos below need attribution; it is shown under the product gallery.

| Product | Photographer | License | Source |
|---|---|---|---|
| Mechanical Keyboard K8 | phithanhviet | CC BY 2.0 | https://www.flickr.com/photos/99146016@N07/52309562776 |
| Brew Master Pour-Over Kettle | markolaz | CC BY 2.0 | https://www.flickr.com/photos/195403219@N08/52139170224 |
| Brew Master Pour-Over Kettle | markolaz | CC BY 2.0 | https://www.flickr.com/photos/195403219@N08/52139569650 |
| Brew Master Pour-Over Kettle | markolaz | CC BY 2.0 | https://www.flickr.com/photos/195403219@N08/52135222918 |
| Bamboo Cutting Board | ela haney | CC0 | https://stocksnap.io/photo/wooden-chopping-IJQN8ZVH8M |
| Bamboo Cutting Board | nenadstojkovicart | CC BY 2.0 | https://www.flickr.com/photos/202846129@N03/54536057307 |
| Compact Air Fryer 4 L | Haydn Blackey | CC BY-SA 2.0 | https://www.flickr.com/photos/54549113@N00/54005130467 |

If a photo URL stops working, replace it from the admin product form (or edit `seed-data/products.json` and re-run `npm run catalog:import`).
