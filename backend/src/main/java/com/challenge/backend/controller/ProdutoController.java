package com.challenge.backend.controller;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.dto.LoteRequestDTO;
import com.challenge.backend.dto.LoteResponseDTO;
import com.challenge.backend.dto.ProdutoRequestDTO;
import com.challenge.backend.dto.ProdutoResponseDTO;
import com.challenge.backend.service.ProdutoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping
    public ResponseEntity<List<ProdutoResponseDTO>> listarProdutos(
            @RequestParam(required = false) String termo,
            @RequestParam(required = false) LocalEstoque local,
            @RequestParam(required = false) String alertaEstoque,
            @RequestParam(required = false) String alertaVencimento
    ) {
        List<ProdutoResponseDTO> produtos = produtoService.listarProdutos(termo, local, alertaEstoque, alertaVencimento);
        return ResponseEntity.ok(produtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProdutoResponseDTO> buscarPorId(@PathVariable Long id) {
        ProdutoResponseDTO produto = produtoService.buscarPorId(id);
        return ResponseEntity.ok(produto);
    }

    @PostMapping
    public ResponseEntity<ProdutoResponseDTO> criarProduto(@Valid @RequestBody ProdutoRequestDTO dto) {
        ProdutoResponseDTO criado = produtoService.criarProduto(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }

    @PostMapping("/{id}/lotes")
    public ResponseEntity<LoteResponseDTO> adicionarLote(
            @PathVariable Long id,
            @Valid @RequestBody LoteRequestDTO dto
    ) {
        LoteResponseDTO criado = produtoService.adicionarLote(id, dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }
}