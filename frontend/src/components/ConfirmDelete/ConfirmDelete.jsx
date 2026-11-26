import { useState } from "react";
import Icon from "../Icon/Icon";
import Modal from "../Modal/Modal";

/** Confirmação antes de excluir um Pokémon pela API. */
export default function ConfirmDelete({ pokemon, treinadores, onConfirmar, onFechar }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  async function confirmar() {
    setEnviando(true);
    setErro(null);
    try {
      await onConfirmar();
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  }

  return (
    <Modal
      aberto
      bloqueado={enviando}
      onFechar={onFechar}
      rotulo={`Espécie ${pokemon.numero}`}
      titulo={`Excluir ${pokemon.name}?`}
      largura={460}
    >
      <p>
        {pokemon.name} será removido do MongoDB e deixará de aparecer na Pokédex.
        {treinadores.length > 0 &&
          ` Também sai do time de ${treinadores.map((t) => t.name).join(", ")}.`}{" "}
        Não dá para desfazer.
      </p>

      {erro && (
        <p className="modal__erro" role="alert">
          {erro}
        </p>
      )}

      <div className="modal__acoes">
        <button type="button" className="botao" onClick={onFechar} disabled={enviando} autoFocus>
          Cancelar
        </button>
        <button type="button" className="botao botao--perigo" onClick={confirmar} disabled={enviando}>
          <Icon name="trash" size={17} />
          {enviando ? "Excluindo…" : "Excluir"}
        </button>
      </div>
    </Modal>
  );
}
