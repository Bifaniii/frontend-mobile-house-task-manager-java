import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { esqueciSenha } from '@/api';
import { AvisoErro, Botao, Campo, Tela } from '@/componentes/ui';
import { emailValido } from '@/dominio';
import { mensagemDe } from '@/hooks';

export default function EsqueciSenha() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [erro, setErro] = useState<string | undefined>();
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const emailLimpo = email.trim();
    if (!emailValido(emailLimpo)) {
      setErro('Digite um e-mail válido.');
      return;
    }
    setErro(undefined);
    setErroGeral(null);
    setEnviando(true);
    try {
      await esqueciSenha(emailLimpo);
      router.replace({ pathname: '/redefinir-senha', params: { enviado: '1' } });
    } catch (e) {
      setErroGeral(mensagemDe(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Tela
      titulo="Vamos trocar sua senha"
      subtitulo="Diga seu e-mail e mandamos um código para você criar uma senha nova.">
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        erro={erro}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        onSubmitEditing={enviar}
      />
      <Botao titulo="Enviar código" carregando={enviando} onPress={enviar} />
      <Botao
        titulo="Já tenho um código"
        variante="fantasma"
        onPress={() => router.replace('/redefinir-senha')}
      />
    </Tela>
  );
}
