import { useState } from 'react';

import { criarPremio } from '@/api';
import { AvisoErro, Botao, Campo, Tela } from '@/componentes/ui';
import { useFeedback } from '@/feedback';
import { mensagemDe, voltarOu } from '@/hooks';

export default function NovoPremio() {
  const { avisar } = useFeedback();
  const [nome, setNome] = useState('');
  const [custo, setCusto] = useState('');
  const [erros, setErros] = useState<{ nome?: string; custo?: string }>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const nomeLimpo = nome.trim();
    const valor = Number(custo);
    const novosErros = {
      nome: nomeLimpo ? undefined : 'Dê um nome para o prêmio.',
      custo: Number.isInteger(valor) && valor > 0 ? undefined : 'Digite um número de pontos maior que zero.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (novosErros.nome || novosErros.custo) return;

    setEnviando(true);
    try {
      await criarPremio(nomeLimpo, valor);
      avisar('Prêmio criado.');
      voltarOu('/carteira');
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela titulo="O que dá para ganhar?" subtitulo="Os filhos trocam pontos por prêmios, e você aprova cada pedido.">
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="Prêmio"
        placeholder="Ex.: Escolher a pizza de sexta"
        value={nome}
        onChangeText={setNome}
        erro={erros.nome}
        maxLength={120}
        autoCapitalize="sentences"
      />
      <Campo
        rotulo="Quantos pontos custa?"
        placeholder="Ex.: 20"
        value={custo}
        onChangeText={(texto) => setCusto(texto.replace(/\D/g, ''))}
        erro={erros.custo}
        keyboardType="number-pad"
        maxLength={6}
      />
      <Botao titulo="Criar prêmio" icone="award" carregando={enviando} onPress={enviar} />
    </Tela>
  );
}
