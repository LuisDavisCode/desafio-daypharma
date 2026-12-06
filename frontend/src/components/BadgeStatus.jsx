export default function BadgeStatus({ tipo, valor, rotuloCustomizado }) {
    const configuracoes = {
        // Status do Estoque (StatusEstoque)
        NORMAL: {
            rotulo: 'Normal',
            estilo: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            ponto: 'bg-emerald-500',
        },
        ABAIXO_MINIMO: {
            rotulo: 'Abaixo do Mínimo',
            estilo: 'bg-amber-50 text-amber-700 border-amber-200',
            ponto: 'bg-amber-500',
        },
        SEM_ESTOQUE: {
            rotulo: 'Sem Estoque',
            estilo: 'bg-rose-50 text-rose-700 border-rose-200',
            ponto: 'bg-rose-500',
        },

        // Status de Vencimento (StatusVencimento)
        VALIDO: {
            rotulo: 'Válido',
            estilo: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            ponto: 'bg-emerald-500',
        },
        PROXIMO_VENCIMENTO: {
            rotulo: 'Próx. Vencimento',
            estilo: 'bg-amber-50 text-amber-700 border-amber-200',
            ponto: 'bg-amber-500',
        },
        VENCIDO: {
            rotulo: 'Vencido',
            estilo: 'bg-rose-50 text-rose-700 border-rose-200',
            ponto: 'bg-rose-500',
        },

        // Tipo de Movimentação (TipoMovimentacao)
        ENTRADA: {
            rotulo: 'Entrada',
            estilo: 'bg-teal-50 text-teal-700 border-teal-200',
            ponto: 'bg-teal-500',
        },
        SAIDA: {
            rotulo: 'Saída',
            estilo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            ponto: 'bg-indigo-500',
        },

        // Locais de Estoque (LocalEstoque)
        CENTRAL: {
            rotulo: 'Central',
            estilo: 'bg-slate-100 text-slate-700 border-slate-200',
            ponto: 'bg-slate-400',
        },
        FRACIONADOS: {
            rotulo: 'Fracionados',
            estilo: 'bg-purple-50 text-purple-700 border-purple-200',
            ponto: 'bg-purple-400',
        },
        CONTROLADOS: {
            rotulo: 'Controlados',
            estilo: 'bg-orange-50 text-orange-700 border-orange-200',
            ponto: 'bg-orange-400',
        },
        VOLUMOSOS: {
            rotulo: 'Volumosos',
            estilo: 'bg-blue-50 text-blue-700 border-blue-200',
            ponto: 'bg-blue-400',
        },
    };

    const chave = valor ? valor.toString().toUpperCase() : '';
    const item = configuracoes[chave] || {
        rotulo: valor || '-',
        estilo: 'bg-slate-100 text-slate-600 border-slate-200',
        ponto: 'bg-slate-400',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${item.estilo}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${item.ponto}`} />
            {rotuloCustomizado || item.rotulo}
        </span>
    );
}
