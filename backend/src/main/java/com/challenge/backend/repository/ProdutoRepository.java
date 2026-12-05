package com.challenge.backend.repository;

import com.challenge.backend.domain.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {

    Optional<Produto> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    @Query("SELECT DISTINCT p FROM Produto p LEFT JOIN FETCH p.lotes l " +
            "WHERE (:termo IS NULL OR LOWER(p.nome) LIKE LOWER(CONCAT('%', :termo, '%')) " +
            "   OR LOWER(p.codigo) LIKE LOWER(CONCAT('%', :termo, '%')) " +
            "   OR LOWER(l.lote) LIKE LOWER(CONCAT('%', :termo, '%')))")
    List<Produto> buscarComFiltro(@Param("termo") String termo);

    @Query("SELECT DISTINCT p FROM Produto p LEFT JOIN FETCH p.lotes")
    List<Produto> findAllComLotes();
}