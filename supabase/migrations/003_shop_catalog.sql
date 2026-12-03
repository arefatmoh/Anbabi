-- Public catalog and staff-managed product data. Order and payment tables
-- belong to the commerce migration when checkout is connected.
create table public.shop_categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) > 0),
  display_order integer not null default 0
);

create table public.shop_products (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) > 0),
  category_slug text not null references public.shop_categories(slug) on update cascade,
  type text not null check (type in ('physical', 'digital', 'experience', 'bundle')),
  description text not null,
  specifications jsonb not null default '{}' check (jsonb_typeof(specifications) = 'object'),
  images jsonb not null default '[]' check (jsonb_typeof(images) = 'array'),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  is_mock boolean not null default false,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);
create index shop_products_public_idx on public.shop_products (published_at desc, slug)
  where status = 'published' and not is_mock;

create table public.shop_product_variants (
  sku text primary key check (length(btrim(sku)) > 0),
  product_slug text not null references public.shop_products(slug) on update cascade on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  price_minor integer check (price_minor >= 0),
  compare_at_minor integer check (price_minor is not null and compare_at_minor > price_minor),
  stock integer check (stock >= 0)
);
create index shop_variants_product_idx on public.shop_product_variants (product_slug, sku);

create table public.shop_collections (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(btrim(title)) > 0),
  description text not null,
  product_slugs text[] not null default '{}',
  display_order integer not null default 0,
  featured boolean not null default false,
  published boolean not null default false
);

insert into public.shop_categories (slug, title, display_order) values
  ('books', 'Books', 10),
  ('reading-essentials', 'Reading Essentials', 20),
  ('merchandise', 'Anbabi Merchandise', 30),
  ('digital', 'Digital Products', 40),
  ('bundles', 'Bundles and Gifts', 50),
  ('experiences', 'Programs and Experiences', 60);

create trigger shop_products_set_updated_at before update on public.shop_products
for each row execute function public.set_updated_at();

alter table public.shop_categories enable row level security;
alter table public.shop_products enable row level security;
alter table public.shop_product_variants enable row level security;
alter table public.shop_collections enable row level security;

grant select on public.shop_categories, public.shop_products, public.shop_product_variants,
  public.shop_collections to anon, authenticated;
grant insert, update, delete on public.shop_categories, public.shop_products,
  public.shop_product_variants, public.shop_collections to authenticated;

create policy shop_categories_read on public.shop_categories for select using (true);
create policy shop_products_read on public.shop_products for select
  using (status = 'published' and not is_mock and published_at is not null and published_at <= now());
create policy shop_variants_read on public.shop_product_variants for select
  using (exists (
    select 1 from public.shop_products product
    where product.slug = product_slug and product.status = 'published'
      and not product.is_mock and product.published_at <= now()
  ));
create policy shop_collections_read on public.shop_collections for select using (published);

do $$
declare
  table_name text;
begin
  foreach table_name in array array['shop_categories', 'shop_products', 'shop_product_variants', 'shop_collections'] loop
    execute format(
      'create policy shop_staff_write on public.%I for all to authenticated
       using (public.current_profile_role() in (''editor'', ''admin'', ''super_admin''))
       with check (public.current_profile_role() in (''editor'', ''admin'', ''super_admin''))',
      table_name
    );
  end loop;
end;
$$;
