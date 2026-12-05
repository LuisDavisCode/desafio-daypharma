package com.challenge.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProdutoRequestDTO(
        @NotBlank(message = "O código do produto é obrigatório")
        String codigo,

        @NotBlank(message = "O nome do produto é obrigatório")
        String nome,

        @NotBlank(message = "A categoria é obrigatória")
        String categoria,

        @NotNull(message = "O estoque mínimo é obrigatório")
        @Min(value = 0, message = "O estoque mínimo não pode ser negativo")
        Integer estoqueMinimo
) {}