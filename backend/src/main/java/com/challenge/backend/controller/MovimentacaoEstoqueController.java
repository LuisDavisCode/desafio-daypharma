package com.challenge.backend.controller;

import com.challenge.backend.dto.MovimentacaoRequestDTO;
import com.challenge.backend.dto.MovimentacaoResponseDTO;
import com.challenge.backend.service.MovimentacaoEstoqueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/movimentacoes")
public class MovimentacaoEstoqueController {

    private final MovimentacaoEstoqueService movimentacaoEstoqueService;

    public MovimentacaoEstoqueController(MovimentacaoEstoqueService movimentacaoEstoqueService) {
        this.movimentacaoEstoqueService = movimentacaoEstoqueService;
    }

    @PostMapping
    public ResponseEntity<MovimentacaoResponseDTO> registrarMovimentacao(@Valid @RequestBody MovimentacaoRequestDTO dto) {
        MovimentacaoResponseDTO salva = movimentacaoEstoqueService.registrarMovimentacao(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }

    @GetMapping
    public ResponseEntity<List<MovimentacaoResponseDTO>> listarHistorico() {
        List<MovimentacaoResponseDTO> historico = movimentacaoEstoqueService.listarHistorico();
        return ResponseEntity.ok(historico);
    }
}