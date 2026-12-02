# Loom & Clay

**Handmade Nepalese crafts exported worldwide.**

A full-stack artisan e-commerce storefront built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS**, featuring multi-currency pricing, weight-based international shipping quotes, **Stripe Checkout** integration, and a protected **Admin Dashboard**.

**Live site:** [loom-and-clay.vercel.app](https://loom-and-clay.vercel.app)

---

## Features

- **Curated Artisan Storefront:** Browse Nepalese textiles, hand-thrown pottery, and carved woodcraft with artisan origin details, craft hours, materials, care instructions, and variant selection.
- **Multi-Currency Switcher:** Instant price conversion across `AUD`, `USD`, `EUR`, `GBP`, `CAD`, `JPY`, and `NPR`.
- **Weight-Based International Shipping Calculator:** Automatic standard and express air-freight quotes by destination country (Australia, New Zealand, US, UK, EU, Canada, Japan, Singapore, UAE, India + 120+ global destinations), including fragile double-box crating surcharges and free standard shipping thresholds.
- **Stripe Checkout & Webhooks:** Server-side Stripe Checkout Session creation with dynamic line items, shipping charges, HS tariff metadata, and `/api/webhook/stripe` payment verification + automatic stock decrement.
- **Customer Order Tracking:** Lookup and status tracking at `/orders` and `/orders/[orderNumber]` with export customs declaration references.
- **Protected Admin Dashboard (`/admin`):**
  - **Orders (`/admin/orders`):** Search orders, inspect customer/customs details, update fulfillment stages, and attach tracking numbers.
  - **Products (`/admin/products`):** Create, edit, and delete catalog items, prices, stock counts, and artisan metadata.
  - **Shipping (`/admin/shipping`):** Adjust the global free-shipping threshold and per-country carrier rates and customs notes.

---

## Tech Stack

| Area | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| Styling & Icons | Tailwind CSS 4, [Lucide](https://lucide.dev) |
| Payments | [Stripe](https://stripe.com) (`stripe` v23 Checkout Sessions & Webhooks) |
| Hosting | [Vercel](https://vercel.com) |

---

## Getting Started

### Prerequisites

- Node.js 20+
- A [Stripe](https://stripe.com) account (test or live API keys)

### Run Locally

```bash
git clone https://github.com/ramkundan1/loom-and-clay.git
cd loom-and-clay
npm install
cp .env.local.example .env.local   # fill in your Stripe keys and ADMIN_PASSCODE
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or set `NEXT_PUBLIC_APP_URL` to match your local port).

### Local Stripe Webhooks

To receive `checkout.session.completed` events locally:

```bash
stripe login
stripe listen --forward-to localhost:3005/api/webhook/stripe
```

Copy the printed `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` inside `.env.local`.

---

## Environment Variables

Copy `.env.local.example` to `.env.local` for local development, or configure these in **Vercel → Project Settings → Environment Variables**. **Never commit `.env.local`.**

| Variable | Required | Purpose |
|---|---|---|
| `STRIPE_SECRET_KEY` | Yes | Stripe secret API key (`sk_test_...` or `sk_live_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key (`pk_test_...` or `pk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | For webhooks | Stripe webhook signing secret (`whsec_...`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public base URL used for Stripe redirect URLs |
| `ADMIN_PASSCODE` | Yes | Passphrase protecting `/admin` and `/api/admin/*` routes |

---

## Project Structure

```text
src/
  app/
    admin/             Protected admin panel (orders, products, shipping) + login
    api/               REST endpoints for products, shipping quotes, orders, Stripe & admin
    checkout/          International shipping form & Stripe Checkout redirect
    orders/            Order lookup & status timeline
    products/[slug]/   Product detail pages
  components/          Header, Footer, CartDrawer, ProductCard, ShippingEstimator, AdminShell
  context/             Persistent cart & currency store (useSyncExternalStore)
  lib/                 Catalog, currency conversion, shipping engine, Stripe client, auth
public/images/         Product & hero photography
```

---

## Security & Production Notes

- All API keys, webhook secrets, and admin passcodes are read exclusively from environment variables.
- Admin routes verify signed `HttpOnly` session cookies (`ADMIN_PASSCODE` must be set in the environment).
- On Vercel, file-backed runtime stores fall back to `/tmp` + in-memory state; connect a persistent database (such as PostgreSQL/Neon) before scaling production traffic.

---

## License

Released under the [MIT License](LICENSE).
