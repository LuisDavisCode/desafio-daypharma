package com.challenge.backend.service;

import com.challenge.backend.domain.Lote;
import com.challenge.backend.domain.MovimentacaoEstoque;
import com.challenge.backend.domain.TipoMovimentacao;
import com.challenge.backend.dto.MovimentacaoRequestDTO;
import com.challenge.backend.dto.MovimentacaoResponseDTO;
import com.challenge.backend.exception.RecursoNaoEncontradoException;
import com.challenge.backend.exception.RegraNegocioException;
import com.challenge.backend.repository.LoteRepository;
import com.challenge.backend.repository.MovimentacaoEstoqueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MovimentacaoEstoqueService {

    private final MovimentacaoEstoqueRepository movimentacaoEstoqueRepository;
    private final LoteRepository loteRepository;

    public MovimentacaoEstoqueService(
            MovimentacaoEstoqueRepository movimentacaoEstoqueRepository,
            LoteRepository loteRepository
    ) {
        this.movimentacaoEstoqueRepository = movimentacaoEstoqueRepository;
        this.loteRepository = loteRepository;
    }

    @Transactional
    public MovimentacaoResponseDTO registrarMovimentacao(MovimentacaoRequestDTO dto) {
        Lote lote = loteRepository.findByIdComProduto(dto.loteId())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Lote nao encontrado com o ID: " + dto.loteId()));

        if (dto.tipo() == TipoMovimentacao.SAIDA) {
            if (lote.getQuantidade() < dto.quantidade()) {
                throw new RegraNegocioException("Saldo insuficiente no lote para realizar a saida");
            }
            lote.setQuantidade(lote.getQuantidade() - dto.quantidade());
        } else if (dto.tipo() == TipoMovimentacao.ENTRADA) {
            lote.setQuantidade(lote.getQuantidade() + dto.quantidade());
        }

        loteRepository.save(lote);

        MovimentacaoEstoque movimentacao = new MovimentacaoEstoque();
        movimentacao.setLote(lote);
        movimentacao.setTipo(dto.tipo());
        movimentacao.setQuantidade(dto.quantidade());
        movimentacao.setData(OffsetDateTime.now());
        movimentacao.setObservacao(dto.observacao() != null ? dto.observacao().trim() : null);

        MovimentacaoEstoque salva = movimentacaoEstoqueRepository.save(movimentacao);
        return mapearParaResponseDTO(salva);
    }

    @Transactional(readOnly = true)
    public List<MovimentacaoResponseDTO> listarHistorico() {
        return movimentacaoEstoqueRepository.findAllOrdenadoPorDataDesc().stream()
                .map(this::mapearParaResponseDTO)
                .collect(Collectors.toList());
    }

    private MovimentacaoResponseDTO mapearParaResponseDTO(MovimentacaoEstoque m) {
        return new MovimentacaoResponseDTO(
                m.getId(),
                m.getLote().getId(),
                m.getLote().getLote(),
                m.getLote().getProduto().getId(),
                m.getLote().getProduto().getNome(),
                m.getLote().getProduto().getCodigo(),
                m.getLote().getLocal(),
                m.getTipo(),
                m.getQuantidade(),
                m.getData(),
                m.getObservacao()
        );
    }
}