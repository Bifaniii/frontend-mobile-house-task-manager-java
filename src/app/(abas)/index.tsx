import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { carregarPainel, Tarefa, Usuario } from '@/api';
import { CartaoTarefa } from '@/componentes/tarefa';
import { Botao, Carregando, ErroAoCarregar, Estado, Secao, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, ordenarTarefas, primeiroNome } from '@/dominio';
import { useDados, useNaoLidas } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, raio, texto } from '@/tema';

function Lista({ tarefas, pessoas, aoMudar }: { tarefas: Tarefa[]; pessoas: Usuario[]; aoMudar: () => void }) {
  return (
    <View style={estilos.lista}>
      {tarefas.map((tarefa) => (
        <CartaoTarefa key={tarefa.id} tarefa={tarefa} pessoas={pessoas} aoMudar={aoMudar} />
      ))}
    </View>
  );
}

export default function Inicio() {
  const { usuario } = useSessao();
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregarPainel);
  const naoLidas = useNaoLidas();
  const gerencia = ehResponsavelDaCasa(usuario);

  const tarefas = dados?.tarefas ?? [];
  const pessoas = dados?.pessoas ?? [];
  const minhas = tarefas.filter((tarefa) => tarefa.usuarioId === usuario?.id);
  const minhasAbertas = ordenarTarefas(
    minhas.filter((tarefa) => tarefa.status === 'PENDENTE' || tarefa.status === 'EM_ANDAMENTO'),
  );
  const minhasEntregues = minhas.filter((tarefa) => tarefa.status === 'AGUARDANDO_APROVACAO');
  const minhasFeitas = minhas.filter((tarefa) => tarefa.status === 'CONCLUIDA').length;
  const paraRevisar = tarefas.filter((tarefa) => tarefa.status === 'AGUARDANDO_APROVACAO');
  const tudoEmDia = minhasAbertas.length === 0 && (gerencia ? paraRevisar.length === 0 : minhasEntregues.length === 0);

  return (
    <Tela
      semCabecalho
      titulo={`Oi, ${primeiroNome(usuario?.nome ?? '')}`}
      subtitulo={gerencia ? 'Veja como estão as coisas em casa.' : 'Veja o que tem para você hoje.'}
      atualizando={atualizando}
      aoAtualizar={atualizar}
      acaoDoTitulo={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={naoLidas > 0 ? `Notificações: ${naoLidas} não lidas` : 'Notificações'}
          hitSlop={8}
          onPress={() => router.push('/notificacoes')}
          style={estilos.sino}>
          <Feather name="bell" size={22} color={cores.tinta} />
          {naoLidas > 0 && (
            <View style={estilos.sinoContador}>
              <Text style={estilos.sinoContadorTexto}>{naoLidas > 9 ? '9+' : naoLidas}</Text>
            </View>
          )}
        </Pressable>
      }>
      {carregando && !dados ? (
        <Carregando />
      ) : erro && !dados ? (
        <ErroAoCarregar mensagem={erro} aoTentar={recarregar} />
      ) : (
        <>
          {minhas.length > 0 && (
            <View style={estilos.resumo}>
              <Text style={texto.apoio}>Suas tarefas</Text>
              <Text style={texto.subtitulo}>
                {minhasFeitas} de {minhas.length} {minhas.length === 1 ? 'concluída' : 'concluídas'}
              </Text>
              <View style={estilos.barra}>
                <View style={[estilos.barraCheia, { width: `${(minhasFeitas / minhas.length) * 100}%` }]} />
              </View>
            </View>
          )}

          {gerencia && paraRevisar.length > 0 && (
            <Secao titulo="Para revisar">
              <Lista tarefas={paraRevisar} pessoas={pessoas} aoMudar={recarregar} />
            </Secao>
          )}

          {minhasAbertas.length > 0 && (
            <Secao titulo="Com você">
              <Lista tarefas={minhasAbertas} pessoas={pessoas} aoMudar={recarregar} />
            </Secao>
          )}

          {!gerencia && minhasEntregues.length > 0 && (
            <Secao titulo="Esperando aprovação">
              <Lista tarefas={minhasEntregues} pessoas={pessoas} aoMudar={recarregar} />
            </Secao>
          )}

          {tudoEmDia && (
            <Estado
              icone="coffee"
              titulo="Tudo em dia"
              mensagem={
                gerencia ? 'Nada para revisar agora. Quer passar uma tarefa para alguém?' : 'Nada para você agora. Aproveite.'
              }>
              {gerencia && (
                <Botao titulo="Nova tarefa" icone="plus" onPress={() => router.push('/tarefa/nova')} />
              )}
            </Estado>
          )}
        </>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: espaco.md },
  sino: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  sinoContador: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: cores.perigo,
  },
  sinoContadorTexto: { fontSize: 11, fontWeight: '700', color: cores.sobrePrimaria },
  resumo: {
    gap: espaco.xs,
    padding: espaco.lg,
    borderRadius: raio.lg,
    backgroundColor: cores.primariaClara,
  },
  barra: {
    height: 8,
    marginTop: espaco.sm,
    borderRadius: raio.total,
    backgroundColor: cores.superficie,
    overflow: 'hidden',
  },
  barraCheia: { height: '100%', borderRadius: raio.total, backgroundColor: cores.primaria },
});
