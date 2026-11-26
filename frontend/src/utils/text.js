const ACENTOS = /[̀-ͯ]/g;

/**
 * Deixa o texto pronto para comparar na pesquisa:
 * sem acentos, minúsculo e só com letras e números.
 * "Mr. Mime" -> "mrmime", "Farfetch'd" -> "farfetchd".
 */
export function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(ACENTOS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** 25 -> "#025" */
export function formatarNumero(id) {
  return `#${String(id).padStart(3, "0")}`;
}

/**
 * Se a pesquisa for um número ("25", "025", "#025"), devolve o número.
 * Caso contrário, devolve null (a pesquisa é por nome).
 */
export function extrairNumero(busca) {
  const limpo = String(busca ?? "").trim().replace(/^#\s*/, "");
  return /^\d+$/.test(limpo) ? Number(limpo) : null;
}
