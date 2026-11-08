import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import {
  gerarNovoCodigo,
  listarPorParentesco,
  listarTarefas,
  listarUsuarios,
  obterFamilia,
  Parentesco,
  Tarefa,
  Usuario,
} from '@/api';
import { Avatar, Botao, Carregando, ErroAoCarregar, Estado, Secao, Segmentado, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, PARENTESCOS, rotuloParentesco } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, useDados } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, raio } from '@/tema';

type Filtro = Parentesco | 'TODOS';

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: 'TODOS', rotulo: 'Todos' },
  ...PARENTESCOS.map((item) => ({ valor: item.valor, rotulo: item.plural })),
];

function LinhaPessoa({ pessoa, tarefas, souEu }: { pessoa: Usuario; tarefas: Tarefa[]; souEu: boolean }) {
  const abertas = tarefas.filter((tarefa) => tarefa.usuarioId === pessoa.id && tarefa.status !== 'CONCLUIDA').length;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Abre o perfil e as tarefas da pessoa"
      onPress={() => router.push(`/pessoa/${pessoa.id}`)}
      style={({ pressed }) => [estilos.linha, pressed && estilos.pressionado]}>
      <Avatar id={pessoa.id} nome={pessoa.nome} />
      <View style={estilos.info}>
        <Text style={estilos.nome} numberOfLines={1}>
          {pessoa.nome}
        </Text>
        <Text style={estilos.parentesco} numberOfLines={1}>
          {rotuloParentesco(pessoa.parentesco)}
          {souEu ? ' · você' : ''}
        </Text>
      </View>
      <View style={[estilos.selo, abertas > 0 ? estilos.seloAberto : estilos.seloEmDia]}>
        <Text style={[estilos.seloTexto, { color: abertas > 0 ? cores.andamento : cores.concluida }]}>
          {abertas > 0 ? `${abertas} em aberto` : 'Em dia'}
        </Text>
      </View>
      <Feather name="chevron-right" size={18} color={cores.tintaSuave} />
    </Pressable>
  );
}

export default function Familia() {
  const { usuario } = useSessao();
  const { confirmar, avisar } = useFeedback();
  const [filtro, setFiltro] = useState<Filtro>('TODOS');

  const carregar = useCallback(async () => {
    const [pessoas, tarefas, familia] = await Promise.all([
      filtro === 'TODOS' ? listarUsuarios() : listarPorParentesco(filtro),
      listarTarefas(),
      obterFamilia(),
    ]);
    return { pessoas, tarefas, familia };
  }, [filtro]);
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregar);

  const trocarCodigo = async () => {
    const aceitou = await confirmar({
      titulo: 'Gerar outro código?',
      mensagem: 'O código atual deixa de funcionar. Use isso se ele foi parar com quem não devia.',
      botao: 'Gerar outro',
    });
    if (!aceitou) return;
    try {
      await gerarNovoCodigo();
      avisar('Código novo gerado.');
      await recarregar();
    } catch (e) {
      avisar(mensagemDe(e), 'erro');
    }
  };

  const compartilhar = (codigo: string) =>
    Share.share({ message: `Entre na nossa família no Tarefas de Casa com o código ${codigo}.` }).catch(() => {});

  const pessoas = dados?.pessoas ?? [];
  const painel = (lista: Usuario[]) => (
    <View style={estilos.painel}>
      {lista.map((pessoa, indice) => (
        <View key={pessoa.id} style={indice > 0 && estilos.divisor}>
          <LinhaPessoa pessoa={pessoa} tarefas={dados?.tarefas ?? []} souEu={pessoa.id === usuario?.id} />
        </View>
      ))}
    </View>
  );
  const responsaveis = pessoas.filter((pessoa) => pessoa.parentesco !== 'FILHO');
  const filhos = pessoas.filter((pessoa) => pessoa.parentesco === 'FILHO');

  return (
    <Tela
      semCabecalho
      titulo={dados?.familia.nome ?? 'Família'}
      atualizando={atualizando}
      aoAtualizar={atualizar}
      acaoDoTitulo={
        ehResponsavelDaCasa(usuario) ? (
          <Botao compacto titulo="Adicionar" icone="user-plus" onPress={() => router.push('/pessoa/nova')} />
        ) : undefined
      }>
      {dados?.familia.codigoConvite && (
        <View style={estilos.convite}>
          <Text style={estilos.conviteRotulo}>Convite para outra mãe ou outro pai</Text>
          <Text style={estilos.conviteCodigo} selectable>
            {dados.familia.codigoConvite}
          </Text>
          <View style={estilos.conviteAcoes}>
            <View style={estilos.conviteAcao}>
              <Botao
                compacto
                titulo="Compartilhar"
                icone="share-2"
                variante="secundario"
                onPress={() => compartilhar(dados.familia.codigoConvite ?? '')}
              />
            </View>
            <View style={estilos.conviteAcao}>
              <Botao compacto titulo="Gerar outro" icone="refresh-cw" variante="fantasma" onPress={trocarCodigo} />
            </View>
          </View>
        </View>
      )}

      <Segmentado opcoes={FILTROS} valor={filtro} aoMudar={setFiltro} />

      {carregando && !dados ? (
        <Carregando />
      ) : erro && !dados ? (
        <ErroAoCarregar mensagem={erro} aoTentar={recarregar} />
      ) : pessoas.length === 0 ? (
        <Estado icone="users" titulo="Ninguém por aqui" mensagem="Não há ninguém com esse parentesco ainda." />
      ) : filtro !== 'TODOS' ? (
        painel(pessoas)
      ) : (
        <>
          {responsaveis.length > 0 && <Secao titulo="Mãe e pai">{painel(responsaveis)}</Secao>}
          {filhos.length > 0 && <Secao titulo="Filhos e filhas">{painel(filhos)}</Secao>}
        </>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  convite: { gap: espaco.xs, padding: espaco.md, borderRadius: raio.md, backgroundColor: cores.primariaClara },
  conviteRotulo: { fontSize: 13, lineHeight: 18, fontWeight: '600', color: cores.primariaEscura },
  conviteCodigo: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: 3, color: cores.primariaEscura },
  conviteAcoes: { flexDirection: 'row', gap: espaco.sm, marginTop: espaco.xs },
  conviteAcao: { flex: 1 },
  painel: {
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    overflow: 'hidden',
  },
  divisor: { borderTopWidth: 1, borderTopColor: cores.borda },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.md },
  pressionado: { opacity: 0.7 },
  info: { flex: 1, minWidth: 0, gap: 2 },
  nome: { fontSize: 16, fontWeight: '600', color: cores.tinta },
  parentesco: { fontSize: 14, lineHeight: 20, color: cores.tintaSuave },
  selo: { paddingHorizontal: espaco.sm + 2, paddingVertical: espaco.xs, borderRadius: raio.total },
  seloAberto: { backgroundColor: cores.andamentoFundo },
  seloEmDia: { backgroundColor: cores.concluidaFundo },
  seloTexto: { fontSize: 12, fontWeight: '700' },
});
