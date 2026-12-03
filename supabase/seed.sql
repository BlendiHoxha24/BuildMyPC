-- Stores confirmed to sell PC components in Kosovo. Safe to run repeatedly.
-- Products and prices are imported from the admin area; none are invented here.
insert into public.stores (id, name, website, components_url) values
  ('gjirafa50', 'Gjirafa50', 'https://gjirafa50.com', 'https://gjirafa50.com/pjese-per-kompjuter'),
  ('buton', 'Buton', 'https://butonks.com', 'https://butonks.com/pjese-per-kompjuter/'),
  ('egs', 'EGS', 'https://egs-ks.com', 'https://egs-ks.com/collections/pjese-per-desktop'),
  ('betatech', 'BetaTech', 'https://betatech-ks.net', 'https://betatech-ks.net/collections/pjese-per-pc'),
  ('startech24', 'Star Tech', 'https://startech24.com', null)
on conflict (id) do nothing;
