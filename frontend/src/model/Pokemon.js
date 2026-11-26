import { pokemonArtworkUrl, pokemonSpriteUrl } from "../config/appConfig";
import { formatarNumero, normalizar } from "../utils/text";
import { createType, TYPELESS_ID, TYPELESS_NAME } from "./PokemonType";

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
 * Transforma um documento da API num objeto pronto para a tela.
 * @param {object} raw item de GET /api/pokemons:
 *   { id, name, hp, attack, defense, specialAttack, specialDefense, speed, types: ["Grass", "Poison"] }
 * @param {Map<string, object>} tiposPorNome tipos já criados com createType, pelo nome em inglês
 */
export function createPokemon(raw, tiposPorNome) {
  const id = Number(raw.id);

  const nomesDosTipos = Array.isArray(raw.types) ? raw.types : [];
  const types =
    nomesDosTipos.length > 0
      ? nomesDosTipos.map((nome) => tiposPorNome.get(nome) ?? createType({ id: -1, name: nome }))
      : [tiposPorNome.get(TYPELESS_NAME) ?? createType({ id: TYPELESS_ID, name: TYPELESS_NAME })];

  const stats = {};
  for (const { key } of STATS) stats[key] = Number(raw[key]) || 0;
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

/** Objeto da tela -> corpo do POST/PUT da API. */
export function toPokemonRequest({ id, name, stats, types }) {
  return {
    id: id ?? null,
    name: name.trim(),
    ...stats,
    types: types.filter((nome) => nome && nome !== TYPELESS_NAME),
  };
}
