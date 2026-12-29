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
Set the public Supabase URL and anon key from `.env.example` for the storefront,
and `CONTENT_SOURCE=database` in production.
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
`NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `CONTENT_SOURCE=database` in production,
and applying the existing migrations. Create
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

With `CONTENT_SOURCE=database`, the public Books, Blog, and Programs pages show
approved records from that project. Approve existing content in Supabase
before switching a live site to the new catalog.

## Reader accounts

Sign-up and log-in stay hidden until `NEXT_PUBLIC_READER_ACCOUNTS=on`. Before
setting it:

1. Apply migrations `002` and `005_reader_accounts.sql`. `005` stops with an
   error if `002` is missing, because `002` prevents readers from making
   themselves staff.
2. In Supabase, open Authentication → URL Configuration. Set the Site URL to
   `https://www.anbabi.org` and add `https://www.anbabi.org/account/confirm` to
   the redirect addresses.
3. In Authentication → Emails, connect an SMTP service. The built-in sender is
   for testing only. Raise the hourly email limit to suit.
4. Keep "Confirm email" on, and set the minimum password length to 8.
5. In Authentication → Emails → Templates, paste the subject and the whole file
   for these two emails:
   - Confirm sign up: `Welcome to Anbabi! Confirm your email`, with
     `email-templates/confirm-signup.html`
   - Reset password: `Choose a new Anbabi password`, with
     `email-templates/reset-password.html`

   Their links work on any device. They start with the address the site asked to
   return to, so that address must be in the redirect list from step 2. The logo
   and social icons load from the live site, so `public/assets/brand` and
   `public/assets/email` must be published first.
6. The live values are in `.env.production`, which holds public settings only; a
   value set in Vercel overrides them. Page content does not change: production reads it from Supabase, and opens `/admin`, only with
   `CONTENT_SOURCE=database`.

Progress lives in `reader_states`, one row per reader. Row policies let only its
owner read it. Readers delete their account in Profile; staff accounts are
refused there.

## Current cycle

Migration `007_current_cycle_form.sql` lets staff run the reading cycle from
one form at `/admin` (Current Cycle), without `CONTENT_SOURCE=database`.

- Requires migrations `001`, `002`, `004`, and `006`.
- The website shows a cycle from here once it has a page count, which the form
  requires. Until then, or if the service can't be reached, it shows the cycle
  built into `src/lib/mock-content.ts`.
- Starting a cycle moves the previous one to past cycles in the same step.
- Pages update as soon as the form is saved, and otherwise every five minutes.

## Top readers

Migration `008_top_readers.sql` adds the Top readers list in Activities. Until it
is applied, logged-in readers do not see the list.

- Requires migrations `005` and `007`.
- Readers choose to join. The list shows their name, drawing and points for the
  current book to logged-in readers only; leaving clears them.
- The database works out the points each time progress is saved, with the same
  rules as `src/lib/reader/counting.ts`. Change both together.
- Pages of a hard copy are what the reader enters. To hide someone, open the
  `top_readers` table in Supabase and set `hidden` to true.

## Reading cycle book files

Migration `006_cycle_book_files.sql` adds the private `cycle-books` storage
bucket and the `book_files` table. Staff upload the current cycle's PDF at
`/admin` (Book file), and logged-in readers open it at `/app/book`.

- Requires migrations `001`, `002`, and `005`, and reader accounts switched on.
- `/admin` needs an account whose `profiles.role` is `editor`, `admin`, or
  `super_admin`. It shows only Current Cycle and Book file
  unless `CONTENT_SOURCE=database`.
- Files are never public. Readers get a link that expires after an hour, and
  the app keeps one copy on the device until the reader logs out.
- Upload a book only when its author or publisher allows sharing it.
