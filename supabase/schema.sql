-- Run this once in Supabase: SQL Editor > New query > paste > Run.
-- It makes the table that stores saved splits.

create table public.splits (
  id bigint generated always as identity primary key,
  -- Who saved it. Filled in automatically with the logged-in user.
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  bill numeric(10, 2) not null check (bill >= 0),
  tax numeric(10, 2) not null default 0 check (tax >= 0),
  tip_percent numeric(5, 2) not null check (tip_percent >= 0),
  people integer not null check (people between 1 and 50),
  total numeric(10, 2) not null,
  per_person numeric(10, 2) not null,
  created_at timestamptz not null default now()
);

-- Row Level Security: each user can only see and add their own rows.
alter table public.splits enable row level security;

create policy "Users can read their own splits"
  on public.splits for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can add their own splits"
  on public.splits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
