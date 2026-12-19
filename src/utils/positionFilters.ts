import { Position } from '../types';

// Classificação derivada dos dados que já temos nas 150 posições
// (categoria, complexidade, intensidade, local, foco e textos).
// Critério consistente e auditável — nenhum dado novo inventado por
// posição: a mesma regra vale pra todas, inclusive customizadas.

export type PostureFamily =
  | 'deitada'
  | 'por-tras'
  | 'ela-por-cima'
  | 'sentada'
  | 'em-pe'
  | 'lateral'
  | 'oral'
  | 'grupo';

export const POSTURE_LABELS: Record<PostureFamily, string> = {
  deitada: 'Deitada',
  'por-tras': 'Por trás',
  'ela-por-cima': 'Ela por cima',
  sentada: 'Sentada',
  'em-pe': 'Em pé',
  lateral: 'De lado',
  oral: 'Oral',
  grupo: 'Grupo',
};

export type PositionGoal =
  | 'intimidade'
  | 'profundidade'
  | 'oral'
  | 'controle'
  | 'conforto'
  | 'adrenalina'
  | 'novidade';

export const GOAL_LABELS: Record<PositionGoal, string> = {
  intimidade: 'Intimidade',
  profundidade: 'Profundidade',
  oral: 'Oral',
  controle: 'Controle',
  conforto: 'Conforto',
  adrenalina: 'Adrenalina',
  novidade: 'Novidade',
};

const norm = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const haystack = (p: Position) =>
  norm(`${p.title} ${p.subtitle} ${p.focus} ${p.description} ${p.instructions.join(' ')}`);

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

export function postureFamily(p: Position): PostureFamily {
  if (p.category === 'menage' || p.category === 'swing') return 'grupo';
  if (p.category === 'oral') return 'oral';
  if (p.location === 'Em Pé') return 'em-pe';
  const t = haystack(p);
  if (has(t, ['por tras', 'de quatro', 'cachorrinho', 'traseira', 'de costas para', 'ajoelhado atras', 'atras dela', 'atras dele']))
    return 'por-tras';
  if (has(t, ['conchinha', 'de lado', 'lateral', 'lado a lado'])) return 'lateral';
  if (has(t, ['sentad', 'no colo', 'cadeira', 'beira da cama', 'borda da cama', 'borda do sofa']))
    return 'sentada';
  if (p.category === 'controle') return 'ela-por-cima';
  return 'deitada';
}

export function positionGoal(p: Position): PositionGoal {
  const t = norm(`${p.title} ${p.focus} ${p.subtitle}`);
  if (p.category === 'oral' || has(t, ['oral', 'felacao', 'cunilingua', '69'])) return 'oral';
  if (has(t, ['novidade', 'inedito', 'diferente', 'exotic', 'torcao', 'perpendicular', 'diagonal', 'angulo lateral', 'angulo diagonal', 'transicao', 'invertid'])) return 'novidade';
  if (has(t, ['profundidade', 'ponto g', 'prostata', 'profundo', 'angulo'])) return 'profundidade';
  if (p.category === 'acrobaticas' || has(t, ['adrenalina', 'forca', 'resistencia', 'rapidinha']))
    return 'adrenalina';
  if (p.category === 'controle' || has(t, ['controle', 'dominacao', 'ritmo proprio', 'dita o ritmo']))
    return 'controle';
  if (has(t, ['conforto', 'relax', 'preguica', 'suave', 'descanso'])) return 'conforto';
  if (has(t, ['novidade', 'inedito', 'diferente', 'exotic', 'torcao', 'perpendicular', 'diagonal', 'angulo lateral', 'angulo diagonal', 'transicao', 'invertid'])) return 'novidade';
  return 'intimidade';
}

export interface DesireScores {
  intimidade: number; // 1–5
  complexidade: number; // 1–5
  forca: number; // 1–5
}

const clamp15 = (n: number) => Math.min(5, Math.max(1, Math.round(n)));

export function desireScores(p: Position): DesireScores {
  const intensityBase = { Leve: 2, Média: 3, Alta: 4, Intensa: 5 }[p.intensity] ?? 3;
  const complexityBase =
    { Iniciante: 1, Intermediário: 3, Avançado: 4, Acrobático: 5 }[p.complexity] ?? 3;
  const t = norm(`${p.focus} ${p.subtitle}`);
  const intimateBonus = has(t, ['intimidade', 'olhar', 'conexao', 'romant', 'contato', 'pele'])
    ? 1
    : 0;
  let forca = complexityBase;
  if (p.location === 'Em Pé' || p.location === 'Chuveiro') forca += 1;
  if (p.category === 'acrobaticas') forca += 1;
  if (p.complexity === 'Iniciante' && p.location === 'Cama') forca -= 0; // piso já é 1
  return {
    intimidade: clamp15(intensityBase + intimateBonus - (p.category === 'acrobaticas' ? 1 : 0)),
    complexidade: clamp15(complexityBase),
    forca: clamp15(forca),
  };
}

export type Formation =
  | 'casal'
  | 'dois-homens'
  | 'duas-mulheres'
  | 'trans-nb'
  | 'menage'
  | 'trisal'
  | 'troca'
  | 'grupo'
  | 'solo'
  | 'distancia';

export const FORMATION_LABELS: Record<Formation, string> = {
  casal: 'Casal',
  'dois-homens': 'Dois homens',
  'duas-mulheres': 'Duas mulheres',
  'trans-nb': 'Trans / não-binário',
  menage: 'Ménage (3)',
  trisal: 'Trisal / poliamor',
  troca: 'Troca de casais (4)',
  grupo: 'Grupo (5+)',
  solo: 'Solo',
  distancia: 'Casal à distância',
};

export const FORMATION_PEOPLE: Record<Formation, string> = {
  casal: '2 pessoas',
  'dois-homens': '2 pessoas',
  'duas-mulheres': '2 pessoas',
  'trans-nb': '2 pessoas',
  menage: '3 pessoas',
  trisal: '3 pessoas',
  troca: '4 pessoas',
  grupo: '5 ou mais',
  solo: '1 pessoa',
  distancia: '2 pessoas, longe',
};

const COUPLE_FORMATIONS: Formation[] = ['casal', 'dois-homens', 'duas-mulheres', 'trans-nb'];

/**
 * Formações em que a posição se aplica. Postura de casal vale pra qualquer
 * casal (a condução é por papel: quem faz / quem recebe, sem presumir
 * gênero); ménage/troca/grupo e as específicas LGBTQIA+ são etiquetadas
 * pela categoria e pelo foco já cadastrados.
 */
export function positionFormations(p: Position): Formation[] {
  if (p.focus.startsWith('Solo')) return ['solo'];
  if (p.category === 'menage') return ['menage', 'trisal'];
  if (p.category === 'swing') return ['troca', 'grupo'];
  if (p.category === 'lgbtqia') {
    const t = norm(`${p.title} ${p.focus} ${p.subtitle}`);
    const out: Formation[] = [];
    if (has(t, ['gay', 'bi ', 'ponto p', 'prostata'])) out.push('dois-homens');
    if (has(t, ['lesbica', 'safica', 'clitoris', 'friccao'])) out.push('duas-mulheres');
    if (has(t, ['trans', 'nao-binario', 'afirmacao'])) out.push('trans-nb');
    return out.length > 0 ? [...new Set<Formation>([...out, 'casal'])] : COUPLE_FORMATIONS;
  }
  return COUPLE_FORMATIONS;
}
