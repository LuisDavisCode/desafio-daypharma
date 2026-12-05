'use client';

import { useEffect } from 'react';

export default function Modal({
                                  aberto,
                                  aoFechar,
                                  titulo,
                                  children,
                                  tamanho = 'medio',
                              }) {
    useEffect(() => {
        function lidarComEsc(evento) {
            if (evento.key === 'Escape' && aberto) {
                aoFechar();
            }
        }

        if (aberto) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', lidarComEsc);
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', lidarComEsc);
        };
    }, [aberto, aoFechar]);

    if (!aberto) return null;

    const tamanhos = {
        pequeno: 'max-w-md',
        medio: 'max-w-lg',
        grande: 'max-w-2xl',
        extraGrande: 'max-w-4xl',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
                onClick={aoFechar}
            />

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-modal"
                className={`relative w-full ${tamanhos[tamanho] || tamanhos.medio} bg-white rounded-xl shadow-xl border border-slate-200 z-10 overflow-hidden flex flex-col max-h-[90vh]`}
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
                    <h3 id="titulo-modal" className="text-base font-semibold text-slate-800">
                        {titulo}
                    </h3>
                    <button
                        type="button"
                        onClick={aoFechar}
                        aria-label="Fechar modal"
                        className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="px-6 py-4 overflow-y-auto">{children}</div>
            </div>
        </div>
    );
}