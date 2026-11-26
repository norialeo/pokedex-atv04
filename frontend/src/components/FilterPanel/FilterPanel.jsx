import { useId } from "react";
import SearchBar from "../SearchBar/SearchBar";
import SortControl from "../SortControl/SortControl";
import TypeFilter from "../TypeFilter/TypeFilter";
import "./FilterPanel.css";

/** Coluna de índice: pesquisa, ordenação e tipos. */
export default function FilterPanel({ filtros, tipos, total }) {
  const id = useId();

  return (
    <div className="painel-filtros">
      <section className="painel-filtros__bloco painel-filtros__busca" aria-labelledby={`${id}-busca`}>
        <h2 id={`${id}-busca`} className="rotulo painel-filtros__titulo">
          Procurar
        </h2>
        <SearchBar valor={filtros.busca} onChange={filtros.setBusca} />
      </section>

      <section className="painel-filtros__bloco painel-filtros__ordem" aria-labelledby={`${id}-ordem`}>
        <h2 id={`${id}-ordem`} className="rotulo painel-filtros__titulo">
          Ordenar por
        </h2>
        <SortControl
          campo={filtros.ordem.campo}
          direcao={filtros.ordem.direcao}
          onCampo={filtros.ordenarPor}
          onInverter={filtros.inverterDirecao}
        />
      </section>

      <section className="painel-filtros__bloco painel-filtros__tipos" aria-labelledby={`${id}-tipos`}>
        <h2 id={`${id}-tipos`} className="rotulo painel-filtros__titulo">
          Índice de tipos
        </h2>
        <TypeFilter
          tipos={tipos}
          contagem={filtros.contagemPorTipo}
          total={total}
          selecionado={filtros.tipo}
          onSelecionar={filtros.alternarTipo}
          onLimpar={() => filtros.setTipo(null)}
        />
      </section>
    </div>
  );
}
