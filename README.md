# Tarefas de Casa

App em React Native (Expo) para o [House Task Manager](https://github.com/Bifaniii/mobile-house-task-manager-java). A família organiza tarefas com prazo e rotinas com rodízio justo, comprova a entrega com foto e troca pontos por prêmios.

## Como rodar

O app precisa de uma versão do backend com famílias e carteira. Suba o backend primeiro, seguindo o README dele. Depois:

```bash
npm install
npx expo start
```

Copie `.env.example` para `.env` e aponte para os três serviços. As variáveis `EXPO_PUBLIC_*` entram no bundle, então, ao mudar o `.env`, reinicie com `npx expo start -c`.

Se o Expo Go mostrar "Failed to download remote update", o celular não está alcançando o computador pela rede. Nesse caso, use o túnel, que não exige conta:

```bash
npx expo start --tunnel ngrok
```

Enquanto o túnel estiver ligado, o servidor de desenvolvimento fica acessível por um endereço público temporário. Encerre com Ctrl+C quando terminar.

## O que dá para fazer

| Tela | Funcionalidades |
| :--- | :-------------- |
| Entrar e cadastro | Login; mãe ou pai cria uma família ou entra com um convite |
| Recuperar senha | Pedir código por e-mail, criar senha nova |
| Início | Progresso pessoal, tarefas para revisar, tarefas em aberto, sino de notificações |
| Tarefas | Filtro por situação e por "só as minhas", criar tarefa com prazo, pontos e foto |
| Detalhe da tarefa | Começar, terminar, aprovar, pedir para refazer com motivo, fotos de antes e depois, excluir |
| Rotinas | Tarefas que se repetem, com rodízio justo, pausa e exclusão |
| Carteira | Saldo, extrato, prêmios, resgates; mãe ou pai cria prêmios e decide pedidos |
| Família | Convite, filtro por parentesco, criar conta de filho |
| Perfil | Tarefas da pessoa, passar tarefa, remover da família |
| Conta | Trocar senha, sair |

## Limitações

- **Notificações:** ficam dentro do app, no sino, e atualizam a cada 45 segundos com a tela Início aberta. Não aparecem na barra do celular com o app fechado. Isso exige push remoto, que o Expo Go não oferece no Android: precisa de um build de desenvolvimento e de uma conta Expo.
- **Fotos:** a câmera precisa de permissão do aparelho. A imagem é reduzida para 1280 px de largura antes do envio.
- **Prazos:** o seletor oferece atalhos (hoje, amanhã, 3 dias, 1 semana), sem calendário.
- **Convite:** é um código de texto para compartilhar, sem QR Code.
- **Edição:** o backend não tem rota para editar tarefa ou perfil.
- **Web:** o backend não tem CORS, então a versão web só funciona com um proxy. No celular isso não se aplica.
- **Android em produção:** builds de produção bloqueiam `http://`. Use HTTPS no backend.

## Estrutura

- `src/app`: telas e navegação (Expo Router)
- `src/api.ts`: chamadas aos três serviços, tratamento de erro e expiração de sessão
- `src/dominio.ts`: textos de status e regras de quais ações cada pessoa vê
- `src/sessao.tsx`: login e token no armazenamento seguro do aparelho
- `src/feedback.tsx`: diálogos e avisos
- `src/hooks.ts`: busca de dados, ações de tarefa e contador de notificações
- `src/componentes`: componentes visuais
