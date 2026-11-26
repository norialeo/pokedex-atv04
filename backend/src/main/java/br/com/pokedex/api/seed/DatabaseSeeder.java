package br.com.pokedex.api.seed;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import br.com.pokedex.api.model.Pokemon;
import br.com.pokedex.api.model.PokemonType;
import br.com.pokedex.api.model.Trainer;
import br.com.pokedex.api.repository.PokemonRepository;
import br.com.pokedex.api.repository.PokemonTypeRepository;
import br.com.pokedex.api.repository.TrainerRepository;
import br.com.pokedex.api.seed.SqlScriptParser.Row;

/**
 * Popula o MongoDB a partir do Script_Pokedex.sql quando a aplicação sobe.
 *
 * Modelagem (relacional -> documentos):
 * - Types                         -> coleção "types"    { _id, name }
 * - Pokemon + Rel_Pokemon_Type    -> coleção "pokemons" { _id, name, hp, ..., types: ["Grass", "Poison"] }
 * - Trainers + Rel_Trainer_Pokemon -> coleção "trainers" { _id, name, badges, pokemonIds: [25, 3, ...] }
 *
 * Cada coleção só é carregada se estiver vazia, então cadastros, edições e exclusões feitos pela API
 * não são sobrescritos ao reiniciar. Com pokedex.seed.reset=true, tudo volta aos dados do script.
 */
@Component
@ConditionalOnProperty(name = "pokedex.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DatabaseSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

    private final PokemonRepository pokemonRepository;
    private final PokemonTypeRepository typeRepository;
    private final TrainerRepository trainerRepository;
    private final Resource script;
    private final boolean reset;

    public DatabaseSeeder(PokemonRepository pokemonRepository, PokemonTypeRepository typeRepository,
            TrainerRepository trainerRepository, @Value("${pokedex.seed.script}") Resource script,
            @Value("${pokedex.seed.reset:false}") boolean reset) {
        this.pokemonRepository = pokemonRepository;
        this.typeRepository = typeRepository;
        this.trainerRepository = trainerRepository;
        this.script = script;
        this.reset = reset;
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        if (reset) {
            log.warn("pokedex.seed.reset=true: apagando as coleções para carregar o script de novo.");
            pokemonRepository.deleteAll();
            typeRepository.deleteAll();
            trainerRepository.deleteAll();
        }

        boolean precisaTipos = typeRepository.count() == 0;
        boolean precisaPokemons = pokemonRepository.count() == 0;
        boolean precisaTreinadores = trainerRepository.count() == 0;
        if (!precisaTipos && !precisaPokemons && !precisaTreinadores) {
            log.info("MongoDB já populado: carga inicial ignorada.");
            return;
        }

        Map<String, List<Row>> tabelas = SqlScriptParser.parseInserts(readScript());
        List<PokemonType> tipos = buildTypes(tabelas);

        if (precisaTipos) {
            typeRepository.saveAll(tipos);
            log.info("Coleção types: {} documentos inseridos.", tipos.size());
        }
        if (precisaPokemons) {
            List<Pokemon> pokemons = buildPokemons(tabelas, tipos);
            pokemonRepository.saveAll(pokemons);
            log.info("Coleção pokemons: {} documentos inseridos.", pokemons.size());
        }
        if (precisaTreinadores) {
            List<Trainer> treinadores = buildTrainers(tabelas);
            trainerRepository.saveAll(treinadores);
            log.info("Coleção trainers: {} documentos inseridos.", treinadores.size());
        }
    }

    private String readScript() throws IOException {
        if (!script.exists()) {
            throw new IllegalStateException("Script de carga não encontrado: " + script.getDescription());
        }
        try (InputStream in = script.getInputStream()) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    static List<PokemonType> buildTypes(Map<String, List<Row>> tabelas) {
        List<PokemonType> tipos = new ArrayList<>();
        for (Row linha : table(tabelas, "Types")) {
            tipos.add(new PokemonType(linha.getInt("ID_Type"), linha.getString("Type")));
        }
        return tipos;
    }

    static List<Pokemon> buildPokemons(Map<String, List<Row>> tabelas, List<PokemonType> tipos) {
        Map<Integer, String> nomeDoTipo = new HashMap<>();
        for (PokemonType tipo : tipos) {
            nomeDoTipo.put(tipo.getId(), tipo.getName());
        }

        // Rel_Pokemon_Type: ID_Pokemon -> nomes dos tipos, na ordem do script (o primeiro é o principal).
        Map<Integer, List<String>> tiposDoPokemon = new HashMap<>();
        for (Row linha : table(tabelas, "Rel_Pokemon_Type")) {
            String nome = nomeDoTipo.get(linha.getInt("ID_Type"));
            if (nome == null) {
                throw new IllegalStateException("Rel_Pokemon_Type aponta para um tipo inexistente: " + linha.values());
            }
            if (!PokemonType.TYPELESS.equals(nome)) {
                tiposDoPokemon.computeIfAbsent(linha.getInt("ID_Pokemon"), id -> new ArrayList<>()).add(nome);
            }
        }

        List<Pokemon> pokemons = new ArrayList<>();
        for (Row linha : table(tabelas, "Pokemon")) {
            Integer id = linha.getInt("ID_Pokemon");
            pokemons.add(new Pokemon(id, linha.getString("Pokemon"),
                    linha.getInt("HP"), linha.getInt("Attack"), linha.getInt("Defense"),
                    linha.getInt("Special_Attack"), linha.getInt("Special_Defense"), linha.getInt("Speed"),
                    tiposDoPokemon.getOrDefault(id, List.of())));
        }
        return pokemons;
    }

    static List<Trainer> buildTrainers(Map<String, List<Row>> tabelas) {
        // Rel_Trainer_Pokemon: ID_Trainer -> time, na ordem do script e com repetições.
        Map<Integer, List<Integer>> times = new LinkedHashMap<>();
        for (Row linha : table(tabelas, "Rel_Trainer_Pokemon")) {
            times.computeIfAbsent(linha.getInt("ID_Trainer"), id -> new ArrayList<>()).add(linha.getInt("ID_Pokemon"));
        }

        List<Trainer> treinadores = new ArrayList<>();
        for (Row linha : table(tabelas, "Trainers")) {
            Integer id = linha.getInt("ID_Trainer");
            Integer insignias = linha.getInt("Badges");
            treinadores.add(new Trainer(id, linha.getString("Trainer"), insignias == null ? 0 : insignias,
                    times.getOrDefault(id, List.of())));
        }
        return treinadores;
    }

    private static List<Row> table(Map<String, List<Row>> tabelas, String nome) {
        List<Row> linhas = tabelas.get(nome);
        if (linhas == null) {
            throw new IllegalStateException("Tabela " + nome + " não encontrada no Script_Pokedex.sql");
        }
        return linhas;
    }
}
