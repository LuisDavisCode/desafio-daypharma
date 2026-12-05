package com.challenge.backend.dto;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.domain.StatusVencimento;

import java.time.LocalDate;

public record LoteResponseDTO(
        Long id,
        String lote,
        Long produtoId,
        String produtoNome,
        LocalDate validade,
        LocalEstoque local,
        Integer quantidade,
        StatusVencimento statusVencimento
) {}