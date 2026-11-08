import Feather from '@expo/vector-icons/Feather';
import { ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { NomeIcone } from '../dominio';
import { cores, coresAvatar, espaco, LARGURA_MAXIMA, raio, texto } from '../tema';

type TelaProps = {
  children: ReactNode;
  titulo?: string;
  subtitulo?: string;
  /** Telas de aba não têm cabeçalho nativo, então precisam respeitar a área segura do topo. */
  semCabecalho?: boolean;
  atualizando?: boolean;
  aoAtualizar?: () => void;
  /** Ação ao lado do título, como um botão de criar. */
  acaoDoTitulo?: ReactNode;
};

export function Tela({ children, titulo, subtitulo, semCabecalho, atualizando, aoAtualizar, acaoDoTitulo }: TelaProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={estilos.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          estilos.conteudo,
          { paddingTop: (semCabecalho ? insets.top : 0) + espaco.lg, paddingBottom: insets.bottom + espaco.xxl },
        ]}
        refreshControl={
          aoAtualizar ? (
            <RefreshControl refreshing={!!atualizando} onRefresh={aoAtualizar} tintColor={cores.primaria} />
          ) : undefined
        }>
        {titulo && <Titulo titulo={titulo} subtitulo={subtitulo} acao={acaoDoTitulo} />}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Titulo({ titulo, subtitulo, acao }: { titulo: string; subtitulo?: string; acao?: ReactNode }) {
  return (
    <View style={estilos.tituloLinha}>
      <View style={estilos.titulo}>
        <Text style={texto.titulo} accessibilityRole="header">
          {titulo}
        </Text>
        {subtitulo && <Text style={[texto.corpo, { color: cores.tintaSuave }]}>{subtitulo}</Text>}
      </View>
      {acao}
    </View>
  );
}

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={estilos.secao}>
      <Text style={texto.subtitulo} accessibilityRole="header">
        {titulo}
      </Text>
      {children}
    </View>
  );
}

type BotaoProps = {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'secundario' | 'perigo' | 'fantasma';
  icone?: NomeIcone;
  carregando?: boolean;
  desativado?: boolean;
  compacto?: boolean;
};

export function Botao({ titulo, onPress, variante = 'primario', icone, carregando, desativado, compacto }: BotaoProps) {
  const inativo = carregando || desativado;
  const corTexto = {
    primario: cores.sobrePrimaria,
    secundario: cores.primaria,
    perigo: cores.perigo,
    fantasma: cores.tintaSuave,
  }[variante];

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={!!inativo}
      aria-busy={!!carregando}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.botao,
        compacto && estilos.botaoCompacto,
        estilos[variante],
        pressed && estilos.pressionado,
        inativo && estilos.inativo,
      ]}>
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <>
          {icone && <Feather name={icone} size={compacto ? 16 : 18} color={corTexto} />}
          <Text style={[estilos.botaoTexto, compacto && estilos.botaoTextoCompacto, { color: corTexto }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

type CampoProps = TextInputProps & { rotulo: string; erro?: string; ajuda?: string; senha?: boolean };

export function Campo({ rotulo, erro, ajuda, senha, style, ...resto }: CampoProps) {
  const [visivel, setVisivel] = useState(false);

  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <View style={[estilos.entrada, !!erro && estilos.entradaErro]}>
        <TextInput
          accessibilityLabel={rotulo}
          placeholderTextColor={cores.tintaSuave}
          secureTextEntry={senha && !visivel}
          autoCapitalize={senha ? 'none' : resto.autoCapitalize}
          style={[estilos.entradaTexto, style]}
          {...resto}
        />
        {senha && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visivel ? 'Esconder senha' : 'Mostrar senha'}
            hitSlop={10}
            onPress={() => setVisivel((atual) => !atual)}>
            <Feather name={visivel ? 'eye-off' : 'eye'} size={20} color={cores.tintaSuave} />
          </Pressable>
        )}
      </View>
      {erro ? <Text style={estilos.erro}>{erro}</Text> : ajuda ? <Text style={texto.apoio}>{ajuda}</Text> : null}
    </View>
  );
}

export function Chip({ rotulo, ativo, onPress }: { rotulo: string; ativo: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={ativo}
      onPress={onPress}
      style={[estilos.chip, ativo && estilos.chipAtivo]}>
      <Text style={[estilos.chipTexto, ativo && estilos.chipTextoAtivo]}>{rotulo}</Text>
    </Pressable>
  );
}

type GrupoOpcoesProps<T extends string | number> = {
  rotulo: string;
  ajuda?: string;
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  aoMudar: (valor: T) => void;
};

export function GrupoOpcoes<T extends string | number>({ rotulo, ajuda, opcoes, valor, aoMudar }: GrupoOpcoesProps<T>) {
  return (
    <View style={estilos.campo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <View style={estilos.grupoOpcoes}>
        {opcoes.map((opcao) => (
          <Chip
            key={String(opcao.valor)}
            rotulo={opcao.rotulo}
            ativo={opcao.valor === valor}
            onPress={() => aoMudar(opcao.valor)}
          />
        ))}
      </View>
      {ajuda && <Text style={texto.apoio}>{ajuda}</Text>}
    </View>
  );
}

type InterruptorProps = { rotulo: string; ajuda?: string; valor: boolean; aoMudar: (valor: boolean) => void };

export function Interruptor({ rotulo, ajuda, valor, aoMudar }: InterruptorProps) {
  return (
    <View style={estilos.interruptor}>
      <View style={estilos.interruptorTexto}>
        <Text style={estilos.rotulo}>{rotulo}</Text>
        {ajuda && <Text style={texto.apoio}>{ajuda}</Text>}
      </View>
      <Switch
        accessibilityLabel={rotulo}
        value={valor}
        onValueChange={aoMudar}
        trackColor={{ true: cores.primaria, false: cores.borda }}
        thumbColor={cores.superficie}
      />
    </View>
  );
}

type SegmentadoProps<T extends string> = {
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  aoMudar: (valor: T) => void;
};

export function Segmentado<T extends string>({ opcoes, valor, aoMudar }: SegmentadoProps<T>) {
  return (
    <View style={estilos.segmentado}>
      {opcoes.map((opcao) => {
        const ativo = opcao.valor === valor;
        return (
          <Pressable
            key={opcao.valor}
            accessibilityRole="button"
            aria-selected={ativo}
            onPress={() => aoMudar(opcao.valor)}
            style={[estilos.segmento, ativo && estilos.segmentoAtivo]}>
            <Text numberOfLines={1} style={[estilos.segmentoTexto, ativo && estilos.segmentoTextoAtivo]}>
              {opcao.rotulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Avatar({ id, nome, tamanho = 44 }: { id: string; nome: string; tamanho?: number }) {
  const soma = [...id].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  const iniciais = nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase())
    .join('');

  return (
    <View
      style={[
        estilos.avatar,
        {
          width: tamanho,
          height: tamanho,
          borderRadius: tamanho / 2,
          backgroundColor: coresAvatar[soma % coresAvatar.length],
        },
      ]}>
      <Text style={[estilos.avatarTexto, { fontSize: tamanho * 0.38 }]}>{iniciais}</Text>
    </View>
  );
}

type EstadoProps = { icone: NomeIcone; titulo: string; mensagem?: string; children?: ReactNode };

export function Estado({ icone, titulo, mensagem, children }: EstadoProps) {
  return (
    <View style={estilos.estado}>
      <View style={estilos.estadoIcone}>
        <Feather name={icone} size={24} color={cores.primaria} />
      </View>
      <Text style={[texto.subtitulo, estilos.centro]}>{titulo}</Text>
      {mensagem && <Text style={[texto.corpo, estilos.centro, { color: cores.tintaSuave }]}>{mensagem}</Text>}
      {children}
    </View>
  );
}

export function Carregando() {
  return (
    <View style={estilos.estado} accessibilityLabel="Carregando">
      <ActivityIndicator size="large" color={cores.primaria} />
    </View>
  );
}

export function ErroAoCarregar({ mensagem, aoTentar }: { mensagem: string; aoTentar: () => void }) {
  return (
    <Estado icone="wifi-off" titulo="Não deu para carregar" mensagem={mensagem}>
      <Botao titulo="Tentar de novo" variante="secundario" icone="refresh-cw" onPress={aoTentar} />
    </Estado>
  );
}

export function AvisoErro({ mensagem }: { mensagem: string | null }) {
  if (!mensagem) return null;
  return (
    <View style={estilos.avisoErro} accessibilityLiveRegion="polite" accessibilityRole="alert">
      <Feather name="alert-circle" size={18} color={cores.perigo} />
      <Text style={estilos.avisoErroTexto}>{mensagem}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: {
    flexGrow: 1,
    width: '100%',
    maxWidth: LARGURA_MAXIMA,
    alignSelf: 'center',
    paddingHorizontal: espaco.lg,
    gap: espaco.lg,
  },
  tituloLinha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  titulo: { flex: 1, gap: espaco.xs },
  secao: { gap: espaco.md, marginTop: espaco.sm },
  botao: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.sm,
    paddingHorizontal: espaco.lg,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  botaoCompacto: { minHeight: 44, paddingHorizontal: espaco.md },
  primario: { backgroundColor: cores.primaria },
  secundario: { backgroundColor: cores.superficie, borderColor: cores.primaria },
  perigo: { backgroundColor: cores.perigoFundo, borderColor: cores.perigo },
  fantasma: { backgroundColor: 'transparent' },
  pressionado: { opacity: 0.8 },
  inativo: { opacity: 0.55 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  botaoTextoCompacto: { fontSize: 15 },
  campo: { gap: espaco.xs + 2 },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.tinta },
  entrada: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    paddingHorizontal: espaco.md,
    backgroundColor: cores.superficie,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
  },
  entradaErro: { borderColor: cores.perigo },
  entradaTexto: { flex: 1, minWidth: 0, paddingVertical: espaco.md, fontSize: 16, color: cores.tinta },
  erro: { fontSize: 14, lineHeight: 20, color: cores.perigo },
  grupoOpcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  interruptor: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  interruptorTexto: { flex: 1, gap: 2 },
  segmentado: {
    flexDirection: 'row',
    gap: espaco.xs,
    padding: espaco.xs,
    borderRadius: raio.md,
    backgroundColor: cores.trilho,
  },
  segmento: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espaco.xs,
    borderRadius: raio.sm,
  },
  segmentoAtivo: { backgroundColor: cores.superficie },
  segmentoTexto: { fontSize: 14, fontWeight: '600', color: cores.tintaSuave },
  segmentoTextoAtivo: { color: cores.primaria, fontWeight: '700' },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: espaco.lg,
    borderRadius: raio.total,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  chipTexto: { fontSize: 14, fontWeight: '600', color: cores.tinta },
  chipTextoAtivo: { color: cores.sobrePrimaria },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: cores.sobrePrimaria, fontWeight: '700' },
  estado: { alignItems: 'center', justifyContent: 'center', gap: espaco.md, paddingVertical: espaco.xxl },
  estadoIcone: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.primariaClara,
  },
  centro: { textAlign: 'center' },
  avisoErro: {
    flexDirection: 'row',
    gap: espaco.sm,
    padding: espaco.md,
    borderRadius: raio.md,
    backgroundColor: cores.perigoFundo,
  },
  avisoErroTexto: { flex: 1, fontSize: 15, lineHeight: 21, color: cores.perigo },
});
