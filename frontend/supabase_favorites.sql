-- =====================================================================
-- Pokédex: favoritos no Supabase
-- Cole tudo no SQL Editor do Supabase e clique em Run.
-- Pode ser executado mais de uma vez.
-- =====================================================================

-- 1) Tabela -------------------------------------------------------------
create table if not exists public.favorites (
  owner_token uuid        not null,
  pokemon_id  smallint    not null
              constraint favorites_pokemon_id_range check (pokemon_id between 1 and 151),
  created_at  timestamptz not null default now(),
  constraint favorites_pkey primary key (owner_token, pokemon_id)
);

comment on table public.favorites is 'Pokémon favoritos de cada navegador (owner_token).';

-- 2) Segurança: RLS ligado e nenhum acesso direto à tabela ---------------
-- Sem policies, o RLS nega tudo para anon/authenticated.
-- O revoke tira até a permissão de tentar (permission denied).
alter table public.favorites enable row level security;
revoke all on table public.favorites from anon, authenticated;

-- 3) Funções (as únicas portas de entrada) --------------------------------

-- Lista os favoritos de um owner_token.
create or replace function public.list_my_favorites(p_owner_token uuid)
returns table (pokemon_id smallint, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select f.pokemon_id, f.created_at
  from public.favorites as f
  where f.owner_token = p_owner_token
  order by f.created_at;
$$;

-- Se já é favorito, apaga e devolve false. Senão, insere e devolve true.
-- IDs fora de 1..151 são barrados pela check constraint da tabela.
create or replace function public.toggle_favorite(p_owner_token uuid, p_pokemon_id integer)
returns boolean
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  apagados integer;
begin
  if p_owner_token is null or p_pokemon_id is null then
    raise exception 'owner_token e pokemon_id são obrigatórios';
  end if;

  delete from public.favorites
  where owner_token = p_owner_token
    and pokemon_id = p_pokemon_id;

  get diagnostics apagados = row_count;
  if apagados > 0 then
    return false;
  end if;

  insert into public.favorites (owner_token, pokemon_id)
  values (p_owner_token, p_pokemon_id)
  on conflict (owner_token, pokemon_id) do nothing;

  return true;
end;
$$;

-- 4) Permissões: só as duas funções, só para anon e authenticated ---------
revoke all on function public.list_my_favorites(uuid) from public, anon, authenticated;
revoke all on function public.toggle_favorite(uuid, integer) from public, anon, authenticated;

grant execute on function public.list_my_favorites(uuid) to anon, authenticated;
grant execute on function public.toggle_favorite(uuid, integer) to anon, authenticated;

-- 5) Atualiza o cache da Data API para ela enxergar as funções na hora -----
notify pgrst, 'reload schema';
