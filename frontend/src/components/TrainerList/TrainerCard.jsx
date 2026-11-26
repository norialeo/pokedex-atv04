import PokemonImage from "../PokemonImage/PokemonImage";
import TrainerAvatar from "../TrainerAvatar/TrainerAvatar";

const INSIGNIAS_DESENHADAS = 9;

/** Uma linha do registro de treinadores: retrato, insígnias e time. */
export default function TrainerCard({ trainer, posicao, onOpenPokemon }) {
  const nomeId = `treinador-${trainer.id}-nome`;
  const textoInsignias =
    trainer.badges === 0 ? "Nenhuma insígnia" : `${trainer.badges} ${trainer.badges === 1 ? "insígnia" : "insígnias"}`;

  return (
    <article id={`treinador-${trainer.id}`} className="registro" tabIndex={-1} aria-labelledby={nomeId}>
      <span className="registro__posicao" aria-hidden="true">
        {String(posicao).padStart(2, "0")}
      </span>

      <TrainerAvatar trainer={trainer} size={76} />

      <div className="registro__info">
        <h2 id={nomeId} className="registro__nome">
          {trainer.name}
        </h2>
        <p className="registro__insignias">
          <span className="registro__losangos" aria-hidden="true">
            {Array.from({ length: INSIGNIAS_DESENHADAS }, (_, i) => (
              <i key={i} className={i < trainer.badges ? "is-cheio" : undefined} />
            ))}
          </span>
          {textoInsignias}
        </p>
      </div>

      <div className="registro__time">
        <p className="rotulo">Time · {trainer.time.length}</p>
        <ul aria-label={`Time de ${trainer.name}`}>
          {trainer.time.map((pokemon, indice) => (
            // O time pode repetir Pokémon (ex.: Koga), então a chave usa a posição.
            <li key={`${indice}-${pokemon.id}`}>
              <button
                type="button"
                className="membro"
                style={{ "--tipo": pokemon.types[0].cor }}
                aria-label={`${pokemon.name}, número ${pokemon.id}: ver detalhes`}
                title={pokemon.name}
                onClick={(evento) => onOpenPokemon(trainer, indice, evento.currentTarget)}
              >
                <PokemonImage src={pokemon.sprite} alt="" className="membro__sprite" width={64} height={64} />
                <span className="membro__nome">{pokemon.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
