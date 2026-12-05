export default function Botao({
                                  children,
                                  onClick,
                                  tipo = 'button',
                                  variante = 'primario',
                                  tamanho = 'medio',
                                  desabilitado = false,
                                  carregando = false,
                                  icone = null,
                                  className = '',
                              }) {
    const estilosBase = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer';

    const variantes = {
        primario: 'bg-teal-600 text-white hover:bg-teal-700 focus:ring-teal-500 shadow-xs',
        secundario: 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-400 border border-slate-200',
        perigo: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-xs',
        sucesso: 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500 shadow-xs',
        esquemaBorda: 'bg-transparent text-slate-700 border border-slate-300 hover:bg-slate-50 focus:ring-slate-400',
    };

    const tamanhos = {
        pequeno: 'text-xs px-2.5 py-1.5 gap-1.5',
        medio: 'text-sm px-4 py-2 gap-2',
        grande: 'text-base px-5 py-2.5 gap-2.5',
    };

    return (
        <button
            type={tipo}
            onClick={onClick}
            disabled={desabilitado || carregando}
            className={`${estilosBase} ${variantes[variante] || variantes.primario} ${tamanhos[tamanho] || tamanhos.medio} ${className}`}
        >
            {carregando ? (
                <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
            ) : (
                icone
            )}
            <span>{children}</span>
        </button>
    );
}