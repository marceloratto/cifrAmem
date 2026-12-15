-- Matarello — sincronização entre aparelhos (Supabase)
-- Cole tudo no SQL Editor do Supabase e toque em Run. Pode rodar mais de uma vez sem problema.
-- Cada pessoa só vê e altera as próprias receitas (Row Level Security).

create sequence if not exists public.matarello_seq;

create table if not exists public.matarello_items (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('recipe', 'tip', 'meta')),
  id         text not null,
  data       jsonb,
  deleted    boolean not null default false,
  seq        bigint not null default nextval('public.matarello_seq'),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);
create index if not exists matarello_items_seq on public.matarello_items (user_id, seq);

alter table public.matarello_items enable row level security;

drop policy if exists "matarello_select" on public.matarello_items;
drop policy if exists "matarello_insert" on public.matarello_items;
drop policy if exists "matarello_update" on public.matarello_items;
drop policy if exists "matarello_delete" on public.matarello_items;
create policy "matarello_select" on public.matarello_items for select to authenticated using ((select auth.uid()) = user_id);
create policy "matarello_insert" on public.matarello_items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "matarello_update" on public.matarello_items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "matarello_delete" on public.matarello_items for delete to authenticated using ((select auth.uid()) = user_id);

-- Cada gravação recebe um número novo e crescente: é assim que os aparelhos sabem o que mudou.
create or replace function public.matarello_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.seq := nextval('public.matarello_seq');
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists matarello_touch on public.matarello_items;
create trigger matarello_touch before insert or update on public.matarello_items
  for each row execute function public.matarello_touch();

revoke all on public.matarello_items from anon;
grant select, insert, update, delete on public.matarello_items to authenticated;
grant usage, select on sequence public.matarello_seq to authenticated;
