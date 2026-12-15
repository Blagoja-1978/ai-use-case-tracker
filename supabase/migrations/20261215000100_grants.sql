-- Grundrechte für eingeloggte Nutzer. Wer was darf, regeln RLS-Policies und Trigger.
grant usage on schema public to anon, authenticated;
grant select on public.departments to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.use_cases to authenticated;