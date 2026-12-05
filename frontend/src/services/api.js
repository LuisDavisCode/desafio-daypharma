import { authService } from './authService';

const URL_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export async function requisicaoApi(caminho, opcoes = {}) {
    const url = `${URL_BASE}${caminho.startsWith('/') ? caminho : `/${caminho}`}`;

    const token = authService.obterToken();

    const cabecalhosPadrao = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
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

        if ((resposta.status === 401 || resposta.status === 403) && !caminho.includes('/auth/login')) {
            authService.logout();
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
            throw new Error('Sessão expirada ou acesso não autorizado. Faça login novamente.');
        }

        if (resposta.status === 204) {
            return null;
        }

        const textoBruto = await resposta.text();
        let corpo = null;

        try {
            corpo = textoBruto ? JSON.parse(textoBruto) : null;
        } catch (e) {
            corpo = textoBruto;
        }

        if (!resposta.ok) {
            let mensagemErro = 'Ocorreu um erro inesperado no servidor.';

            if (corpo && typeof corpo === 'object') {
                if (corpo.mensagem) {
                    mensagemErro = corpo.mensagem;
                } else if (corpo.errosValidacao && typeof corpo.errosValidacao === 'object') {
                    mensagemErro = Object.values(corpo.errosValidacao).join(' | ');
                }
            } else if (typeof corpo === 'string' && corpo.trim()) {
                mensagemErro = corpo;
            }

            if (resposta.status === 401 && caminho.includes('/auth/login') && mensagemErro === 'Ocorreu um erro inesperado no servidor.') {
                mensagemErro = 'E-mail ou senha inválidos.';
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