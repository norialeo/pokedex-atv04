package br.com.pokedex.api.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import br.com.pokedex.api.dto.PokemonRequest;
import br.com.pokedex.api.exception.ApiException;
import br.com.pokedex.api.model.Pokemon;
import br.com.pokedex.api.service.PokemonService;
import br.com.pokedex.api.service.TrainerService;

/** Testa só a camada web (rotas, status HTTP, validação e JSON); o service é simulado. */
@WebMvcTest(PokemonController.class)
class PokemonControllerTest {

    private static final String PIKACHU_JSON = """
            {"name":"Pikachu","hp":35,"attack":55,"defense":30,
             "specialAttack":50,"specialDefense":40,"speed":90,"types":["Electric"]}
            """;

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private PokemonService service;

    @MockitoBean
    private TrainerService trainerService;

    private static Pokemon pikachu() {
        return new Pokemon(25, "Pikachu", 35, 55, 30, 50, 40, 90, List.of("Electric"));
    }

    @Test
    void listaComFiltros() throws Exception {
        given(service.findAll("pika", "electric")).willReturn(List.of(pikachu()));

        mvc.perform(get("/api/pokemons").param("name", "pika").param("type", "electric"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(25))
                .andExpect(jsonPath("$[0].specialAttack").value(50))
                .andExpect(jsonPath("$[0].types[0]").value("Electric"));
    }

    @Test
    void buscaPorIdInexistenteDevolve404() throws Exception {
        given(service.findById(999)).willThrow(ApiException.notFound("Pokémon 999 não encontrado."));

        mvc.perform(get("/api/pokemons/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Pokémon 999 não encontrado."));
    }

    @Test
    void cadastraEDevolve201ComLocation() throws Exception {
        given(service.create(any(PokemonRequest.class))).willReturn(pikachu());

        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(PIKACHU_JSON))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/api/pokemons/25"))
                .andExpect(jsonPath("$.name").value("Pikachu"));
    }

    @Test
    void cadastroInvalidoDevolve400ComOsCampos() throws Exception {
        String invalido = """
                {"name":"","hp":300,"attack":55,"defense":30,"specialAttack":50,"specialDefense":40,"speed":90}
                """;

        mvc.perform(post("/api/pokemons").contentType(MediaType.APPLICATION_JSON).content(invalido))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields.name").exists())
                .andExpect(jsonPath("$.fields.hp").value("deve ser no máximo 255"));
    }

    @Test
    void atualiza() throws Exception {
        given(service.update(eq(25), any(PokemonRequest.class))).willReturn(pikachu());

        mvc.perform(put("/api/pokemons/25").contentType(MediaType.APPLICATION_JSON).content(PIKACHU_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(25));
    }

    @Test
    void excluiEDevolve204() throws Exception {
        mvc.perform(delete("/api/pokemons/25")).andExpect(status().isNoContent());
    }

    @Test
    void excluirInexistenteDevolve404() throws Exception {
        willThrow(ApiException.notFound("Pokémon 999 não encontrado.")).given(service).delete(999);

        mvc.perform(delete("/api/pokemons/999")).andExpect(status().isNotFound());
    }
}
