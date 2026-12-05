import { requisicaoApi } from './api';

export const movimentacaoService = {
    listarMovimentacoes() {
        return requisicaoApi('/movimentacoes', {
            method: 'GET',
        });
    },

    registrarMovimentacao(dados) {
        return requisicaoApi('/movimentacoes', {
            method: 'POST',
            body: JSON.stringify({
                loteId: Number(dados.loteId),
                tipo: dados.tipo,
                quantidade: Number(dados.quantidade),
                observacao: dados.observacao ? dados.observacao.trim() : null,
            }),
        });
    },
};