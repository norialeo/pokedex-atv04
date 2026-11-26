package br.com.pokedex.api.dto;

import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * Corpo do POST e do PUT de /api/pokemons.
 * - id: opcional no POST (sem id, a API usa o próximo número livre); ignorado no PUT.
 * - types: de zero a dois nomes de tipo existentes na coleção "types".
 */
public record PokemonRequest(
        @Positive(message = "deve ser um número positivo") Integer id,

        @NotBlank(message = "é obrigatório")
        @Size(max = 30, message = "deve ter no máximo 30 caracteres") String name,

        @NotNull(message = "é obrigatório") @Min(value = 1, message = "deve ser no mínimo 1")
        @Max(value = 255, message = "deve ser no máximo 255") Integer hp,

        @NotNull(message = "é obrigatório") @Min(value = 1, message = "deve ser no mínimo 1")
        @Max(value = 255, message = "deve ser no máximo 255") Integer attack,

        @NotNull(message = "é obrigatório") @Min(value = 1, message = "deve ser no mínimo 1")
        @Max(value = 255, message = "deve ser no máximo 255") Integer defense,

        @NotNull(message = "é obrigatório") @Min(value = 1, message = "deve ser no mínimo 1")
        @Max(value = 255, message = "deve ser no máximo 255") Integer specialAttack,

        @NotNull(message = "é obrigatório") @Min(value = 1, message = "deve ser no mínimo 1")
        @Max(value = 255, message = "deve ser no máximo 255") Integer specialDefense,

        @NotNull(message = "é obrigatório") @Min(value = 1, message = "deve ser no mínimo 1")
        @Max(value = 255, message = "deve ser no máximo 255") Integer speed,

        @Size(max = 2, message = "um Pokémon tem no máximo 2 tipos") List<String> types) {
}
