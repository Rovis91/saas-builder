-- Minimal example schema for a SaaS template (not production-ready).
-- Uses auth.users as identity source and simple per-user ownership via user_id.

-- Enable UUID generation extension used below (Supabase CLI–compatible).
create extension if not exists "uuid-ossp" with schema extensions;

-- Enum for subscription status (kept minimal for SaaS templates).
create type public.subscription_status_enum as enum (
  'trialing',
  'active',
  'past_due',
  'canceled',
  'unpaid'
);

-- Enum for categorizing customers (simple CRM-like feature).
create type public.customer_category_enum as enum ('prospect', 'client', 'lead', 'customer');

-- Enums for notifications and linked entities (used to drive UI icons/colors).
create type public.linked_identity_type_enum as enum ('customer', 'property', 'task', 'event', 'other'); -- Type of linked identity (to specify colors and icons)
create type public.notification_type_enum as enum ('appointment', 'task','event','other'); -- Type of alert (to specify colors and icons)

-- Enum for generic product/listing status.
create type public.product_status_enum as enum ('active', 'inactive', 'archived', 'sold', 'rented', 'other');

-- Users table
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
    current_period_end timestamp with time zone null,
    cancel_at_period_end boolean null default false,
    trial_end timestamp with time zone null,
    created_at timestamp with time zone null default now(),
    updated_at timestamp with time zone null default now(),
    constraint unique_user_email unique (email)
);

-- Customers table ( for CRM like features, can be derived for other stock like features)
create table public.customers (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid not null references users (id) on delete cascade, -- user_id is the user who owns the customer
  first_name text not null,
  last_name text not null,
  email text null,
  phone text null,
  notes text null,
  address_street text null,
  address_city text null,
  categories customer_category_enum[] null default '{}'::customer_category_enum[], 
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint customers_pkey primary key (id)
);

-- Notifications table ( for notifications like features)
create table public.notifications (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid not null references users (id) on delete cascade, -- user_id is the user who owns the notification
  type public.notification_type_enum not null,
  title text not null,
  message text not null,
  linked_identity_type public.linked_identity_type_enum not null, -- Linked entities are made to link notifications to entities to do redirections 
  linked_identity_id uuid not null,
  read boolean null default false,
  read_at timestamp with time zone null,
  created_at timestamp with time zone null default now(),
  constraint notifications_pkey primary key (id)
);

-- Products table ( for products like features ( can be estates, cars, resale, etc.))
create table public.products (
  id uuid not null default extensions.uuid_generate_v4 (),
  user_id uuid not null references users (id) on delete cascade, -- user_id is the user who owns the product
  status public.product_status_enum not null,
  image_url text[] null,
  name text not null,
  description text not null,
  price numeric not null,
  features text[] null,
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  constraint products_pkey primary key (id)
);

-- Basic multi-tenant pattern:
-- - Each row belongs to a single user via user_id or id (for users table).
-- - Row Level Security (RLS) ensures users only see their own data.

-- Enable Row Level Security on all example tables.
alter table public.users enable row level security;
alter table public.customers enable row level security;
alter table public.notifications enable row level security;
alter table public.products enable row level security;

-- Users can read and update only their own user row.
create policy "Users can read own user row"
  on public.users
  for select
  using (auth.uid() = id);

create policy "Users can update own user row"
  on public.users
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Customers: user can manage only their own customers.
create policy "Users can manage own customers"
  on public.customers
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Notifications: user can manage only their own notifications.
create policy "Users can manage own notifications"
  on public.notifications
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Products: user can manage only their own products.
create policy "Users can manage own products"
  on public.products
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Supabase Storage buckets (minimal examples for documents and images).
insert into storage.buckets (id, name, public)
values
  ('documents', 'documents', false),
  ('images', 'images', false)
on conflict (id) do nothing;
