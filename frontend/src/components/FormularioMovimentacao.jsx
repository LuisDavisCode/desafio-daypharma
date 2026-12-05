'use client';

import { useState } from 'react';
import Botao from './Botao';
import Input from './Input';
import BadgeStatus from './BadgeStatus';
import { movimentacaoService } from '@/services/movimentacaoService';

export default function FormularioMovimentacao({
                                                   lote,
                                                   tipoInicial = 'ENTRADA',
                                                   aoSucesso,
                                                   aoCancelar,
                                               }) {
    const [tipo, setTipo] = useState(tipoInicial);
    const [quantidade, setQuantidade] = useState('');
    const [observacao, setObservacao] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [erroApi, setErroApi] = useState('');
    const [errosValidacao, setErrosValidacao] = useState({});

    function validar() {
        const novosErros = {};

        if (!/^[1-9]\d*$/.test(String(quantidade).trim())) {
            novosErros.quantidade = 'Informe apenas um número inteiro maior ou igual a 1.';
        } else {
            const qtdNum = Number(quantidade);
            if (tipo === 'SAIDA' && qtdNum > lote.quantidade) {
                novosErros.quantidade = `A quantidade não pode exceder o saldo disponível no lote (${lote.quantidade})`;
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
            await movimentacaoService.registrarMovimentacao({
                loteId: lote.id,
                tipo,
                quantidade: Number(quantidade),
                observacao,
            });
            aoSucesso();
        } catch (erro) {
            setErroApi(erro.message || 'Falha ao registrar movimentação.');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <form onSubmit={submeter} className="flex flex-col gap-4">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-sm space-y-1.5">
                <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Produto:</span>
                    <span className="font-semibold text-slate-800">{lote.produtoNome}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Lote:</span>
                    <span className="font-mono font-semibold text-slate-800">{lote.lote}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Local:</span>
                    <BadgeStatus valor={lote.local} />
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                    <span className="text-slate-500 font-medium">Saldo Atual:</span>
                    <span className="font-bold text-slate-900 text-base">{lote.quantidade} un</span>
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                    Tipo de Movimentação <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => setTipo('ENTRADA')}
                        className={`py-2 px-3 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                            tipo === 'ENTRADA'
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                    >
                        + ENTRADA
                    </button>
                    <button
                        type="button"
                        onClick={() => setTipo('SAIDA')}
                        className={`py-2 px-3 text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                            tipo === 'SAIDA'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                    >
                        - SAÍDA
                    </button>
                </div>
            </div>

            <Input
                label="Quantidade"
                id="quantidade"
                tipo="integer"
                valor={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
                placeholder="Ex: 10"
                obrigatorio
                erro={errosValidacao.quantidade}
            />

            <Input
                label="Observação"
                id="observacao"
                tipo="textarea"
                valor={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Motivo ou detalhe da movimentação (opcional)"
            />

            {erroApi && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
                    {erroApi}
                </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <Botao variante="secundario" onClick={aoCancelar} desabilitado={carregando}>
                    Cancelar
                </Botao>
                <Botao
                    tipo="submit"
                    variante={tipo === 'ENTRADA' ? 'sucesso' : 'perigo'}
                    carregando={carregando}
                >
                    Confirmar {tipo === 'ENTRADA' ? 'Entrada' : 'Saída'}
                </Botao>
            </div>
        </form>
    );
}