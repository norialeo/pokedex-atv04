package br.com.pokedex.api.service;

import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.com.pokedex.api.dto.PokemonRequest;
import br.com.pokedex.api.exception.ApiException;
import br.com.pokedex.api.model.Pokemon;
import br.com.pokedex.api.model.PokemonType;
import br.com.pokedex.api.repository.PokemonRepository;

@Service
public class PokemonService {

    private static final Sort POR_ID = Sort.by("id");

    private final PokemonRepository repository;
    private final PokemonTypeService typeService;
    private final TrainerService trainerService;

    public PokemonService(PokemonRepository repository, PokemonTypeService typeService,
            TrainerService trainerService) {
        this.repository = repository;
        this.typeService = typeService;
        this.trainerService = trainerService;
    }

    /**
     * Lista os Pokémon por número, com filtros opcionais.
     * @param name parte do nome, sem diferenciar maiúsculas (ex.: "chu")
     * @param type nome do tipo, sem diferenciar maiúsculas (ex.: "fire"); "Typeless" = sem tipo
     */
    public List<Pokemon> findAll(String name, String type) {
        boolean temNome = name != null && !name.isBlank();
        boolean temTipo = type != null && !type.isBlank();

        if (!temTipo) {
            return temNome ? repository.findByNameContainingIgnoreCase(name.trim(), POR_ID) : repository.findAll(POR_ID);
        }

        // Tipo que não existe: lista vazia (é um filtro, não um erro).
        String tipo = typeService.canonicalName(type).orElse(null);
        if (tipo == null) {
            return List.of();
        }

        if (PokemonType.TYPELESS.equals(tipo)) {
            List<Pokemon> semTipo = repository.findWithoutTypes(POR_ID);
            if (!temNome) {
                return semTipo;
            }
            String termo = name.trim().toLowerCase(Locale.ROOT);
            return semTipo.stream().filter(p -> p.getName().toLowerCase(Locale.ROOT).contains(termo)).toList();
        }

        return temNome
                ? repository.findByNameContainingIgnoreCaseAndTypes(name.trim(), tipo, POR_ID)
                : repository.findByTypes(tipo, POR_ID);
    }

    public Pokemon findById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Pokémon " + id + " não encontrado."));
    }

    /** Cadastra. Sem id no corpo, usa o próximo número livre (maior ID + 1). */
    public Pokemon create(PokemonRequest request) {
        Integer id = request.id() != null ? request.id() : nextId();
        if (repository.existsById(id)) {
            throw ApiException.conflict("Já existe um Pokémon com o número " + id + ".", "id");
        }

        Pokemon pokemon = new Pokemon();
        pokemon.setId(id);
        apply(pokemon, request);
        return repository.save(pokemon);
    }

    /** Atualiza tudo, menos o número (o id da rota manda; o do corpo é ignorado). */
    public Pokemon update(Integer id, PokemonRequest request) {
        Pokemon pokemon = findById(id);
        apply(pokemon, request);
        return repository.save(pokemon);
    }

    /** Exclui o Pokémon e o tira dos times dos treinadores. */
    public void delete(Integer id) {
        if (!repository.existsById(id)) {
            throw ApiException.notFound("Pokémon " + id + " não encontrado.");
        }
        repository.deleteById(id);
        trainerService.removePokemonFromTeams(id);
    }

    private Integer nextId() {
        return repository.findTopByOrderByIdDesc().map(p -> p.getId() + 1).orElse(1);
    }

    private void apply(Pokemon pokemon, PokemonRequest request) {
        String nome = request.name().trim();
        if (repository.existsByNameIgnoreCaseAndIdNot(nome, pokemon.getId())) {
            throw ApiException.conflict("Já existe um Pokémon chamado " + nome + ".", "name");
        }

        pokemon.setName(nome);
        pokemon.setHp(request.hp());
        pokemon.setAttack(request.attack());
        pokemon.setDefense(request.defense());
        pokemon.setSpecialAttack(request.specialAttack());
        pokemon.setSpecialDefense(request.specialDefense());
        pokemon.setSpeed(request.speed());
        pokemon.setTypes(typeService.normalize(request.types()));
    }
}
