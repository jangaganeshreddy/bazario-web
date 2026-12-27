# Bazario Web

The frontend for **Bazario** — a trust-first, AI-powered multi-vendor marketplace. This is the
presentation tier of a 3-tier architecture (Next.js web → NestJS API → Postgres), consuming the
Bazario backend API.

**Live API:** `https://bazario-api.onrender.com/api`

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (CSS-first theming, "Indigo & Slate" design system)
- Hand-built UI primitives (CVA + tailwind-merge), **lucide-react** icons, **sonner** toasts
- Token-based auth (access/refresh) with transparent refresh-on-401
- Server Components for SEO-friendly public pages (home, catalog, product & seller pages);
  Client Components for interactive/auth-gated flows (cart, checkout, dashboards)

## Features

- **Buyers:** browse & filter catalog, AI **semantic search**, product detail with similar items,
  cart, demo checkout, order history, a floating **AI shopping assistant**.
- **Sellers:** onboarding (apply + phone verification), dashboard with trust score, full **product
  CRUD** (create/edit/delete, with AI listing drafting), order fulfilment.
- **Admins:** trust & safety console — review flagged listings, resolve user reports.

## Getting started

```bash
npm install
cp .env.example .env.local   # points at the deployed API by default
npm run dev                  # http://localhost:3000
```

> The backend's default CORS origin is `http://localhost:3000`, so local dev works out of the box.
> To run against a local backend, change `NEXT_PUBLIC_API_BASE` in `.env.local`.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint |

## Environment

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_BASE` | Base URL of the Bazario API (include `/api`). |

## Structure

```
src/
  app/            # routes (App Router): home, products, search, cart, checkout,
                  # orders, login, register, seller/*, admin, sellers/[id]
  components/
    ui/           # design-system primitives (button, card, input, modal, …)
    layout/       # header, footer, container, page-header
    product/      # product card/grid, gallery, filters, buy box, trust badge
    seller/       # seller shell + product form
    auth/         # auth form + route guard
    assistant/    # AI assistant widget
  lib/            # api client, typed endpoints, auth & cart contexts, types, utils
```

## Deployment

Deploy on **Vercel** (free Hobby tier). Set `NEXT_PUBLIC_API_BASE` to the API URL, and update the
backend's `FRONTEND_ORIGIN` to the deployed web URL for CORS.
