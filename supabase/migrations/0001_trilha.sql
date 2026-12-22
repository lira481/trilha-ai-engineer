-- Trilha AI Engineer: progresso público, textos e anotações só do dono.
create schema if not exists private;

-- O dono é a conta do GitHub 199400982. O provider_id vem do GitHub e o usuário não consegue alterar.
create function private.is_owner() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.identities
    where user_id = (select auth.uid()) and provider = 'github' and provider_id = '199400982'
  );
$$;
revoke all on function private.is_owner() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_owner() to authenticated;

create table public.day_progress (
  day date primary key check (day between '2026-12-01' and '2027-12-31'),
  done_at timestamptz not null default now()
);
create table public.goal_progress (
  goal_id text primary key check (goal_id ~ '^[a-z0-9]{1,16}$'),
  done_at timestamptz not null default now()
);
create table public.notes (
  id text primary key check (char_length(id) <= 16),
  body text not null check (char_length(body) <= 20000),
  updated_at timestamptz not null default now()
);
create table public.private_content (
  key text primary key,
  value jsonb not null
);

alter table public.day_progress enable row level security;
alter table public.goal_progress enable row level security;
alter table public.notes enable row level security;
alter table public.private_content enable row level security;

-- Sem permissão herdada: cada papel recebe só o que usa.
revoke all on public.day_progress, public.goal_progress, public.notes, public.private_content from anon, authenticated;
grant select on public.day_progress, public.goal_progress to anon, authenticated;
grant insert, delete on public.day_progress, public.goal_progress to authenticated;
grant select, insert, update on public.notes to authenticated;
grant select on public.private_content to authenticated;

create policy "todos leem os dias" on public.day_progress for select to anon, authenticated using (true);
create policy "dono marca dias" on public.day_progress for insert to authenticated with check ((select private.is_owner()));
create policy "dono desmarca dias" on public.day_progress for delete to authenticated using ((select private.is_owner()));

create policy "todos leem as metas" on public.goal_progress for select to anon, authenticated using (true);
create policy "dono marca metas" on public.goal_progress for insert to authenticated with check ((select private.is_owner()));
create policy "dono desmarca metas" on public.goal_progress for delete to authenticated using ((select private.is_owner()));

create policy "dono lê anotações" on public.notes for select to authenticated using ((select private.is_owner()));
create policy "dono cria anotações" on public.notes for insert to authenticated with check ((select private.is_owner()));
create policy "dono edita anotações" on public.notes for update to authenticated using ((select private.is_owner())) with check ((select private.is_owner()));

create policy "dono lê o conteúdo privado" on public.private_content for select to authenticated using ((select private.is_owner()));
