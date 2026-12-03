-- Row Level Security. Supabase grants new tables to the API roles by default,
-- so start from nothing and grant only what each role needs.

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

-- Security definer, so reading the role does not recurse into profiles' policy.
create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  )
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.product_offers enable row level security;
alter table public.price_history enable row level security;
alter table public.builds enable row level security;
alter table public.build_items enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.assistant_usage enable row level security;
alter table public.import_runs enable row level security;
alter table public.audit_log enable row level security;

-- Public catalogue: anyone reads approved products, administrators manage.
grant select on public.categories, public.stores, public.products,
  public.product_offers, public.price_history to anon, authenticated;
grant insert, update, delete on public.stores, public.products,
  public.product_offers to authenticated;
grant update (is_visible) on public.categories to authenticated;

create policy read on public.categories for select using (true);
create policy manage on public.categories for update using (public.is_admin());
create policy read on public.stores for select using (true);
create policy manage on public.stores for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy read on public.products for select
  using (status = 'approved' or public.is_admin());
create policy manage on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
-- The subqueries run under the products policy, so drafts stay hidden.
create policy read on public.product_offers for select
  using (exists (select 1 from public.products p where p.id = product_id));
create policy manage on public.product_offers for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy read on public.price_history for select
  using (exists (select 1 from public.products p where p.id = product_id));

-- Accounts: the role column is not granted, so nobody can promote themselves.
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
create policy own on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy edit on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Saved builds are private to their owner, administrators included.
grant select, insert, update, delete on public.builds, public.build_items,
  public.ai_conversations to authenticated;
create policy own on public.builds for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.build_items for all to authenticated
  using (exists (select 1 from public.builds b where b.id = build_id))
  with check (exists (select 1 from public.builds b where b.id = build_id));
create policy own on public.ai_conversations for all to authenticated
  using (exists (select 1 from public.builds b where b.id = build_id))
  with check (exists (select 1 from public.builds b where b.id = build_id));

-- Logs are written by triggers and admin imports, and never edited.
grant select, insert on public.import_runs to authenticated;
grant select on public.audit_log to authenticated;
create policy read on public.import_runs for select to authenticated using (public.is_admin());
create policy add on public.import_runs for insert to authenticated with check (public.is_admin());
create policy read on public.audit_log for select to authenticated using (public.is_admin());
-- assistant_usage has no policies: only take_assistant_quota() touches it.
