# Stripe Integration Guide

Compact, product-agnostic reference for recurring Stripe patterns in this SaaS template. Keep all Stripe calls server-side (Supabase Edge Functions) and persist minimal billing state in Postgres.

## 1. Business Model
- Billing unit: agency (tenant). Only the first admin pays; other agents inherit access.
- Plans: 3 products × 2 intervals (monthly/annual). Trials supported.
- Admin-only billing actions (UI + server checks).

## 2. Data Model (Supabase `agencies` columns, you can replace by the table you want to connect stripe to) 
```
stripe_customer_id      text unique
stripe_subscription_id  text unique
subscription_status     enum('trialing','active','past_due','canceled','unpaid')
subscription_plan_id    text -- Stripe price ID
current_period_end      timestamptz
cancel_at_period_end    boolean default false
trial_end               timestamptz
```
Store these on webhook; never fetch Stripe on page load.

## 3. Components
- Client: `@stripe/stripe-js` for redirects only.
- Edge Functions: `create-checkout-session`, `create-portal-session`, `stripe-webhooks`.

## 4. Flows
**Signup + Checkout**
1. User signs up; tenant + admin user created.
2. Call `create-checkout-session` with `priceId`, `successUrl`, `cancelUrl`; include metadata `{ agency_id, user_id }`.
3. Redirect via `stripe.redirectToCheckout({ sessionId })`.
4. Webhook `checkout.session.completed` saves customer/subscription IDs + status.

**Billing Portal**
1. Admin clicks “Manage billing”.
2. `create-portal-session` verifies `is_admin`, uses stored `stripe_customer_id`, returns portal URL.
3. Webhooks sync plan changes/cancellations.

## 5. Webhooks (essential)
- `checkout.session.completed`: set customer/subscription IDs, status, plan, period end, trial end.
- `customer.subscription.updated`: plan changes, trial end, cancel_at_period_end.
- `customer.subscription.deleted`: mark canceled.
- `invoice.payment_succeeded`: set status active, update current_period_end.
- `invoice.payment_failed`: set status past_due.

Processing rules:
- Use `stripe.webhooks.constructEventAsync` + `Stripe.createSubtleCryptoProvider()` (Deno).
- Verify signature with `STRIPE_WEBHOOK_SECRET`.
- Return 200 quickly; make handler idempotent.
- Disable JWT verification for the webhook function (Stripe does not send JWT).

## 6. Edge Function Essentials
- Validate auth where applicable (`create-portal-session` checks admin).
- Never expose secret keys to the client.
- Include tenant IDs in metadata for reliable mapping.
- Log errors; prefer `try/catch` + structured logs.

## 7. Environment & Setup
**Local**
- `.env.local` (React): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`
- `supabase/functions/.env`: `STRIPE_SECRET_KEY=sk_test_...`, `STRIPE_WEBHOOK_SECRET=whsec_...`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
- Stripe CLI: `stripe listen --forward-to http://localhost:54321/functions/v1/stripe-webhooks`.

**Production**
- Set live keys + webhook secret in Supabase Dashboard.
- Deploy with `--no-verify-jwt` (or disable JWT in dashboard) for webhook function.
- Configure Stripe webhook endpoint to deployed URL.

## 8. Testing (happy path + failures)
- Successful signup: expect `checkout.session.completed`, status `trialing/active`.
- Payment failure: use failing test card → `invoice.payment_failed` → status `past_due`.
- Plan change/cancel in portal: expect `customer.subscription.updated` with new plan or `cancel_at_period_end`.
- Immediate cancel: `customer.subscription.deleted` → status `canceled`.

## 9. Security & Resilience
- Never commit secrets; client only sees publishable key.
- Rely on webhook signature verification; JWT off for webhook only.
- Prefer minimal data stored locally; Stripe remains source of truth, Supabase is fast cache.
- Handle retries idempotently; Stripe will resend on failure.
