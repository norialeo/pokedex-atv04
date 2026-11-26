import { STORAGE_KEYS } from "../config/appConfig";

// O localStorage pode falhar (aba anônima, cookies bloqueados...),
// então toda leitura e escrita passa por try/catch.

export function lerStorage(chave) {
  try {
    return window.localStorage.getItem(chave);
  } catch {
    return null;
  }
}

export function gravarStorage(chave, valor) {
  try {
    window.localStorage.setItem(chave, valor);
    return true;
  } catch {
    return false;
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** UUID v4 aleatório. randomUUID só existe em contexto seguro (https/localhost). */
function novoUuid() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

let tokenAtual = null;

/**
 * Identificador anônimo deste navegador, usado como "dono" dos favoritos.
 * É gerado na primeira visita e guardado no localStorage.
 */
export function getOwnerToken() {
  if (tokenAtual) return tokenAtual;

  const salvo = lerStorage(STORAGE_KEYS.ownerToken);
  if (salvo && UUID.test(salvo)) {
    tokenAtual = salvo;
  } else {
    tokenAtual = novoUuid();
    gravarStorage(STORAGE_KEYS.ownerToken, tokenAtual);
  }
  return tokenAtual;
}
