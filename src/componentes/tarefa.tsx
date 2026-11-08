import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Status, Tarefa, Usuario } from '../api';
import {
  ACOES,
  acoesDisponiveis,
  estaAtrasada,
  NomeIcone,
  primeiroNome,
  rotuloDataHora,
  rotuloPontos,
  STATUS,
} from '../dominio';
import { useAcaoTarefa } from '../hooks';
import { useSessao } from '../sessao';
import { cores, espaco, raio } from '../tema';
import { Botao } from './ui';

export function SeloStatus({ status }: { status: Status }) {
  const info = STATUS[status];
  return (
    <View style={[estilos.selo, { backgroundColor: info.fundo }]}>
      <Feather name={info.icone} size={13} color={info.cor} />
      <Text style={[estilos.seloTexto, { color: info.cor }]}>{info.rotulo}</Text>
    </View>
  );
}

export function nomeDaPessoa(id: string, pessoas: Usuario[], usuario: Usuario | null) {
  if (id === usuario?.id) return 'Você';
  const pessoa = pessoas.find((item) => item.id === id);
  return pessoa ? primeiroNome(pessoa.nome) : 'Pessoa removida';
}

function Extra({ icone, texto, cor = cores.tintaSuave }: { icone: NomeIcone; texto: string; cor?: string }) {
  return (
    <View style={estilos.extra}>
      <Feather name={icone} size={12} color={cor} />
      <Text style={[estilos.extraTexto, { color: cor }]}>{texto}</Text>
    </View>
  );
}

type CartaoProps = {
  tarefa: Tarefa;
  pessoas: Usuario[];
  aoMudar: () => void;
};

export function CartaoTarefa({ tarefa, pessoas, aoMudar }: CartaoProps) {
  const { usuario } = useSessao();
  const { executar, emAndamento } = useAcaoTarefa(aoMudar);
  const acoes = acoesDisponiveis(tarefa, usuario);
  const info = STATUS[tarefa.status];
  const atrasada = estaAtrasada(tarefa);

  return (
    <View style={estilos.cartao}>
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Abre os detalhes da tarefa"
        onPress={() => router.push(`/tarefa/${tarefa.id}`)}
        style={({ pressed }) => [estilos.topo, pressed && estilos.pressionado]}>
        <View style={[estilos.marca, { backgroundColor: info.fundo }]}>
          <Feather name={info.icone} size={18} color={info.cor} />
        </View>
        <View style={estilos.info}>
          <Text style={estilos.titulo} numberOfLines={2}>
            {tarefa.titulo}
          </Text>
          <Text style={estilos.detalhe} numberOfLines={1}>
            {nomeDaPessoa(tarefa.usuarioId, pessoas, usuario)}
            <Text style={{ color: info.cor, fontWeight: '600' }}> · {info.rotulo}</Text>
          </Text>
          <View style={estilos.extras}>
            <Extra icone="award" texto={rotuloPontos(tarefa.pontos)} />
            {tarefa.prazo && tarefa.status !== 'CONCLUIDA' && (
              <Extra
                icone="calendar"
                texto={atrasada ? 'Atrasada' : rotuloDataHora(tarefa.prazo)}
                cor={atrasada ? cores.perigo : undefined}
              />
            )}
            {tarefa.exigeFoto && <Extra icone="camera" texto="Foto" />}
            {tarefa.rotinaId && <Extra icone="repeat" texto="Rotina" />}
          </View>
        </View>
        <Feather name="chevron-right" size={20} color={cores.tintaSuave} />
      </Pressable>

      {acoes.length > 0 && (
        <View style={estilos.acoes}>
          {acoes.map((acao) => (
            <View key={acao} style={estilos.acao}>
              <Botao
                compacto
                titulo={ACOES[acao].rotuloCurto ?? ACOES[acao].rotulo}
                icone={ACOES[acao].icone}
                variante={ACOES[acao].variante}
                carregando={emAndamento === acao}
                desativado={emAndamento !== null}
                onPress={() => {
                  // A foto é enviada no detalhe; do cartão a entrega só falharia.
                  if (acao === 'concluir' && tarefa.exigeFoto) {
                    router.push(`/tarefa/${tarefa.id}`);
                    return;
                  }
                  void executar(acao, tarefa);
                }}
              />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    overflow: 'hidden',
  },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.md },
  pressionado: { opacity: 0.7 },
  marca: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 2 },
  titulo: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: cores.tinta },
  detalhe: { fontSize: 14, lineHeight: 20, color: cores.tintaSuave },
  extras: { flexDirection: 'row', flexWrap: 'wrap', columnGap: espaco.md, rowGap: 2, marginTop: 2 },
  extra: { flexDirection: 'row', alignItems: 'center', gap: espaco.xs },
  extraTexto: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  selo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.xs + 2,
    alignSelf: 'flex-start',
    paddingHorizontal: espaco.sm + 2,
    paddingVertical: espaco.xs,
    borderRadius: raio.total,
  },
  seloTexto: { fontSize: 13, fontWeight: '700' },
  acoes: { flexDirection: 'row', gap: espaco.sm, paddingHorizontal: espaco.md, paddingBottom: espaco.md },
  acao: { flex: 1 },
});
