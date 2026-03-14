# Ecoyaan Checkout Flow

A full-stack, multi-step checkout flow built as a take-home engineering assignment for Ecoyaan. The application walks a user from cart review through shipping address entry to a real payment gateway, backed by a cloud-hosted PostgreSQL database. The implementation goes beyond the stated requirements to demonstrate production-level thinking around security, state management, and data integrity.

---

## Live Architecture Overview

```
Browser (React/Next.js)
    |
    |-- GET /               --> Next.js Server Component
    |                           --> Prisma ORM --> Aiven PostgreSQL (Product table)
    |                           Returns: product names, prices, images (SSR)
    |
    |-- POST /api/orders    --> Next.js API Route
    |                           --> Zod validation (server-side)
    |                           --> Prisma: fetch real prices from DB
    |                           --> Razorpay: create payment order
    |                           --> Prisma: save Order + OrderItems to DB
    |                           Returns: Razorpay order_id, amount, key
    |
    |-- POST /api/webhooks/razorpay  --> Next.js API Route
                                        --> HMAC-SHA256 signature verification
                                        --> Prisma: update Order status to PAID
```

---

## Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Framework | Next.js 16 (App Router) | Server Components, API Routes, SSR |
| Language | TypeScript | Type safety across the full stack |
| Styling | Tailwind CSS | Utility-first, rapid and consistent UI |
| State Management | Zustand (with `persist` middleware) | Lightweight, session-persistent local state |
| Form Handling | React Hook Form + Zod | Uncontrolled inputs for performance, schema-driven validation |
| ORM | Prisma v6 | Type-safe database access, schema migrations |
| Database | Aiven PostgreSQL | Managed cloud database with SSL enforcement |
| Payment Gateway | Razorpay (Test Mode) | Supports Order API + Webhooks for secure payment verification |
| Icons | Lucide React | Consistent, accessible icon set |
| Animations | canvas-confetti | Lightweight confetti on order success |

---

## Project Structure

```
ecoyaan-checkout/
├── app/
│   ├── page.tsx                    # Server Component — fetches cart from Aiven via Prisma (SSR)
│   ├── CartClient.tsx              # Client Component — hydrates Zustand, renders cart UI
│   ├── checkout/page.tsx           # Shipping address form with React Hook Form + Zod
│   ├── payment/page.tsx            # Razorpay payment modal integration
│   ├── success/page.tsx            # Order confirmation page with route guard
│   └── api/
│       ├── cart/route.ts           # GET: fetches products from Aiven (used as a standalone API endpoint; the home page uses Prisma directly)
│       ├── orders/route.ts         # POST: creates Razorpay order + persists to DB
│       └── webhooks/razorpay/route.ts  # POST: verifies signature, marks order PAID
├── components/ui/                  # Reusable design system: Button, Input, Card, Stepper, etc.
├── store/useCheckoutStore.ts       # Zustand store with localStorage persistence
├── lib/
│   ├── prisma.ts                   # Prisma client singleton (prevents connection leaks in dev)
│   ├── schemas.ts                  # Zod validation schemas for the shipping address form (frontend)
│   ├── utils.ts                    # Tailwind class merging utility
│   └── currency.ts                 # INR currency formatter
├── prisma/
│   ├── schema.prisma               # Database schema: Product, Order, OrderItem
│   └── seed.ts                     # Seeds mock product catalog into Aiven
└── data/
    └── cart.json                   # Leftover from initial scaffolding; superseded by the Aiven DB
```

---

## Database Schema

Three tables in Aiven PostgreSQL, managed via Prisma:

**Product** — the catalog and source of truth for all pricing.
- `id`, `name`, `price`, `image`

**Order** — one record per checkout attempt, keyed by Razorpay's order ID.
- `id` (Razorpay order_id), `receipt`, `amount`, `status` ("CREATED", "PAID", or "FAILED")
- `customerName`, `customerEmail`, `customerPhone`
- `address` (concatenated string), `city`, `state`, `pinCode`, `shippingFee`, `discount`
- `createdAt`, `updatedAt` (auto-managed timestamps)

**OrderItem** — line items linking an order to the products purchased.
- `orderId`, `productId`, `quantity`, `price` (snapshot at time of purchase)

The price snapshot in `OrderItem` is intentional: it preserves the actual price paid even if the product price is updated later.

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- A Razorpay account (Test Mode)
- An Aiven PostgreSQL instance

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file at the project root:

```
DATABASE_URL=postgres://user:password@host:port/defaultdb?sslmode=require
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

### 3. Push the database schema

```bash
npx prisma db push
```

### 4. Seed the product catalog

```bash
npx prisma db seed
```

### 5. Run the development server

```bash
npm run dev
```

The server uses `nodemon` to watch `next.config.ts`, `.env`, and `package.json` for changes and automatically restarts when those files are modified. Next.js handles all React component hot reloading natively.

---

## Checkout Flow

1. **Cart (`/`)** — The Next.js Server Component fetches the product catalog from Aiven via Prisma at request time. Prices displayed to the user originate from the database, not from any client-side configuration. The Zustand store is hydrated on the client with this server-fetched data.

2. **Shipping (`/checkout`)** — A React Hook Form with a Zod validation schema collects the shipping address. Validation rules include: 10-digit phone number, 6-digit PIN code, and valid email format. The form prevents navigation until all fields pass. Entered data is saved to the Zustand store.

3. **Payment (`/payment`)** — On page load, the Razorpay checkout script is dynamically injected. When the user clicks Pay, the frontend sends only product IDs and quantities to `POST /api/orders`. The backend independently fetches prices from Aiven, calculates the total, creates a Razorpay order, saves the order to the database with status `CREATED`, and returns the order credentials to the frontend. The Razorpay modal opens with the server-calculated amount — the frontend has no ability to influence the final charge.

4. **Webhook (`/api/webhooks/razorpay`)** — After payment is captured, Razorpay sends a POST request to this endpoint. The handler verifies the request by computing an HMAC-SHA256 digest of the raw request body using the webhook secret and comparing it to the signature in the request header. If they match, the order status in Aiven is updated to `PAID`. Requests with invalid or missing signatures are rejected.

5. **Success (`/success`)** — Renders only if `orderCompleted` is `true` in the Zustand store. Direct navigation to this URL without completing a payment redirects to the cart. The customer's email (captured before the cart is cleared) is displayed in the confirmation message.

---

## Security Design Decisions

**Server-side price calculation** — The frontend never sends or influences the final price. The `POST /api/orders` endpoint reads prices exclusively from Aiven PostgreSQL. A user editing `localStorage` or intercepting and modifying network requests cannot alter what Razorpay charges them.

**Server-side input validation** — The orders API validates the full request body using Zod before any database operation. This means requests with negative quantities, invalid product IDs, malformed emails, or missing fields are rejected at the API boundary with a structured 400 error — independent of whether the frontend validation passed.

**Webhook signature verification** — An attacker cannot fake a payment by calling the webhook endpoint directly. Every incoming webhook request is verified using HMAC-SHA256 against the shared `RAZORPAY_WEBHOOK_SECRET`. Only Razorpay's servers, which possess this secret, can produce a valid signature.

**Environment variable isolation** — All secrets (`DATABASE_URL`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) are server-only environment variables. Next.js does not expose these to the browser. Only `RAZORPAY_KEY_ID` is sent to the client, which is the public-facing key Razorpay designates for frontend use.

**Prisma client singleton** — The Prisma client is instantiated once and reused across requests via a module-level singleton attached to `globalThis`. This prevents connection pool exhaustion during development, where Next.js hot reloads can otherwise create hundreds of idle database connections.

**Cart initialization guard (`hasInitialized`)** — The Zustand store tracks whether the initial cart data has been loaded from the server. On subsequent page loads, the store merges updated product metadata (name, image) while preserving the user's modified quantities. Critically, if the cart has been emptied (after payment), the guard prevents the SSR data from automatically refilling it — the store only accepts fresh data when `hasInitialized` is explicitly reset.

---

## State Persistence and Refresh Behavior

The Zustand store uses the `persist` middleware to write state to `localStorage`. This means:

- Refreshing the cart page preserves item quantities.
- Refreshing the shipping page preserves the entered address.
- Refreshing the payment page guards the user back to the appropriate step if their state is incomplete.
- Direct navigation to `/success` without a completed payment redirects to the cart.

This persistence uses `localStorage`, which survives closing and reopening the browser. It is cleared explicitly when the user resets the cart or completes an order.

---

## Test Payment Details (Razorpay Test Mode)

| Field | Value |
|---|---|
| Card Number | 4111 1111 1111 1111 |
| Expiry | Any future date |
| CVV | Any 3 digits |
| OTP (if prompted) | 1234 |

---

## Webhook Configuration (for deployment)

In the Razorpay dashboard under Settings > Webhooks, add the following:

- URL: `https://your-domain.com/api/webhooks/razorpay`
- Secret: the value of `RAZORPAY_WEBHOOK_SECRET` from your `.env`
- Active event: `payment.captured`

---

## Potential Improvements for Production

- **Authentication**: Integrate NextAuth.js or Clerk to associate orders with user accounts.
- **Rate limiting**: Apply per-IP rate limits to the `/api/orders` endpoint to prevent spam order creation.
- **Admin dashboard**: A Prisma Studio or custom UI to view and manage orders and products.
- **Dynamic shipping rules**: Move the shipping fee from a hardcoded constant to a database-backed `ShippingRule` table for admin configurability.
- **Order history**: A `/orders` page for authenticated users to view past purchases pulled from the `Order` and `OrderItem` tables.
