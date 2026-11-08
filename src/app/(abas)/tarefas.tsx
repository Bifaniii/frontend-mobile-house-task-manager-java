import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { carregarPainel, Status, Tarefa } from '@/api';
import { CartaoTarefa } from '@/componentes/tarefa';
import { Botao, Carregando, ErroAoCarregar, Estado, Secao, Segmentado, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, GRUPOS_STATUS, ORDEM_STATUS, STATUS } from '@/dominio';
import { useDados } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, raio } from '@/tema';

type Alcance = 'todas' | 'minhas';

const ALCANCES: { valor: Alcance; rotulo: string }[] = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'minhas', rotulo: 'Só as minhas' },
];

type BlocoProps = { status: Status; total: number; ativo: boolean; aoTocar: () => void };

function BlocoStatus({ status, total, ativo, aoTocar }: BlocoProps) {
  const info = STATUS[status];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${info.rotulo}: ${total}`}
      accessibilityHint={ativo ? 'Toque para ver todas as situações' : 'Toque para filtrar'}
      aria-selected={ativo}
      onPress={aoTocar}
      style={[estilos.bloco, ativo && { backgroundColor: info.fundo, borderColor: info.cor }]}>
      <Feather name={info.icone} size={15} color={info.cor} />
      <Text style={[estilos.blocoTotal, { color: total === 0 ? cores.tintaSuave : info.cor }]}>{total}</Text>
      <Text style={[estilos.blocoRotulo, ativo && { color: info.cor }]} numberOfLines={1} adjustsFontSizeToFit>
        {info.rotuloCurto}
      </Text>
    </Pressable>
  );
}

export default function Tarefas() {
  const { usuario } = useSessao();
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregarPainel);
  const [status, setStatus] = useState<Status | null>(null);
  const [alcance, setAlcance] = useState<Alcance>('todas');

  const gerencia = ehResponsavelDaCasa(usuario);
  const pessoas = dados?.pessoas ?? [];
  const base = (dados?.tarefas ?? []).filter((tarefa) => alcance === 'todas' || tarefa.usuarioId === usuario?.id);
  const filtrando = alcance === 'minhas' || status !== null;

  const doStatus = (item: Status) => base.filter((tarefa) => tarefa.status === item);
  const grupos = (status ? [status] : GRUPOS_STATUS).filter((item) => doStatus(item).length > 0);

  const lista = (tarefas: Tarefa[]) => (
    <View style={estilos.lista}>
      {tarefas.map((tarefa) => (
        <CartaoTarefa key={tarefa.id} tarefa={tarefa} pessoas={pessoas} aoMudar={recarregar} />
      ))}
    </View>
  );

  return (
    <Tela
      semCabecalho
      titulo="Tarefas"
      atualizando={atualizando}
      aoAtualizar={atualizar}
      acaoDoTitulo={
        gerencia ? (
          <View style={estilos.acoesTitulo}>
            <Botao compacto titulo="Rotinas" icone="repeat" variante="secundario" onPress={() => router.push('/rotinas')} />
            <Botao compacto titulo="Nova" icone="plus" onPress={() => router.push('/tarefa/nova')} />
          </View>
        ) : undefined
      }>
      <Segmentado opcoes={ALCANCES} valor={alcance} aoMudar={setAlcance} />

      <View style={estilos.blocos}>
        {ORDEM_STATUS.map((item) => (
          <BlocoStatus
            key={item}
            status={item}
            total={doStatus(item).length}
            ativo={status === item}
            aoTocar={() => setStatus((atual) => (atual === item ? null : item))}
          />
        ))}
      </View>

      {carregando && !dados ? (
        <Carregando />
      ) : erro && !dados ? (
        <ErroAoCarregar mensagem={erro} aoTentar={recarregar} />
      ) : grupos.length === 0 ? (
        <Estado
          icone="inbox"
          titulo={filtrando ? 'Nada com esse filtro' : 'Nenhuma tarefa ainda'}
          mensagem={
            filtrando
              ? 'Tente outro filtro para ver mais tarefas.'
              : gerencia
                ? 'Toque em Nova para criar a primeira e escolher quem vai fazer.'
                : 'Quando alguém criar uma tarefa, ela aparece aqui.'
          }
        />
      ) : status ? (
        lista(doStatus(status))
      ) : (
        grupos.map((item) => (
          <Secao key={item} titulo={STATUS[item].rotulo}>
            {lista(doStatus(item))}
          </Secao>
        ))
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  acoesTitulo: { flexDirection: 'row', gap: espaco.sm },
  lista: { gap: espaco.sm },
  blocos: { flexDirection: 'row', gap: espaco.sm },
  bloco: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 2,
    paddingVertical: espaco.sm + 2,
    paddingHorizontal: espaco.xs,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  blocoTotal: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  blocoRotulo: { fontSize: 12, lineHeight: 16, fontWeight: '600', color: cores.tintaSuave },
});
