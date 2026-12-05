package com.challenge.backend.service;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.domain.Lote;
import com.challenge.backend.domain.MovimentacaoEstoque;
import com.challenge.backend.domain.Produto;
import com.challenge.backend.domain.StatusEstoque;
import com.challenge.backend.domain.StatusVencimento;
import com.challenge.backend.domain.TipoMovimentacao;
import com.challenge.backend.dto.LoteRequestDTO;
import com.challenge.backend.dto.LoteResponseDTO;
import com.challenge.backend.dto.ProdutoRequestDTO;
import com.challenge.backend.dto.ProdutoResponseDTO;
import com.challenge.backend.exception.RecursoNaoEncontradoException;
import com.challenge.backend.exception.RegraNegocioException;
import com.challenge.backend.repository.LoteRepository;
import com.challenge.backend.repository.MovimentacaoEstoqueRepository;
import com.challenge.backend.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final LoteRepository loteRepository;
    private final MovimentacaoEstoqueRepository movimentacaoEstoqueRepository;

    public ProdutoService(
            ProdutoRepository produtoRepository,
            LoteRepository loteRepository,
            MovimentacaoEstoqueRepository movimentacaoEstoqueRepository
    ) {
        this.produtoRepository = produtoRepository;
        this.loteRepository = loteRepository;
        this.movimentacaoEstoqueRepository = movimentacaoEstoqueRepository;
    }

    @Transactional(readOnly = true)
    public List<ProdutoResponseDTO> listarProdutos(String termo, LocalEstoque local, String alertaEstoque, String alertaVencimento) {
        List<Produto> produtos;

        if (termo != null && !termo.trim().isEmpty()) {
            produtos = produtoRepository.buscarComFiltro(termo.trim());
        } else {
            produtos = produtoRepository.findAllComLotes();
        }

        LocalDate hoje = LocalDate.now();

        return produtos.stream()
                .map(produto -> mapearParaProdutoResponseDTO(produto, hoje))
                .filter(pDto -> {
                    if (local != null) {
                        boolean possuiLoteNoLocal = pDto.lotes().stream()
                                .anyMatch(l -> l.local() == local);
                        if (!possuiLoteNoLocal) return false;
                    }

                    if (alertaEstoque != null && !alertaEstoque.trim().isEmpty()) {
                        String statusStr = pDto.statusEstoque().name();
                        if (!statusStr.equalsIgnoreCase(alertaEstoque.trim())) {
                            return false;
                        }
                    }

                    if (alertaVencimento != null && !alertaVencimento.trim().isEmpty()) {
                        boolean possuiLoteComVencimento = pDto.lotes().stream()
                                .anyMatch(l -> l.statusVencimento().name().equalsIgnoreCase(alertaVencimento.trim()));
                        if (!possuiLoteComVencimento) return false;
                    }

                    return true;
                })
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProdutoResponseDTO buscarPorId(Long id) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto nao encontrado com o ID: " + id));
        return mapearParaProdutoResponseDTO(produto, LocalDate.now());
    }

    @Transactional
    public ProdutoResponseDTO criarProduto(ProdutoRequestDTO dto) {
        if (produtoRepository.existsByCodigo(dto.codigo())) {
            throw new RegraNegocioException("Ja existe um produto cadastrado com o codigo: " + dto.codigo());
        }

        Produto produto = new Produto();
        produto.setCodigo(dto.codigo().trim());
        produto.setNome(dto.nome().trim());
        produto.setCategoria(dto.categoria().trim());
        produto.setEstoqueMinimo(dto.estoqueMinimo());

        Produto produtoSalvo = produtoRepository.save(produto);
        return mapearParaProdutoResponseDTO(produtoSalvo, LocalDate.now());
    }

    @Transactional
    public LoteResponseDTO adicionarLote(Long produtoId, LoteRequestDTO dto) {
        Produto produto = produtoRepository.findById(produtoId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto nao encontrado com o ID: " + produtoId));

        Lote lote = new Lote();
        lote.setLote(dto.lote().trim());
        lote.setProduto(produto);
        lote.setValidade(dto.validade());
        lote.setLocal(dto.local());
        lote.setQuantidade(dto.quantidade());

        Lote loteSalvo = loteRepository.save(lote);

        if (loteSalvo.getQuantidade() > 0) {
            MovimentacaoEstoque movimentacao = new MovimentacaoEstoque();
            movimentacao.setLote(loteSalvo);
            movimentacao.setTipo(TipoMovimentacao.ENTRADA);
            movimentacao.setQuantidade(loteSalvo.getQuantidade());
            movimentacao.setData(OffsetDateTime.now());
            movimentacao.setObservacao("Entrada inicial no cadastro do lote");
            movimentacaoEstoqueRepository.save(movimentacao);
        }

        return mapearParaLoteResponseDTO(loteSalvo, LocalDate.now());
    }

    public ProdutoResponseDTO mapearParaProdutoResponseDTO(Produto produto, LocalDate hoje) {
        List<LoteResponseDTO> lotesDTO = produto.getLotes().stream()
                .map(lote -> mapearParaLoteResponseDTO(lote, hoje))
                .collect(Collectors.toList());

        int estoqueTotal = lotesDTO.stream()
                .mapToInt(LoteResponseDTO::quantidade)
                .sum();

        StatusEstoque statusEstoque = calcularStatusEstoque(estoqueTotal, produto.getEstoqueMinimo());

        return new ProdutoResponseDTO(
                produto.getId(),
                produto.getCodigo(),
                produto.getNome(),
                produto.getCategoria(),
                produto.getEstoqueMinimo(),
                estoqueTotal,
                statusEstoque,
                lotesDTO
        );
    }

    public LoteResponseDTO mapearParaLoteResponseDTO(Lote lote, LocalDate hoje) {
        StatusVencimento statusVencimento = calcularStatusVencimento(lote.getValidade(), hoje);

        return new LoteResponseDTO(
                lote.getId(),
                lote.getLote(),
                lote.getProduto().getId(),
                lote.getProduto().getNome(),
                lote.getValidade(),
                lote.getLocal(),
                lote.getQuantidade(),
                statusVencimento
        );
    }

    public static StatusEstoque calcularStatusEstoque(int estoqueTotal, int estoqueMinimo) {
        if (estoqueTotal == 0) {
            return StatusEstoque.SEM_ESTOQUE;
        } else if (estoqueTotal < estoqueMinimo) {
            return StatusEstoque.ABAIXO_MINIMO;
        } else {
            return StatusEstoque.NORMAL;
        }
    }

    public static StatusVencimento calcularStatusVencimento(LocalDate validade, LocalDate hoje) {
        if (validade == null) {
            return StatusVencimento.VALIDO;
        }
        if (validade.isBefore(hoje)) {
            return StatusVencimento.VENCIDO;
        } else if (!validade.isAfter(hoje.plusDays(60))) {
            return StatusVencimento.PROXIMO_VENCIMENTO;
        } else {
            return StatusVencimento.VALIDO;
        }
    }
}