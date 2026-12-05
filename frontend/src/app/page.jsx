'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import CardIndicador from '@/components/CardIndicador';
import ListaProdutos from '@/components/ListaProdutos';
import Modal from '@/components/Modal';
import FormularioMovimentacao from '@/components/FormularioMovimentacao';
import FormularioNovoProduto from '@/components/FormularioNovoProduto';
import Botao from '@/components/Botao';
import Input from '@/components/Input';
import { produtoService } from '@/services/produtoService';
import { authService } from '@/services/authService';

export default function PaginaPrincipal() {
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);
    const [produtos, setProdutos] = useState([]);
    const [resumo, setResumo] = useState({
        totalProdutos: 0,
        produtosAbaixoMinimo: 0,
        lotesProximosVencimento: 0,
        lotesVencidos: 0,
    });
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const [busca, setBusca] = useState('');
    const [localFiltro, setLocalFiltro] = useState('');
    const [alertaEstoque, setAlertaEstoque] = useState('');
    const [alertaVencimento, setAlertaVencimento] = useState('');

    const [modalProdutoAberto, setModalProdutoAberto] = useState(false);
    const [modalLoteAberto, setModalLoteAberto] = useState(false);
    const [produtoSelecionadoParaLote, setProdutoSelecionadoParaLote] = useState(null);

    const [modalMovimentacaoAberto, setModalMovimentacaoAberto] = useState(false);
    const [loteSelecionadoParaMov, setLoteSelecionadoParaMov] = useState(null);
    const [tipoMovimentacaoSelecionada, setTipoMovimentacaoSelecionada] = useState('ENTRADA');

    const carregarDados = useCallback(async () => {
        if (!authService.obterToken()) {
            router.replace('/login');
            return;
        }

        setCarregando(true);
        setErro('');
        try {
            const [listaProdutos, resumoDashboard] = await Promise.all([
                produtoService.listarProdutos({
                    termo: busca,
                    local: localFiltro || undefined,
                    alertaEstoque: alertaEstoque || undefined,
                    alertaVencimento: alertaVencimento || undefined,
                }),
                produtoService.obterResumoDashboard(),
            ]);

            setProdutos(listaProdutos);
            setResumo(resumoDashboard);
        } catch (err) {
            setErro(err.message || 'Erro ao carregar dados do estoque.');
        } finally {
            setCarregando(false);
        }
    }, [busca, localFiltro, alertaEstoque, alertaVencimento, router]);

    useEffect(() => {
        const usuarioAtual = authService.obterUsuarioLogado();
        if (!usuarioAtual || !authService.obterToken()) {
            router.replace('/login');
            return;
        }
        setUsuario(usuarioAtual);

        const temporizador = setTimeout(() => {
            carregarDados();
        }, 250);

        return () => clearTimeout(temporizador);
    }, [carregarDados, router]);

    function abrirModalMovimentacao(lote, tipo) {
        setLoteSelecionadoParaMov(lote);
        setTipoMovimentacaoSelecionada(tipo);
        setModalMovimentacaoAberto(true);
    }

    function fecharModalMovimentacao() {
        setModalMovimentacaoAberto(false);
        setLoteSelecionadoParaMov(null);
    }

    function abrirModalNovoLote(produto) {
        setProdutoSelecionadoParaLote(produto);
        setModalLoteAberto(true);
    }

    function fecharModalNovoLote() {
        setModalLoteAberto(false);
        setProdutoSelecionadoParaLote(null);
    }

    function aplicarFiltroRapidoEstoque(status) {
        setAlertaEstoque((prev) => (prev === status ? '' : status));
    }

    function aplicarFiltroRapidoVencimento(status) {
        setAlertaVencimento((prev) => (prev === status ? '' : status));
    }

    const isAdmin = usuario?.perfil === 'ADMIN';

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        Controle de Estoque e Validade
                    </h1>
                    <p className="text-sm text-slate-500">
                        Acompanhamento de medicamentos, posições físicas e rastreabilidade por lote.
                    </p>
                </div>

                {isAdmin && (
                    <Botao
                        variante="primario"
                        onClick={() => setModalProdutoAberto(true)}
                        icone={
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                        }
                    >
                        Novo Produto
                    </Botao>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <CardIndicador
                    titulo="Total de Produtos"
                    valor={resumo.totalProdutos}
                    legenda="Itens cadastrados"
                    variante="padrao"
                    icone={
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    }
                />

                <div
                    className="cursor-pointer transition-transform hover:scale-[1.01]"
                    onClick={() => aplicarFiltroRapidoEstoque('ABAIXO_MINIMO')}
                >
                    <CardIndicador
                        titulo="Abaixo do Mínimo"
                        valor={resumo.produtosAbaixoMinimo}
                        legenda="Clique para filtrar"
                        variante="alerta"
                        icone={
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        }
                    />
                </div>

                <div
                    className="cursor-pointer transition-transform hover:scale-[1.01]"
                    onClick={() => aplicarFiltroRapidoVencimento('PROXIMO_VENCIMENTO')}
                >
                    <CardIndicador
                        titulo="Próximos do Vencimento"
                        valor={resumo.lotesProximosVencimento}
                        legenda="Vence em até 60 dias"
                        variante="alerta"
                        icone={
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                    />
                </div>

                <div
                    className="cursor-pointer transition-transform hover:scale-[1.01]"
                    onClick={() => aplicarFiltroRapidoVencimento('VENCIDO')}
                >
                    <CardIndicador
                        titulo="Lotes Vencidos"
                        valor={resumo.lotesVencidos}
                        legenda="Impróprios para uso"
                        variante="perigo"
                        icone={
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                            </svg>
                        }
                    />
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                        <Input
                            id="busca"
                            valor={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            placeholder="Buscar por nome do produto, código (Ex: MED-001) ou lote (Ex: DIP-A2401)..."
                        />
                    </div>

                    <div>
                        <Input
                            id="local"
                            tipo="select"
                            valor={localFiltro}
                            onChange={(e) => setLocalFiltro(e.target.value)}
                            placeholder="Todos os Locais de Estoque"
                            opcoes={[
                                { valor: 'CENTRAL', rotulo: 'Almoxarifado Central' },
                                { valor: 'FRACIONADOS', rotulo: 'Fracionados' },
                                { valor: 'CONTROLADOS', rotulo: 'Controlados' },
                                { valor: 'VOLUMOSOS', rotulo: 'Volumosos' },
                            ]}
                        />
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-500 uppercase mr-1">
                        Filtros Ativos:
                    </span>

                    <button
                        type="button"
                        onClick={() => aplicarFiltroRapidoEstoque('ABAIXO_MINIMO')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            alertaEstoque === 'ABAIXO_MINIMO'
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                    >
                        Abaixo do Mínimo
                    </button>

                    <button
                        type="button"
                        onClick={() => aplicarFiltroRapidoEstoque('SEM_ESTOQUE')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            alertaEstoque === 'SEM_ESTOQUE'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        }`}
                    >
                        Sem Estoque
                    </button>

                    <button
                        type="button"
                        onClick={() => aplicarFiltroRapidoVencimento('PROXIMO_VENCIMENTO')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            alertaVencimento === 'PROXIMO_VENCIMENTO'
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                    >
                        Vencimento Próximo
                    </button>

                    <button
                        type="button"
                        onClick={() => aplicarFiltroRapidoVencimento('VENCIDO')}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            alertaVencimento === 'VENCIDO'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        }`}
                    >
                        Lotes Vencidos
                    </button>

                    {(busca || localFiltro || alertaEstoque || alertaVencimento) && (
                        <button
                            type="button"
                            onClick={() => {
                                setBusca('');
                                setLocalFiltro('');
                                setAlertaEstoque('');
                                setAlertaVencimento('');
                            }}
                            className="text-xs text-slate-500 hover:text-slate-800 underline ml-auto cursor-pointer"
                        >
                            Limpar filtros
                        </button>
                    )}
                </div>
            </div>

            {erro && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700">
                    {erro}
                </div>
            )}

            <ListaProdutos
                produtos={produtos}
                filtrosAtivos={{
                    local: localFiltro,
                    alertaVencimento: alertaVencimento,
                    termo: busca,
                }}
                aoAbrirMovimentacao={abrirModalMovimentacao}
                aoAbrirNovoLote={abrirModalNovoLote}
                carregando={carregando}
                ehAdmin={isAdmin}
            />

            <Modal
                aberto={modalProdutoAberto}
                aoFechar={() => setModalProdutoAberto(false)}
                titulo="Cadastrar Novo Produto"
                tamanho="grande"
            >
                <FormularioNovoProduto
                    aoSucesso={() => {
                        setModalProdutoAberto(false);
                        carregarDados();
                    }}
                    aoCancelar={() => setModalProdutoAberto(false)}
                />
            </Modal>

            <Modal
                aberto={modalLoteAberto}
                aoFechar={fecharModalNovoLote}
                titulo="Adicionar Lote a Produto Existente"
                tamanho="medio"
            >
                <FormularioNovoProduto
                    produtoParaLote={produtoSelecionadoParaLote}
                    aoSucesso={() => {
                        fecharModalNovoLote();
                        carregarDados();
                    }}
                    aoCancelar={fecharModalNovoLote}
                />
            </Modal>

            <Modal
                aberto={modalMovimentacaoAberto}
                aoFechar={fecharModalMovimentacao}
                titulo={`Registrar ${tipoMovimentacaoSelecionada === 'ENTRADA' ? 'Entrada' : 'Saída'} no Lote`}
                tamanho="medio"
            >
                {loteSelecionadoParaMov && (
                    <FormularioMovimentacao
                        lote={loteSelecionadoParaMov}
                        tipoInicial={tipoMovimentacaoSelecionada}
                        aoSucesso={() => {
                            fecharModalMovimentacao();
                            carregarDados();
                        }}
                        aoCancelar={fecharModalMovimentacao}
                    />
                )}
            </Modal>
        </div>
    );
}