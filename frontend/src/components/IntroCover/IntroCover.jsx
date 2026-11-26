import { useEffect, useRef } from "react";
import { TOTAL_POKEMON } from "../../config/appConfig";
import Emblem from "../Emblem/Emblem";
import Icon from "../Icon/Icon";
import "./IntroCover.css";

const DURACAO = { saindo: 700, entrando: 550 };
const PROXIMA = { saindo: "oculta", entrando: "visivel" };

/**
 * Capa do atlas.
 * fases: visivel -> (Abrir) saindo -> oculta     |     (Fechar) entrando -> visivel
 */
export default function IntroCover({ fase, totalTipos, totalTreinadores, onAbrir, onFase }) {
  const botaoRef = useRef(null);

  useEffect(() => {
    const proxima = PROXIMA[fase];
    if (!proxima) return undefined;

    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => onFase(proxima), reduzir ? 40 : DURACAO[fase]);
    return () => window.clearTimeout(timer);
  }, [fase, onFase]);

  useEffect(() => {
    if (fase === "visivel") botaoRef.current?.focus({ preventScroll: true });
  }, [fase]);

  return (
    <div className="capa" data-fase={fase}>
      <div className="capa__miolo">
        <Emblem size={176} className="capa__emblema" />

        <p className="rotulo capa__selo">Guia de campo · 1ª geração</p>
        <h1 className="capa__titulo">
          Atlas de <em>Kanto</em>
        </h1>
        <p className="capa__texto">
          Os {TOTAL_POKEMON} Pokémon catalogados um a um: tipos, atributos, pontos fortes e os treinadores que os levam no time.
        </p>

        <button ref={botaoRef} type="button" className="botao botao--cheio capa__abrir" onClick={onAbrir} disabled={fase !== "visivel"}>
          Abrir o atlas
          <Icon name="arrowRight" size={18} />
        </button>

        <dl className="capa__fatos">
          <div>
            <dt className="rotulo">Espécies</dt>
            <dd>{TOTAL_POKEMON}</dd>
          </div>
          <div>
            <dt className="rotulo">Tipos</dt>
            <dd>{totalTipos}</dd>
          </div>
          <div>
            <dt className="rotulo">Treinadores</dt>
            <dd>{totalTreinadores}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
