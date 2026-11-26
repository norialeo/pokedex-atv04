import dados from "../data/pokedex-data.json";
import { createPokemon, STATS } from "../model/Pokemon";
import { createType } from "../model/PokemonType";
import { createTrainer } from "../model/Trainer";
import { extrairNumero, normalizar } from "../utils/text";

// O JSON é transformado uma única vez, quando o módulo é carregado.

const tipos = dados.types.map(createType);
const tiposPorId = new Map(tipos.map((t) => [t.id, t]));

const todos = Object.freeze(dados.pokemon.map((p) => createPokemon(p, tiposPorId)).sort((a, b) => a.id - b.id));
const porId = new Map(todos.map((p) => [p.id, p]));

const treinadores = Object.freeze(dados.trainers.map((t) => createTrainer(t, (id) => porId.get(id) ?? null)));

/** Só os tipos usados por algum Pokémon, na ordem do JSON. */
const tiposDisponiveis = Object.freeze(tipos.filter((tipo) => todos.some((p) => temTipo(p, tipo.id))));

const STAT_KEYS = new Set(STATS.map((s) => s.key));

function temTipo(pokemon, tipoId) {
  return pokemon.types.some((t) => t.id === tipoId);
}

function valorDe(pokemon, campo) {
  return campo === "total" ? pokemon.total : pokemon.stats[campo];
}

/** Opções de ordenação. Atributos e total começam do maior. */
export const SORT_OPTIONS = Object.freeze([
  { value: "id", label: "Número", direcao: "asc" },
  { value: "name", label: "Nome", direcao: "asc" },
  ...STATS.map((s) => ({ value: s.key, label: s.label, direcao: "desc" })),
  { value: "total", label: "Total", direcao: "desc" },
]);

/** Os 151 Pokémon, ordenados por número. */
export function getAllPokemon() {
  return todos;
}

export function getPokemonById(id) {
  return porId.get(Number(id)) ?? null;
}

export function getTrainers() {
  return treinadores;
}

/** Treinadores que têm o Pokémon no time. */
export function getTrainersOf(pokemonId) {
  return treinadores.filter((t) => t.pokemonIds.includes(pokemonId));
}

/** Tipos que aparecem no filtro. */
export function getAvailableTypes() {
  return tiposDisponiveis;
}

/** Todos os Pokémon que têm o tipo (em qualquer posição), por número. */
export function getPokemonOfType(tipoId) {
  return todos.filter((p) => temTipo(p, tipoId));
}

/** Quantos Pokémon da lista têm cada tipo: Map(tipoId -> quantidade). */
export function countByType(lista) {
  const contagem = new Map();
  for (const pokemon of lista) {
    for (const tipo of pokemon.types) contagem.set(tipo.id, (contagem.get(tipo.id) ?? 0) + 1);
  }
  return contagem;
}

/**
 * Pesquisa e filtro por tipo.
 * - busca numérica ("25", "025", "#025"): ID exato;
 * - busca por texto: o nome contém o termo (sem acento, maiúsculas e pontuação);
 * - tipo: ID do tipo, ou null para todos.
 */
export function filterPokemon(lista, { busca = "", tipo = null } = {}) {
  const numero = extrairNumero(busca);
  const termo = numero === null ? normalizar(busca) : "";

  return lista.filter((pokemon) => {
    if (tipo !== null && !temTipo(pokemon, tipo)) return false;
    if (numero !== null) return pokemon.id === numero;
    return termo === "" || pokemon.nomeBusca.includes(termo);
  });
}

const collator = new Intl.Collator("pt-BR", { sensitivity: "base" });

/**
 * Devolve uma nova lista ordenada (a original não é alterada).
 * Empates são desempatados pelo número do Pokémon.
 */
export function sortPokemon(lista, { campo = "id", direcao = "asc" } = {}) {
  const sinal = direcao === "desc" ? -1 : 1;

  return [...lista].sort((a, b) => {
    let diferenca;
    if (campo === "name") diferenca = collator.compare(a.name, b.name);
    else if (campo === "total" || STAT_KEYS.has(campo)) diferenca = valorDe(a, campo) - valorDe(b, campo);
    else diferenca = a.id - b.id;

    return diferenca !== 0 ? diferenca * sinal : a.id - b.id;
  });
}

/** Posição do atributo entre os 151 (1 = maior valor). Empates dividem a posição. */
export function getStatRank(pokemon, campo) {
  const valor = valorDe(pokemon, campo);
  let maiores = 0;
  for (const outro of todos) if (valorDe(outro, campo) > valor) maiores++;
  return maiores + 1;
}

/**
 * Ponto forte: o atributo de maior valor do Pokémon e a posição dele entre os 151.
 * Se dois atributos tiverem o mesmo valor, vence o de melhor posição.
 */
export function getBestStat(pokemon) {
  let melhor = null;
  for (const stat of STATS) {
    const valor = pokemon.stats[stat.key];
    const posicao = getStatRank(pokemon, stat.key);
    if (!melhor || valor > melhor.valor || (valor === melhor.valor && posicao < melhor.posicao)) {
      melhor = { ...stat, valor, posicao };
    }
  }
  return melhor;
}

/** Outros Pokémon que têm o tipo principal deste Pokémon. */
export function getSameTypePokemon(pokemon) {
  const principal = pokemon.types[0];
  return todos.filter((p) => p.id !== pokemon.id && temTipo(p, principal.id));
}
