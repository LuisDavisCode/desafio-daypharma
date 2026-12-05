package com.challenge.backend.repository;

import com.challenge.backend.domain.MovimentacaoEstoque;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovimentacaoEstoqueRepository extends JpaRepository<MovimentacaoEstoque, Long> {

    @Query("SELECT m FROM MovimentacaoEstoque m JOIN FETCH m.lote l JOIN FETCH l.produto p ORDER BY m.data DESC")
    List<MovimentacaoEstoque> findAllOrdenadoPorDataDesc();
}