import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createPokemon,
  deletePokemon,
  listPokemons,
  listTrainers,
  listTypes,
  updatePokemon,
} from "../repository/pokedexRepository";
import { createCatalog } from "../services/pokedexService";

const VAZIO = { types: [], pokemons: [], trainers: [] };

async function buscarTudo() {
  const [types, pokemons, trainers] = await Promise.all([listTypes(), listPokemons(), listTrainers()]);
  return { types, pokemons, trainers };
}

/**
 * Dados da Pokédex vindos da API (React -> Spring Boot -> MongoDB).
 *
 * status: "carregando" (primeira carga) | "ok" | "erro"
 * Depois de cadastrar, editar ou excluir, os dados são buscados de novo,
 * em segundo plano, para a tela refletir exatamente o que ficou no MongoDB
 * (a exclusão também tira o Pokémon dos times dos treinadores).
 */
export function usePokedex() {
  const [dados, setDados] = useState(VAZIO);
  const [status, setStatus] = useState("carregando");
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    buscarTudo()
      .then((novos) => {
        if (!ativo) return;
        setDados(novos);
        setStatus("ok");
        setErro(null);
      })
      .catch((e) => {
        if (!ativo) return;
        setErro(e.message);
        setStatus("erro");
      });
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  const catalogo = useMemo(() => createCatalog(dados), [dados]);

  const recarregar = useCallback(() => {
    setStatus("carregando");
    setTentativa((n) => n + 1);
  }, []);

  /** Busca tudo de novo sem voltar para "carregando" (a tela não pisca). */
  const sincronizar = useCallback(async () => {
    const novos = await buscarTudo();
    setDados(novos);
    return novos;
  }, []);

  /** Cadastra (id ausente) ou atualiza. Devolve o documento salvo pela API. */
  const salvar = useCallback(
    async (corpo, idExistente = null) => {
      const salvo = idExistente === null ? await createPokemon(corpo) : await updatePokemon(idExistente, corpo);
      await sincronizar();
      return salvo;
    },
    [sincronizar],
  );

  const excluir = useCallback(
    async (id) => {
      await deletePokemon(id);
      await sincronizar();
    },
    [sincronizar],
  );

  return { status, erro, catalogo, recarregar, salvar, excluir };
}
