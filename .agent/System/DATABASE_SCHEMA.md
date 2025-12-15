# Database Design Guide (multi-tenant SaaS)

Use this file to help the AI design and reason about database structure. Keep it product-agnostic and focused on patterns that generalize across SaaS projects.

## Core Principles
- Single source of truth in Postgres (via Supabase).
- Every business row includes a tenant key (`agency_id` in this template).
- Enforce isolation with Row Level Security (RLS) on every table.
- Prefer enums for finite states; prefer ISO timestamps for events.
- Favor soft deletes (`deleted_at`) unless data must be hard-deleted.
- Add indexes on foreign keys and frequently filtered columns.
- Keep naming consistent: snake_case tables and columns.

## Minimal Reference Schema (example)
This example reflects the template's default schema from `supabase/migrations/20251215133623_initial_schema.sql`. It is intentionally simple and user-scoped, not a full tenant/agency model.

```sql
-- Users (mirror of auth.users with extra profile/billing fields)
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text not null,
  stripe_customer_id text null,
  stripe_subscription_id text null,
  subscription_status public.subscription_status_enum null,
  subscription_plan_id text null,
  current_period_end timestamptz null,
  cancel_at_period_end boolean null default false,
  trial_end timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Simple CRM customers (scoped by user_id -> acts as a minimal tenant key)
create type public.customer_category_enum as enum ('prospect', 'client', 'lead', 'customer');

create table public.customers (
  id uuid not null default extensions.uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text null,
  phone text null,
  notes text null,
  address_street text null,
  address_city text null,
  categories customer_category_enum[] null default '{}'::customer_category_enum[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Generic notifications linked to any entity via (linked_identity_type, linked_identity_id)
create type public.linked_identity_type_enum as enum ('customer', 'property', 'task', 'event', 'other');
create type public.notification_type_enum as enum ('appointment', 'task','event','other');

create table public.notifications (
  id uuid not null default extensions.uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  type public.notification_type_enum not null,
  title text not null,
  message text not null,
  linked_identity_type public.linked_identity_type_enum not null,
  linked_identity_id uuid not null,
  read boolean null default false,
  read_at timestamptz null,
  created_at timestamptz not null default now()
);

-- Generic "product" entity (can represent properties, cars, SKUs, etc.)
create type public.product_status_enum as enum ('active', 'inactive', 'archived', 'sold', 'rented', 'other');

create table public.products (
  id uuid not null default extensions.uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  status public.product_status_enum not null,
  image_url text[] null,
  name text not null,
  description text not null,
  price numeric not null,
  features text[] null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS isolation (pattern used in this template)
-- Each business row includes user_id, and policies ensure users only see their own data.
create policy "Users can manage own customers" on public.customers
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own notifications" on public.notifications
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own products" on public.products
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

Use this pattern for any new domain tables (projects, tasks, etc.): include `user_id`, add a FK to `public.users`, and enforce RLS so each authenticated user only sees their own rows.

## Modeling Checklist
- Tenant scoping: every table except the tenant root includes `agency_id`.
- Auditing: `created_at`, `updated_at`, optional `deleted_at`.
- Status fields: small enums (`active`, `inactive`, `archived`, etc.).
- Relations: use junction tables for many-to-many (`customer_properties`, `user_roles`).
- Files: store metadata in SQL, store binaries in Supabase Storage with tenant-based paths.
- Monetary fields: store amounts in minor units (cents) with currency code.
- IDs in metadata: include `app_id` / `agency_id` / `user_id` in webhook metadata to map events.

## How to Extend
When adding a new feature:
1) Identify tenant scope (usually `agency_id`).
2) Define primary entity table with required fields and timestamps.
3) Define supporting enums and junction tables.
4) Add indexes for common filters and FK columns.
5) Write RLS policies that check `agency_id` from JWT.
6) Regenerate Supabase types so TypeScript stays in sync.

This approach keeps the schema consistent, AI-friendly, and ready for multi-tenant expansion.
