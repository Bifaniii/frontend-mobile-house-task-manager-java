import Feather from '@expo/vector-icons/Feather';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, Text, View } from 'react-native';

import { abrirFoto, enviarFoto, listarFotos, TipoFoto } from '../api';
import { useFeedback } from '../feedback';
import { mensagemDe, useDados } from '../hooks';
import { cores, espaco, raio, texto } from '../tema';
import { Botao } from './ui';

const LARGURA_MAXIMA_FOTO = 1280;

const ROTULOS: Record<TipoFoto, string> = { ANTES: 'Antes', DEPOIS: 'Depois' };

/** Reduz a foto antes do envio: uma câmera de celular passa fácil do limite de 2 MB do servidor. */
async function prepararFoto(uri: string) {
  const imagem = await ImageManipulator.manipulate(uri).resize({ width: LARGURA_MAXIMA_FOTO }).renderAsync();
  const salva = await imagem.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  return salva.uri;
}

type Props = {
  tarefaId: string;
  podeEnviar: boolean;
  exigida: boolean;
  aoEnviar: () => void;
};

export function FotosDaTarefa({ tarefaId, podeEnviar, exigida, aoEnviar }: Props) {
  const { avisar } = useFeedback();
  const [enviando, setEnviando] = useState<TipoFoto | null>(null);

  const carregarFotos = useCallback(async () => {
    const tipos = await listarFotos(tarefaId);
    const pares = await Promise.all(tipos.map(async (tipo) => [tipo, await abrirFoto(tarefaId, tipo)] as const));
    return Object.fromEntries(pares) as Partial<Record<TipoFoto, string>>;
  }, [tarefaId]);
  const { dados, carregando, recarregar } = useDados(carregarFotos);
  const fotos = dados ?? {};

  const escolher = async (tipo: TipoFoto, origem: 'camera' | 'galeria') => {
    try {
      if (origem === 'camera' && Platform.OS !== 'web') {
        const permissao = await ImagePicker.requestCameraPermissionsAsync();
        if (!permissao.granted) {
          avisar('Sem acesso à câmera. Libere nas configurações do celular ou use a galeria.', 'erro');
          return;
        }
      }
      const opcoes: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8 };
      const resultado =
        origem === 'camera'
          ? await ImagePicker.launchCameraAsync(opcoes)
          : await ImagePicker.launchImageLibraryAsync(opcoes);
      if (resultado.canceled) return;

      setEnviando(tipo);
      await enviarFoto(tarefaId, tipo, await prepararFoto(resultado.assets[0].uri));
      await recarregar();
      avisar('Foto enviada.');
      aoEnviar();
    } catch (e) {
      avisar(mensagemDe(e), 'erro');
    } finally {
      setEnviando(null);
    }
  };

  const tipos: TipoFoto[] = ['ANTES', 'DEPOIS'];
  const semFotos = !fotos.ANTES && !fotos.DEPOIS;

  if (!podeEnviar && semFotos && !carregando && !exigida) return null;

  return (
    <View style={estilos.bloco}>
      <Text style={texto.subtitulo}>Fotos</Text>
      {exigida && !fotos.DEPOIS && (
        <Text style={texto.apoio}>
          {podeEnviar ? 'Envie a foto do depois para poder entregar.' : 'A entrega precisa de uma foto do depois.'}
        </Text>
      )}
      <View style={estilos.colunas}>
        {tipos.map((tipo) => (
          <View key={tipo} style={estilos.coluna}>
            <Text style={estilos.rotulo}>{ROTULOS[tipo]}</Text>
            <View style={estilos.moldura}>
              {enviando === tipo || (carregando && !fotos[tipo]) ? (
                <ActivityIndicator color={cores.primaria} />
              ) : fotos[tipo] ? (
                <Image
                  accessibilityLabel={`Foto de ${ROTULOS[tipo].toLowerCase()}`}
                  source={{ uri: fotos[tipo] }}
                  style={estilos.imagem}
                />
              ) : (
                <Feather name="image" size={28} color={cores.tintaSuave} />
              )}
            </View>
            {podeEnviar && (
              <>
                <Botao
                  compacto
                  titulo="Câmera"
                  icone="camera"
                  variante="secundario"
                  desativado={enviando !== null}
                  onPress={() => escolher(tipo, 'camera')}
                />
                <Botao
                  compacto
                  titulo="Galeria"
                  variante="fantasma"
                  desativado={enviando !== null}
                  onPress={() => escolher(tipo, 'galeria')}
                />
              </>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  bloco: {
    gap: espaco.md,
    padding: espaco.lg,
    borderRadius: raio.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  colunas: { flexDirection: 'row', gap: espaco.md },
  coluna: { flex: 1, gap: espaco.sm },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.tinta },
  moldura: {
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: raio.md,
    backgroundColor: cores.trilho,
    overflow: 'hidden',
  },
  imagem: { width: '100%', height: '100%' },
});
