import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { criarTarefa, listarUsuarios } from '@/api';
import { SeletorPessoas } from '@/componentes/pessoas';
import {
  AvisoErro,
  Botao,
  Campo,
  Carregando,
  ErroAoCarregar,
  GrupoOpcoes,
  Interruptor,
  Tela,
} from '@/componentes/ui';
import { OPCOES_PONTOS, primeiroNome } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, useDados, voltarOu } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco } from '@/tema';

const LIMITE_TITULO = 255;
const LIMITE_DESCRICAO = 1000;
const HORA_DO_PRAZO = 20;

type OpcaoPrazo = 'nenhum' | 'hoje' | 'amanha' | 'tres' | 'semana';

const DIAS_DO_PRAZO: Record<Exclude<OpcaoPrazo, 'nenhum'>, number> = { hoje: 0, amanha: 1, tres: 3, semana: 7 };

const OPCOES_PRAZO: { valor: OpcaoPrazo; rotulo: string }[] = [
  { valor: 'nenhum', rotulo: 'Sem prazo' },
  { valor: 'hoje', rotulo: 'Hoje' },
  { valor: 'amanha', rotulo: 'Amanhã' },
  { valor: 'tres', rotulo: 'Em 3 dias' },
  { valor: 'semana', rotulo: 'Em 1 semana' },
];

function calcularPrazo(opcao: OpcaoPrazo): string | null {
  if (opcao === 'nenhum') return null;
  const data = new Date();
  data.setDate(data.getDate() + DIAS_DO_PRAZO[opcao]);
  data.setHours(HORA_DO_PRAZO, 0, 0, 0);
  // Depois das 20h, "hoje" já passou: vale até o fim do dia.
  if (data.getTime() <= Date.now()) data.setHours(23, 59, 0, 0);
  return data.toISOString();
}

export default function NovaTarefa() {
  const params = useLocalSearchParams<{ usuarioId?: string }>();
  const { usuario } = useSessao();
  const { avisar } = useFeedback();
  const { dados: pessoas, erro: erroPessoas, carregando, recarregar } = useDados(listarUsuarios);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [responsavel, setResponsavel] = useState<string | null>(params.usuarioId ?? null);
  const [prazo, setPrazo] = useState<OpcaoPrazo>('nenhum');
  const [pontos, setPontos] = useState(1);
  const [exigeFoto, setExigeFoto] = useState(false);
  const [erros, setErros] = useState<{ titulo?: string; responsavel?: string }>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const tituloLimpo = titulo.trim();
    const novosErros = {
      titulo: tituloLimpo ? undefined : 'Dê um nome para a tarefa.',
      responsavel: responsavel ? undefined : 'Escolha quem vai fazer.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (!responsavel || novosErros.titulo) return;

    setEnviando(true);
    try {
      await criarTarefa({
        titulo: tituloLimpo,
        descricao: descricao.trim(),
        usuarioId: responsavel,
        prazo: calcularPrazo(prazo),
        pontos,
        exigeFoto,
      });
      const nome = pessoas?.find((pessoa) => pessoa.id === responsavel)?.nome;
      avisar(responsavel === usuario?.id || !nome ? 'Tarefa criada.' : `Tarefa criada para ${primeiroNome(nome)}.`);
      voltarOu('/tarefas');
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela>
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="O que precisa ser feito?"
        placeholder="Ex.: Lavar a louça do almoço"
        value={titulo}
        onChangeText={setTitulo}
        erro={erros.titulo}
        maxLength={LIMITE_TITULO}
        autoCapitalize="sentences"
      />
      <Campo
        rotulo="Detalhes (se precisar)"
        placeholder="Ex.: As panelas estão de molho na pia"
        value={descricao}
        onChangeText={setDescricao}
        ajuda={`${descricao.length} de ${LIMITE_DESCRICAO} caracteres`}
        maxLength={LIMITE_DESCRICAO}
        autoCapitalize="sentences"
        multiline
        style={estilos.descricao}
      />

      <View style={estilos.grupo}>
        <Text style={estilos.rotulo}>Quem vai fazer?</Text>
        {carregando && !pessoas ? (
          <Carregando />
        ) : erroPessoas && !pessoas ? (
          <ErroAoCarregar mensagem={erroPessoas} aoTentar={recarregar} />
        ) : (
          <SeletorPessoas
            pessoas={pessoas ?? []}
            selecionadas={responsavel ? [responsavel] : []}
            aoAlternar={setResponsavel}
            usuarioId={usuario?.id}
          />
        )}
        {erros.responsavel && <Text style={estilos.erro}>{erros.responsavel}</Text>}
      </View>

      <GrupoOpcoes
        rotulo="Prazo"
        ajuda={prazo === 'nenhum' ? undefined : 'Vale até as 20h do dia escolhido.'}
        opcoes={OPCOES_PRAZO}
        valor={prazo}
        aoMudar={setPrazo}
      />
      <GrupoOpcoes
        rotulo="Quantos pontos vale?"
        ajuda="Tarefa mais difícil vale mais. Os pontos entram na carteira quando ela é aprovada."
        opcoes={OPCOES_PONTOS.map((valor) => ({ valor, rotulo: String(valor) }))}
        valor={pontos}
        aoMudar={setPontos}
      />
      <Interruptor
        rotulo="Pedir foto do resultado"
        ajuda="A entrega só é aceita com uma foto do depois."
        valor={exigeFoto}
        aoMudar={setExigeFoto}
      />

      <Botao titulo="Criar tarefa" icone="check" carregando={enviando} onPress={enviar} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  descricao: { minHeight: 96, textAlignVertical: 'top' },
  grupo: { gap: espaco.sm },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.tinta },
  erro: { fontSize: 14, lineHeight: 20, color: cores.perigo },
});
