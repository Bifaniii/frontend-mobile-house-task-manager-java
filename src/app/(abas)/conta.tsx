import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Avatar, Botao, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, rotuloParentesco } from '@/dominio';
import { useFeedback } from '@/feedback';
import { useSessao } from '@/sessao';
import { cores, espaco, raio, texto } from '@/tema';

export default function Conta() {
  const { usuario, sair } = useSessao();
  const { confirmar } = useFeedback();

  if (!usuario) return null;

  const pedirSaida = async () => {
    const aceitou = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Para voltar, é só entrar com seu e-mail e senha.',
      botao: 'Sair',
    });
    if (aceitou) await sair();
  };

  return (
    <Tela semCabecalho titulo="Sua conta">
      <View style={estilos.perfil}>
        <Avatar id={usuario.id} nome={usuario.nome} tamanho={64} />
        <View style={estilos.info}>
          <Text style={texto.subtitulo}>{usuario.nome}</Text>
          <Text style={texto.apoio}>{usuario.email}</Text>
          <Text style={texto.apoio}>{rotuloParentesco(usuario.parentesco)}</Text>
        </View>
      </View>

      <Text style={texto.apoio}>
        {ehResponsavelDaCasa(usuario)
          ? 'Você pode criar, aprovar e excluir tarefas, além de remover pessoas da família.'
          : 'Você começa e entrega as tarefas que são suas. Depois, mãe ou pai aprova.'}
      </Text>

      <Botao
        titulo="Trocar senha"
        icone="lock"
        variante="secundario"
        onPress={() => router.push({ pathname: '/esqueci-senha', params: { email: usuario.email } })}
      />
      {ehResponsavelDaCasa(usuario) && (
        <Botao
          titulo="Ver meu perfil na família"
          icone="user"
          variante="secundario"
          onPress={() => router.push(`/pessoa/${usuario.id}`)}
        />
      )}
      <Botao titulo="Sair" icone="log-out" variante="fantasma" onPress={pedirSaida} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  perfil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.lg,
    padding: espaco.lg,
    borderRadius: raio.lg,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  info: { flex: 1, gap: 2 },
});
