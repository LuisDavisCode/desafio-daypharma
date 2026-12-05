package com.challenge.backend.dto;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.domain.TipoMovimentacao;

import java.time.OffsetDateTime;

public record MovimentacaoResponseDTO(
        Long id,
        Long loteId,
        String loteCodigo,
        Long produtoId,
        String produtoNome,
        String produtoCodigo,
        LocalEstoque local,
        TipoMovimentacao tipo,
        Integer quantidade,
        OffsetDateTime data,
        String observacao
) {}