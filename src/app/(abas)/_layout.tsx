import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';

import { cores } from '@/tema';

const ABAS = [
  { rota: 'index', titulo: 'Início', icone: 'home' },
  { rota: 'tarefas', titulo: 'Tarefas', icone: 'check-square' },
  { rota: 'carteira', titulo: 'Carteira', icone: 'award' },
  { rota: 'familia', titulo: 'Família', icone: 'users' },
  { rota: 'conta', titulo: 'Conta', icone: 'user' },
] as const;

export default function Abas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.primaria,
        tabBarInactiveTintColor: cores.tintaSuave,
        tabBarStyle: { backgroundColor: cores.superficie, borderTopColor: cores.borda },
      }}>
      {ABAS.map(({ rota, titulo, icone }) => (
        <Tabs.Screen
          key={rota}
          name={rota}
          options={{
            title: titulo,
            tabBarIcon: ({ color, size }) => <Feather name={icone} color={color as string} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
