import { useState } from 'react';

import { criarFilho } from '@/api';
import { AvisoErro, Botao, Campo, Estado, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, emailValido, primeiroNome } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, voltarOu } from '@/hooks';
import { useSessao } from '@/sessao';

type Erros = { nome?: string; email?: string; senha?: string };

export default function NovaPessoa() {
  const { usuario } = useSessao();
  const { avisar } = useFeedback();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!ehResponsavelDaCasa(usuario)) {
    return (
      <Tela>
        <Estado icone="lock" titulo="Só mãe ou pai" mensagem="Peça para sua mãe ou seu pai criar essa conta." />
      </Tela>
    );
  }

  const enviar = async () => {
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim();
    const novosErros: Erros = {
      nome: nomeLimpo ? undefined : 'Qual é o nome?',
      email: emailValido(emailLimpo) ? undefined : 'Digite um e-mail válido.',
      senha: senha.length >= 6 ? undefined : 'A senha precisa de pelo menos 6 caracteres.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (Object.values(novosErros).some(Boolean)) return;

    setEnviando(true);
    try {
      await criarFilho({ nome: nomeLimpo, email: emailLimpo, password: senha });
      avisar(`Conta de ${primeiroNome(nomeLimpo)} criada. Agora é só passar o e-mail e a senha.`);
      voltarOu('/familia');
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela subtitulo="Você escolhe o e-mail e a senha de quem vai entrar. A senha pode ser trocada depois pelo próprio app." titulo="Conta nova">
      <AvisoErro mensagem={erroGeral} />
      <Campo
        rotulo="Nome"
        value={nome}
        onChangeText={setNome}
        erro={erros.nome}
        autoCapitalize="words"
        autoComplete="off"
      />
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        erro={erros.email}
        autoCapitalize="none"
        autoComplete="off"
        keyboardType="email-address"
      />
      <Campo
        rotulo="Senha"
        senha
        value={senha}
        onChangeText={setSenha}
        erro={erros.senha}
        ajuda="Pelo menos 6 caracteres."
        autoComplete="off"
        textContentType="none"
        onSubmitEditing={enviar}
      />
      <Botao titulo="Criar conta" icone="user-plus" carregando={enviando} onPress={enviar} />
    </Tela>
  );
}
