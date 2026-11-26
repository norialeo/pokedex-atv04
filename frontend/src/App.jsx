import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AppHeader from "./components/AppHeader/AppHeader";
import EmptyState from "./components/EmptyState/EmptyState";
import FilterPanel from "./components/FilterPanel/FilterPanel";
import Icon from "./components/Icon/Icon";
import IntroCover from "./components/IntroCover/IntroCover";
import PokemonDetails from "./components/PokemonDetails/PokemonDetails";
import PokemonList from "./components/PokemonList/PokemonList";
import TrainerList from "./components/TrainerList/TrainerList";
import { useFavoritos } from "./hooks/useFavoritos";
import { usePokedexFilters } from "./hooks/usePokedexFilters";
import { useTheme } from "./hooks/useTheme";
import {
  getAllPokemon,
  getAvailableTypes,
  getPokemonById,
  getPokemonOfType,
  getTrainers,
} from "./services/pokedexService";
import "./App.css";

const TODOS = getAllPokemon();
const TODOS_IDS = TODOS.map((p) => p.id);
const TREINADORES = getTrainers();
const TIPOS = getAvailableTypes();
const PAINEL_ID = "painel-principal";

const CABECALHOS = {
  pokedex: { rotulo: "Catálogo", titulo: "Espécies" },
  favoritos: { rotulo: "Coleção pessoal", titulo: "Favoritos" },
  treinadores: { rotulo: "Registro", titulo: "Treinadores" },
};

export default function App() {
  const { tema, alternarTema } = useTheme();
  const favoritos = useFavoritos();

  // Capa: visivel -> saindo -> oculta; Fechar: entrando -> visivel
  const [capa, setCapa] = useState("visivel");
  const [revelando, setRevelando] = useState(false);
  const [sorteando, setSorteando] = useState(false);

  const [aba, setAba] = useState("pokedex");
  // Prancha aberta: a lista que a abriu (para Anterior/Próximo) e a posição nela.
  const [detalhe, setDetalhe] = useState(null);
  const [destaqueTreinador, setDestaqueTreinador] = useState(null);

  const abridorRef = useRef(null); // elemento que abriu a prancha (recebe o foco de volta)
  const conteudoRef = useRef(null);
  const atlasRef = useRef(null);

  const listaFavoritos = useMemo(() => TODOS.filter((p) => favoritos.ids.has(p.id)), [favoritos.ids]);
  const base = aba === "favoritos" ? listaFavoritos : TODOS;
  const filtros = usePokedexFilters(base);
  const idsNaTela = useMemo(() => filtros.lista.map((p) => p.id), [filtros.lista]);

  const atlasAberto = capa === "oculta";
  const detalheAberto = detalhe !== null;
  const pokemonAberto = detalhe ? getPokemonById(detalhe.ids[detalhe.indice]) : null;

  // ---------- capa ----------
  const mudarCapa = useCallback((nova) => {
    setCapa(nova);
    if (nova === "oculta") setRevelando(true);
  }, []);

  // Ao abrir o atlas, o foco vai para a prancha aberta ou para a seção ativa.
  useEffect(() => {
    if (!atlasAberto) return;
    const atlas = atlasRef.current;
    const alvo = atlas?.querySelector(".prancha__voltar") ?? atlas?.querySelector('[role="tab"][aria-selected="true"]');
    alvo?.focus({ preventScroll: true });
  }, [atlasAberto]);

  // ---------- prancha (detalhes) ----------
  const abrirDaLista = useCallback(
    (id, elemento) => {
      abridorRef.current = elemento;
      const indice = idsNaTela.indexOf(id);
      setDetalhe(indice >= 0 ? { ids: idsNaTela, indice } : { ids: [id], indice: 0 });
    },
    [idsNaTela],
  );

  const abrirDoTime = useCallback((treinador, indice, elemento) => {
    abridorRef.current = elemento;
    setDetalhe({ ids: treinador.pokemonIds, indice });
  }, []);

  const abrirDoTipo = useCallback((id, tipoId) => {
    const ids = getPokemonOfType(tipoId).map((p) => p.id);
    setDetalhe({ ids, indice: Math.max(0, ids.indexOf(id)) });
  }, []);

  const anterior = useCallback(() => {
    setDetalhe((atual) => (atual && atual.indice > 0 ? { ...atual, indice: atual.indice - 1 } : atual));
  }, []);

  const proximo = useCallback(() => {
    setDetalhe((atual) => (atual && atual.indice < atual.ids.length - 1 ? { ...atual, indice: atual.indice + 1 } : atual));
  }, []);

  const fecharDetalhe = useCallback(() => setDetalhe(null), []);

  // Ao fechar a prancha, o foco volta para quem a abriu.
  useEffect(() => {
    if (detalheAberto) return;
    const elemento = abridorRef.current;
    abridorRef.current = null;
    if (!elemento) return;
    if (elemento.isConnected) elemento.focus();
    else conteudoRef.current?.focus();
  }, [detalheAberto]);

  const trocarAba = useCallback((id) => {
    abridorRef.current = null; // o foco fica na aba clicada
    setDetalhe(null);
    setAba(id);
  }, []);

  const irParaTreinador = useCallback((treinadorId) => {
    abridorRef.current = null; // o foco vai para a linha do treinador (TrainerList)
    setDetalhe(null);
    setAba("treinadores");
    setDestaqueTreinador({ id: treinadorId, vez: Date.now() });
  }, []);

  const { setBusca, setTipo, limpar: limparFiltros } = filtros;
  const verTipoNaPokedex = useCallback(
    (tipoId) => {
      abridorRef.current = conteudoRef.current;
      setDetalhe(null);
      setAba("pokedex");
      setBusca("");
      setTipo(tipoId);
    },
    [setBusca, setTipo],
  );

  // ---------- ações do cabeçalho ----------
  const sortear = useCallback(
    (evento) => {
      const atual = detalhe ? detalhe.ids[detalhe.indice] : null;
      let indice;
      do {
        indice = Math.floor(Math.random() * TODOS_IDS.length);
      } while (TODOS_IDS[indice] === atual);

      if (!detalhe) abridorRef.current = evento.currentTarget;
      setSorteando(true);
      setDetalhe({ ids: TODOS_IDS, indice });
    },
    [detalhe],
  );

  const fecharAtlas = useCallback(() => setCapa("entrando"), []);

  // Ao trocar de seção ou de filtro, o catálogo volta para o topo.
  useEffect(() => {
    conteudoRef.current?.scrollTo({ top: 0 });
  }, [aba, filtros.busca, filtros.tipo, filtros.ordem]);

  // ---------- conteúdo ----------
  const semFavoritos = aba === "favoritos" && (!favoritos.enabled || listaFavoritos.length === 0);
  const mostrarFiltros = aba !== "treinadores" && !semFavoritos;
  const tipoSelecionado = TIPOS.find((t) => t.id === filtros.tipo);
  const buscaLimpa = filtros.busca.trim();

  let conteudo;
  if (aba === "treinadores") {
    conteudo = <TrainerList treinadores={TREINADORES} destaque={destaqueTreinador} onOpenPokemon={abrirDoTime} />;
  } else if (aba === "favoritos" && !favoritos.enabled) {
    conteudo = (
      <EmptyState
        icone="cloudOff"
        titulo="Favoritos desativados"
        acoes={[{ label: "Ver as espécies", icone: "arrowRight", onClick: () => trocarAba("pokedex") }]}
      >
        <p>
          Os favoritos ficam no Supabase. Copie o <code>.env.example</code> para <code>.env.local</code>, preencha a URL e a
          chave publicável do seu projeto e reinicie o <code>npm run dev</code>.
        </p>
      </EmptyState>
    );
  } else if (aba === "favoritos" && !favoritos.carregado) {
    conteudo =
      favoritos.status === "erro" ? (
        <EmptyState
          icone="alert"
          titulo="Não foi possível carregar os favoritos"
          acoes={[{ label: "Tentar de novo", icone: "refresh", onClick: favoritos.recarregar }]}
        >
          <p>{favoritos.erro}</p>
        </EmptyState>
      ) : (
        <EmptyState icone="refresh" titulo="Carregando favoritos…">
          <p>Buscando os favoritos deste navegador no Supabase.</p>
        </EmptyState>
      );
  } else if (aba === "favoritos" && listaFavoritos.length === 0) {
    conteudo = (
      <EmptyState
        icone="bookmark"
        titulo="Você ainda não tem favoritos"
        acoes={[{ label: "Ver as espécies", icone: "arrowRight", onClick: () => trocarAba("pokedex") }]}
      >
        <p>Use o marcador de uma ficha para guardá-la aqui. Os favoritos ficam salvos neste navegador.</p>
      </EmptyState>
    );
  } else {
    conteudo = (
      <PokemonList
        lista={filtros.lista}
        favoritos={favoritos.ids}
        pendentes={favoritos.pendentes}
        favoritosHabilitados={favoritos.enabled}
        onOpen={abrirDaLista}
        onToggleFavorite={favoritos.toggle}
        vazio={
          <EmptyState
            icone="search"
            titulo="Nenhum Pokémon encontrado"
            acoes={[{ label: "Limpar pesquisa e filtro", icone: "close", onClick: limparFiltros }]}
          >
            <p>
              {buscaLimpa ? <>Nada corresponde a “{buscaLimpa}”</> : "Nenhum Pokémon"}
              {tipoSelecionado ? ` do tipo ${tipoSelecionado.nome}` : ""}
              {aba === "favoritos" ? " nos seus favoritos" : ""}. Confira o nome ou procure pelo número (1 a 151).
            </p>
          </EmptyState>
        }
      />
    );
  }

  let contagem;
  if (aba === "treinadores") contagem = `${TREINADORES.length} treinadores registrados`;
  else if (aba === "favoritos") contagem = `Exibindo ${filtros.lista.length} de ${listaFavoritos.length}`;
  else contagem = `Exibindo ${filtros.lista.length} de ${TODOS.length}`;

  const cabecalho = CABECALHOS[aba];

  return (
    <>
      {!atlasAberto && (
        <IntroCover
          fase={capa}
          totalTipos={TIPOS.length}
          totalTreinadores={TREINADORES.length}
          onAbrir={() => setCapa("saindo")}
          onFase={mudarCapa}
        />
      )}

      <div
        ref={atlasRef}
        className={`atlas${revelando ? " is-revelando" : ""}`}
        inert={!atlasAberto}
        onAnimationEnd={(evento) => {
          if (evento.animationName === "atlas-revelar") setRevelando(false);
        }}
      >
        <AppHeader
          aba={aba}
          onAba={trocarAba}
          painelId={PAINEL_ID}
          contagens={{
            pokedex: TODOS.length,
            favoritos: favoritos.enabled ? favoritos.ids.size : "–",
            treinadores: TREINADORES.length,
          }}
          favoritos={favoritos}
          tema={tema}
          onAlternarTema={alternarTema}
          onSortear={sortear}
          sorteando={sorteando}
          onSorteioFim={() => setSorteando(false)}
          onFechar={fecharAtlas}
        />

        <div className="atlas__corpo">
          <div className={`atlas__conteudo${mostrarFiltros ? "" : " atlas__conteudo--sem-indice"}`} inert={detalheAberto}>
            {mostrarFiltros && (
              <aside className="atlas__indice" aria-label="Pesquisa, ordem e tipos">
                <FilterPanel filtros={filtros} tipos={TIPOS} total={base.length} />
              </aside>
            )}

            <div
              ref={conteudoRef}
              id={PAINEL_ID}
              className="atlas__principal"
              role="tabpanel"
              aria-labelledby={`aba-${aba}`}
              tabIndex={-1}
            >
              <div className="atlas__cabecalho">
                <div>
                  <p className="rotulo">{cabecalho.rotulo}</p>
                  <h2 className="atlas__titulo">{cabecalho.titulo}</h2>
                </div>
                <p className="atlas__contagem">{contagem}</p>
              </div>

              {mostrarFiltros && (buscaLimpa || tipoSelecionado) && (
                <div className="filtros-ativos" aria-label="Filtros ativos">
                  {buscaLimpa && (
                    <button type="button" className="filtro-ativo" onClick={() => setBusca("")} aria-label={`Remover a pesquisa “${buscaLimpa}”`}>
                      “{buscaLimpa}”
                      <Icon name="close" size={14} />
                    </button>
                  )}
                  {tipoSelecionado && (
                    <button
                      type="button"
                      className="filtro-ativo"
                      style={{ "--tipo-cor": tipoSelecionado.cor }}
                      onClick={() => setTipo(null)}
                      aria-label={`Remover o filtro do tipo ${tipoSelecionado.nome}`}
                    >
                      <span className="filtro-ativo__losango" aria-hidden="true" />
                      {tipoSelecionado.nome}
                      <Icon name="close" size={14} />
                    </button>
                  )}
                </div>
              )}

              {conteudo}
            </div>
          </div>

          {pokemonAberto && (
            <PokemonDetails
              pokemon={pokemonAberto}
              posicao={detalhe.indice}
              total={detalhe.ids.length}
              tecladoAtivo={atlasAberto}
              onAnterior={anterior}
              onProximo={proximo}
              onFechar={fecharDetalhe}
              favorito={favoritos.ids.has(pokemonAberto.id)}
              pendente={favoritos.pendentes.has(pokemonAberto.id)}
              favoritosHabilitados={favoritos.enabled}
              onToggleFavorite={favoritos.toggle}
              onAbrirDoTipo={abrirDoTipo}
              onVerTipo={verTipoNaPokedex}
              onTreinador={irParaTreinador}
            />
          )}
        </div>
      </div>
    </>
  );
}
