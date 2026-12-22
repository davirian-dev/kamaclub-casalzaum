import { Challenge } from '../types';
// Lote 22/12/2026: cartas específicas por formação (60 = 10 por formação:
// casal, distância, grupo, ménage, troca, solo). Texto original nosso,
// consentimento/combinados nas sensíveis. formationTag filtra no GameView:
// formação escolhida recebe genéricas do modo + as suas; as de outra
// formação não vazam. Solo/distância seguem pool fechado da formação.
type C = [string, Challenge['type'], Challenge['mode'], Challenge['level'], string];
const mk = (tag: Challenge['formationTag']) => ([id, type, mode, level, text]: C): Challenge => ({
  id, type, mode, level, text, formationTag: tag,
  points: level === 1 ? 30 : level === 2 ? 45 : 60,
  ...(tag === 'menage' || tag === 'troca' || tag === 'grupo' ? { isLiberalOrLgbt: true } : {}),
});

export const EXTRA9_CASAL: Challenge[] = [
  mk('casal')(['f9-casal-1', 'verdade', 'esquenta', 1, 'Qual pequeno gesto do par mais muda o seu dia — e você já disse isso em voz alta?']),
  mk('casal')(['f9-casal-2', 'verdade', 'esquenta', 2, 'Quando foi a última vez que vocês riram no meio de um momento íntimo? O que aconteceu?']),
  mk('casal')(['f9-casal-3', 'desafio', 'esquenta', 1, 'Um minuto de abraço sem celular, sem conversa: só respirar no mesmo ritmo.']),
  mk('casal')(['f9-casal-4', 'desafio', 'esquenta', 2, 'Massagem de 3 minutos nos ombros do par, perguntando a cada minuto: mais forte, mais leve ou assim?']),
  mk('casal')(['f9-casal-5', 'eu_nunca', 'esquenta', 1, 'Eu nunca deixei um bilhete escondido pro par achar durante o dia.']),
  mk('casal')(['f9-casal-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca dancei com o par na cozinha sem música nenhuma.']),
  mk('casal')(['f9-casal-7', 'verdade', 'kama', 2, 'Qual fantasia a dois você tem vergonha de pedir — e o que te ajudaria a pedir?']),
  mk('casal')(['f9-casal-8', 'desafio', 'kama', 2, 'Dois minutos conduzindo o par só com a voz: onde tocar, em que ritmo, quando parar. Depois troquem.']),
  mk('casal')(['f9-casal-9', 'desafio', 'kama', 3, 'Noite de papéis trocados: quem costuma conduzir só recebe, quem recebe comanda tudo, com palavra de parar combinada.']),
  mk('casal')(['f9-casal-10', 'eu_nunca', 'kama', 3, 'Eu nunca passei uma noite inteira só no esquenta, sem pressa de chegar a lugar nenhum.']),
];
export const EXTRA9_DISTANCIA2: Challenge[] = [
  mk('distancia')(['f9-distancia-1', 'verdade', 'esquenta', 1, 'Qual é a primeira coisa que você quer fazer quando se encontrarem de novo?']),
  mk('distancia')(['f9-distancia-2', 'verdade', 'esquenta', 2, 'O que na voz do par, por áudio, mais te arrepia?']),
  mk('distancia')(['f9-distancia-3', 'desafio', 'esquenta', 1, 'Áudio de 30 segundos contando como foi seu dia, terminando com um elogio pro par.']),
  mk('distancia')(['f9-distancia-4', 'desafio', 'esquenta', 2, 'Chamada de vídeo de 5 minutos: jantar o mesmo lanche, cada um na sua casa, sem falar de trabalho.']),
  mk('distancia')(['f9-distancia-5', 'eu_nunca', 'esquenta', 1, 'Eu nunca dormi com a chamada aberta só pra ouvir o par respirar.']),
  mk('distancia')(['f9-distancia-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca mandei foto do meu canto da cama com um "queria você aqui".']),
  mk('distancia')(['f9-distancia-7', 'verdade', 'kama', 2, 'Se a distância acabasse hoje à noite, como seria a primeira hora juntos? Descreva em detalhes.']),
  mk('distancia')(['f9-distancia-8', 'desafio', 'kama', 2, 'Turnos por mensagem: cada um descreve um passo do reencontro, alternando, até onde os dois quiserem ir. Sem print, sem cobrança.']),
  mk('distancia')(['f9-distancia-9', 'desafio', 'kama', 3, 'Chamada de voz com combinados claros: um conduz, o outro dita o ritmo com "mais", "menos" ou "para".']),
  mk('distancia')(['f9-distancia-10', 'eu_nunca', 'kama', 3, 'Eu nunca contei os dias pro reencontro com um plano novo pra cada semana que passava.']),
];
export const EXTRA9_GRUPO: Challenge[] = [
  mk('grupo')(['f9-grupo-1', 'verdade', 'esquenta', 1, 'Na roda: qual é a sua regra número um pra se sentir seguro(a) numa noite em grupo?']),
  mk('grupo')(['f9-grupo-2', 'verdade', 'esquenta', 2, 'Quem da roda você chamaria pra montar a playlist da noite — e por quê?']),
  mk('grupo')(['f9-grupo-3', 'desafio', 'esquenta', 1, 'Roda de elogios: cada pessoa recebe um elogio sincero de quem está à esquerda.']),
  mk('grupo')(['f9-grupo-4', 'desafio', 'esquenta', 2, 'Dança em roda por uma música inteira; quem quiser só olhar, olha — sem pressão.']),
  mk('grupo')(['f9-grupo-5', 'eu_nunca', 'esquenta', 1, 'Eu nunca fui o centro das atenções numa roda de amigos.']),
  mk('grupo')(['f9-grupo-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca propus um jogo novo pra roda e todo mundo topou.']),
  mk('grupo')(['f9-grupo-7', 'verdade', 'kama', 2, 'Antes de qualquer cena em grupo: o que precisa estar combinado pra você relaxar de verdade?']),
  mk('grupo')(['f9-grupo-8', 'desafio', 'kama', 2, 'Check-in da roda: cada um diz um "sim", um "talvez" e um "não" da noite. Ninguém precisa justificar.']),
  mk('grupo')(['f9-grupo-9', 'desafio', 'kama', 3, 'Centro combinado: uma pessoa no meio recebendo atenção das outras, com rodízio, palavra de parar e liberdade de só assistir.']),
  mk('grupo')(['f9-grupo-10', 'eu_nunca', 'kama', 3, 'Eu nunca cuidei de alguém da roda depois da cena — água, cobertor e conversa boa.']),
];
export const EXTRA9_MENAGE: Challenge[] = [
  mk('menage')(['f9-menage-1', 'verdade', 'esquenta', 1, 'A três: quem costuma conduzir, quem recebe e quem observa — e quem quer trocar de papel hoje?']),
  mk('menage')(['f9-menage-2', 'verdade', 'esquenta', 2, 'Qual é o combinado que, se for respeitado, deixa os três relaxados?']),
  mk('menage')(['f9-menage-3', 'desafio', 'esquenta', 1, 'Triângulo de elogios: cada um elogia os outros dois, olhando nos olhos.']),
  mk('menage')(['f9-menage-4', 'desafio', 'esquenta', 2, 'Massagem a três por 3 minutos: duas pessoas cuidam de uma, depois roda até todos receberem.']),
  mk('menage')(['f9-menage-5', 'eu_nunca', 'esquenta', 1, 'Eu nunca fiquei de fora olhando e gostei mais do que participando.']),
  mk('menage')(['f9-menage-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca negociei limites a três antes de qualquer coisa acontecer.']),
  mk('menage')(['f9-menage-7', 'verdade', 'kama', 2, 'Na cena a três, o que faz você se sentir incluído(a) — e o que faz você se sentir sobrando?']),
  mk('menage')(['f9-menage-8', 'desafio', 'kama', 2, 'Um no centro, dois conduzindo em turnos de 1 minuto, com check-in a cada troca: continua, muda ou para?']),
  mk('menage')(['f9-menage-9', 'desafio', 'kama', 3, 'Rodízio completo do centro, com palavra de parar valendo pros três e pausa de água e conversa entre cada rodada.']),
  mk('menage')(['f9-menage-10', 'eu_nunca', 'kama', 3, 'Eu nunca terminei uma noite a três com todo mundo abraçado conversando, sem pressa de ir embora.']),
];
export const EXTRA9_TROCA: Challenge[] = [
  mk('troca')(['f9-troca-1', 'verdade', 'esquenta', 1, 'Entre casais: qual limite do seu par você protege mesmo quando você toparia ir além?']),
  mk('troca')(['f9-troca-2', 'verdade', 'esquenta', 2, 'O que vocês dois, como casal, querem viver juntos nessa experiência — e o que é só curiosidade de um?']),
  mk('troca')(['f9-troca-3', 'desafio', 'esquenta', 1, 'Apresentação dos casais: cada casal conta em 1 minuto como se conheceu, do jeito mais engraçado.']),
  mk('troca')(['f9-troca-4', 'desafio', 'esquenta', 2, 'Jogo de tabuleiro ou cartas a quatro por 15 minutos, com combinados claros antes: o que vale, o que não vale.']),
  mk('troca')(['f9-troca-5', 'eu_nunca', 'esquenta', 1, 'Eu nunca combinei um sinal secreto com meu par pra ir embora de um lugar sem constranger ninguém.']),
  mk('troca')(['f9-troca-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca conversei com outro casal sobre limites antes de qualquer brincadeira.']),
  mk('troca')(['f9-troca-7', 'verdade', 'kama', 2, 'Se um dos quatro quiser parar no meio, como o grupo reage? Combinem a resposta agora, em voz alta.']),
  mk('troca')(['f9-troca-8', 'desafio', 'kama', 2, 'Check-in dos quatro: cada um diz sim, talvez e não da noite; o menor limite da roda é o limite de todos.']),
  mk('troca')(['f9-troca-9', 'desafio', 'kama', 3, 'Cena combinada a quatro, só dentro do que os quatro disseram sim, com pausas de check-in e liberdade de voltar pro próprio par a qualquer momento.']),
  mk('troca')(['f9-troca-10', 'eu_nunca', 'kama', 3, 'Eu nunca voltei pra casa com meu par mais conectado(a) depois de uma noite com outro casal.']),
];
export const EXTRA9_SOLO3: Challenge[] = [
  mk('solo')(['f9-solo-1', 'verdade', 'esquenta', 1, 'Qual é o seu ritual favorito pra desligar do mundo e voltar pra você?']),
  mk('solo')(['f9-solo-2', 'verdade', 'esquenta', 2, 'O que o seu corpo tem te pedido ultimamente que você vem adiando?']),
  mk('solo')(['f9-solo-3', 'desafio', 'esquenta', 1, 'Cinco minutos sem tela: chá ou água, janela aberta e respiração lenta. Só isso.']),
  mk('solo')(['f9-solo-4', 'desafio', 'esquenta', 2, 'Banho com música e luz baixa, prestando atenção em cada sensação, sem pressa de sair.']),
  mk('solo')(['f9-solo-5', 'eu_nunca', 'esquenta', 1, 'Eu nunca montei uma noite inteira só pra mim, com comida boa e filme escolhido a dedo.']),
  mk('solo')(['f9-solo-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca me olhei no espelho e nomeei três coisas que gosto no meu corpo, sem ironia.']),
  mk('solo')(['f9-solo-7', 'verdade', 'kama', 2, 'Qual descoberta sobre o seu prazer você ainda não contou pra ninguém — e nem precisa contar?']),
  mk('solo')(['f9-solo-8', 'desafio', 'kama', 2, 'Explore um ritmo bem mais lento que o habitual por 3 minutos, só mapeando sensações, sem meta.']),
  mk('solo')(['f9-solo-9', 'desafio', 'kama', 3, 'Noite solo completa, do seu jeito: ambiente preparado, porta trancada, seu tempo, sem culpa e sem pressa.']),
  mk('solo')(['f9-solo-10', 'eu_nunca', 'kama', 3, 'Eu nunca me permiti prazer sem pressa de terminar, só pelo prazer de sentir.']),
];
