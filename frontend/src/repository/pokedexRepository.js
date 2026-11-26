import { API_URL } from "../config/appConfig";

/**
 * Erro devolvido pela API (ou de rede).
 * status = 0 quando o backend não respondeu.
 * campos = erros por campo, ex.: { hp: "deve ser no máximo 255" }.
 */
export class ApiError extends Error {
  constructor(mensagem, status = 0, campos = {}) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
    this.campos = campos;
  }
}

async function requisitar(caminho, { method = "GET", body } = {}) {
  const opcoes = { method };
  if (body !== undefined) {
    opcoes.headers = { "Content-Type": "application/json" };
    opcoes.body = JSON.stringify(body);
  }

  let resposta;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, opcoes);
  } catch {
    throw new ApiError(`Sem resposta da API em ${API_URL}. O backend Spring Boot está rodando?`);
  }

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ApiError(dados?.message ?? `Erro ${resposta.status} na API.`, resposta.status, dados?.fields ?? {});
  }
  return dados;
}

// ---------- Pokémon ----------
export const listPokemons = () => requisitar("/pokemons");
export const getPokemon = (id) => requisitar(`/pokemons/${id}`);
export const createPokemon = (dados) => requisitar("/pokemons", { method: "POST", body: dados });
export const updatePokemon = (id, dados) => requisitar(`/pokemons/${id}`, { method: "PUT", body: dados });
export const deletePokemon = (id) => requisitar(`/pokemons/${id}`, { method: "DELETE" });

// ---------- Tipos e treinadores ----------
export const listTypes = () => requisitar("/types");
export const listTrainers = () => requisitar("/trainers");
