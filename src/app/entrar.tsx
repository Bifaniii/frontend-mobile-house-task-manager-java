import { router } from 'expo-router';
import { useState } from 'react';

import { AvisoErro, Botao, Campo, Tela } from '@/componentes/ui';
import { emailValido } from '@/dominio';
import { mensagemDe } from '@/hooks';
import { useSessao } from '@/sessao';

export default function Entrar() {
  const { entrar } = useSessao();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<{ email?: string; senha?: string }>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const emailLimpo = email.trim();
    const novosErros = {
      email: emailValido(emailLimpo) ? undefined : 'Digite um e-mail válido.',
      senha: senha ? undefined : 'Digite sua senha.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (novosErros.email || novosErros.senha) return;

    setEnviando(true);
    try {
      await entrar(emailLimpo, senha);
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela
      semCabecalho
      titulo="Que bom ter você de volta"
      subtitulo="Entre para ver o que tem para fazer em casa hoje.">
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        erro={erros.email}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <Campo
        rotulo="Senha"
        senha
        value={senha}
        onChangeText={setSenha}
        erro={erros.senha}
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={enviar}
      />
      <Botao titulo="Entrar" carregando={enviando} onPress={enviar} />
      <Botao
        titulo="Esqueci minha senha"
        variante="fantasma"
        onPress={() => router.push({ pathname: '/esqueci-senha', params: { email: email.trim() } })}
      />
      <Botao titulo="Criar conta de mãe ou pai" variante="secundario" onPress={() => router.push('/cadastro')} />
    </Tela>
  );
}
