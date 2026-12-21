-- Tighten member-management privileges.
-- Admins may manage non-owner memberships, but cannot grant or modify owner access.
drop policy if exists memberships_admin_manage on public.tenant_memberships;

drop policy if exists memberships_insert_owner_or_admin on public.tenant_memberships;
create policy memberships_insert_owner_or_admin
on public.tenant_memberships for insert to authenticated
with check (
  public.has_tenant_access(tenant_id, array['owner'])
  or (
    role <> 'owner'
    and public.has_tenant_access(tenant_id, array['admin'])
  )
);

drop policy if exists memberships_update_owner_or_admin on public.tenant_memberships;
create policy memberships_update_owner_or_admin
on public.tenant_memberships for update to authenticated
using (
  public.has_tenant_access(tenant_id, array['owner'])
  or (
    role <> 'owner'
    and user_id <> (select auth.uid())
    and public.has_tenant_access(tenant_id, array['admin'])
  )
)
with check (
  public.has_tenant_access(tenant_id, array['owner'])
  or (
    role <> 'owner'
    and public.has_tenant_access(tenant_id, array['admin'])
  )
);

drop policy if exists memberships_delete_owner_or_admin on public.tenant_memberships;
create policy memberships_delete_owner_or_admin
on public.tenant_memberships for delete to authenticated
using (
  public.has_tenant_access(tenant_id, array['owner'])
  or (
    role <> 'owner'
    and user_id <> (select auth.uid())
    and public.has_tenant_access(tenant_id, array['admin'])
  )
);
