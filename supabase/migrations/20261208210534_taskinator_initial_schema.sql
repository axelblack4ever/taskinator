-- Empty Taskinator database: only shared application catalogs are seeded.
begin;

create table public.categories (
  id integer primary key,
  name text not null unique,
  color text not null
);

create table public.tags (
  id integer primary key,
  name text not null unique
);

create table public.tasks (
  id integer generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (btrim(title) <> ''),
  description text,
  completed boolean not null default false,
  due_date date,
  priority smallint not null default 0 check (priority between 0 and 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  category_id integer references public.categories(id),
  task_type text check (task_type in ('deep_work', 'impulse', 'maintenance')),
  is_important boolean not null default false,
  is_frog boolean not null default false,
  tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags) = 'array'),
  completed_at timestamptz,
  relation_category text
);

create index tasks_user_due_date_idx on public.tasks (user_id, due_date);
create index tasks_user_category_idx on public.tasks (user_id, category_id);

alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.tasks enable row level security;

create policy categories_read_catalog on public.categories for select to authenticated using (true);
create policy tags_read_catalog on public.tags for select to authenticated using (true);
create policy tasks_own_rows on public.tasks for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create view public.task_details with (security_invoker = true) as
select t.*,
       c.name as category_name,
       c.color as category_color,
       case when c.id is not null then jsonb_build_object('id', c.id, 'name', c.name, 'color', c.color) end as category,
       (t.due_date is not null and t.due_date < current_date and not t.completed) as is_overdue
from public.tasks t
left join public.categories c on c.id = t.category_id;

revoke all on table public.categories, public.tags, public.tasks, public.task_details from public, anon, authenticated;
grant select on table public.categories, public.tags, public.task_details to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;
revoke all on sequence public.tasks_id_seq from public, anon, authenticated;
grant usage on sequence public.tasks_id_seq to authenticated;

insert into public.categories (id, name, color) values
  (1, 'Personal', '#FF5733'), (2, 'Trabajo', '#33A1FF'), (3, 'Estudios', '#33FF57'),
  (4, 'Familia', '#8A33FF'), (5, 'Amigos', '#FF33A8'), (6, 'Pareja', '#FF3355');
insert into public.tags (id, name) values
  (1, 'salud'), (2, 'finanzas'), (3, 'relaciones'), (4, 'desarrollo_personal'), (5, 'trabajo');

commit;
