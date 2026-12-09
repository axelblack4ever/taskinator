-- Prueba transaccional. Solo en una base local desechable.
-- Requiere dos identidades sintéticas preexistentes con estos identificadores.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
insert into public.tasks (title, due_date)
values ('fixture-A', (now() at time zone 'UTC')::date);
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
insert into public.tasks (title, due_date)
values ('fixture-B', (now() at time zone 'UTC')::date);

do $$
declare touched integer;
begin
  if (select count(*) from public.tasks where title in ('fixture-A','fixture-B')) <> 1
     or not exists (select 1 from public.today_tasks where title = 'fixture-B')
     or exists (select 1 from public.today_tasks where title = 'fixture-A')
     or exists (select 1 from public.task_details where title = 'fixture-A')
     or not exists (select 1 from public.task_details where title = 'fixture-B') then
    raise exception 'La cuenta B no está aislada en tabla o vistas';
  end if;
  update public.tasks set description = 'Cambio válido' where title = 'fixture-B';
  get diagnostics touched = row_count;
  if touched <> 1 then raise exception 'B no puede editar su tarea'; end if;
  update public.tasks set description = 'No se debe aplicar' where title = 'fixture-A';
  get diagnostics touched = row_count;
  if touched <> 0 then raise exception 'B pudo editar la tarea de A'; end if;
  delete from public.tasks where title = 'fixture-A';
  get diagnostics touched = row_count;
  if touched <> 0 then raise exception 'B pudo borrar la tarea de A'; end if;
end $$;

select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$
begin
  if not exists (select 1 from public.tasks where title = 'fixture-A' and description is null)
     or exists (select 1 from public.tasks where title = 'fixture-B')
     or exists (select 1 from public.today_tasks where title = 'fixture-B')
     or exists (select 1 from public.task_details where title = 'fixture-B') then
    raise exception 'La cuenta A no está aislada en tabla o vistas';
  end if;
end $$;

reset role;
set local role anon;
do $$
begin
  if has_table_privilege('public.tasks', 'select')
      or has_table_privilege('public.today_tasks', 'select')
      or has_table_privilege('public.task_details', 'select') then
    raise exception 'La sesión anónima puede leer tareas';
  end if;
end $$;
rollback;
