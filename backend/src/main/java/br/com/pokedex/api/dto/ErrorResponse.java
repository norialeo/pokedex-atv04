package br.com.pokedex.api.dto;

import java.time.Instant;
import java.util.Map;

/**
 * Formato padrão dos erros da API.
 * fields só vem preenchido em erros de validação: { "hp": "deve ser no máximo 255" }.
 */
public record ErrorResponse(Instant timestamp, int status, String error, String message, String path,
        Map<String, String> fields) {
}
