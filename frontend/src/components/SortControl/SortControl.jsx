import { useId } from "react";
import { SORT_OPTIONS } from "../../services/pokedexService";
import Icon from "../Icon/Icon";
import "./SortControl.css";

/** "Ordenar por" + seletor de direção (crescente / decrescente). */
export default function SortControl({ campo, direcao, onCampo, onInverter }) {
  const id = useId();

  return (
    <div className="sort">
      <label htmlFor={id} className="visually-hidden">
        Ordenar por
      </label>
      <select id={id} className="sort__select" value={campo} onChange={(evento) => onCampo(evento.target.value)}>
        {SORT_OPTIONS.map((opcao) => (
          <option key={opcao.value} value={opcao.value}>
            {opcao.label}
          </option>
        ))}
      </select>

      <div className="sort__direcao" role="group" aria-label="Direção da ordem">
        {[
          { valor: "asc", texto: "Crescente", icone: "sortAsc" },
          { valor: "desc", texto: "Decrescente", icone: "sortDesc" },
        ].map((opcao) => {
          const ativa = direcao === opcao.valor;
          return (
            <button
              key={opcao.valor}
              type="button"
              className="sort__opcao"
              aria-pressed={ativa}
              title={opcao.texto}
              onClick={() => {
                if (!ativa) onInverter();
              }}
            >
              <Icon name={opcao.icone} size={16} />
              <span>{opcao.texto}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
