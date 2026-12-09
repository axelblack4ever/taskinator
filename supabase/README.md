# Taskinator: clean Supabase database

Apply the migrations in order to a **new** Supabase project. Do not apply the
initial migration to an existing Taskinator database. It creates private tasks,
read-only category and tag catalogs (matching the current UI), and the
`task_details` view. The second migration adds the read-only `today_tasks` view. Neither creates app users or copies data.

For a Vercel Preview of the migration branch, set `SUPABASE_URL` and
`SUPABASE_ANON_KEY` for that branch only. The latter is the public
publishable key (legacy name retained for the existing build); never use a
secret or service-role key. The existing `npm run build` injects these
values at build time. Do not copy the Preview variables to Production before
validating the cutover.

Validate sign-up or sign-in under the new Supabase Auth project, then create,
list, edit and delete a task. Check that a second user cannot read the first
user's task, including through `task_details` and `today_tasks`. Existing accounts do not
carry over; do not treat a successful build or an Auth error response as
proof that a real user can sign in.
