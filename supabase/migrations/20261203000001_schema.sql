-- BuildMyPC schema. The app reaches the data only through the functions in
-- 0003; Row Level Security in 0002 applies to them as well.

create type public.app_role as enum ('user', 'admin');
create type public.product_status as enum ('draft', 'approved');
create type public.availability as enum ('in-stock', 'out-of-stock', 'unknown');

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (length(display_name) <= 80),
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id text primary key,
  position smallint not null,
  is_visible boolean not null default true
);

create table public.stores (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  name text not null check (length(name) between 1 and 80),
  website text check (website ~ '^https://'),
  components_url text check (components_url ~ '^https://'),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row is one exact hardware model.
create table public.products (
  id text primary key check (id ~ '^[a-z0-9-]{2,120}$'),
  category text not null references public.categories (id) on delete restrict,
  brand text not null check (length(brand) between 1 and 60),
  name text not null check (length(name) between 1 and 200),
  mpn text check (length(mpn) between 1 and 80),
  gtin text unique check (gtin ~ '^[0-9]{8,14}$'),
  specs jsonb not null default '{}' check (jsonb_typeof(specs) = 'object'),
  image_url text check (image_url ~ '^https://'),
  source_url text check (source_url ~ '^https://'),
  status public.product_status not null default 'draft',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index products_brand_mpn on public.products (lower(brand), lower(mpn));
create index products_category on public.products (category) where status = 'approved';

-- One store's listing of one product.
create table public.product_offers (
  product_id text not null references public.products (id) on delete cascade,
  store_id text not null references public.stores (id) on delete cascade,
  price numeric(10, 2) not null check (price > 0),
  currency text not null default 'EUR' check (currency = 'EUR'),
  availability public.availability not null default 'unknown',
  product_url text not null check (product_url ~ '^https?://'),
  sku text check (length(sku) between 1 and 80),
  source text not null check (source in ('demo', 'manual', 'csv', 'google-merchant', 'shopify')),
  is_verified boolean not null default false,
  last_checked_at timestamptz not null,
  updated_at timestamptz not null default now(),
  primary key (product_id, store_id)
);
create index product_offers_store on public.product_offers (store_id);

create table public.price_history (
  id bigint generated always as identity primary key,
  product_id text not null references public.products (id) on delete cascade,
  store_id text not null references public.stores (id) on delete cascade,
  price numeric(10, 2) not null,
  recorded_at timestamptz not null
);
create index price_history_product on public.price_history (product_id, recorded_at desc);

create table public.builds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(name) between 1 and 80),
  requirements jsonb not null
    check (jsonb_typeof(requirements) = 'object' and length(requirements::text) <= 10000),
  share_token uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index builds_user on public.builds (user_id, updated_at desc);

create table public.build_items (
  build_id uuid not null references public.builds (id) on delete cascade,
  category text not null references public.categories (id) on delete restrict,
  -- Products in use are archived (status 'draft'), never deleted.
  product_id text not null references public.products (id) on delete restrict,
  price numeric(10, 2) check (price > 0),
  primary key (build_id, category)
);
create index build_items_product on public.build_items (product_id);

create table public.ai_conversations (
  build_id uuid primary key references public.builds (id) on delete cascade,
  messages jsonb not null default '[]'
    check (jsonb_typeof(messages) = 'array' and length(messages::text) <= 200000),
  updated_at timestamptz not null default now()
);

create table public.assistant_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  hour timestamptz not null,
  requests int not null default 0,
  primary key (user_id, hour)
);

-- Store synchronisation and CSV import log.
create table public.import_runs (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('products', 'offers')),
  source text not null,
  store_id text references public.stores (id) on delete set null,
  accepted int not null check (accepted >= 0),
  rejected int not null check (rejected >= 0),
  errors jsonb not null default '[]' check (jsonb_typeof(errors) = 'array'),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_id text not null,
  action text not null,
  old_data jsonb,
  new_data jsonb,
  actor uuid,
  created_at timestamptz not null default now()
);
create index audit_log_recent on public.audit_log (created_at desc);

create trigger touch before update on public.profiles for each row execute function public.touch_updated_at();
create trigger touch before update on public.stores for each row execute function public.touch_updated_at();
create trigger touch before update on public.products for each row execute function public.touch_updated_at();
create trigger touch before update on public.product_offers for each row execute function public.touch_updated_at();
create trigger touch before update on public.builds for each row execute function public.touch_updated_at();

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.create_profile();

create function public.record_price() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.price is distinct from old.price then
    insert into public.price_history (product_id, store_id, price, recorded_at)
    values (new.product_id, new.store_id, new.price, new.last_checked_at);
  end if;
  return null;
end $$;
create trigger record_price after insert or update on public.product_offers
  for each row execute function public.record_price();

create function public.record_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  before jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) - 'updated_at' end;
  after jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) - 'updated_at' end;
  entry jsonb := coalesce(after, before);
begin
  if before is distinct from after then
    insert into public.audit_log (table_name, row_id, action, old_data, new_data, actor)
    values (
      tg_table_name,
      coalesce(entry ->> 'id', concat_ws(' @ ', entry ->> 'product_id', entry ->> 'store_id')),
      lower(tg_op), before, after, auth.uid()
    );
  end if;
  return null;
end $$;
create trigger audit after insert or update or delete on public.products for each row execute function public.record_audit();
create trigger audit after insert or update or delete on public.stores for each row execute function public.record_audit();
create trigger audit after update on public.categories for each row execute function public.record_audit();
create trigger audit after update or delete on public.product_offers for each row execute function public.record_audit();
create trigger audit after update of role on public.profiles for each row execute function public.record_audit();

insert into public.categories (id, position) values
  ('cpu', 1), ('motherboard', 2), ('ram', 3), ('gpu', 4),
  ('storage', 5), ('psu', 6), ('case', 7), ('cooler', 8);

-- Keeps one account from filling the database.
create function public.limit_builds() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- Saving an existing build again also arrives here, as an upsert.
  if not exists (select 1 from public.builds where id = new.id)
    and (select count(*) from public.builds where user_id = new.user_id) >= 200 then
    raise exception 'Too many saved builds' using errcode = 'check_violation';
  end if;
  return new;
end $$;
create trigger limit_builds before insert on public.builds
  for each row execute function public.limit_builds();
