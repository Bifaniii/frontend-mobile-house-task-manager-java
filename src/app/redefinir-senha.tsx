import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { redefinirSenha } from '@/api';
import { AvisoErro, Botao, Campo, Tela } from '@/componentes/ui';
import { useFeedback } from '@/feedback';
import { mensagemDe } from '@/hooks';
import { useSessao } from '@/sessao';

export default function RedefinirSenha() {
  const { enviado } = useLocalSearchParams<{ enviado?: string }>();
  const { usuario } = useSessao();
  const { avisar } = useFeedback();
  const [codigo, setCodigo] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<{ codigo?: string; senha?: string }>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const codigoLimpo = codigo.trim();
    const novosErros = {
      codigo: codigoLimpo ? undefined : 'Cole o código que chegou no e-mail.',
      senha: senha.length >= 6 ? undefined : 'A senha precisa de pelo menos 6 caracteres.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (novosErros.codigo || novosErros.senha) return;

    setEnviando(true);
    try {
      await redefinirSenha(codigoLimpo, senha);
      avisar(usuario ? 'Senha trocada.' : 'Senha trocada. Agora é só entrar.');
      router.replace(usuario ? '/conta' : '/entrar');
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela
      titulo="Crie uma senha nova"
      subtitulo={
        enviado
          ? 'Se esse e-mail tiver conta aqui, o código chega em instantes. Olhe também o spam. Ele vale por 30 minutos e só funciona uma vez.'
          : 'Cole o código que chegou no seu e-mail. Ele vale por 30 minutos e só funciona uma vez.'
      }>
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="Código do e-mail"
        value={codigo}
        onChangeText={setCodigo}
        erro={erros.codigo}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Campo
        rotulo="Senha nova"
        senha
        value={senha}
        onChangeText={setSenha}
        erro={erros.senha}
        ajuda="Pelo menos 6 caracteres."
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={enviar}
      />
      <Botao titulo="Salvar senha nova" carregando={enviando} onPress={enviar} />
      <Botao
        titulo="Não recebi o código"
        variante="fantasma"
        onPress={() => router.replace('/esqueci-senha')}
      />
    </Tela>
  );
}
