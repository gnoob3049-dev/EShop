# ShopEasy — Worklog

---
Task ID: 1
Agent: main
Task: Install deps + write Prisma schema (User, Product, Order) + push DB

Work Log:
- Installed `bcryptjs@3.0.3` and `jsonwebtoken@9.0.3` (+ their @types as devDeps)
- Rewrote `prisma/schema.prisma` with three models adapted for SQLite (no enums, items stored as JSON string):
  - User { id, email(unique), name, password, role(default 'user'), createdAt, updatedAt, orders[] }
  - Product { id, name, description, price(Float), category, stock(Int), imageUrl, createdAt, updatedAt }
  - Order { id, userId, items(String JSON), total(Float), address, phone, customerName, status(default 'Processing'), createdAt, updatedAt, user relation }
- Ran `bun run db:push` (DB in sync) and `bun run db:generate` (Prisma Client generated)

Stage Summary:
- DB schema ready. Backend API can now be built against `db` client from `@/lib/db`.
- API response shapes (to be consumed by frontend):
  - User public: `{ id, email, name, role, createdAt }`
  - Product: `{ id, name, description, price, category, stock, imageUrl, createdAt }`
  - Order: `{ id, userId, items: [{productId,name,price,quantity}], total, address, phone, customerName, status, createdAt }`
  - Auth response: `{ token, user: <user public> }`
- JWT secret: use `process.env.JWT_SECRET || 'shopeasy-dev-secret'`

---
Task ID: 2
Agent: backend
Task: Build all backend API route handlers + auth library for ShopEasy (Next.js 16 App Router + Prisma + SQLite)

Work Log:
- Created `src/lib/auth.ts` with bcrypt + JWT helpers: hashPassword (10 rounds), comparePassword, signToken (7d, secret = process.env.JWT_SECRET || 'shopeasy-dev-secret'), verifyToken, getUserFromRequest (reads `Authorization: Bearer <token>`), requireAdmin (returns {user} | {user:null, error: 401|403 Response}).
- Created `src/app/api/auth/register/route.ts` — POST: validates {name,email,password}, 409 on dup email, hashes pw, creates user (role 'user'), returns 200 {token, user:{id,email,name,role,createdAt}}.
- Created `src/app/api/auth/login/route.ts` — POST: finds by email, compares pw, 401 'Invalid credentials' on any failure, returns 200 {token, user}.
- Created `src/app/api/products/route.ts` — GET (public, all products sorted by createdAt desc) + POST (admin only via requireAdmin, validates fields, 201 with created product).
- Created `src/app/api/products/[id]/route.ts` — GET (public, 404 if missing) + PUT (admin, merges provided fields, 404 if missing) + DELETE (admin, returns {success:true}, 404 if missing). Next.js 16 dynamic params awaited as Promise.
- Created `src/app/api/orders/route.ts` — POST (auth required, 401 if not authed): validates {items[],address,phone,customerName}, computes total = Σ price×qty, stores items as JSON.stringify, returns 201 with items parsed back to array.
- Created `src/app/api/orders/my/route.ts` — GET (auth required): returns current user's orders sorted by createdAt desc, items parsed from JSON string back to array.
- Created `src/app/api/seed/route.ts` — POST (public, idempotent): creates admin user (admin@shopeasy.com / admin123, name 'Station Master', role 'admin') if missing; creates 10 demo products across Electronics/Clothing/Food/Home if product table empty; returns 200 {message, admin:{email,password}, counts:{products,users}}.
- All route files use `export const dynamic = 'force-dynamic'` and `NextResponse.json()`; all bodies wrapped in try/catch returning 500 {error} on failure; no password hash ever exposed in any response.
- Ran `bun run lint` → passes with zero errors/warnings.
- Verified end-to-end via curl against running dev server (port 3000): auth flows, admin-only product CRUD (401 unauthed, 403 non-admin, 201/200 admin), 404 on missing product, order creation with correct total computation (149.99×2=299.98), my-orders listing, idempotent seed reruns. Cleaned up test artifacts so DB now contains exactly 10 seeded products + admin user.

Stage Summary:
- Backend API is fully functional and ready for frontend consumption.
- All endpoints under `/api/...` (relative paths; Caddy routes to port 3000).
- Auth via `Authorization: Bearer <token>` header on protected routes.
- Seed admin credentials: email `admin@shopeasy.com`, password `admin123` (role 'admin').
- Frontend should call `POST /api/seed` once on first load to populate demo products + admin user.
- Detailed agent notes written to `/agent-ctx/2-backend.md`.

---
Task ID: 3-9
Agent: main (frontend)
Task: Build Solari split-flap theme, core components, contexts, all views, admin dashboard, wire app shell, verify with Agent Browser

Work Log:
- Rewrote `src/app/globals.css` with the full Solari split-flap theme: #1a1a1a charcoal bg with 1px groove lines every 4px (repeating-linear-gradient), warm amber #e8a840 text, muted #8a6a28 secondary, recessed panels (inset box-shadow + vent lines + #333 border), physical groove dividers (light-top/dark-bottom), flap cells with center split line (::after), flap buttons that lighten on hover, ambient amber radial glow, custom amber scrollbar, blinking cursor animation.
- Updated `src/app/layout.tsx`: Share Tech Mono Google font, `className="dark"`, Solari metadata, dark body defaults.
- Built `src/components/solari/` core library:
  - `FlapText` — char-by-char rotateX flip with stagger (hero headings, titles)
  - `StatNumber` — digit-housing boxes that count up with per-digit flip animation (via eased rAF + AnimatePresence)
  - `LoadingFlaps` — flaps cycling random chars before settling on final text (the "loading demo")
  - `GrooveDivider` — physical groove line (with optional centered label)
  - `SolariPanel` — recessed display housing (deep + glow variants)
  - `FlapButton` — flap-row button (default / primary amber / danger / ghost)
- Built contexts: `AuthContext` (JWT hydrate from localStorage, login/register/logout), `CartContext` (localStorage-persisted cart, add/remove/updateQty/totals), `RouterContext` (hash-based view switching across 10 views), `ProductsContext` (shared product cache + refresh + seed).
- Built `Navbar` (flap logo, live clock, nav, cart badge, user/admin actions) and sticky `Footer` (mt-auto, groove dividers, terminal links).
- Built all 10 views: HomeView (flip hero + stat housings + loading-flap subtitle + featured grid + category tiles), ProductsView (search + category filter + price asc/desc sort + newest), ProductDetailView (image + qty selector + add to baggage + stock badges), CartView (qty controls + remove + fare summary), CheckoutView (name/address/phone form + order summary + place order), OrderConfirmationView (success + manifest), OrdersView (history), AdminView (stats + product registry table + add/edit form with file→base64 image upload + delete confirm modal), LoginView, RegisterView.
- Wired `StoreApp` shell (providers + Navbar + CurrentView switch + Footer + auto-seeder) and `page.tsx`.
- Fixed all lint errors: rules-of-hooks bug in StatNumber (conditional hook → always call + ignore result when not animating), setState-in-effect (legitimate hydration/sync patterns — disabled per-line), removed unused eslint-disable directives. `bun run lint` passes clean (0 errors, 0 warnings).

Verification (Agent Browser, after fixing stale `.next` CSS cache by deleting the full `.next` dir):
- Computed styles confirm Solari theme: body bg #1a1a1a, color #e8a840, font "Share Tech Mono", groove gradient present. `.solari-panel` has #161616 bg, #333 border, inset shadow, vent-line gradient. `.solari-flap` has #333 border + ::after split line. Flap buttons have amber text + gradient bg.
- Home: flip-animated hero "ALL ABOARD / THE SHOPEASY EXPRESS", stat housings, loading-flap subtitle, 8 featured products, 5 category tiles.
- Products: search ("watch" → 2 results), category filter, price asc/desc sort all verified.
- Product detail: qty controls (decrease disabled at 1), Add to Baggage, stock badges.
- Cart: add to cart updates badge (0→1), qty controls, remove, fare summary.
- Checkout: form (name pre-filled, address, phone) + Place Order → navigates to confirmation.
- Order Confirmation: "DEPARTURE CONFIRMED" + order manifest with items, passenger, status.
- Cart cleared after order (badge back to 0); order appears in My Orders.
- Admin: login as admin@shopeasy.com/admin123 → redirected to Admin Dashboard (role-based). Product registry table (10 items) with Edit/Delete. Created "Test Split-Flap Radio" (registry 10→11), then deleted it via confirm modal (11→10). Add Product form has all fields + file upload + URL paste.
- Sticky footer: short login page footer bottom (900) == viewport (900) ✓; long home page footer pushed down naturally ✓.
- Mobile (390px) and desktop (1440px) layouts render correctly.
- No console/runtime errors throughout.
- Dev server runs persistently via detached subshell `(bun run dev &)` (PID 6094).

Stage Summary:
- ShopEasy is a complete, production-style e-commerce app with a fully-realized mechanical split-flap departure board aesthetic.
- Stack adapted to environment: Next.js 16 API routes (instead of Express) + Prisma/SQLite (instead of MongoDB), preserving ALL requested features and the exact MERN-style API contract (register/login/products CRUD/orders).
- Admin demo credentials: admin@shopeasy.com / admin123.
- All pages, auth, role-based admin, cart persistence, order flow, product CRUD, search/filter/sort, and the full Solari visual language (flip animations, digit housings, loading flaps, groove dividers, recessed panels, ambient glow) are implemented and browser-verified.
