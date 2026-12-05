export default function Input({
                                  label,
                                  id,
                                  nome,
                                  tipo = 'text',
                                  valor,
                                  onChange,
                                  placeholder = '',
                                  erro = '',
                                  obrigatorio = false,
                                  desabilitado = false,
                                  dica = '',
                                  opcoes = [],
                                  className = '',
                              }) {
    const estiloCampo = `w-full rounded-lg border px-3.5 py-2 text-sm text-slate-800 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors ${
        erro ? 'border-rose-400 focus:ring-rose-400' : 'border-slate-300'
    } ${desabilitado ? 'bg-slate-100 cursor-not-allowed text-slate-500' : ''} ${className}`;

    const ehInteiro = tipo === 'integer';

    function lidarComMudanca(evento) {
        if (ehInteiro) {
            evento.target.value = evento.target.value.replace(/\D/g, '');
        }
        if (onChange) {
            onChange(evento);
        }
    }

    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && (
                <label htmlFor={id} className="text-xs font-semibold text-slate-700">
                    {label} {obrigatorio && <span className="text-rose-500">*</span>}
                </label>
            )}

            {tipo === 'select' ? (
                <select
                    id={id}
                    name={nome || id}
                    value={valor}
                    onChange={onChange}
                    disabled={desabilitado}
                    required={obrigatorio}
                    className={estiloCampo}
                >
                    {placeholder && <option value="">{placeholder}</option>}
                    {opcoes.map((opcao) => (
                        <option key={opcao.valor} value={opcao.valor}>
                            {opcao.rotulo}
                        </option>
                    ))}
                </select>
            ) : tipo === 'textarea' ? (
                <textarea
                    id={id}
                    name={nome || id}
                    value={valor}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={desabilitado}
                    required={obrigatorio}
                    rows={3}
                    className={estiloCampo}
                />
            ) : (
                <input
                    id={id}
                    name={nome || id}
                    type={ehInteiro ? 'text' : tipo}
                    inputMode={ehInteiro ? 'numeric' : undefined}
                    pattern={ehInteiro ? '[0-9]*' : undefined}
                    value={valor}
                    onChange={lidarComMudanca}
                    placeholder={placeholder}
                    disabled={desabilitado}
                    required={obrigatorio}
                    className={estiloCampo}
                />
            )}

            {dica && !erro && <span className="text-xs text-slate-500">{dica}</span>}
            {erro && <span className="text-xs font-medium text-rose-600">{erro}</span>}
        </div>
    );
}