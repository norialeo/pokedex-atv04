package br.com.pokedex.api.controller;

import java.net.URI;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.pokedex.api.dto.PokemonRequest;
import br.com.pokedex.api.model.Pokemon;
import br.com.pokedex.api.model.Trainer;
import br.com.pokedex.api.service.PokemonService;
import br.com.pokedex.api.service.TrainerService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/pokemons")
public class PokemonController {

    private final PokemonService service;
    private final TrainerService trainerService;

    public PokemonController(PokemonService service, TrainerService trainerService) {
        this.service = service;
        this.trainerService = trainerService;
    }

    /**
     * GET /api/pokemons                 -> todos
     * GET /api/pokemons?name=chu        -> busca por nome
     * GET /api/pokemons?type=fire       -> filtro por tipo
     * (os dois filtros podem ser combinados)
     */
    @GetMapping
    public List<Pokemon> findAll(@RequestParam(required = false) String name,
            @RequestParam(required = false) String type) {
        return service.findAll(name, type);
    }

    @GetMapping("/{id}")
    public Pokemon findById(@PathVariable Integer id) {
        return service.findById(id);
    }

    /** Treinadores que têm o Pokémon no time. */
    @GetMapping("/{id}/trainers")
    public List<Trainer> findTrainers(@PathVariable Integer id) {
        service.findById(id); // 404 se o Pokémon não existir
        return trainerService.findByPokemon(id);
    }

    @PostMapping
    public ResponseEntity<Pokemon> create(@Valid @RequestBody PokemonRequest request) {
        Pokemon criado = service.create(request);
        return ResponseEntity.created(URI.create("/api/pokemons/" + criado.getId())).body(criado);
    }

    @PutMapping("/{id}")
    public Pokemon update(@PathVariable Integer id, @Valid @RequestBody PokemonRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
