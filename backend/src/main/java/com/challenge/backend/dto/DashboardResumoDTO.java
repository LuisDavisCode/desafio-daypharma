package com.challenge.backend.dto;

public record DashboardResumoDTO(
        long totalProdutos,
        long produtosAbaixoMinimo,
        long lotesProximosVencimento,
        long lotesVencidos
) {}