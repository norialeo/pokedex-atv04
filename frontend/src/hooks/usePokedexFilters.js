import { useCallback, useMemo, useState } from "react";
import { countByType, filterPokemon, SORT_OPTIONS, sortPokemon } from "../services/pokedexService";

const ORDEM_PADRAO = { campo: "id", direcao: "asc" };

/**
 * Guarda só a pesquisa, o tipo e a ordem.
 * A lista exibida é derivada (useMemo) da lista base recebida.
 */
export function usePokedexFilters(base) {
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState(null);
  const [ordem, setOrdem] = useState(ORDEM_PADRAO);

  const lista = useMemo(() => sortPokemon(filterPokemon(base, { busca, tipo }), ordem), [base, busca, tipo, ordem]);

  const contagemPorTipo = useMemo(() => countByType(base), [base]);

  /** Clicar no tipo já selecionado tira o filtro. */
  const alternarTipo = useCallback((id) => setTipo((atual) => (atual === id ? null : id)), []);

  /** Ao trocar o campo, usa a direção padrão dele (atributos começam do maior). */
  const ordenarPor = useCallback((campo) => {
    const opcao = SORT_OPTIONS.find((o) => o.value === campo);
    setOrdem({ campo, direcao: opcao?.direcao ?? "asc" });
  }, []);

  const inverterDirecao = useCallback(() => {
    setOrdem((atual) => ({ ...atual, direcao: atual.direcao === "asc" ? "desc" : "asc" }));
  }, []);

  const limpar = useCallback(() => {
    setBusca("");
    setTipo(null);
  }, []);

  return {
    busca,
    setBusca,
    tipo,
    setTipo,
    alternarTipo,
    ordem,
    ordenarPor,
    inverterDirecao,
    limpar,
    filtrando: busca.trim() !== "" || tipo !== null,
    lista,
    contagemPorTipo,
  };
}
