import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { alternarRotina, excluirRotina, listarRotinas, listarUsuarios, Rotina, Usuario } from '@/api';
import { Botao, Carregando, ErroAoCarregar, Estado, Tela } from '@/componentes/ui';
import { primeiroNome, rotuloDataHora, rotuloPontos } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, useDados } from '@/hooks';
import { cores, espaco, raio, texto } from '@/tema';

function nomes(ids: string[], pessoas: Usuario[]) {
  const lista = ids.map((id) => {
    const pessoa = pessoas.find((item) => item.id === id);
    return pessoa ? primeiroNome(pessoa.nome) : 'Pessoa removida';
  });
  if (lista.length < 2) return lista.join('');
  return `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`;
}

function CartaoRotina({ rotina, pessoas, aoMudar }: { rotina: Rotina; pessoas: Usuario[]; aoMudar: () => void }) {
  const { confirmar, avisar } = useFeedback();
  const [ocupado, setOcupado] = useState(false);
  const rodizio = rotina.participantes.length > 1;

  const executar = async (acao: () => Promise<unknown>, sucesso: string) => {
    setOcupado(true);
    try {
      await acao();
      avisar(sucesso);
      aoMudar();
    } catch (e) {
      avisar(mensagemDe(e), 'erro');
    } finally {
      setOcupado(false);
    }
  };

  const pedirExclusao = async () => {
    const aceitou = await confirmar({
      titulo: 'Excluir esta rotina?',
      mensagem: 'As tarefas já criadas continuam na lista, mas novas não vão aparecer.',
      botao: 'Excluir',
      perigo: true,
    });
    if (aceitou) await executar(() => excluirRotina(rotina.id), 'Rotina excluída.');
  };

  return (
    <View style={[estilos.cartao, !rotina.ativa && estilos.cartaoPausado]}>
      <View style={estilos.topo}>
        <Text style={estilos.titulo} numberOfLines={2}>
          {rotina.titulo}
        </Text>
        <Text style={estilos.frequencia}>{rotina.frequencia === 'DIARIA' ? 'Todo dia' : 'Toda semana'}</Text>
      </View>

      <Text style={texto.apoio}>
        {rodizio ? `Rodízio justo entre ${nomes(rotina.participantes, pessoas)}` : `Sempre com ${nomes(rotina.participantes, pessoas)}`}
      </Text>
      <Text style={texto.apoio}>
        {rotuloPontos(rotina.pontos)}
        {rotina.exigeFoto ? ' · pede foto' : ''}
      </Text>

      <Text style={estilos.proxima}>
        {!rotina.ativa
          ? 'Pausada'
          : `Próxima: ${rotuloDataHora(rotina.proximaExecucao)}${
              rotina.proximoResponsavel ? ` · ${nomes([rotina.proximoResponsavel], pessoas)}` : ''
            }`}
      </Text>

      <View style={estilos.acoes}>
        <View style={estilos.acao}>
          <Botao
            compacto
            titulo={rotina.ativa ? 'Pausar' : 'Retomar'}
            icone={rotina.ativa ? 'pause' : 'play'}
            variante="secundario"
            desativado={ocupado}
            onPress={() =>
              executar(() => alternarRotina(rotina.id), rotina.ativa ? 'Rotina pausada.' : 'Rotina retomada.')
            }
          />
        </View>
        <View style={estilos.acao}>
          <Botao compacto titulo="Excluir" icone="trash-2" variante="perigo" desativado={ocupado} onPress={pedirExclusao} />
        </View>
      </View>
    </View>
  );
}

export default function Rotinas() {
  const carregar = useCallback(async () => {
    const [rotinas, pessoas] = await Promise.all([listarRotinas(), listarUsuarios()]);
    return { rotinas, pessoas };
  }, []);
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregar);

  return (
    <Tela
      subtitulo="Tarefas que se repetem nascem sozinhas, com prazo e com a pessoa certa."
      titulo="Rotinas da casa"
      atualizando={atualizando}
      aoAtualizar={atualizar}>
      <Botao titulo="Nova rotina" icone="plus" onPress={() => router.push('/rotinas/nova')} />

      {carregando && !dados ? (
        <Carregando />
      ) : erro && !dados ? (
        <ErroAoCarregar mensagem={erro} aoTentar={recarregar} />
      ) : dados?.rotinas.length === 0 ? (
        <Estado icone="repeat" titulo="Nenhuma rotina ainda" mensagem="Crie a primeira, como tirar o lixo todo dia." />
      ) : (
        <View style={estilos.lista}>
          {dados?.rotinas.map((rotina) => (
            <CartaoRotina key={rotina.id} rotina={rotina} pessoas={dados.pessoas} aoMudar={recarregar} />
          ))}
        </View>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: espaco.sm },
  cartao: {
    gap: espaco.xs,
    padding: espaco.lg,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  cartaoPausado: { backgroundColor: cores.trilho },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: espaco.sm },
  titulo: { flex: 1, fontSize: 16, lineHeight: 22, fontWeight: '600', color: cores.tinta },
  frequencia: { fontSize: 13, lineHeight: 22, fontWeight: '700', color: cores.primaria },
  proxima: { marginTop: espaco.xs, fontSize: 14, lineHeight: 20, fontWeight: '600', color: cores.tinta },
  acoes: { flexDirection: 'row', gap: espaco.sm, marginTop: espaco.md },
  acao: { flex: 1 },
});
