-- Top readers: a list of points for each book, seen only by logged-in readers.
-- A reader is on it only after choosing to join, and can leave at any time.

-- The current cycle's page count limits how many pages can earn points.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'reading_cycles'
      and column_name = 'page_count'
  ) then
    raise exception 'Apply migration 007 before the top readers list.';
  end if;
end;
$$;

create table public.top_readers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  -- False once the reader leaves; their name, picture and points are cleared.
  listed boolean not null default true,
  -- Staff can hide someone from the list here. Joining again does not undo it.
  hidden boolean not null default false,
  name text not null default 'Reader' check (char_length(name) between 1 and 40),
  -- One of the site's drawings. Photos are never shown to other readers.
  avatar text check (avatar in ('book','flame','crown','star','sun','smile','heart')),
  -- Points for each book, by its slug.
  points jsonb not null default '{}'::jsonb,
  joined_at timestamptz not null default now()
);

-- Nobody reads or changes this table directly; the functions below do.
alter table public.top_readers enable row level security;
revoke all on public.top_readers from anon, authenticated;

-- Points for each book: one a page, at most 100 a day, and 50 for finishing.
-- The same rules as src/lib/reader/counting.ts. Odd data earns nothing and
-- never stops a reader's progress from being saved.
create function public.reader_book_points(state jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
begin
  return coalesce((
    with books as (
      select entry.key as slug, entry.value as book,
        least(
          case when jsonb_typeof(entry.value -> 'pages') = 'number'
            then floor((entry.value ->> 'pages')::numeric) else 0 end,
          coalesce((
            select max(cycle.page_count)
            from public.reading_cycles cycle
            join public.books saved on saved.id = cycle.book_id
            where saved.slug::text = entry.key
          ), 2000)
        ) as pages
      from jsonb_each(state -> 'books') entry
      where jsonb_typeof(entry.value) = 'object'
        and jsonb_typeof(entry.value -> 'log') = 'object'
        and char_length(entry.key) <= 160
      limit 100
    ),
    days as (
      select books.slug, day.key as day,
        case when jsonb_typeof(day.value) = 'number'
          then greatest(0, least(floor((day.value #>> '{}')::numeric), books.pages))
          else 0 end as page
      from books cross join lateral jsonb_each(books.book -> 'log') day
      where day.key ~ '^\d{4}-\d{2}-\d{2}$'
        -- A day ahead is allowed for readers in earlier time zones.
        and day.key <= to_char(now() at time zone 'utc' + interval '1 day', 'YYYY-MM-DD')
    ),
    reached as (
      select slug, page,
        page - coalesce(max(page) over (
          partition by slug order by day
          rows between unbounded preceding and 1 preceding
        ), 0) as fresh
      from days
    ),
    pages_read as (
      select slug, max(page) as furthest,
        sum(least(greatest(fresh, 0), 100)) as earned
      from reached group by slug
    )
    select jsonb_object_agg(books.slug, pages_read.earned
      + case when books.pages > 0 and pages_read.furthest >= books.pages
          and books.book ->> 'finishedAt' is not null then 50 else 0 end)
    from pages_read join books using (slug)
    where pages_read.earned > 0
  ), '{}'::jsonb);
exception when others then
  return '{}'::jsonb;
end;
$$;

-- The name as other readers see it, or null when there is none.
create function public.reader_list_name(state jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select nullif(btrim(left(btrim(regexp_replace(
    regexp_replace(coalesce(state #>> '{profile,name}', ''), '[[:cntrl:]]', ' ', 'g'),
    '\s+', ' ', 'g')), 40)), '');
$$;

create function public.reader_list_avatar(state jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select case when state #>> '{profile,avatar}' in
    ('book','flame','crown','star','sun','smile','heart')
    then state #>> '{profile,avatar}' end;
$$;

-- Keeps the list right each time a reader's progress is saved.
create function public.update_top_reader()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.top_readers set
    name = coalesce(public.reader_list_name(new.state), name),
    avatar = public.reader_list_avatar(new.state),
    points = public.reader_book_points(new.state)
  where user_id = new.user_id and listed;
  return null;
end;
$$;

create trigger reader_states_update_top_reader
after insert or update of state on public.reader_states
for each row execute function public.update_top_reader();

create function public.join_top_readers(joining boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved jsonb;
begin
  if auth.uid() is null then
    raise exception 'Log in first' using errcode = '42501';
  end if;

  if joining is not true then
    update public.top_readers
    set listed = false, name = 'Reader', avatar = null, points = '{}'::jsonb
    where user_id = auth.uid();
    return;
  end if;

  select state into saved from public.reader_states where user_id = auth.uid();
  if public.reader_list_name(saved) is null then
    raise exception 'Add a name first' using errcode = '22023';
  end if;

  insert into public.top_readers (user_id, name, avatar, points)
  values (
    auth.uid(),
    public.reader_list_name(saved),
    public.reader_list_avatar(saved),
    public.reader_book_points(saved)
  )
  on conflict (user_id) do update set
    listed = true,
    name = excluded.name,
    avatar = excluded.avatar,
    points = excluded.points;
end;
$$;

-- The first ten for one book, and the reader's own place. No ids or emails.
create function public.get_top_readers(book text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if auth.uid() is null then
    raise exception 'Log in first' using errcode = '42501';
  end if;

  with ranked as (
    select user_id, name, avatar, joined_at,
      (points ->> book)::numeric as earned,
      rank() over (order by (points ->> book)::numeric desc) as place
    from public.top_readers
    where listed and not hidden and points ? book
  )
  select jsonb_build_object(
    'joined', exists (
      select 1 from public.top_readers where user_id = auth.uid() and listed
    ),
    'total', (select count(*) from ranked),
    'me', (
      select jsonb_build_object('place', place, 'points', earned)
      from ranked where user_id = auth.uid()
    ),
    'readers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'place', place, 'name', name, 'avatar', avatar,
        'points', earned, 'you', user_id = auth.uid()
      ) order by place, joined_at, user_id)
      from (
        select * from ranked order by place, joined_at, user_id limit 10
      ) first_ten
    ), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

revoke all on function public.reader_book_points(jsonb) from public, anon, authenticated;
revoke all on function public.reader_list_name(jsonb) from public, anon, authenticated;
revoke all on function public.reader_list_avatar(jsonb) from public, anon, authenticated;
revoke all on function public.update_top_reader() from public, anon, authenticated;
revoke all on function public.join_top_readers(boolean) from public, anon;
revoke all on function public.get_top_readers(text) from public, anon;
grant execute on function public.join_top_readers(boolean) to authenticated;
grant execute on function public.get_top_readers(text) to authenticated;

-- Lets the website use the new functions right away.
notify pgrst, 'reload schema';
