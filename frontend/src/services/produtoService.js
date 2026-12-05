import { requisicaoApi } from './api';

export const produtoService = {
    listarProdutos(filtros = {}) {
        const parametros = new URLSearchParams();

        if (filtros.termo && filtros.termo.trim()) {
            parametros.append('termo', filtros.termo.trim());
        }
        if (filtros.local) {
            parametros.append('local', filtros.local);
        }
        if (filtros.alertaEstoque) {
            parametros.append('alertaEstoque', filtros.alertaEstoque);
        }
        if (filtros.alertaVencimento) {
            parametros.append('alertaVencimento', filtros.alertaVencimento);
        }

        const consulta = parametros.toString();
        return requisicaoApi(`/produtos${consulta ? `?${consulta}` : ''}`, {
            method: 'GET',
        });
    },

    buscarProdutoPorId(id) {
        return requisicaoApi(`/produtos/${id}`, {
            method: 'GET',
        });
    },

    criarProduto(dados) {
        return requisicaoApi('/produtos', {
            method: 'POST',
            body: JSON.stringify({
                codigo: dados.codigo,
                nome: dados.nome,
                categoria: dados.categoria,
                estoqueMinimo: Number(dados.estoqueMinimo),
            }),
        });
    },

    adicionarLote(produtoId, dados) {
        return requisicaoApi(`/produtos/${produtoId}/lotes`, {
            method: 'POST',
            body: JSON.stringify({
                lote: dados.lote,
                validade: dados.validade,
                local: dados.local,
                quantidade: Number(dados.quantidade),
            }),
        });
    },

    obterResumoDashboard() {
        return requisicaoApi('/dashboard/resumo', {
            method: 'GET',
        });
    },
};