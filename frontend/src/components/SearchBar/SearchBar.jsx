import { useId, useRef } from "react";
import Icon from "../Icon/Icon";
import "./SearchBar.css";

/** Pesquisa por nome ou número. A lista atualiza a cada tecla; Esc limpa. */
export default function SearchBar({ valor, onChange }) {
  const id = useId();
  const inputRef = useRef(null);

  function limpar() {
    onChange("");
    inputRef.current?.focus();
  }

  return (
    <div className="search">
      <label htmlFor={id} className="visually-hidden">
        Pesquisar Pokémon por nome ou número
      </label>
      <Icon name="search" className="search__icone" size={20} />
      <input
        ref={inputRef}
        id={id}
        className="search__input"
        type="search"
        value={valor}
        placeholder="Nome ou número…"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        onChange={(evento) => onChange(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === "Escape" && valor !== "") {
            evento.preventDefault();
            onChange("");
          }
        }}
      />
      {valor !== "" && (
        <button type="button" className="search__limpar" onClick={limpar} aria-label="Limpar pesquisa" title="Limpar (Esc)">
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}
