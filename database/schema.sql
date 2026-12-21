-- DMMO initial database model (PostgreSQL / Supabase)
-- Apply only after creating a Supabase project and reviewing access policies.
create extension if not exists pgcrypto;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  legal_name text not null,
  tax_number text,
  contact_email text,
  status text not null default 'active' check (status in ('active','passive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists clients_tenant_tax_number_uq
  on public.clients (tenant_id, tax_number) where tax_number is not null;

create table if not exists public.obligations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  client_id uuid references public.clients(id) on delete cascade,
  title text not null,
  obligation_type text not null,
  period text,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending','in_progress','completed','overdue')),
  created_at timestamptz not null default now()
);

create table if not exists public.integration_events (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  provider text not null check (provider in ('luca','gib','turmob')),
  event_type text not null,
  status text not null default 'received',
  correlation_id text,
  safe_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- RLS is enabled, but policies are intentionally not created yet.
-- Before storing any real data, implement tenant membership tables and
-- explicit policies. Never rely on client-side filtering for tenant isolation.
alter table public.clients enable row level security;
alter table public.obligations enable row level security;
alter table public.integration_events enable row level security;

