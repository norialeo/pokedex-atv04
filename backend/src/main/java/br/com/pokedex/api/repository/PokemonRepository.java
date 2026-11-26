package br.com.pokedex.api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import br.com.pokedex.api.model.Pokemon;

public interface PokemonRepository extends MongoRepository<Pokemon, Integer> {

    /** Nome contém o termo, sem diferenciar maiúsculas (o termo é escapado, "Mr." não vira regex). */
    List<Pokemon> findByNameContainingIgnoreCase(String name, Sort sort);

    /** O array "types" contém o tipo (em qualquer posição). */
    List<Pokemon> findByTypes(String type, Sort sort);

    List<Pokemon> findByNameContainingIgnoreCaseAndTypes(String name, String type, Sort sort);

    /** Pokémon sem nenhum tipo cadastrado (tratados como "Typeless"). */
    @Query("{ 'types': { $size: 0 } }")
    List<Pokemon> findWithoutTypes(Sort sort);

    /** Usado para descobrir o próximo número livre. */
    Optional<Pokemon> findTopByOrderByIdDesc();

    boolean existsByNameIgnoreCaseAndIdNot(String name, Integer id);
}
