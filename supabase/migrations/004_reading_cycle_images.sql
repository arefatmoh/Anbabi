alter table public.reading_cycles
  add column if not exists image_url text,
  add column if not exists image_alt text;
