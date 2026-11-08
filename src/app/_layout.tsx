import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Carregando } from '@/componentes/ui';
import { FeedbackProvider } from '@/feedback';
import { SessaoProvider, useSessao } from '@/sessao';
import { cores } from '@/tema';

function Navegacao() {
  const { usuario, restaurando } = useSessao();

  if (restaurando) return <Carregando />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: cores.fundo },
        headerTintColor: cores.tinta,
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: cores.fundo },
      }}>
      <Stack.Protected guard={!!usuario}>
        <Stack.Screen name="(abas)" options={{ headerShown: false }} />
        <Stack.Screen name="tarefa/[id]" options={{ title: 'Tarefa' }} />
        <Stack.Screen name="tarefa/nova" options={{ title: 'Nova tarefa', presentation: 'modal' }} />
        <Stack.Screen name="pessoa/[id]" options={{ title: 'Perfil' }} />
        <Stack.Screen name="pessoa/nova" options={{ title: 'Adicionar filho ou filha', presentation: 'modal' }} />
        <Stack.Screen name="rotinas/index" options={{ title: 'Rotinas' }} />
        <Stack.Screen name="rotinas/nova" options={{ title: 'Nova rotina', presentation: 'modal' }} />
        <Stack.Screen name="notificacoes" options={{ title: 'Notificações' }} />
        <Stack.Screen name="premio/novo" options={{ title: 'Novo prêmio', presentation: 'modal' }} />
      </Stack.Protected>

      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="entrar" options={{ headerShown: false }} />
        <Stack.Screen name="cadastro" options={{ title: '' }} />
      </Stack.Protected>

      <Stack.Screen name="esqueci-senha" options={{ title: '' }} />
      <Stack.Screen name="redefinir-senha" options={{ title: '' }} />
    </Stack>
  );
}

export default function Raiz() {
  return (
    <SafeAreaProvider>
      <FeedbackProvider>
        <SessaoProvider>
          <StatusBar style="dark" />
          <Navegacao />
        </SessaoProvider>
      </FeedbackProvider>
    </SafeAreaProvider>
  );
}
