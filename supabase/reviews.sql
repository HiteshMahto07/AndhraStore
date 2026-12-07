-- Andhra Store — customer reviews table
-- Run once in Supabase → SQL Editor → New query → Run (same project as orders).

create table if not exists public.reviews (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at    timestamptz,                -- when staff approved/rejected it

  name           text not null,              -- shown publicly, as the customer typed it
  city           text,                       -- shown publicly
  product_type   text,                       -- e.g. "Mango" (data/*.json type), optional
  product_name   text,                       -- display name at the time of the review
  rating         smallint not null check (rating between 1 and 5),
  body           text not null,

  phone          text,                       -- private: only used to match an order
  verified_order boolean not null default false  -- phone matched a row in public.orders
);

create index if not exists reviews_status_created_idx on public.reviews (status, created_at desc);

-- Row Level Security ON with no policies: the public anon key can't read or
-- write anything. Only the server (service_role / secret key) can.
alter table public.reviews enable row level security;
