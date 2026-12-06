'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BadgeStatus from '@/components/BadgeStatus';
import Botao from '@/components/Botao';
import { movimentacaoService } from '@/services/movimentacaoService';
import { authService } from '@/services/authService';

export default function PaginaMovimentacoes() {
    const router = useRouter();
    const [movimentacoes, setMovimentacoes] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [dataInicio, setDataInicio] = useState('');
    const [dataFim, setDataFim] = useState('');
    const [termoBusca, setTermoBusca] = useState('');
    const [tipoFiltro, setTipoFiltro] = useState('');

    async function carregarHistorico() {
        if (!authService.obterToken()) {
            router.replace('/login');
            return;
        }

        setCarregando(true);
        setErro('');
        try {
            const dados = await movimentacaoService.listarMovimentacoes();
            setMovimentacoes(dados);
        } catch (err) {
            setErro(err.message || 'Erro ao carregar o histórico de movimentações.');
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        if (!authService.obterToken()) {
            router.replace('/login');
            return;
        }

        carregarHistorico();
    }, [router]);

    function formatarDataHora(dataIso) {
        if (!dataIso) return '-';
        const dataObj = new Date(dataIso);
        return dataObj.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    }

    const movimentacoesFiltradas = movimentacoes.filter((item) => {
        if (!item.data) return false;
        const dataItemStr = item.data.slice(0, 10);

        if (dataInicio && dataItemStr < dataInicio) {
            return false;
        }
        if (dataFim && dataItemStr > dataFim) {
            return false;
        }
        if (tipoFiltro && item.tipo !== tipoFiltro) {
            return false;
        }
        if (termoBusca && termoBusca.trim()) {
            const termoLimpo = termoBusca.trim().toLowerCase();
            const correspondeNome = item.produtoNome?.toLowerCase().includes(termoLimpo);
            const correspondeCodigo = item.produtoCodigo?.toLowerCase().includes(termoLimpo);
            const correspondeLote = item.loteCodigo?.toLowerCase().includes(termoLimpo);

            if (!correspondeNome && !correspondeCodigo && !correspondeLote) {
                return false;
            }
        }
        return true;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        Histórico de Movimentações
                    </h1>
                    <p className="text-sm text-slate-500">
                        Registro cronológico auditável de todas as entradas e saídas de estoque.
                    </p>
                </div>

                <Botao
                    variante="secundario"
                    onClick={carregarHistorico}
                    desabilitado={carregando}
                    icone={
                        <svg
                            className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                            />
                        </svg>
                    }
                >
                    Atualizar Lista
                </Botao>
            </div>

            {erro && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
                    {erro}
                </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="flex flex-wrap items-center gap-3">
                    <input
                        type="text"
                        placeholder="Buscar produto, código ou lote..."
                        value={termoBusca}
                        onChange={(e) => setTermoBusca(e.target.value)}
                        className="px-3 py-1 text-xs rounded-lg border border-slate-300 w-56 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <select
                        value={tipoFiltro}
                        onChange={(e) => setTipoFiltro(e.target.value)}
                        className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                        <option value="">Todos os tipos</option>
                        <option value="ENTRADA">Entradas</option>
                        <option value="SAIDA">Saídas</option>
                    </select>
                    <span className="text-xs font-semibold text-slate-600">Período:</span>
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500">De</span>
                        <input
                            type="date"
                            value={dataInicio}
                            onChange={(e) => setDataInicio(e.target.value)}
                            className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                    </div>
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500">Até</span>
                        <input
                            type="date"
                            value={dataFim}
                            onChange={(e) => setDataFim(e.target.value)}
                            className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                    </div>
                    {(dataInicio || dataFim || termoBusca || tipoFiltro) && (
                        <button
                            onClick={() => {
                                setDataInicio('');
                                setDataFim('');
                                setTermoBusca('');
                                setTipoFiltro('');
                            }}
                            className="text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
                        >
                            Limpar
                        </button>
                    )}
                </div>

                <div className="text-xs text-slate-500">
                    {movimentacoesFiltradas.length} registro(s)
                </div>
            </div>

            {carregando ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                    <svg className="animate-spin h-6 w-6 mx-auto mb-2 text-teal-600" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Carregando movimentações...
                </div>
            ) : movimentacoes.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                    Nenhuma movimentação registrada até o momento.
                </div>
            ) : movimentacoesFiltradas.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500">
                    Nenhuma movimentação encontrada no período selecionado.
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="text-xs uppercase bg-slate-50 text-slate-500 border-b border-slate-200">
                            <tr>
                                <th className="px-5 py-3 font-semibold">Data / Hora</th>
                                <th className="px-5 py-3 font-semibold">Tipo</th>
                                <th className="px-5 py-3 font-semibold">Produto</th>
                                <th className="px-5 py-3 font-semibold">Lote</th>
                                <th className="px-5 py-3 font-semibold">Local</th>
                                <th className="px-5 py-3 font-semibold text-right">Quantidade</th>
                                <th className="px-5 py-3 font-semibold">Observação</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                            {movimentacoesFiltradas.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                                        {formatarDataHora(item.data)}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <BadgeStatus valor={item.tipo} />
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="font-semibold text-slate-800">{item.produtoNome}</div>
                                        <span className="font-mono text-xs text-slate-400">{item.produtoCodigo}</span>
                                    </td>
                                    <td className="px-5 py-3.5 font-mono font-medium text-slate-700">
                                        {item.loteCodigo}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <BadgeStatus valor={item.local} />
                                    </td>
                                    <td
                                        className={`px-5 py-3.5 text-right font-bold text-sm whitespace-nowrap ${
                                            item.tipo === 'ENTRADA' ? 'text-teal-700' : 'text-rose-700'
                                        }`}
                                    >
                                        {item.tipo === 'ENTRADA' ? '+' : '-'}
                                        {item.quantidade} un
                                    </td>
                                    <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                                        {item.observacao || '-'}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="grid grid-cols-1 divide-y divide-slate-100 md:hidden">
                        {movimentacoesFiltradas.map((item) => (
                            <div key={item.id} className="p-4 space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <BadgeStatus valor={item.tipo} />
                                    <span className="text-xs text-slate-400 font-medium">
                                        {formatarDataHora(item.data)}
                                    </span>
                                </div>

                                <div>
                                    <h4 className="font-bold text-slate-800 text-sm">{item.produtoNome}</h4>
                                    <span className="font-mono text-xs text-slate-500">{item.produtoCodigo}</span>
                                </div>

                                <div className="flex items-center justify-between text-xs pt-1">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                                            {item.loteCodigo}
                                        </span>
                                        <BadgeStatus valor={item.local} />
                                    </div>
                                    <span
                                        className={`font-bold text-sm ${
                                            item.tipo === 'ENTRADA' ? 'text-teal-700' : 'text-rose-700'
                                        }`}
                                    >
                                        {item.tipo === 'ENTRADA' ? '+' : '-'}
                                        {item.quantidade} un
                                    </span>
                                </div>

                                {item.observacao && (
                                    <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded border border-slate-100">
                                        Obs: {item.observacao}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}