-- Prova as regras de acesso. Roda em transação e desfaz tudo no fim.
begin;
insert into auth.users (id) values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
insert into auth.identities (provider_id, user_id, provider, identity_data) values
  ('199400982', '00000000-0000-0000-0000-00000000000a', 'github', '{"sub":"199400982"}'),
  ('1', '00000000-0000-0000-0000-00000000000b', 'github', '{"sub":"1"}');
insert into public.notes (id, body) values ('teste', 'segredo');
insert into public.private_content (key, value) values ('teste', '"segredo"');
insert into public.day_progress (day) values ('2027-12-30');

create function pg_temp.attempt(q text) returns text language plpgsql as $$
declare n int;
begin
  execute q; get diagnostics n = row_count; return n::text;
exception when others then return sqlstate;
end $$;
create temp table result (who text, what text, got text, want text);
grant all on result to anon, authenticated;

create function pg_temp.check_role(who text, owner boolean) returns void language plpgsql as $$
declare denied text := case when who = 'visitante' then '42501' end;
begin
  insert into result values
    (who, 'lê progresso', pg_temp.attempt('select 1 from public.day_progress where day = ''2027-12-30'''), '1'),
    (who, 'lê anotação', pg_temp.attempt('select 1 from public.notes where id = ''teste'''), coalesce(denied, case when owner then '1' else '0' end)),
    (who, 'lê privado', pg_temp.attempt('select 1 from public.private_content where key = ''teste'''), coalesce(denied, case when owner then '1' else '0' end)),
    (who, 'marca dia', pg_temp.attempt('insert into public.day_progress (day) values (''2027-12-31'')'), case when owner then '1' else '42501' end),
    (who, 'marca meta', pg_temp.attempt('insert into public.goal_progress (goal_id) values (''teste'')'), case when owner then '1' else '42501' end),
    (who, 'edita anotação', pg_temp.attempt('update public.notes set body = ''x'' where id = ''teste'''), coalesce(denied, case when owner then '1' else '0' end)),
    (who, 'cria anotação', pg_temp.attempt('insert into public.notes (id, body) values (''teste2'', ''x'')'), case when owner then '1' else '42501' end),
    (who, 'altera privado', pg_temp.attempt('update public.private_content set value = ''1'''), '42501'),
    (who, 'desmarca dia', pg_temp.attempt('delete from public.day_progress where day = ''2027-12-30'''), coalesce(denied, case when owner then '1' else '0' end));
end $$;

set local role anon;
select pg_temp.check_role('visitante', false);
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);
set local role authenticated;
select pg_temp.check_role('outra conta', false);
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);
set local role authenticated;
select pg_temp.check_role('dono', true);
reset role;

select who, what, got, want, got = want as ok from result;
rollback;
