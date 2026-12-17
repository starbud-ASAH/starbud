alter table public.menu
  add column if not exists variants jsonb not null default '[]'::jsonb;
