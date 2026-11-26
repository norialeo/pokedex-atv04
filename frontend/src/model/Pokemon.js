import { pokemonArtworkUrl, pokemonSpriteUrl } from "../config/appConfig";
import { formatarNumero, normalizar } from "../utils/text";
import { createType, TYPELESS_ID } from "./PokemonType";

/** Os seis atributos, na ordem em que aparecem na tela. */
export const STATS = Object.freeze([
  { key: "hp", label: "HP", curto: "HP" },
  { key: "attack", label: "Ataque", curto: "Atq" },
  { key: "defense", label: "Defesa", curto: "Def" },
  { key: "specialAttack", label: "Ataque Especial", curto: "AtE" },
  { key: "specialDefense", label: "Defesa Especial", curto: "DfE" },
  { key: "speed", label: "Velocidade", curto: "Vel" },
]);

/**
 * Transforma um Pokémon do JSON num objeto pronto para a tela.
 * @param {object} raw item de pokedex-data.json -> pokemon
 * @param {Map<number, object>} tiposPorId tipos já criados com createType
 */
export function createPokemon(raw, tiposPorId) {
  const id = Number(raw.id);

  const tiposDoJson = Array.isArray(raw.types) ? raw.types : [];
  const types =
    tiposDoJson.length > 0
      ? tiposDoJson.map((t) => tiposPorId.get(Number(t.id)) ?? createType(t))
      : [tiposPorId.get(TYPELESS_ID) ?? createType({ id: TYPELESS_ID, name: "Typeless" })];

  const stats = {};
  for (const { key } of STATS) stats[key] = Number(raw.stats?.[key]) || 0;
  const total = STATS.reduce((soma, { key }) => soma + stats[key], 0);

  return Object.freeze({
    id,
    name: raw.name,
    numero: formatarNumero(id),
    types: Object.freeze(types),
    stats: Object.freeze(stats),
    total,
    nomeBusca: normalizar(raw.name),
    sprite: pokemonSpriteUrl(id),
    artwork: pokemonArtworkUrl(id),
  });
}
