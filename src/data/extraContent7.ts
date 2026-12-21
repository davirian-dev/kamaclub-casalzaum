import { Challenge } from '../types';

// Pool amigos engordado (21/12/2026, playtest no aparelho): Verdade ou
// Desafio amigos tinha só 11 verdades + 11 desafios até o N2 e repetia
// na 12ª carta da noite. Entram 12 + 12 cartas originais leves (N1/N2,
// teto do modo amigos), consensuais e sem cunho sexual — roda de amigos
// continua leve. Total de desafios: 357 -> 381.
type C = [string, Challenge['type'], 1 | 2, string, number, number?];
const ch = ([id, type, level, text, points, timeSeconds]: C): Challenge => ({
  id,
  type,
  mode: 'amigos',
  level,
  text,
  points,
  timeSeconds,
  refusalOption: 'Beber 1 gole ou pagar prenda',
});

export const EXTRA7_AMIGOS: Challenge[] = [
  // ---- Verdades amigos (N1) ----
  ch(['amg7-v-1', 'verdade', 1, 'Qual foi o lugar mais improvável onde você já dormiu de tão cansado(a)?', 20]),
  ch(['amg7-v-2', 'verdade', 1, 'Se a roda montasse uma banda hoje, qual instrumento sobraria pra você e por quê?', 20]),
  ch(['amg7-v-3', 'verdade', 1, 'Qual comida você finge que adora só pra não magoar quem fez?', 20]),
  ch(['amg7-v-4', 'verdade', 1, 'Qual foi a compra mais inútil que você já fez e ainda guarda?', 20]),
  ch(['amg7-v-5', 'verdade', 1, 'Que habilidade boba você tem e ninguém da roda sabia até agora?', 20]),
  ch(['amg7-v-6', 'verdade', 1, 'Qual música vergonhosa você sabe cantar inteira, do começo ao fim?', 20]),
  // ---- Verdades amigos (N2) ----
  ch(['amg7-v-7', 'verdade', 2, 'Qual foi a maior vergonha que você já passou na frente de muita gente?', 30]),
  ch(['amg7-v-8', 'verdade', 2, 'Você já stalkeou o perfil de alguém da roda? Até onde foi a investigação?', 30]),
  ch(['amg7-v-9', 'verdade', 2, 'Qual mentirinha você conta com frequência e nunca foi descoberto(a)?', 30]),
  ch(['amg7-v-10', 'verdade', 2, 'Se pudesse apagar uma foto sua da internet pra sempre, qual seria?', 30]),
  ch(['amg7-v-11', 'verdade', 2, 'Qual foi o fora mais criativo que você já deu ou levou?', 30]),
  ch(['amg7-v-12', 'verdade', 2, 'Que mania estranha você tem quando está sozinho(a) em casa?', 30]),
  // ---- Desafios amigos (N1) ----
  ch(['amg7-d-1', 'desafio', 1, 'Imite um animal escolhido pela roda até alguém adivinhar, sem falar nada.', 25, 30]),
  ch(['amg7-d-2', 'desafio', 1, 'Faça um elogio sincero e específico pra cada pessoa da roda, olhando nos olhos.', 25]),
  ch(['amg7-d-3', 'desafio', 1, 'Dance 20 segundos como se ninguém estivesse olhando — a roda escolhe o ritmo batendo palma.', 25, 20]),
  ch(['amg7-d-4', 'desafio', 1, 'Fale por 30 segundos sem usar as palavras "sim", "não" e "eu".', 25, 30]),
  ch(['amg7-d-5', 'desafio', 1, 'Equilibre um objeto leve na cabeça e atravesse a sala sem deixar cair.', 25]),
  ch(['amg7-d-6', 'desafio', 1, 'Cante o refrão da sua música favorita como se fosse ópera.', 25]),
  // ---- Desafios amigos (N2) ----
  ch(['amg7-d-7', 'desafio', 2, 'Deixe a roda escolher uma foto sua da galeria pra virar seu papel de parede até amanhã — só se você topar.', 35]),
  ch(['amg7-d-8', 'desafio', 2, 'Ligue pra um amigo fora da roda e cante parabéns pra ele, sem explicar o motivo.', 35]),
  ch(['amg7-d-9', 'desafio', 2, 'Faça uma pose de estátua escolhida pela roda e segure por 30 segundos sem rir.', 35, 30]),
  ch(['amg7-d-10', 'desafio', 2, 'Troque de lugar e de nome com a pessoa à sua esquerda até a próxima rodada.', 35]),
  ch(['amg7-d-11', 'desafio', 2, 'Conte uma história da sua vida em 30 segundos, mas a roda pode gritar "mentira!" uma vez e você tem que trocar o final.', 35, 30]),
  ch(['amg7-d-12', 'desafio', 2, 'Desenhe um retrato de alguém da roda em 1 minuto e mostre pra todo mundo.', 35, 60]),
];
