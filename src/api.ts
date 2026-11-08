import Constants from 'expo-constants';
import { File as ArquivoLocal } from 'expo-file-system';
import { Platform } from 'react-native';

export type Parentesco = 'MAE' | 'PAI' | 'FILHO';
export type Status = 'PENDENTE' | 'EM_ANDAMENTO' | 'AGUARDANDO_APROVACAO' | 'CONCLUIDA';
export type TipoFoto = 'ANTES' | 'DEPOIS';
export type Frequencia = 'DIARIA' | 'SEMANAL';

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  parentesco: Parentesco;
};

export type Familia = { id: string; nome: string; codigoConvite: string | null };

export type Tarefa = {
  id: string;
  titulo: string;
  descricao: string | null;
  usuarioId: string;
  criadoPor: string;
  status: Status;
  prazo: string | null;
  pontos: number;
  exigeFoto: boolean;
  motivoReprovacao: string | null;
  rotinaId: string | null;
};

export type Rotina = {
  id: string;
  titulo: string;
  descricao: string | null;
  pontos: number;
  exigeFoto: boolean;
  frequencia: Frequencia;
  participantes: string[];
  prazoHoras: number;
  proximaExecucao: string;
  ativa: boolean;
  proximoResponsavel: string | null;
};

export type Notificacao = {
  id: string;
  titulo: string;
  mensagem: string;
  tarefaId: string | null;
  lida: boolean;
  criadaEm: string;
};

export type Lancamento = {
  id: string;
  tipo: 'CREDITO_TAREFA' | 'RESGATE' | 'ESTORNO';
  valor: number;
  descricao: string;
  criadoEm: string;
};

export type MinhaCarteira = { saldo: number; lancamentos: Lancamento[] };
export type Saldo = { usuarioId: string; saldo: number };
export type Premio = { id: string; nome: string; custo: number };
export type Resgate = {
  id: string;
  usuarioId: string;
  premioNome: string;
  custo: number;
  status: 'PENDENTE' | 'APROVADO' | 'RECUSADO';
  criadoEm: string;
};

export type Login = { token: string; tipo: string; usuario: Usuario };

// Em desenvolvimento, o celular alcança o backend pelo mesmo IP do servidor do Expo.
const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
const URL_USUARIOS = process.env.EXPO_PUBLIC_API_USUARIOS ?? `http://${host}`;
const URL_TAREFAS = process.env.EXPO_PUBLIC_API_TAREFAS ?? `http://${host}`;
const URL_CARTEIRA = process.env.EXPO_PUBLIC_API_CARTEIRA ?? `http://${host}:8083`;
// O login no Render já levou mais de 8 s com o serviço no ar; um serviço acordando pode demorar bem mais.
const TEMPO_LIMITE_MS = 60000;

const MENSAGENS_POR_STATUS: Record<number, string> = {
  400: 'Confira os dados e tente de novo.',
  401: 'Sua sessão terminou. Entre de novo para continuar.',
  403: 'Você não tem permissão para fazer isso.',
  404: 'Não encontramos isso. Pode ter sido removido.',
  409: 'Isso mudou enquanto você estava aqui. Veja como está agora.',
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

let token: string | null = null;
let aoExpirar: () => void = () => {};

export function definirToken(novoToken: string | null) {
  token = novoToken;
}

export function definirAoExpirar(callback: () => void) {
  aoExpirar = callback;
}

// Várias requisições podem falhar juntas; só a primeira encerra a sessão.
function expirarSessao() {
  if (token === null) return;
  token = null;
  aoExpirar();
}

export function tokenExpirado(valor: string) {
  try {
    const base64 = valor.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(base64)) as { exp?: number };
    return typeof exp !== 'number' || exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

type Opcoes = { metodo?: string; corpo?: unknown; publica?: boolean; formulario?: FormData };

async function chamar(base: string, caminho: string, opcoes: Opcoes = {}): Promise<Response> {
  const { metodo = 'GET', corpo, publica = false, formulario } = opcoes;

  if (!publica && (!token || tokenExpirado(token))) {
    expirarSessao();
    throw new ApiError(401, MENSAGENS_POR_STATUS[401]);
  }

  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);

  let resposta: Response;
  try {
    resposta = await fetch(`${base}${caminho}`, {
      method: metodo,
      signal: controle.signal,
      headers: {
        ...(corpo === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(publica ? {} : { Authorization: `Bearer ${token}` }),
      },
      body: formulario ?? (corpo === undefined ? undefined : JSON.stringify(corpo)),
    });
  } catch (e) {
    // O fetch também falha aqui por erros do app, antes de qualquer conexão: o log mostra a causa real.
    if (__DEV__) console.warn(`Falha em ${metodo} ${base}${caminho}:`, e);
    throw new ApiError(0, 'Não conseguimos falar com o servidor. Veja sua conexão e tente de novo.');
  } finally {
    clearTimeout(limite);
  }

  if (resposta.ok) return resposta;

  const dados = lerJson(await resposta.text());

  // O ms-usuario responde 403 sem corpo quando o token não vale mais, e todo GET dele só exige login.
  const sessaoInvalida =
    resposta.status === 401 || (resposta.status === 403 && base === URL_USUARIOS && metodo === 'GET');
  if (!publica && sessaoInvalida) expirarSessao();

  throw new ApiError(resposta.status, mensagemDeErro(resposta.status, dados));
}

async function requisicao<T>(base: string, caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const resposta = await chamar(base, caminho, opcoes);
  return lerJson(await resposta.text()) as T;
}

function lerJson(texto: string): unknown {
  if (!texto) return undefined;
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}

function mensagemDeErro(status: number, dados: unknown) {
  const corpo = (dados ?? {}) as { message?: string; detalhes?: string[] };
  if (corpo.detalhes?.length) return corpo.detalhes.join('\n');
  if (corpo.message) return corpo.message;
  return MENSAGENS_POR_STATUS[status] ?? 'Algo deu errado do nosso lado. Tente de novo em instantes.';
}

// Usuários
export const entrar = (email: string, password: string) =>
  requisicao<Login>(URL_USUARIOS, '/usuarios/login', {
    metodo: 'POST',
    publica: true,
    corpo: { email, password },
  });

export type DadosCadastro = {
  nome: string;
  email: string;
  password: string;
  parentesco: Parentesco;
  nomeFamilia?: string;
  codigoConvite?: string;
};

export const registrar = (dados: DadosCadastro) =>
  requisicao<Usuario>(URL_USUARIOS, '/usuarios/registrar', { metodo: 'POST', publica: true, corpo: dados });

export const criarFilho = (dados: { nome: string; email: string; password: string }) =>
  requisicao<Usuario>(URL_USUARIOS, '/usuarios/filhos', { metodo: 'POST', corpo: dados });

export const esqueciSenha = (email: string) =>
  requisicao<void>(URL_USUARIOS, '/usuarios/esqueci-senha', { metodo: 'POST', publica: true, corpo: { email } });

export const redefinirSenha = (codigo: string, novaSenha: string) =>
  requisicao<void>(URL_USUARIOS, '/usuarios/redefinir-senha', {
    metodo: 'POST',
    publica: true,
    corpo: { token: codigo, novaSenha },
  });

export const listarUsuarios = () => requisicao<Usuario[]>(URL_USUARIOS, '/usuarios');
export const obterUsuario = (id: string) => requisicao<Usuario>(URL_USUARIOS, `/usuarios/${id}`);
export const listarPorParentesco = (parentesco: Parentesco) =>
  requisicao<Usuario[]>(URL_USUARIOS, `/usuarios/parentesco/${parentesco}`);
export const removerUsuario = (id: string) =>
  requisicao<void>(URL_USUARIOS, `/usuarios/${id}`, { metodo: 'DELETE' });

// Família
export const obterFamilia = () => requisicao<Familia>(URL_USUARIOS, '/familias/minha');
export const gerarNovoCodigo = () => requisicao<Familia>(URL_USUARIOS, '/familias/minha/codigo', { metodo: 'POST' });

// Tarefas
export const listarTarefas = () => requisicao<Tarefa[]>(URL_TAREFAS, '/tarefas');
export const obterTarefa = (id: string) => requisicao<Tarefa>(URL_TAREFAS, `/tarefas/${id}`);
export const listarTarefasDe = (usuarioId: string) =>
  requisicao<Tarefa[]>(URL_TAREFAS, `/tarefas/usuario/${usuarioId}`);

export const criarTarefa = (dados: {
  titulo: string;
  descricao: string;
  usuarioId: string;
  prazo: string | null;
  pontos: number;
  exigeFoto: boolean;
}) => requisicao<Tarefa>(URL_TAREFAS, '/tarefas', { metodo: 'POST', corpo: dados });

export const mudarStatus = (id: string, acao: 'iniciar' | 'concluir' | 'aprovar') =>
  requisicao<Tarefa>(URL_TAREFAS, `/tarefas/${id}/${acao}`, { metodo: 'PATCH' });

export const reprovarTarefa = (id: string, motivo: string) =>
  requisicao<Tarefa>(URL_TAREFAS, `/tarefas/${id}/reprovar`, { metodo: 'PATCH', corpo: { motivo } });

export const excluirTarefa = (id: string) =>
  requisicao<void>(URL_TAREFAS, `/tarefas/${id}`, { metodo: 'DELETE' });

export async function carregarPainel() {
  const [tarefas, pessoas] = await Promise.all([listarTarefas(), listarUsuarios()]);
  return { tarefas, pessoas };
}

// Fotos
export const listarFotos = (tarefaId: string) => requisicao<TipoFoto[]>(URL_TAREFAS, `/tarefas/${tarefaId}/fotos`);

export async function enviarFoto(tarefaId: string, tipo: TipoFoto, uri: string) {
  const formulario = new FormData();
  if (Platform.OS === 'web') {
    formulario.append('arquivo', await (await fetch(uri)).blob(), 'foto.jpg');
  } else {
    // O fetch do Expo não aceita { uri, name, type } no FormData, só objetos que entregam os bytes.
    formulario.append('arquivo', new ArquivoLocal(uri));
  }
  await chamar(URL_TAREFAS, `/tarefas/${tarefaId}/fotos/${tipo}`, { metodo: 'POST', formulario });
}

/** Devolve a foto pronta para o <Image>, que não sabe enviar o token de login sozinho na web. */
export async function abrirFoto(tarefaId: string, tipo: TipoFoto) {
  const resposta = await chamar(URL_TAREFAS, `/tarefas/${tarefaId}/fotos/${tipo}`);
  const blob = await resposta.blob();
  return new Promise<string>((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(leitor.result as string);
    leitor.onerror = () => reject(new ApiError(0, 'Não deu para abrir a foto.'));
    leitor.readAsDataURL(blob);
  });
}

// Rotinas
export const listarRotinas = () => requisicao<Rotina[]>(URL_TAREFAS, '/rotinas');

export const criarRotina = (dados: {
  titulo: string;
  descricao: string;
  pontos: number;
  exigeFoto: boolean;
  frequencia: Frequencia;
  participantes: string[];
  inicio: string | null;
  prazoHoras: number;
}) => requisicao<Rotina>(URL_TAREFAS, '/rotinas', { metodo: 'POST', corpo: dados });

export const alternarRotina = (id: string) =>
  requisicao<Rotina>(URL_TAREFAS, `/rotinas/${id}/ativa`, { metodo: 'PATCH' });

export const excluirRotina = (id: string) => requisicao<void>(URL_TAREFAS, `/rotinas/${id}`, { metodo: 'DELETE' });

// Notificações
export const listarNotificacoes = () => requisicao<Notificacao[]>(URL_TAREFAS, '/notificacoes');
export const marcarNotificacoesLidas = () => requisicao<void>(URL_TAREFAS, '/notificacoes/lidas', { metodo: 'PATCH' });

// Carteira
export const minhaCarteira = () => requisicao<MinhaCarteira>(URL_CARTEIRA, '/carteiras/minha');
export const saldosDaFamilia = () => requisicao<Saldo[]>(URL_CARTEIRA, '/carteiras');
export const listarPremios = () => requisicao<Premio[]>(URL_CARTEIRA, '/premios');
export const criarPremio = (nome: string, custo: number) =>
  requisicao<Premio>(URL_CARTEIRA, '/premios', { metodo: 'POST', corpo: { nome, custo } });
export const removerPremio = (id: string) =>
  requisicao<void>(URL_CARTEIRA, `/premios/${id}`, { metodo: 'DELETE' });
export const listarResgates = () => requisicao<Resgate[]>(URL_CARTEIRA, '/resgates');
export const pedirResgate = (premioId: string) =>
  requisicao<Resgate>(URL_CARTEIRA, '/resgates', { metodo: 'POST', corpo: { premioId } });
export const decidirResgate = (id: string, decisao: 'aprovar' | 'recusar') =>
  requisicao<Resgate>(URL_CARTEIRA, `/resgates/${id}/${decisao}`, { metodo: 'PATCH' });
