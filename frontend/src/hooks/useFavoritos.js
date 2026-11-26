import { useCallback, useEffect, useRef, useState } from "react";
import { favoritesEnabled, getFavoriteIds, toggle as toggleFavorito } from "../services/favoriteService";

function mensagemDe(erro) {
  const texto = erro instanceof Error ? erro.message : String(erro);
  if (/failed to fetch|networkerror|load failed/i.test(texto)) {
    return "sem resposta do Supabase (projeto pausado, URL errada ou sem internet)";
  }
  return texto;
}

/**
 * Favoritos deste navegador, guardados no Supabase.
 *
 * status (usado pelo LED e pela barra de status):
 * - "desativado": Supabase não configurado
 * - "sincronizando": carregando ou esperando o toggle responder
 * - "erro": a última operação falhou
 * - "ok": tudo salvo
 */
export function useFavoritos() {
  const [ids, setIds] = useState(() => new Set());
  const [carregado, setCarregado] = useState(false);
  const [carregando, setCarregando] = useState(favoritesEnabled);
  const [erroCarga, setErroCarga] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [pendentes, setPendentes] = useState(() => new Set());
  const [tentativa, setTentativa] = useState(0);
  const pendentesRef = useRef(new Set());

  useEffect(() => {
    if (!favoritesEnabled) return undefined;
    let ativo = true;

    getFavoriteIds()
      .then((lista) => {
        if (!ativo) return;
        setIds(lista);
        setCarregado(true);
        setErroCarga(null);
      })
      .catch((erro) => {
        if (ativo) setErroCarga(mensagemDe(erro));
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const toggle = useCallback(async (pokemonId) => {
    if (!favoritesEnabled || pendentesRef.current.has(pokemonId)) return;

    pendentesRef.current.add(pokemonId);
    setPendentes(new Set(pendentesRef.current));
    try {
      const agoraFavorito = await toggleFavorito(pokemonId);
      setIds((atual) => {
        const novo = new Set(atual);
        if (agoraFavorito) novo.add(pokemonId);
        else novo.delete(pokemonId);
        return novo;
      });
      setErroAcao(null);
    } catch (erro) {
      setErroAcao(mensagemDe(erro));
    } finally {
      pendentesRef.current.delete(pokemonId);
      setPendentes(new Set(pendentesRef.current));
    }
  }, []);

  const recarregar = useCallback(() => {
    if (!favoritesEnabled) return;
    setErroCarga(null);
    setErroAcao(null);
    setCarregando(true);
    setTentativa((n) => n + 1);
  }, []);

  const erro = erroAcao ?? erroCarga;
  let status = "ok";
  if (!favoritesEnabled) status = "desativado";
  else if (carregando || pendentes.size > 0) status = "sincronizando";
  else if (erro) status = "erro";

  return {
    enabled: favoritesEnabled,
    ids,
    carregado,
    pendentes,
    status,
    erro,
    toggle,
    recarregar,
  };
}
