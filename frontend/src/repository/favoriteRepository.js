import { supabase } from "../config/supabaseClient";

// Acesso ao banco. A tabela favorites fica fechada para o navegador:
// só as duas funções abaixo (supabase_favorites.sql) podem ser chamadas.

function garantirCliente() {
  if (!supabase) throw new Error("Supabase não configurado (.env.local).");
  return supabase;
}

/**
 * select * from list_my_favorites('<uuid>')
 * @returns {Promise<Array<{ pokemon_id: number, created_at: string }>>}
 */
export async function listFavorites(ownerToken) {
  const { data, error } = await garantirCliente().rpc("list_my_favorites", {
    p_owner_token: ownerToken,
  });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/**
 * select toggle_favorite('<uuid>', 25)
 * @returns {Promise<boolean>} true = agora é favorito; false = deixou de ser
 */
export async function toggleFavorite(ownerToken, pokemonId) {
  const { data, error } = await garantirCliente().rpc("toggle_favorite", {
    p_owner_token: ownerToken,
    p_pokemon_id: pokemonId,
  });
  if (error) throw new Error(error.message);
  return data === true;
}
