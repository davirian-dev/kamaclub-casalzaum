import { Challenge, GameMode, IdeaCard } from '../types';

// Etapa solo + distância, segunda leva (19/12/2026).
// Solo e distância estavam rasos: 18 cartas cada (extraContent4.ts).
// Aqui entram 24 novas por pool (8 verdade / 8 desafio / 8 eu_nunca),
// levando cada pool a 42 cartas, mais 6 ideias novas de cada lado.
// Solo como autocuidado e descoberta, sem culpa; distância sempre com
// consentimento e privacidade de imagem (combinar antes, nada de print
// ou compartilhar, poder dizer não e parar quando quiser). Formulação
// neutra de gênero sempre que possível.
//
// Prefere/Mais Provável solo/distância NÃO entram aqui de propósito:
// os tipos aceitam formationTag, mas PrefereView e MaisProvavelView
// filtram só por modo (e o GameView passa as cartas sem filtrar por
// formação) — carta solo/distância vazaria pra roda geral. Só adicionar
// quando as views filtrarem por formationTag.

type C = [string, Challenge['type'], GameMode, 1 | 2 | 3, string, number, number?];
const mk = (tag: Challenge['formationTag']) => ([id, type, mode, level, text, points, timeSeconds]: C): Challenge => ({
  id, type, mode, level, text, points, timeSeconds,
  formationTag: tag,
  isLiberalOrLgbt: tag === 'formacao',
  refusalOption: type === 'eu_nunca' ? 'Quem já fez, bebe 1 gole!' : 'Pular sem punição ou pagar prenda leve',
});
const solo = mk('solo');
const dist = mk('distancia');

export const EXTRA5_SOLO: Challenge[] = [
  solo(['solo2-v-1', 'verdade', 'esquenta', 1, 'Qual parte do seu autocuidado você mais negligencia — e o que muda nos dias em que você se cuida de verdade?', 30]),
  solo(['solo2-v-2', 'verdade', 'esquenta', 1, 'Que música, cheiro ou textura sempre melhora seu humor, mesmo num dia ruim?', 30]),
  solo(['solo2-v-3', 'verdade', 'esquenta', 2, 'O que você aprendeu sobre os seus limites só depois de dizer "não" alguma vez?', 40]),
  solo(['solo2-v-4', 'verdade', 'esquenta', 2, 'Se pudesse apagar uma vergonha antiga sobre o seu corpo ou o seu desejo, qual seria — e o que ficaria no lugar?', 40]),
  solo(['solo2-v-5', 'verdade', 'kama', 2, 'Qual tipo de toque você mais gosta de receber — e você já conseguiu pedir isso com todas as letras?', 45]),
  solo(['solo2-v-6', 'verdade', 'kama', 2, 'Na imaginação, o que mais te acende: o desejo de alguém por você, desejar alguém, ser o centro da atenção ou conduzir a cena? Por quê?', 50]),
  solo(['solo2-v-7', 'verdade', 'kama', 3, 'Qual desejo seu você ainda trata como segredo até de você — e o que te impede de olhar pra ele sem culpa?', 60]),
  solo(['solo2-v-8', 'verdade', 'kama', 3, 'Quando foi a última vez que você se permitiu prazer sem pressa de terminar — e o que fez diferença naquela vez?', 60]),
  solo(['solo2-d-1', 'desafio', 'esquenta', 1, 'Três minutos de respiração lenta, mão no peito, só sentindo o corpo acalmar. Celular longe, sem interrupção.', 30, 180]),
  solo(['solo2-d-2', 'desafio', 'esquenta', 1, 'Troque a roupa de casa pela peça que mais te faz sentir bem e fique com essa peça a noite toda, só por você.', 30]),
  solo(['solo2-d-3', 'desafio', 'esquenta', 2, 'Massageie ombros, pescoço e pés por 2 minutos, com creme ou óleo se tiver, sem pressa de acabar.', 40, 120]),
  solo(['solo2-d-4', 'desafio', 'esquenta', 2, 'Monte uma playlist só sua, com 5 músicas que mexem com você, e ouça a primeira inteira de olhos fechados.', 40]),
  solo(['solo2-d-5', 'desafio', 'kama', 2, 'Vista ou use algo que te faça sentir no comando de si — roupa, perfume, acessório — e fique 2 minutos curtindo essa sua versão.', 50, 120]),
  solo(['solo2-d-6', 'desafio', 'kama', 2, 'Explore um ritmo bem mais lento que o seu habitual por 3 minutos, prestando atenção em cada sensação, sem meta de chegar a lugar nenhum.', 55, 180]),
  solo(['solo2-d-7', 'desafio', 'kama', 3, 'Noite de descoberta: teste algo novo e seguro que você sempre teve curiosidade — uma textura, uma temperatura, um acessório seu — no seu tempo, podendo parar quando quiser.', 65]),
  solo(['solo2-d-8', 'desafio', 'esquenta', 2, 'Escreva um bilhete de elogio pra você e deixe onde vai ver amanhã de manhã. Sem ironia: de verdade.', 40]),
  solo(['solo2-en-1', 'eu_nunca', 'esquenta', 1, 'Eu nunca tomei um banho demorado só pelo prazer de ficar na água, sem pensar em nada.', 25]),
  solo(['solo2-en-2', 'eu_nunca', 'esquenta', 1, 'Eu nunca comprei algo só pra me sentir bem comigo, sem ocasião nenhuma.', 25]),
  solo(['solo2-en-3', 'eu_nunca', 'esquenta', 2, 'Eu nunca desliguei o celular por uma noite inteira só pra ficar comigo.', 35]),
  solo(['solo2-en-4', 'eu_nunca', 'esquenta', 2, 'Eu nunca tirei uma noite de folga só pra descansar, sem justificar pra ninguém.', 35]),
  solo(['solo2-en-5', 'eu_nunca', 'kama', 2, 'Eu nunca testei uma textura, uma temperatura ou um acessório novo só pra descobrir do que eu gosto.', 45]),
  solo(['solo2-en-6', 'eu_nunca', 'kama', 2, 'Eu nunca mudei o ritmo de propósito, bem devagar, só pra sentir cada sensação com calma.', 45]),
  solo(['solo2-en-7', 'eu_nunca', 'kama', 3, 'Eu nunca me permiti fantasiar livremente, sem censurar a imaginação no meio do caminho.', 55]),
  solo(['solo2-en-8', 'eu_nunca', 'esquenta', 2, 'Eu nunca preparei uma comida ou bebida especial só pra mim, com mesa posta e tudo.', 35]),
];

export const EXTRA5_DISTANCIA: Challenge[] = [
  dist(['dist2-v-1', 'verdade', 'esquenta', 1, 'Pessoa B: qual detalhe bobo do meu dia a dia você mais queria acompanhar de perto?', 30]),
  dist(['dist2-v-2', 'verdade', 'esquenta', 1, 'Que lugar da sua cidade você quer me mostrar primeiro quando eu for aí — e por quê?', 30]),
  dist(['dist2-v-3', 'verdade', 'esquenta', 2, 'O que você precisa ouvir de mim nos dias em que a distância pesa mais?', 40]),
  dist(['dist2-v-4', 'verdade', 'esquenta', 2, 'Qual combinado nosso você acha mais importante pra gente se sentir perto, mesmo longe?', 40]),
  dist(['dist2-v-5', 'verdade', 'kama', 2, 'Qual parte do meu corpo você mais imagina quando bate a saudade — e o que faria com ela?', 50]),
  dist(['dist2-v-6', 'verdade', 'kama', 2, 'O que te deixa mais no clima à distância: minha voz, minhas palavras escritas ou me ver na chamada? Por quê?', 45]),
  dist(['dist2-v-7', 'verdade', 'kama', 3, 'Conta uma fantasia comigo que você só teria coragem de revelar por mensagem, de longe.', 60]),
  dist(['dist2-v-8', 'verdade', 'esquenta', 2, 'Se a gente pudesse passar 24 horas juntos amanhã, como você dividiria esse dia comigo?', 40]),
  dist(['dist2-d-1', 'desafio', 'esquenta', 1, 'Mande pra Pessoa B uma foto do seu lugar favorito da casa agora, com a legenda: "queria você aqui".', 30]),
  dist(['dist2-d-2', 'desafio', 'esquenta', 1, 'Ligue pra Pessoa B só pra dizer boa noite com a sua voz, nem que seja por 1 minuto, sem olhar pra outra tela.', 30, 60]),
  dist(['dist2-d-3', 'desafio', 'esquenta', 2, 'Combinem um filme ou episódio pra assistirem ao mesmo tempo, cada um na sua casa, comentando por mensagem.', 40]),
  dist(['dist2-d-4', 'desafio', 'esquenta', 2, 'Mande um áudio contando o seu dia como se Pessoa B estivesse do seu lado no sofá — detalhes bobos incluídos.', 40]),
  dist(['dist2-d-5', 'desafio', 'kama', 2, 'Troquem mensagens descrevendo, por turnos, o que cada um faria se estivessem juntos agora. Quem quiser parar, para — sem cobrança.', 55]),
  dist(['dist2-d-6', 'desafio', 'kama', 2, 'Chamada de voz de 3 minutos só de elogios e desejo, sem vídeo: só a voz um do outro. Combinem antes o que pode ser falado.', 50, 180]),
  dist(['dist2-d-7', 'desafio', 'kama', 3, 'Escreva pra Pessoa B, em detalhes, como seria a primeira noite de vocês juntos — e envie só se ela disser que quer ler agora.', 60]),
  dist(['dist2-d-8', 'desafio', 'esquenta', 2, 'Escolham juntos uma contagem regressiva pro próximo encontro e coloquem um lembrete igual nos dois celulares.', 40]),
  dist(['dist2-en-1', 'eu_nunca', 'esquenta', 1, 'Eu nunca mandei "queria você aqui" pra alguém que estava em outra cidade.', 25]),
  dist(['dist2-en-2', 'eu_nunca', 'esquenta', 1, 'Eu nunca assisti a um filme "junto" com alguém, cada um na sua casa, comentando por mensagem.', 25]),
  dist(['dist2-en-3', 'eu_nunca', 'esquenta', 2, 'Eu nunca liguei pra alguém só pra ouvir a voz antes de dormir.', 35]),
  dist(['dist2-en-4', 'eu_nunca', 'esquenta', 2, 'Eu nunca escrevi uma mensagem longa pra alguém longe e apaguei tudo antes de enviar.', 35]),
  dist(['dist2-en-5', 'eu_nunca', 'kama', 2, 'Eu nunca troquei mensagens picantes com alguém sabendo que a pessoa estava no clima do outro lado.', 45]),
  dist(['dist2-en-6', 'eu_nunca', 'kama', 2, 'Eu nunca pedi permissão antes de mandar uma foto mais ousada pra alguém — e achei esse cuidado excitante.', 45]),
  dist(['dist2-en-7', 'eu_nunca', 'kama', 3, 'Eu nunca combinei com alguém, antes de qualquer foto ou vídeo, que nada seria salvo nem compartilhado.', 55]),
  dist(['dist2-en-8', 'eu_nunca', 'esquenta', 2, 'Eu nunca dormi com o celular do lado esperando a última mensagem de alguém longe.', 35]),
];

export const EXTRA5_IDEIAS: IdeaCard[] = [
  { id: 'ideia-solo2-1', title: 'Respiração de pouso', category: 'Rápido', description: 'Três minutos de respiração lenta, mão no peito e celular longe. O corpo acalma e a cabeça volta pro lugar.', status: 'todas', formationTag: 'solo' },
  { id: 'ideia-solo2-2', title: 'Peça do poder', category: 'Acessível', description: 'Vista a roupa, o perfume ou o acessório que te faz sentir no comando de si — mesmo sem sair de casa, mesmo sem ninguém ver.', status: 'todas', formationTag: 'solo' },
  { id: 'ideia-solo2-3', title: 'Playlist só sua', category: 'Criativo', description: 'Cinco músicas que mexem com você, numa lista que é só sua. Trilha sonora muda o clima de qualquer noite.', status: 'todas', formationTag: 'solo' },
  { id: 'ideia-solo2-4', title: 'Bilhete pra amanhã', category: 'Clássico', description: 'Um elogio escrito pra você, deixado onde vai ser visto de manhã. Sem ironia: você também merece ouvir coisas boas.', status: 'todas', formationTag: 'solo' },
  { id: 'ideia-solo2-5', title: 'Fantasia sem censura', category: 'Escandalosos', description: 'Deixe a imaginação ir até o fim, sem interromper nem julgar no meio. Fantasia é território livre — e só seu.', status: 'todas', formationTag: 'solo' },
  { id: 'ideia-solo2-6', title: 'Mapa de preferências', category: 'Criativo', description: 'Anote o que você gosta, o que não gosta e o que tem curiosidade de testar. Quem se conhece, pede melhor — e recebe melhor.', status: 'todas', formationTag: 'solo' },
  { id: 'ideia-dist2-1', title: 'Boa noite de voz', category: 'Rápido', description: 'Um minuto de ligação só pra ouvir a voz um do outro antes de dormir. Presença não precisa de tela.', status: 'todas', formationTag: 'distancia' },
  { id: 'ideia-dist2-2', title: 'Cinema em duas casas', category: 'Criativo', description: 'Mesmo filme, mesma hora, cada um na sua casa, comentando por mensagem. Programa de casal sem sair do lugar.', status: 'todas', formationTag: 'distancia' },
  { id: 'ideia-dist2-3', title: 'Contagem regressiva a dois', category: 'Clássico', description: 'Um lembrete igual nos dois celulares marcando os dias pro próximo encontro. Esperar junto pesa menos.', status: 'todas', formationTag: 'distancia' },
  { id: 'ideia-dist2-4', title: 'Foto do lugar', category: 'Acessível', description: 'Foto do seu canto favorito da casa com um "queria você aqui". Saudade também se mostra no simples.', status: 'todas', formationTag: 'distancia' },
  { id: 'ideia-dist2-5', title: 'Turnos de desejo', category: 'Escandalosos', description: 'Mensagens por turnos descrevendo o que cada um faria se estivessem juntos. Quem quiser parar, para — sem cobrança, sem print.', status: 'todas', formationTag: 'distancia' },
  { id: 'ideia-dist2-6', title: 'Perguntar antes', category: 'Criativo', description: 'Antes de foto, vídeo ou áudio mais ousado: perguntar o que pode, o que não pode e onde fica guardado. Consentimento também é parte do jogo — e pode ser bem excitante.', status: 'todas', formationTag: 'distancia' },
];
