package com.challenge.backend.service;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.domain.Lote;
import com.challenge.backend.domain.MovimentacaoEstoque;
import com.challenge.backend.domain.Produto;
import com.challenge.backend.domain.StatusEstoque;
import com.challenge.backend.domain.StatusVencimento;
import com.challenge.backend.domain.TipoMovimentacao;
import com.challenge.backend.dto.MovimentacaoRequestDTO;
import com.challenge.backend.dto.MovimentacaoResponseDTO;
import com.challenge.backend.exception.RegraNegocioException;
import com.challenge.backend.repository.LoteRepository;
import com.challenge.backend.repository.MovimentacaoEstoqueRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MovimentacaoEstoqueServiceTest {

    @Mock
    private MovimentacaoEstoqueRepository movimentacaoEstoqueRepository;

    @Mock
    private LoteRepository loteRepository;

    @InjectMocks
    private MovimentacaoEstoqueService movimentacaoEstoqueService;

    private Produto produtoValido;
    private Lote loteValido;

    @BeforeEach
    void setUp() {
        produtoValido = new Produto();
        produtoValido.setId(1L);
        produtoValido.setCodigo("MED-001");
        produtoValido.setNome("Dipirona 500 mg");
        produtoValido.setCategoria("Analgésicos");
        produtoValido.setEstoqueMinimo(40);

        loteValido = new Lote();
        loteValido.setId(101L);
        loteValido.setLote("DIP-A2401");
        loteValido.setProduto(produtoValido);
        loteValido.setValidade(LocalDate.now().plusMonths(6));
        loteValido.setLocal(LocalEstoque.CENTRAL);
        loteValido.setQuantidade(50);
    }

    @Test
    @DisplayName("Deve registrar entrada no lote com sucesso aumentando o saldo")
    void deveRegistrarEntradaComSucesso() {
        MovimentacaoRequestDTO request = new MovimentacaoRequestDTO(101L, TipoMovimentacao.ENTRADA, 20, "Recebimento de lote extra");

        when(loteRepository.findByIdComProduto(101L)).thenReturn(Optional.of(loteValido));
        when(loteRepository.save(any(Lote.class))).thenAnswer(i -> i.getArgument(0));

        when(movimentacaoEstoqueRepository.save(any(MovimentacaoEstoque.class))).thenAnswer(i -> {
            MovimentacaoEstoque m = i.getArgument(0);
            m.setId(1001L);
            return m;
        });

        MovimentacaoResponseDTO response = movimentacaoEstoqueService.registrarMovimentacao(request);

        assertNotNull(response);
        assertEquals(70, loteValido.getQuantidade());
        assertEquals(TipoMovimentacao.ENTRADA, response.tipo());
        assertEquals(20, response.quantidade());

        verify(loteRepository).save(loteValido);
        verify(movimentacaoEstoqueRepository).save(any(MovimentacaoEstoque.class));
    }

    @Test
    @DisplayName("Deve registrar saída no lote com sucesso diminuindo o saldo")
    void deveRegistrarSaidaComSucesso() {
        MovimentacaoRequestDTO request = new MovimentacaoRequestDTO(101L, TipoMovimentacao.SAIDA, 30, "Dispensação de medicamento");

        when(loteRepository.findByIdComProduto(101L)).thenReturn(Optional.of(loteValido));
        when(loteRepository.save(any(Lote.class))).thenAnswer(i -> i.getArgument(0));

        when(movimentacaoEstoqueRepository.save(any(MovimentacaoEstoque.class))).thenAnswer(i -> {
            MovimentacaoEstoque m = i.getArgument(0);
            m.setId(1002L);
            return m;
        });

        MovimentacaoResponseDTO response = movimentacaoEstoqueService.registrarMovimentacao(request);

        assertNotNull(response);
        assertEquals(20, loteValido.getQuantidade());
        assertEquals(TipoMovimentacao.SAIDA, response.tipo());
        assertEquals(30, response.quantidade());

        verify(loteRepository).save(loteValido);
    }

    @Test
    @DisplayName("Deve lancar RegraNegocioException ao tentar dar saída maior que o saldo do lote")
    void deveBloquearSaidaSemSaldoSuficiente() {
        MovimentacaoRequestDTO request = new MovimentacaoRequestDTO(101L, TipoMovimentacao.SAIDA, 100, "Saída excessiva");

        when(loteRepository.findByIdComProduto(101L)).thenReturn(Optional.of(loteValido));

        RegraNegocioException exception = assertThrows(
                RegraNegocioException.class,
                () -> movimentacaoEstoqueService.registrarMovimentacao(request)
        );

        assertEquals("Saldo insuficiente no lote para realizar a saida", exception.getMessage());
        assertEquals(50, loteValido.getQuantidade()); // Saldo deve permanecer inalterado
    }

    @Test
    @DisplayName("Deve calcular corretamente os status de estoque e vencimento")
    void deveCalcularStatusEstoqueEVencimento() {
        LocalDate hoje = LocalDate.now();

        // Teste Status de Vencimento
        assertEquals(StatusVencimento.VENCIDO, ProdutoService.calcularStatusVencimento(hoje.minusDays(1), hoje));
        assertEquals(StatusVencimento.PROXIMO_VENCIMENTO, ProdutoService.calcularStatusVencimento(hoje.plusDays(30), hoje));
        assertEquals(StatusVencimento.VALIDO, ProdutoService.calcularStatusVencimento(hoje.plusDays(90), hoje));

        // Teste Status de Estoque
        assertEquals(StatusEstoque.SEM_ESTOQUE, ProdutoService.calcularStatusEstoque(0, 40));
        assertEquals(StatusEstoque.ABAIXO_MINIMO, ProdutoService.calcularStatusEstoque(30, 40));
        assertEquals(StatusEstoque.NORMAL, ProdutoService.calcularStatusEstoque(50, 40));
    }
}