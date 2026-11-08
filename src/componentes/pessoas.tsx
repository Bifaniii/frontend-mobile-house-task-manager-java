import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Usuario } from '../api';
import { rotuloParentesco } from '../dominio';
import { cores, espaco, raio, texto } from '../tema';
import { Avatar } from './ui';

type Props = {
  pessoas: Usuario[];
  selecionadas: string[];
  aoAlternar: (id: string) => void;
  usuarioId?: string;
  multiplo?: boolean;
};

export function SeletorPessoas({ pessoas, selecionadas, aoAlternar, usuarioId, multiplo }: Props) {
  return (
    <View style={estilos.lista}>
      {pessoas.map((pessoa) => {
        const escolhida = selecionadas.includes(pessoa.id);
        return (
          <Pressable
            key={pessoa.id}
            accessibilityRole={multiplo ? 'checkbox' : 'radio'}
            aria-checked={escolhida}
            onPress={() => aoAlternar(pessoa.id)}
            style={[estilos.pessoa, escolhida && estilos.pessoaEscolhida]}>
            <Avatar id={pessoa.id} nome={pessoa.nome} tamanho={36} />
            <View style={estilos.info}>
              <Text style={estilos.nome} numberOfLines={1}>
                {pessoa.nome}
                {pessoa.id === usuarioId ? ' (você)' : ''}
              </Text>
              <Text style={texto.apoio}>{rotuloParentesco(pessoa.parentesco)}</Text>
            </View>
            <View style={[estilos.marca, multiplo && estilos.marcaQuadrada, escolhida && estilos.marcaEscolhida]}>
              {escolhida && <Feather name="check" size={14} color={cores.sobrePrimaria} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: espaco.sm },
  pessoa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  pessoaEscolhida: { borderColor: cores.primaria, backgroundColor: cores.primariaClara },
  info: { flex: 1 },
  nome: { fontSize: 16, fontWeight: '600', color: cores.tinta },
  marca: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    borderWidth: 2,
    borderColor: cores.borda,
  },
  marcaQuadrada: { borderRadius: 6 },
  marcaEscolhida: { backgroundColor: cores.primaria, borderColor: cores.primaria },
});
