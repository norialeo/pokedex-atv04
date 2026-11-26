package br.com.pokedex.api.seed;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Lê os comandos INSERT INTO de um script SQL (como o Script_Pokedex.sql) sem precisar de banco relacional.
 *
 * Suporta: vários registros por INSERT, nomes entre crases, textos entre aspas simples
 * (com '' ou \' para aspas dentro do texto), NULL, números e comentários de linha e de bloco.
 * CREATE TABLE, SELECT e outros comandos são ignorados.
 */
public final class SqlScriptParser {

    private static final Pattern INSERT = Pattern.compile(
            "^INSERT\\s+INTO\\s+`?(\\w+)`?\\s*\\(([^)]*)\\)\\s*VALUES\\s*(.*)$",
            Pattern.CASE_INSENSITIVE | Pattern.DOTALL);

    private SqlScriptParser() {
    }

    /** Uma linha de um INSERT. Os nomes das colunas não diferenciam maiúsculas. */
    public record Row(Map<String, Object> values) {

        public Integer getInt(String column) {
            Object valor = get(column);
            return valor == null ? null : ((Number) valor).intValue();
        }

        public String getString(String column) {
            Object valor = get(column);
            return valor == null ? null : valor.toString();
        }

        private Object get(String column) {
            if (!values.containsKey(column)) {
                throw new IllegalArgumentException("Coluna inexistente no script: " + column);
            }
            return values.get(column);
        }
    }

    /** Tabela -> linhas, na ordem do script. Os nomes das tabelas não diferenciam maiúsculas. */
    public static Map<String, List<Row>> parseInserts(String sql) {
        Map<String, List<Row>> tabelas = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);

        for (String comando : splitStatements(sql)) {
            Matcher m = INSERT.matcher(comando.trim());
            if (!m.matches()) {
                continue;
            }
            String tabela = m.group(1);
            List<String> colunas = parseColumns(m.group(2));
            List<Row> linhas = tabelas.computeIfAbsent(tabela, t -> new ArrayList<>());

            for (List<Object> tupla : parseTuples(m.group(3))) {
                if (tupla.size() != colunas.size()) {
                    throw new IllegalArgumentException("Tabela " + tabela + ": esperava " + colunas.size()
                            + " valores, mas encontrou " + tupla.size() + " em " + tupla);
                }
                Map<String, Object> valores = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
                for (int i = 0; i < colunas.size(); i++) {
                    valores.put(colunas.get(i), tupla.get(i));
                }
                linhas.add(new Row(Collections.unmodifiableMap(valores)));
            }
        }
        return tabelas;
    }

    /** Separa os comandos pelo ';' que está fora de textos, removendo os comentários. */
    static List<String> splitStatements(String sql) {
        List<String> comandos = new ArrayList<>();
        StringBuilder atual = new StringBuilder();
        int i = 0;
        int n = sql.length();

        while (i < n) {
            char c = sql.charAt(i);

            if (c == '\'') {
                int fim = endOfString(sql, i);
                atual.append(sql, i, fim);
                i = fim;
            } else if (c == '-' && i + 1 < n && sql.charAt(i + 1) == '-') {
                while (i < n && sql.charAt(i) != '\n') {
                    i++;
                }
            } else if (c == '/' && i + 1 < n && sql.charAt(i + 1) == '*') {
                int fim = sql.indexOf("*/", i + 2);
                i = fim < 0 ? n : fim + 2;
            } else if (c == ';') {
                comandos.add(atual.toString());
                atual.setLength(0);
                i++;
            } else {
                atual.append(c);
                i++;
            }
        }
        if (!atual.toString().isBlank()) {
            comandos.add(atual.toString());
        }
        return comandos;
    }

    private static List<String> parseColumns(String lista) {
        List<String> colunas = new ArrayList<>();
        for (String coluna : lista.split(",")) {
            colunas.add(coluna.replace("`", "").trim());
        }
        return colunas;
    }

    /** "(1, 'a'), (2, 'b')" -> [[1, "a"], [2, "b"]] */
    private static List<List<Object>> parseTuples(String texto) {
        List<List<Object>> tuplas = new ArrayList<>();
        int i = 0;
        int n = texto.length();

        while (i < n) {
            char c = texto.charAt(i);
            if (Character.isWhitespace(c) || c == ',') {
                i++;
                continue;
            }
            if (c != '(') {
                throw new IllegalArgumentException("Esperava '(' na posição " + i + ": " + trecho(texto, i));
            }
            i++;

            List<Object> tupla = new ArrayList<>();
            while (true) {
                while (i < n && Character.isWhitespace(texto.charAt(i))) {
                    i++;
                }
                if (i >= n) {
                    throw new IllegalArgumentException("Registro sem ')' no fim: " + trecho(texto, i));
                }

                if (texto.charAt(i) == '\'') {
                    int fim = endOfString(texto, i);
                    tupla.add(unquote(texto.substring(i, fim)));
                    i = fim;
                } else {
                    int inicio = i;
                    while (i < n && texto.charAt(i) != ',' && texto.charAt(i) != ')') {
                        i++;
                    }
                    tupla.add(literal(texto.substring(inicio, i).trim()));
                }

                while (i < n && Character.isWhitespace(texto.charAt(i))) {
                    i++;
                }
                if (i < n && texto.charAt(i) == ',') {
                    i++;
                } else if (i < n && texto.charAt(i) == ')') {
                    i++;
                    break;
                } else {
                    throw new IllegalArgumentException("Esperava ',' ou ')': " + trecho(texto, i));
                }
            }
            tuplas.add(tupla);
        }
        return tuplas;
    }

    /** Posição logo depois da aspa que fecha o texto que começa em 'inicio'. */
    private static int endOfString(String s, int inicio) {
        int i = inicio + 1;
        while (i < s.length()) {
            char c = s.charAt(i);
            if (c == '\\') {
                i += 2;
            } else if (c == '\'') {
                if (i + 1 < s.length() && s.charAt(i + 1) == '\'') {
                    i += 2; // '' = aspa dentro do texto
                } else {
                    return i + 1;
                }
            } else {
                i++;
            }
        }
        throw new IllegalArgumentException("Texto sem aspa de fechamento: " + trecho(s, inicio));
    }

    private static String unquote(String literal) {
        String miolo = literal.substring(1, literal.length() - 1);
        return miolo.replace("''", "'").replace("\\'", "'").replace("\\\\", "\\");
    }

    private static Object literal(String token) {
        if (token.equalsIgnoreCase("NULL")) {
            return null;
        }
        try {
            return Long.parseLong(token);
        } catch (NumberFormatException e) {
            try {
                return Double.parseDouble(token);
            } catch (NumberFormatException e2) {
                return token;
            }
        }
    }

    private static String trecho(String s, int i) {
        return s.substring(Math.max(0, i), Math.min(s.length(), i + 40)).replaceAll("\\s+", " ");
    }
}
