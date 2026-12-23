# Supabase data foundation

This folder starts the Read & Revive / አንባቢ Phase 1 content database.

The Shop can read its catalog from Supabase once configured. Other public content uses the local repository.

## Files

- `migrations/001_mvp_content_schema.sql` — content schema, row-level security (RLS), helper functions, and media buckets.
- `migrations/002_restrict_public_profile_and_contact_writes.sql` — protects administrator-assigned profile roles and closes direct public contact inserts.
- `seed.sql` — development fixtures only.

## Important content rule

Seeded books, cycles, and Voices posts are marked:

- `is_mock = true`
- `approved_for_production = false`

Public RLS policies only expose approved production rows. Admin/editor screens can still see and replace or approve mock rows later.

## Local verification

With the Supabase CLI and Docker running:

```sh
supabase start
supabase db reset
```

Reset is for the disposable local database only. It reapplies migrations and reloads the development fixtures.

## Before applying to a hosted project

Review and back up the target database, confirm the correct project, and test the migrations and RLS locally first. Then inspect the migration plan before manually applying it. Do not use `--include-seed` in production.

```powershell
supabase link --project-ref <project-ref>
supabase db push --dry-run
supabase db push
supabase gen types typescript --linked --schema public > src/lib/database/generated.types.ts
```

Then create the first secured admin user in Supabase Auth and add a matching `profiles` row with `role = 'super_admin'`.

## Shop catalog

Apply migration `003_shop_catalog.sql` to a local or approved hosted project.
Set the public Supabase URL and anon key from `.env.example` for the storefront.
The storefront reads through the anon API under RLS. It never uses a
service-role key. When neither value is configured, development uses the
existing sample shelf and production displays an empty catalog.

### Staff publishing workflow

Use Supabase Studio's Table Editor with an individually authorized project
account. The application data policies additionally grant catalog editing to
authenticated profiles with an editor, admin, or super-admin role.

1. Create or select a category in `shop_categories`.
2. Add a draft in `shop_products`. Use a stable lowercase slug, a description,
   and a product type. For specifications use a JSON object with text values
   such as Author, ISBN, Format, Edition, File format, or License. For images
   use a JSON array of objects with `src` and `alt`. Upload approved photos
   to a public product-media location and use the resulting HTTPS URLs.
3. Add a variant row in `shop_product_variants` for each unique SKU, including
   single-option products. Prices are integer santim (450 ETB is 45000);
   leave price null for a quote. Set stock to zero when sold out or null when
   it needs confirmation. Use compare-at pricing only for an approved offer.
4. Verify media and variants. Publish with status `published`, a publication
   timestamp at or before the current time, and `is_mock = false`. Archive
   products to withdraw them while retaining their identifiers.
5. Create a collection in `shop_collections`. List product slugs in display
   order and publish it when the included products are ready. The featured
   flags determine editorial placements.

Verify anon access to published products and variants. Check that a normal
authenticated reader cannot write catalog rows and cannot read mock, draft,
archived, or future-dated products or their variants.

## Website content dashboard

Open `/admin` after setting `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY` and applying the existing migrations. Create
a staff user in Supabase Auth and assign that user's profile an editor, admin,
or super-admin role through an authorized database administration account.
Staff sign in with the email and password from Supabase Auth.

If the project already has a manually created `Books` table, keep it and
inspect its columns before running migrations. The dashboard reads and writes
`public.books` with the columns defined in migration `001`. Copy existing
book entries into that schema after reviewing the column mapping. For hosted
setup, check migration history and use the dry-run command above first.

Books, Blog, and Programs can be entered, edited, and published from the
dashboard. A draft is hidden from public listings. Saving an existing
published entry as a draft unpublishes it. Upload cover images to an approved
public media bucket and paste their HTTPS URLs in the form.

With Supabase configured, the public Books, Blog, and Programs pages show
approved records from that project. Approve existing content in Supabase
before switching a live site to the new catalog.
