package br.com.pokedex.api.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.pokedex.api.model.Pokemon;
import br.com.pokedex.api.model.PokemonType;
import br.com.pokedex.api.service.PokemonService;
import br.com.pokedex.api.service.PokemonTypeService;

@RestController
@RequestMapping("/api/types")
public class PokemonTypeController {

    private final PokemonTypeService service;
    private final PokemonService pokemonService;

    public PokemonTypeController(PokemonTypeService service, PokemonService pokemonService) {
        this.service = service;
        this.pokemonService = pokemonService;
    }

    @GetMapping
    public List<PokemonType> findAll() {
        return service.findAll();
    }

    /** GET /api/types/fire/pokemons -> Pokémon do tipo (mesmo que /api/pokemons?type=fire). */
    @GetMapping("/{name}/pokemons")
    public List<Pokemon> findPokemons(@PathVariable String name) {
        return pokemonService.findAll(null, name);
    }
}
