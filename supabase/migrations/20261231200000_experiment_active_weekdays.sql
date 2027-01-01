-- Persist the weekdays on which an experiment is active.
-- Sunday = 0, Monday = 1, ... Saturday = 6.
-- Existing experiments default to all seven days to preserve their behavior.

alter table public.experiments
  add column if not exists active_days smallint[] not null
  default array[0,1,2,3,4,5,6]::smallint[];

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'experiments_active_days_valid'
      and conrelid = 'public.experiments'::regclass
  ) then
    alter table public.experiments
      add constraint experiments_active_days_valid
      check (
        cardinality(active_days) between 1 and 7
        and active_days <@ array[0,1,2,3,4,5,6]::smallint[]
      );
  end if;
end $$;

notify pgrst, 'reload schema';
