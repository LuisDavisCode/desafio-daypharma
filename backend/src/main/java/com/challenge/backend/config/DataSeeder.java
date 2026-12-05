package com.challenge.backend.config;

import com.challenge.backend.domain.LocalEstoque;
import com.challenge.backend.domain.Lote;
import com.challenge.backend.domain.MovimentacaoEstoque;
import com.challenge.backend.domain.Produto;
import com.challenge.backend.domain.TipoMovimentacao;
import com.challenge.backend.repository.LoteRepository;
import com.challenge.backend.repository.MovimentacaoEstoqueRepository;
import com.challenge.backend.repository.ProdutoRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Value("${app.dados.dir:../dados}")
    private String dadosDir;

    private final ProdutoRepository produtoRepository;
    private final LoteRepository loteRepository;
    private final MovimentacaoEstoqueRepository movimentacaoEstoqueRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DataSeeder(
            ProdutoRepository produtoRepository,
            LoteRepository loteRepository,
            MovimentacaoEstoqueRepository movimentacaoEstoqueRepository
    ) {
        this.produtoRepository = produtoRepository;
        this.loteRepository = loteRepository;
        this.movimentacaoEstoqueRepository = movimentacaoEstoqueRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (produtoRepository.count() > 0) {
            log.info("Banco de dados ja populado. DataSeeder ignorado.");
            return;
        }

        log.info("Iniciando a carga inicial de dados a partir do diretorio: {}", dadosDir);

        File arquivoProdutos = new File(dadosDir, "produtos.json");
        File arquivoLotes = new File(dadosDir, "lotes.json");
        File arquivoMovimentacoes = new File(dadosDir, "movimentacoes.json");

        if (!arquivoProdutos.exists() || !arquivoLotes.exists() || !arquivoMovimentacoes.exists()) {
            log.warn("Arquivos JSON nao encontrados em {}. Verificando se estao no classpath...", dadosDir);
            carregarDoClasspath();
            return;
        }

        carregarDeArquivos(arquivoProdutos, arquivoLotes, arquivoMovimentacoes);
    }

    private void carregarDeArquivos(File arquivoProdutos, File arquivoLotes, File arquivoMovimentacoes) throws Exception {
        List<Map<String, Object>> listaProdutosJson = objectMapper.readValue(
                arquivoProdutos, new TypeReference<>() {}
        );
        Map<Long, Produto> mapaProdutos = carregarProdutos(listaProdutosJson);

        List<Map<String, Object>> listaLotesJson = objectMapper.readValue(
                arquivoLotes, new TypeReference<>() {}
        );
        Map<Long, Lote> mapaLotes = carregarLotes(listaLotesJson, mapaProdutos);

        List<Map<String, Object>> listaMovimentacoesJson = objectMapper.readValue(
                arquivoMovimentacoes, new TypeReference<>() {}
        );
        carregarMovimentacoes(listaMovimentacoesJson, mapaLotes);

        log.info("Carga inicial de dados concluida com sucesso!");
    }

    private void carregarDoClasspath() throws Exception {
        InputStream isProdutos = getClass().getResourceAsStream("/dados/produtos.json");
        InputStream isLotes = getClass().getResourceAsStream("/dados/lotes.json");
        InputStream isMovimentacoes = getClass().getResourceAsStream("/dados/movimentacoes.json");

        if (isProdutos == null || isLotes == null || isMovimentacoes == null) {
            log.error("Arquivos de dados JSON nao encontrados no filesystem nem no classpath.");
            return;
        }

        List<Map<String, Object>> listaProdutosJson = objectMapper.readValue(isProdutos, new TypeReference<>() {});
        Map<Long, Produto> mapaProdutos = carregarProdutos(listaProdutosJson);

        List<Map<String, Object>> listaLotesJson = objectMapper.readValue(isLotes, new TypeReference<>() {});
        Map<Long, Lote> mapaLotes = carregarLotes(listaLotesJson, mapaProdutos);

        List<Map<String, Object>> listaMovimentacoesJson = objectMapper.readValue(isMovimentacoes, new TypeReference<>() {});
        carregarMovimentacoes(listaMovimentacoesJson, mapaLotes);

        log.info("Carga inicial via Classpath concluida com sucesso!");
    }

    private Map<Long, Produto> carregarProdutos(List<Map<String, Object>> listaJson) {
        Map<Long, Produto> mapa = new HashMap<>();

        for (Map<String, Object> item : listaJson) {
            Long idAntigo = ((Number) item.get("id")).longValue();
            String codigo = (String) item.get("codigo");
            String nome = (String) item.get("nome");
            String categoria = (String) item.get("categoria");
            Integer estoqueMinimo = ((Number) item.get("estoqueMinimo")).intValue();

            Produto produto = new Produto();
            produto.setCodigo(codigo);
            produto.setNome(nome);
            produto.setCategoria(categoria);
            produto.setEstoqueMinimo(estoqueMinimo);

            Produto produtoSalvo = produtoRepository.save(produto);
            mapa.put(idAntigo, produtoSalvo);
        }

        log.info("{} produtos salvos com sucesso.", mapa.size());
        return mapa;
    }

    private Map<Long, Lote> carregarLotes(List<Map<String, Object>> listaJson, Map<Long, Produto> mapaProdutos) {
        Map<Long, Lote> mapa = new HashMap<>();

        for (Map<String, Object> item : listaJson) {
            Long idAntigo = ((Number) item.get("id")).longValue();
            Long produtoIdAntigo = ((Number) item.get("produtoId")).longValue();
            String codigoLote = (String) item.get("lote");
            LocalDate validade = LocalDate.parse((String) item.get("validade"));
            LocalEstoque local = LocalEstoque.valueOf((String) item.get("local"));
            Integer quantidade = ((Number) item.get("quantidade")).intValue();

            Produto produto = mapaProdutos.get(produtoIdAntigo);
            if (produto != null) {
                Lote lote = new Lote();
                lote.setLote(codigoLote);
                lote.setProduto(produto);
                lote.setValidade(validade);
                lote.setLocal(local);
                lote.setQuantidade(quantidade);

                Lote loteSalvo = loteRepository.save(lote);
                mapa.put(idAntigo, loteSalvo);
            }
        }

        log.info("{} lotes salvos com sucesso.", mapa.size());
        return mapa;
    }

    private void carregarMovimentacoes(List<Map<String, Object>> listaJson, Map<Long, Lote> mapaLotes) {
        int salvos = 0;

        for (Map<String, Object> item : listaJson) {
            Long loteIdAntigo = ((Number) item.get("loteId")).longValue();
            TipoMovimentacao tipo = TipoMovimentacao.valueOf((String) item.get("tipo"));
            Integer quantidade = ((Number) item.get("quantidade")).intValue();
            String dataStr = (String) item.get("data");
            String observacao = (String) item.get("observacao");

            OffsetDateTime data = OffsetDateTime.parse(dataStr);

            Lote lote = mapaLotes.get(loteIdAntigo);
            if (lote != null) {
                MovimentacaoEstoque movimentacao = new MovimentacaoEstoque();
                movimentacao.setLote(lote);
                movimentacao.setTipo(tipo);
                movimentacao.setQuantidade(quantidade);
                movimentacao.setData(data);
                movimentacao.setObservacao(observacao);

                movimentacaoEstoqueRepository.save(movimentacao);
                salvos++;
            }
        }

        log.info("{} movimentacoes historicas salvas com sucesso.", salvos);
    }
}