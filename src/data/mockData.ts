import { PlaceCategory, Challenge, IdeaCard, MostLikelyCard, PrefereCard } from '../types';
import { EXTRA_CHALLENGES, EXTRA_MAIS_PROVAVEL, EXTRA_PREFERE, EXTRA_IDEAS, EXTRA_PRENDAS } from './extraContent';
import { EXTRA2_EU_NUNCA, EXTRA2_MAIS_PROVAVEL, EXTRA2_PREFERE } from './extraContent2';
import { EXTRA3_FORMACOES } from './extraContent3';
import { EXTRA5_SOLO, EXTRA5_DISTANCIA, EXTRA5_IDEIAS } from './extraContent5';
import { EXTRA4_SOLO, EXTRA4_DISTANCIA, EXTRA4_IDEIAS, EXTRA4_MAIS_PROVAVEL, EXTRA4_PREFERE } from './extraContent4';
import { EXTRA7_AMIGOS } from './extraContent7';
import { EXTRA8_ESQUENTA } from './extraContent8';
import { EXTRA9_CASAL, EXTRA9_DISTANCIA2, EXTRA9_GRUPO, EXTRA9_MENAGE, EXTRA9_TROCA, EXTRA9_SOLO3 } from './extraContent9';

const BASE_CHALLENGES: Challenge[] = [
  // ==========================================
  // MODO AMIGOS (LEVE / RESENHA / ZERO EXPLÍCITO)
  // ==========================================
  // NÍVEL 1 (Amigos)
  {
    id: 'amigo-v-1',
    type: 'verdade',
    mode: 'amigos',
    level: 1,
    text: 'Qual foi o maior mico que você já pagou na frente de alguém que você estava a fim?',
    points: 20,
    refusalOption: 'Beber 1 gole ou pagar prenda'
  },
  {
    id: 'amigo-v-2',
    type: 'verdade',
    mode: 'amigos',
    level: 1,
    text: 'Se você pudesse apagar um relacionamento ou ficada do seu passado, qual seria?',
    points: 20,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amigo-v-3',
    type: 'verdade',
    mode: 'amigos',
    level: 1,
    text: 'Qual é a mania mais estranha que você tem quando está sozinho em casa?',
    points: 20,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amigo-d-1',
    type: 'desafio',
    mode: 'amigos',
    level: 1,
    text: 'Imite uma celebridade ou alguém da roda por 45 segundos até que alguém adivinhe!',
    timeSeconds: 45,
    points: 30,
    refusalOption: 'Cantar o refrão de uma música brega bem alto'
  },
  {
    id: 'amigo-d-2',
    type: 'desafio',
    mode: 'amigos',
    level: 1,
    text: 'Deixe Pessoa B mandar um emoji aleatório no direct de qualquer contato recente do seu WhatsApp!',
    points: 35,
    refusalOption: 'Pagar 15 polichinelos'
  },
  {
    id: 'amigo-d-3',
    type: 'desafio',
    mode: 'amigos',
    level: 1,
    text: 'Fale com sotaque de outra região ou país pelas próximas duas rodadas sem rir!',
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amigo-en-1',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca stalkeei os stories de alguém por uma conta falsa no Instagram.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-2',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca fingi que estava dormindo ou ocupado para não atender uma ligação chata.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-3',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca fingi que não vi um conhecido na rua para evitar puxar papo.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-4',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca mandei mensagem embriagado(a) e me arrependi no segundo que acordei.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-5',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca saí de um rolê de fininho sem me despedir de ninguém.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-6',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca passei vergonha tentando dançar ou sensualizar na frente do crush.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-7',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca comi comida que caiu no chão usando a desculpa da regra dos 5 segundos.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-en-8',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca dei uma desculpa esfarrapada de última hora só para ficar em casa na cama.',
    points: 15,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'amigo-g-1',
    type: 'garrafa',
    mode: 'amigos',
    level: 1,
    text: 'A pessoa do fundo da garrafa deve contar uma fofoca inofensiva e divertida sobre a pessoa do gargalo!',
    points: 25,
    refusalOption: 'Tomar 1 shot de água ou drink'
  },
  {
    id: 'amigo-g-2',
    type: 'garrafa',
    mode: 'amigos',
    level: 1,
    text: 'A pessoa da ponta da garrafa deve dar um abraço de urso de 20 segundos na pessoa da base!',
    timeSeconds: 20,
    points: 25,
    refusalOption: 'Pagar prenda'
  },

  // ==========================================
  // MODO ESQUENTA (TOQUES / BEIJOS / PRELIMINARES)
  // ==========================================
  // NÍVEL 1 (Esquenta Inicial)
  {
    id: 'esquenta-v-1',
    type: 'verdade',
    mode: 'esquenta',
    level: 1,
    text: 'Qual foi o primeiro pensamento que você teve sobre Pessoa B quando a conheceu?',
    points: 30,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esquenta-v-2',
    type: 'verdade',
    mode: 'esquenta',
    level: 1,
    text: 'Qual parte do corpo de Pessoa B você acha mais irresistível e por quê?',
    points: 35,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'esquenta-d-1',
    type: 'desafio',
    mode: 'esquenta',
    level: 1,
    text: 'Olhe fixamente nos olhos de Pessoa B a apenas 10 centímetros de distância por 30 segundos sem desviar o olhar nem rir.',
    timeSeconds: 30,
    points: 40,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esquenta-d-2',
    type: 'desafio',
    mode: 'esquenta',
    level: 1,
    text: 'Passe a ponta dos dedos suavemente pelos lábios de Pessoa B enquanto descreve o que está sentindo.',
    timeSeconds: 20,
    points: 40,
    refusalOption: 'Pagar prenda'
  },

  // NÍVEL 2 (Esquenta Intermediário)
  {
    id: 'esquenta-v-3',
    type: 'verdade',
    mode: 'esquenta',
    level: 2,
    text: 'Qual é a fantasia secreta que você mais tem vontade de realizar com Pessoa B?',
    points: 45,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'esquenta-v-4',
    type: 'verdade',
    mode: 'esquenta',
    level: 2,
    text: 'Conte um fetiche ou desejo que você nunca teve coragem de confessar em voz alta.',
    points: 50,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esquenta-d-3',
    type: 'desafio',
    mode: 'esquenta',
    level: 2,
    text: 'Vende os olhos de Pessoa B e sussurre no ouvido dela 3 coisas que mais te atraem no corpo dela, seguido de um beijo de 15 segundos no pescoço.',
    timeSeconds: 15,
    points: 55,
    refusalOption: 'Beber 1 gole ou tirar 1 peça de roupa leve'
  },
  {
    id: 'esquenta-d-4',
    type: 'desafio',
    mode: 'esquenta',
    level: 2,
    text: 'Tire uma peça de roupa de Pessoa B usando apenas os dentes!',
    points: 55,
    refusalOption: 'Beber 2 goles seguidos'
  },
  {
    id: 'esquenta-en-1',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca tive um sonho erótico intenso com alguém que está nesta roda hoje.',
    points: 35,
    refusalOption: 'Quem já teve, dá um gole e dá um sorriso sem falar nada!'
  },
  {
    id: 'esquenta-en-2',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca mandei nudes ou fotos ousadas que me deram medo de vazar depois.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 shot!'
  },
  {
    id: 'esquenta-en-3',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca beijei mais de 3 pessoas diferentes em uma mesma festa ou balada.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'esquenta-en-4',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca transei dentro de um carro ou em estacionamento.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'esquenta-en-5',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca fiz sexting picante ou chamei no sigilo no meio do horário de trabalho.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 shot!'
  },
  {
    id: 'esquenta-en-6',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca usei vendas nos olhos ou gel com efeito térmico durante as preliminares.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'esquenta-en-7',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca dei um beijo triplo ou flertei intensamente a três.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 shot!'
  },
  {
    id: 'esquenta-en-8',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca tive uma amizade colorida onde prometemos não apegar e deu confusão.',
    points: 35,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'esquenta-g-1',
    type: 'garrafa',
    mode: 'esquenta',
    level: 2,
    text: 'A pessoa da ponta da garrafa deve dar uma massagem sensual de 1 minuto nos ombros e nuca da pessoa da base.',
    timeSeconds: 60,
    points: 60,
    refusalOption: 'Fazer 10 agachamentos sem camisa'
  },
  {
    id: 'esquenta-g-2',
    type: 'garrafa',
    mode: 'esquenta',
    level: 2,
    text: 'A pessoa do gargalo e a pessoa do fundo devem dar um selinho demorado de 10 segundos com as mãos na cintura um do outro.',
    timeSeconds: 10,
    points: 65,
    refusalOption: 'Ambos tomam 1 shot'
  },

  // ==========================================
  // MODO KAMA (+18 / SEM TABU / EXPLÍCITO)
  // ==========================================
  // NÍVEL 2 (Kama Aquecimento)
  {
    id: 'kama-v-1',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Qual foi a transa mais selvagem da sua vida e o que você faria de novo hoje?',
    points: 70,
    refusalOption: 'Beber 1 shot generoso'
  },
  {
    id: 'kama-v-2',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Se você pudesse chamar qualquer pessoa aqui da roda para um ménage ou swing hoje, quem seria e como começaria?',
    points: 90,
    refusalOption: 'Beber até o fundo do copo'
  },
  {
    id: 'kama-d-1',
    type: 'desafio',
    mode: 'kama',
    level: 2,
    text: 'Dê beijos quentes e mordidinhas suaves na orelha, pescoço e clavícula de Pessoa B por 45 segundos.',
    timeSeconds: 45,
    points: 80,
    refusalOption: 'Beber 2 shots'
  },
  {
    id: 'kama-d-2',
    type: 'desafio',
    mode: 'kama',
    level: 2,
    text: 'Tire a camisa ou blusa e deixe Pessoa B passar uma pedra de gelo pelo seu peito e abdômen até derreter.',
    timeSeconds: 40,
    points: 85,
    refusalOption: 'Beber 2 shots'
  },

  // NÍVEL 3 (Kama Hardcore / Explícito)
  {
    id: 'kama-v-3',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Qual posição sexual te faz chegar ao orgasmo mais rápido e qual te faz aguentar mais tempo?',
    points: 95,
    refusalOption: 'Tomar 2 shots'
  },
  {
    id: 'kama-v-4',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Você prefere dominar ou ser dominado(a) na cama? Descreva exatamente como gosta de ser tratado(a).',
    points: 95,
    refusalOption: 'Beber 2 shots'
  },
  {
    id: 'kama-d-3',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Escolham uma posição do catálogo (ex: O Abraço do Sol ou Amazona) e pratiquem por 2 minutos ininterruptos mantendo contato visual.',
    timeSeconds: 120,
    points: 110,
    refusalOption: 'Beber 2 shots e ceder a vez de escolher o próximo desafio'
  },
  {
    id: 'kama-d-4',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Faça carícias íntimas orais ou manuais por 1 minuto em Pessoa B com ela com os olhos vendados.',
    timeSeconds: 60,
    points: 120,
    refusalOption: 'Tomar 3 goles e ficar sem falar por 1 rodada'
  },
  {
    id: 'kama-en-1',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca transei em um lugar público com risco real de ser pego.',
    points: 50,
    refusalOption: 'Quem já fez bebe e conta onde foi!'
  },
  {
    id: 'kama-en-2',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca usei brinquedos eróticos ou fantasias ousadas em uma transa.',
    points: 50,
    refusalOption: 'Quem já usou, bebe 1 gole e dá um detalhe!'
  },
  {
    id: 'kama-en-3',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca participei de um ménage a três ou orgia com múltiplas pessoas.',
    points: 50,
    refusalOption: 'Quem já participou, bebe 2 goles!'
  },
  {
    id: 'kama-en-4',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca filmei ou tirei fotos picantes explícitas de uma transa com consentimento.',
    points: 50,
    refusalOption: 'Quem já fez, bebe 1 gole!'
  },
  {
    id: 'kama-en-5',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca transei dentro da água (piscina, mar, banheira de hidromassagem ou cachoeira).',
    points: 50,
    refusalOption: 'Quem já fez, bebe 1 shot!'
  },
  {
    id: 'kama-en-6',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca experimentei fetiches intensos como amarras, tapas consentidos ou submissão.',
    points: 50,
    refusalOption: 'Quem já experimentou, bebe 1 gole!'
  },
  {
    id: 'kama-en-7',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca transei na frente de um espelho grande admirando a cena.',
    points: 50,
    refusalOption: 'Quem já fez, bebe 1 shot!'
  },
  {
    id: 'kama-en-8',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca fingi um orgasmo para acabar a transa mais rápido.',
    points: 50,
    refusalOption: 'Quem já fingiu, bebe e confessa sem mentir!'
  },
  {
    id: 'kama-g-1',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'A pessoa do gargalo deve tirar a roupa íntima da pessoa da base usando apenas uma das mãos ou a boca.',
    points: 100,
    refusalOption: 'Pagar prenda sorteada pelo grupo'
  },
  {
    id: 'kama-g-2',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'A pessoa do fundo da garrafa deve escolher uma posição de ménage ou sexo oral do catálogo para o grupo simular agora!',
    points: 120,
    refusalOption: 'Beber shot duplo'
  },
  // ==========================================
  // PERGUNTAS & DESAFIOS DO MEIO LIBERAL +18 / LGBTQIA+
  // ==========================================
  {
    id: 'lib-v-1',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, você já participou ou teria coragem de participar de um ménage masculino (MMF) ou feminino (MFF)? Qual prefere e por quê?',
    points: 60,
    refusalOption: 'Beber 2 goles e responder sem mentir',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-v-2',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, no meio liberal (swing, casa de swing ou suruba), qual seria sua regra de ouro inegociável?',
    points: 70,
    refusalOption: 'Beber 1 shot',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-v-3',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, você sentiria mais tesão assistindo Pessoa B com outra pessoa (cuckold/voyeur) ou participando junto?',
    points: 80,
    refusalOption: 'Pagar uma prenda escolhida pela roda',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-d-1',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A e Pessoa B devem escolher mais uma pessoa da roda (ou simular juntos) uma entrada de ménage vestindo apenas o olhar sedutor por 30s.',
    timeSeconds: 30,
    points: 100,
    refusalOption: 'Beber shot duplo',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-d-2',
    type: 'desafio',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A deve dar um beijo demorado em quem está à sua esquerda ou direita na roda, sem importar o gênero (se consensual).',
    timeSeconds: 15,
    points: 80,
    refusalOption: 'Beber 2 goles',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-en-1',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca fiquei com alguém do mesmo sexo só pela curiosidade ou no meio de uma festa.',
    points: 35,
    refusalOption: 'Beber 1 gole',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-en-2',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca fui a uma casa de swing, festa liberal ou participei de uma troca de casais.',
    points: 50,
    refusalOption: 'Beber 1 shot',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-en-3',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca participei de um ménage (MMF ou MFF) ou suruba com mais de 3 pessoas.',
    points: 60,
    refusalOption: 'Beber 2 goles',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-g-1',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'Modo Liberal: Pessoa A e Pessoa B devem trocar de par com outras duas pessoas da roda para uma rodada de carícias no pescoço por 20s (se consensual).',
    timeSeconds: 20,
    points: 110,
    refusalOption: 'Beber shot duplo',
    isLiberalOrLgbt: true
  },
  {
    id: 'kama-v-fet-1',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, você toparia experimentar fetiche por pés (podolatria) ou vela quente (wax play) com Pessoa B hoje?',
    points: 60,
    refusalOption: 'Beber 1 gole e revelar um fetiche secreto'
  },
  {
    id: 'kama-d-fet-1',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A deve escolher uma posição da aba Posições (Ativo, Passivo ou Versátil) e demonstrar os primeiros 15 segundos de encaixe com Pessoa B (vestidos ou como preferirem).',
    timeSeconds: 20,
    points: 90,
    refusalOption: 'Beber shot duplo'
  },
  {
    id: 'lib-d-3',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Modo Liberal: Pessoa A e Pessoa B devem escolher uma posição de Ménage ou Swing no catálogo e decidir quem faria qual papel.',
    points: 100,
    refusalOption: 'Beber 2 goles',
    isLiberalOrLgbt: true
  },
  // ==========================================
  // EXPANSÃO MASSIVA — VERDADES (AMIGOS / ESQUENTA / KAMA)
  // ==========================================
  {
    id: 'amg-v-x1',
    type: 'verdade',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A, qual foi a maior vergonha que você já passou em um encontro?',
    points: 20,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-v-x2',
    type: 'verdade',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A, se tivesse que escolher alguém da roda para ficar preso em uma ilha deserta, quem seria e por quê?',
    points: 20,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-v-x3',
    type: 'verdade',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A, qual mensagem você já mandou por engano que quase acabou com sua reputação?',
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-v-x4',
    type: 'verdade',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A, já fingiu que estava dormindo ou sem sinal só para fugir de alguém?',
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-v-x5',
    type: 'verdade',
    mode: 'amigos',
    level: 3,
    text: 'Pessoa A, qual foi o segredo mais engraçado que alguém desta roda já te contou?',
    points: 30,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-v-x1',
    type: 'verdade',
    mode: 'esquenta',
    level: 1,
    text: 'Pessoa A, qual parte do corpo de Pessoa B mais chama sua atenção logo de cara?',
    points: 35,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esq-v-x2',
    type: 'verdade',
    mode: 'esquenta',
    level: 1,
    text: 'Pessoa A, você prefere ser surpreendido(a) com um beijo roubado ou provocar até a pessoa perder o controle?',
    points: 35,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esq-v-x3',
    type: 'verdade',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A, qual foi o lugar mais inusitado onde você já ficou com alguém?',
    points: 40,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-v-x4',
    type: 'verdade',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A, o que Pessoa B faz ou veste que te deixa imediatamente com vontade?',
    points: 45,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-v-x5',
    type: 'verdade',
    mode: 'esquenta',
    level: 3,
    text: 'Pessoa A, você já teve um sonho quente com alguém que está nesta sala? Conte um detalhe!',
    points: 50,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'kama-v-x1',
    type: 'verdade',
    mode: 'kama',
    level: 1,
    text: 'Pessoa A, qual preliminar você acha indispensável para chegar ao clímax mais intenso?',
    points: 50,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'kama-v-x2',
    type: 'verdade',
    mode: 'kama',
    level: 1,
    text: 'Pessoa A, você gosta mais de comandar o ritmo (ativo/dominante) ou se entregar totalmente (passivo/submisso)?',
    points: 50,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'kama-v-x3',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, qual acessório erótico ou fetiche você tem vontade de testar com Pessoa B mas ainda não pediu?',
    points: 60,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'kama-v-x4',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, você prefere sexo com luz acesa em frente ao espelho ou vendado(a) no escuro total?',
    points: 60,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'kama-v-x5',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, descreva em detalhes a melhor transa da sua vida ou a fantasia que mais te excita hoje.',
    points: 75,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-v-x6',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, você já sentiu vontade de experimentar inversão de papéis, algemas ou dirty talk pesado com Pessoa B?',
    points: 75,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'lib-v-x1',
    type: 'verdade',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, em uma noite liberal, você preferiria ficar só observando (voyeur) ou participar de uma troca de casais?',
    points: 70,
    refusalOption: 'Beber 2 goles',
    isLiberalOrLgbt: true
  },
  {
    id: 'lib-v-x2',
    type: 'verdade',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, qual experiência LGBTQIA+ ou grupal (ménage/suruba) você ainda quer riscar da sua lista?',
    points: 80,
    refusalOption: 'Beber 1 shot',
    isLiberalOrLgbt: true
  },
  // ==========================================
  // EXPANSÃO MASSIVA — DESAFIOS (AMIGOS / ESQUENTA / KAMA)
  // ==========================================
  {
    id: 'amg-d-x1',
    type: 'desafio',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A, imite o jeito de andar ou falar de Pessoa B por 15 segundos sem rir!',
    timeSeconds: 15,
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-d-x2',
    type: 'desafio',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A, faça um elogio dramático de novela mexicana olhando fundo nos olhos de Pessoa B.',
    timeSeconds: 20,
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-d-x3',
    type: 'desafio',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A, deixe Pessoa B escolher uma música para você dançar 20 segundos no meio da sala.',
    timeSeconds: 20,
    points: 30,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-d-x4',
    type: 'desafio',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A, faça uma massagem rápida de 30 segundos nos ombros de Pessoa B.',
    timeSeconds: 30,
    points: 30,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-d-x5',
    type: 'desafio',
    mode: 'amigos',
    level: 3,
    text: 'Pessoa A, troque uma peça de acessório ou casaco com Pessoa B até o fim da próxima rodada.',
    points: 35,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-d-x1',
    type: 'desafio',
    mode: 'esquenta',
    level: 1,
    text: 'Pessoa A, passe a ponta dos dedos lentamente pelo pescoço e nuca de Pessoa B por 20 segundos.',
    timeSeconds: 20,
    points: 45,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esq-d-x2',
    type: 'desafio',
    mode: 'esquenta',
    level: 1,
    text: 'Pessoa A, dê 3 beijos demorados começando pelo ombro até chegar perto da orelha de Pessoa B.',
    timeSeconds: 25,
    points: 50,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esq-d-x3',
    type: 'desafio',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A, sente no colo de Pessoa B (ou puxe Pessoa B para seu colo) e troquem um beijo de cinema por 15 segundos.',
    timeSeconds: 15,
    points: 60,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-d-x4',
    type: 'desafio',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A, sussurre no ouvido de Pessoa B exatamente o que gostaria de fazer quando ficarem a sós.',
    timeSeconds: 20,
    points: 55,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-d-x5',
    type: 'desafio',
    mode: 'esquenta',
    level: 3,
    text: 'Pessoa A, faça uma dança sensual de 30 segundos para Pessoa B sem deixar Pessoa B usar as mãos.',
    timeSeconds: 30,
    points: 70,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'kama-d-x1',
    type: 'desafio',
    mode: 'kama',
    level: 1,
    text: 'Pessoa A, vende os olhos de Pessoa B (ou peça para fechar) e dê beijos surpresa em 4 lugares diferentes do corpo.',
    timeSeconds: 30,
    points: 70,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'kama-d-x2',
    type: 'desafio',
    mode: 'kama',
    level: 1,
    text: 'Pessoa A, tire uma peça de roupa de Pessoa B usando apenas uma mão (ou os dentes na alça/botão).',
    timeSeconds: 25,
    points: 75,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'kama-d-x3',
    type: 'desafio',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, faça uma massagem provocante nas coxas internas de Pessoa B por 40 segundos sem tocar no centro.',
    timeSeconds: 40,
    points: 85,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-d-x4',
    type: 'desafio',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A, segure os pulsos de Pessoa B acima da cabeça e dê um beijo intenso com pegada firme por 25 segundos.',
    timeSeconds: 25,
    points: 90,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-d-x5',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, use um cubo de gelo (ou sopro quente) percorrendo do pescoço até a cintura de Pessoa B seguido de beijos.',
    timeSeconds: 45,
    points: 100,
    refusalOption: 'Beber shot duplo'
  },
  {
    id: 'kama-d-x6',
    type: 'desafio',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A, assuma o comando total por 1 minuto: dê 3 ordens ousadas (consensuais) que Pessoa B deve cumprir agora.',
    timeSeconds: 60,
    points: 110,
    refusalOption: 'Beber shot duplo'
  },
  // ==========================================
  // EXPANSÃO MASSIVA — GARRAFA (AMIGOS / ESQUENTA / KAMA)
  // ==========================================
  {
    id: 'amg-g-x1',
    type: 'garrafa',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A deve fazer uma pergunta indiscreta para Pessoa B — se Pessoa B recusar responder, bebe 2 goles!',
    points: 30,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'amg-g-x2',
    type: 'garrafa',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A e Pessoa B devem encarar um ao outro por 20 segundos sem piscar nem rir; quem perder bebe!',
    timeSeconds: 20,
    points: 30,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esq-g-x1',
    type: 'garrafa',
    mode: 'esquenta',
    level: 1,
    text: 'Pessoa A deve dar um beijo demorado no pescoço de Pessoa B por 15 segundos.',
    timeSeconds: 15,
    points: 50,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-g-x2',
    type: 'garrafa',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A deve escolher uma música e dançar colado(a) com Pessoa B por 25 segundos.',
    timeSeconds: 25,
    points: 55,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-g-x3',
    type: 'garrafa',
    mode: 'esquenta',
    level: 3,
    text: 'Pessoa A deve dar um beijo de língua em Pessoa B (ou selinho triplo se preferirem) sob contagem de 10 segundos.',
    timeSeconds: 10,
    points: 65,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-g-x1',
    type: 'garrafa',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A deve escolher um fetiche da aba Fetiches e provocar Pessoa B simulando o clima por 30 segundos.',
    timeSeconds: 30,
    points: 90,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-g-x2',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A deve dar um tapa leve consentido seguido de um beijo intenso em Pessoa B.',
    timeSeconds: 20,
    points: 100,
    refusalOption: 'Beber shot duplo'
  },
  {
    id: 'kama-g-x3',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A e Pessoa B têm 2 minutos a sós no cômodo ao lado (ou 40s de provocação livre na frente da roda).',
    timeSeconds: 40,
    points: 120,
    refusalOption: 'Beber shot duplo'
  },
  // Mais desafios exclusivos da Garrafa (Amigos / Esquenta / Kama)
  {
    id: 'amg-g-x3',
    type: 'garrafa',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A deve imitar uma cena famosa de filme e Pessoa B tem 15 segundos para adivinhar — se errar, os dois bebem!',
    timeSeconds: 15,
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-g-x4',
    type: 'garrafa',
    mode: 'amigos',
    level: 1,
    text: 'Pessoa A deve contar a primeira impressão sincera que teve quando conheceu Pessoa B.',
    points: 25,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-g-x5',
    type: 'garrafa',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A e Pessoa B devem fazer um brinde olhando nos olhos e revelar um segredo leve um para o outro.',
    points: 30,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'amg-g-x6',
    type: 'garrafa',
    mode: 'amigos',
    level: 2,
    text: 'Pessoa A deve escolher uma música no celular e cantar o refrão olhando para Pessoa B como serenata.',
    timeSeconds: 20,
    points: 30,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-g-x4',
    type: 'garrafa',
    mode: 'esquenta',
    level: 1,
    text: 'Pessoa A deve acariciar o rosto e o cabelo de Pessoa B bem devagar enquanto mantém olhar fixo por 20 segundos.',
    timeSeconds: 20,
    points: 45,
    refusalOption: 'Beber 1 gole'
  },
  {
    id: 'esq-g-x5',
    type: 'garrafa',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A deve dar uma mordidinha leve no lóbulo da orelha de Pessoa B seguida de um sussurro quente.',
    timeSeconds: 15,
    points: 55,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-g-x6',
    type: 'garrafa',
    mode: 'esquenta',
    level: 2,
    text: 'Pessoa A deve tirar uma peça de roupa ou acessório de Pessoa B sem usar a mão dominante.',
    timeSeconds: 25,
    points: 60,
    refusalOption: 'Beber 2 goles'
  },
  {
    id: 'esq-g-x7',
    type: 'garrafa',
    mode: 'esquenta',
    level: 3,
    text: 'Pessoa A deve sentar no colo de Pessoa B (ou puxar para o colo) e ficar 30 segundos em provocação sem beijar na boca.',
    timeSeconds: 30,
    points: 70,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-g-x4',
    type: 'garrafa',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A deve vendar Pessoa B e dar 3 beijos em lugares surpresa abaixo do pescoço.',
    timeSeconds: 30,
    points: 90,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-g-x5',
    type: 'garrafa',
    mode: 'kama',
    level: 2,
    text: 'Pessoa A deve escolher uma posição da aba Posições e simular o encaixe com Pessoa B por 20 segundos.',
    timeSeconds: 20,
    points: 95,
    refusalOption: 'Beber 1 shot'
  },
  {
    id: 'kama-g-x6',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'Pessoa A assume o papel dominante por 45 segundos: Pessoa B só pode obedecer aos comandos (consensuais) sem questionar.',
    timeSeconds: 45,
    points: 110,
    refusalOption: 'Beber shot duplo'
  },
  {
    id: 'kama-g-x7',
    type: 'garrafa',
    mode: 'kama',
    level: 3,
    text: 'Modo Liberal: Pessoa A deve escolher duas pessoas da roda para dar um beijo alternado de 10 segundos em cada (se consensual).',
    timeSeconds: 25,
    points: 120,
    refusalOption: 'Beber shot duplo',
    isLiberalOrLgbt: true
  },
  // ==========================================
  // EXPANSÃO MASSIVA — EU NUNCA (AMIGOS / ESQUENTA / KAMA)
  // ==========================================
  {
    id: 'amg-en-x1',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca mandei mensagem para ex depois de beber demais.',
    points: 20
  },
  {
    id: 'amg-en-x2',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 1,
    text: 'Eu nunca stalkeei alguém por horas e curti uma foto antiga sem querer.',
    points: 20
  },
  {
    id: 'amg-en-x3',
    type: 'eu_nunca',
    mode: 'amigos',
    level: 2,
    text: 'Eu nunca saí de um encontro inventando uma desculpa falsa de emergência.',
    points: 25
  },
  {
    id: 'esq-en-x1',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 1,
    text: 'Eu nunca fiquei com alguém no primeiro encontro em menos de 1 hora.',
    points: 30
  },
  {
    id: 'esq-en-x2',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca mandei ou recebi um nude durante o horário de trabalho ou aula.',
    points: 35
  },
  {
    id: 'esq-en-x3',
    type: 'eu_nunca',
    mode: 'esquenta',
    level: 2,
    text: 'Eu nunca dei um beijo escondido em uma festa onde tinha gente conhecida por perto.',
    points: 35
  },
  {
    id: 'kama-en-x1',
    type: 'eu_nunca',
    mode: 'kama',
    level: 2,
    text: 'Eu nunca usei algemas, venda nos olhos ou brinquedo erótico na cama.',
    points: 45
  },
  {
    id: 'kama-en-x2',
    type: 'eu_nunca',
    mode: 'kama',
    level: 2,
    text: 'Eu nunca gravei um vídeo ou tirei foto íntima durante o sexo.',
    points: 50
  },
  {
    id: 'kama-en-x3',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca transei em um lugar público ou semi-público correndo risco real de ser flagrado(a).',
    points: 55
  },
  {
    id: 'kama-en-x4',
    type: 'eu_nunca',
    mode: 'kama',
    level: 3,
    text: 'Eu nunca fiz sexo no carro, na praia ou no chuveiro de um motel temático.',
    points: 50
  }
];

export const INITIAL_PLACES: PlaceCategory[] = [
  {
    id: 'casa',
    name: 'Casa (Ambientes Íntimos)',
    icon: 'Home',
    items: [
      { id: 'c-1', name: 'Balcão da Cozinha', done: false },
      { id: 'c-2', name: 'Chuveiro Quente', done: false },
      { id: 'c-3', name: 'Banheira com Espuma', done: false },
      { id: 'c-4', name: 'Cadeira de Escritório', done: false },
      { id: 'c-5', name: 'Em Frente ao Espelho Grande', done: false },
      { id: 'c-6', name: 'Tapete da Sala com Lareira/TV', done: false },
      { id: 'c-7', name: 'Armário / Closet Fechado', done: false },
      { id: 'c-8', name: 'Rede na Varanda', done: false },
      { id: 'c-9', name: 'Sofá da Sala de Madrugada', done: false },
      { id: 'c-10', name: 'Mesa de Jantar (Vazia)', done: false },
      { id: 'c-11', name: 'Escada Interna da Casa', done: false },
      { id: 'c-12', name: 'Lavanderia (Máquina Ligada)', done: false }
    ]
  },
  {
    id: 'ao-ar-livre',
    name: 'Ao Ar Livre & Natureza',
    icon: 'Trees',
    items: [
      { id: 'al-1', name: 'Praia Deserta à Noite', done: false },
      { id: 'al-2', name: 'Trilha ou Cachoeira Escondida', done: false },
      { id: 'al-3', name: 'Piscina Privada no Escuro', done: false },
      { id: 'al-4', name: 'Acampamento sob as Estrelas', done: false },
      { id: 'al-5', name: 'Chalé na Serra com Lareira', done: false },
      { id: 'al-6', name: 'Deck ou Jacuzzi Externa', done: false }
    ]
  },
  {
    id: 'transporte',
    name: 'Meios de Transporte',
    icon: 'Car',
    items: [
      { id: 'tr-1', name: 'Banco Traseiro do Carro com Vidros Escuros', done: false },
      { id: 'tr-2', name: 'Cabine de Navio / Cruzeiro', done: false },
      { id: 'tr-3', name: 'Capô do Carro em um Mirante', done: false },
      { id: 'tr-4', name: 'Lancha ou Veleiro Privativo', done: false },
      { id: 'tr-5', name: 'Motorhome / Trailer em Viagem', done: false }
    ]
  },
  {
    id: 'extravagante',
    name: 'Extravagante & Ousado',
    icon: 'Sparkles',
    items: [
      { id: 'ex-1', name: 'Motel Temático com Jacuzzi', done: false },
      { id: 'ex-2', name: 'Cobertura de Prédio com Vista Panorâmica', done: false },
      { id: 'ex-3', name: 'Provador de Loja / Lugar Semi-Público', done: false },
      { id: 'ex-4', name: 'Quarto de Hotel 5 Estrelas', done: false },
      { id: 'ex-5', name: 'Suíte com Espelho no Teto e Pole Dance', done: false },
      { id: 'ex-6', name: 'Cabine Privativa de Casa Liberal / Swing', done: false },
      { id: 'ex-7', name: 'Balão de Ar Quente', done: false },
      { id: 'ex-8', name: 'Cabine Telefônica / Lugar Inusitado', done: false },
      { id: 'ex-9', name: 'Cama com Pétalas de Rosas', done: false }
    ]
  },
  {
    id: 'volta-casa',
    name: 'Em Volta da Casa',
    icon: 'Home',
    items: [
      { id: 'vc-1', name: 'Varanda Privativa', done: false },
      { id: 'vc-2', name: 'Banheira Quente / Ofurô Externo', done: false },
      { id: 'vc-3', name: 'Balanço no Quintal', done: false },
      { id: 'vc-4', name: 'Garagem Fechada', done: false },
      { id: 'vc-5', name: 'Trampolim / Jardim à Noite', done: false },
      { id: 'vc-6', name: 'Tábua de Passar / Área de Serviço', done: false }
    ]
  },
  {
    id: 'publico',
    name: 'Público & Adrenalina',
    icon: 'Sparkles',
    items: [
      { id: 'pb-1', name: 'Boate / Camarote Escuro', done: false },
      { id: 'pb-2', name: 'Cinema Vazio na Última Fileira', done: false },
      { id: 'pb-3', name: 'Vestiário Privado / Academia', done: false },
      { id: 'pb-4', name: 'Banheiro de Restaurante / Bar', done: false },
      { id: 'pb-5', name: 'Biblioteca ou Sala Vazia', done: false },
      { id: 'pb-6', name: 'Vinhedo / Mirante Discreto', done: false }
    ]
  },
  {
    id: 'esportes',
    name: 'Áreas Esportivas',
    icon: 'Trees',
    items: [
      { id: 'es-1', name: 'Arquibancada Vazia à Noite', done: false },
      { id: 'es-2', name: 'Campo de Futebol / Gramado', done: false },
      { id: 'es-3', name: 'Campo de Golfe ao Entardecer', done: false },
      { id: 'es-4', name: 'Vestiário do Clube', done: false },
      { id: 'es-5', name: 'Canoa ou Deck do Lago', done: false }
    ]
  }
];

const BASE_IDEAS: IdeaCard[] = [
  {
    id: 'id-1',
    title: 'Chuva de Pétalas & Visor do Carro',
    category: 'Criativo',
    description: 'Cole um bilhetinho escrito "Te amo e te quero hoje" atrás do visor do passageiro no carro, cheio de pétalas. Peça para abaixar o visor e surpreenda!',
    status: 'novas'
  },
  {
    id: 'id-2',
    title: 'Noite dos Sentidos com Venda',
    category: 'Escandalosos',
    description: 'Vende os olhos do parceiro e use 3 estímulos contrastantes: um cubo de gelo, uma respiração quente e uma pena ou tecido de seda.',
    status: 'novas'
  },
  {
    id: 'id-3',
    title: 'Licença para Lingerie',
    category: 'Acessível',
    description: 'Deixe uma caixinha com uma lingerie nova ou um acessório ousado em cima da cama com um bilhete: "Use hoje às 22h no quarto".',
    status: 'novas'
  },
  {
    id: 'id-4',
    title: 'Massagem Tântrica Rápida',
    category: 'Rápido',
    description: '10 minutos de aquecimento com óleo morno e luz vermelha/âmbar no quarto antes de qualquer beijo.',
    status: 'novas'
  },
  {
    id: 'id-5',
    title: 'Jantar às Cegas & Sobremesa no Corpo',
    category: 'Criativo',
    description: 'Vende seu par e sirva morangos, chantilly ou chocolate derretido em pontos estratégicos do corpo.',
    status: 'novas'
  },
  {
    id: 'id-6',
    title: 'Desafio da Roupa Sem Calcinha / Cueca',
    category: 'Escandalosos',
    description: 'Saia para jantar ou tomar um drink sem roupa íntima e avise seu par no ouvido no meio do encontro.',
    status: 'novas'
  },
  {
    id: 'id-7',
    title: 'Check-in Surpresa no Motel Temático',
    category: 'Escandalosos',
    description: 'Reserve uma suíte com hidro ou cadeira erótica e só revele o destino quando estacionar na garagem.',
    status: 'novas'
  },
  {
    id: 'id-8',
    title: 'Jogo do Controle Remoto (Vibrador)',
    category: 'Escandalosos',
    description: 'Use um vibrador controlado por app ou controle remoto enquanto assistem a um filme juntos na sala.',
    status: 'novas'
  },
  {
    id: 'id-9',
    title: 'Playlist & Striptease Cronometrado',
    category: 'Clássico',
    description: 'Escolha 1 música sensual de 3 minutos; quem dança não pode ser tocado até a música terminar.',
    status: 'novas'
  },
  {
    id: 'id-10',
    title: 'Banho à Luz de Velas',
    category: 'Clássico',
    description: 'Apague todas as luzes do banheiro, acenda 3 velas e façam uma lavagem corporal lenta com espuma.',
    status: 'novas'
  },
  {
    id: 'id-11',
    title: 'Cartas de Fantasia Trocadas',
    category: 'Acessível',
    description: 'Cada um escreve 1 fantasia que nunca contou e sorteiam qual delas vão realizar ainda este mês.',
    status: 'novas'
  },
  {
    id: 'id-12',
    title: 'Rapidinha Cronometrada de 7 Minutos',
    category: 'Rápido',
    description: 'Coloquem um alarme de 7 minutos antes de sair de casa — foco total em intensidade sem preliminares longas.',
    status: 'novas'
  },
  {
    id: 'id-13',
    title: 'Roleplay de Primeiro Encontro no Bar',
    category: 'Criativo',
    description: 'Cheguem separados ao mesmo bar, finjam que não se conhecem e conquistem um ao outro do zero.',
    status: 'novas'
  },
  {
    id: 'id-14',
    title: 'Sessão de Fotos Privadas (Com PIN)',
    category: 'Escandalosos',
    description: 'Façam um ensaio sensual caseiro apenas para vocês dois e ativem o PIN discreto no app.',
    status: 'novas'
  },
  {
    id: 'id-15',
    title: 'Noite do "Sim" (30 Minutos)',
    category: 'Criativo',
    description: 'Por 30 minutos, um comanda tudo (dentro dos limites combinados) e o outro só responde "sim".',
    status: 'novas'
  },
  {
    id: 'id-16',
    title: 'Spa de Pés & Massagem Sensual',
    category: 'Acessível',
    description: 'Comece massageando os pés com óleo morno e vá subindo pelas panturrilhas e coxas sem pressa.',
    status: 'novas'
  },
  {
    id: 'id-17',
    title: '11 + 1 = Amor',
    category: 'Criativo',
    description: 'Dê 11 rosas naturais e 1 artificial com o bilhete: "Vou te amar até a última rosa murchar".',
    status: 'novas'
  },
  {
    id: 'id-18',
    title: 'Abraço Quente no Banho',
    category: 'Criativo',
    description: 'Enquanto seu par toma banho, aqueça a toalha ou entre de surpresa com água quente e espuma.',
    status: 'novas'
  },
  {
    id: 'id-19',
    title: 'Amor às Escuras',
    category: 'Acessível',
    description: 'Escreva uma mensagem secreta que brilha no escuro ou deixe um recado surpresa no teto acima da cama.',
    status: 'novas'
  },
  {
    id: 'id-20',
    title: 'Espelho, Espelho Meu',
    category: 'Rápido',
    description: 'Enquanto seu par toma banho, escreva uma frase ousada no espelho embaçado do banheiro.',
    status: 'novas'
  },
  {
    id: 'id-21',
    title: 'Nada na TV',
    category: 'Rápido',
    description: 'Desligue a TV e celulares por uma noite inteira deixando um bilhete na tela: "Hoje o programa somos nós".',
    status: 'novas'
  },
  {
    id: 'id-22',
    title: 'Nunca Termina (Cupons do Amor)',
    category: 'Criativo',
    description: 'Crie vários cupons de papel com desejos (massagem, oral surpresa, escolha da posição) para resgatar quando quiser.',
    status: 'novas'
  },
  {
    id: 'id-23',
    title: 'Busca e Apreensão',
    category: 'Escandalosos',
    description: 'Esconda um presente sensual ou acessório em algum ponto do corpo/quarto e peça para o par revistar até achar.',
    status: 'novas'
  },
  {
    id: 'id-24',
    title: 'Síndrome de Estocolmo',
    category: 'Escandalosos',
    description: 'Combine um jogo consensual de venda e amarração suave onde quem está no comando surpreende com carícias.',
    status: 'novas'
  },
  {
    id: 'id-25',
    title: 'Café da Manhã à Luz de Velas',
    category: 'Escandalosos',
    description: 'Em vez de jantar, acorde mais cedo e faça um café da manhã à luz de velas seguido de sexo matinal.',
    status: 'novas'
  },
  {
    id: 'id-26',
    title: 'Cinema Paradiso Privado',
    category: 'Acessível',
    description: 'Monte um cantinho com almofadas no chão, vinho e filmes quentes para esquentar o clima.',
    status: 'novas'
  },
  {
    id: 'id-27',
    title: 'Mensagem em uma Garrafa',
    category: 'Escandalosos',
    description: 'Coloque um bilhete ousado dentro de uma garrafa/taça ao lado da banheira ou mesa do jantar.',
    status: 'novas'
  },
  {
    id: 'id-28',
    title: 'Votos Sussurrados',
    category: 'Acessível',
    description: 'No meio de uma festa ou jantar com amigos, sussurre no ouvido do par exatamente o que vão fazer ao chegar em casa.',
    status: 'novas'
  }
];

const BASE_MAIS_PROVAVEL: MostLikelyCard[] = [
  // Modo Amigos (Leve & Divertido)
  {
    id: 'mp-a-1',
    mode: 'amigos',
    text: 'Quem tem mais chance de sumir do rolê sem se despedir de ninguém (a famosa saída à francesa)?',
    penalty: 'Tomar 1 gole ou imitar um emoji escolhido pelo grupo',
    points: 20
  },
  {
    id: 'mp-a-2',
    mode: 'amigos',
    text: 'Quem é mais provável de mandar mensagem para o(a) ex às 3h da manhã e se arrepender no dia seguinte?',
    penalty: 'Mostrar a última conversa arquivada ou pagar 1 gole',
    points: 25
  },
  {
    id: 'mp-a-3',
    mode: 'amigos',
    text: 'Quem tem mais chance de gastar todo o salário em comida por aplicativo em uma única semana?',
    penalty: 'Revelar o último pedido no app de delivery',
    points: 20
  },
  {
    id: 'mp-a-4',
    mode: 'amigos',
    text: 'Quem é mais provável de rir em um momento super sério e contaminar todo mundo?',
    penalty: 'Ficar 1 rodada sem poder rir',
    points: 20
  },
  {
    id: 'mp-a-5',
    mode: 'amigos',
    text: 'Quem tem mais chance de se apaixonar por alguém só porque a pessoa foi educada?',
    penalty: 'Contar o último crush aleatório',
    points: 25
  },
  {
    id: 'mp-a-6',
    mode: 'amigos',
    text: 'Quem é mais provável de esquecer o aniversário de alguém importante da roda?',
    penalty: 'Pagar 1 gole e dar um abraço no grupo',
    points: 20
  },
  {
    id: 'mp-a-7',
    mode: 'amigos',
    text: 'Quem tem mais chance de viralizar no TikTok ou Reels fazendo algo completamente sem querer?',
    penalty: 'Fazer uma pose dramática por 5 segundos',
    points: 20
  },
  {
    id: 'mp-a-8',
    mode: 'amigos',
    text: 'Quem é mais provável de dizer "eu não vou beber hoje" e ser o último a ir embora?',
    penalty: 'Tomar 1 gole agora',
    points: 25
  },
  {
    id: 'mp-a-9',
    mode: 'amigos',
    text: 'Quem tem mais chance de cair em um golpe de loja falsa na internet só porque estava barato?',
    penalty: 'Contar a pior compra por impulso que já fez',
    points: 20
  },
  {
    id: 'mp-a-10',
    mode: 'amigos',
    text: 'Quem é mais provável de chegar 1 hora atrasado(a) dizendo "já estou saindo de casa"?',
    penalty: 'Beber 1 gole de água ou drink',
    points: 20
  },
  // Modo Esquenta
  {
    id: 'mp-e-1',
    mode: 'esquenta',
    text: 'Quem tem mais chance de puxar alguém da roda para um beijo escondido ainda hoje?',
    penalty: 'Dar um beijo na bochecha ou pescoço de quem votou',
    points: 35
  },
  {
    id: 'mp-e-2',
    mode: 'esquenta',
    text: 'Quem é mais provável de já ter mandado um nude para a pessoa errada (ou quase)?',
    penalty: 'Contar como foi ou beber 2 goles',
    points: 35
  },
  {
    id: 'mp-e-3',
    mode: 'esquenta',
    text: 'Quem tem mais chance de ficar com alguém só pela química do olhar na festa?',
    penalty: 'Sustentar o olhar com alguém da roda por 10 segundos',
    points: 30
  },
  {
    id: 'mp-e-4',
    mode: 'esquenta',
    text: 'Quem é mais provável de guardar o maior segredo picante desta mesa?',
    penalty: 'Dar uma dica do segredo ou beber 2 goles',
    points: 35
  },
  // Modo Kama (+18)
  {
    id: 'mp-k-1',
    mode: 'kama',
    text: 'Quem tem mais chance de topar um ménage ou experiência nova se o clima da noite esquentar?',
    penalty: 'Revelar uma fantasia ou beber 2 goles',
    points: 50
  },
  {
    id: 'mp-k-2',
    mode: 'kama',
    text: 'Quem é mais provável de dominar completamente na cama e não deixar o par respirar?',
    penalty: 'Executar uma provocação de 10s em alguém da roda',
    points: 50
  },
  {
    id: 'mp-k-3',
    mode: 'kama',
    text: 'Quem tem mais chance de fazer sexo em um lugar público ou arriscado sem medo de ser pego?',
    penalty: 'Escolher um lugar da aba Lugares para marcar como meta',
    points: 50
  },
  {
    id: 'mp-k-4',
    mode: 'kama',
    text: 'Quem é mais provável de propor ir a uma casa de swing ou marcar um ménage ainda este ano?',
    penalty: 'Contar com quem da roda ou qual perfil toparia',
    points: 60,
    isLiberalOrLgbt: true
  },
  {
    id: 'mp-k-5',
    mode: 'esquenta',
    text: 'Quem tem mais cara de curtir ficar só olhando (voyeur) ou gravar o momento com outra pessoa?',
    penalty: 'Beber 1 gole e revelar uma fantasia liberal',
    points: 50,
    isLiberalOrLgbt: true
  },
  {
    id: 'mp-a-x1',
    mode: 'amigos',
    text: 'Quem é mais provável de esquecer o nome da pessoa no meio do encontro?',
    penalty: 'Beber 1 gole',
    points: 20
  },
  {
    id: 'mp-a-x2',
    mode: 'amigos',
    text: 'Quem é mais provável de se apaixonar em 48 horas?',
    penalty: 'Beber 1 gole',
    points: 20
  },
  {
    id: 'mp-a-x3',
    mode: 'amigos',
    text: 'Quem é mais provável de sumir da festa sem avisar ninguém?',
    penalty: 'Beber 1 gole',
    points: 20
  },
  {
    id: 'mp-e-x1',
    mode: 'esquenta',
    text: 'Quem é mais provável de mandar uma mensagem picante no meio do dia só para provocar?',
    penalty: 'Beber 1 gole e dar um elogio ousado a alguém da roda',
    points: 35
  },
  {
    id: 'mp-e-x2',
    mode: 'esquenta',
    text: 'Quem é mais provável de puxar alguém para o canto escuro da festa?',
    penalty: 'Beber 2 goles',
    points: 35
  },
  {
    id: 'mp-e-x3',
    mode: 'esquenta',
    text: 'Quem tem o beijo mais perigoso da roda?',
    penalty: 'Escolher alguém para receber um beijo no pescoço (ou beber 2 goles)',
    points: 40
  },
  {
    id: 'mp-k-x1',
    mode: 'kama',
    text: 'Quem é mais provável de propor usar algemas, venda ou vela quente hoje?',
    penalty: 'Beber 2 goles ou revelar seu fetiche nº 1',
    points: 55
  },
  {
    id: 'mp-k-x2',
    mode: 'kama',
    text: 'Quem é mais provável de aguentar 3 rodadas seguidas na mesma noite sem cansar?',
    penalty: 'Beber 1 shot',
    points: 55
  },
  {
    id: 'mp-k-x3',
    mode: 'kama',
    text: 'Quem é mais provável de fazer dirty talk no ouvido até o par perder a fala?',
    penalty: 'Sussurrar uma frase ousada no ouvido de alguém da roda',
    points: 60
  },
  {
    id: 'mp-k-x4',
    mode: 'kama',
    text: 'Quem é mais provável de topar uma festa liberal, troca de casais ou suruba sem pensar duas vezes?',
    penalty: 'Beber 1 shot e contar qual seria seu limite',
    points: 65,
    isLiberalOrLgbt: true
  }
];

const BASE_PREFERE: PrefereCard[] = [
  // Modo Amigos (Leve & Divertido)
  {
    id: 'pf-a-1',
    mode: 'amigos',
    optionA: 'Nunca mais poder usar o celular depois das 22h',
    optionB: 'Só poder mandar áudio de no mínimo 3 minutos para todo mundo',
    penalty: 'Quem ficar na minoria paga 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-2',
    mode: 'amigos',
    optionA: 'Viajar de graça para qualquer lugar do mundo, mas sem internet',
    optionB: 'Ganhar R$ 5 mil agora, mas ter que dividir com alguém da roda',
    penalty: 'Minoria faz um brinde ou paga 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-3',
    mode: 'amigos',
    optionA: 'Ter que cantar tudo o que fala em voz alta por 1 dia',
    optionB: 'Ter que dançar toda vez que tocar qualquer música na rua',
    penalty: 'Minoria dá uma palhinha de 5 segundos!',
    points: 25
  },
  {
    id: 'pf-a-4',
    mode: 'amigos',
    optionA: 'Comer sua comida favorita todo dia pelo resto da vida',
    optionB: 'Nunca mais poder repetir a mesma refeição na semana',
    penalty: 'Minoria paga 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-5',
    mode: 'amigos',
    optionA: 'Descobrir o que todo mundo realmente pensa de você',
    optionB: 'Todos da roda descobrirem seu histórico de buscas da última semana',
    penalty: 'Minoria responde uma pergunta rápida da maioria!',
    points: 25
  },
  {
    id: 'pf-a-6',
    mode: 'amigos',
    optionA: 'Acordar sempre às 5h da manhã com disposição máxima',
    optionB: 'Poder dormir até a hora que quiser, mas sempre com 10% de preguiça',
    penalty: 'Minoria paga 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-7',
    mode: 'amigos',
    optionA: 'Passar 1 semana acampando no mato com os amigos da roda',
    optionB: 'Passar 1 semana trancado num resort sem poder sair do quarto',
    penalty: 'Minoria escolhe o próximo tema de conversa!',
    points: 20
  },
  {
    id: 'pf-a-8',
    mode: 'amigos',
    optionA: 'Dar um abraço apertado no seu pior inimigo em público',
    optionB: 'Mandar um "oi, sumido(a)" agora para o último contato do WhatsApp',
    penalty: 'Minoria paga 1 gole!',
    points: 25
  },
  // Modo Esquenta
  {
    id: 'pf-e-1',
    mode: 'esquenta',
    optionA: 'Beijo lento de cinema com pegada no pescoço',
    optionB: 'Sussurro provocante no ouvido com mordida leve',
    penalty: 'Minoria demonstra na mão ou pescoço de alguém (se houver clima)!',
    points: 35
  },
  {
    id: 'pf-e-2',
    mode: 'esquenta',
    optionA: 'Uma noite inteira com luzes apagadas e venda nos olhos',
    optionB: 'Uma noite inteira de frente para um espelho grande',
    penalty: 'Minoria bebe 1 gole e justifica a escolha!',
    points: 35
  },
  {
    id: 'pf-e-3',
    mode: 'esquenta',
    optionA: 'Receber massagem com óleo quente sem pressa',
    optionB: 'Ir direto para o ataque na parede da sala',
    penalty: 'Minoria paga 1 gole!',
    points: 30
  },
  // Modo Kama (+18)
  {
    id: 'pf-k-1',
    mode: 'kama',
    optionA: 'Dominar completamente e ditar cada movimento da noite',
    optionB: 'Ficar vendado(a) e entregue sem saber onde vai ser o próximo toque',
    penalty: 'Minoria cumpre um desafio rápido escolhido pela maioria!',
    points: 50
  },
  {
    id: 'pf-k-2',
    mode: 'kama',
    optionA: 'Sexo demorado e intenso na cama com preliminares longas',
    optionB: 'Rapidinha eletrizante em um lugar proibido ou arriscado',
    penalty: 'Minoria bebe 2 goles!',
    points: 50
  },
  {
    id: 'pf-k-3',
    mode: 'kama',
    optionA: 'Ménage Feminino (MFF) com duas mulheres e um homem',
    optionB: 'Ménage Masculino (MMF) com dois homens e uma mulher',
    penalty: 'Minoria bebe 2 goles!',
    points: 60,
    isLiberalOrLgbt: true
  },
  {
    id: 'pf-k-4',
    mode: 'kama',
    optionA: 'Troca de casais (Swing) no mesmo quarto assistindo tudo',
    optionB: 'Suruba / festa liberal com várias pessoas sem rótulos',
    penalty: 'Minoria paga prenda!',
    points: 60,
    isLiberalOrLgbt: true
  },
  {
    id: 'pf-a-x1',
    mode: 'amigos',
    optionA: 'Viajar de graça o ano inteiro sem internet',
    optionB: 'Ganhar um jantar de luxo toda semana na sua cidade',
    penalty: 'Minoria bebe 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-x2',
    mode: 'amigos',
    optionA: 'Descobrir o que todo mundo pensa de você',
    optionB: 'Nunca mais passar vergonha em público',
    penalty: 'Minoria bebe 1 gole!',
    points: 20
  },
  {
    id: 'pf-e-x1',
    mode: 'esquenta',
    optionA: 'Receber uma massagem erótica de 30 minutos com óleo quente',
    optionB: 'Fazer um striptease privado com a música que você escolher',
    penalty: 'Minoria bebe 2 goles!',
    points: 35
  },
  {
    id: 'pf-e-x2',
    mode: 'esquenta',
    optionA: 'Encontro surpresa em um motel temático com jacuzzi',
    optionB: 'Noite romântica em uma praia deserta sob as estrelas',
    penalty: 'Minoria bebe 2 goles!',
    points: 35
  },
  {
    id: 'pf-e-x3',
    mode: 'esquenta',
    optionA: 'Trocar mensagens picantes o dia inteiro antes de se ver',
    optionB: 'Chegar sem avisar e partir direto para o beijo na porta',
    penalty: 'Minoria bebe 1 gole!',
    points: 35
  },
  {
    id: 'pf-k-x1',
    mode: 'kama',
    optionA: 'Ficar vendado(a) e algemado(a) recebendo tudo de surpresa',
    optionB: 'Ter o controle total comandando cada movimento do par',
    penalty: 'Minoria bebe 2 goles!',
    points: 55
  },
  {
    id: 'pf-k-x2',
    mode: 'kama',
    optionA: 'Sexo oral demorado até chegar lá',
    optionB: 'Penetração intensa em frente ao espelho grande',
    penalty: 'Minoria bebe 2 goles!',
    points: 55
  },
  {
    id: 'pf-k-x3',
    mode: 'kama',
    optionA: 'Experimentar vela quente (wax play) e tapas ritmados',
    optionB: 'Experimentar roleplay completo de desconhecidos no hotel',
    penalty: 'Minoria paga prenda!',
    points: 60
  },
  {
    id: 'pf-k-x4',
    mode: 'kama',
    optionA: 'Assistir ao seu par em cena quente (voyeur/cuckold)',
    optionB: 'Ser o centro das atenções em um ménage sincronizado',
    penalty: 'Minoria bebe 1 shot!',
    points: 65,
    isLiberalOrLgbt: true
  },
  // Mais dilemas Você Prefere (Amigos / Esquenta / Kama)
  {
    id: 'pf-a-x3',
    mode: 'amigos',
    optionA: 'Ter o histórico de mensagens lido em voz alta',
    optionB: 'Mostrar as 5 últimas fotos da galeria agora',
    penalty: 'Minoria bebe 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-x4',
    mode: 'amigos',
    optionA: 'Ficar sem celular por 1 mês inteiro',
    optionB: 'Ficar sem música e séries por 3 meses',
    penalty: 'Minoria bebe 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-x5',
    mode: 'amigos',
    optionA: 'Viajar para a praia com a roda toda no feriado',
    optionB: 'Fazer um churrasco open bar na cobertura com música alta',
    penalty: 'Minoria bebe 1 gole!',
    points: 20
  },
  {
    id: 'pf-a-x6',
    mode: 'amigos',
    optionA: 'Beijar o crush antigo da escola hoje',
    optionB: 'Mandar um "oi sumido(a)" para um ex aleatório',
    penalty: 'Minoria bebe 2 goles!',
    points: 25
  },
  {
    id: 'pf-e-x4',
    mode: 'esquenta',
    optionA: 'Beijo lento no pescoço com mãos firmes na cintura',
    optionB: 'Beijo intenso na parede sem perder o fôlego',
    penalty: 'Minoria bebe 1 gole!',
    points: 35
  },
  {
    id: 'pf-e-x5',
    mode: 'esquenta',
    optionA: 'Fazer amor com música sensual alta e luz vermelha',
    optionB: 'Silêncio total ouvindo só a respiração e sussurros',
    penalty: 'Minoria bebe 1 gole!',
    points: 35
  },
  {
    id: 'pf-e-x6',
    mode: 'esquenta',
    optionA: 'Receber um banho quente cheio de espuma e carícias',
    optionB: 'Receber óleo quente e massagem lenta na cama',
    penalty: 'Minoria bebe 2 goles!',
    points: 40
  },
  {
    id: 'pf-e-x7',
    mode: 'esquenta',
    optionA: 'Provocar o par em público por baixo da mesa',
    optionB: 'Fugir no meio da festa para 10 minutos escondidos no carro',
    penalty: 'Minoria bebe 2 goles!',
    points: 40
  },
  {
    id: 'pf-k-x5',
    mode: 'kama',
    optionA: 'Usar venda nos olhos e gelo/calor pelo corpo todo',
    optionB: 'Usar algemas e receber ordens no ouvido (dirty talk)',
    penalty: 'Minoria bebe 2 goles!',
    points: 55
  },
  {
    id: 'pf-k-x6',
    mode: 'kama',
    optionA: 'Sexo matinal lento sem sair debaixo das cobertas',
    optionB: 'Sexo intenso de madrugada sem hora para parar',
    penalty: 'Minoria bebe 2 goles!',
    points: 55
  },
  {
    id: 'pf-k-x7',
    mode: 'kama',
    optionA: 'Experimentar fetiche por pés (podolatria / footjob)',
    optionB: 'Experimentar spanking (tapas ritmados) e pegada forte',
    penalty: 'Minoria paga prenda!',
    points: 60
  },
  {
    id: 'pf-k-x8',
    mode: 'kama',
    optionA: 'Inverter os papéis na cama (ativo ↔ passivo)',
    optionB: 'Usar vibrador e acessórios juntos na mesma noite',
    penalty: 'Minoria bebe 1 shot!',
    points: 60
  },
  {
    id: 'pf-k-x9',
    mode: 'kama',
    optionA: 'Passar uma noite inteira em uma casa de swing observando e curtindo',
    optionB: 'Convidar um casal amigo para um jogo +18 sem limites em casa',
    penalty: 'Minoria bebe 1 shot!',
    points: 65,
    isLiberalOrLgbt: true
  }
];

const BASE_PRENDAS: Record<'amigos' | 'esquenta' | 'kama', string[]> = {
  amigos: [
    'Falar com sotaque diferente (francês, português ou novela mexicana) até a sua próxima vez.',
    'Imitar o jeito de andar ou falar de Pessoa A por 20 segundos.',
    'Mandar um áudio dramático de novela para o grupo (ou ler em voz alta) declarando amor eterno a um objeto da sala.',
    'Fazer 10 agachamentos enquanto elogia sinceramente cada pessoa da roda.',
    'Ficar sem poder rir nem sorrir durante toda a próxima rodada — se rir, paga mais 1 gole.',
    'Improvisar uma dancinha de 15 segundos sem música no meio da roda.',
    'Contar o maior mico recente que pagou em público sem omitir detalhes.',
    'Falar só rimando até chegar a sua próxima vez.',
    'Deixar Pessoa A escolher um apelido engraçado para você usar pelo resto do jogo.',
    'Fazer uma pose de estátua dramática e segurar por 30 segundos enquanto a roda tenta te fazer rir.',
    'Cantar o refrão de uma música brega com toda emoção olhando nos olhos de Pessoa A.',
    'Fazer uma propaganda de TV de 20 segundos tentando vender um sapato ou copo da mesa.',
    'Trocar de lugar na roda com Pessoa A andando em câmera lenta.',
    'Dar um discurso de vencedor do Oscar agradecendo à roda por 20 segundos.',
    'Fazer mímica de um filme famoso até alguém da roda acertar.'
  ],
  esquenta: [
    'Dar um beijo lento e demorado no pescoço de Pessoa A por 15 segundos.',
    'Sussurrar no ouvido de Pessoa A algo ousado que você tem vontade de fazer hoje.',
    'Fazer uma massagem provocante nos ombros e nuca de Pessoa A por 30 segundos.',
    'Tirar uma peça de roupa ou acessório (relógio, blusa, sapato ou meia) à sua escolha.',
    'Olhar fixamente nos olhos de Pessoa A a 5 cm de distância por 20 segundos sem desviar.',
    'Dar 3 beijos lentos começando pelo ombro de Pessoa A até chegar perto da boca.',
    'Sentar no colo de Pessoa A durante toda a próxima rodada.',
    'Passar a ponta dos dedos suavemente pelo rosto, lábios e pescoço de Pessoa A com os olhos fechados.',
    'Dar uma mordidinha leve no lóbulo da orelha de Pessoa A e sussurrar um elogio quente.',
    'Deixar Pessoa A vendar seus olhos e te dar um beijo surpresa onde escolher.',
    'Dançar coladinho(a) em Pessoa A por 20 segundos em ritmo bem lento.',
    'Beijar a parte interna do pulso e subir beijando o braço de Pessoa A devagar.',
    'Escolher uma música sensual e provocar Pessoa A olhando nos olhos por 15 segundos.',
    'Deixar Pessoa A dar um tapa leve e consentido ou uma pegada firme na sua cintura.',
    'Falar em voz baixa qual parte do corpo de Pessoa A mais te atrai hoje e beijar perto dela.'
  ],
  kama: [
    'Tirar uma peça de roupa imediatamente e permanecer assim pelas próximas 2 rodadas.',
    'Fazer um beijo de cinema intenso em Pessoa A usando as mãos na nuca e na cintura por 20 segundos.',
    'Deixar Pessoa A conduzir suas mãos por onde quiser no corpo dela por 30 segundos.',
    'Dar beijos lentos descendo do pescoço até a clavícula e colo de Pessoa A.',
    'Ficar de olhos vendados enquanto Pessoa A provoca seu pescoço e orelha por 30 segundos.',
    'Sussurrar detalhadamente no ouvido de Pessoa A uma fantasia +18 que você quer realizar.',
    'Fazer um striptease lento de 20 segundos tirando uma peça para Pessoa A.',
    'Receber ou dar uma massagem quente nas coxas internas de Pessoa A por 30 segundos.',
    'Deixar Pessoa A escolher uma posição do catálogo para vocês testarem ainda hoje.',
    'Beijar Pessoa A sem poder usar as mãos durante 20 segundos (mãos para trás).',
    'Obedecer a um comando ousado e consensual de Pessoa A pelos próximos 30 segundos.',
    'Passar gelo ou soprar ar quente suavemente no pescoço e nuca de Pessoa A.',
    'Trocar de papel: na próxima rodada, Pessoa A escolhe diretamente o desafio que você vai cumprir.',
    'Dar 5 beijos lentos em lugares diferentes escolhidos por Pessoa A.',
    'Encostar o corpo inteiro em Pessoa A e manter contato físico contínuo até o fim da próxima rodada.'
  ]
};

// Catálogo completo = base + conteúdo extra anti-repetição (18/12/2026)
export const INITIAL_CHALLENGES: Challenge[] = [...BASE_CHALLENGES, ...EXTRA_CHALLENGES, ...EXTRA2_EU_NUNCA, ...EXTRA3_FORMACOES, ...EXTRA4_SOLO, ...EXTRA4_DISTANCIA, ...EXTRA5_SOLO, ...EXTRA5_DISTANCIA, ...EXTRA7_AMIGOS, ...EXTRA8_ESQUENTA, ...EXTRA9_CASAL, ...EXTRA9_DISTANCIA2, ...EXTRA9_GRUPO, ...EXTRA9_MENAGE, ...EXTRA9_TROCA, ...EXTRA9_SOLO3];
export const INITIAL_IDEAS: IdeaCard[] = [...BASE_IDEAS, ...EXTRA_IDEAS, ...EXTRA4_IDEIAS, ...EXTRA5_IDEIAS];
export const INITIAL_MAIS_PROVAVEL: MostLikelyCard[] = [...BASE_MAIS_PROVAVEL, ...EXTRA_MAIS_PROVAVEL, ...EXTRA2_MAIS_PROVAVEL, ...EXTRA4_MAIS_PROVAVEL];
export const INITIAL_PREFERE: PrefereCard[] = [...BASE_PREFERE, ...EXTRA_PREFERE, ...EXTRA2_PREFERE, ...EXTRA4_PREFERE];
export const INITIAL_PRENDAS: Record<'amigos' | 'esquenta' | 'kama', string[]> = {
  amigos: [...BASE_PRENDAS.amigos, ...EXTRA_PRENDAS.amigos],
  esquenta: [...BASE_PRENDAS.esquenta, ...EXTRA_PRENDAS.esquenta],
  kama: [...BASE_PRENDAS.kama, ...EXTRA_PRENDAS.kama],
};
