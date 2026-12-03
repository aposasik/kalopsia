do $migration$
begin
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    execute $job$
select cron.schedule('send-reminders-15m', '*/15 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'secret_key')),
    timeout_milliseconds := 15000   -- προεπιλογή μόνο 2000
  );
$$);
    $job$;
  end if;
end
$migration$;