export default function CardIndicador({
                                          titulo,
                                          valor,
                                          icone,
                                          variante = 'padrao',
                                          legenda = '',
                                      }) {
    const estilosVariante = {
        padrao: {
            borda: 'border-slate-200',
            iconeFundo: 'bg-slate-100 text-slate-600',
            valorTexto: 'text-slate-800',
        },
        alerta: {
            borda: 'border-amber-200',
            iconeFundo: 'bg-amber-100 text-amber-700',
            valorTexto: 'text-amber-700',
        },
        perigo: {
            borda: 'border-rose-200',
            iconeFundo: 'bg-rose-100 text-rose-700',
            valorTexto: 'text-rose-700',
        },
        sucesso: {
            borda: 'border-teal-200',
            iconeFundo: 'bg-teal-100 text-teal-700',
            valorTexto: 'text-teal-700',
        },
    };

    const estiloAtual = estilosVariante[variante] || estilosVariante.padrao;

    return (
        <div className={`bg-white rounded-xl p-5 border ${estiloAtual.borda} shadow-xs flex items-center justify-between`}>
            <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {titulo}
        </span>
                <span className={`text-2xl font-bold tracking-tight ${estiloAtual.valorTexto}`}>
          {valor !== undefined && valor !== null ? valor : '0'}
        </span>
                {legenda && (
                    <span className="text-xs text-slate-400 font-medium">
            {legenda}
          </span>
                )}
            </div>

            {icone && (
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${estiloAtual.iconeFundo}`}>
                    {icone}
                </div>
            )}
        </div>
    );
}