import { Challenge, GameMode } from '../types';

// Pool formações (18/12/2026): conteúdo específico pra dois homens, duas
// mulheres, pessoa trans/não-binária, bi, ménage/trisal, troca de casais,
// grupo, solo e casal à distância — era o pool fino da matriz (só 13
// cartas liberal/LGBTQIA+ em 249). Linguagem por nome/papel (Pessoa A/B),
// sem estereótipo e sem fetichizar ninguém; consentimento e saída sem
// punição sempre. isLiberalOrLgbt: some no Modo Tradicional, como o resto.

type C = [string, Challenge['type'], GameMode, 1 | 2 | 3, string, number, number?];
const ch = ([id, type, mode, level, text, points, timeSeconds]: C): Challenge => ({
  id,
  type,
  mode,
  level,
  text,
  points,
  timeSeconds,
  isLiberalOrLgbt: true,
  refusalOption: type === 'eu_nunca' ? 'Quem já fez, bebe 1 gole!' : 'Beber 1 gole ou pagar prenda',
});

export const EXTRA3_FORMACOES: Challenge[] = [
  // ---- Verdades: identidade, limites e combinados ----
  ch(['form-v-1', 'verdade', 'esquenta', 1, 'Pessoa B: como você gosta de ser chamada(o) na hora H — nome, apelido, pronome? Vale mudar de ideia depois.', 30]),
  ch(['form-v-2', 'verdade', 'esquenta', 2, 'O que faz você se sentir desejada(o) de verdade, além do corpo: palavra, olhar, toque, atitude?', 35]),
  ch(['form-v-3', 'verdade', 'kama', 2, 'Se a roda topasse uma noite a três um dia, qual seria sua condição inegociável pra dizer sim?', 50]),
  ch(['form-v-4', 'verdade', 'kama', 2, 'Troca de casais: o que te atrai, o que te trava e o que precisaria estar combinado antes?', 50]),
  ch(['form-v-5', 'verdade', 'esquenta', 1, 'À distância ou sozinha(o): o que mais te ajuda a entrar no clima quando o par não está perto?', 30]),
  ch(['form-v-6', 'verdade', 'kama', 3, 'Qual parte do seu corpo você demorou pra aceitar — e o que Pessoa B pode fazer pra você se sentir bem nela?', 60]),
  // ---- Desafios: por papel, qualquer formação ----
  ch(['form-d-1', 'desafio', 'esquenta', 1, 'Quem faz: massageie os ombros de Pessoa B por 1 minuto, perguntando a cada 15 segundos se está bom assim.', 35, 60]),
  ch(['form-d-2', 'desafio', 'esquenta', 2, 'Troquem de papel por uma rodada: quem costuma conduzir, recebe; quem recebe, conduz o ritmo.', 45]),
  ch(['form-d-3', 'desafio', 'kama', 2, 'Em roda: cada pessoa diz um limite e um desejo, sem julgamento e sem promessa de cumprir hoje.', 50]),
  ch(['form-d-4', 'desafio', 'kama', 3, 'Escolham juntos uma posição do filtro da formação de vocês que nunca fizeram e combinem o passo a passo em voz alta.', 65]),
  ch(['form-d-5', 'desafio', 'esquenta', 1, 'À distância: mandem um áudio de 20 segundos descrevendo o que fariam se estivessem no mesmo quarto agora.', 35]),
  ch(['form-d-6', 'desafio', 'kama', 2, 'Quem recebe escolhe o ritmo com uma palavra (devagar, assim, mais) e quem faz obedece por 1 minuto.', 55, 60]),
  // ---- Eu Nunca ----
  ch(['form-en-1', 'eu_nunca', 'esquenta', 2, 'Eu nunca fiquei a fim de alguém do mesmo gênero e demorei pra admitir pra mim.', 35]),
  ch(['form-en-2', 'eu_nunca', 'kama', 3, 'Eu nunca participei de uma noite a três (ou quase participei e travei na hora).', 55]),
  ch(['form-en-3', 'eu_nunca', 'kama', 3, 'Eu nunca fui a um clube ou festa liberal, nem que fosse só pra olhar.', 55]),
  ch(['form-en-4', 'eu_nunca', 'esquenta', 2, 'Eu nunca mandei um áudio sussurrado pra alguém que estava longe, torcendo pra pessoa ouvir sozinha.', 35]),
  ch(['form-en-5', 'eu_nunca', 'kama', 2, 'Eu nunca combinei uma palavra de segurança e precisei usar de verdade.', 45]),
  ch(['form-en-6', 'eu_nunca', 'esquenta', 1, 'Eu nunca me arrumei só pra mim, me olhei no espelho e me achei gostosa(o).', 25]),
  // ---- Garrafa: roda de qualquer tamanho ----
  ch(['form-g-1', 'garrafa', 'esquenta', 1, 'Gargalo escolhe: elogio sincero ou massagem nas mãos por 30 segundos em quem o fundo apontar.', 30, 30]),
  ch(['form-g-2', 'garrafa', 'kama', 2, 'Fundo e gargalo: combinem em voz alta um limite de cada um antes de qualquer toque. Depois, beijo de 10 segundos se os dois toparem.', 50, 10]),
  ch(['form-g-3', 'garrafa', 'kama', 2, 'Quem o gargalo apontar conduz; quem o fundo apontar recebe e dita o ritmo com uma palavra.', 50]),
  ch(['form-g-4', 'garrafa', 'esquenta', 2, 'A roda inteira faz um brinde aos combinados: cada um diz uma regra que mantém todo mundo confortável.', 35]),
  ch(['form-g-5', 'garrafa', 'kama', 3, 'Gargalo e fundo escolhem juntos uma terceira pessoa da roda pra receber um elogio demorado dos dois — só elogio, se essa pessoa topar.', 60]),
  ch(['form-g-6', 'garrafa', 'esquenta', 1, 'Fundo manda um áudio carinhoso pra pessoa do gargalo como se ela estivesse longe, do outro lado do país.', 30]),
];
