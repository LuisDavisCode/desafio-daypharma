package com.challenge.backend.dto;

import com.challenge.backend.domain.StatusEstoque;

import java.util.List;

public record ProdutoResponseDTO(
        Long id,
        String codigo,
        String nome,
        String categoria,
        Integer estoqueMinimo,
        Integer estoqueTotal,
        StatusEstoque statusEstoque,
        List<LoteResponseDTO> lotes
) {}