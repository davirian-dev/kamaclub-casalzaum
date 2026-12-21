import { Challenge, GameMode, IdeaCard, MostLikelyCard, PrefereCard } from '../types';

// Conteúdo extra (18/12/2026): os pools por modo/tipo/nível eram pequenos
// (1–7 cartas) e repetiam dentro da mesma sessão. Estas cartas reforçam
// justamente os buracos, no mesmo tom do catálogo, com consentimento e
// saída sem punição sempre disponíveis (beber/prenda/pular).

type C = [string, Challenge['type'], GameMode, 1 | 2 | 3, string, number, number?];
const ch = ([id, type, mode, level, text, points, timeSeconds]: C): Challenge => ({
  id,
  type,
  mode,
  level,
  text,
  points,
  timeSeconds,
  refusalOption: type === 'eu_nunca' ? 'Quem já fez, bebe 1 gole!' : 'Beber 1 gole ou pagar prenda',
});

export const EXTRA_CHALLENGES: Challenge[] = [
  // ---- Amigos: verdade/desafio nível 2 (eram só 2 de cada) ----
  ch(['amigo-v-9', 'verdade', 'amigos', 2, 'Qual foi a cantada mais vergonhosa que você já deu (ou recebeu) na vida?', 30]),
  ch(['amigo-v-10', 'verdade', 'amigos', 2, 'Se a roda pudesse ver seu histórico de busca de ontem, o que te deixaria mais vermelho(a)?', 30]),
  ch(['amigo-v-11', 'verdade', 'amigos', 2, 'Qual apelido de infância você morre de vergonha que descubram?', 25]),
  ch(['amigo-v-12', 'verdade', 'amigos', 2, 'Você já fingiu gostar de um presente horrível? Qual foi e de quem?', 25]),
  ch(['amigo-d-9', 'desafio', 'amigos', 2, 'Faça uma propaganda dramática de novela vendendo o objeto mais sem graça da sala por 30 segundos.', 35, 30]),
  ch(['amigo-d-10', 'desafio', 'amigos', 2, 'Deixe Pessoa B escolher uma música e dance o refrão inteiro sem parar, mesmo sem saber a coreografia.', 35]),
  ch(['amigo-d-11', 'desafio', 'amigos', 2, 'Fale só rimando até a sua próxima vez. Quebrou a rima, bebe 1 gole!', 30]),
  ch(['amigo-d-12', 'desafio', 'amigos', 2, 'Imite Pessoa B andando, falando e rindo por 30 segundos. A roda decide se ficou parecido!', 35, 30]),
  // ---- Amigos: eu nunca / garrafa ----
  ch(['amigo-en-12', 'eu_nunca', 'amigos', 1, 'Eu nunca dormi no meio de um filme que eu mesmo(a) escolhi assistir.', 15]),
  ch(['amigo-en-13', 'eu_nunca', 'amigos', 1, 'Eu nunca comi a última fatia escondido e fingi que não fui eu.', 15]),
  ch(['amigo-en-14', 'eu_nunca', 'amigos', 2, 'Eu nunca mandei mensagem pra pessoa errada e tentei apagar antes de verem.', 20]),
  ch(['amigo-en-15', 'eu_nunca', 'amigos', 1, 'Eu nunca cantei no chuveiro como se estivesse num show lotado.', 15]),
  ch(['amigo-en-16', 'eu_nunca', 'amigos', 2, 'Eu nunca inventei um compromisso pra fugir de um rolê que eu não queria ir.', 20]),
  ch(['amigo-en-17', 'eu_nunca', 'amigos', 1, 'Eu nunca fiquei preso(a) rolando vídeos até às 3h da manhã sem perceber.', 15]),
  ch(['amigo-g-9', 'garrafa', 'amigos', 1, 'A pessoa do fundo deve fazer um elogio sincero e específico pra pessoa do gargalo, olhando nos olhos.', 25]),
  ch(['amigo-g-10', 'garrafa', 'amigos', 1, 'A pessoa do gargalo escolhe uma música e a pessoa do fundo faz a dancinha do refrão.', 30]),
  ch(['amigo-g-11', 'garrafa', 'amigos', 2, 'Fundo e gargalo: duelo de encarar sem rir por 30 segundos. Quem rir primeiro paga prenda!', 30, 30]),
  ch(['amigo-g-12', 'garrafa', 'amigos', 1, 'A pessoa do fundo conta a história mais engraçada que viveu com a pessoa do gargalo (ou inventa uma absurda).', 25]),
  ch(['amigo-g-13', 'garrafa', 'amigos', 2, 'A pessoa do gargalo vira repórter e entrevista a pessoa do fundo como se ela fosse uma celebridade por 40 segundos.', 30, 40]),
  ch(['amigo-g-14', 'garrafa', 'amigos', 1, 'Fundo e gargalo trocam de lugar andando em câmera lenta, sem poder rir.', 25]),

  // ---- Esquenta: nível 1 (aquecimento) e nível 3 (era 1 carta de cada!) ----
  ch(['esquenta-v-10', 'verdade', 'esquenta', 1, 'O que Pessoa B faz, sem perceber, que você acha a coisa mais charmosa do mundo?', 30]),
  ch(['esquenta-v-11', 'verdade', 'esquenta', 1, 'Se vocês tivessem uma noite inteira só de vocês, sem celular, como essa noite começaria?', 30]),
  ch(['esquenta-v-12', 'verdade', 'esquenta', 1, 'Qual elogio você mais gosta de ouvir na hora H e quase nunca ouve?', 35]),
  ch(['esquenta-v-13', 'verdade', 'esquenta', 3, 'Qual é o seu limite que você quer testar um dia, com calma e combinando tudo antes?', 60]),
  ch(['esquenta-v-14', 'verdade', 'esquenta', 3, 'Descreva, em detalhes, como seria a sua noite perfeita com Pessoa B do começo ao fim.', 60]),
  ch(['esquenta-v-15', 'verdade', 'esquenta', 3, 'O que você sente vergonha de pedir, mas adoraria que Pessoa B fizesse sem você pedir?', 65]),
  ch(['esquenta-v-16', 'verdade', 'esquenta', 3, 'Qual foi o momento mais quente que vocês já viveram juntos — e o que fez ele ser tão bom?', 60]),
  ch(['esquenta-d-11', 'desafio', 'esquenta', 1, 'Faça um elogio demorado em Pessoa B sussurrando bem perto do ouvido, por 20 segundos.', 35, 20]),
  ch(['esquenta-d-12', 'desafio', 'esquenta', 1, 'Segure a mão de Pessoa B e desenhe letras com o dedo na palma dela até ela adivinhar a palavra.', 35]),
  ch(['esquenta-d-13', 'desafio', 'esquenta', 1, 'Dance coladinho(a) com Pessoa B por 30 segundos, mesmo sem música.', 40, 30]),
  ch(['esquenta-d-14', 'desafio', 'esquenta', 3, 'Com os olhos vendados (se topar), deixe Pessoa B te provocar só com a respiração e beijos leves por 45 segundos.', 70, 45]),
  ch(['esquenta-d-15', 'desafio', 'esquenta', 3, 'Sussurre no ouvido de Pessoa B, em detalhes, o que você quer fazer com Pessoa B mais tarde.', 65]),
  ch(['esquenta-d-16', 'desafio', 'esquenta', 3, 'Beije Pessoa B bem devagar, parando a 1 cm da boca por 10 segundos antes de encostar.', 70, 30]),
  ch(['esquenta-d-17', 'desafio', 'esquenta', 3, 'Escolha uma posição do catálogo que vocês nunca fizeram e combinem de testar hoje — vale só simular agora.', 70]),
  ch(['esquenta-en-13', 'eu_nunca', 'esquenta', 2, 'Eu nunca fiquei pensando em alguém da roda no meio de um dia comum, do nada.', 35]),
  ch(['esquenta-en-14', 'eu_nunca', 'esquenta', 2, 'Eu nunca ensaiei na frente do espelho o que ia falar pra pessoa que eu queria.', 30]),
  ch(['esquenta-en-15', 'eu_nunca', 'esquenta', 2, 'Eu nunca guardei uma peça de roupa de alguém só pelo cheiro.', 35]),
  ch(['esquenta-en-16', 'eu_nunca', 'esquenta', 3, 'Eu nunca tive vontade de propor algo bem ousado e travei na hora de falar.', 45]),
  ch(['esquenta-en-17', 'eu_nunca', 'esquenta', 2, 'Eu nunca reli conversas antigas com um crush só pra sentir aquele frio na barriga de novo.', 30]),
  ch(['esquenta-en-18', 'eu_nunca', 'esquenta', 3, 'Eu nunca imaginei como seria uma noite com mais de uma pessoa da roda.', 50]),
  ch(['esquenta-g-10', 'garrafa', 'esquenta', 2, 'A pessoa do fundo sussurra um elogio quente no ouvido da pessoa do gargalo por 20 segundos.', 55, 20]),
  ch(['esquenta-g-11', 'garrafa', 'esquenta', 2, 'Fundo e gargalo: beijo de cinema de 15 segundos, com a roda contando em voz alta.', 65, 15]),
  ch(['esquenta-g-12', 'garrafa', 'esquenta', 2, 'A pessoa do gargalo escolhe: massagem no pescoço ou beijos lentos no ombro, feitos pela pessoa do fundo por 40 segundos.', 60, 40]),
  ch(['esquenta-g-13', 'garrafa', 'esquenta', 3, 'A pessoa do fundo provoca a pessoa do gargalo só com o olhar e a respiração, sem encostar, por 30 segundos.', 70, 30]),
  ch(['esquenta-g-14', 'garrafa', 'esquenta', 2, 'Fundo e gargalo dançam coladinhos por 30 segundos na música que a roda escolher.', 55, 30]),
  ch(['esquenta-g-15', 'garrafa', 'esquenta', 3, 'A pessoa do gargalo conta, sussurrando só pra pessoa do fundo, uma fantasia que nunca contou pra ninguém.', 75]),

  // ---- Kama: nível 1 (começo da sessão era só 2 cartas) + desafio nível 2 ----
  ch(['kama-v-17', 'verdade', 'kama', 1, 'O que mais te excita antes mesmo de qualquer toque: olhar, voz, cheiro ou atitude?', 50]),
  ch(['kama-v-18', 'verdade', 'kama', 1, 'Qual parte do seu corpo você mais gosta que Pessoa B admire sem pressa?', 50]),
  ch(['kama-v-19', 'verdade', 'kama', 1, 'Se a noite de hoje tivesse um roteiro, qual seria a primeira cena?', 55]),
  ch(['kama-v-20', 'verdade', 'kama', 1, 'O que Pessoa B faz que te deixa com vontade na hora, toda vez?', 55]),
  ch(['kama-d-14', 'desafio', 'kama', 1, 'Olhe Pessoa B de cima a baixo bem devagar e diga, em voz baixa, o que você mais quer agora.', 60, 30]),
  ch(['kama-d-15', 'desafio', 'kama', 1, 'Beije o pescoço e a nuca de Pessoa B bem devagar por 30 segundos, sem usar as mãos.', 65, 30]),
  ch(['kama-d-16', 'desafio', 'kama', 1, 'Passe as mãos pelas costas de Pessoa B por cima da roupa, descendo bem devagar, por 30 segundos.', 60, 30]),
  ch(['kama-d-17', 'desafio', 'kama', 1, 'Sente bem perto de Pessoa B, encoste a testa na dela/dele e respirem juntos por 20 segundos antes de beijar.', 60, 20]),
  ch(['kama-d-18', 'desafio', 'kama', 2, 'Deixe Pessoa B te vendar (se topar) e adivinhe, só pelo toque, onde ela/ele está te beijando.', 80, 45]),
  ch(['kama-d-19', 'desafio', 'kama', 2, 'Escolha uma carta de fetiche em que vocês deram match e combinem como essa carta entra na noite de hoje.', 75]),
  ch(['kama-d-20', 'desafio', 'kama', 2, 'Provoque Pessoa B por 1 minuto sem encostar nas partes íntimas: só olhar, voz e proximidade.', 85, 60]),
  ch(['kama-en-15', 'eu_nunca', 'kama', 3, 'Eu nunca acordei alguém do meu lado já no clima, sem dizer uma palavra.', 50]),
  ch(['kama-en-16', 'eu_nunca', 'kama', 3, 'Eu nunca usei uma palavra de segurança ou pedi pra parar no meio — e fui respeitado(a) na hora.', 45]),
  ch(['kama-en-17', 'eu_nunca', 'kama', 3, 'Eu nunca testei uma posição que vi num catálogo ou vídeo só pela curiosidade.', 50]),
  ch(['kama-en-18', 'eu_nunca', 'kama', 3, 'Eu nunca fiquei com vontade de novo minutos depois de terminar.', 50]),
  ch(['kama-en-19', 'eu_nunca', 'kama', 3, 'Eu nunca combinei um sinal secreto com alguém pra sair de um lugar direto pro clima.', 55]),
  ch(['kama-en-20', 'eu_nunca', 'kama', 3, 'Eu nunca deixei um bilhete ou mensagem ousada pra pessoa encontrar depois.', 45]),
  ch(['kama-g-11', 'garrafa', 'kama', 3, 'A pessoa do fundo escolhe uma posição do catálogo e fundo + gargalo simulam o começo dessa posição por 30 segundos.', 100, 30]),
  ch(['kama-g-12', 'garrafa', 'kama', 3, 'Fundo e gargalo: beijo intenso de 20 segundos com as mãos na cintura e na nuca, sem separar.', 95, 20]),
  ch(['kama-g-13', 'garrafa', 'kama', 3, 'A pessoa do gargalo fica de olhos fechados enquanto a pessoa do fundo provoca pescoço e orelha por 40 segundos.', 100, 40]),
  ch(['kama-g-14', 'garrafa', 'kama', 3, 'A pessoa do fundo sussurra uma ordem ousada e consensual; a pessoa do gargalo cumpre ou bebe shot duplo.', 105]),
  ch(['kama-g-15', 'garrafa', 'kama', 3, 'Fundo e gargalo trocam uma peça de roupa ou acessório e ficam assim pelas próximas 2 rodadas.', 90]),
  ch(['kama-g-16', 'garrafa', 'kama', 3, 'A pessoa do gargalo escolhe quem da roda assiste de perto enquanto fundo e gargalo se beijam por 15 segundos.', 100, 15]),
];

type MP = [string, GameMode, string, string, number];
export const EXTRA_MAIS_PROVAVEL: MostLikelyCard[] = ([
  ['mp-a-14', 'amigos', 'Quem é mais provável de chegar atrasado(a) no próprio aniversário?', 'Contar a desculpa mais criativa que já usou', 20],
  ['mp-a-15', 'amigos', 'Quem tem mais chance de virar meme no grupo da família sem querer?', 'Mostrar a última foto da galeria (se topar) ou beber', 25],
  ['mp-a-16', 'amigos', 'Quem é mais provável de adotar um animal de rua no caminho pra casa?', 'Imitar o animal escolhido pela roda', 20],
  ['mp-a-17', 'amigos', 'Quem tem mais chance de saber a letra de todas as músicas bregas dos anos 2000?', 'Cantar um refrão à escolha da roda', 20],
  ['mp-e-9', 'esquenta', 'Quem é mais provável de mandar um "oi, sumido(a)" só pra testar a reação?', 'Contar pra quem mandaria hoje', 35],
  ['mp-e-10', 'esquenta', 'Quem tem mais chance de se apaixonar pelo(a) garçom/garçonete num jantar?', 'Fazer um elogio caprichado em alguém da roda', 30],
  ['mp-e-11', 'esquenta', 'Quem é mais provável de guardar print de conversa fofa pra reler depois?', 'Confessar de quem seria o print', 35],
  ['mp-e-12', 'esquenta', 'Quem tem mais chance de transformar um abraço de despedida em beijo?', 'Demonstrar o abraço em alguém da roda que topar', 40],
  ['mp-e-13', 'esquenta', 'Quem é mais provável de ter uma playlist secreta só pra hora H?', 'Revelar uma música dessa playlist', 35],
  ['mp-e-14', 'esquenta', 'Quem tem mais chance de ficar vermelho(a) com um elogio bem feito?', 'Receber um elogio da roda sem desviar o olhar', 30],
  ['mp-e-15', 'esquenta', 'Quem é mais provável de propor uma viagem a dois do nada, numa terça-feira?', 'Dizer pra onde levaria alguém da roda', 35],
  ['mp-k-9', 'kama', 'Quem é mais provável de propor testar algo novo ainda esta noite?', 'Contar o que proporia (sem nomes, se preferir)', 55],
  ['mp-k-10', 'kama', 'Quem tem mais chance de acordar o outro já no clima no meio da madrugada?', 'Sussurrar como faria no ouvido de alguém que topar', 55],
  ['mp-k-11', 'kama', 'Quem é mais provável de ter um fetiche que quase ninguém sabe?', 'Dar uma pista sem entregar tudo', 60],
  ['mp-k-12', 'kama', 'Quem tem mais chance de não conseguir ficar só no beijo por muito tempo?', 'Segurar o olhar de alguém da roda por 20 segundos', 50],
  ['mp-k-13', 'kama', 'Quem é mais provável de escolher a posição da noite pelo catálogo sem pensar duas vezes?', 'Escolher uma agora e mostrar pra roda', 55],
  ['mp-k-14', 'kama', 'Quem tem mais chance de deixar um bilhete ousado escondido pra pessoa achar depois?', 'Escrever o bilhete agora e entregar pra alguém da roda', 50],
  ['mp-k-15', 'kama', 'Quem é mais provável de pedir "de novo" antes mesmo de recuperar o fôlego?', 'Beber 1 gole sorrindo, sem se explicar', 55],
] as MP[]).map(([id, mode, text, penalty, points]) => ({ id, mode, text, penalty, points }));

type PF = [string, GameMode, string, string, number];
export const EXTRA_PREFERE: PrefereCard[] = ([
  ['pf-a-15', 'amigos', 'Só poder falar cantando por um dia inteiro', 'Só poder falar rimando por um dia inteiro', 20],
  ['pf-a-16', 'amigos', 'Ter internet infinita, mas bateria que acaba em 2 horas', 'Bateria infinita, mas internet só 1 hora por dia', 20],
  ['pf-a-17', 'amigos', 'Saber sempre quando alguém está mentindo pra você', 'Sempre sair impune de qualquer mentirinha sua', 25],
  ['pf-a-18', 'amigos', 'Morar numa casa na praia sem ar-condicionado', 'Morar num apê no centro com tudo perto e barulho sempre', 20],
  ['pf-a-19', 'amigos', 'Ter que dançar toda vez que ouvir seu nome', 'Ter que cantar toda vez que alguém espirrar perto', 20],
  ['pf-a-20', 'amigos', 'Ganhar uma viagem surpresa sem saber o destino', 'Escolher o destino, mas ir sem poder levar o celular', 25],
  ['pf-e-11', 'esquenta', 'Receber um elogio sussurrado no ouvido em público', 'Receber um bilhete ousado escondido no bolso', 35],
  ['pf-e-12', 'esquenta', 'Uma noite inteira de conversa e vinho, sem pressa', 'Direto ao ponto, com a tensão no talo desde a porta', 40],
  ['pf-e-13', 'esquenta', 'Ser surpreendido(a) com uma noite planejada nos detalhes', 'Planejar tudo e ver a reação da pessoa', 35],
  ['pf-e-14', 'esquenta', 'Beijo lento e demorado que não acaba nunca', 'Beijo intenso que já acende tudo de uma vez', 40],
  ['pf-e-15', 'esquenta', 'Dançar coladinho(a) na sala à meia-luz', 'Massagem demorada com óleo morno e música baixa', 35],
  ['pf-e-16', 'esquenta', 'Ouvir a fantasia da pessoa em detalhes', 'Contar a sua e ver os olhos dela brilharem', 40],
  ['pf-k-14', 'kama', 'Começar bem devagar, provocando por muito tempo', 'Intensidade máxima desde o primeiro minuto', 55],
  ['pf-k-15', 'kama', 'Olhos vendados e só sentir', 'Olhos nos olhos o tempo todo, sem desviar', 55],
  ['pf-k-16', 'kama', 'Testar uma posição nova do catálogo hoje', 'Repetir a favorita de vocês do melhor jeito possível', 50],
  ['pf-k-17', 'kama', 'Você comanda a noite inteira', 'Você obedece (dentro do combinado) a noite inteira', 60],
  ['pf-k-18', 'kama', 'Luz acesa pra ver tudo', 'Meia-luz e só os sentidos trabalhando', 50],
  ['pf-k-19', 'kama', 'Uma rodada longa e sem pressa nenhuma', 'Várias rodadas curtas e intensas na mesma noite', 55],
] as PF[]).map(([id, mode, optionA, optionB, points]) => ({
  id,
  mode,
  optionA,
  optionB,
  points,
  penalty: 'Quem ficar na minoria paga 1 gole ou uma prenda leve!',
}));

export const EXTRA_IDEAS: IdeaCard[] = [
  { id: 'id-29', title: 'Bilhete no Espelho do Banheiro', category: 'Clássico', description: 'Escreva com batom ou caneta de quadro um recado curto no espelho: um elogio hoje, um convite pra noite. Simples e funciona toda vez.', status: 'novas' },
  { id: 'id-30', title: 'Café da Manhã na Cama Surpresa', category: 'Clássico', description: 'Acorde 20 minutos antes, monte uma bandeja simples e acorde a pessoa com cheiro de café e um bilhete. Clássico porque nunca falha.', status: 'novas' },
  { id: 'id-31', title: 'Playlist da Noite a Quatro Mãos', category: 'Rápido', description: 'Cada um escolhe 5 músicas que lembram vocês dois, alternando na fila. A última música é o sinal pra largar o celular.', status: 'novas' },
  { id: 'id-32', title: 'Elogio de 1 Minuto Sem Parar', category: 'Rápido', description: 'Cronômetro de 1 minuto: um fala só elogios específicos, sem repetir. Depois troca. Quem travar paga um beijo demorado.', status: 'novas' },
  { id: 'id-33', title: 'Mapa dos Lugares de Vocês', category: 'Criativo', description: 'Desenhem num papel os lugares marcantes da história de vocês e escolham um pra revisitar esta semana, nem que seja em casa recriando a cena.', status: 'novas' },
  { id: 'id-34', title: 'Noite Sem Telas Combinada', category: 'Acessível', description: 'Celulares numa gaveta por 2 horas, com um jogo de cartas, uma bebida e a regra: quem pegar o celular paga prenda.', status: 'novas' },
  { id: 'id-35', title: 'Carta Escrita à Mão', category: 'Clássico', description: 'Escreva à mão o que você admira e o que deseja viver com a pessoa. Entregue sem ocasião especial — é aí que pega.', status: 'novas' },
  { id: 'id-36', title: 'Banho a Dois com Playlist', category: 'Escandalosos', description: 'Água morna, luz baixa, playlist lenta e a regra de ouro: sem pressa e sem celular. Comecem lavando o cabelo um do outro.', status: 'novas' },
  { id: 'id-37', title: 'Desafio do Sim por Uma Noite', category: 'Escandalosos', description: 'Por uma noite, um propõe (dentro dos limites combinados e da palavra de segurança) e o outro diz sim. Na próxima, inverte.', status: 'novas' },
  { id: 'id-38', title: 'Piquenique no Chão da Sala', category: 'Rápido', description: 'Cobertor no chão, petiscos, vinho ou suco e a TV desligada. Mudar o cenário muda o clima sem gastar nada.', status: 'novas' },
];

export const EXTRA_PRENDAS: Record<GameMode, string[]> = {
  amigos: [
    'Fazer uma pose de super-herói e segurar por 20 segundos enquanto a roda tira foto (se topar).',
    'Contar uma piada ruim com tanta confiança que a roda seja obrigada a rir.',
    'Falar como locutor de futebol narrando o que Pessoa A está fazendo agora.',
    'Dançar forró imaginário com uma vassoura ou cadeira por 20 segundos.',
    'Fazer 5 flexões ou 15 polichinelos elogiando a roda entre cada um.',
    'Imitar o emoji que Pessoa A escolher, com o corpo inteiro, por 15 segundos.',
  ],
  esquenta: [
    'Dar um beijo lento no ombro de Pessoa A subindo até perto da orelha.',
    'Segurar o rosto de Pessoa A com as duas mãos e dizer o que você mais quer dela hoje.',
    'Fazer carinho no cabelo de Pessoa A por 30 segundos, olhando nos olhos.',
    'Encostar a testa na de Pessoa A e ficar respirando junto por 20 segundos antes de beijar.',
    'Desenhar com o dedo uma palavra nas costas de Pessoa A até ela adivinhar.',
    'Dançar bem coladinho(a) em Pessoa A por 20 segundos, sem música mesmo.',
  ],
  kama: [
    'Deixar Pessoa A escolher uma posição do catálogo pra vocês testarem ainda hoje.',
    'Ficar de olhos fechados enquanto Pessoa A te provoca só com a respiração por 30 segundos.',
    'Sussurrar uma ordem ousada e consensual pra Pessoa A cumprir na próxima rodada.',
    'Beijar Pessoa A por 20 segundos sem poder usar as mãos.',
    'Tirar uma peça de roupa à sua escolha e seguir assim por 2 rodadas.',
    'Fazer uma massagem demorada nas coxas de Pessoa A por 40 segundos, sem pressa.',
  ],
};
