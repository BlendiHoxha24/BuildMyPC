-- The app's API. JSON uses the same camelCase names as src/catalogue/schemas.ts.
-- Functions are SECURITY INVOKER, so RLS decides what each caller may do,
-- except where a comment explains otherwise.

create function public.get_catalogue() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'products', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', p.id, 'category', p.category, 'brand', p.brand, 'name', p.name,
      'mpn', p.mpn, 'gtin', p.gtin, 'imageUrl', p.image_url,
      'sourceUrl', p.source_url, 'status', p.status, 'isDemo', p.is_demo
    )) || jsonb_build_object('specs', p.specs) order by p.name) from public.products p), '[]'),
    'stores', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', s.id, 'name', s.name, 'website', s.website,
      'componentsUrl', s.components_url, 'isDemo', s.is_demo
    )) order by s.name) from public.stores s), '[]'),
    'offers', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'productId', o.product_id, 'storeId', o.store_id, 'price', o.price,
      'currency', o.currency, 'availability', o.availability,
      'productUrl', o.product_url, 'sku', o.sku, 'source', o.source,
      'isVerified', o.is_verified, 'lastCheckedAt', o.last_checked_at
    ))) from public.product_offers o), '[]'),
    'hiddenCategories', coalesce((select jsonb_agg(c.id) from public.categories c
      where not c.is_visible), '[]')
  )
$$;

create function public.get_price_history(product text) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(entry), '[]') from (
    select jsonb_build_object('storeId', h.store_id, 'price', h.price,
      'recordedAt', h.recorded_at) as entry
    from public.price_history h where h.product_id = product
    order by h.recorded_at desc, h.id desc limit 100
  ) recent
$$;

-- Accounts -----------------------------------------------------------------

create function public.get_profile() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('displayName', display_name, 'role', role)
  from public.profiles where id = auth.uid()
$$;

create function public.update_profile(name text) returns void
language sql set search_path = '' as $$
  update public.profiles set display_name = trim(name) where id = auth.uid()
$$;

-- Deletes the caller's own account. Definer, because auth.users is off limits.
create function public.delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid()
$$;

-- Builds -------------------------------------------------------------------

create function public.build_items_json(build uuid) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'productId', i.product_id, 'price', i.price)) order by c.position), '[]')
  from public.build_items i join public.categories c on c.id = i.category
  where i.build_id = build
$$;

create function public.list_builds() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', b.id, 'name', b.name, 'requirements', b.requirements,
    'items', public.build_items_json(b.id), 'shareToken', b.share_token,
    'updatedAt', b.updated_at,
    'messages', coalesce((select c.messages from public.ai_conversations c
      where c.build_id = b.id), '[]')
  ) order by b.updated_at desc), '[]')
  from public.builds b where b.user_id = auth.uid()
$$;

create function public.save_build(build jsonb) returns uuid
language plpgsql set search_path = '' as $$
declare
  saved uuid := coalesce((build ->> 'id')::uuid, gen_random_uuid());
begin
  insert into public.builds (id, name, requirements)
  values (saved, trim(build ->> 'name'), build -> 'requirements')
  on conflict (id) do update
    set name = excluded.name, requirements = excluded.requirements;

  delete from public.build_items where build_id = saved;
  insert into public.build_items (build_id, category, product_id, price)
  select saved, p.category, p.id, (item ->> 'price')::numeric
  from jsonb_array_elements(build -> 'items') item
  join public.products p on p.id = item ->> 'productId';

  insert into public.ai_conversations (build_id, messages)
  values (saved, coalesce(build -> 'messages', '[]'))
  on conflict (build_id) do update
    set messages = excluded.messages, updated_at = now();
  return saved;
end $$;

create function public.rename_build(build uuid, new_name text) returns void
language sql set search_path = '' as $$
  update public.builds set name = trim(new_name) where id = build
$$;

create function public.delete_build(build uuid) returns void
language sql set search_path = '' as $$
  delete from public.builds where id = build
$$;

-- Sharing again after revoking creates a new token, so old links stay dead.
create function public.set_build_sharing(build uuid, shared boolean) returns uuid
language sql set search_path = '' as $$
  update public.builds
  set share_token = case when shared then coalesce(share_token, gen_random_uuid()) end
  where id = build
  returning share_token
$$;

-- Definer, because visitors cannot read builds. Returns only what a shared page
-- shows: no owner, no free-text answers, no conversation.
create function public.get_shared_build(token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'name', b.name,
    'budget', b.requirements -> 'budget',
    'items', public.build_items_json(b.id),
    'updatedAt', b.updated_at
  )
  from public.builds b where b.share_token = token
$$;

-- Administration -----------------------------------------------------------

create function public.require_admin() returns void
language plpgsql stable set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
end $$;

create function public.log_import(run jsonb) returns void
language sql set search_path = '' as $$
  insert into public.import_runs (kind, source, store_id, accepted, rejected, errors)
  select run ->> 'kind', run ->> 'source', run ->> 'storeId',
    (run ->> 'accepted')::int, (run ->> 'rejected')::int,
    coalesce(run -> 'errors', '[]')
  where run is not null and jsonb_typeof(run) = 'object'
$$;

create function public.save_products(products jsonb, run jsonb default null) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  insert into public.products
    (id, category, brand, name, mpn, gtin, specs, image_url, source_url, status, is_demo)
  select p ->> 'id', p ->> 'category', p ->> 'brand', p ->> 'name', p ->> 'mpn',
    p ->> 'gtin', p -> 'specs', p ->> 'imageUrl', p ->> 'sourceUrl',
    (p ->> 'status')::public.product_status, coalesce((p ->> 'isDemo')::boolean, false)
  from jsonb_array_elements(products) p
  on conflict (id) do update set
    category = excluded.category, brand = excluded.brand, name = excluded.name,
    mpn = excluded.mpn, gtin = excluded.gtin, specs = excluded.specs,
    image_url = excluded.image_url, source_url = excluded.source_url,
    status = excluded.status, is_demo = excluded.is_demo;
  perform public.log_import(run);
end $$;

create function public.delete_product(product text) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  delete from public.products where id = product;
end $$;

create function public.save_store(store jsonb) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  insert into public.stores (id, name, website, components_url, is_demo)
  values (store ->> 'id', store ->> 'name', store ->> 'website',
    store ->> 'componentsUrl', coalesce((store ->> 'isDemo')::boolean, false))
  on conflict (id) do update set name = excluded.name, website = excluded.website,
    components_url = excluded.components_url, is_demo = excluded.is_demo;
end $$;

create function public.delete_store(store text) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  delete from public.stores where id = store;
end $$;

create function public.save_offers(offers jsonb, run jsonb default null) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  insert into public.product_offers (product_id, store_id, price, currency,
    availability, product_url, sku, source, is_verified, last_checked_at)
  select o ->> 'productId', o ->> 'storeId', (o ->> 'price')::numeric,
    o ->> 'currency', (o ->> 'availability')::public.availability,
    o ->> 'productUrl', o ->> 'sku', o ->> 'source',
    (o ->> 'isVerified')::boolean, (o ->> 'lastCheckedAt')::timestamptz
  from jsonb_array_elements(offers) o
  on conflict (product_id, store_id) do update set price = excluded.price,
    availability = excluded.availability, product_url = excluded.product_url,
    sku = excluded.sku, source = excluded.source, is_verified = excluded.is_verified,
    last_checked_at = excluded.last_checked_at;
  perform public.log_import(run);
end $$;

create function public.delete_offer(product text, store text) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  delete from public.product_offers where product_id = product and store_id = store;
end $$;

create function public.set_category_visible(category text, visible boolean) returns void
language plpgsql set search_path = '' as $$
begin
  perform public.require_admin();
  update public.categories set is_visible = visible where id = category;
end $$;

create function public.list_import_runs() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(entry), '[]') from (
    select jsonb_build_object('id', r.id, 'kind', r.kind, 'source', r.source,
      'storeId', r.store_id, 'accepted', r.accepted, 'rejected', r.rejected,
      'errors', r.errors, 'createdAt', r.created_at) as entry
    from public.import_runs r order by r.id desc limit 100
  ) recent
$$;

create function public.list_audit_log() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(entry), '[]') from (
    select jsonb_build_object('id', a.id, 'table', a.table_name, 'rowId', a.row_id,
      'action', a.action, 'changed', coalesce((
        select jsonb_agg(key order by key)
        from jsonb_object_keys(coalesce(a.new_data, a.old_data)) key
        where a.action = 'update' and a.old_data -> key is distinct from a.new_data -> key
      ), '[]'), 'createdAt', a.created_at) as entry
    from public.audit_log a order by a.id desc limit 200
  ) recent
$$;

-- Assistant ----------------------------------------------------------------

-- Counts one request and reports whether the caller is within the hourly limit.
-- Definer, so users cannot reset their own counter.
create function public.take_assistant_quota() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  used int;
begin
  if auth.uid() is null then return false; end if;
  insert into public.assistant_usage (user_id, hour, requests)
  values (auth.uid(), date_trunc('hour', now()), 1)
  on conflict (user_id, hour) do update set requests = public.assistant_usage.requests + 1
  returning requests into used;
  return used <= 40;
end $$;

-- Grants -------------------------------------------------------------------

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_admin(), public.get_catalogue(),
  public.get_price_history(text), public.get_shared_build(uuid) to anon, authenticated;
grant execute on function public.get_profile(), public.update_profile(text),
  public.delete_account(), public.build_items_json(uuid), public.list_builds(),
  public.save_build(jsonb), public.rename_build(uuid, text), public.delete_build(uuid),
  public.set_build_sharing(uuid, boolean), public.require_admin(),
  public.log_import(jsonb), public.save_products(jsonb, jsonb),
  public.delete_product(text), public.save_store(jsonb), public.delete_store(text),
  public.save_offers(jsonb, jsonb), public.delete_offer(text, text),
  public.set_category_visible(text, boolean), public.list_import_runs(),
  public.list_audit_log(), public.take_assistant_quota() to authenticated;
