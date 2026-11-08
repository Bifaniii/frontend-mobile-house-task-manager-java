export const cores = {
  fundo: '#F7F3EC',
  superficie: '#FFFDF9',
  borda: '#E4DCCF',
  trilho: '#ECE5D8',
  tinta: '#26312C',
  tintaSuave: '#5F6B65',
  primaria: '#2F5D50',
  primariaEscura: '#234A3F',
  primariaClara: '#E1ECE7',
  sobrePrimaria: '#FFFFFF',
  perigo: '#A63D2F',
  perigoFundo: '#F8E7E3',
  pendente: '#5C6470',
  pendenteFundo: '#EBECEE',
  andamento: '#25618F',
  andamentoFundo: '#E0ECF5',
  aguardando: '#8A5A00',
  aguardandoFundo: '#F8ECD2',
  concluida: '#2C6E49',
  concluidaFundo: '#DFF0E5',
  veu: 'rgba(38, 49, 44, 0.45)',
};

export const coresAvatar = ['#2F5D50', '#8A5A00', '#25618F', '#A63D2F', '#6B4E8A', '#4F6B2F'];

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const raio = { sm: 10, md: 14, lg: 20, total: 999 };

export const texto = {
  titulo: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const, color: cores.tinta },
  subtitulo: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const, color: cores.tinta },
  corpo: { fontSize: 16, lineHeight: 23, color: cores.tinta },
  apoio: { fontSize: 14, lineHeight: 20, color: cores.tintaSuave },
};

export const LARGURA_MAXIMA = 640;
