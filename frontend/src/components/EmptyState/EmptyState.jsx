import Icon from "../Icon/Icon";
import "./EmptyState.css";

/**
 * Página vazia com o próximo passo.
 * @param {{ icone: string, titulo: string, children: any, acoes?: Array<{ label: string, onClick: () => void, icone?: string }> }} props
 */
export default function EmptyState({ icone, titulo, children, acoes = [] }) {
  return (
    <div className="vazio" role="status">
      <span className="vazio__icone">
        <Icon name={icone} size={30} />
      </span>
      <h2 className="vazio__titulo">{titulo}</h2>
      <div className="vazio__texto">{children}</div>
      {acoes.length > 0 && (
        <div className="vazio__acoes">
          {acoes.map((acao, i) => (
            <button key={acao.label} type="button" className={`botao${i === 0 ? " botao--cheio" : ""}`} onClick={acao.onClick}>
              {acao.icone && <Icon name={acao.icone} size={17} />}
              {acao.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
