'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/services/authService';
import { useEffect, useState } from 'react';

export default function Navbar() {
    const caminhoAtual = usePathname();
    const router = useRouter();
    const [usuario, setUsuario] = useState(null);

    useEffect(() => {
        setUsuario(authService.obterUsuarioLogado());
    }, [caminhoAtual]);

    if (caminhoAtual === '/login') {
        return null;
    }

    const links = [
        { href: '/', rotulo: 'Estoque e Lotes' },
        { href: '/movimentacoes', rotulo: 'Movimentações' },
    ];

    function handleLogout() {
        authService.logout();
        router.push('/login');
    }

    return (
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center py-3.5 sm:py-4 md:py-0 md:h-20 gap-3 md:gap-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between md:justify-start gap-3 md:gap-8">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="flex items-center gap-3">
                                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-xs">
                                    DP
                                </div>
                                <div className="flex flex-col">
                                    <span className="font-bold text-lg sm:text-xl text-slate-800 leading-tight">
                                        Day Pharma
                                    </span>
                                    <span className="text-xs sm:text-sm text-slate-500 font-medium">
                                        Controle de Estoque
                                    </span>
                                </div>
                            </Link>

                            <div className="flex items-center gap-2 md:hidden">
                                {usuario && (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                                        {usuario?.perfil === 'ADMIN' ? 'Admin' : 'Operador'}
                                    </span>
                                )}
                            </div>
                        </div>

                        <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                            {links.map((link) => {
                                const ativo = caminhoAtual === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`px-3 py-1.5 md:px-4 md:py-2.5 rounded-xl text-xs md:text-sm font-semibold whitespace-nowrap transition-colors ${
                                            ativo
                                                ? 'bg-teal-50 text-teal-700 font-bold'
                                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                        }`}
                                    >
                                        {link.rotulo}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                        {usuario && (
                            <div className="flex items-center gap-3.5">
                                <div className="text-left md:text-right">
                                    <span className="text-xs sm:text-sm font-bold text-slate-700 block leading-tight">{usuario.nome}</span>
                                    <span className="text-[11px] sm:text-xs text-slate-400 block">{usuario.email}</span>
                                </div>
                                <span className={`hidden md:inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${
                                    usuario.perfil === 'ADMIN'
                                        ? 'bg-teal-50 text-teal-700 border-teal-200'
                                        : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}>
                                    {usuario.perfil}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer border border-rose-200"
                                    title="Sair do Sistema"
                                >
                                    Sair
                                </button>
                            </div>
                        )}
                        <div className="hidden md:flex items-center gap-2 pl-3 border-l border-slate-200">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
                                Operacional
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}