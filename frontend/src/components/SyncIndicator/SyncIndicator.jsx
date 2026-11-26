import "./SyncIndicator.css";

const TEXTO = {
  ok: { curto: "Sincronizado", longo: "Favoritos salvos no Supabase" },
  sincronizando: { curto: "Salvando…", longo: "Sincronizando com o Supabase" },
  erro: { curto: "Erro", longo: "Erro no Supabase" },
  desativado: { curto: "Offline", longo: "Favoritos desativados (Supabase não configurado)" },
};

/** Estado dos favoritos no Supabase: ponto colorido + texto curto, e "Tentar de novo" no erro. */
export default function SyncIndicator({ status, erro, totalFavoritos, onTentarDeNovo }) {
  const texto = TEXTO[status];
  const detalhe = status === "erro" && erro ? `${texto.longo}: ${erro}` : texto.longo;

  return (
    <div className="sync" data-state={status} title={detalhe}>
      <span className="sync__ponto" aria-hidden="true" />
      <span role="status" aria-live="polite" className="sync__texto">
        <span className="visually-hidden">{detalhe}. </span>
        <span aria-hidden="true">{texto.curto}</span>
        {status === "ok" && (
          <span className="sync__qtd" aria-hidden="true">
            {totalFavoritos}
          </span>
        )}
      </span>
      {status === "erro" && (
        <button type="button" className="sync__tentar" onClick={onTentarDeNovo}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}
