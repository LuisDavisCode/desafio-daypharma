package com.challenge.backend.dto;

import com.challenge.backend.domain.LocalEstoque;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record LoteRequestDTO(
        @NotBlank(message = "O código do lote é obrigatório")
        String lote,

        @NotNull(message = "A data de validade é obrigatória")
        LocalDate validade,

        @NotNull(message = "O local do estoque é obrigatório")
        LocalEstoque local,

        @NotNull(message = "A quantidade inicial é obrigatória")
        @Min(value = 0, message = "A quantidade não pode ser negativa")
        Integer quantidade
) {}