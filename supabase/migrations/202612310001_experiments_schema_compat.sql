-- Compatibility migration for existing TryFirst databases.
-- Safe additive change: preserves all existing experiment rows.
alter table public.experiments
  add column if not exists behavior_type text not null default 'start';

alter table public.experiments
  add column if not exists description text not null default '',
  add column if not exists reason text not null default '',
  add column if not exists goal text not null default '',
  add column if not exists daily_question text not null default 'Maanta sidee ayay tijaabadaadu kuu ahayd?';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.experiments'::regclass
      and conname = 'experiments_behavior_type_check'
  ) then
    alter table public.experiments
      add constraint experiments_behavior_type_check
      check (behavior_type in ('start','stop','reduce','test'));
  end if;
end $$;

notify pgrst, 'reload schema';
