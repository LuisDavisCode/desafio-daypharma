package com.challenge.backend.controller;

import com.challenge.backend.domain.StatusEstoque;
import com.challenge.backend.domain.StatusVencimento;
import com.challenge.backend.dto.DashboardResumoDTO;
import com.challenge.backend.dto.ProdutoResponseDTO;
import com.challenge.backend.service.ProdutoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final ProdutoService produtoService;

    public DashboardController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping("/resumo")
    public ResponseEntity<DashboardResumoDTO> obterResumo() {
        List<ProdutoResponseDTO> produtos = produtoService.listarProdutos(null, null, null, null);

        long totalProdutos = produtos.size();

        long produtosAbaixoMinimo = produtos.stream()
                .filter(p -> p.statusEstoque() == StatusEstoque.ABAIXO_MINIMO || p.statusEstoque() == StatusEstoque.SEM_ESTOQUE)
                .count();

        long lotesProximosVencimento = produtos.stream()
                .flatMap(p -> p.lotes().stream())
                .filter(l -> l.statusVencimento() == StatusVencimento.PROXIMO_VENCIMENTO)
                .count();

        long lotesVencidos = produtos.stream()
                .flatMap(p -> p.lotes().stream())
                .filter(l -> l.statusVencimento() == StatusVencimento.VENCIDO)
                .count();

        DashboardResumoDTO resumo = new DashboardResumoDTO(
                totalProdutos,
                produtosAbaixoMinimo,
                lotesProximosVencimento,
                lotesVencidos
        );

        return ResponseEntity.ok(resumo);
    }
}