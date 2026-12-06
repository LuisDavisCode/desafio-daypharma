'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';
import Botao from '@/components/Botao';
import Input from '@/components/Input';

export default function PaginaLogin() {
    const [modo, setModo] = useState('entrar');
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const router = useRouter();

    async function handleSubmit(e) {
        e.preventDefault();
        setErro('');
        setCarregando(true);

        try {
            if (modo === 'entrar') {
                await authService.login(email, senha);
            } else {
                if (senha.length < 6) {
                    throw new Error('A senha deve ter no mínimo 6 caracteres.');
                }
                await authService.registrar(nome, email, senha);
            }
            router.push('/');
        } catch (err) {
            setErro(err.message || 'Ocorreu um erro ao processar a solicitação.');
        } finally {
            setCarregando(false);
        }
    }

    function alternarModo(novoModo) {
        setModo(novoModo);
        setErro('');
        setNome('');
        setEmail('');
        setSenha('');
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="w-14 h-14 rounded-2xl bg-teal-600 flex items-center justify-center text-white font-bold text-2xl shadow-md">
                        DP
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                    Day Pharma
                </h2>
                <p className="mt-2 text-center text-sm sm:text-base text-slate-600">
                    Sistema de Controle de Estoque e Validade
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
                <div className="bg-white py-8 px-6 sm:px-10 shadow-sm border border-slate-200 sm:rounded-2xl">
                    <div className="flex rounded-xl bg-slate-100 p-1.5 mb-6">
                        <button
                            type="button"
                            onClick={() => alternarModo('entrar')}
                            className={`flex-1 py-2.5 text-sm sm:text-base font-semibold rounded-lg transition-colors cursor-pointer ${
                                modo === 'entrar'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Entrar
                        </button>
                        <button
                            type="button"
                            onClick={() => alternarModo('registrar')}
                            className={`flex-1 py-2.5 text-sm sm:text-base font-semibold rounded-lg transition-colors cursor-pointer ${
                                modo === 'registrar'
                                    ? 'bg-white text-slate-900 shadow-sm'
                                    : 'text-slate-600 hover:text-slate-900'
                            }`}
                        >
                            Criar Conta
                        </button>
                    </div>

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {modo === 'registrar' && (
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                    Nome Completo
                                </label>
                                <Input
                                    id="nome"
                                    tipo="text"
                                    valor={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    placeholder="Seu Nome Completo"
                                    obrigatorio
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                E-mail
                            </label>
                            <Input
                                id="email"
                                tipo="email"
                                valor={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu.email@daypharma.com"
                                obrigatorio
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                Senha
                            </label>
                            <Input
                                id="senha"
                                tipo="password"
                                valor={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                placeholder="••••••••"
                                obrigatorio
                            />
                        </div>

                        {erro && (
                            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700 text-center">
                                {erro}
                            </div>
                        )}

                        <div>
                            <Botao
                                tipo="submit"
                                variante="primario"
                                tamanho="grande"
                                larguraTotal
                                desabilitado={carregando}
                            >
                                {carregando
                                    ? (modo === 'entrar' ? 'Entrando...' : 'Cadastrando...')
                                    : (modo === 'entrar' ? 'Entrar no Sistema' : 'Cadastrar e Entrar')}
                            </Botao>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}