import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { listarTarefasDe, listarUsuarios, obterUsuario, removerUsuario } from '@/api';
import { CartaoTarefa } from '@/componentes/tarefa';
import { Avatar, Botao, Carregando, ErroAoCarregar, Estado, Secao, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, ordenarTarefas, primeiroNome, rotuloParentesco } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, useDados, voltarOu } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, raio, texto } from '@/tema';

export default function Pessoa() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario, sair } = useSessao();
  const { confirmar, avisar } = useFeedback();
  const [removendo, setRemovendo] = useState(false);

  const carregar = useCallback(async () => {
    const [pessoa, tarefas, pessoas] = await Promise.all([obterUsuario(id), listarTarefasDe(id), listarUsuarios()]);
    return { pessoa, tarefas, pessoas };
  }, [id]);
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregar);

  if (carregando && !dados) return <Carregando />;
  if (!dados) {
    return (
      <Tela>
        <ErroAoCarregar mensagem={erro ?? ''} aoTentar={recarregar} />
      </Tela>
    );
  }

  const { pessoa, tarefas, pessoas } = dados;
  const souEu = pessoa.id === usuario?.id;
  const gerencia = ehResponsavelDaCasa(usuario);
  const nome = primeiroNome(pessoa.nome);

  const pedirRemocao = async () => {
    const restantes =
      tarefas.length > 0 ? ' As tarefas atribuídas continuam na lista, mas ficam sem ninguém para fazer.' : '';
    const aceitou = await confirmar({
      titulo: souEu ? 'Excluir sua conta?' : `Remover ${nome} da família?`,
      mensagem: `${souEu ? 'Você perde o acesso ao app.' : 'A conta é apagada e o acesso ao app acaba.'} Não dá para desfazer.${restantes}`,
      botao: souEu ? 'Excluir minha conta' : 'Remover',
      perigo: true,
    });
    if (!aceitou) return;

    setRemovendo(true);
    try {
      await removerUsuario(pessoa.id);
      if (souEu) {
        await sair();
        return;
      }
      avisar(`${nome} não faz mais parte da família no app.`);
      voltarOu('/familia');
    } catch (e) {
      avisar(mensagemDe(e), 'erro');
      setRemovendo(false);
    }
  };

  return (
    <Tela atualizando={atualizando} aoAtualizar={atualizar}>
      <View style={estilos.perfil}>
        <Avatar id={pessoa.id} nome={pessoa.nome} tamanho={64} />
        <View style={estilos.info}>
          <Text style={texto.subtitulo}>{pessoa.nome}</Text>
          <Text style={texto.apoio}>{pessoa.email}</Text>
          <Text style={texto.apoio}>{rotuloParentesco(pessoa.parentesco)}</Text>
        </View>
      </View>

      {gerencia && (
        <Botao
          titulo={souEu ? 'Criar tarefa para mim' : `Passar tarefa para ${nome}`}
          icone="plus"
          onPress={() => router.push({ pathname: '/tarefa/nova', params: { usuarioId: pessoa.id } })}
        />
      )}

      <Secao titulo="Tarefas">
        {tarefas.length === 0 ? (
          <Estado icone="inbox" titulo="Nenhuma tarefa" mensagem={souEu ? 'Nada com você por enquanto.' : `${nome} não tem tarefas por enquanto.`} />
        ) : (
          <View style={estilos.lista}>
            {ordenarTarefas(tarefas).map((tarefa) => (
              <CartaoTarefa key={tarefa.id} tarefa={tarefa} pessoas={pessoas} aoMudar={recarregar} />
            ))}
          </View>
        )}
      </Secao>

      {gerencia && (
        <Botao
          titulo={souEu ? 'Excluir minha conta' : `Remover ${nome} da família`}
          icone="user-x"
          variante="perigo"
          carregando={removendo}
          onPress={pedirRemocao}
        />
      )}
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
  lista: { gap: espaco.md },
});
