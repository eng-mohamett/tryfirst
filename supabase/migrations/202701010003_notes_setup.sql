create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Idempotently ensure Notes is available on the connected TryFirst Supabase project.
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Note',
  content_html text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_user_updated_idx on public.notes(user_id, updated_at desc);
drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at before update on public.notes
for each row execute function public.set_updated_at();
alter table public.notes enable row level security;
drop policy if exists "Users can read own notes" on public.notes;
create policy "Users can read own notes" on public.notes for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create own notes" on public.notes;
create policy "Users can create own notes" on public.notes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update own notes" on public.notes;
create policy "Users can update own notes" on public.notes for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete own notes" on public.notes;
create policy "Users can delete own notes" on public.notes for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.notes to authenticated;
