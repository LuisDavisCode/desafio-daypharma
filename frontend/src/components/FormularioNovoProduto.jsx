'use client';

import { useState } from 'react';
import Botao from './Botao';
import Input from './Input';
import { produtoService } from '@/services/produtoService';

export default function FormularioNovoProduto({
                                                  produtoParaLote = null,
                                                  aoSucesso,
                                                  aoCancelar,
                                              }) {
    const opcoesLocais = [
        { valor: 'CENTRAL', rotulo: 'Almoxarifado Central' },
        { valor: 'FRACIONADOS', rotulo: 'Fracionados' },
        { valor: 'CONTROLADOS', rotulo: 'Controlados' },
        { valor: 'VOLUMOSOS', rotulo: 'Volumosos' },
    ];

    const [codigo, setCodigo] = useState('');
    const [nome, setNome] = useState('');
    const [categoria, setCategoria] = useState('');
    const [estoqueMinimo, setEstoqueMinimo] = useState('');

    const [incluirLoteInicial, setIncluirLoteInicial] = useState(false);
    const [lote, setLote] = useState('');
    const [validade, setValidade] = useState('');
    const [local, setLocal] = useState('CENTRAL');
    const [quantidade, setQuantidade] = useState('');

    const [carregando, setCarregando] = useState(false);
    const [erroApi, setErroApi] = useState('');
    const [errosValidacao, setErrosValidacao] = useState({});

    const modoApenasLote = Boolean(produtoParaLote);

    function validar() {
        const novosErros = {};

        if (!modoApenasLote) {
            const codigoLimpo = codigo.trim().toUpperCase();
            const regexCodigo = /^[A-Z0-9-]{3,20}$/;

            if (!codigoLimpo) {
                novosErros.codigo = 'O código do produto é obrigatório';
            } else if (!regexCodigo.test(codigoLimpo)) {
                novosErros.codigo = 'Código inválido. Use entre 3 e 20 caracteres com letras maiúsculas, números ou hífen (ex: MED-007)';
            }

            const nomeLimpo = nome.trim();
            if (!nomeLimpo) {
                novosErros.nome = 'O nome do produto é obrigatório';
            } else if (nomeLimpo.length < 3 || nomeLimpo.length > 100) {
                novosErros.nome = 'O nome deve ter entre 3 e 100 caracteres';
            }

            const categoriaLimpa = categoria.trim();
            const regexCategoria = /^(?=.*[A-Za-zÀ-ÿ])[A-Za-zÀ-ÿ0-9\s\-/]+$/;

            if (!categoriaLimpa) {
                novosErros.categoria = 'A categoria é obrigatória';
            } else if (categoriaLimpa.length < 3 || categoriaLimpa.length > 60 || !regexCategoria.test(categoriaLimpa)) {
                novosErros.categoria = 'Informe uma categoria válida (deve conter letras, sem apenas números ou símbolos).';
            }

            if (!/^[1-9]\d*$/.test(String(estoqueMinimo).trim())) {
                novosErros.estoqueMinimo = 'O estoque mínimo deve ser um número inteiro igual ou superior a 1';
            }
        }

        if (modoApenasLote || incluirLoteInicial) {
            if (!lote.trim()) {
                novosErros.lote = 'O código do lote é obrigatório';
            }
            if (!validade) {
                novosErros.validade = 'A validade é obrigatória';
            }
            if (!local) {
                novosErros.local = 'Selecione o local de estoque';
            }
            if (!/^\d+$/.test(String(quantidade).trim())) {
                novosErros.quantidade = 'A quantidade deve ser um número inteiro válido';
            }
        }

        setErrosValidacao(novosErros);
        return Object.keys(novosErros).length === 0;
    }

    async function submeter(evento) {
        evento.preventDefault();
        setErroApi('');

        if (!validar()) return;

        setCarregando(true);
        try {
            if (modoApenasLote) {
                await produtoService.adicionarLote(produtoParaLote.id, {
                    lote: lote.trim().toUpperCase(),
                    validade,
                    local,
                    quantidade: Number(quantidade),
                });
            } else {
                const novoProduto = await produtoService.criarProduto({
                    codigo: codigo.trim().toUpperCase(),
                    nome: nome.trim(),
                    categoria: categoria.trim(),
                    estoqueMinimo: Number(estoqueMinimo),
                });

                if (incluirLoteInicial) {
                    await produtoService.adicionarLote(novoProduto.id, {
                        lote: lote.trim().toUpperCase(),
                        validade,
                        local,
                        quantidade: Number(quantidade),
                    });
                }
            }

            aoSucesso();
        } catch (erro) {
            setErroApi(erro.message || 'Falha ao salvar produto/lote.');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <form onSubmit={submeter} className="flex flex-col gap-4">
            {modoApenasLote ? (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-sm">
                    <span className="text-slate-500 font-medium">Produto: </span>
                    <span className="font-semibold text-slate-800">
                        {produtoParaLote.codigo} - {produtoParaLote.nome}
                    </span>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                            label="Código do Produto"
                            id="codigo"
                            valor={codigo}
                            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                            placeholder="Ex: MED-007"
                            obrigatorio
                            erro={errosValidacao.codigo}
                            dica="Apenas letras, números e hífen"
                        />

                        <Input
                            label="Categoria"
                            id="categoria"
                            valor={categoria}
                            onChange={(e) => setCategoria(e.target.value)}
                            placeholder="Ex: Analgésicos"
                            obrigatorio
                            erro={errosValidacao.categoria}
                        />
                    </div>

                    <Input
                        label="Nome do Produto"
                        id="nome"
                        valor={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Ex: Amoxicilina + Clavulanato 500mg"
                        obrigatorio
                        erro={errosValidacao.nome}
                    />

                    <Input
                        label="Estoque Mínimo"
                        id="estoqueMinimo"
                        tipo="integer"
                        valor={estoqueMinimo}
                        onChange={(e) => setEstoqueMinimo(e.target.value)}
                        placeholder="Ex: 30"
                        obrigatorio
                        erro={errosValidacao.estoqueMinimo}
                        dica="Quantidade mínima recomendada em estoque (mínimo 1)"
                    />

                    <div className="pt-2 border-t border-slate-200">
                        <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
                            <input
                                type="checkbox"
                                checked={incluirLoteInicial}
                                onChange={(e) => setIncluirLoteInicial(e.target.checked)}
                                className="w-4 h-4 text-teal-600 rounded border-slate-300 focus:ring-teal-500"
                            />
                            Cadastrar lote inicial com estoque
                        </label>
                    </div>
                </>
            )}

            {(modoApenasLote || incluirLoteInicial) && (
                <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 flex flex-col gap-3">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                        Dados do Lote
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                            label="Código do Lote"
                            id="lote"
                            valor={lote}
                            onChange={(e) => setLote(e.target.value.toUpperCase())}
                            placeholder="Ex: AMX-E2501"
                            obrigatorio
                            erro={errosValidacao.lote}
                        />

                        <Input
                            label="Data de Validade"
                            id="validade"
                            tipo="date"
                            valor={validade}
                            onChange={(e) => setValidade(e.target.value)}
                            obrigatorio
                            erro={errosValidacao.validade}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                            label="Local de Estoque"
                            id="local"
                            tipo="select"
                            valor={local}
                            onChange={(e) => setLocal(e.target.value)}
                            opcoes={opcoesLocais}
                            obrigatorio
                            erro={errosValidacao.local}
                        />

                        <Input
                            label="Quantidade Inicial"
                            id="quantidade"
                            tipo="integer"
                            valor={quantidade}
                            onChange={(e) => setQuantidade(e.target.value)}
                            placeholder="Ex: 50"
                            obrigatorio
                            erro={errosValidacao.quantidade}
                        />
                    </div>
                </div>
            )}

            {erroApi && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                    {erroApi}
                </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <Botao variante="secundario" onClick={aoCancelar} desabilitado={carregando}>
                    Cancelar
                </Botao>
                <Botao tipo="submit" carregando={carregando}>
                    {modoApenasLote ? 'Salvar Lote' : 'Cadastrar Produto'}
                </Botao>
            </div>
        </form>
    );
}