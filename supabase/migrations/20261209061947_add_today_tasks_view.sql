create view public.today_tasks with (security_invoker = true) as
select td.*
from public.task_details td
where td.due_date = (now() at time zone 'UTC')::date;

revoke all on public.today_tasks from public, anon, authenticated;
grant select on public.today_tasks to authenticated;
notify pgrst, 'reload schema';
