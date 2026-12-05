const URL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function requisicaoApi(caminho, opcoes = {}) {
    const url = `${URL_BASE}${caminho.startsWith('/') ? caminho : `/${caminho}`}`;

    const cabecalhosPadrao = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };

    const configuracao = {
        ...opcoes,
        headers: {
            ...cabecalhosPadrao,
            ...opcoes.headers,
        },
    };

    try {
        const resposta = await fetch(url, configuracao);

        if (resposta.status === 204) {
            return null;
        }

        const tipoConteudo = resposta.headers.get('content-type');
        const ehJson = tipoConteudo && tipoConteudo.includes('application/json');
        const corpo = ehJson ? await resposta.json() : await resposta.text();

        if (!resposta.ok) {
            let mensagemErro = 'Ocorreu um erro inesperado no servidor.';

            if (ehJson && corpo) {
                if (corpo.mensagem) {
                    mensagemErro = corpo.mensagem;
                } else if (corpo.errosValidacao && typeof corpo.errosValidacao === 'object') {
                    mensagemErro = Object.values(corpo.errosValidacao).join(' | ');
                }
            } else if (typeof corpo === 'string' && corpo.trim()) {
                mensagemErro = corpo;
            }

            const erro = new Error(mensagemErro);
            erro.status = resposta.status;
            erro.dados = corpo;
            throw erro;
        }

        return corpo;
    } catch (erro) {
        if (erro.name === 'TypeError' && erro.message.includes('fetch')) {
            const erroConexao = new Error('Falha ao conectar com o servidor da Day Pharma. Verifique se o backend está ativo.');
            erroConexao.status = 503;
            throw erroConexao;
        }
        throw erro;
    }
}