package br.com.pokedex.api.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.com.pokedex.api.model.Trainer;

public interface TrainerRepository extends MongoRepository<Trainer, Integer> {

    /** Treinadores que têm o Pokémon no time (o array "pokemonIds" contém o ID). */
    List<Trainer> findByPokemonIds(Integer pokemonId);
}
