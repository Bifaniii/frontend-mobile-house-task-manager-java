import type { ComponentProps } from 'react';
import type Feather from '@expo/vector-icons/Feather';

import type { Parentesco, Status, Tarefa, Usuario } from './api';
import { cores } from './tema';

export type NomeIcone = ComponentProps<typeof Feather>['name'];
export type Acao = 'iniciar' | 'concluir' | 'aprovar' | 'reprovar' | 'excluir';

export const PARENTESCOS: { valor: Parentesco; rotulo: string; plural: string }[] = [
  { valor: 'MAE', rotulo: 'Mãe', plural: 'Mães' },
  { valor: 'PAI', rotulo: 'Pai', plural: 'Pais' },
  { valor: 'FILHO', rotulo: 'Filho ou filha', plural: 'Filhos' },
];

export const rotuloParentesco = (parentesco: Parentesco) =>
  PARENTESCOS.find((item) => item.valor === parentesco)?.rotulo ?? '';

export const ehResponsavelDaCasa = (usuario: Usuario | null) =>
  usuario?.parentesco === 'MAE' || usuario?.parentesco === 'PAI';

export const ORDEM_STATUS: Status[] = ['PENDENTE', 'EM_ANDAMENTO', 'AGUARDANDO_APROVACAO', 'CONCLUIDA'];

export const STATUS: Record<
  Status,
  { rotulo: string; rotuloCurto: string; icone: NomeIcone; cor: string; fundo: string }
> = {
  PENDENTE: {
    rotulo: 'Para fazer',
    rotuloCurto: 'Para fazer',
    icone: 'circle',
    cor: cores.pendente,
    fundo: cores.pendenteFundo,
  },
  EM_ANDAMENTO: {
    rotulo: 'Fazendo',
    rotuloCurto: 'Fazendo',
    icone: 'play',
    cor: cores.andamento,
    fundo: cores.andamentoFundo,
  },
  AGUARDANDO_APROVACAO: {
    rotulo: 'Esperando aprovação',
    rotuloCurto: 'Esperando',
    icone: 'clock',
    cor: cores.aguardando,
    fundo: cores.aguardandoFundo,
  },
  CONCLUIDA: {
    rotulo: 'Concluída',
    rotuloCurto: 'Concluídas',
    icone: 'check',
    cor: cores.concluida,
    fundo: cores.concluidaFundo,
  },
};

// Ordem de atenção: o que espera alguém vem primeiro.
export const GRUPOS_STATUS: Status[] = ['AGUARDANDO_APROVACAO', 'EM_ANDAMENTO', 'PENDENTE', 'CONCLUIDA'];

export const ACOES: Record<
  Acao,
  {
    rotulo: string;
    /** Usado nos cartões, onde o botão divide a largura com outro. */
    rotuloCurto?: string;
    icone: NomeIcone;
    variante: 'primario' | 'secundario' | 'perigo';
    sucesso: string;
    confirmar?: { titulo: string; mensagem: string; botao: string };
  }
> = {
  iniciar: { rotulo: 'Começar', icone: 'play', variante: 'primario', sucesso: 'Pronto, tarefa em andamento.' },
  concluir: {
    rotulo: 'Terminei',
    icone: 'check',
    variante: 'secundario',
    sucesso: 'Entregue. Agora falta a aprovação.',
  },
  aprovar: { rotulo: 'Aprovar', icone: 'check', variante: 'primario', sucesso: 'Tarefa aprovada. Os pontos já vão para a carteira.' },
  reprovar: {
    rotulo: 'Pedir para refazer',
    rotuloCurto: 'Refazer',
    icone: 'corner-up-left',
    variante: 'secundario',
    sucesso: 'A tarefa voltou para quem estava fazendo.',
  },
  excluir: {
    rotulo: 'Excluir tarefa',
    icone: 'trash-2',
    variante: 'perigo',
    sucesso: 'Tarefa excluída.',
    confirmar: {
      titulo: 'Excluir esta tarefa?',
      mensagem: 'Ela some para todo mundo e não dá para desfazer.',
      botao: 'Excluir',
    },
  },
};

// Espelha as transições do ms-tarefa. A ordem define qual botão aparece primeiro.
export function acoesDisponiveis(tarefa: Tarefa, usuario: Usuario | null): Acao[] {
  const acoes: Acao[] = [];

  if (tarefa.usuarioId === usuario?.id) {
    // A ordem define qual botão aparece primeiro.
    if (tarefa.status === 'PENDENTE') acoes.push('iniciar', 'concluir');
    if (tarefa.status === 'EM_ANDAMENTO') acoes.push('concluir');
  }
  if (ehResponsavelDaCasa(usuario) && tarefa.status === 'AGUARDANDO_APROVACAO') {
    acoes.push('aprovar', 'reprovar');
  }
  return acoes;
}

export function dicaDaTarefa(tarefa: Tarefa, usuario: Usuario | null) {
  const minha = tarefa.usuarioId === usuario?.id;

  switch (tarefa.status) {
    case 'PENDENTE':
      return minha ? 'Essa é sua. Toque em Começar quando for fazer.' : 'Ainda não foi começada.';
    case 'EM_ANDAMENTO':
      return minha ? 'Quando acabar, toque em Terminei.' : 'Já está sendo feita.';
    case 'AGUARDANDO_APROVACAO':
      if (ehResponsavelDaCasa(usuario)) return 'Dê uma olhada e diga se ficou bom.';
      return minha ? 'Você entregou. Agora é esperar a aprovação.' : 'Foi entregue e espera aprovação.';
    case 'CONCLUIDA':
      return 'Feita e aprovada.';
  }
}

export const OPCOES_PONTOS = [1, 2, 3, 5, 10];

const doisDigitos = (valor: number) => String(valor).padStart(2, '0');

/** Formatação manual: o Intl nem sempre tem os dados de pt-BR no celular. */
export function rotuloDataHora(iso: string, agora = new Date()) {
  const data = new Date(iso);
  const hora = `${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`;
  const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dias = Math.round((inicioDoDia(data) - inicioDoDia(agora)) / 86400000);

  if (dias === 0) return `Hoje, ${hora}`;
  if (dias === 1) return `Amanhã, ${hora}`;
  if (dias === -1) return `Ontem, ${hora}`;
  return `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)}, ${hora}`;
}

export const estaAtrasada = (tarefa: Tarefa) =>
  !!tarefa.prazo &&
  new Date(tarefa.prazo).getTime() < Date.now() &&
  (tarefa.status === 'PENDENTE' || tarefa.status === 'EM_ANDAMENTO');

export const rotuloPontos = (pontos: number) => `${pontos} ${pontos === 1 ? 'ponto' : 'pontos'}`;

export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0];

export const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function ordenarTarefas(tarefas: Tarefa[]) {
  return [...tarefas].sort((a, b) => GRUPOS_STATUS.indexOf(a.status) - GRUPOS_STATUS.indexOf(b.status));
}
