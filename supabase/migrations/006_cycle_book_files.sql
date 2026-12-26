-- The reading cycle's book, uploaded by staff and opened in the app by readers
-- who are logged in. Files stay in a private bucket: nothing here is public.
begin;

create function public.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    public.current_profile_role() in ('editor', 'admin', 'super_admin'),
    false
  );
$$;

create table public.book_files (
  -- The book's web address name, so files work with or without a books row.
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  path text not null unique,
  file_name text not null check (length(file_name) between 1 and 200),
  size_bytes integer not null check (size_bytes between 1 and 52428800),
  pdf_pages integer not null check (pdf_pages between 1 and 5000),
  -- Which page of the PDF is page 1 of the book, after any cover and contents.
  first_page integer not null default 1,
  -- When staff confirmed that the rights holder allows sharing the book.
  rights_confirmed_at timestamptz not null default now(),
  uploaded_by uuid default auth.uid() references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint book_files_first_page check (first_page between 1 and pdf_pages)
);

create trigger book_files_set_updated_at
before update on public.book_files
for each row execute function public.set_updated_at();

alter table public.book_files enable row level security;
revoke all on public.book_files from anon, authenticated;
-- Visitors may only learn that a book can be read, not where the file is.
grant select (slug) on public.book_files to anon;
grant select, insert, update, delete on public.book_files to authenticated;

create policy "book_files_read" on public.book_files
for select to anon, authenticated using (true);
create policy "book_files_staff_insert" on public.book_files
for insert to authenticated with check (public.is_editor());
create policy "book_files_staff_update" on public.book_files
for update to authenticated
using (public.is_editor()) with check (public.is_editor());
create policy "book_files_staff_delete" on public.book_files
for delete to authenticated using (public.is_editor());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cycle-books', 'cycle-books', false, 52428800, array['application/pdf'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Logged-in readers open only the file in use, never an old or unfinished one.
create policy "readers_open_cycle_books" on storage.objects
for select to authenticated using (
  bucket_id = 'cycle-books'
  and exists (
    select 1 from public.book_files as book
    where book.path = storage.objects.name
  )
);

create policy "staff_manage_cycle_books" on storage.objects
for all to authenticated
using (bucket_id = 'cycle-books' and public.is_editor())
with check (bucket_id = 'cycle-books' and public.is_editor());

commit;
