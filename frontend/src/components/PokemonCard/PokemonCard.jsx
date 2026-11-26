import { memo } from "react";
import { STATS } from "../../model/Pokemon";
import FavoriteButton from "../FavoriteButton/FavoriteButton";
import PokemonImage from "../PokemonImage/PokemonImage";
import TypeBadge from "../TypeBadge/TypeBadge";
import "./PokemonCard.css";

// O minigráfico usa 160 como topo (quase todos os atributos ficam abaixo disso),
// para as colunas ficarem legíveis; os valores exatos estão na prancha.
const ESCALA_COLUNAS = 160;

/**
 * Ficha de um Pokémon no catálogo. Os seis atributos aparecem como um
 * pequeno gráfico de colunas (HP, Atq, Def, AtE, DfE, Vel).
 * Com memo, favoritar redesenha só a ficha que mudou.
 */
function PokemonCard({ pokemon, favorito, pendente, favoritosHabilitados, onOpen, onToggleFavorite }) {
  const [tipo1, tipo2 = tipo1] = pokemon.types;

  return (
    <article className="ficha" style={{ "--tipo": tipo1.cor, "--tipo2": tipo2.cor }}>
      <button
        type="button"
        className="ficha__abrir"
        aria-label={`${pokemon.name}, número ${pokemon.id}: ver detalhes`}
        onClick={(evento) => onOpen(pokemon.id, evento.currentTarget)}
      >
        <span className="ficha__numero">Nº {pokemon.numero.slice(1)}</span>
        <span className="ficha__retrato">
          <PokemonImage src={pokemon.sprite} alt="" className="ficha__sprite" width={96} height={96} />
        </span>
        <span className="ficha__nome">{pokemon.name}</span>
        <span className="ficha__tipos">
          {pokemon.types.map((tipo) => (
            <TypeBadge key={tipo.id} type={tipo} size="sm" />
          ))}
        </span>
        <span className="ficha__rodape">
          <span className="ficha__colunas" aria-hidden="true">
            {STATS.map((stat) => (
              <span
                key={stat.key}
                className="ficha__coluna"
                style={{ "--altura": `${Math.min(100, Math.max(8, (pokemon.stats[stat.key] / ESCALA_COLUNAS) * 100))}%` }}
                title={`${stat.label}: ${pokemon.stats[stat.key]}`}
              />
            ))}
          </span>
          <span className="ficha__total">
            <span className="rotulo">Total</span>
            {pokemon.total}
          </span>
        </span>
      </button>

      <FavoriteButton
        className="ficha__marcador"
        pokemon={pokemon}
        ativo={favorito}
        pendente={pendente}
        habilitado={favoritosHabilitados}
        onToggle={onToggleFavorite}
      />
    </article>
  );
}

export default memo(PokemonCard);
