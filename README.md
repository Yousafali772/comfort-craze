# Comfort Craze

Luxury handcrafted sofas store for Pakistan. Next.js (App Router) + Supabase, deployed on Netlify.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL and anon key
npm run dev
```

The build fails without `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, so set them locally in `.env.local` and on Netlify in Site settings > Environment variables.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Structure

- `app/` — pages: shop, product, cart, checkout, payment, customize, auth, dashboard, admin, blog, reviews, wishlist, track order, policies
- `components/` — header, footer, info page layout, UI components
- `hooks/` — auth and cart providers
- `lib/supabase.ts` — Supabase client and database types
- `supabase/migrations/` — database schema and row-level security policies
- `supabase/functions/payments/` — payment gateway function (JazzCash, EasyPaisa, Stripe, bank transfer, COD)
- `public/assets/` — logo and sofa product images

## Notes

- Products, categories, blogs, and reviews come from Supabase; empty tables mean empty sections on the site.
- Reviews shown on the site are approved customer reviews from the database only.
