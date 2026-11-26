package br.com.pokedex.api.seed;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;

import br.com.pokedex.api.model.Pokemon;
import br.com.pokedex.api.model.PokemonType;
import br.com.pokedex.api.model.Trainer;
import br.com.pokedex.api.seed.SqlScriptParser.Row;

/** Confere a conversão do Script_Pokedex.sql real para os documentos do MongoDB. */
class DatabaseSeederTest {

    private static Map<String, List<Row>> tabelas;
    private static List<PokemonType> tipos;

    @BeforeAll
    static void lerScript() throws IOException {
        try (InputStream in = new ClassPathResource("Script_Pokedex.sql").getInputStream()) {
            tabelas = SqlScriptParser.parseInserts(new String(in.readAllBytes(), StandardCharsets.UTF_8));
        }
        tipos = DatabaseSeeder.buildTypes(tabelas);
    }

    @Test
    void carregaOsDezoitoTipos() {
        assertThat(tipos).hasSize(18);
        assertThat(tipos.get(0).getName()).isEqualTo(PokemonType.TYPELESS);
    }

    @Test
    void carregaOs151PokemonComAtributosETipos() {
        List<Pokemon> pokemons = DatabaseSeeder.buildPokemons(tabelas, tipos);

        assertThat(pokemons).hasSize(151);

        Pokemon pikachu = pokemons.get(24);
        assertThat(pikachu.getId()).isEqualTo(25);
        assertThat(pikachu.getName()).isEqualTo("Pikachu");
        assertThat(List.of(pikachu.getHp(), pikachu.getAttack(), pikachu.getDefense(), pikachu.getSpecialAttack(),
                pikachu.getSpecialDefense(), pikachu.getSpeed())).containsExactly(35, 55, 30, 50, 40, 90);
        assertThat(pikachu.getTypes()).containsExactly("Electric");

        assertThat(pokemons.get(0).getTypes()).containsExactly("Grass", "Poison");
        assertThat(pokemons.get(82).getName()).isEqualTo("Farfetch'd");
        // Mew não tem linha em Rel_Pokemon_Type: fica sem tipo.
        assertThat(pokemons.get(150).getTypes()).isEmpty();
    }

    @Test
    void carregaOsTreinadoresComOTimeNaOrdemEComRepeticoes() {
        List<Trainer> treinadores = DatabaseSeeder.buildTrainers(tabelas);

        assertThat(treinadores).hasSize(12);
        assertThat(treinadores.get(0).getName()).isEqualTo("Ash");
        assertThat(treinadores.get(0).getBadges()).isEqualTo(9);
        assertThat(treinadores.get(0).getPokemonIds()).containsExactly(25, 3, 6, 9, 131, 143);

        Trainer koga = treinadores.get(5);
        assertThat(koga.getPokemonIds()).containsExactly(48, 48, 48, 49);
        assertThat(treinadores.get(10).getBadges()).isZero();
    }
}
