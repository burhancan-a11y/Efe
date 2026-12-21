-- DMMO tenant isolation and role-based access policies
-- Review and run in Supabase SQL Editor after the base schema.
-- Do not create memberships from browser code. Provision the first owner securely.

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.tenant_memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'accountant', 'staff', 'viewer')),
  status text not null default 'active' check (status in ('active', 'disabled')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create index if not exists tenant_memberships_user_tenant_idx
  on public.tenant_memberships (user_id, tenant_id)
  where status = 'active';

alter table public.clients
  add constraint clients_tenant_id_fkey
  foreign key (tenant_id) references public.organizations(id) on delete cascade;

alter table public.obligations
  add constraint obligations_tenant_id_fkey
  foreign key (tenant_id) references public.organizations(id) on delete cascade;

alter table public.integration_events
  add constraint integration_events_tenant_id_fkey
  foreign key (tenant_id) references public.organizations(id) on delete cascade;

-- SECURITY DEFINER avoids recursive RLS evaluation on tenant_memberships.
create or replace function public.has_tenant_access(
  target_tenant uuid,
  allowed_roles text[] default null
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_memberships tm
    where tm.tenant_id = target_tenant
      and tm.user_id = (select auth.uid())
      and tm.status = 'active'
      and (allowed_roles is null or tm.role = any(allowed_roles))
  );
$$;

revoke all on function public.has_tenant_access(uuid, text[]) from public;
grant execute on function public.has_tenant_access(uuid, text[]) to authenticated;

alter table public.organizations enable row level security;
alter table public.tenant_memberships enable row level security;

drop policy if exists organizations_select_member on public.organizations;
create policy organizations_select_member
on public.organizations for select to authenticated
using (public.has_tenant_access(id));

drop policy if exists memberships_select_self_or_admin on public.tenant_memberships;
create policy memberships_select_self_or_admin
on public.tenant_memberships for select to authenticated
using (
  user_id = (select auth.uid())
  or public.has_tenant_access(tenant_id, array['owner', 'admin'])
);

drop policy if exists memberships_admin_manage on public.tenant_memberships;
create policy memberships_admin_manage
on public.tenant_memberships for all to authenticated
using (public.has_tenant_access(tenant_id, array['owner', 'admin']))
with check (public.has_tenant_access(tenant_id, array['owner', 'admin']));

drop policy if exists clients_tenant_select on public.clients;
create policy clients_tenant_select
on public.clients for select to authenticated
using (public.has_tenant_access(tenant_id));

drop policy if exists clients_tenant_insert on public.clients;
create policy clients_tenant_insert
on public.clients for insert to authenticated
with check (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant']));

drop policy if exists clients_tenant_update on public.clients;
create policy clients_tenant_update
on public.clients for update to authenticated
using (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant']))
with check (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant']));

drop policy if exists clients_tenant_delete on public.clients;
create policy clients_tenant_delete
on public.clients for delete to authenticated
using (public.has_tenant_access(tenant_id, array['owner', 'admin']));

drop policy if exists obligations_tenant_select on public.obligations;
create policy obligations_tenant_select
on public.obligations for select to authenticated
using (public.has_tenant_access(tenant_id));

drop policy if exists obligations_tenant_insert on public.obligations;
create policy obligations_tenant_insert
on public.obligations for insert to authenticated
with check (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant', 'staff']));

drop policy if exists obligations_tenant_update on public.obligations;
create policy obligations_tenant_update
on public.obligations for update to authenticated
using (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant', 'staff']))
with check (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant', 'staff']));

drop policy if exists obligations_tenant_delete on public.obligations;
create policy obligations_tenant_delete
on public.obligations for delete to authenticated
using (public.has_tenant_access(tenant_id, array['owner', 'admin']));

drop policy if exists integration_events_tenant_select on public.integration_events;
create policy integration_events_tenant_select
on public.integration_events for select to authenticated
using (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant']));

drop policy if exists integration_events_tenant_insert on public.integration_events;
create policy integration_events_tenant_insert
on public.integration_events for insert to authenticated
with check (public.has_tenant_access(tenant_id, array['owner', 'admin', 'accountant']));

-- No UPDATE/DELETE policy for integration_events: keep audit events append-only.
