package br.com.pokedex.api.seed;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;

import br.com.pokedex.api.seed.SqlScriptParser.Row;

class SqlScriptParserTest {

    @Test
    void leInsertComVariosRegistrosTextosComAspasENull() {
        String sql = """
                -- comentário; com ponto e vírgula
                CREATE TABLE T (`A` int, `B` varchar(20));
                /* bloco; ignorado */
                INSERT INTO T
                    (`A`, `B`)
                VALUES
                    (1, 'Farfetch''d'),
                    (2, 'a;b'),
                    (3, NULL)
                ;
                SELECT * FROM T;
                """;

        Map<String, List<Row>> tabelas = SqlScriptParser.parseInserts(sql);

        List<Row> linhas = tabelas.get("t"); // nome da tabela não diferencia maiúsculas
        assertThat(linhas).hasSize(3);
        assertThat(linhas.get(0).getInt("a")).isEqualTo(1);
        assertThat(linhas.get(0).getString("B")).isEqualTo("Farfetch'd");
        assertThat(linhas.get(1).getString("B")).isEqualTo("a;b");
        assertThat(linhas.get(2).getString("B")).isNull();
    }

    @Test
    void recusaRegistroComQuantidadeErradaDeValores() {
        String sql = "INSERT INTO T (`A`, `B`) VALUES (1, 'x'), (2);";

        assertThatThrownBy(() -> SqlScriptParser.parseInserts(sql))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("esperava 2 valores");
    }
}
