import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import * as api from './api';
import type { Usuario } from './api';
import { useFeedback } from './feedback';

const CHAVE = 'sessao';

// O SecureStore não existe no navegador; a versão web serve apenas para desenvolvimento.
const armazenamento = {
  ler: () =>
    Platform.OS === 'web' ? Promise.resolve(localStorage.getItem(CHAVE)) : SecureStore.getItemAsync(CHAVE),
  gravar: (valor: string) =>
    Platform.OS === 'web'
      ? Promise.resolve(localStorage.setItem(CHAVE, valor))
      : SecureStore.setItemAsync(CHAVE, valor),
  apagar: () =>
    Platform.OS === 'web' ? Promise.resolve(localStorage.removeItem(CHAVE)) : SecureStore.deleteItemAsync(CHAVE),
};

type Sessao = {
  usuario: Usuario | null;
  restaurando: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
};

const Contexto = createContext<Sessao | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const { avisar } = useFeedback();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [restaurando, setRestaurando] = useState(true);

  const sair = useCallback(async () => {
    api.definirToken(null);
    setUsuario(null);
    await armazenamento.apagar().catch(() => {});
  }, []);

  useEffect(() => {
    api.definirAoExpirar(() => {
      void sair();
      avisar('Sua sessão terminou. Entre de novo para continuar.', 'erro');
    });

    async function restaurar() {
      try {
        const salvo = await armazenamento.ler();
        if (!salvo) return;

        const dados = JSON.parse(salvo) as { token: string; usuario: Usuario };
        if (api.tokenExpirado(dados.token)) {
          await armazenamento.apagar();
          return;
        }
        api.definirToken(dados.token);
        setUsuario(dados.usuario);

        // Atualiza o perfil sem travar a abertura; sem internet, segue com o que está salvo.
        api
          .obterUsuario(dados.usuario.id)
          .then((atual) => {
            setUsuario(atual);
            return armazenamento.gravar(JSON.stringify({ token: dados.token, usuario: atual }));
          })
          .catch(() => {});
      } catch {
        await armazenamento.apagar().catch(() => {});
      } finally {
        setRestaurando(false);
      }
    }
    void restaurar();

    return () => api.definirAoExpirar(() => {});
  }, [avisar, sair]);

  const entrar = useCallback(async (email: string, senha: string) => {
    const login = await api.entrar(email, senha);
    api.definirToken(login.token);
    await armazenamento.gravar(JSON.stringify({ token: login.token, usuario: login.usuario }));
    setUsuario(login.usuario);
  }, []);

  const valor = useMemo(() => ({ usuario, restaurando, entrar, sair }), [usuario, restaurando, entrar, sair]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useSessao precisa estar dentro de SessaoProvider');
  return contexto;
}
