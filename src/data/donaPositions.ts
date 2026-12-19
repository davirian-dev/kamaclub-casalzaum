import { Position } from '../types';

// Comparativo com "11 Posições de Ménage" (Dona Coelha, 19/12/2026):
// 7 já tinham equivalente no guia; estes 4 arranjos faltavam.
// Só nomes/posturas como referência — texto e arte originais, por papel,
// com combinados de consentimento/proteção em todas.
const base = {
  category: 'menage' as const, location: 'Cama' as const, rating: 4, roleFocus: 'versatil' as const,
  activeTip: 'Ritmo combinado com o trio e checagem de conforto a cada mudança.',
  passiveTip: 'Quem está no centro dita ritmo, pressão e pausa — palavra de parar vale pra todos.',
  versatileTip: 'Rodem os papéis na mesma sessão pra ninguém ficar de fora.',
};
export const DONA_POSITIONS: Position[] = [
  { ...base, id: 'trono-oral-tres', title: 'Trono Oral a Três', subtitle: 'Centro deitado, oral dos dois lados',
    complexity: 'Intermediário', intensity: 'Média', focus: 'Oral • Ménage', isVip: false,
    illustrationUrl: '/assets/art/art-trono-oral-tres.svg',
    description: 'Quem está no centro deita de costas e recebe oral de uma pessoa ajoelhada entre as pernas, enquanto a terceira senta sobre o rosto do centro para receber oral também. Mãos livres pra carícias nos três sentidos.',
    instructions: ['Combinem limites, proteção e palavra de parar antes de começar.', 'Centro deita de costas com travesseiro sob a cabeça.', 'Uma pessoa ajoelha entre as pernas do centro; a terceira senta sobre o rosto dele, apoiando o peso nos joelhos.', 'Quem senta controla a altura; o centro sinaliza com as mãos se precisar de ar ou pausa.'],
    comfortTip: 'Quem senta nunca joga o peso todo: joelhos apoiados e pausas frequentes.' },
  { ...base, id: 'sanduiche-lotus', title: 'Sanduíche em Lótus', subtitle: 'Dois corpos encaixados, terceiro por trás', isVip: true,
    complexity: 'Avançado', intensity: 'Alta', focus: 'Ménage • Profundidade',
    illustrationUrl: '/assets/art/art-sanduiche-lotus.svg',
    description: 'Duas pessoas deitadas uma sobre a outra, quadris bem encaixados e pernas flexionadas em lótus deitada, enquanto a terceira se posiciona ajoelhada atrás, entrando no ritmo dos dois.',
    instructions: ['Combinem limites, proteção, lubrificação e palavra de parar.', 'Uma pessoa deita de costas com as pernas flexionadas; a segunda deita por cima, encaixando o quadril.', 'A terceira ajoelha atrás e se encaixa devagar, sem empurrar o sanduíche.', 'Movimento curto e sincronizado; qualquer desconforto, todos param juntos.'],
    comfortTip: 'Profundidade se negocia antes: quem está no meio é quem mais sente.' },
  { ...base, id: 'duas-vias', title: 'Duas Vias', subtitle: 'Cadeia na beira da cama, todos dando e recebendo', isVip: true,
    complexity: 'Avançado', intensity: 'Alta', focus: 'Ménage • Cadeia',
    illustrationUrl: '/assets/art/art-duas-vias.svg',
    description: 'Quem está no centro deita na beira da cama de costas; a segunda pessoa se encaixa por cima, de joelhos na cama; a terceira, ajoelhada no chão atrás, entra na cadeia estimulando quem está no meio.',
    instructions: ['Combinem limites, proteção (troca ao mudar de via) e palavra de parar.', 'Centro deita na beira da cama, quadril bem na borda.', 'Segunda pessoa sobe de joelhos na cama e se encaixa sobre o centro.', 'Terceira ajoelha no chão atrás da segunda e entra devagar; ritmo único pros três.'],
    comfortTip: 'Almofada sob os joelhos de quem fica no chão e altura da cama conferida antes.' },
  { ...base, id: 'beira-compartilhada', title: 'Beira Compartilhada', subtitle: 'Centro na beira, atenção nas duas pontas', isVip: true,
    complexity: 'Intermediário', intensity: 'Alta', focus: 'Ménage • Centro',
    illustrationUrl: '/assets/art/art-beira-compartilhada.svg',
    description: 'Quem está no centro deita na beira da cama com as pernas erguidas; uma pessoa fica em pé na frente, entre as pernas, e a terceira ajoelha sobre a cama na altura dos ombros do centro para receber oral.',
    instructions: ['Combinem limites, proteção e palavra de parar.', 'Centro deita na beira com as pernas erguidas e apoiadas.', 'Uma pessoa fica em pé na frente do centro; a terceira ajoelha na cama sobre os ombros dele.', 'Centro relaxa e dita o ritmo com as mãos; os outros dois acompanham sem exagerar.'],
    comfortTip: 'Travesseiro sob a nuca do centro evita forçar o pescoço no oral.' },
];
