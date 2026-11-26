import "./TypeFilter.css";

/**
 * Índice de tipos: um item por tipo (losango na cor do tipo, nome e quantidade).
 * Clicar de novo no tipo tira o filtro.
 */
export default function TypeFilter({ tipos, contagem, total, selecionado, onSelecionar, onLimpar }) {
  return (
    <ul className="indice-tipos" aria-label="Filtrar por tipo">
      <li>
        <button type="button" className="indice-tipo" aria-pressed={selecionado === null} onClick={onLimpar}>
          <span className="indice-tipo__nome">Todos os tipos</span>
          <span className="indice-tipo__qtd">{total}</span>
        </button>
      </li>

      {tipos.map((tipo) => {
        const quantidade = contagem.get(tipo.id) ?? 0;
        const ativo = selecionado === tipo.id;
        return (
          <li key={tipo.id}>
            <button
              type="button"
              className="indice-tipo"
              style={{ "--tipo-cor": tipo.cor }}
              aria-pressed={ativo}
              disabled={quantidade === 0 && !ativo}
              onClick={() => onSelecionar(tipo.id)}
            >
              <span className="indice-tipo__losango" aria-hidden="true" />
              <span className="indice-tipo__nome">{tipo.nome}</span>
              <span className="indice-tipo__qtd">{quantidade}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
