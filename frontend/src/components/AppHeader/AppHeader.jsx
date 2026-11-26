import Emblem from "../Emblem/Emblem";
import Icon from "../Icon/Icon";
import ScreenTabs from "../ScreenTabs/ScreenTabs";
import SyncIndicator from "../SyncIndicator/SyncIndicator";
import "./AppHeader.css";

/** Cabeçalho: marca, seções (abas) e ações (aleatório, tema e fechar o atlas). */
export default function AppHeader({
  aba,
  onAba,
  contagens,
  painelId,
  favoritos,
  tema,
  onAlternarTema,
  onSortear,
  sorteando,
  onSorteioFim,
  onFechar,
}) {
  const noturno = tema === "dark";

  return (
    <header className="topo">
      <div className="topo__marca">
        <Emblem size={38} />
        <div>
          <p className="rotulo topo__sobre">Guia de campo</p>
          <h1 className="topo__titulo">
            Atlas de <em>Kanto</em>
          </h1>
        </div>
      </div>

      <nav className="topo__nav" aria-label="Seções">
        <ScreenTabs ativa={aba} onChange={onAba} contagens={contagens} painelId={painelId} />
      </nav>

      <div className="topo__acoes">
        <SyncIndicator
          status={favoritos.status}
          erro={favoritos.erro}
          totalFavoritos={favoritos.ids.size}
          onTentarDeNovo={favoritos.recarregar}
        />
        <button type="button" className="botao topo__botao" onClick={onSortear} title="Abrir um Pokémon aleatório">
          <span
            className={`topo__dado${sorteando ? " is-girando" : ""}`}
            onAnimationEnd={(evento) => {
              if (evento.animationName === "dado-girar") onSorteioFim();
            }}
          >
            <Icon name="dice" size={18} />
          </span>
          <span className="topo__botao-texto">Aleatório</span>
        </button>
        <button
          type="button"
          className="botao botao--icone"
          aria-pressed={noturno}
          aria-label="Edição noturna"
          title={noturno ? "Voltar para a edição diurna" : "Ler na edição noturna"}
          onClick={onAlternarTema}
        >
          <Icon name={noturno ? "sun" : "moon"} size={18} />
        </button>
        <button type="button" className="botao botao--icone" aria-label="Fechar o atlas" title="Fechar o atlas" onClick={onFechar}>
          <Icon name="book" size={18} />
        </button>
      </div>
    </header>
  );
}
