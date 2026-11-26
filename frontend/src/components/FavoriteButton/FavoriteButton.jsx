import Icon from "../Icon/Icon";
import "./FavoriteButton.css";

/**
 * Marcador de favorito. Fica desativado sem Supabase e enquanto o banco responde.
 * Com rotulo=true mostra também o texto ("Favoritar" / "Nos favoritos").
 */
export default function FavoriteButton({ pokemon, ativo, pendente, habilitado, onToggle, rotulo = false, className = "" }) {
  let descricao;
  if (!habilitado) descricao = "Favoritos desativados: configure o Supabase";
  else if (ativo) descricao = `Remover ${pokemon.name} dos favoritos`;
  else descricao = `Favoritar ${pokemon.name}`;

  return (
    <button
      type="button"
      className={`marcador${rotulo ? " marcador--rotulo" : ""} ${className}`}
      aria-pressed={habilitado ? ativo : undefined}
      aria-label={descricao}
      aria-busy={pendente || undefined}
      title={descricao}
      disabled={!habilitado || pendente}
      data-pendente={pendente || undefined}
      onClick={() => onToggle(pokemon.id)}
    >
      <Icon name="bookmark" size={18} filled={ativo} />
      {rotulo && <span aria-hidden="true">{ativo ? "Nos favoritos" : "Favoritar"}</span>}
    </button>
  );
}
