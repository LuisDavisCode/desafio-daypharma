import { requisicaoApi } from './api';

export const authService = {
    async login(email, senha) {
        const dados = await requisicaoApi('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, senha }),
        });

        if (typeof window !== 'undefined') {
            localStorage.setItem('token', dados.token);
            localStorage.setItem('usuario', JSON.stringify({
                nome: dados.nome,
                email: dados.email,
                perfil: dados.perfil,
            }));
        }

        return dados;
    },

    async registrar(nome, email, senha) {
        const dados = await requisicaoApi('/auth/registrar', {
            method: 'POST',
            body: JSON.stringify({ nome, email, senha }),
        });

        if (typeof window !== 'undefined') {
            localStorage.setItem('token', dados.token);
            localStorage.setItem('usuario', JSON.stringify({
                nome: dados.nome,
                email: dados.email,
                perfil: dados.perfil,
            }));
        }

        return dados;
    },

    logout() {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('usuario');
        }
    },

    obterToken() {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    },

    obterUsuarioLogado() {
        if (typeof window !== 'undefined') {
            const usuarioStr = localStorage.getItem('usuario');
            if (usuarioStr) {
                try {
                    return JSON.parse(usuarioStr);
                } catch (e) {
                    return null;
                }
            }
        }
        return null;
    },
};