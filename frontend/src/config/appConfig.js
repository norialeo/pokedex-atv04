// Configurações gerais da Pokédex.

/** Quantidade de Pokémon da primeira geração (IDs válidos: 1 a 151). */
export const TOTAL_POKEMON = 151;

/** Maior valor possível de um atributo base. As barras usam essa escala. */
export const STAT_MAX = 255;

/** Quantos Pokémon "Outros do tipo" mostra nos detalhes (no máximo). */
export const OTHERS_OF_TYPE_LIMIT = 8;

const SPRITES_BASE = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

/** Pixel art (sprites.front_default da PokéAPI). Usada nos cards e times. */
export const pokemonSpriteUrl = (id) => `${SPRITES_BASE}/${id}.png`;

/** Arte oficial (sprites.other["official-artwork"].front_default). Usada nos detalhes. */
export const pokemonArtworkUrl = (id) => `${SPRITES_BASE}/other/official-artwork/${id}.png`;

/** Sprites de treinadores do Pokémon Showdown (80 x 80 px). */
export const trainerSpriteUrl = (arquivo) => `https://play.pokemonshowdown.com/sprites/trainers/${arquivo}.png`;

/**
 * Nome do treinador no JSON -> arquivos do Showdown, em ordem de preferência.
 * O TrainerAvatar tenta um por um; se nenhum carregar, mostra as iniciais.
 */
export const TRAINER_SPRITES = {
  Ash: ["ash", "ash-capbackward", "red"],
  Brock: ["brock", "brock-gen3", "brock-gen1"],
  Misty: ["misty", "misty-gen3", "misty-gen1"],
  "Lt. Surge": ["ltsurge", "ltsurge-gen3", "ltsurge-gen1"],
  Erika: ["erika", "erika-gen3", "erika-gen1"],
  Koga: ["koga", "koga-gen3", "koga-gen1"],
  Sabrina: ["sabrina", "sabrina-gen3", "sabrina-gen1"],
  Blaine: ["blaine", "blaine-gen3", "blaine-gen1"],
  Giovanni: ["giovanni", "giovanni-gen3", "giovanni-gen1"],
  Gary: ["blue", "blue-gen3", "blue-gen1"],
  "Team Rocket": ["teamrocket", "rocketgrunt", "rocketgrunt-gen3"],
  Lance: ["lance", "lance-gen3", "lance-gen1"],
};

/** Chaves usadas no localStorage. */
export const STORAGE_KEYS = {
  ownerToken: "pokedex:owner-token",
  theme: "pokedex:theme",
};
