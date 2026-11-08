import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ApiError,
  decidirResgate,
  listarPremios,
  listarResgates,
  listarUsuarios,
  minhaCarteira,
  pedirResgate,
  Premio,
  removerPremio,
  Resgate,
  saldosDaFamilia,
} from '@/api';
import { Avatar, Botao, Carregando, ErroAoCarregar, Estado, Secao, Tela } from '@/componentes/ui';
import { ehResponsavelDaCasa, primeiroNome, rotuloDataHora, rotuloPontos } from '@/dominio';
import { useFeedback } from '@/feedback';
import { mensagemDe, useDados } from '@/hooks';
import { useSessao } from '@/sessao';
import { cores, espaco, raio, texto } from '@/tema';

const STATUS_RESGATE: Record<Resgate['status'], { rotulo: string; cor: string; fundo: string }> = {
  PENDENTE: { rotulo: 'Esperando', cor: cores.aguardando, fundo: cores.aguardandoFundo },
  APROVADO: { rotulo: 'Aprovado', cor: cores.concluida, fundo: cores.concluidaFundo },
  RECUSADO: { rotulo: 'Recusado', cor: cores.perigo, fundo: cores.perigoFundo },
};

function SeloResgate({ status }: { status: Resgate['status'] }) {
  const info = STATUS_RESGATE[status];
  return (
    <View style={[estilos.selo, { backgroundColor: info.fundo }]}>
      <Text style={[estilos.seloTexto, { color: info.cor }]}>{info.rotulo}</Text>
    </View>
  );
}

export default function Carteira() {
  const { usuario } = useSessao();
  const { confirmar, avisar } = useFeedback();
  const [ocupado, setOcupado] = useState<string | null>(null);
  const gerencia = ehResponsavelDaCasa(usuario);

  const carregar = useCallback(async () => {
    const [carteira, saldos, premios, resgates, pessoas] = await Promise.all([
      minhaCarteira(),
      saldosDaFamilia(),
      listarPremios(),
      listarResgates(),
      listarUsuarios(),
    ]);
    return { carteira, saldos, premios, resgates, pessoas };
  }, []);
  const { dados, erro, carregando, atualizando, atualizar, recarregar } = useDados(carregar);

  const executar = async (id: string, acao: () => Promise<unknown>, sucesso: string) => {
    setOcupado(id);
    try {
      await acao();
      avisar(sucesso);
    } catch (e) {
      avisar(mensagemDe(e), 'erro');
      if (!(e instanceof ApiError) || e.status !== 409) return;
    } finally {
      setOcupado(null);
    }
    await recarregar();
  };

  const nomeDe = (id: string) => {
    const pessoa = dados?.pessoas.find((item) => item.id === id);
    return pessoa ? primeiroNome(pessoa.nome) : 'Pessoa removida';
  };

  const resgatar = async (premio: Premio) => {
    const aceitou = await confirmar({
      titulo: `Resgatar ${premio.nome}?`,
      mensagem: `Saem ${rotuloPontos(premio.custo)} da sua carteira agora. Se o pedido for recusado, eles voltam.`,
      botao: 'Resgatar',
    });
    if (aceitou) await executar(premio.id, () => pedirResgate(premio.id), 'Pedido enviado. Agora é esperar a aprovação.');
  };

  const removerDaLista = async (premio: Premio) => {
    const aceitou = await confirmar({
      titulo: `Remover ${premio.nome}?`,
      mensagem: 'Ele sai da lista de prêmios. Os pedidos já feitos continuam valendo.',
      botao: 'Remover',
      perigo: true,
    });
    if (aceitou) await executar(premio.id, () => removerPremio(premio.id), 'Prêmio removido.');
  };

  const recusar = async (resgate: Resgate) => {
    const aceitou = await confirmar({
      titulo: 'Recusar este pedido?',
      mensagem: `${nomeDe(resgate.usuarioId)} recebe de volta ${rotuloPontos(resgate.custo)}.`,
      botao: 'Recusar',
      perigo: true,
    });
    if (aceitou) await executar(resgate.id, () => decidirResgate(resgate.id, 'recusar'), 'Pedido recusado. Os pontos voltaram.');
  };

  const conteudo = () => {
    if (carregando && !dados) return <Carregando />;
    if (!dados) return <ErroAoCarregar mensagem={erro ?? ''} aoTentar={recarregar} />;

    const { carteira, saldos, premios, resgates } = dados;
    const pendentes = resgates.filter((resgate) => resgate.status === 'PENDENTE');
    const filhos = dados.pessoas.filter((pessoa) => pessoa.parentesco === 'FILHO');
    const saldoDe = (id: string) => saldos.find((saldo) => saldo.usuarioId === id)?.saldo ?? 0;

    return (
      <>
        <View style={estilos.saldo}>
          <Text style={estilos.saldoRotulo}>Seu saldo</Text>
          <Text style={estilos.saldoValor}>{carteira.saldo}</Text>
          <Text style={estilos.saldoRotulo}>{carteira.saldo === 1 ? 'ponto' : 'pontos'}</Text>
        </View>

        {gerencia && pendentes.length > 0 && (
          <Secao titulo="Pedidos para decidir">
            <View style={estilos.lista}>
              {pendentes.map((resgate) => (
                <View key={resgate.id} style={estilos.cartao}>
                  <Text style={estilos.nome}>{resgate.premioNome}</Text>
                  <Text style={texto.apoio}>
                    {nomeDe(resgate.usuarioId)} · {rotuloPontos(resgate.custo)}
                  </Text>
                  <View style={estilos.acoes}>
                    <View style={estilos.acao}>
                      <Botao
                        compacto
                        titulo="Aprovar"
                        icone="check"
                        desativado={ocupado !== null}
                        onPress={() => executar(resgate.id, () => decidirResgate(resgate.id, 'aprovar'), 'Pedido aprovado.')}
                      />
                    </View>
                    <View style={estilos.acao}>
                      <Botao
                        compacto
                        titulo="Recusar"
                        icone="x"
                        variante="secundario"
                        desativado={ocupado !== null}
                        onPress={() => recusar(resgate)}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Secao>
        )}

        {gerencia && filhos.length > 0 && (
          <Secao titulo="Pontos dos filhos">
            <View style={estilos.painel}>
              {[...filhos]
                .sort((a, b) => saldoDe(b.id) - saldoDe(a.id))
                .map((filho, indice) => (
                  <View key={filho.id} style={[estilos.linha, indice > 0 && estilos.divisor]}>
                    <Avatar id={filho.id} nome={filho.nome} tamanho={36} />
                    <Text style={[estilos.nome, estilos.expandir]} numberOfLines={1}>
                      {filho.nome}
                    </Text>
                    <Text style={estilos.pontos}>{rotuloPontos(saldoDe(filho.id))}</Text>
                  </View>
                ))}
            </View>
          </Secao>
        )}

        <Secao titulo="Prêmios">
          {gerencia && (
            <Botao titulo="Novo prêmio" icone="plus" variante="secundario" onPress={() => router.push('/premio/novo')} />
          )}
          {premios.length === 0 ? (
            <Estado
              icone="award"
              titulo="Nenhum prêmio ainda"
              mensagem={gerencia ? 'Crie o primeiro para dar um motivo a mais.' : 'Sua mãe ou seu pai pode criar os prêmios.'}
            />
          ) : (
            <View style={estilos.lista}>
              {premios.map((premio) => {
                const faltam = premio.custo - carteira.saldo;
                return (
                  <View key={premio.id} style={estilos.cartaoLinha}>
                    <View style={estilos.expandir}>
                      <Text style={estilos.nome}>{premio.nome}</Text>
                      <Text style={texto.apoio}>{rotuloPontos(premio.custo)}</Text>
                    </View>
                    {gerencia ? (
                      <Botao
                        compacto
                        titulo="Remover"
                        variante="fantasma"
                        desativado={ocupado !== null}
                        onPress={() => removerDaLista(premio)}
                      />
                    ) : faltam > 0 ? (
                      <Text style={texto.apoio}>Faltam {faltam}</Text>
                    ) : (
                      <Botao
                        compacto
                        titulo="Resgatar"
                        carregando={ocupado === premio.id}
                        desativado={ocupado !== null}
                        onPress={() => resgatar(premio)}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </Secao>

        {resgates.length > 0 && (
          <Secao titulo={gerencia ? 'Histórico de pedidos' : 'Meus pedidos'}>
            <View style={estilos.painel}>
              {resgates
                .filter((resgate) => !gerencia || resgate.status !== 'PENDENTE')
                .map((resgate, indice) => (
                  <View key={resgate.id} style={[estilos.linha, indice > 0 && estilos.divisor]}>
                    <View style={estilos.expandir}>
                      <Text style={estilos.nome} numberOfLines={1}>
                        {resgate.premioNome}
                      </Text>
                      <Text style={texto.apoio}>
                        {gerencia ? `${nomeDe(resgate.usuarioId)} · ` : ''}
                        {rotuloDataHora(resgate.criadoEm)}
                      </Text>
                    </View>
                    <SeloResgate status={resgate.status} />
                  </View>
                ))}
            </View>
          </Secao>
        )}

        {carteira.lancamentos.length > 0 && (
          <Secao titulo="Extrato">
            <View style={estilos.painel}>
              {carteira.lancamentos.map((lancamento, indice) => (
                <View key={lancamento.id} style={[estilos.linha, indice > 0 && estilos.divisor]}>
                  <View style={estilos.expandir}>
                    <Text style={estilos.descricao} numberOfLines={2}>
                      {lancamento.descricao}
                    </Text>
                    <Text style={texto.apoio}>{rotuloDataHora(lancamento.criadoEm)}</Text>
                  </View>
                  <Text style={[estilos.valor, { color: lancamento.valor > 0 ? cores.concluida : cores.perigo }]}>
                    {lancamento.valor > 0 ? '+' : ''}
                    {lancamento.valor}
                  </Text>
                </View>
              ))}
            </View>
          </Secao>
        )}
      </>
    );
  };

  return (
    <Tela semCabecalho titulo="Carteira" atualizando={atualizando} aoAtualizar={atualizar}>
      {conteudo()}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  saldo: { alignItems: 'center', padding: espaco.xl, borderRadius: raio.lg, backgroundColor: cores.primaria },
  saldoRotulo: { fontSize: 14, fontWeight: '600', color: cores.primariaClara },
  saldoValor: { fontSize: 44, lineHeight: 52, fontWeight: '700', color: cores.sobrePrimaria },
  lista: { gap: espaco.sm },
  cartao: {
    gap: espaco.xs,
    padding: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  cartaoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    minHeight: 68,
    paddingVertical: espaco.sm,
    paddingHorizontal: espaco.md,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  painel: {
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    overflow: 'hidden',
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.md },
  divisor: { borderTopWidth: 1, borderTopColor: cores.borda },
  expandir: { flex: 1, minWidth: 0 },
  nome: { fontSize: 16, lineHeight: 22, fontWeight: '600', color: cores.tinta },
  descricao: { fontSize: 15, lineHeight: 21, color: cores.tinta },
  pontos: { fontSize: 14, fontWeight: '700', color: cores.primaria },
  valor: { fontSize: 16, fontWeight: '700' },
  acoes: { flexDirection: 'row', gap: espaco.sm, marginTop: espaco.sm },
  acao: { flex: 1 },
  selo: { paddingHorizontal: espaco.sm + 2, paddingVertical: espaco.xs, borderRadius: raio.total },
  seloTexto: { fontSize: 12, fontWeight: '700' },
});
