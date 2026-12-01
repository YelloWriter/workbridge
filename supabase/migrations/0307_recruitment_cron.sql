-- Member 3: database-side expiry; independent of site traffic and Vercel's daily job.
-- Requires 0306. Run as the database owner in the shared project's SQL Editor.
begin;
create extension if not exists pg_cron;
select cron.schedule(
  'workbridge-close-due-projects', '* * * * *',
  'select public.close_due_projects();'
);
commit;
