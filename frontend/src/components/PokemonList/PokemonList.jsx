import PokemonCard from "../PokemonCard/PokemonCard";
import "./PokemonList.css";

/** Grade de cards. Com a lista vazia, mostra o estado vazio recebido. */
export default function PokemonList({ lista, favoritos, pendentes, favoritosHabilitados, onOpen, onToggleFavorite, vazio }) {
  if (lista.length === 0) return vazio;

  return (
    <ul className="pokemon-grid">
      {lista.map((pokemon) => (
        <li key={pokemon.id}>
          <PokemonCard
            pokemon={pokemon}
            favorito={favoritos.has(pokemon.id)}
            pendente={pendentes.has(pokemon.id)}
            favoritosHabilitados={favoritosHabilitados}
            onOpen={onOpen}
            onToggleFavorite={onToggleFavorite}
          />
        </li>
      ))}
    </ul>
  );
}
