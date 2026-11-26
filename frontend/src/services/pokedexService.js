import { createPokemon, STATS } from "../model/Pokemon";
import { createType, TYPELESS_ID } from "../model/PokemonType";
import { createTrainer } from "../model/Trainer";
import { extrairNumero, normalizar } from "../utils/text";

// Os dados vêm da API (Spring Boot + MongoDB). createCatalog transforma as respostas
// uma única vez em objetos prontos para a tela, com as consultas que a interface usa.

const STAT_KEYS = new Set(STATS.map((s) => s.key));

function temTipo(pokemon, tipoId) {
  return pokemon.types.some((t) => t.id === tipoId);
}

function valorDe(pokemon, campo) {
  return campo === "total" ? pokemon.total : pokemon.stats[campo];
}

/**
 * Catálogo imutável montado a partir das respostas da API.
 * @param {{ types: object[], pokemons: object[], trainers: object[] }} dados
 */
export function createCatalog({ types = [], pokemons = [], trainers = [] } = {}) {
  const tipos = types.map(createType).sort((a, b) => a.id - b.id);
  const tiposPorNome = new Map(tipos.map((t) => [t.name, t]));

  const todos = Object.freeze(pokemons.map((p) => createPokemon(p, tiposPorNome)).sort((a, b) => a.id - b.id));
  const porId = new Map(todos.map((p) => [p.id, p]));

  const treinadores = Object.freeze(trainers.map((t) => createTrainer(t, (id) => porId.get(id) ?? null)));

  /** Só os tipos usados por algum Pokémon (para o filtro). */
  const tiposDisponiveis = Object.freeze(tipos.filter((tipo) => todos.some((p) => temTipo(p, tipo.id))));

  /** Tipos que podem ser escolhidos no formulário (todos, menos "Sem tipo"). */
  const tiposCadastraveis = Object.freeze(tipos.filter((tipo) => tipo.id !== TYPELESS_ID));

  function getStatRank(pokemon, campo) {
    const valor = valorDe(pokemon, campo);
    let maiores = 0;
    for (const outro of todos) if (valorDe(outro, campo) > valor) maiores++;
    return maiores + 1;
  }

  return Object.freeze({
    /** Todos os Pokémon, ordenados por número. */
    pokemon: todos,
    total: todos.length,
    trainers: treinadores,
    types: tiposDisponiveis,
    typeOptions: tiposCadastraveis,

    getPokemonById: (id) => porId.get(Number(id)) ?? null,

    /** Treinadores que têm o Pokémon no time. */
    getTrainersOf: (pokemonId) => treinadores.filter((t) => t.pokemonIds.includes(pokemonId)),

    /** Todos os Pokémon que têm o tipo (em qualquer posição), por número. */
    getPokemonOfType: (tipoId) => todos.filter((p) => temTipo(p, tipoId)),

    /** Posição do atributo entre todos (1 = maior valor). Empates dividem a posição. */
    getStatRank,

    /**
     * Ponto forte: o atributo de maior valor do Pokémon e a posição dele entre todos.
     * Se dois atributos tiverem o mesmo valor, vence o de melhor posição.
     */
    getBestStat(pokemon) {
      let melhor = null;
      for (const stat of STATS) {
        const valor = pokemon.stats[stat.key];
        const posicao = getStatRank(pokemon, stat.key);
        if (!melhor || valor > melhor.valor || (valor === melhor.valor && posicao < melhor.posicao)) {
          melhor = { ...stat, valor, posicao };
        }
      }
      return melhor;
    },

    /** Outros Pokémon que têm o tipo principal deste Pokémon. */
    getSameTypePokemon(pokemon) {
      const principal = pokemon.types[0];
      return todos.filter((p) => p.id !== pokemon.id && temTipo(p, principal.id));
    },
  });
}

/** Opções de ordenação. Atributos e total começam do maior. */
export const SORT_OPTIONS = Object.freeze([
  { value: "id", label: "Número", direcao: "asc" },
  { value: "name", label: "Nome", direcao: "asc" },
  ...STATS.map((s) => ({ value: s.key, label: s.label, direcao: "desc" })),
  { value: "total", label: "Total", direcao: "desc" },
]);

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
