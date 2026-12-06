'use client';

import { useState } from 'react';
import Botao from './Botao';
import BadgeStatus from './BadgeStatus';
import { authService } from '@/services/authService';

function formatarTextoVencimento(validadeIso) {
    if (!validadeIso) return 'Próx. Vencimento';
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const [ano, mes, dia] = String(validadeIso).split('-').map(Number);
    const dataValidade = new Date(ano, mes - 1, dia);
    const dias = Math.round((dataValidade - hoje) / (1000 * 60 * 60 * 24));
    if (dias < 0) return 'Vencido';
    if (dias === 0) return 'Vence hoje';
    if (dias === 1) return 'Vence em 1 dia';
    return `Vence em ${dias} dias`;
}

export default function ListaProdutos({
                                          produtos = [],
                                          filtrosAtivos = {},
                                          aoAbrirMovimentacao,
                                          aoAbrirNovoLote,
                                          carregando = false,
                                      }) {
    const [expandidos, setExpandidos] = useState({});
    const usuario = authService.obterUsuarioLogado();
    const isAdmin = usuario?.perfil === 'ADMIN';

    function alternarExpansao(produtoId) {
        setExpandidos((prev) => ({
            ...prev,
            [produtoId]: !(prev[produtoId] ?? true),
        }));
    }

    function formatarData(dataIso) {
        if (!dataIso) return '-';
        const [ano, mes, dia] = dataIso.split('-');
        return `${dia}/${mes}/${ano}`;
    }

    function filtrarLotesDoProduto(lotes, produto) {
        return lotes.filter((lote) => {
            if (filtrosAtivos.local && lote.local !== filtrosAtivos.local) {
                return false;
            }
            if (filtrosAtivos.alertaVencimento && lote.statusVencimento !== filtrosAtivos.alertaVencimento) {
                return false;
            }
            if (filtrosAtivos.termo && filtrosAtivos.termo.trim()) {
                const termoLimpo = filtrosAtivos.termo.trim().toLowerCase();
                const correspondeAoLote = lote.lote?.toLowerCase().includes(termoLimpo);
                const correspondeAoProduto =
                    produto.nome?.toLowerCase().includes(termoLimpo) ||
                    produto.codigo?.toLowerCase().includes(termoLimpo) ||
                    lote.produtoNome?.toLowerCase().includes(termoLimpo);

                if (!correspondeAoLote && !correspondeAoProduto) {
                    return false;
                }
            }
            return true;
        });
    }

    if (carregando) {
        return (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                <svg className="animate-spin h-6 w-6 mx-auto mb-2 text-teal-600" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Carregando produtos e lotes...
            </div>
        );
    }

    if (produtos.length === 0) {
        return (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                Nenhum produto encontrado com os filtros aplicados.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {produtos.map((produto) => {
                const estaExpandido = expandidos[produto.id] ?? true;
                const lotesExibidos = filtrarLotesDoProduto(produto.lotes, produto);

                return (
                    <div
                        key={produto.id}
                        className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
                    >
                        <div
                            onClick={() => alternarExpansao(produto.id)}
                            className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/50 cursor-pointer select-none"
                        >
                            <div className="flex items-start sm:items-center gap-3">
                                <button
                                    type="button"
                                    aria-expanded={estaExpandido}
                                    aria-label={`Alternar lotes de ${produto.nome}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        alternarExpansao(produto.id);
                                    }}
                                    className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer mt-0.5 sm:mt-0"
                                >
                                    <svg
                                        className={`w-5 h-5 transition-transform ${estaExpandido ? 'rotate-180' : ''}`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                                            {produto.codigo}
                                        </span>
                                        <h3 className="font-bold text-slate-800 text-base">{produto.nome}</h3>
                                        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                            {produto.categoria}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div
                                className="flex flex-wrap items-center gap-4 sm:gap-6 justify-between md:justify-end"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <span className="text-xs text-slate-400 block font-medium">Estoque Mínimo</span>
                                        <span className="text-sm font-semibold text-slate-700">{produto.estoqueMinimo} un</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-xs text-slate-400 block font-medium">Estoque Total</span>
                                        <span className="text-base font-bold text-slate-900">{produto.estoqueTotal} un</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <BadgeStatus valor={produto.statusEstoque} />
                                    {isAdmin && (
                                        <Botao
                                            variante="esquemaBorda"
                                            tamanho="pequeno"
                                            onClick={() => aoAbrirNovoLote(produto)}
                                            icone={
                                                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                </svg>
                                            }
                                        >
                                            Novo Lote
                                        </Botao>
                                    )}
                                </div>
                            </div>
                        </div>

                        {estaExpandido && (
                            <div className="p-4 sm:p-5">
                                {lotesExibidos.length === 0 ? (
                                    <p className="text-sm text-slate-400 text-center py-4">
                                        Nenhum lote corresponde aos filtros ativos.
                                    </p>
                                ) : (
                                    <>
                                        <div className="hidden md:block overflow-x-auto">
                                            <table className="w-full text-left text-sm text-slate-600">
                                                <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b border-slate-200">
                                                <tr>
                                                    <th className="px-4 py-2.5 font-semibold">Código do Lote</th>
                                                    <th className="px-4 py-2.5 font-semibold">Local de Estoque</th>
                                                    <th className="px-4 py-2.5 font-semibold">Validade</th>
                                                    <th className="px-4 py-2.5 font-semibold">Status Validade</th>
                                                    <th className="px-4 py-2.5 font-semibold text-right">Saldo Atual</th>
                                                    <th className="px-4 py-2.5 font-semibold text-right">Ações de Movimentação</th>
                                                </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                {lotesExibidos.map((lote) => (
                                                    <tr key={lote.id} className="hover:bg-slate-50/70 transition-colors">
                                                        <td className="px-4 py-3 font-mono font-medium text-slate-800">
                                                            {lote.lote}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <BadgeStatus valor={lote.local} />
                                                        </td>
                                                        <td className="px-4 py-3 font-medium text-slate-700">
                                                            {formatarData(lote.validade)}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <BadgeStatus
                                                                valor={lote.statusVencimento}
                                                                rotuloCustomizado={lote.statusVencimento === 'PROXIMO_VENCIMENTO' ? formatarTextoVencimento(lote.validade) : undefined}
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-slate-900">
                                                            {lote.quantidade} un
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            <div className="inline-flex gap-2">
                                                                <Botao
                                                                    tamanho="pequeno"
                                                                    variante="sucesso"
                                                                    onClick={() => aoAbrirMovimentacao(lote, 'ENTRADA')}
                                                                >
                                                                    + Entrada
                                                                </Botao>
                                                                <Botao
                                                                    tamanho="pequeno"
                                                                    variante="perigo"
                                                                    desabilitado={lote.quantidade === 0}
                                                                    onClick={() => aoAbrirMovimentacao(lote, 'SAIDA')}
                                                                >
                                                                    - Saída
                                                                </Botao>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 md:hidden">
                                            {lotesExibidos.map((lote) => (
                                                <div
                                                    key={lote.id}
                                                    className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 flex flex-col gap-3"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-mono font-bold text-slate-800 text-sm">
                                                            {lote.lote}
                                                        </span>
                                                        <BadgeStatus valor={lote.local} />
                                                    </div>

                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="text-slate-500">
                                                            Validade: <strong className="text-slate-700">{formatarData(lote.validade)}</strong>
                                                        </span>
                                                        <BadgeStatus
                                                            valor={lote.statusVencimento}
                                                            rotuloCustomizado={lote.statusVencimento === 'PROXIMO_VENCIMENTO' ? formatarTextoVencimento(lote.validade) : undefined}
                                                        />
                                                    </div>

                                                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                                                        <span className="text-sm font-bold text-slate-800">
                                                            Saldo: {lote.quantidade} un
                                                        </span>
                                                        <div className="flex gap-2">
                                                            <Botao
                                                                tamanho="pequeno"
                                                                variante="sucesso"
                                                                onClick={() => aoAbrirMovimentacao(lote, 'ENTRADA')}
                                                            >
                                                                + Entrada
                                                            </Botao>
                                                            <Botao
                                                                tamanho="pequeno"
                                                                variante="perigo"
                                                                desabilitado={lote.quantidade === 0}
                                                                onClick={() => aoAbrirMovimentacao(lote, 'SAIDA')}
                                                            >
                                                                - Saída
                                                            </Botao>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}