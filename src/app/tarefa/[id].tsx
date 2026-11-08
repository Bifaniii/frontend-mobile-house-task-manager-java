import Feather from '@expo/vector-icons/Feather';
import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { listarUsuarios, obterTarefa, Status } from '@/api';
import { FotosDaTarefa } from '@/componentes/fotos';
import { nomeDaPessoa, SeloStatus } from '@/componentes/tarefa';
import { Botao, Carregando, ErroAoCarregar, Tela } from '@/componentes/ui';
import {
  ACOES,
  acoesDisponiveis,
  dicaDaTarefa,
  ehResponsavelDaCasa,
  estaAtrasada,
  ORDEM_STATUS,
  rotuloDataHora,
  rotuloPontos,
  STATUS,
} from '@/dominio';
import { useAcaoTarefa, useDados, voltarOu } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, raio, texto } from '@/tema';

function Caminho({ status }: { status: Status }) {
  const atual = ORDEM_STATUS.indexOf(status);
  const terminou = status === 'CONCLUIDA';

  return (
    <View style={estilos.caminho}>
      {ORDEM_STATUS.map((etapa, indice) => {
        const feita = indice < atual || terminou;
        const eAtual = indice === atual && !terminou;
        return (
          <View key={etapa} style={estilos.etapa}>
            <View style={[estilos.marca, feita && estilos.marcaFeita, eAtual && estilos.marcaAtual]}>
              {feita && <Feather name="check" size={13} color={cores.sobrePrimaria} />}
            </View>
            <Text style={[texto.corpo, !feita && !eAtual && { color: cores.tintaSuave }, eAtual && estilos.etapaAtual]}>
              {STATUS[etapa].rotulo}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export default function DetalheTarefa() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useSessao();
  const carregar = useCallback(async () => {
    const [tarefa, pessoas] = await Promise.all([obterTarefa(id), listarUsuarios()]);
    return { tarefa, pessoas };
  }, [id]);
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregar);

  const { executar, emAndamento } = useAcaoTarefa((acao) => {
    if (acao === 'excluir') voltarOu('/tarefas');
    else void recarregar();
  });

  if (carregando && !dados) return <Carregando />;
  if (!dados) {
    return (
      <Tela>
        <ErroAoCarregar mensagem={erro ?? ''} aoTentar={recarregar} />
      </Tela>
    );
  }

  const { tarefa, pessoas } = dados;
  const acoes = acoesDisponiveis(tarefa, usuario);

  return (
    <Tela atualizando={atualizando} aoAtualizar={atualizar}>
      <SeloStatus status={tarefa.status} />
      <Text style={texto.titulo} accessibilityRole="header">
        {tarefa.titulo}
      </Text>
      {tarefa.descricao ? <Text style={texto.corpo}>{tarefa.descricao}</Text> : null}
      <Text style={estilos.dica}>{dicaDaTarefa(tarefa, usuario)}</Text>

      {tarefa.motivoReprovacao && (
        <View style={estilos.motivo}>
          <Feather name="corner-up-left" size={16} color={cores.aguardando} />
          <Text style={estilos.motivoTexto}>O que faltou: {tarefa.motivoReprovacao}</Text>
        </View>
      )}

      <FotosDaTarefa
        tarefaId={tarefa.id}
        exigida={tarefa.exigeFoto}
        podeEnviar={tarefa.usuarioId === usuario?.id && tarefa.status !== 'CONCLUIDA'}
        aoEnviar={recarregar}
      />

      {acoes.map((acao) => (
        <Botao
          key={acao}
          titulo={ACOES[acao].rotulo}
          icone={ACOES[acao].icone}
          variante={ACOES[acao].variante}
          carregando={emAndamento === acao}
          desativado={emAndamento !== null}
          onPress={() => executar(acao, tarefa)}
        />
      ))}

      <View style={estilos.bloco}>
        <View style={estilos.dado}>
          <Text style={texto.apoio}>Quem vai fazer</Text>
          <Text style={estilos.valor}>{nomeDaPessoa(tarefa.usuarioId, pessoas, usuario)}</Text>
        </View>
        <View style={estilos.dado}>
          <Text style={texto.apoio}>Quem pediu</Text>
          <Text style={estilos.valor}>{nomeDaPessoa(tarefa.criadoPor, pessoas, usuario)}</Text>
        </View>
        <View style={estilos.dado}>
          <Text style={texto.apoio}>Vale</Text>
          <Text style={estilos.valor}>{rotuloPontos(tarefa.pontos)}</Text>
        </View>
        {tarefa.prazo && (
          <View style={estilos.dado}>
            <Text style={texto.apoio}>Prazo</Text>
            <Text style={[estilos.valor, estaAtrasada(tarefa) && { color: cores.perigo }]}>
              {estaAtrasada(tarefa) ? 'Atrasada · ' : ''}
              {rotuloDataHora(tarefa.prazo)}
            </Text>
          </View>
        )}
        {tarefa.rotinaId && (
          <View style={estilos.dado}>
            <Text style={texto.apoio}>Origem</Text>
            <Text style={estilos.valor}>Rotina da casa</Text>
          </View>
        )}
      </View>

      <View style={estilos.bloco}>
        <Text style={texto.subtitulo}>Andamento</Text>
        <Caminho status={tarefa.status} />
      </View>

      {ehResponsavelDaCasa(usuario) && (
        <Botao
          titulo={ACOES.excluir.rotulo}
          icone={ACOES.excluir.icone}
          variante="perigo"
          carregando={emAndamento === 'excluir'}
          desativado={emAndamento !== null}
          onPress={() => executar('excluir', tarefa)}
        />
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  dica: { ...texto.apoio, fontSize: 15 },
  motivo: {
    flexDirection: 'row',
    gap: espaco.sm,
    padding: espaco.md,
    borderRadius: raio.md,
    backgroundColor: cores.aguardandoFundo,
  },
  motivoTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: cores.tinta },
  bloco: {
    gap: espaco.md,
    padding: espaco.lg,
    borderRadius: raio.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  dado: { flexDirection: 'row', justifyContent: 'space-between', gap: espaco.md },
  valor: { fontSize: 15, fontWeight: '600', color: cores.tinta, flexShrink: 1 },
  caminho: { gap: espaco.md },
  etapa: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  etapaAtual: { fontWeight: '700' },
  marca: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: cores.borda,
  },
  marcaFeita: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  marcaAtual: { borderColor: cores.primaria, borderWidth: 6 },
});
