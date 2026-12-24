-- Public rooms only. Private correspondence uses a separate table.
create extension if not exists pg_cron;
select cron.schedule('draconia-public-speech-7d','17 * * * *',
  $$delete from roads.speech where posted < now() - interval '7 days'$$);
