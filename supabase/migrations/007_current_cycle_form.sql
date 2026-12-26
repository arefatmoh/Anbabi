-- Lets staff run the current cycle from one form at /admin. The website shows
-- a cycle from here only once it has a page count, which that form requires.
begin;

alter table public.reading_cycles
  add column if not exists page_count integer
    check (page_count is null or page_count between 1 and 5000),
  add column if not exists genre text;

alter table public.books
  add column if not exists author_bio text[] not null default '{}',
  add column if not exists author_photo_url text,
  add column if not exists chapters text[] not null default '{}';

-- Saves a cycle and its book together. Publishing also moves the previous
-- cycle to past cycles, so there is never a moment with two current ones.
create or replace function public.save_reading_cycle(entry jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cycle_slug text := entry->>'slug';
  publish boolean := coalesce((entry->>'publish')::boolean, false);
  is_new boolean := coalesce((entry->>'is_new')::boolean, false);
  live boolean;
  saved_book uuid;
begin
  if not public.is_editor() then
    raise exception 'Editors only' using errcode = '42501';
  end if;

  -- One save at a time, so two editors cannot both start a cycle.
  perform pg_advisory_xact_lock(hashtext('save_reading_cycle'));

  select approved_for_production and status <> 'draft' and page_count is not null
    into live
  from public.reading_cycles where slug::text = cycle_slug;
  if found and is_new then
    raise exception 'That link name is taken' using errcode = '23505';
  end if;
  if coalesce(live, false) and not publish then
    raise exception 'A published cycle cannot become a draft'
      using errcode = '22023';
  end if;

  insert into public.books as book (
    slug, title, author, description, long_description, category, language,
    cover_url, cover_alt, cover_tone, author_bio, author_photo_url, chapters,
    status, is_mock, approved_for_production
  ) values (
    cycle_slug, entry->>'title', entry->>'author', entry->>'description', null,
    coalesce(entry->>'genre', 'Books'), entry->>'language',
    entry->>'cover_url', entry->>'title', 'charcoal',
    array(select jsonb_array_elements_text(entry->'author_bio')),
    entry->>'author_photo_url',
    array(select jsonb_array_elements_text(entry->'chapters')),
    case when publish then 'current' else 'draft' end::public.book_status,
    false, publish
  )
  on conflict (slug) do update set
    title = excluded.title,
    author = excluded.author,
    description = excluded.description,
    long_description = excluded.long_description,
    category = excluded.category,
    language = excluded.language,
    cover_url = excluded.cover_url,
    cover_alt = excluded.cover_alt,
    cover_tone = excluded.cover_tone,
    author_bio = excluded.author_bio,
    author_photo_url = excluded.author_photo_url,
    chapters = excluded.chapters,
    is_mock = false,
    -- A draft cycle must not hide a book that is already published.
    status = case when publish then excluded.status else book.status end,
    approved_for_production = publish or book.approved_for_production
  returning id into saved_book;

  if publish then
    update public.books set status = 'completed'
    where status = 'current' and id <> saved_book;
    update public.reading_cycles
    set status = 'completed', status_label = 'Completed', featured = false
    where status in ('active', 'closing') and slug::text <> cycle_slug;
  end if;

  insert into public.reading_cycles (
    slug, book_id, title, short_description, start_date, end_date, page_count,
    genre, why_selected, prompts, status, status_label, featured, is_mock,
    approved_for_production
  ) values (
    cycle_slug, saved_book, entry->>'title', entry->>'description',
    (entry->>'start_date')::date, (entry->>'end_date')::date,
    (entry->>'page_count')::integer, entry->>'genre', entry->>'why_selected',
    array(select jsonb_array_elements_text(entry->'prompts')),
    case when publish then 'active' else 'draft' end::public.cycle_status,
    case when publish then 'Current cycle' else 'Draft' end,
    publish, false, publish
  )
  on conflict (slug) do update set
    book_id = excluded.book_id,
    title = excluded.title,
    short_description = excluded.short_description,
    start_date = excluded.start_date,
    end_date = excluded.end_date,
    page_count = excluded.page_count,
    genre = excluded.genre,
    why_selected = excluded.why_selected,
    prompts = excluded.prompts,
    status = excluded.status,
    status_label = excluded.status_label,
    featured = excluded.featured,
    is_mock = false,
    approved_for_production = excluded.approved_for_production,
    -- These come from the book and the dates now.
    image_url = null,
    image_alt = null,
    date_label = null,
    duration_label = null,
    target_label = null;
end;
$$;

revoke all on function public.save_reading_cycle(jsonb) from public, anon;
grant execute on function public.save_reading_cycle(jsonb) to authenticated;

commit;

-- Lets the website's data service see the new columns right away.
notify pgrst, 'reload schema';
