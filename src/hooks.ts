import { Href, router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, excluirTarefa, listarNotificacoes, mudarStatus, reprovarTarefa, Tarefa } from './api';
import { Acao, ACOES } from './dominio';
import { useFeedback } from './feedback';

// Uma tela aberta por link direto não tem para onde voltar.
export function voltarOu(rota: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(rota);
}

export const mensagemDe = (erro: unknown) =>
  erro instanceof ApiError ? erro.message : 'Algo deu errado do nosso lado. Tente de novo em instantes.';

// Busca os dados sempre que a tela ganha foco, para refletir o que mudou em outras telas.
// `carregar` precisa ser estável (useCallback): quando muda, os dados são buscados de novo.
export function useDados<T>(carregar: () => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const ultimaBusca = useRef(0);

  const buscar = useCallback(async () => {
    const busca = ++ultimaBusca.current;
    try {
      const resultado = await carregar();
      if (busca !== ultimaBusca.current) return;
      setDados(resultado);
      setErro(null);
    } catch (e) {
      if (busca === ultimaBusca.current) setErro(mensagemDe(e));
    } finally {
      if (busca === ultimaBusca.current) {
        setCarregando(false);
        setAtualizando(false);
      }
    }
  }, [carregar]);

  useFocusEffect(
    useCallback(() => {
      void buscar();
    }, [buscar]),
  );

  const atualizar = useCallback(() => {
    setAtualizando(true);
    void buscar();
  }, [buscar]);

  return { dados, erro, carregando, atualizando, atualizar, recarregar: buscar };
}

const INTERVALO_NOTIFICACOES_MS = 45000;

/** Quantas notificações não lidas existem. Atualiza ao focar a tela e de tempos em tempos enquanto ela está aberta. */
export function useNaoLidas() {
  const [naoLidas, setNaoLidas] = useState(0);
  const emFoco = useRef(false);

  const buscar = useCallback(async () => {
    try {
      const lista = await listarNotificacoes();
      setNaoLidas(lista.filter((notificacao) => !notificacao.lida).length);
    } catch {
      // O sino é um detalhe: falha aqui não deve atrapalhar a tela.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      emFoco.current = true;
      void buscar();
      return () => {
        emFoco.current = false;
      };
    }, [buscar]),
  );

  useEffect(() => {
    const intervalo = setInterval(() => {
      if (emFoco.current) void buscar();
    }, INTERVALO_NOTIFICACOES_MS);
    return () => clearInterval(intervalo);
  }, [buscar]);

  return naoLidas;
}

export function useAcaoTarefa(aoTerminar: (acao: Acao) => void) {
  const { confirmar, pedirTexto, avisar } = useFeedback();
  const [emAndamento, setEmAndamento] = useState<Acao | null>(null);

  const executar = async (acao: Acao, tarefa: Tarefa) => {
    const info = ACOES[acao];
    let motivo = '';
    if (acao === 'reprovar') {
      const resposta = await pedirTexto({
        titulo: 'Pedir para refazer?',
        mensagem: 'A tarefa volta para "Fazendo" e precisa ser entregue de novo.',
        botao: 'Pedir para refazer',
        campo: 'O que faltou? (opcional)',
      });
      if (resposta === null) return;
      motivo = resposta;
    } else if (info.confirmar) {
      const aceitou = await confirmar({ ...info.confirmar, perigo: info.variante === 'perigo' });
      if (!aceitou) return;
    }

    setEmAndamento(acao);
    try {
      if (acao === 'excluir') await excluirTarefa(tarefa.id);
      else if (acao === 'reprovar') await reprovarTarefa(tarefa.id, motivo);
      else await mudarStatus(tarefa.id, acao);
      avisar(info.sucesso);
      aoTerminar(acao);
    } catch (e) {
      avisar(mensagemDe(e), 'erro');
      // Em 409 a tarefa mudou em outro aparelho; recarregar mostra a situação real.
      if (e instanceof ApiError && e.status === 409) aoTerminar(acao);
    } finally {
      setEmAndamento(null);
    }
  };

  return { executar, emAndamento };
}
