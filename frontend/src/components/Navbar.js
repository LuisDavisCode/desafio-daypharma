'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
    const caminhoAtual = usePathname();

    const links = [
        { href: '/', rotulo: 'Dashboard' },
        { href: '/produtos', rotulo: 'Produtos e Lotes' },
        { href: '/movimentacoes', rotulo: 'Movimentações' },
    ];

    return (
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-lg shadow-xs">
                                DP
                            </div>
                            <div className="flex flex-col">
                <span className="font-bold text-lg text-slate-800 leading-tight">
                  Day Pharma
                </span>
                                <span className="text-xs text-slate-500 font-medium">
                  Controle de Estoque
                </span>
                            </div>
                        </Link>

                        <nav className="hidden md:flex items-center gap-1">
                            {links.map((link) => {
                                const ativo = caminhoAtual === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                                            ativo
                                                ? 'bg-teal-50 text-teal-700 font-semibold'
                                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                                        }`}
                                    >
                                        {link.rotulo}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              Sistema Operacional
            </span>
                    </div>
                </div>
            </div>
        </header>
    );
}