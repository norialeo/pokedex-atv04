import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { OTHERS_OF_TYPE_LIMIT } from "../../config/appConfig";
import { STATS } from "../../model/Pokemon";
import FavoriteButton from "../FavoriteButton/FavoriteButton";
import Icon from "../Icon/Icon";
import PokemonImage from "../PokemonImage/PokemonImage";
import StatBar from "../StatBar/StatBar";
import StatRadar from "../StatRadar/StatRadar";
import TrainerAvatar from "../TrainerAvatar/TrainerAvatar";
import TypeBadge from "../TypeBadge/TypeBadge";
import "./PokemonDetails.css";

function ehCampoDeTexto(alvo) {
  return alvo instanceof HTMLElement && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName));
}

/**
 * Prancha de um Pokémon, por cima do catálogo.
 * Anterior/Próximo seguem a lista que abriu a prancha (posicao/total).
 * Teclado: Esc fecha, setas esquerda/direita navegam.
 */
export default function PokemonDetails({
  pokemon,
  catalogo,
  posicao,
  total,
  tecladoAtivo,
  onAnterior,
  onProximo,
  onFechar,
  favorito,
  pendente,
  favoritosHabilitados,
  onToggleFavorite,
  onAbrirDoTipo,
  onVerTipo,
  onTreinador,
  onEditar,
  onExcluir,
}) {
  const idBase = useId();
  const voltarRef = useRef(null);
  const corpoRef = useRef(null);
  const gradeRef = useRef(null);
  const [rolavel, setRolavel] = useState(false);

  const temAnterior = posicao > 0;
  const temProximo = posicao < total - 1;
  const [tipoPrincipal, segundoTipo = tipoPrincipal] = pokemon.types;

  const treinadores = useMemo(() => catalogo.getTrainersOf(pokemon.id), [catalogo, pokemon.id]);
  const pontoForte = useMemo(() => catalogo.getBestStat(pokemon), [catalogo, pokemon]);
  const mesmoTipo = useMemo(() => catalogo.getSameTypePokemon(pokemon), [catalogo, pokemon]);
  const visiveisDoTipo = mesmoTipo.slice(0, OTHERS_OF_TYPE_LIMIT);

  // Foco no botão Voltar ao abrir.
  useEffect(() => {
    voltarRef.current?.focus({ preventScroll: true });
  }, []);

  // Ao trocar de Pokémon, volta para o topo (quando há rolagem).
  useEffect(() => {
    corpoRef.current?.scrollTo({ top: 0 });
  }, [pokemon.id]);

  useEffect(() => {
    if (!tecladoAtivo) return undefined;

    function aoTeclar(evento) {
      if (evento.defaultPrevented || evento.altKey || evento.ctrlKey || evento.metaKey) return;
      if (ehCampoDeTexto(evento.target)) return;

      if (evento.key === "Escape") {
        evento.preventDefault();
        onFechar();
      } else if (evento.key === "ArrowLeft" && temAnterior) {
        evento.preventDefault();
        onAnterior();
      } else if (evento.key === "ArrowRight" && temProximo) {
        evento.preventDefault();
        onProximo();
      }
    }

    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [tecladoAtivo, temAnterior, temProximo, onAnterior, onProximo, onFechar]);

  // A rolagem só liga quando o conteúdo realmente não cabe (ex.: celular).
  useLayoutEffect(() => {
    const corpo = corpoRef.current;
    const grade = gradeRef.current;
    if (!corpo || !grade) return undefined;

    const medir = () => setRolavel(corpo.scrollHeight > corpo.clientHeight + 1);
    medir();

    const observador = new ResizeObserver(medir);
    observador.observe(corpo);
    observador.observe(grade);
    return () => observador.disconnect();
  }, [pokemon.id]);

  return (
    <section
      className="prancha"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${idBase}-titulo`}
      style={{ "--tipo": tipoPrincipal.cor, "--tipo2": segundoTipo.cor }}
    >
      <header className="prancha__barra">
        <button ref={voltarRef} type="button" className="botao prancha__voltar" onClick={onFechar} title="Voltar (Esc)">
          <Icon name="arrowLeft" size={17} />
          <span className="prancha__texto-botao">Voltar ao catálogo</span>
        </button>

        <div className="prancha__acoes">
          <button type="button" className="botao" onClick={() => onEditar(pokemon)} title={`Editar ${pokemon.name}`}>
            <Icon name="edit" size={17} />
            <span className="prancha__texto-botao">Editar</span>
          </button>
          <button
            type="button"
            className="botao prancha__excluir"
            onClick={() => onExcluir(pokemon)}
            title={`Excluir ${pokemon.name}`}
          >
            <Icon name="trash" size={17} />
            <span className="prancha__texto-botao">Excluir</span>
          </button>
        </div>

        <div className="prancha__nav">
          <button
            type="button"
            className="botao botao--icone"
            aria-disabled={!temAnterior}
            aria-label="Pokémon anterior"
            title="Anterior (←)"
            onClick={() => temAnterior && onAnterior()}
          >
            <Icon name="chevronLeft" size={18} />
          </button>
          <span className="prancha__posicao" aria-live="polite">
            <span className="rotulo">Página</span> {posicao + 1} <span className="prancha__de">de {total}</span>
          </span>
          <button
            type="button"
            className="botao botao--icone"
            aria-disabled={!temProximo}
            aria-label="Próximo Pokémon"
            title="Próximo (→)"
            onClick={() => temProximo && onProximo()}
          >
            <Icon name="chevronRight" size={18} />
          </button>
        </div>
      </header>

      <div ref={corpoRef} className={`prancha__corpo${rolavel ? " is-rolavel" : ""}`}>
        <div ref={gradeRef} className="prancha__grade">
          {/* 1. Ilustração */}
          <section className="prancha__ilustracao" aria-labelledby={`${idBase}-titulo`}>
            <p className="rotulo">Espécie nº {pokemon.numero.slice(1)}</p>
            <h2 id={`${idBase}-titulo`} className="prancha__nome">
              {pokemon.name}
            </h2>
            <div className="prancha__linha-tipos">
              {pokemon.types.map((tipo) => (
                <TypeBadge key={tipo.id} type={tipo} />
              ))}
              <FavoriteButton
                rotulo
                pokemon={pokemon}
                ativo={favorito}
                pendente={pendente}
                habilitado={favoritosHabilitados}
                onToggle={onToggleFavorite}
              />
            </div>
            <figure className="prancha__figura">
              <PokemonImage
                key={pokemon.id}
                src={pokemon.artwork}
                alt={`Arte oficial de ${pokemon.name}`}
                className="prancha__arte"
                lazy={false}
                width={475}
                height={475}
              />
              <figcaption className="prancha__legenda">
                Fig. {pokemon.id} — {pokemon.name}, arte oficial
              </figcaption>
            </figure>
          </section>

          {/* 2. Perfil (radar) */}
          <section className="prancha__bloco prancha__perfil" aria-labelledby={`${idBase}-perfil`}>
            <h3 id={`${idBase}-perfil`} className="rotulo prancha__titulo">
              Perfil
            </h3>
            <StatRadar pokemon={pokemon} destaque={pontoForte.key} cor={tipoPrincipal.cor} />
          </section>

          {/* 3. Atributos */}
          <section className="prancha__bloco prancha__atributos" aria-labelledby={`${idBase}-atr`}>
            <h3 id={`${idBase}-atr`} className="rotulo prancha__titulo">
              Atributos
            </h3>
            <div key={pokemon.id} className="prancha__reguas">
              {STATS.map((stat, i) => (
                <StatBar
                  key={stat.key}
                  label={stat.label}
                  valor={pokemon.stats[stat.key]}
                  destaque={stat.key === pontoForte.key}
                  atraso={i * 60}
                />
              ))}
            </div>
            <p className="prancha__total">
              <span className="rotulo">Total</span>
              <strong>{pokemon.total}</strong>
            </p>
            <p className="prancha__forte">
              <span className="rotulo">Ponto forte</span>
              <span>
                <strong>
                  {pontoForte.label} {pontoForte.valor}
                </strong>
                : {pontoForte.posicao}º maior valor entre os {catalogo.total} Pokémon
              </span>
            </p>
          </section>

          {/* 4. Notas: treinadores e outros do tipo */}
          <div className="prancha__notas">
            <section className="prancha__bloco" aria-labelledby={`${idBase}-trn`}>
              <h3 id={`${idBase}-trn`} className="rotulo prancha__titulo">
                Treinadores
              </h3>
              {treinadores.length > 0 ? (
                <ul className="prancha__treinadores">
                  {treinadores.map((trainer) => (
                    <li key={trainer.id}>
                      <button
                        type="button"
                        className="link-treinador"
                        onClick={() => onTreinador(trainer.id)}
                        title={`Ver ${trainer.name} na seção Treinadores`}
                      >
                        <TrainerAvatar trainer={trainer} size={34} />
                        <span className="link-treinador__nome">{trainer.name}</span>
                        <Icon name="arrowRight" size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="prancha__vazio">Nenhum treinador leva {pokemon.name} no time.</p>
              )}
            </section>

            <section className="prancha__bloco prancha__do-tipo" aria-labelledby={`${idBase}-tipo`}>
              <h3 id={`${idBase}-tipo`} className="rotulo prancha__titulo">
                Outros do tipo {tipoPrincipal.nome}
              </h3>
              {visiveisDoTipo.length > 0 ? (
                <>
                  <ul className="parentes">
                    {visiveisDoTipo.map((outro) => (
                      <li key={outro.id} className="parentes__item">
                        <button
                          type="button"
                          className="parentes__botao"
                          aria-label={`${outro.name}, número ${outro.id}`}
                          title={outro.name}
                          onClick={() => onAbrirDoTipo(outro.id, tipoPrincipal.id)}
                        >
                          <PokemonImage src={outro.sprite} alt="" className="parentes__sprite" width={56} height={56} />
                          <span className="parentes__nome">{outro.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="botao prancha__ver-tipo" onClick={() => onVerTipo(tipoPrincipal.id)}>
                    <Icon name="layers" size={17} />
                    Ver os {mesmoTipo.length + 1} do tipo {tipoPrincipal.nome} na Pokédex
                  </button>
                </>
              ) : (
                <p className="prancha__vazio">Nenhum outro Pokémon é do tipo {tipoPrincipal.nome}.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
