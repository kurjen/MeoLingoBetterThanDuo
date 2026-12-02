-- MeoLingo Supabase Schema
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query.

-- 1. User Progress table (1 row per authenticated user)
create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  last_practiced_date date,
  hearts integer not null default 5 check (hearts >= 0 and hearts <= 5),
  cefr_level text not null default 'A2' check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  chill_mode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. User Glossary table (unlocked dialect words per user)
create table if not exists public.user_glossary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  word text not null,
  dialect text not null default '',
  bokmal text not null default '',
  english text not null default '',
  example text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, word, dialect)
);

create index if not exists idx_user_glossary_user_id
  on public.user_glossary (user_id, created_at desc);

-- 3. Automatic updated_at timestamp trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_progress_updated_at on public.user_progress;
create trigger trg_user_progress_updated_at
  before update on public.user_progress
  for each row execute function public.set_updated_at();

-- 4. Row Level Security (RLS) so each user can only access their own rows
alter table public.user_progress enable row level security;
alter table public.user_glossary enable row level security;

drop policy if exists "Users can view own progress" on public.user_progress;
create policy "Users can view own progress"
  on public.user_progress
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own progress" on public.user_progress;
create policy "Users can insert own progress"
  on public.user_progress
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own progress" on public.user_progress;
create policy "Users can update own progress"
  on public.user_progress
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can view own glossary" on public.user_glossary;
create policy "Users can view own glossary"
  on public.user_glossary
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own glossary" on public.user_glossary;
create policy "Users can insert own glossary"
  on public.user_glossary
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own glossary" on public.user_glossary;
create policy "Users can update own glossary"
  on public.user_glossary
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own glossary" on public.user_glossary;
create policy "Users can delete own glossary"
  on public.user_glossary
  for delete
  using (auth.uid() = user_id);
