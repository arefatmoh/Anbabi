-- Reader accounts: one private row of saved reading progress per reader, and a
-- way for readers to delete their own account.

-- Refuse to open accounts unless migration 002 protects staff roles.
do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'profiles_protect_role'
      and tgrelid = 'public.profiles'::regclass
  ) then
    raise exception 'Apply migration 002 before opening reader accounts.';
  end if;
end;
$$;

create table public.reader_states (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  -- Raised by one on every save, so two devices cannot overwrite each other.
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reader_states_shape check (jsonb_typeof(state) = 'object'),
  constraint reader_states_size check (octet_length(state::text) <= 400000)
);

create trigger reader_states_set_updated_at
before update on public.reader_states
for each row execute function public.set_updated_at();

alter table public.reader_states enable row level security;

revoke all on public.reader_states from anon, authenticated;
grant select, insert, update on public.reader_states to authenticated;

-- Private to the reader: staff have no policy here on purpose.
create policy "reader_states_select_own" on public.reader_states
for select to authenticated using (user_id = auth.uid());

create policy "reader_states_insert_own" on public.reader_states
for insert to authenticated with check (user_id = auth.uid());

create policy "reader_states_update_own" on public.reader_states
for update to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

create function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Log in first' using errcode = '42501';
  end if;
  if exists (
    select 1 from public.profiles
    where id = auth.uid() and role <> 'reader'
  ) then
    raise exception 'Staff accounts are removed by an administrator'
      using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
