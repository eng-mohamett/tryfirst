-- TryFirst initial schema
create extension if not exists pgcrypto;
create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 100),
  description text not null default '',
  behavior_type text not null default 'start' check (behavior_type in ('start','stop','reduce','test')),
  reason text not null default '',
  goal text not null default '',
  daily_question text not null default 'Maanta sidee ayay tijaabadaadu kuu ahayd?',
  start_date date not null,
  end_date date not null,
  status text not null default 'active' check (status in ('active','completed','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index if not exists experiments_user_created_idx on public.experiments(user_id, created_at desc);
create index if not exists experiments_user_dates_idx on public.experiments(user_id, start_date, end_date);
create table if not exists public.experiment_logs (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references public.experiments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  completed boolean not null default false,
  feelings text not null default '',
  obstacles text not null default '',
  learning text not null default '',
  rating smallint check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (experiment_id, log_date)
);
create index if not exists experiment_logs_user_date_idx on public.experiment_logs(user_id, log_date desc);
create index if not exists experiment_logs_experiment_date_idx on public.experiment_logs(experiment_id, log_date desc);
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists experiments_set_updated_at on public.experiments;
create trigger experiments_set_updated_at before update on public.experiments for each row execute function public.set_updated_at();
drop trigger if exists experiment_logs_set_updated_at on public.experiment_logs;
create trigger experiment_logs_set_updated_at before update on public.experiment_logs for each row execute function public.set_updated_at();
create or replace function public.enforce_experiment_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare current_count integer;
begin
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));
  select count(*) into current_count from public.experiments where user_id = new.user_id;
  if current_count >= 20 then
    raise exception 'TRYFIRST_EXPERIMENT_LIMIT: You can create up to 20 experiments.' using errcode = '23514';
  end if;
  return new;
end; $$;
drop trigger if exists experiments_limit_before_insert on public.experiments;
create trigger experiments_limit_before_insert before insert on public.experiments for each row execute function public.enforce_experiment_limit();
alter table public.experiments enable row level security;
alter table public.experiment_logs enable row level security;
drop policy if exists "Users can read own experiments" on public.experiments;
create policy "Users can read own experiments" on public.experiments for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create own experiments" on public.experiments;
create policy "Users can create own experiments" on public.experiments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update own experiments" on public.experiments;
create policy "Users can update own experiments" on public.experiments for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete own experiments" on public.experiments;
create policy "Users can delete own experiments" on public.experiments for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can read own logs" on public.experiment_logs;
create policy "Users can read own logs" on public.experiment_logs for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create own logs" on public.experiment_logs;
create policy "Users can create own logs" on public.experiment_logs for insert to authenticated with check (auth.uid() = user_id and exists (select 1 from public.experiments e where e.id = experiment_id and e.user_id = auth.uid()));
drop policy if exists "Users can update own logs" on public.experiment_logs;
create policy "Users can update own logs" on public.experiment_logs for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and exists (select 1 from public.experiments e where e.id = experiment_id and e.user_id = auth.uid()));
drop policy if exists "Users can delete own logs" on public.experiment_logs;
create policy "Users can delete own logs" on public.experiment_logs for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.experiments to authenticated;
grant select, insert, update, delete on public.experiment_logs to authenticated;
