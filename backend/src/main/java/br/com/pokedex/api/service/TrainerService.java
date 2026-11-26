package br.com.pokedex.api.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.com.pokedex.api.exception.ApiException;
import br.com.pokedex.api.model.Trainer;
import br.com.pokedex.api.repository.TrainerRepository;

@Service
public class TrainerService {

    private final TrainerRepository repository;

    public TrainerService(TrainerRepository repository) {
        this.repository = repository;
    }

    public List<Trainer> findAll() {
        return repository.findAll(Sort.by("id"));
    }

    public Trainer findById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Treinador " + id + " não encontrado."));
    }

    /** Treinadores que têm o Pokémon no time. */
    public List<Trainer> findByPokemon(Integer pokemonId) {
        return repository.findByPokemonIds(pokemonId);
    }

    /** Tira o Pokémon (todas as ocorrências) dos times. Chamado quando um Pokémon é excluído. */
    public void removePokemonFromTeams(Integer pokemonId) {
        List<Trainer> afetados = repository.findByPokemonIds(pokemonId);
        for (Trainer trainer : afetados) {
            trainer.getPokemonIds().removeIf(pokemonId::equals);
        }
        repository.saveAll(afetados);
    }
}
