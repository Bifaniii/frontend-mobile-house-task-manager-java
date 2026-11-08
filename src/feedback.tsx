import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao } from './componentes/ui';
import { cores, espaco, raio, texto } from './tema';

type Confirmacao = { titulo: string; mensagem: string; botao: string; perigo?: boolean; campo?: string };
type Tipo = 'ok' | 'erro';

type Feedback = {
  confirmar: (dados: Confirmacao) => Promise<boolean>;
  /** Pede um texto opcional. Devolve null se a pessoa desistir. */
  pedirTexto: (dados: Confirmacao & { campo: string }) => Promise<string | null>;
  avisar: (mensagem: string, tipo?: Tipo) => void;
};

const Contexto = createContext<Feedback | null>(null);

// O Alert do React Native não funciona na web, então confirmações e avisos são próprios do app.
export function FeedbackProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [dialogo, setDialogo] = useState<Confirmacao | null>(null);
  const [dialogoAberto, setDialogoAberto] = useState(false);
  const [textoDigitado, setTextoDigitado] = useState('');
  const [aviso, setAviso] = useState<{ mensagem: string; tipo: Tipo } | null>(null);
  const resolver = useRef<((resposta: boolean) => void) | null>(null);
  const ultimoTexto = useRef('');
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const confirmar = useCallback((dados: Confirmacao) => {
    setDialogo(dados);
    setDialogoAberto(true);
    setTextoDigitado('');
    ultimoTexto.current = '';
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const pedirTexto = useCallback(
    async (dados: Confirmacao & { campo: string }) => ((await confirmar(dados)) ? ultimoTexto.current.trim() : null),
    [confirmar],
  );

  const responder = (resposta: boolean) => {
    // O conteúdo fica em `dialogo` para não mudar enquanto o modal some.
    setDialogoAberto(false);
    resolver.current?.(resposta);
    resolver.current = null;
  };

  const avisar = useCallback((mensagem: string, tipo: Tipo = 'ok') => {
    clearTimeout(temporizador.current);
    setAviso({ mensagem, tipo });
    temporizador.current = setTimeout(() => setAviso(null), tipo === 'erro' ? 5000 : 3000);
  }, []);

  const valor = useMemo(() => ({ confirmar, pedirTexto, avisar }), [confirmar, pedirTexto, avisar]);

  return (
    <Contexto.Provider value={valor}>
      {children}

      {aviso && (
        <View
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          pointerEvents="none"
          style={[
            estilos.aviso,
            { top: insets.top + espaco.sm },
            aviso.tipo === 'erro' ? estilos.avisoErro : estilos.avisoOk,
          ]}>
          <Text style={estilos.avisoTexto}>{aviso.mensagem}</Text>
        </View>
      )}

      <Modal visible={dialogoAberto} transparent animationType="fade" onRequestClose={() => responder(false)}>
        <View style={estilos.veu}>
          <View style={estilos.dialogo} accessibilityViewIsModal>
            <Text style={texto.subtitulo} accessibilityRole="header">
              {dialogo?.titulo}
            </Text>
            <Text style={[texto.corpo, estilos.mensagem]}>{dialogo?.mensagem}</Text>
            {dialogo?.campo && (
              <TextInput
                accessibilityLabel={dialogo.campo}
                placeholder={dialogo.campo}
                placeholderTextColor={cores.tintaSuave}
                value={textoDigitado}
                maxLength={500}
                multiline
                autoCapitalize="sentences"
                onChangeText={(valorDigitado) => {
                  setTextoDigitado(valorDigitado);
                  ultimoTexto.current = valorDigitado;
                }}
                style={estilos.campo}
              />
            )}
            <Botao
              titulo={dialogo?.botao ?? 'Confirmar'}
              variante={dialogo?.perigo ? 'perigo' : 'primario'}
              onPress={() => responder(true)}
            />
            <Botao titulo="Agora não" variante="fantasma" onPress={() => responder(false)} />
          </View>
        </View>
      </Modal>
    </Contexto.Provider>
  );
}

export function useFeedback() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useFeedback precisa estar dentro de FeedbackProvider');
  return contexto;
}

const estilos = StyleSheet.create({
  aviso: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: 560,
    marginHorizontal: espaco.lg,
    paddingHorizontal: espaco.lg,
    paddingVertical: espaco.md,
    borderRadius: raio.md,
    zIndex: 10,
    elevation: 6,
  },
  avisoOk: { backgroundColor: cores.primariaEscura },
  avisoErro: { backgroundColor: cores.perigo },
  avisoTexto: { color: cores.sobrePrimaria, fontSize: 15, lineHeight: 21, fontWeight: '600' },
  veu: { flex: 1, backgroundColor: cores.veu, justifyContent: 'center', alignItems: 'center', padding: espaco.xl },
  dialogo: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    padding: espaco.xl,
    gap: espaco.sm,
  },
  mensagem: { color: cores.tintaSuave, marginBottom: espaco.md },
  campo: {
    minHeight: 72,
    padding: espaco.md,
    marginBottom: espaco.sm,
    fontSize: 16,
    color: cores.tinta,
    textAlignVertical: 'top',
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
  },
});
