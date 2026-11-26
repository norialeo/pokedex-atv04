import { useEffect, useId, useRef } from "react";
import Icon from "../Icon/Icon";
import "./Modal.css";

/**
 * Janela modal com o <dialog> nativo: prende o foco, deixa o resto da página inerte
 * e fecha com Esc. Quem controla se está aberta é o estado do React (prop aberto).
 */
export default function Modal({ aberto, onFechar, rotulo, titulo, children, largura = 560, bloqueado = false }) {
  const ref = useRef(null);
  const tituloId = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className="modal"
      style={{ "--modal-largura": `${largura}px` }}
      aria-labelledby={tituloId}
      onCancel={(evento) => {
        // Esc: o React decide (e não fecha no meio de um envio).
        evento.preventDefault();
        if (!bloqueado) onFechar();
      }}
      onClick={(evento) => {
        // Clique no fundo escuro (fora da caixa) fecha.
        if (evento.target === ref.current && !bloqueado) onFechar();
      }}
    >
      {aberto && (
        <div className="modal__caixa">
          <header className="modal__topo">
            <div>
              {rotulo && <p className="rotulo">{rotulo}</p>}
              <h2 id={tituloId} className="modal__titulo">
                {titulo}
              </h2>
            </div>
            <button
              type="button"
              className="botao botao--icone"
              aria-label="Fechar"
              title="Fechar (Esc)"
              onClick={onFechar}
              disabled={bloqueado}
            >
              <Icon name="close" size={18} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
