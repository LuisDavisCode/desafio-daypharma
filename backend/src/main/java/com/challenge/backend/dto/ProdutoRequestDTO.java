package com.challenge.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProdutoRequestDTO(
        @NotBlank(message = "O código do produto é obrigatório")
        @Pattern(regexp = "^[A-Z0-9-]{3,20}$", message = "O código deve conter entre 3 e 20 caracteres maiúsculos, números ou hífen (ex: MED-007)")
        String codigo,

        @NotBlank(message = "O nome do produto é obrigatório")
        @Size(min = 3, max = 100, message = "O nome do produto deve ter entre 3 e 100 caracteres")
        String nome,

        @NotBlank(message = "A categoria é obrigatória")
        @Pattern(regexp = "^(?=.*[A-Za-zÀ-ÿ])[A-Za-zÀ-ÿ0-9\\s\\-/]{3,60}$", message = "Categoria inválida: deve conter entre 3 e 60 caracteres e incluir letras")
        String categoria,

        @NotNull(message = "O estoque mínimo é obrigatório")
        @Min(value = 1, message = "O estoque mínimo deve ser no mínimo 1")
        Integer estoqueMinimo
) {}