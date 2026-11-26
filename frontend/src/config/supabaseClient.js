import { createClient } from "@supabase/supabase-js";

const url = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const chave = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** Valores do .env.example (ou vazios) contam como "não configurado". */
function pareceExemplo(valor) {
  return valor === "" || valor.includes("<") || valor.includes("xxxx") || valor.includes("seu-projeto");
}

function urlValida(valor) {
  try {
    const { protocol } = new URL(valor);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

/** true quando há URL e chave publicável de verdade no .env.local. */
export const isSupabaseConfigured = !pareceExemplo(url) && !pareceExemplo(chave) && urlValida(url);

/**
 * Cliente do Supabase (ou null quando não configurado).
 * Não há login: a sessão de autenticação fica desligada.
 */
export const supabase = isSupabaseConfigured
  ? createClient(url, chave, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null;
