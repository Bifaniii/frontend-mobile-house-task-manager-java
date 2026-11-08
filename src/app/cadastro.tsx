import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Parentesco, registrar } from '@/api';
import { AvisoErro, Botao, Campo, Chip, Segmentado, Tela } from '@/componentes/ui';
import { emailValido, PARENTESCOS } from '@/dominio';
import { mensagemDe } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, texto } from '@/tema';

type Erros = { nome?: string; email?: string; senha?: string; parentesco?: string; familia?: string };
type Modo = 'criar' | 'convite';

const MODOS: { valor: Modo; rotulo: string }[] = [
  { valor: 'criar', rotulo: 'Criar família' },
  { valor: 'convite', rotulo: 'Tenho um convite' },
];

export default function Cadastro() {
  const { entrar } = useSessao();
  const [modo, setModo] = useState<Modo>('criar');
  const [nomeFamilia, setNomeFamilia] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [parentesco, setParentesco] = useState<Parentesco | null>(null);
  const [erros, setErros] = useState<Erros>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim();
    const novosErros: Erros = {
      nome: nomeLimpo ? undefined : 'Como podemos te chamar?',
      email: emailValido(emailLimpo) ? undefined : 'Digite um e-mail válido.',
      senha: senha.length >= 6 ? undefined : 'A senha precisa de pelo menos 6 caracteres.',
      parentesco: parentesco ? undefined : 'Escolha uma opção.',
      familia:
        modo === 'criar'
          ? nomeFamilia.trim()
            ? undefined
            : 'Dê um nome para a família.'
          : codigo.trim()
            ? undefined
            : 'Digite o código que recebeu.',
    };
    setErros(novosErros);
    setErroGeral(null);
    if (!parentesco || Object.values(novosErros).some(Boolean)) return;

    setEnviando(true);
    try {
      await registrar({
        nome: nomeLimpo,
        email: emailLimpo,
        password: senha,
        parentesco,
        ...(modo === 'criar' ? { nomeFamilia: nomeFamilia.trim() } : { codigoConvite: codigo.trim() }),
      });
      await entrar(emailLimpo, senha);
    } catch (e) {
      setErroGeral(mensagemDe(e));
      setEnviando(false);
    }
  };

  return (
    <Tela titulo="Crie sua conta" subtitulo="Este cadastro é para mãe e pai.">
      <AvisoErro mensagem={erroGeral} />
      <Segmentado opcoes={MODOS} valor={modo} aoMudar={setModo} />
      {modo === 'criar' ? (
        <Campo
          rotulo="Nome da família"
          placeholder="Ex.: Família Souza"
          value={nomeFamilia}
          onChangeText={setNomeFamilia}
          erro={erros.familia}
          maxLength={80}
          autoCapitalize="words"
        />
      ) : (
        <Campo
          rotulo="Código de convite"
          value={codigo}
          onChangeText={setCodigo}
          erro={erros.familia}
          ajuda="Quem criou a família encontra o código na tela Família."
          autoCapitalize="characters"
          autoCorrect={false}
        />
      )}
      <Campo
        rotulo="Nome"
        value={nome}
        onChangeText={setNome}
        erro={erros.nome}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />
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
        ajuda="Pelo menos 6 caracteres."
        autoComplete="new-password"
        textContentType="newPassword"
      />

      <View style={estilos.grupo}>
        <Text style={estilos.rotulo}>Quem é você na família?</Text>
        <View style={estilos.opcoes}>
          {PARENTESCOS.filter((item) => item.valor !== 'FILHO').map((item) => (
            <Chip
              key={item.valor}
              rotulo={item.rotulo}
              ativo={parentesco === item.valor}
              onPress={() => setParentesco(item.valor)}
            />
          ))}
        </View>
        {erros.parentesco ? (
          <Text style={estilos.erro}>{erros.parentesco}</Text>
        ) : (
          <Text style={texto.apoio}>
            Filhos e filhas não se cadastram por aqui: depois de entrar, você cria a conta deles na tela Família.
          </Text>
        )}
      </View>

      <Botao titulo="Criar conta" carregando={enviando} onPress={enviar} />
    </Tela>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: espaco.sm },
  rotulo: { fontSize: 15, fontWeight: '600', color: cores.tinta },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm },
  erro: { fontSize: 14, lineHeight: 20, color: cores.perigo },
});
