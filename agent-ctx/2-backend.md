# Task 2 — Backend API Agent Work Record

**Task ID:** 2
**Agent:** backend
**Scope:** Build all backend API route handlers + auth library for ShopEasy (Next.js 16 App Router + Prisma + SQLite)

## Files Created

1. `src/lib/auth.ts` — JWT + bcrypt helpers
   - `hashPassword(pw)` (bcryptjs, 10 rounds)
   - `comparePassword(pw, hash)`
   - `signToken({id,email,role})` (jsonwebtoken, secret from `process.env.JWT_SECRET || 'shopeasy-dev-secret'`, 7d expiry)
   - `verifyToken(token)` → payload | null
   - `getUserFromRequest(req)` → public user | null (reads `Authorization: Bearer <token>`)
   - `requireAdmin(req)` → `{ user }` | `{ user: null, error: Response(401|403) }`
   - Exports types `PublicUser`, `JwtPayload`

2. `src/app/api/auth/register/route.ts` — POST (validate → 409 on dup email → hash+create → sign+return)
3. `src/app/api/auth/login/route.ts` — POST (find by email → compare → sign+return; 401 on any failure)
4. `src/app/api/products/route.ts` — GET (public, sorted by createdAt desc) + POST (admin only, 201)
5. `src/app/api/products/[id]/route.ts` — GET (public, 404 if missing) + PUT (admin, merge fields) + DELETE (admin, returns `{success:true}`)
6. `src/app/api/orders/route.ts` — POST (auth required; computes total; stores items as JSON string; returns 201 with items parsed back)
7. `src/app/api/orders/my/route.ts` — GET (auth required; returns user's orders sorted desc, items parsed from JSON)
8. `src/app/api/seed/route.ts` — POST (idempotent: creates admin user if missing, creates 10 products if product table empty)

## Implementation Notes

- Every route file has `export const dynamic = 'force-dynamic'` to avoid caching.
- All handlers use `NextResponse.json()` and wrap bodies in try/catch returning 500 on error.
- Next.js 16 dynamic route params are `Promise<{ id: string }>` — awaited with `const { id } = await params`.
- Password hashes are never included in any response (only `{ id, email, name, role, createdAt }` is exposed).
- `requireAdmin` returns either `{ user }` (admin) or `{ user: null, error: Response }` — callers `return error` directly when present.
- Seed product #8 (Classic Leather Watch, photo `photo-1524592094714-...`) is categorized as `Electronics` (closest realistic fit; the provided Unsplash URLs don't include any actual book photo, so the `Books` category is intentionally unrepresented among seed products).
- Categories represented among the 10 seed products: Electronics (5), Clothing (3), Food (1), Home (1).

## Seed Admin Credentials

- Email: `admin@shopeasy.com`
- Password: `admin123`
- Name: Station Master
- Role: admin

## Verification

- `bun run lint` → passes with no errors/warnings (only rule output is the script header).
- End-to-end manual curl tests against the running dev server (port 3000) all passed:
  - POST /api/seed → 200, counts {products: 10, users: 1}, then idempotent rerun still 10/1
  - POST /api/auth/register → 200 with token + user
  - POST /api/auth/login (admin) → 200 with token
  - POST /api/auth/login (wrong password) → 401 (verified earlier flow)
  - GET /api/products → 200 array (10 products, sorted desc)
  - GET /api/products/:id → 200 (single) ; nonexistent id → 404
  - POST /api/products (no auth) → 401 ; (user, not admin) → 403 ; (admin) → 201
  - PUT /api/products/:id (admin) → 200 with merged fields
  - DELETE /api/products/:id (admin) → 200 `{success:true}`
  - POST /api/orders (no auth) → 401 ; (user) → 201, total correctly computed (149.99 × 2 = 299.98), items parsed back to array in response
  - GET /api/orders/my (user) → 200 array of orders, items parsed
- Test artifacts (a fake "Test Product" created during POST testing) were cleaned up via DELETE; DB now contains exactly the 10 seeded products + admin user + 1 test user (`test@example.com`).

## What the Frontend Agent Can Consume

- Base API path: `/api/...` (relative — Caddy handles routing on port 3000)
- Auth: send `Authorization: Bearer <token>` header on protected routes
- Auth responses: `{ token, user: { id, email, name, role, createdAt } }`
- Public user: `{ id, email, name, role, createdAt }`
- Product: `{ id, name, description, price, category, stock, imageUrl, createdAt }`
- Order: `{ id, userId, items: [{productId,name,price,quantity}], total, address, phone, customerName, status, createdAt }`
- Seed: `POST /api/seed` to populate demo data (idempotent, safe to call on first load)
