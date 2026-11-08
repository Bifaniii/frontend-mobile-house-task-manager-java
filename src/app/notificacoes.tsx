import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { listarNotificacoes, marcarNotificacoesLidas } from '@/api';
import { Carregando, ErroAoCarregar, Estado, Tela } from '@/componentes/ui';
import { rotuloDataHora } from '@/dominio';
import { useDados } from '@/hooks';
import { cores, espaco, raio, texto } from '@/tema';

export default function Notificacoes() {
  // Marca como lidas depois de buscar, para a tela ainda destacar o que é novo nesta visita.
  const carregar = useCallback(async () => {
    const lista = await listarNotificacoes();
    if (lista.some((notificacao) => !notificacao.lida)) await marcarNotificacoesLidas().catch(() => {});
    return lista;
  }, []);
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregar);

  return (
    <Tela atualizando={atualizando} aoAtualizar={atualizar}>
      {carregando && !dados ? (
        <Carregando />
      ) : erro && !dados ? (
        <ErroAoCarregar mensagem={erro} aoTentar={recarregar} />
      ) : dados?.length === 0 ? (
        <Estado icone="bell" titulo="Nada por aqui" mensagem="Tarefas novas, prazos e aprovações aparecem nesta tela." />
      ) : (
        <View style={estilos.lista}>
          {dados?.map((notificacao) => {
            const conteudo = (
              <>
                <View style={[estilos.ponto, !notificacao.lida && estilos.pontoNovo]} />
                <View style={estilos.info}>
                  <Text style={estilos.titulo}>{notificacao.titulo}</Text>
                  <Text style={texto.apoio}>{notificacao.mensagem}</Text>
                  <Text style={estilos.quando}>{rotuloDataHora(notificacao.criadaEm)}</Text>
                </View>
                {notificacao.tarefaId && <Feather name="chevron-right" size={18} color={cores.tintaSuave} />}
              </>
            );
            return notificacao.tarefaId ? (
              <Pressable
                key={notificacao.id}
                accessibilityRole="button"
                onPress={() => router.push(`/tarefa/${notificacao.tarefaId}`)}
                style={estilos.linha}>
                {conteudo}
              </Pressable>
            ) : (
              <View key={notificacao.id} style={estilos.linha}>
                {conteudo}
              </View>
            );
          })}
        </View>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: espaco.sm },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  ponto: { width: 10, height: 10, borderRadius: 5, backgroundColor: 'transparent' },
  pontoNovo: { backgroundColor: cores.primaria },
  info: { flex: 1, gap: 2 },
  titulo: { fontSize: 15, lineHeight: 21, fontWeight: '600', color: cores.tinta },
  quando: { fontSize: 12, lineHeight: 16, color: cores.tintaSuave },
});
