-- Additive compatibility migration for the existing TryFirst database.
-- Keeps the original experiments.name and logs tables intact.

alter table public.experiments
  add column if not exists title text,
  add column if not exists status text not null default 'active',
  add column if not exists behavior_type text not null default 'start',
  add column if not exists daily_question text not null default 'Maanta sidee ayay tijaabadaadu kuu ahayd?';

update public.experiments
set title = name
where title is null or btrim(title) = '';

alter table public.experiments
  alter column title set not null;

create table if not exists public.experiment_logs (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references public.experiments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experiment_logs_experiment_date_key unique (experiment_id, log_date)
);

create index if not exists experiment_logs_user_date_idx
  on public.experiment_logs(user_id, log_date desc);

alter table public.experiment_logs enable row level security;

drop policy if exists "Users can read own experiment logs" on public.experiment_logs;
create policy "Users can read own experiment logs"
  on public.experiment_logs for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own experiment logs" on public.experiment_logs;
create policy "Users can create own experiment logs"
  on public.experiment_logs for insert to authenticated
  with check (
    auth.uid() = user_id and exists (
      select 1 from public.experiments e
      where e.id = experiment_id and e.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own experiment logs" on public.experiment_logs;
create policy "Users can update own experiment logs"
  on public.experiment_logs for update to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id and exists (
      select 1 from public.experiments e
      where e.id = experiment_id and e.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete own experiment logs" on public.experiment_logs;
create policy "Users can delete own experiment logs"
  on public.experiment_logs for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.experiment_logs to authenticated;
grant select, insert, update, delete on public.experiments to authenticated;

notify pgrst, 'reload schema';
