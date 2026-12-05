package com.challenge.backend.repository;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.domain.Lote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface LoteRepository extends JpaRepository<Lote, Long> {

    List<Lote> findByProdutoId(Long produtoId);

    List<Lote> findByLocal(LocalEstoque local);

    List<Lote> findByValidadeBefore(LocalDate data);

    List<Lote> findByValidadeBetween(LocalDate dataInicio, LocalDate dataFim);

    Optional<Lote> findByLoteAndProdutoId(String lote, Long produtoId);

    @Query("SELECT l FROM Lote l JOIN FETCH l.produto WHERE l.id = :id")
    Optional<Lote> findByIdComProduto(@Param("id") Long id);
}