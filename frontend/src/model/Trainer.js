import { TRAINER_SPRITES, trainerSpriteUrl } from "../config/appConfig";
import { normalizar } from "../utils/text";

function iniciaisDe(nome) {
  const palavras = nome.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return "?";
  if (palavras.length === 1) return palavras[0][0].toUpperCase();
  return (palavras[0][0] + palavras.at(-1)[0]).toUpperCase();
}

/**
 * Treinador pronto para a tela, com o time já resolvido em objetos Pokémon.
 * A ordem e as repetições do time (ex.: três Venonat do Koga) são mantidas.
 * @param {object} raw item de GET /api/trainers: { id, name, badges, pokemonIds }
 * @param {(id: number) => object | null} buscarPokemon
 */
export function createTrainer(raw, buscarPokemon) {
  const ids = Array.isArray(raw.pokemonIds) ? raw.pokemonIds : [];
  const time = ids.map((id) => buscarPokemon(Number(id))).filter(Boolean);
  const arquivos = TRAINER_SPRITES[raw.name] ?? [normalizar(raw.name)];

  return Object.freeze({
    id: Number(raw.id),
    name: raw.name,
    badges: Number(raw.badges) || 0,
    time: Object.freeze(time),
    pokemonIds: Object.freeze(time.map((p) => p.id)),
    sprites: Object.freeze(arquivos.map(trainerSpriteUrl)),
    iniciais: iniciaisDe(raw.name),
  });
}
