import { useRef } from "react";
import "./ScreenTabs.css";

export const ABAS = [
  { id: "pokedex", label: "Espécies" },
  { id: "favoritos", label: "Favoritos" },
  { id: "treinadores", label: "Treinadores" },
];

/** Seções do atlas. Setas, Home e End trocam de aba (padrão WAI-ARIA de tabs). */
export default function ScreenTabs({ ativa, onChange, contagens, painelId }) {
  const botoes = useRef([]);

  function aoTeclar(evento, indice) {
    const ultimo = ABAS.length - 1;
    const destinos = {
      ArrowRight: indice === ultimo ? 0 : indice + 1,
      ArrowLeft: indice === 0 ? ultimo : indice - 1,
      Home: 0,
      End: ultimo,
    };
    const destino = destinos[evento.key];
    if (destino === undefined) return;

    evento.preventDefault();
    onChange(ABAS[destino].id);
    botoes.current[destino]?.focus();
  }

  return (
    <div className="secoes" role="tablist" aria-label="Seções do atlas">
      {ABAS.map((aba, indice) => {
        const selecionada = aba.id === ativa;
        return (
          <button
            key={aba.id}
            ref={(el) => {
              botoes.current[indice] = el;
            }}
            type="button"
            role="tab"
            id={`aba-${aba.id}`}
            className="secao"
            aria-selected={selecionada}
            aria-controls={painelId}
            tabIndex={selecionada ? 0 : -1}
            onClick={() => onChange(aba.id)}
            onKeyDown={(evento) => aoTeclar(evento, indice)}
          >
            {aba.label}
            <sup className="secao__qtd">{contagens[aba.id]}</sup>
          </button>
        );
      })}
    </div>
  );
}
