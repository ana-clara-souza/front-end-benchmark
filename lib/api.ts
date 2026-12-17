export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://api-ic-mutt.onrender.com').replace(/\/+$/, '');

const ROTA_SESSAO = '/api/experimentos/info';

const CHAVE_TOKEN = 'token';
const CHAVE_USUARIO = 'user';

const EVENTO_SESSAO = 'sessao-alterada';

export interface Usuario {
  id: string;
  nomeCompleto: string;
  emailInstitucional: string;
  instituicao: string;
  laboratorio: string;
}

export type DadosEditaveis = Pick<Usuario, 'nomeCompleto' | 'instituicao' | 'laboratorio'>;

const texto = (valor: unknown) => (typeof valor === 'string' ? valor.trim() : '');

function salvarUsuario(dados: Record<string, unknown>) {
  const usuario: Usuario = {
    id: texto(dados.id ?? dados._id),
    nomeCompleto: texto(dados.nomeCompleto),
    emailInstitucional: texto(dados.emailInstitucional),
    instituicao: texto(dados.instituicao),
    laboratorio: texto(dados.laboratorio),
  };
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  window.dispatchEvent(new Event(EVENTO_SESSAO));
}

export function lerUsuario(salvo: string | null): Usuario {
  let dados: Partial<Usuario> = {};
  try {
    dados = (salvo && JSON.parse(salvo)) || {};
  } catch {
  }
  return { id: '', nomeCompleto: '', emailInstitucional: '', instituicao: '', laboratorio: '', ...dados };
}

export function assinarSessao(avisar: () => void) {
  window.addEventListener('storage', avisar);
  window.addEventListener(EVENTO_SESSAO, avisar);
  return () => {
    window.removeEventListener('storage', avisar);
    window.removeEventListener(EVENTO_SESSAO, avisar);
  };
}
export const lerUsuarioSalvo = () => localStorage.getItem(CHAVE_USUARIO);
export const temToken = () => Boolean(localStorage.getItem(CHAVE_TOKEN));

export type EstadoSessao = 'ativa' | 'sem-sessao' | 'erro';

export function cabecalhosAuth(): Record<string, string> {
  const token = localStorage.getItem(CHAVE_TOKEN);
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function iniciarSessao(resposta: unknown): boolean {
  const dados = (resposta ?? {}) as Record<string, unknown>;
  const token = dados.token ?? dados.accessToken ?? dados.access_token;
  if (typeof token !== 'string' || !token) return false;

  const usuario = (dados.user ?? dados.usuario ?? dados) as Record<string, unknown>;

  localStorage.removeItem('sessaoEncerrada');
  localStorage.setItem(CHAVE_TOKEN, token);
  salvarUsuario(usuario);
  return true;
}

export function encerrarSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
  window.dispatchEvent(new Event(EVENTO_SESSAO));
}

export async function verificarSessao(): Promise<EstadoSessao> {
  if (!localStorage.getItem(CHAVE_TOKEN)) return 'sem-sessao';

  try {
    const response = await fetch(`${API_URL}${ROTA_SESSAO}`, { headers: cabecalhosAuth(), cache: 'no-store' });
    if (response.status === 401 || response.status === 403) {
      encerrarSessao();
      return 'sem-sessao';
    }
    return response.ok ? 'ativa' : 'erro';
  } catch {
    return 'erro';
  }
}

export async function atualizarPerfil(id: string, dados: DadosEditaveis): Promise<'ok' | 'sem-sessao'> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: cabecalhosAuth(),
      body: JSON.stringify({
        nomeCompleto: dados.nomeCompleto,
        instituicao: dados.instituicao,
        laboratorio: dados.laboratorio,
      }),
    });
  } catch {
    throw new Error('Não foi possível conectar ao servidor. Suas alterações não foram salvas.');
  }

  if (response.status === 401) {
    encerrarSessao();
    return 'sem-sessao';
  }

  const corpo = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(corpo.message || corpo.error || 'Não foi possível salvar as alterações.');
  }

  salvarUsuario({ ...lerUsuario(lerUsuarioSalvo()), ...dados });
  return 'ok';
}
