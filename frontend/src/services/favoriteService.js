import { TOTAL_POKEMON } from "../config/appConfig";
import { isSupabaseConfigured } from "../config/supabaseClient";
import { listFavorites, toggleFavorite } from "../repository/favoriteRepository";
import { getOwnerToken } from "../utils/storage";

/** Favoritos só funcionam com o Supabase configurado. */
export const favoritesEnabled = isSupabaseConfigured;

/** Todos os favoritos deste navegador, numa única consulta. */
export async function getFavoriteIds() {
  const linhas = await listFavorites(getOwnerToken());
  return new Set(linhas.map((linha) => Number(linha.pokemon_id)));
}

/**
 * Alterna o favorito. Devolve o novo estado (true = agora é favorito).
 */
export async function toggle(pokemonId) {
  const id = Number(pokemonId);
  if (!Number.isInteger(id) || id < 1 || id > TOTAL_POKEMON) {
    throw new Error(`ID de Pokémon inválido: ${pokemonId}`);
  }
  return toggleFavorite(getOwnerToken(), id);
}
