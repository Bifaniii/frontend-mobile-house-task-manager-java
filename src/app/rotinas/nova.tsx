import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { criarRotina, Frequencia, listarUsuarios } from '@/api';
import { SeletorPessoas } from '@/componentes/pessoas';
import {
  AvisoErro,
  Botao,
  Campo,
  Carregando,
  ErroAoCarregar,
  GrupoOpcoes,
  Interruptor,
  Segmentado,
  Tela,
} from '@/componentes/ui';
import { OPCOES_PONTOS } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, useDados, voltarOu } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco } from '@/tema';

const FREQUENCIAS: { valor: Frequencia; rotulo: string }[] = [
  { valor: 'DIARIA', rotulo: 'Todo dia' },
  { valor: 'SEMANAL', rotulo: 'Toda semana' },
];

const PRAZOS = [
  { valor: 6, rotulo: '6 horas' },
  { valor: 12, rotulo: '12 horas' },
  { valor: 24, rotulo: '1 dia' },
  { valor: 72, rotulo: '3 dias' },
];

type Inicio = 'agora' | 'amanha';

const INICIOS: { valor: Inicio; rotulo: string }[] = [
  { valor: 'agora', rotulo: 'Agora' },
  { valor: 'amanha', rotulo: 'Amanhã às 8h' },
];

function calcularInicio(inicio: Inicio): string | null {
  if (inicio === 'agora') return null;
  const data = new Date();
  data.setDate(data.getDate() + 1);
  data.setHours(8, 0, 0, 0);
  return data.toISOString();
}

export default function NovaRotina() {
  const { usuario } = useSessao();
  const { avisar } = useFeedback();
  const { dados: pessoas, erro: erroPessoas, carregando, recarregar } = useDados(listarUsuarios);
  const [titulo, setTitulo] = useState('');
  const [frequencia, setFrequencia] = useState<Frequencia>('DIARIA');
  const [participantes, setParticipantes] = useState<string[]>([]);
  const [pontos, setPontos] = useState(1);
  const [prazoHoras, setPrazoHoras] = useState(24);
  const [inicio, setInicio] = useState<Inicio>('agora');
  const [exigeFoto, setExigeFoto] = useState(false);
  const [erros, setErros] = useState<{ titulo?: string; participantes?: string }>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const alternar = (id: string) =>
    setParticipantes((atuais) => (atuais.includes(id) ? atuais.filter((item) => item !== id) : [...atuais, id]));

  const enviar = async () => {
    const tituloLimpo = titulo.trim();
    const novosErros = {
      titulo: tituloLimpo ? undefined : 'Dê um nome para a rotina.',
      participantes: participantes.length > 0 ? undefined : 'Escolha pelo menos uma pessoa.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (novosErros.titulo || novosErros.participantes) return;

    setEnviando(true);
    try {
      await criarRotina({
        titulo: tituloLimpo,
        descricao: '',
        pontos,
        exigeFoto,
        frequencia,
        participantes,
        inicio: calcularInicio(inicio),
        prazoHoras,
      });
      avisar('Rotina criada.');
      voltarOu('/rotinas');
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela>
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="O que se repete?"
        placeholder="Ex.: Tirar o lixo"
        value={titulo}
        onChangeText={setTitulo}
        erro={erros.titulo}
        maxLength={255}
        autoCapitalize="sentences"
      />

      <View style={estilos.grupo}>
        <Text style={estilos.rotulo}>Com que frequência?</Text>
        <Segmentado opcoes={FREQUENCIAS} valor={frequencia} aoMudar={setFrequencia} />
      </View>

      <View style={estilos.grupo}>
        <Text style={estilos.rotulo}>Quem participa?</Text>
        <Text style={estilos.ajuda}>
          Com mais de uma pessoa, o app faz um rodízio justo: quem acumulou menos pontos em tarefas nas últimas duas
          semanas fica com a próxima.
        </Text>
        {carregando && !pessoas ? (
          <Carregando />
        ) : erroPessoas && !pessoas ? (
          <ErroAoCarregar mensagem={erroPessoas} aoTentar={recarregar} />
        ) : (
          <SeletorPessoas
            multiplo
            pessoas={pessoas ?? []}
            selecionadas={participantes}
            aoAlternar={alternar}
            usuarioId={usuario?.id}
          />
        )}
        {erros.participantes && <Text style={estilos.erro}>{erros.participantes}</Text>}
      </View>

      <GrupoOpcoes rotulo="Quando começa?" opcoes={INICIOS} valor={inicio} aoMudar={setInicio} />
      <GrupoOpcoes rotulo="Prazo para fazer" opcoes={PRAZOS} valor={prazoHoras} aoMudar={setPrazoHoras} />
      <GrupoOpcoes
        rotulo="Quantos pontos vale?"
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

      <Botao titulo="Criar rotina" icone="repeat" carregando={enviando} onPress={enviar} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: espaco.sm },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.tinta },
  ajuda: { fontSize: 14, lineHeight: 20, color: cores.tintaSuave },
  erro: { fontSize: 14, lineHeight: 20, color: cores.perigo },
});
