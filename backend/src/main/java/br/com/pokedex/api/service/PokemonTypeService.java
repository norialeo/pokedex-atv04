package br.com.pokedex.api.service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.com.pokedex.api.exception.ApiException;
import br.com.pokedex.api.model.PokemonType;
import br.com.pokedex.api.repository.PokemonTypeRepository;

@Service
public class PokemonTypeService {

    private final PokemonTypeRepository repository;

    public PokemonTypeService(PokemonTypeRepository repository) {
        this.repository = repository;
    }

    /** Todos os tipos, pelo ID (Typeless = 0 primeiro). */
    public List<PokemonType> findAll() {
        return repository.findAll(Sort.by("id"));
    }

    /** Nome do tipo como está no banco, sem diferenciar maiúsculas: "fire" -> "Fire". */
    public Optional<String> canonicalName(String name) {
        if (name == null || name.isBlank()) {
            return Optional.empty();
        }
        String procurado = name.trim().toLowerCase(Locale.ROOT);
        return findAll().stream()
                .map(PokemonType::getName)
                .filter(nome -> nome.toLowerCase(Locale.ROOT).equals(procurado))
                .findFirst();
    }

    /**
     * Valida os tipos de um Pokémon e devolve os nomes como estão no banco.
     * - lista vazia ou nula = sem tipo (Typeless);
     * - "Typeless" não pode ser combinado com outro tipo e é guardado como lista vazia;
     * - tipos repetidos ou inexistentes geram 400.
     */
    public List<String> normalize(List<String> types) {
        if (types == null || types.isEmpty()) {
            return List.of();
        }

        Set<String> resultado = new LinkedHashSet<>();
        for (String type : types) {
            String nome = canonicalName(type).orElseThrow(
                    () -> ApiException.badRequest("Tipo inexistente: " + type, "types"));
            if (!resultado.add(nome)) {
                throw ApiException.badRequest("Tipo repetido: " + nome, "types");
            }
        }

        if (resultado.contains(PokemonType.TYPELESS)) {
            if (resultado.size() > 1) {
                throw ApiException.badRequest("Typeless não pode ser combinado com outro tipo", "types");
            }
            return List.of();
        }
        return new ArrayList<>(resultado);
    }
}
