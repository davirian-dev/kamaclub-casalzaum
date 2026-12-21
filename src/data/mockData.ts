import { Position, PlaceCategory, Challenge, IdeaCard, MostLikelyCard, PrefereCard, FetishItem } from '../types';
import { EXTRA_CHALLENGES, EXTRA_MAIS_PROVAVEL, EXTRA_PREFERE, EXTRA_IDEAS, EXTRA_PRENDAS } from './extraContent';
import { EXTRA2_EU_NUNCA, EXTRA2_MAIS_PROVAVEL, EXTRA2_PREFERE } from './extraContent2';
import { EXTRA3_FORMACOES } from './extraContent3';
import { EXTRA_POSITIONS } from './extraPositions';
import { GROUP_POSITIONS } from './groupPositions';
import { SCRIBD_POSITIONS } from './scribdPositions';
import { DONA_POSITIONS } from './donaPositions';
import { METRO_POSITIONS } from './metroPositions';
import { METRO2_POSITIONS } from './metro2Positions';
import { EXTRA5_SOLO, EXTRA5_DISTANCIA, EXTRA5_IDEIAS } from './extraContent5';
import { EXTRA4_SOLO, EXTRA4_DISTANCIA, EXTRA4_IDEIAS, EXTRA4_MAIS_PROVAVEL, EXTRA4_PREFERE } from './extraContent4';
import { EXTRA7_AMIGOS } from './extraContent7';
import { EXTRA8_ESQUENTA } from './extraContent8';

const BASE_POSITIONS: Position[] = [
  {
    id: 'abraco-do-sol',
    title: 'O Abraço do Sol',
    subtitle: 'Foco: Intimidade Máxima & Contato Visual',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Contato Pele com Pele e Olhar Fixo',
    rating: 5,
    illustrationUrl: '/assets/art/art-abraco-sol.webp',
    description: 'Uma posição que une proximidade física e emocional absoluta, permitindo carícias na nuca, beijos no pescoço e ritmo controlado.',
    instructions: [
      'Ambos sentam-se de frente, um no colo do outro com pernas entrelaçadas.',
      'Abram os braços para um abraço firme e mantenham contato visual próximo.',
      'O parceiro de cima controla a altura e profundidade através de pequenos movimentos circulares da bacia.'
    ],
    comfortTip: 'Coloquem uma almofada firme sob o parceiro na base para reduzir o esforço lombar e facilitar o ritmo.',
    activeTip: 'Sustente a cintura e os quadris com firmeza para guiar a cadência sem cansar as pernas.',
    passiveTip: 'Apoie o peito e solte o peso dos ombros, sincronizando a respiração com os movimentos.',
    versatileTip: 'Invertam a inclinação do tronco para alternar quem conduz a pressão e os beijos.',
    isVip: true
  },
  {
    id: '69-original',
    title: '69 Original',
    subtitle: 'Vocês dois ficarão bem ocupados.',
    category: 'oral',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Estímulo Oral Simultâneo',
    rating: 5,
    illustrationUrl: '/assets/art/art-versatil-69-transicao.webp',
    description: 'Esse clássico não deve ser subestimado. O homem fica em baixo para que o peso do seu corpo não impeça a mulher de desfrutar dessa posição. Assim, vocês dois podem se mover e estimular um ao outro oralmente, ao mesmo tempo.',
    instructions: [
      'Um deita de costas com a cabeça virada para os pés do outro.',
      'O segundo parceiro posiciona-se por cima, invertido, encaixando confortavelmente a boca na intimidade do parceiro.',
      'Usem as mãos livres para carícias extras nas coxas e nádegas.'
    ],
    comfortTip: 'Use travesseiros sob a cabeça e pescoço de quem está embaixo para evitar cansaço cervical.',
    activeTip: 'Controle o peso do corpo sobre os joelhos para não pressionar quem está embaixo.',
    passiveTip: 'Relaxe o quadril e guie suavemente a velocidade dos movimentos.',
    versatileTip: 'Variação em conchinha lateral de lado se quiserem zero sustentação de peso.',
    isVip: true
  },
  {
    id: 'amazona',
    title: 'Amazona',
    subtitle: 'De joelhos sobre ele, ela dita o ritmo',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Estímulo Clitoriano & Ritmo Feminino',
    rating: 5,
    illustrationUrl: '/assets/art/art-cowgirl-front.webp',
    description: 'Ela fica de joelhos sobre o parceiro deitado, inclinada para a frente com as mãos apoiadas, ditando o ritmo e a profundidade com total liberdade.',
    instructions: [
      'Ele deita de costas com as pernas estendidas.',
      'Ela fica de joelhos sobre ele, inclinada para a frente com as mãos apoiadas.',
      'Ela controla profundidade e ritmo com o movimento dos quadris.'
    ],
    comfortTip: 'O homem pode segurar as coxas dela para aliviar o peso dos joelhos.',
    activeTip: 'Aproveite o controle total para ditar o ritmo exato que mais dá prazer.',
    passiveTip: 'Acaricie a cintura, seios e coxas da parceira enquanto desfruta do visual.',
    isVip: false
  },
  {
    id: 'arco',
    title: 'Arco',
    subtitle: 'Roma não foi construída em um dia, flexibilidade e entrega.',
    category: 'acrobaticas',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Curvatura Lombar & Penetração Íngreme',
    rating: 5,
    illustrationUrl: '/assets/art/art-acrobatic.webp',
    description: 'Uma posição que exige flexibilidade e recompensa com uma sensação de profundidade e êxtase incomparáveis.',
    instructions: [
      'A mulher apoia os ombros na cama e eleva o quadril formando um arco firme.',
      'O parceiro ajoelha-se entre as pernas e penetra segurando firme na bacia.',
      'O ângulo acentuado proporciona contato direto com o ponto G.'
    ],
    comfortTip: 'Coloquem dois travesseiros altos sob a lombar para sustentar o arco sem fadiga.',
    activeTip: 'Mantenha passadas firmes e cadenciadas, sincronizadas com a respiração.',
    passiveTip: 'Concentre-se em relaxar a musculatura pélvica e respirar fundo.',
    isVip: true
  },
  {
    id: 'avanco',
    title: 'Avanço',
    subtitle: 'O homem deve apoiar a mulher se ela cansar.',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Ângulo Profundo & Estabilidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-lunge-advance.webp',
    description: 'Uma perna fica esticada e a outra dobrada em avanço, abrindo o canal pélvico para um contato visceral e confortável.',
    instructions: [
      'Deitada de costas, a mulher flexiona uma perna para o lado.',
      'O parceiro encaixa-se diagonalmente entre as pernas com apoio dos cotovelos.',
      'Movimentos lentos e profundos com pressão constante.'
    ],
    comfortTip: 'Uma almofada sob o joelho flexionado evita pressão na articulação.',
    activeTip: 'Use o peso do tronco para estabilizar sem esmagar.',
    passiveTip: 'Abrace a perna de apoio ou as costas do parceiro.',
    isVip: true
  },
  {
    id: 'bailarina',
    title: 'Bailarina',
    subtitle: 'Se você sentir dormência, basta trocar a perna de apoio.',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Adrenalina, Paixão & Contato em Pé',
    rating: 5,
    illustrationUrl: '/assets/art/art-standing-front.webp',
    description: 'Perfeita para momentos de desejo impulsivo na parede, no corredor ou no closet.',
    instructions: [
      'Ambos de pé; a mulher eleva uma das pernas envolvendo o quadril do parceiro.',
      'O parceiro sustenta a coxa com uma das mãos e abraça as costas dela com a outra.',
      'Apoiem as costas em uma parede para firmeza total.'
    ],
    comfortTip: 'Usem a parede firme como apoio para não perder o equilíbrio.',
    activeTip: 'Mantenha os joelhos semiflexionados para absorver o impacto.',
    passiveTip: 'Entrelace os braços no pescoço do parceiro para dividir o peso.',
    isVip: true
  },
  {
    id: 'bambole',
    title: 'Bambolê',
    subtitle: 'Certifique-se de ter bastante espaço ao redor.',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Em Pé',
    focus: 'Movimentos Circulares Pélvicos',
    rating: 5,
    illustrationUrl: '/assets/art/art-bambole-sway.webp',
    description: 'De pé e de frente, os quadris giram em círculos contínuos como em uma dança sensual, sem vai e vem reto.',
    instructions: [
      'Fiquem de pé, de frente e bem próximos, com apoio numa parede ou móvel firme se precisar.',
      'Encaixem e iniciem giros sincronizados da bacia, horário e anti-horário.',
      'A estimulação circular é contínua; segurem a cintura um do outro.'
    ],
    comfortTip: 'Reduzam a velocidade: o segredo do bambolê é o atrito lento e não a rapidez.',
    activeTip: 'Acompanhe o giro da parceira mantendo a base firme.',
    passiveTip: 'Comande a rotação e a intensidade dos círculos.',
    isVip: false
  },
  {
    id: 'bebedouro',
    title: 'Adoração na Cama',
    subtitle: 'Adoração lenta, de frente um para o outro',
    aliases: 'bebedouro 68 dela oral nela',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Leve',
    location: 'Cama',
    focus: 'Sexo Oral Feminino Focado',
    rating: 5,
    illustrationUrl: '/assets/art/art-worship-bed.webp',
    description: 'Sentados de frente na cama, um adora o outro com beijos nas mãos, no pescoço e descendo devagar para o sexo oral prolongado, sem pressa.',
    instructions: [
      'Sentem-se de frente na cama, pernas entrelaçadas ou estendidas.',
      'Um beija as mãos, os braços e o pescoço do outro sem pressa.',
      'Desça devagar para o oral, mantendo contato visual e carícias.'
    ],
    comfortTip: 'Coloque um travesseiro macio sob os joelhos do parceiro no chão.',
    activeTip: 'Varie entre toques suaves com a ponta da língua e sucção compassada.',
    passiveTip: 'Puxe os cabelos do parceiro levemente para ditar o ritmo.',
    isVip: false
  },
  {
    id: 'bruto',
    title: 'Bruto',
    subtitle: 'Venda nos olhos e pegada firme',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Pegada Firme & Dominação Consensual',
    rating: 5,
    illustrationUrl: '/assets/art/art-blindfold-kiss.webp',
    description: 'Intensidade com venda nos olhos: pegada firme, beijo guiado pelo tato e atrito vigoroso, sempre com palavra de segurança combinada.',
    instructions: [
      'Combinem a palavra de segurança antes de começar.',
      'Um venda os olhos do outro e guia tudo pelo tato e pela voz.',
      'Pegada firme nos cabelos e quadris, sempre checando o consentimento.'
    ],
    comfortTip: 'Sincronizem a força para que o atrito não cause desconforto na pele.',
    activeTip: 'Puxe-a contra seu corpo mantendo pressão constante.',
    passiveTip: 'Apoie as mãos no peito dele e entregue-se ao ritmo acelerado.',
    isVip: true
  },
  {
    id: 'cachorrinho',
    title: 'Cachorrinho',
    subtitle: 'O preferido pelos mamíferos desde o início dos tempos.',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Penetração Traseira & Estímulo G',
    rating: 5,
    illustrationUrl: '/assets/art/art-duplo-paralelo-swing.webp',
    illustrationCrop: 'left-half',
    description: 'A mais famosa e praticada posição por trás. Permite penetração profunda com carícias simultâneas em todo o corpo.',
    instructions: [
      'A mulher fica de quatro na cama, joelhos na largura dos ombros e antebraços apoiados no colchão ou num travesseiro firme, com o quadril elevado.',
      'O parceiro ajoelha-se atrás segurando firme na cintura ou quadris.',
      'A mão livre pode alcançar o clitóris para orgasmo duplo.'
    ],
    comfortTip: 'Apoiar os antebraços no colchão alivia a pressão nos punhos.',
    activeTip: 'Ajuste a inclinação do quadril dela para encontrar o ângulo ideal.',
    passiveTip: 'Arqueie levemente as costas para facilitar o encaixe.',
    isVip: false
  },
  {
    id: 'cachorrinho-sentado',
    title: 'Abraço Ajoelhado por Trás',
    subtitle: 'De joelhos, colados e abraçados',
    aliases: 'cachorrinho sentado',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Abraço por Trás & Intimidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-spooning-recline.webp',
    description: 'Ambos de joelhos no mesmo sentido, quem está atrás abraça a cintura e o peito do par, com encaixe colado e ritmo conjunto.',
    instructions: [
      'Quem recebe ajoelha-se com as pernas levemente abertas.',
      'O par ajoelha atrás, abraçando a cintura e colando o peito às costas.',
      'O ritmo vem do balanço conjunto dos quadris, sem soltar o abraço.'
    ],
    comfortTip: 'Um travesseiro sob os joelhos evita desconforto.',
    activeTip: 'Abrace firme a cintura dela e ajude na elevação do quadril.',
    passiveTip: 'Incline a cabeça para trás no ombro dele para receber beijos no pescoço.',
    isVip: true
  },
  {
    id: 'carrinho-de-mao',
    title: 'Carrinho de Mão',
    subtitle: 'Não pense duas vezes sobre isso, se a parceira tiver força nos braços.',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Desafio Físico & Prazer Explosivo',
    rating: 5,
    illustrationUrl: '/assets/art/art-wheelbarrow-yoga.webp',
    description: 'Uma posição visualmente arrebatadora onde a mulher apoia as mãos na cama e o parceiro segura suas pernas no ar.',
    instructions: [
      'A mulher apoia as palmas das mãos firmes na cama.',
      'O parceiro de pé na beirada da cama levanta as pernas dela na altura da cintura.',
      'Ele penetra segurando as coxas ou tornozelos com passadas vigorosas.'
    ],
    comfortTip: 'Pratiquem na beirada da cama para ela poder apoiar o tronco se cansar.',
    activeTip: 'Sustente o peso dela com as pernas firmes e coluna ereta.',
    passiveTip: 'Mantenha os braços esticados e abdômen contraído.',
    isVip: true
  },
  {
    id: 'conchinha',
    title: 'Conchinha',
    subtitle: 'Com certeza, será uma das suas posições mais acolhedoras.',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Leve',
    location: 'Cama',
    focus: 'Preguiça Gostosa & Relaxamento',
    rating: 5,
    illustrationUrl: '/assets/art/art-passivo-acolhido-lado.webp',
    description: 'Perfeita para manhãs preguiçosas ou noites cansativas. Zero esforço físico, carinho total e penetração suave.',
    instructions: [
      'Ambos deitam-se de lado virados para a mesma direção.',
      'A mulher flexiona levemente os joelhos e o homem encaixa por trás.',
      'O braço dele envolve o corpo dela com a mão livre nos seios ou clitóris.'
    ],
    comfortTip: 'Um travesseiro entre as pernas da mulher melhora o alinhamento pélvico.',
    activeTip: 'Mantenha movimentos calmos e beijos lentos na nuca.',
    passiveTip: 'Encaixe o quadril para trás e relaxe completamente.',
    isVip: false
  },
  {
    id: 'cruz',
    title: 'Carregada de Frente',
    subtitle: 'Em pé, carregada de frente',
    aliases: 'cruz carregada em pe',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Corpos Perpendiculares em 90 Graus',
    rating: 5,
    illustrationUrl: '/assets/art/art-star-cross.webp',
    description: 'Em pé, um carrega o outro de frente com as pernas enroladas na cintura, apoiando-se na parede para equilíbrio e ritmo.',
    instructions: [
      'De frente um para o outro, ela enrola as pernas na cintura dele.',
      'Ele sustenta o peso segurando as coxas e apoia as costas dela na parede.',
      'O ritmo é curto e firme, com beijos e contato visual.'
    ],
    comfortTip: 'Usar travesseiros sob as costas dela para nivelar a altura.',
    activeTip: 'Deslize com movimentos laterais em vez de frontais.',
    passiveTip: 'Apoie a perna de cima sobre o quadril dele.',
    isVip: true
  },
  {
    id: 'danca-do-colo',
    title: 'Dança do Colo',
    subtitle: 'As preliminares podem ser muito excitantes.',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Sofá',
    focus: 'Sensualidade, Preliminares & Dança',
    rating: 5,
    illustrationUrl: '/assets/art/art-chair-lap.webp',
    description: 'No sofá ou na cadeira, a mulher senta de frente no colo dele e dança ao som da música ambiente antes de permitir o encaixe.',
    instructions: [
      'O parceiro senta-se no sofá ou cadeira confortável.',
      'A parceira monta no colo de lingerie ou despida, roçando o corpo com lentidão.',
      'Após o esquenta, a penetração ocorre sentados com abraço apertado.'
    ],
    comfortTip: 'Mantenha a música ambiente sensual ligada para ditar a cadência.',
    activeTip: 'Aperte a cintura dela e deixe-a comandar o atrito.',
    passiveTip: 'Rebole suavemente usando o peso do corpo a seu favor.',
    isVip: false
  },
  {
    id: 'de-joelhos',
    title: 'De Joelhos',
    subtitle: 'Teste os seus limites. Vocês terão algo inesquecível.',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Ambos de Joelhos Face a Face',
    rating: 5,
    illustrationUrl: '/assets/art/art-kneeling-hug.webp',
    description: 'Ambos ficam ajoelhados de frente um para o outro, unindo o peito e mantendo contato visual direto e respiração ofegante.',
    instructions: [
      'Homem e mulher ficam de joelhos na cama frente a frente.',
      'Ela envolve o quadril dele com as pernas ou apoia os joelhos na cama.',
      'Abraço firme e ritmo sincronizado de avanço e recuo.'
    ],
    comfortTip: 'Almofadas sob os joelhos de ambos evitam incômodo nas patelas.',
    activeTip: 'Segure-a firme pelos ombros ou cintura para não perder o equilíbrio.',
    passiveTip: 'Abrace o pescoço dele e olhe nos olhos.',
    isVip: true
  },
  {
    id: 'dominador',
    title: 'Dominador',
    subtitle: 'Nada de gracinhas. Ou vocês dois podem se perder no prazer.',
    category: 'controle',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Controle de Ritmo & Dominação Macia',
    rating: 5,
    illustrationUrl: '/assets/art/art-shibari-seated.webp',
    description: 'Para quem aprecia sentir o parceiro segurando os punhos ou conduzindo a velocidade com segurança e cumplicidade.',
    instructions: [
      'Ela deita de costas com os braços erguidos acima da cabeça.',
      'O parceiro segura os pulsos dela suavemente contra o colchão.',
      'Ele dita o ritmo com passadas lentas e beijos dominantes.'
    ],
    comfortTip: 'Nunca aperte os pulsos com força excessiva: a pegada deve ser firme e excitante, sem dor.',
    activeTip: 'Alterne entre momentos de contenção e carícias livres no rosto.',
    passiveTip: 'Entregue o controle e foque nas sensações do corpo.',
    isVip: true
  },
  {
    id: 'flor-de-lotus',
    title: 'Flor de Lótus',
    subtitle: 'O máximo de intimidade. Vale a pena.',
    category: 'profundidade',
    complexity: 'Avançado',
    intensity: 'Média',
    location: 'Chão / Tapete',
    focus: 'Conexão Tântrica & Respiração Sincronizada',
    rating: 5,
    illustrationUrl: '/assets/art/art-lotus.webp',
    description: 'Consagrada pelo Kama Sutra tradicional, essa postura promove a fusão espiritual e física através do abraço sentado.',
    instructions: [
      'O homem senta-se de pernas cruzadas no estilo lótus.',
      'A mulher senta-se em seu colo, entrelaçando as pernas em suas costas.',
      'Ambos respiram juntos enquanto ela conduz micro-movimentos de fricção.'
    ],
    comfortTip: 'Apoiem as costas em almofadas contra a parede se precisarem de descanso.',
    activeTip: 'Mantenha a coluna reta e faça pequenas pulsações pélvicas.',
    passiveTip: 'Abrace com carinho e solte o peso dos ombros.',
    isVip: true
  },
  {
    id: 'frango-assado',
    title: 'Frango Assado',
    subtitle: 'Não se preocupe, não é uma jiboia. Sinta a profundidade.',
    category: 'profundidade',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Pernas Elevadas Seguradas & Ponto G',
    rating: 5,
    illustrationUrl: '/assets/art/art-legs-on-shoulders.webp',
    description: 'A mulher deita de costas com as pernas bem elevadas e ele, sentado de frente, segura as pernas dela ajustando o ângulo para o encaixe mais profundo.',
    instructions: [
      'A mulher deita de costas e eleva ambas as pernas.',
      'O homem senta de frente segurando as pernas elevadas dela e ajusta o ângulo com as mãos.',
      'A pélvis dela fica exposta em um ângulo reto perfeito.'
    ],
    comfortTip: 'Travesseiro alto sob o bumbum dela eleva o quadril e elimina pressão nas costas.',
    activeTip: 'Segure firme nas coxas dela para guiar com segurança.',
    passiveTip: 'Deixe as pernas relaxadas sobre os ombros dele.',
    isVip: true
  },
  {
    id: 'garganta-profunda',
    title: 'Garganta Profunda',
    subtitle: 'Vá com calma. Confirme se ambos estão no mesmo clima.',
    category: 'oral',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Estímulo Oral Masculino Profundo',
    rating: 5,
    illustrationUrl: '/assets/art/art-oral-lying.webp',
    description: 'Na beirada da cama, a mulher posiciona a cabeça para trás facilitando o relaxamento da garganta e eliminando o reflexo de vômito.',
    instructions: [
      'O homem deita de costas com a intimidade à mostra.',
      'A mulher posiciona-se por cima ou com a cabeça inclinada para trás na beira da cama.',
      'Uso generoso de saliva ou lubrificante saborizado garante fluidez total.'
    ],
    comfortTip: 'A respiração profunda pelo nariz ajuda a relaxar a musculatura da garganta.',
    activeTip: 'Nunca empurre a cabeça da parceira sem o consentimento claro dela.',
    passiveTip: 'Dite a profundidade e faça pausas para respirar.',
    isVip: true
  },
  {
    id: 'macaco',
    title: 'Macaco',
    subtitle: 'Cadeiras não são só para sentar. Se ele for criativo...',
    category: 'acrobaticas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Sofá',
    focus: 'Apoio em Cadeira ou Borda de Móvel',
    rating: 5,
    illustrationUrl: '/assets/art/art-armchair-lean.webp',
    description: 'A mulher apoia as mãos em uma cadeira firme ou poltrona e o parceiro encaixa por trás de pé ou semi-ajoelhado.',
    instructions: [
      'Posicione uma cadeira estável no quarto ou sala.',
      'A parceira curva-se apoiando os antebraços no encosto da cadeira.',
      'O homem penetra por trás com postura ereta e pegada na cintura.'
    ],
    comfortTip: 'Certifiquem-se de que a cadeira é estável e não escorrega no chão.',
    activeTip: 'Apoie uma das mãos no encosto da cadeira para ritmo constante.',
    passiveTip: 'Distribua o peso entre as pernas e os braços apoiados.',
    isVip: false
  },
  {
    id: 'mordaca',
    title: 'Mordaça',
    subtitle: 'Todo o prazer e controle para a mulher no comando.',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Sensualidade, Provocação & Sussurros',
    rating: 5,
    illustrationUrl: '/assets/art/art-mordaca-silk.webp',
    description: 'A mulher domina o homem deitado, cobrindo a boca dele com beijos ou uma das mãos para que ele apenas gema baixinho.',
    instructions: [
      'O parceiro deita de costas rendido ao momento.',
      'A mulher monta por cima e apoia os joelhos na cama.',
      'Ela dita a velocidade e tapa os lábios dele com beijos apaixonados.'
    ],
    comfortTip: 'O clima de submissão consensual aumenta a excitação mental de ambos.',
    activeTip: 'Conduza com movimentos firmes e olhe nos olhos dele.',
    passiveTip: 'Aprecie a beleza da parceira no controle absoluto.',
    isVip: true
  },
  {
    id: 'papai-e-mamae',
    title: 'Papai e Mamãe',
    subtitle: 'Muito prática, com certeza, vocês acham a mais confortável.',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Leve',
    location: 'Cama',
    focus: 'Conexão Clássica, Beijos & Olhos nos Olhos',
    rating: 5,
    illustrationUrl: '/assets/art/art-sussurro-lateral.webp',
    description: 'A clássica que nunca perde a majestade. O homem por cima e a mulher por baixo, perfeita para beijos na boca e romance ardente.',
    instructions: [
      'A mulher deita de costas com pernas confortavelmente abertas.',
      'O parceiro deita por cima apoiando o peso nos cotovelos para não sufocar.',
      'Encaixe direto com beijos contínuos durante todo o ato.'
    ],
    comfortTip: 'Ela pode colocar as pernas em volta da cintura dele para aprofundar o contato.',
    activeTip: 'Sustente o peso do peito nos cotovelos para não pesar sobre ela.',
    passiveTip: 'Abrace as costas dele e traga-o para perto.',
    isVip: false
  },
  {
    id: 'parafuso',
    title: 'Parafuso',
    subtitle: 'Um giro lateral da borboleta. Basta virar o corpo.',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Torção Pélvica & Atrito das Paredes Internas',
    rating: 5,
    illustrationUrl: '/assets/art/art-parafuso-twist.webp',
    description: 'A mulher deita de lado e o parceiro encaixa frontalmente, criando uma torção pélvica espiralada que comprime o canal.',
    instructions: [
      'A mulher deita de lado com uma perna esticada e a outra dobrada.',
      'O homem ajoelha-se de frente encaixando o quadril em diagonal.',
      'Movimentos de torção helicoidal garantem novas sensações.'
    ],
    comfortTip: 'Excelente posição para quando a cama tem pouco espaço ou querem variar sem cansaço.',
    activeTip: 'Gire o quadril levemente durante cada estocada.',
    passiveTip: 'Ajuste a perna de cima para abrir mais o ângulo.',
    isVip: true
  },
  {
    id: 'portas-do-paraiso',
    title: 'Portas do Paraíso',
    subtitle: 'O grande sucesso. Se estiver incerto, comece por aqui.',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Pernas Fechadas & Máxima Fricção',
    rating: 5,
    illustrationUrl: '/assets/art/art-portas-paraiso.webp',
    description: 'A mulher deita de costas com as pernas quase juntas e o homem penetra por cima: a sensação de aperto é incomparável!',
    instructions: [
      'Ela deita de costas e junta as coxas quase por completo.',
      'O homem posiciona-se por cima abrindo levemente espaço apenas para a entrada.',
      'A pressão das pernas dela cria um canal ultra-apertado para ambos.'
    ],
    comfortTip: 'Muito lubrificante é essencial nessa posição devido ao atrito das pernas juntas.',
    activeTip: 'Movimentos curtos e rápidos geram prazer indescritível.',
    passiveTip: 'Aperte as coxas no momento exato do ápice.',
    isVip: false
  },
  {
    id: 'rodeio',
    title: 'Rodeio',
    subtitle: 'Montada de costas sobre ele de bruços',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Vaqueira Invertida & Vista Privilegiada',
    rating: 5,
    illustrationUrl: '/assets/art/art-cowgirl-reverse.webp',
    description: 'Ela monta sobre o parceiro deitado de bruços, de costas para o rosto dele, ditando o ritmo do rodeio com as mãos apoiadas nas costas dele.',
    instructions: [
      'Ele deita de bruços com as pernas estendidas.',
      'Ela monta sobre ele de costas para o rosto dele, mãos nas costas dele.',
      'Ela dita o ritmo do rodeio com o balanço dos quadris.'
    ],
    comfortTip: 'O homem pode esticar as mãos para acariciar o bumbum dela durante o galope.',
    activeTip: 'Aproveite o controle e use os pés no colchão para impulsionar.',
    passiveTip: 'Desfrute da visão espetacular e segure nas coxas dela.',
    isVip: true
  },
  {
    id: 'sache-de-cha',
    title: 'Sachê de Chá',
    subtitle: 'Um meio para o seu objetivo. Bumbum empinado.',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Sexo Oral Teatral & Dominação Sensual',
    rating: 5,
    illustrationUrl: '/assets/art/art-kneeling-oral.webp',
    description: 'A parceira senta-se suavemente sobre o rosto do parceiro deitado, ditando a pressão e o tempo de cada estímulo oral.',
    instructions: [
      'O homem deita de costas com a cabeça livre de travesseiros.',
      'A mulher agacha-se sobre o rosto dele com controle de peso nos joelhos.',
      'Ela dita a pressão exata que deseja receber da língua dele.'
    ],
    comfortTip: 'A mulher nunca deve soltar todo o peso sobre o nariz do parceiro para permitir a respiração dele.',
    activeTip: 'Use as mãos no colchão para aliviar o peso e regular a proximidade.',
    passiveTip: 'Respire pelo canto da boca e estimule com a ponta da língua.',
    isVip: false
  },
  {
    id: 'tartaruga',
    title: 'Tartaruga',
    subtitle: 'A mulher fica firme. Quem está por cima dita as regras.',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Corpo Totalmente Encolhido & Penetração Firme',
    rating: 5,
    illustrationUrl: '/assets/art/art-prone-pillow.webp',
    description: 'A mulher deita de bruços com o quadril empinado e pernas dobradas (como o casco de uma tartaruga) e o parceiro cobre suas costas.',
    instructions: [
      'A mulher deita de bruços, puxa os joelhos para perto do peito e apoia o rosto na cama.',
      'O parceiro deita-se cobrindo as costas dela e penetra por trás.',
      'Contato pele com pele total e calor corporal concentrado.'
    ],
    comfortTip: 'Um travesseiro sob o peito da mulher torna a postura acolhedora por longos minutos.',
    activeTip: 'Abrace as costelas dela e sussurre no ouvido.',
    passiveTip: 'Feche os olhos e aproveite a sensação de acolhimento e calor.',
    isVip: true
  },
  {
    id: 'terapia-oral',
    title: 'Terapia Oral',
    aliases: '68 dele oral nele',
    subtitle: 'Do pescoço ao oral, sem pressa',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Leve',
    location: 'Cama',
    focus: 'Felação Acolhedora na Cama',
    rating: 5,
    illustrationUrl: '/assets/art/art-neck-kiss-recline.webp',
    description: 'Ele deita de costas e a parceira começa pelos beijos demorados no pescoço, descendo sem pressa para o sexo oral relaxado ao lado dele.',
    instructions: [
      'Ele deita de costas totalmente relaxado.',
      'Ela começa com beijos demorados no pescoço e no peito.',
      'Desce devagar para o oral, alternando ritmo e carícias.'
    ],
    comfortTip: 'Uso de travesseiros sob o braço da parceira evita fadiga muscular.',
    activeTip: 'Varie entre beijos molhados e sucção na glande.',
    passiveTip: 'Passe as mãos pelos cabelos da parceira em sinal de agradecimento.',
    isVip: false
  },
  {
    id: 'tesoura',
    title: 'Tesoura',
    subtitle: 'Posicionem suas pernas com calma. Vale a pena.',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Pernas Entrelaçadas & Atrito Clitoriano Mútuo',
    rating: 5,
    illustrationUrl: '/assets/art/art-intertwined.webp',
    description: 'As pernas de ambos se entrelaçam como lâminas de uma tesoura, permitindo atrito frontal contínuo e beijos demorados.',
    instructions: [
      'Deitados de lado frente a frente, intercalam as pernas: uma perna dela entre as dele.',
      'O encaixe ocorre lateralmente com pressão da bacia contra a vulva.',
      'A cada movimento, o osso púbico dele esfrega diretamente no clitóris dela.'
    ],
    comfortTip: 'Excelente para quem quer atingir o orgasmo feminino sem cansar os braços.',
    activeTip: 'Mantenha a pressão pélvica constante durante todo o vai e vem.',
    passiveTip: 'Entrelace a perna com firmeza para guiar a fricção.',
    isVip: false
  },
  {
    id: 'vaqueira',
    title: 'Vaqueira Clássica',
    subtitle: 'Porque as vaqueiras são as mais incríveis do mundo.',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Liberdade Feminina & Controle de Velocidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-cowgirl-lean.webp',
    description: 'A rainha de todas as posições de controle feminino. Ela escolhe a profundidade, o ângulo e dita quando acelerar.',
    instructions: [
      'O homem deita de costas na cama.',
      'A mulher senta-se por cima dele, apoiando os pés no colchão para impulso.',
      'Ela varia entre reboladas circulares e movimentos verticais cadenciados.'
    ],
    comfortTip: 'O parceiro pode colocar as mãos nos quadris dela para auxiliar no ritmo.',
    activeTip: 'Use a força das coxas para ditar o compasso perfeito.',
    passiveTip: 'Acaricie os quadris e coxas dela enquanto aproveita o show.',
    isVip: false
  },

  // MÓDULOS ESPECIAIS (MÉNAGE, SWING & LGBTQIA+ ATIVO/PASSIVO)
  {
    id: 'triangulo-dourado-menage',
    title: 'Triângulo Dourado (Ménage)',
    subtitle: 'Conexão a três com contato contínuo sem ninguém de fora.',
    category: 'menage',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Prazer Compartilhado a Três (HMM ou MHF)',
    rating: 5,
    illustrationUrl: '/assets/art/art-menage-trio.webp',
    description: 'Especial para dinâmicas a três (HMM ou MHF), garantindo que todos os participantes estejam conectados visual e fisicamente.',
    instructions: [
      'A pessoa central fica semi-sentada apoiada em travesseiros confortáveis.',
      'O segundo participante posiciona-se à frente para carícias ou penetração.',
      'O terceiro participante conecta-se lateralmente ou por trás com massagem e estímulo oral.'
    ],
    comfortTip: 'Comunicação verbal aberta: chequem o conforto e o ritmo da pessoa central a cada minuto.',
    activeTip: 'Mantenha ritmo harmonioso com o outro parceiro ativo para não desequilibrar o toque.',
    passiveTip: 'Entregue-se às sensações múltiplas e indique com palavras onde o prazer está maior.',
    versatileTip: 'Revezem a posição central a cada 10 minutos.',
    isVip: true
  },
  {
    id: 'espelho-lgbt-ativo-passivo',
    title: 'Espelho Versátil (LGBTQIA+)',
    subtitle: 'Ângulo de precisão, relaxamento e estímulo da próstata.',
    category: 'lgbtqia',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Estímulo da Próstata & Contato Pélvico',
    rating: 5,
    illustrationUrl: '/assets/art/art-side-facing.webp',
    description: 'Desenhada para máximo conforto de quem recebe, facilitando a entrada suave e proporcionando estabilidade para quem conduz.',
    instructions: [
      'O passivo deita-se de lado, elevando levemente a perna superior.',
      'O ativo posiciona-se por trás em conchinha profunda, ajustando a altura com o quadril.',
      'Movimentos lentos e graduais permitem que a musculatura relaxe e o prazer se intensifique.'
    ],
    comfortTip: 'Uso generoso de lubrificante à base de água ou silicone é essencial desde o início.',
    activeTip: 'Comece devagar com pausas para o parceiro acostumar com o ritmo antes de acelerar.',
    passiveTip: 'Expire fundo no momento da penetração e relaxe os glúteos e abdômen.',
    versatileTip: 'Para inverter os papéis, basta girarem 180 graus na cama sem perder o clima.',
    isVip: false
  },
  // ==========================================
  // MÉNAGE (MFF / MMF), SWING, SURUBA & LGBTQIA+
  // ==========================================
  {
    id: 'pos-34',
    title: 'Dupla Coroa (Ménage Feminino MFF)',
    subtitle: 'Duas mulheres conduzindo o prazer simultâneo',
    category: 'menage',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage Feminino • Oral & Penetração',
    rating: 5,
    illustrationUrl: '/assets/art/art-menage-twin-crown.webp',
    description: 'Enquanto uma parceira assume a montada ou recebe penetração, a outra foca em beijos, seios e estímulo oral sincronizado.',
    instructions: [
      'Quem recebe ou penetra deita-se no centro da cama com apoio de travesseiros.',
      'Uma das mulheres posiciona-se no quadril (Vaqueira) enquanto a segunda se aproxima do rosto/peito ou do oral.',
      'Revezem os papéis a cada poucos minutos para que todas aproveitem com intensidade.'
    ],
    comfortTip: 'Combinem sinais simples de ritmo antes de começar e mantenham água por perto.',
    activeTip: 'Mantenha o foco dividido entre as duas parceiras com toques e olhar constante.',
    passiveTip: 'Deixe o ritmo ser guiado e aproveite o estímulo duplo sem pressa.',
    versatileTip: 'As duas parceiras podem alternar entre beijar-se, estimular uma à outra e trocar de posição.',
    isVip: false
  },
  {
    id: 'pos-35',
    title: 'Torre Eiffel / Ponte (Ménage Masculino MMF)',
    subtitle: 'Clássico do ménage masculino com estímulo duplo',
    category: 'menage',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage Masculino • Ritmo Duplo',
    rating: 5,
    illustrationUrl: '/assets/art/art-torre-eiffel-trio.webp',
    description: 'Posição clássica de ménage masculino onde a pessoa no centro recebe estímulo por trás e oral pela frente em sintonia.',
    instructions: [
      'A pessoa no centro apoia-se de quatro na cama com joelhos confortáveis.',
      'Um parceiro posiciona-se atrás conduzindo o ritmo da penetração.',
      'O segundo parceiro fica à frente para beijos ou sexo oral sincronizado.'
    ],
    comfortTip: 'Uso de joelheira ou edredom dobrado evita desconforto nos joelhos.',
    activeTip: 'Os dois ativos devem manter comunicação visual e ritmo alinhado para não sobrecarregar quem está no centro.',
    passiveTip: 'Controle a respiração e indique com a mão se quiser acelerar ou suavizar.',
    versatileTip: 'Podem alternar os lugares ou incluir interação direta entre os dois parceiros se desejarem.',
    isVip: true
  },
  {
    id: 'pos-36',
    title: 'Dupla Penetração Assistida (MMF)',
    subtitle: 'Sintonia avançada com foco total em lubrificação e conforto',
    category: 'menage',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage Masculino • Profundidade Extrema',
    rating: 5,
    illustrationUrl: '/assets/art/art-menage-lying.webp',
    description: 'Um parceiro deita por baixo apoiando as costas da pessoa no centro, enquanto o segundo entra pela frente em ritmo lento.',
    instructions: [
      'O primeiro parceiro deita-se de costas e recebe a pessoa por cima, sentado(a).',
      'Com bastante lubrificante e preparação prévia, o segundo parceiro aproxima-se pela frente.',
      'Movimentos curtos e coordenados garantem conforto e prazer intenso para os três.'
    ],
    comfortTip: 'Indispensável preparação anal prévia com calma e lubrificante à base de silicone.',
    activeTip: 'Avancem milímetro a milímetro aguardando o sinal verbal de quem está no centro.',
    passiveTip: 'Você dita 100% da velocidade; use uma palavra de pausa se precisar ajustar o ângulo.',
    versatileTip: 'Se preferir sem penetração dupla simultânea, alternem entre vaginal/anal e oral.',
    isVip: true
  },
  {
    id: 'pos-37',
    title: 'Espelho do Swing (Troca de Casais)',
    subtitle: 'Dois casais lado a lado com troca visual e de pares',
    category: 'swing',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Swing • Troca de Casais & Voyeurismo',
    rating: 5,
    illustrationUrl: '/assets/art/art-mirror-couples-bed.webp',
    description: 'Dois casais dividem a mesma cama grande ou colchões próximos, mantendo contato visual e trocando carícias ou parceiros.',
    instructions: [
      'Antes de começar, todos alinham os limites (soft swap só preliminares ou full swap completo).',
      'Os casais iniciam lado a lado em ritmo lento para quebrar o gelo observando uns aos outros.',
      'Quando todos estiverem confortáveis, iniciam a troca consentida de toques, beijos ou penetração.'
    ],
    comfortTip: 'Regra de ouro do swing: qualquer pessoa pode parar a qualquer segundo sem explicações.',
    activeTip: 'Respeite o tempo de adaptação do outro casal e mantenha o clima leve e sedutor.',
    passiveTip: 'Aproveite o voyeurismo mútuo antes de dar o próximo passo.',
    versatileTip: 'Podem começar apenas assistindo (mesmo ambiente) e evoluir conforme a química.',
    isVip: false
  },
  {
    id: 'pos-38',
    title: 'Carrossel Liberal (Suruba / Grupo)',
    subtitle: 'Dinâmica rotativa para 4 ou mais pessoas',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Suruba / Grupo • Troca Contínua',
    rating: 5,
    illustrationUrl: '/assets/art/art-swing-circle.webp',
    description: 'Estrutura livre em círculo ou cama ampla onde cada pessoa interage com quem tiver mais química e alterna de par ao longo do tempo.',
    instructions: [
      'Organizem preservativos, lubrificantes e toalhas acessíveis ao redor do espaço.',
      'Iniciem com massagem e beijos em roda para todos se conectarem ao mesmo tempo.',
      'Formem duplas ou trios simultâneos e troquem livremente quando surgir vontade.'
    ],
    comfortTip: 'Tenham preservativos separados para cada troca de parceiro(a) — higiene e segurança sempre.',
    activeTip: 'Observe quem está esperando interação para ninguém ficar de fora da roda.',
    passiveTip: 'Escolha livremente com quem quer interagir e em qual intensidade.',
    versatileTip: 'Ideal para combinar oral em corrente, carícias coletivas e revezamento.',
    isVip: true
  },
  {
    id: 'pos-39',
    title: 'Tesoura Sáfica (Tribbing LGBTQIA+)',
    subtitle: 'Contato direto clitóris com clitóris e ritmo compartilhado',
    category: 'lgbtqia',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'LGBTQIA+ • Fricção & Clitóris',
    rating: 5,
    illustrationUrl: '/assets/art/art-tesoura-safica.webp',
    description: 'Entrelaçamento de pernas que permite fricção direta, olhar próximo e controle mútuo da pressão.',
    instructions: [
      'Ambas deitam de lado ou levemente inclinadas frente a frente, entrelaçando uma das pernas.',
      'Ajustem o ângulo do quadril até sentir o encaixe direto e confortável.',
      'Sincronizem o balanço do quadril usando um pouco de lubrificante para deslizar melhor.'
    ],
    comfortTip: 'Um travesseiro fino sob o quadril de uma das duas melhora muito o ângulo de encaixe.',
    activeTip: 'Segure a cintura ou coxa da parceira para ajudar na tração do movimento.',
    passiveTip: 'Incline levemente a pelve para cima para maximizar o contato.',
    versatileTip: 'Podem alternar quem fica mais apoiada nas costas e quem dita o ritmo.',
    isVip: true
  },
  {
    id: 'pos-40',
    title: 'Cavalheiro Versátil (Gay / LGBTQIA+)',
    subtitle: 'Prazer intenso com foco em próstata e troca de comando',
    category: 'lgbtqia',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'LGBTQIA+ • Ponto P & Versatilidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-cavalheiro-versatil.webp',
    description: 'Quem está por cima controla profundidade e ângulo para atingir o ponto P com precisão, podendo inverter papéis depois.',
    instructions: [
      'O parceiro de baixo deita-se confortavelmente com as pernas levemente flexionadas.',
      'Quem está por cima senta-se devagar usando lubrificante generoso, ajustando a inclinação.',
      'Mantenham as mãos livres para estímulo frontal simultâneo e beijos.'
    ],
    comfortTip: 'Faça dilatação prévia calma com dedos ou plug antes de sentar por completo.',
    activeTip: 'Use as mãos nos quadris do parceiro para dar apoio sem forçar o ritmo.',
    passiveTip: 'Você controla 100% da descida e do ângulo — incline o tronco para frente ou trás.',
    versatileTip: 'Ao finalizar ou pausar, invertam quem está por cima para uma segunda rodada.',
    isVip: true
  },
  {
    id: 'pos-41',
    title: 'Abraço Inclusivo (Trans & Não-Binário)',
    subtitle: 'Conexão sem pressão, com estímulo manual, oral ou cinta',
    category: 'lgbtqia',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'LGBTQIA+ • Conforto & Afirmação',
    rating: 5,
    illustrationUrl: '/assets/art/art-abraco-inclusivo.webp',
    description: 'Posição acolhedora corpo a corpo que prioriza zonas erógenas combinadas previamente, com liberdade total de acessórios.',
    instructions: [
      'Antes de iniciar, alinhem quais partes do corpo gostam de ter tocadas e quais preferem evitar.',
      'Deitem-se frente a frente em contato próximo, explorando pescoço, seios/peito, coxas e beijos.',
      'Incluam vibradores, cinta (strap-on) ou estímulo manual conforme o desejo do casal.'
    ],
    comfortTip: 'Respeito aos nomes, pronomes e limites corporais torna o momento muito mais intenso.',
    activeTip: 'Pergunte o que dá mais prazer no momento e valorize cada reação.',
    passiveTip: 'Guie as mãos do par exatamente para onde quer sentir mais pressão.',
    versatileTip: 'Funciona perfeitamente para qualquer identidade de gênero e orientação.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-42',
    title: 'Comando do Ativo (Domínio & Ritmo)',
    subtitle: 'Posição desenhada para quem conduz com pegada e profundidade',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Papel Ativo • Condução & Controle',
    rating: 5,
    illustrationUrl: '/assets/art/art-standing-back.webp',
    description: 'De pé atrás do par, encostado na parede, o ativo segura a cintura e dita ritmo e profundidade com pegada firme.',
    instructions: [
      'Quem recebe fica de pé de frente para a parede, mãos apoiadas nela.',
      'O ativo encaixa por trás segurando os quadris com firmeza.',
      'Alterne movimentos curtos de provocação e investidas profundas conforme a reação do par.'
    ],
    comfortTip: 'Parede lisa e pés firmes no chão para não escorregar.',
    activeTip: 'Mantenha a postura ereta e use as mãos para guiar o ritmo e o contato visual.',
    passiveTip: 'Relaxe os ombros na cama e abrace as pernas para intensificar a sensação.',
    versatileTip: 'Depois de alguns minutos, invertam a borda da cama para alternar quem comanda.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-43',
    title: 'Entrega do Passivo (Controle Receptor)',
    subtitle: 'Quem recebe dita ângulo, pressão e velocidade do prazer',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Papel Passivo • Prazer & Ritmo Próprio',
    rating: 5,
    illustrationUrl: '/assets/art/art-entrega-passivo.webp',
    description: 'Ideal para o papel passivo assumir o protagonismo sem pressa, escolhendo exatamente o ângulo de maior prazer.',
    instructions: [
      'O ativo deita-se relaxado com as mãos livres para acariciar coxas, seios/peito e glúteos.',
      'O passivo senta-se por cima de frente ou de costas, apoiando as mãos no peito ou joelhos do par.',
      'Movimentos circulares e de sobe-e-desce permitem atingir o ponto exato de prazer.'
    ],
    comfortTip: 'Lubrificação extra reduz atrito e aumenta muito a sensibilidade para quem está por cima.',
    activeTip: 'Deixe quem está por cima ditar a velocidade e acompanhe segurando a cintura com firmeza.',
    passiveTip: 'Incline o tronco levemente para frente ou para trás até encontrar o ponto ideal.',
    versatileTip: 'Excelente para aquecer antes de trocar quem está por cima.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-44',
    title: 'Ciclo Versátil 360° (Troca Contínua)',
    subtitle: 'Fluxo fluido onde ambos são ativo e passivo na mesma sessão',
    category: 'lgbtqia',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Papel Versátil • Troca & Reciprocidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-versatile-cycle-360.webp',
    description: 'Sequência contínua que começa no 69 sincronizado e evolui para alternância de quem penetra/estimula e quem recebe.',
    instructions: [
      'Iniciem no 69 lateral para que ambos recebam e deem prazer oral ao mesmo tempo.',
      'Ao sinal combinado, girem para a posição de lado (Conchinha) com um assumindo o papel ativo.',
      'Após alguns minutos, invertam a direção na cama sem quebrar o ritmo para o outro assumir.'
    ],
    comfortTip: 'Mantenham preservativos e lubrificante ao alcance das mãos para trocas rápidas e seguras.',
    activeTip: 'Valorize o momento em que estiver conduzindo com beijos na nuca e ritmo firme.',
    passiveTip: 'Aproveite a transição para relaxar e receber todo o estímulo sem pressa.',
    versatileTip: 'A essência desta posição é celebrar os dois papéis com a mesma entrega.',
    roleFocus: 'versatil',
    isVip: true
  },
  // ==========================================
  // CLÁSSICOS IKAMASUTRA + FETICHES + GRUPAL
  // ==========================================
  {
    id: 'pos-45',
    title: 'Vaqueira sobre Ele de Bruços',
    subtitle: 'Montada de frente sobre o parceiro deitado de bruços',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Ponto G / Próstata • Controle Visual',
    rating: 5,
    illustrationUrl: '/assets/art/art-beijo-grego-devotion.webp',
    description: 'Ele deita de bruços e ela monta sobre ele de frente para a cabeça dele, apoiando as mãos nas costas e ditando o ritmo.',
    instructions: [
      'Ele deita de bruços com as pernas estendidas.',
      'Ela monta sobre ele de frente, mãos apoiadas nas costas dele.',
      'Ela dita o ritmo com o balanço dos quadris.'
    ],
    comfortTip: 'Ele pode segurar as coxas dela para ajudar na sustentação.',
    activeTip: 'Segure as nádegas e coxas para ajudar na sustentação e aproveitar a visão.',
    passiveTip: 'Você controla 100% da profundidade e velocidade.',
    versatileTip: 'Gire 180 graus sem desencaixar para voltar à Vaqueira Clássica.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-46',
    title: 'Vaqueira Arqueada',
    subtitle: 'Por cima, arqueando as costas sobre ele',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profundidade • Mãos Livres',
    rating: 5,
    illustrationUrl: '/assets/art/art-cowgirl-arch-back.webp',
    description: 'Ela monta sobre o parceiro deitado e arqueia as costas para trás, mudando o ângulo e ditando o ritmo.',
    instructions: [
      'Ele deita de costas com as pernas estendidas.',
      'Ela monta sobre ele e arqueia as costas, apoiando as mãos nas coxas dele.',
      'Ela controla profundidade e ritmo com o balanço dos quadris.'
    ],
    comfortTip: 'Arquear aos poucos, sem forçar a lombar.',
    activeTip: 'Mantenha os pés afastados para ter base firme e ritmo constante.',
    passiveTip: 'Coloque as mãos atrás da cabeça ou segure o lençol para relaxar o tronco.',
    versatileTip: 'Podem alternar para oral imediato apenas aproximando o rosto.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-47',
    title: 'Sereia (Mermaid)',
    subtitle: 'Pernas juntas e estendidas para atrito máximo',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Atrito Clitoriano • Intimidade',
    rating: 4,
    illustrationUrl: '/assets/art/art-bed-cuddle-kiss.webp',
    description: 'Variante elegante do Papai e Mamãe onde quem está por baixo mantém as pernas fechadas e estendidas, aumentando a pressão.',
    instructions: [
      'Quem está por baixo deita de costas com as pernas unidas.',
      'O ativo posiciona-se por cima abrindo levemente as pernas por fora das coxas do par.',
      'O movimento curto e rítmico cria fricção intensa em toda a região pélvica.'
    ],
    comfortTip: 'Use um travesseiro fino sob o quadril para suavizar o impacto.',
    activeTip: 'Apoie o peso nos antebraços para não cansar o par.',
    passiveTip: 'Aperte levemente as coxas para aumentar a pressão interna.',
    versatileTip: 'Ideal para começar devagar e evoluir para posições mais abertas.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-48',
    title: 'Trono do Prazer (Cadeira / Sofá)',
    subtitle: 'Sentados frente a frente com abraço profundo',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Sofá',
    focus: 'Contato Visual • Beijos',
    rating: 5,
    illustrationUrl: '/assets/art/art-trono-prazer-sofa.webp',
    description: 'O ativo senta-se em uma cadeira firme ou sofá enquanto quem recebe senta no colo de frente, entrelaçando pernas e braços.',
    instructions: [
      'O ativo senta-se confortavelmente com os pés apoiados no chão.',
      'Quem recebe monta de frente apoiando os pés no chão ou no assento para impulsionar.',
      'Mantenham o tronco colado com beijos no pescoço e ritmo cadenciado.'
    ],
    comfortTip: 'Escolha uma cadeira sem braços ou sofá firme para ter liberdade de movimento.',
    activeTip: 'Segure as nádegas para ajudar a erguer e descer o quadril.',
    passiveTip: 'Use a força das coxas para controlar a intensidade.',
    versatileTip: 'Basta virar de costas no colo para mudar completamente o estímulo.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-49',
    title: 'Elevador na Parede (Standing Lift)',
    subtitle: 'Em pé contra a parede com adrenalina e força',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Adrenalina • Força Física',
    rating: 5,
    illustrationUrl: '/assets/art/art-standing-lift-wall.webp',
    description: 'O ativo sustenta o par erguido contra a parede, gerando uma sensação intensa de entrega e potência.',
    instructions: [
      'Encoste quem recebe em uma parede lisa e firme.',
      'Quem recebe envolve a cintura do ativo com as pernas e segura firme nos ombros.',
      'O ativo apoia as mãos sob os glúteos para sustentar e conduzir o ritmo.'
    ],
    comfortTip: 'Faça séries curtas de 1 a 2 minutos para não sobrecarregar a lombar.',
    activeTip: 'Mantenha os joelhos levemente flexionados e as costas retas ao erguer.',
    passiveTip: 'Ajude na sustentação mantendo o abraço firme no pescoço/ombros.',
    versatileTip: 'Se cansar, desça devagar para a posição Bailarina com um pé no chão.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-50',
    title: 'Chuveiro Quente (Em Pé por Trás)',
    subtitle: 'Água morna e penetração por trás com apoio na parede',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Chuveiro',
    focus: 'Sensorial • Água & Calor',
    rating: 4,
    illustrationUrl: '/assets/art/art-shower-embrace.webp',
    description: 'Clássica no banho: quem recebe apoia as mãos na parede do box e inclina levemente o quadril.',
    instructions: [
      'Apoiem-se longe do jato direto para não lavar a lubrificação natural.',
      'Quem recebe apoia as mãos no azulejo e empina levemente o quadril.',
      'O ativo encaixa por trás segurando a cintura com firmeza.'
    ],
    comfortTip: 'Use tapete antiderrapante e lubrificante à base de silicone (não sai na água).',
    activeTip: 'Ajuste a altura dobrando os joelhos em vez de forçar a coluna.',
    passiveTip: 'Mantenha os pés firmes e afastados na largura dos ombros.',
    versatileTip: 'Excelente preliminar antes de continuar na cama.',
    roleFocus: 'ativo',
    isVip: false
  },
  {
    id: 'pos-51',
    title: 'Cascata (Waterfall)',
    subtitle: 'Cabeça inclinada na borda da cama para fluxo sanguíneo intenso',
    category: 'acrobaticas',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Sensação Cerebral • Profundidade',
    rating: 4,
    illustrationUrl: '/assets/art/art-cascata-waterfall.webp',
    description: 'Posição icônica do iKamasutra onde o tronco de quem recebe pende levemente da borda da cama, amplificando a sensibilidade.',
    instructions: [
      'Quem recebe deita de costas deixando ombros e cabeça suavemente apoiados para fora da borda (ou em almofada baixa).',
      'O ativo entra por cima ou ajoelhado na cama em ângulo inclinado.',
      'Mantenham movimentos curtos e intensos por períodos breves.'
    ],
    comfortTip: 'Não fique muito tempo de cabeça para baixo para evitar tontura.',
    activeTip: 'Segure as coxas para estabilizar o corpo do par.',
    passiveTip: 'Respire fundo e apoie as mãos no chão ou em uma almofada.',
    versatileTip: 'Volte para a cama assim que sentir o clímax se aproximar.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-52',
    title: 'Estrela (Star)',
    subtitle: 'Pernas abertas em V com encaixe lateral confortável',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Em Pé',
    focus: 'Conforto • Carícias Livres',
    rating: 4,
    illustrationUrl: '/assets/art/art-star-open.webp',
    description: 'De pé e de frente, pernas abertas em V e entrelaçadas, com ritmo suave e mãos livres para carícias.',
    instructions: [
      'Fiquem de pé, de frente, com uma perna de cada um entrelaçada entre as do outro.',
      'Encaixem o quadril em diagonal, apoiando-se um no outro.',
      'Movimento lento de vai-e-vem com contato constante.'
    ],
    comfortTip: 'Perto de uma parede para apoio se perderem o equilíbrio.',
    activeTip: 'Use a mão livre para acariciar seios, pescoço e rosto.',
    passiveTip: 'Ajuste a abertura da perna dobrada para controlar a profundidade.',
    versatileTip: 'Facilmente adaptável para qualquer casal.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-53',
    title: 'Cisne (Swan)',
    subtitle: 'Arco elegante das costas com penetração profunda',
    category: 'profundidade',
    complexity: 'Avançado',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Alongamento • Profundidade',
    rating: 4,
    illustrationUrl: '/assets/art/art-swan-arch.webp',
    description: 'Quem recebe deita de bruços apoiando o peito em travesseiros e arqueia a lombar como um cisne.',
    instructions: [
      'Coloque dois travesseiros sob o abdômen/peito de quem recebe, de bruços.',
      'O ativo entra por trás com as pernas entre ou por fora das coxas do par.',
      'O arco natural da coluna cria um ângulo fechado e extremamente prazeroso.'
    ],
    comfortTip: 'Ajuste a altura dos travesseiros para não forçar a região lombar.',
    activeTip: 'Apoie as mãos nos ombros ou quadris do par para conduzir com firmeza.',
    passiveTip: 'Relaxe os quadris contra o colchão para sentir maior pressão.',
    versatileTip: 'Pode ser feita mais lenta como massagem erótica seguida de penetração.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-54',
    title: 'Xis (X-Position)',
    subtitle: 'Corpos cruzados em 90 graus para estímulo lateral',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Ângulo Lateral • Novidade',
    rating: 4,
    illustrationUrl: '/assets/art/art-xis-position.webp',
    description: 'Os corpos formam um X sobre a cama, mudando totalmente o ponto de contato interno.',
    instructions: [
      'Quem recebe deita de lado com as pernas levemente abertas.',
      'O ativo ajoelha-se perpendicularmente ao corpo do par, formando um X.',
      'Encaixe devagar e use movimentos curtos de quadril.'
    ],
    comfortTip: 'Use lubrificante extra pois o ângulo perpendicular reduz o deslizamento.',
    activeTip: 'Mantenha uma mão apoiada no colchão e outra na coxa do par.',
    passiveTip: 'Flexione a perna superior para facilitar o encaixe.',
    versatileTip: 'Troquem o lado do X para variar a sensação.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-55',
    title: 'Caranguejo (Crab)',
    subtitle: 'Apoio invertido nas mãos com controle de quadril',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Chão / Tapete',
    focus: 'Força • Ângulo Invertido',
    rating: 4,
    illustrationUrl: '/assets/art/art-caranguejo-crab.webp',
    description: 'Posição desafiadora do iKamasutra onde ambos se apoiam nas mãos e pés, criando um balanço rítmico único.',
    instructions: [
      'O ativo senta-se com joelhos dobrados e mãos apoiadas atrás do corpo.',
      'Quem recebe senta-se de frente ou costas apoiando também mãos e pés.',
      'Sincronizem o balanço dos quadris em ritmo moderado.'
    ],
    comfortTip: 'Faça sobre tapete macio ou colchão firme para não escorregar os punhos.',
    activeTip: 'Mantenha o abdômen contraído para proteger a lombar.',
    passiveTip: 'Use a força das pernas para controlar o ritmo.',
    versatileTip: 'Divertida para casais que gostam de desafios físicos.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-56',
    title: 'Dragão (Dragon)',
    subtitle: 'De bruços com uma perna elevada em ângulo profundo',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Atrito Interno • Pressão',
    rating: 5,
    illustrationUrl: '/assets/art/art-dragao-dragon.webp',
    description: 'Variante deliciosa de de bruços onde uma perna dobrada para o lado abre o ângulo exato para penetração profunda.',
    instructions: [
      'Quem recebe deita de barriga para baixo e puxa um dos joelhos para o lado.',
      'O ativo encaixa por trás acompanhando a inclinação do quadril.',
      'O peso compartilhado no colchão permite ritmo forte com conforto.'
    ],
    comfortTip: 'Um travesseiro sob o quadril evita desconforto no osso pélvico.',
    activeTip: 'Apoie o peito nas costas do par para sussurrar e beijar a nuca.',
    passiveTip: 'Puxe o joelho mais para cima se quiser mais profundidade.',
    versatileTip: 'Funciona muito bem tanto em sexo vaginal quanto anal.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-57',
    title: 'Tigre (Tiger)',
    subtitle: 'De quatro com peito colado no colchão e quadril alto',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ponto G / Próstata • Pegada',
    rating: 5,
    illustrationUrl: '/assets/art/art-tigre-stretch.webp',
    description: 'Variação intensa do Cachorrinho onde quem recebe abaixa o peito e o rosto no travesseiro, empinando ao máximo o quadril.',
    instructions: [
      'Quem recebe apoia a cabeça e o peito sobre o colchão/travesseiro, mantendo os quadris bem altos.',
      'O ativo ajoelha-se atrás segurando firme na cintura ou glúteos.',
      'O ângulo inclinado atinge diretamente a parede frontal/próstata.'
    ],
    comfortTip: 'Excelente para combinar com tapas leves ou pegada firme na cintura.',
    activeTip: 'Alterne ritmo rápido com estocadas lentas e profundas.',
    passiveTip: 'Deixe os braços estendidos para frente segurando a cabeceira ou travesseiro.',
    versatileTip: 'Pode ser combinada com venda nos olhos para entrega total.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-58',
    title: 'Ponte (Bridge)',
    subtitle: 'Quadril suspenso no ar com penetração frontal intensa',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Resistência • Ângulo Inédito',
    rating: 4,
    illustrationUrl: '/assets/art/art-bridge-partner.webp',
    description: 'Quem recebe eleva o quadril formando uma ponte apoiada nos ombros e pés enquanto o ativo entra ajoelhado.',
    instructions: [
      'Quem recebe deita de costas, dobra os joelhos com pés firmes e eleva o quadril.',
      'O ativo ajoelha-se entre as pernas e segura os quadris suspensos.',
      'Mantenham o ritmo enquanto for confortável para os glúteos e pernas.'
    ],
    comfortTip: 'Coloque uma almofada firme sob o quadril se quiser manter o ângulo sem cansar.',
    activeTip: 'Ajude a sustentar o peso segurando firme abaixo dos glúteos.',
    passiveTip: 'Contraia os glúteos para intensificar o atrito.',
    versatileTip: 'Desça o quadril para Papai e Mamãe quando quiser descansar.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-59',
    title: '69 Em Pé (Standing 69)',
    subtitle: 'Acrobacia oral simultânea para casais com preparo físico',
    category: 'oral',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Oral Duplo • Adrenalina',
    rating: 5,
    illustrationUrl: '/assets/art/art-standing-69-acro.webp',
    description: 'Posição lendária do iKamasutra onde o parceiro mais forte ergue o outro de cabeça para baixo para sexo oral simultâneo.',
    instructions: [
      'O parceiro mais leve envolve a cintura do outro com as pernas e inclina o tronco para trás.',
      'O parceiro em pé segura firme nas coxas e glúteos mantendo a coluna reta.',
      'Ambos praticam sexo oral por 20 a 40 segundos com segurança.'
    ],
    comfortTip: 'Façam ao lado da cama para descer com suavidade caso cansem.',
    activeTip: 'Mantenha os joelhos levemente dobrados para proteger a lombar.',
    passiveTip: 'Segure firme nas panturrilhas/coxas do par para equilibrar o peso.',
    versatileTip: 'Ideal para fotos/provocação rápida antes de ir para a cama.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-60',
    title: 'Facesitting (Trono Oral)',
    subtitle: 'Sentar no rosto do par ditando ritmo e pressão no oral',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Oral Dominante • Prazer Intenso',
    rating: 5,
    illustrationUrl: '/assets/art/art-facesitting-throne.webp',
    description: 'Quem recebe senta-se sobre a boca do par (de frente ou de costas), controlando 100% da pressão e velocidade.',
    instructions: [
      'Quem faz o oral deita-se de costas com a cabeça apoiada em um travesseiro fino.',
      'Quem recebe ajoelha-se sobre o rosto do par apoiando as mãos na cabeceira ou parede.',
      'Movimente o quadril suavemente sem bloquear a respiração do par.'
    ],
    comfortTip: 'Apoie parte do peso nos joelhos para que o par respire com conforto.',
    activeTip: 'Use a língua com movimentos amplos e segure as coxas para guiar o ritmo.',
    passiveTip: 'Encontre o ângulo perfeito e aproveite sem pressa.',
    versatileTip: 'Excelente para inversão de papéis ou preliminares longas.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-61',
    title: 'Beijo Grego Oral (Rimming)',
    subtitle: 'Estímulo oral na região anal com preparação e prazer extremo',
    category: 'oral',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Oral Anal • Zona Erógena',
    rating: 5,
    illustrationUrl: '/assets/art/art-kneel-cushion-arch.webp',
    description: 'Preliminar intensa que relaxa a musculatura e desperta milhares de terminações nervosas.',
    instructions: [
      'Tomem um banho quente antes para conforto e higiene total.',
      'Quem recebe deita-se de bruços ou de quatro com os glúteos relaxados.',
      'Quem faz o oral começa com beijos suaves nas nádegas até chegar ao centro com língua úmida.'
    ],
    comfortTip: 'Comunique sempre o nível de pressão desejado e use mãos livres para estimular a frente.',
    activeTip: 'Alterne movimentos circulares suaves com leve sucção.',
    passiveTip: 'Solte o ar devagar para relaxar completamente a região.',
    versatileTip: 'Ótima preparação antes de sexo anal ou uso de plugs.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-62',
    title: 'Ganso (Goose)',
    subtitle: 'Sentados na borda da cama com pernas entrelaçadas',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Conexão • Ritmo Suave',
    rating: 4,
    illustrationUrl: '/assets/art/art-ganso-goose.webp',
    description: 'Variação suave da Flor de Lótus feita na borda da cama, exigindo menos flexibilidade nas pernas.',
    instructions: [
      'O ativo senta-se na beirada da cama com os pés apoiados no chão.',
      'Quem recebe senta no colo de frente, cruzando os tornozelos atrás das costas do par.',
      'Movam o quadril juntos em balanço lento e profundo.'
    ],
    comfortTip: 'Perfeita para quem quer a intimidade da Flor de Lótus sem forçar os joelhos.',
    activeTip: 'Use os braços ao redor da cintura para manter o contato próximo.',
    passiveTip: 'Apoie o rosto no ombro do par ou mantenha olhar fixo.',
    versatileTip: 'Podem alternar para oral apenas deslizando para o chão.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-63',
    title: 'Avestruz (Ostrich)',
    subtitle: 'Penetração por trás com pernas fechadas e estendidas',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Pressão Extrema • Encaixe Justo',
    rating: 5,
    illustrationUrl: '/assets/art/art-prone-back.webp',
    description: 'Quem recebe deita de barriga para baixo com as pernas unidas enquanto o ativo entra por trás criando um encaixe bem justo.',
    instructions: [
      'Quem recebe deita de bruços com as pernas juntas e esticadas.',
      'O ativo posiciona-se por cima abrindo os joelhos por fora das pernas do par.',
      'Movimentos curtos geram fricção intensa desde a primeira investida.'
    ],
    comfortTip: 'Use lubrificante generoso pois a pressão das coxas unidas aumenta o atrito.',
    activeTip: 'Apoie as mãos ao lado dos ombros do par para controlar o peso.',
    passiveTip: 'Coloque uma almofada sob o quadril se quiser inclinar levemente para cima.',
    versatileTip: 'Pode ser feita em ritmo lento e sensual ou bem intenso.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-64',
    title: 'Anjo (Angel)',
    subtitle: 'Joelho apoiado e tronco erguido para carícias completas',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Romantismo • Estímulo Manual',
    rating: 4,
    illustrationUrl: '/assets/art/art-reclining-classic.webp',
    description: 'Posição romântica do iKamasutra que combina olhar próximo, mãos livres e ângulo confortável.',
    instructions: [
      'Quem recebe deita de costas com uma perna flexionada e outra estendida.',
      'O ativo ajoelha-se com uma perna entre as do par e a outra apoiada lateralmente.',
      'O tronco erguido permite acariciar todo o corpo enquanto penetra.'
    ],
    comfortTip: 'Ótima para usar vibrador pequeno no clitóris/períneo durante o ato.',
    activeTip: 'Mantenha o ritmo constante sem perder o contato visual.',
    passiveTip: 'Segure as mãos do ativo ou guie o toque para onde preferir.',
    versatileTip: 'Muito confortável para sessões longas.',
    roleFocus: 'versatil',
    isVip: true
  },
  // ==========================================
  // POSIÇÕES DE FETICHES, BDSM, LGBTQIA+ & GRUPAL
  // ==========================================
  {
    id: 'pos-65',
    title: 'Trono de Podolatria (Fetiche por Pés)',
    subtitle: 'Adoração, massagem, beijos e estímulo com os pés',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Sofá',
    focus: 'Fetiche por Pés • Footjob & Adoração',
    rating: 5,
    illustrationUrl: '/assets/art/art-podolatria.webp',
    description: 'Quem tem o papel dominante apoia os pés no colo ou rosto do par para receber beijos, óleo e fazer footjob.',
    instructions: [
      'Quem recebe a adoração senta-se confortavelmente no sofá ou cabeceira da cama.',
      'O parceiro(a) ajoelha-se à frente para beijar, lamber e massagear os pés com óleo morno.',
      'Evolua para estímulo íntimo usando a sola e os dedos dos pés lubrificados (footjob).'
    ],
    comfortTip: 'Use óleo de massagem ou hidratante cheiroso para deslizar com suavidade.',
    activeTip: 'Conduza os pés do par ou dê comandos de como quer ser adorado(a).',
    passiveTip: 'Entregue-se à adoração sem pressa, valorizando cada dedo e o arco do pé.',
    versatileTip: 'Podem alternar quem adora e quem recebe a adoração.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-66',
    title: 'Bondage Sensorial (Seda & Venda)',
    subtitle: 'Restrição consensual com entrega sensorial total',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Quarto',
    focus: 'Fetiche BDSM • Privação Sensorial',
    rating: 5,
    illustrationUrl: '/assets/art/art-bdsm-sensory.webp',
    description: 'Pulsos presos com faixas de seda ou algemas acolchoadas e olhos vendados para multiplicar cada toque e provocação.',
    instructions: [
      'Combinem uma palavra de segurança antes de prender os pulsos.',
      'Coloque a venda nos olhos do par submisso e prenda os pulsos com faixa de seda, em pé ou sentado.',
      'Explore gelo, pena, respiração quente, oral demorado e penetração surpresa.'
    ],
    comfortTip: 'Nunca prenda com força que corte a circulação; deixe folga para dois dedos.',
    activeTip: 'Varie intensidade e velocidade para manter o par sem saber o que vem depois.',
    passiveTip: 'Entregue o controle e foque apenas nas sensações na pele.',
    versatileTip: 'Na próxima rodada, invertam quem fica vendado e preso.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-67',
    title: 'Vela Quente & Toque (Wax Play)',
    subtitle: 'Cera quente controlada alternada com carícias e penetração',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Fetiche BDSM • Calor & Ardência',
    rating: 5,
    illustrationUrl: '/assets/art/art-wax-candle.webp',
    description: 'Gotas de cera própria para pele (ou vela de soja/parafina baixa temperatura) pingadas de altura segura sobre costas, coxas e peito.',
    instructions: [
      'Teste antes a temperatura no próprio pulso e mantenha a vela a pelo menos 30cm de distância.',
      'Com o par deitado (de bruços ou de costas), pingue gotas espaçadas e sopre suavemente.',
      'Alterne o calor da cera com gelo ou penetração imediata enquanto a pele está sensível.'
    ],
    comfortTip: 'Use velas de baixa fusão (próprias para wax play) e evite rosto e mucosas.',
    activeTip: 'Observe a respiração do par a cada gota para dosar a intensidade.',
    passiveTip: 'Avise imediatamente se estiver quente demais usando a palavra de segurança.',
    versatileTip: 'Pode ser combinada com venda nos olhos para surpresa térmica.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-68',
    title: 'Spanking na Borda (BDSM / Tapas)',
    subtitle: 'Debruçada no pufe ou sofá para tapas e penetração',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Sofá',
    focus: 'Sadomasoquismo • Tapas & Pegada',
    rating: 5,
    illustrationUrl: '/assets/art/art-spanking-borda.webp',
    description: 'Quem recebe debruça-se sobre um pufe ou o braço do sofá, glúteos expostos, e o ativo alterna tapas rítmicos, carícias e penetração por trás.',
    instructions: [
      'Quem recebe debruça-se sobre o pufe ou braço do sofá, pés no chão.',
      'O ativo começa com carícias firmes e evolui para tapas progressivos nos glúteos.',
      'Comunicação constante para equilibrar ardência e prazer, com palavra de segurança.'
    ],
    comfortTip: 'Aqueça a região com massagem antes de dar tapas mais fortes; evite ossos e cóccix.',
    activeTip: 'Alterne tapas com carícias suaves na mesma região para ampliar o contraste.',
    passiveTip: 'Diga quando quiser mais força ou quando preferir só penetração.',
    versatileTip: 'Ideal para casais iniciantes no BDSM leve/intenso.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-69',
    title: 'Duplo Oral Sincronizado (Ménage)',
    subtitle: 'Dois adorando quem está no centro',
    category: 'menage',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage • Oral Duplo',
    rating: 5,
    illustrationUrl: '/assets/art/art-duplo-oral-trio.webp',
    description: 'Uma pessoa senta-se no centro enquanto as outras duas, ajoelhadas dos lados, dividem beijos nas mãos, nos braços e no corpo, alternando para o oral.',
    instructions: [
      'Uma pessoa senta-se no centro, confortável e relaxada.',
      'As outras duas ajoelham dos lados beijando mãos, braços e corpo.',
      'Alternem a adoração para o oral, combinando os limites antes.'
    ],
    comfortTip: 'Perfeito para quebrar o gelo no início de um ménage antes da penetração.',
    activeTip: 'Sincronizem o ritmo das mãos e da boca para não sobrecarregar de uma vez só.',
    passiveTip: 'Relaxe e deixe as sensações virem de todos os lados.',
    versatileTip: 'Funciona perfeitamente em qualquer combinação (MFF, MMF, FFF, MMM).',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-70',
    title: 'Trem / Comboio (Ménage & Suruba)',
    subtitle: 'Sequência em linha onde todos dão e recebem ao mesmo tempo',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Quarto',
    focus: 'Suruba / Grupo • Ritmo Coletivo',
    rating: 5,
    illustrationUrl: '/assets/art/art-group-train.webp',
    description: 'Clássica de grupo/suruba com 3 ou mais pessoas alinhadas em pé, em fila, cada um conectado ao próximo com as mãos nos quadris.',
    instructions: [
      'Alinhem-se em pé, em fila, com as mãos nos quadris de quem está à frente.',
      'Quem está no meio recebe por trás enquanto penetra ou estimula quem está à frente.',
      'Sincronizem o balanço para criar uma onda contínua de prazer.'
    ],
    comfortTip: 'Use preservativos distintos para cada pessoa envolvida e muito lubrificante.',
    activeTip: 'Mantenha o ritmo constante acompanhando quem está atrás de você.',
    passiveTip: 'Ajuste o quadril para receber confortavelmente enquanto participa à frente.',
    versatileTip: 'A posição versátil definitiva para grupos e surubas.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-71',
    title: 'Fricção Sáfica Sentada (LGBTQIA+)',
    subtitle: 'Encaixe sentado frente a frente com atrito clitoriano intenso',
    category: 'lgbtqia',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Lésbica / Sáfica • Fricção & Olhar',
    rating: 5,
    illustrationUrl: '/assets/art/art-saphic-seated-embrace.webp',
    description: 'Sentadas frente a frente com pernas entrelaçadas e quadril colado, permitindo fricção rítmica profunda e beijos constantes.',
    instructions: [
      'Sentem-se frente a frente com uma perna dobrada por baixo e outra por cima da coxa da parceira.',
      'Aproximem a pelve até haver contato direto e confortável.',
      'Deslizem o quadril em movimento circular ou para frente e trás.'
    ],
    comfortTip: 'Um pouco de lubrificante à base de água torna o deslizamento ainda mais prazeroso.',
    activeTip: 'Puxe a parceira pela lombar para manter a pressão constante.',
    passiveTip: 'Incline o tronco levemente para trás para expor mais o clitóris.',
    versatileTip: 'Ambas chegam juntas com estímulo simultâneo.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-72',
    title: 'Abraço no Colo Versátil (Gay / LGBTQIA+)',
    subtitle: 'Abraço no colo com troca de papéis',
    category: 'lgbtqia',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Gay / Bi • Conforto & Ponto P',
    rating: 5,
    illustrationUrl: '/assets/art/art-conchinha-versatil.webp',
    description: 'Sentados abraçados, um sustenta o outro no colo de frente, com ritmo suave e carícias, no clima acolhedor da conchinha.',
    instructions: [
      'Sentados, um sustenta o outro no colo de frente, bem abraçados.',
      'Quem está no colo relaxa o peso e guia com as pernas.',
      'Ritmo suave, carícias pela frente e conversa no ouvido.'
    ],
    comfortTip: 'Excelente para quem está começando ou quer duração prolongada sem cansar.',
    activeTip: 'Mantenha estocadas curtas e firmes mirando levemente para cima.',
    passiveTip: 'Respire fundo e use a mão para guiar o encaixe inicial.',
    versatileTip: 'Basta rolar para o outro lado para trocar quem fica atrás.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-73',
    title: 'Trono do Voyeur (Exibicionismo / Cuckold)',
    subtitle: 'Casal em ação focado para quem assiste de frente',
    category: 'swing',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Voyeur & Cuckold • Visão Direta',
    rating: 5,
    illustrationUrl: '/assets/art/art-voyeur-throne.webp',
    description: 'Posição aberta voltada para a poltrona ou lado da cama onde o observador (voyeur/cuckold) tem visão total de cada expressão.',
    instructions: [
      'Quem vai observar senta-se confortavelmente em uma poltrona ou ponta da cama.',
      'O casal ou dupla posiciona-se na beirada da cama de frente para quem assiste (estilo Borboleta ou Papai e Mamãe aberto).',
      'Mantenham contato visual frequente com quem assiste para amplificar o tesão do voyeurismo.'
    ],
    comfortTip: 'Iluminação indireta (abajur quente) valoriza a cena e deixa todos mais à vontade.',
    activeTip: 'Provoque quem está assistindo com olhares e comentários durante o ato.',
    passiveTip: 'Mostre cada reação com naturalidade voltada para o observador.',
    versatileTip: 'O observador pode apenas assistir ou ser convidado a se aproximar para beijos.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-74',
    title: 'Roda de Prazer (Suruba / Festa Liberal)',
    subtitle: 'Múltiplos pares trocando carícias, oral e penetração em círculo',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Chão / Tapete',
    focus: 'Suruba / Liberal • Interação Coletiva',
    rating: 5,
    illustrationUrl: '/assets/art/art-roda-prazer-festa.webp',
    description: 'Colchões ou tapetes unidos formando um grande espaço onde 4+ pessoas exploram toques, oral e trocas livres.',
    instructions: [
      'Unam colchões ou almofadões no chão para criar espaço amplo sem limites.',
      'Comecem todos em círculo com massagem e beijos para quebrar qualquer timidez.',
      'Sigam livremente para duplas, trios ou oral coletivo respeitando sempre os limites combinados.'
    ],
    comfortTip: 'Deixem água, toalhas e preservativos de fácil acesso em volta da roda.',
    activeTip: 'Mantenha o clima inclusivo e atento aos sinais de consentimento de todos.',
    passiveTip: 'Circule livremente entre quem despertar mais química na hora.',
    versatileTip: 'Qualquer participante pode alternar entre dar, receber e observar.',
    roleFocus: 'versatil',
    isVip: true
  },
  // ==========================================
  // EXTRAS POPULARES (CAT, PRETZEL, PILEDRIVER, DAISY CHAIN, ETC.)
  // ==========================================
  {
    id: 'pos-75',
    title: 'CAT (Alinhamento Coital)',
    subtitle: 'Fricção contínua na base do clitóris com foco no orgasmo',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Clitóris • Orgasmo Sincronizado',
    rating: 5,
    illustrationUrl: '/assets/art/art-cat-embrace.webp',
    description: 'Técnica famosa baseada no Papai e Mamãe onde o ativo sobe alguns centímetros o corpo, criando pressão constante no clitóris.',
    instructions: [
      'Iniciem no Papai e Mamãe tradicional, com o corpo bem próximo.',
      'O ativo desliza o tronco cerca de 5 cm para cima, encostando a base pélvica diretamente no clitóris.',
      'Em vez de estocar fundo, façam movimentos curtos de vai-e-vem pressionando suavemente.'
    ],
    comfortTip: 'Uma das posições com maior taxa de orgasmo clitoriano durante a penetração.',
    activeTip: 'Mantenha a pressão firme para cima sem sair do contato.',
    passiveTip: 'Envolva as pernas na cintura do par para acompanhar o ritmo.',
    versatileTip: 'Ideal para alternar momentos de pressão lenta com penetração mais profunda.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-76',
    title: 'Perna no Ombro',
    subtitle: 'Uma perna apoiada no ombro para máxima profundidade',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Profundidade Extrema • Olhar Próximo',
    rating: 5,
    illustrationUrl: '/assets/art/art-single-leg-shoulder.webp',
    description: 'Clássica intensa onde quem está por baixo apoia uma ou ambas as pernas no ombro do par, fechando o ângulo.',
    instructions: [
      'Quem recebe deita de costas com o quadril levemente elevado.',
      'O ativo ajoelha-se à frente e apoia uma das pernas do par sobre o próprio ombro.',
      'Aproxime-se devagar controlando a profundidade do encaixe.'
    ],
    comfortTip: 'Comece com uma perna no ombro antes de tentar as duas para preservar o conforto.',
    activeTip: 'Segure a coxa apoiada com firmeza e avance gradualmente.',
    passiveTip: 'Use a mão livre para estimular o clitóris/frontal.',
    versatileTip: 'Troquem a perna de apoio no meio da relação.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-77',
    title: 'Pretzel (Laço Lateral)',
    subtitle: 'Corpos entrelaçados em diagonal com ângulo profundo e carícias',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Ângulo Diagonal • Conforto',
    rating: 5,
    illustrationUrl: '/assets/art/art-pretzel-side.webp',
    description: 'Muito popular nos guias modernos: quem recebe deita de lado e o ativo ajoelha-se segurando a perna superior dobrada.',
    instructions: [
      'Quem recebe deita de lado na cama.',
      'O ativo posiciona-se ajoelhado entre as pernas, deixando a perna de baixo do par estendida e elevando a perna de cima.',
      'Encaixe em diagonal com mãos livres para acariciar o quadril e rosto.'
    ],
    comfortTip: 'Entrega a mesma profundidade do Cachorrinho com muito mais contato visual.',
    activeTip: 'Apoie a perna elevada do par na sua cintura ou braço.',
    passiveTip: 'Ajuste o quadril para encontrar o ponto exato de pressão.',
    versatileTip: 'Fácil de inverter o lado sem sair da posição.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-78',
    title: 'Bate-Estaca (Piledriver)',
    subtitle: 'Acrobacia intensa com quadril elevado na vertical',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Acrobacia • Profundidade Máxima',
    rating: 4,
    illustrationUrl: '/assets/art/art-piledriver-yoga.webp',
    description: 'Posição avançada famosa na internet onde quem recebe apoia os ombros no colchão e eleva as pernas para o alto, recebendo por cima.',
    instructions: [
      'Quem recebe apoia ombros e parte superior das costas em travesseiros firmes, elevando o quadril e pernas.',
      'O ativo posiciona-se agachado ou de joelhos por cima, descendo verticalmente com cuidado.',
      'Mantenham séries curtas e controladas.'
    ],
    comfortTip: 'Não force o pescoço; apoie todo o peso nos ombros e use travesseiros.',
    activeTip: 'Segure os tornozelos ou coxas do par e controle cada centímetro da descida.',
    passiveTip: 'Indique imediatamente o limite confortável de profundidade.',
    versatileTip: 'Ideal para momentos curtos de adrenalina antes de deitar.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-79',
    title: 'Yab-Yum (Abraço Tântrico)',
    subtitle: 'Sentados em lótus respirando juntos sem pressa',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Chão / Tapete',
    focus: 'Tantrismo • Energia & Conexão',
    rating: 5,
    illustrationUrl: '/assets/art/art-yab-yum-tantra.webp',
    description: 'Posição sagrada do tantra: ambos sentam-se frente a frente em abraço completo, sincronizando respiração e movimentos sutis.',
    instructions: [
      'O ativo senta-se com as pernas cruzadas sobre almofadas ou tapete.',
      'Quem recebe senta no colo de frente, envolvendo a cintura do par com as pernas.',
      'Sincronizem a respiração olhando nos olhos e movendo a pelve em ondas suaves.'
    ],
    comfortTip: 'Excelente para prolongar o prazer por 20 a 30 minutos sem exaustão.',
    activeTip: 'Mantenha as mãos apoiadas na base da coluna do par.',
    passiveTip: 'Acompanhe o ritmo da respiração em vez de acelerar.',
    versatileTip: 'Funciona para qualquer casal que busca conexão profunda.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-80',
    title: '69 Lateral (Sideways 69)',
    subtitle: 'Oral simultâneo deitados de lado com conforto total',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Oral Duplo • Sem Peso',
    rating: 5,
    illustrationUrl: '/assets/art/art-head-to-foot-side.webp',
    description: 'Alternativa confortável ao 69 tradicional: ambos ficam deitados de lado em direções opostas, sem peso sobre o rosto.',
    instructions: [
      'Deitem-se de lado frente a frente, com a cabeça de cada um próxima à região íntima do outro.',
      'Apoiem a cabeça no braço ou travesseiro fino para aliviar o pescoço.',
      'Sincronizem língua e mãos em ritmo confortável para ambos.'
    ],
    comfortTip: 'A melhor versão do 69 para sessões longas sem cansar pescoço ou braços.',
    activeTip: 'Use a mão livre para acariciar coxas e glúteos.',
    passiveTip: 'Relaxe os quadris e aproveite sem pressa.',
    versatileTip: 'Igualdade total de prazer simultâneo.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-81',
    title: 'Margarida (Daisy Chain — Suruba)',
    subtitle: 'Círculo de sexo oral simultâneo para 3 ou mais pessoas',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Suruba / Grupo • Oral em Círculo',
    rating: 5,
    illustrationUrl: '/assets/art/art-group-star.webp',
    description: 'Clássica de festas liberais e surubas: 3 ou mais pessoas formam um círculo onde cada uma faz e recebe sexo oral ao mesmo tempo.',
    instructions: [
      'Deitem-se de lado formando um triângulo (3 pessoas) ou círculo (4+ pessoas).',
      'Cada participante posiciona o rosto na região íntima da pessoa à frente enquanto recebe da pessoa atrás.',
      'Revezem o sentido ou evoluam para duplas quando o clima esquentar.'
    ],
    comfortTip: 'Tenham lenços, água e preservativos/barreiras acessíveis ao redor.',
    activeTip: 'Mantenha o foco em quem está à sua frente sem perder o ritmo.',
    passiveTip: 'Relaxe para aproveitar o estímulo enquanto estimula.',
    versatileTip: 'Funciona em qualquer grupo (MFF, MMF, LGBTQIA+ ou misto).',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-82',
    title: 'Sanduíche Lateral (Ménage Confortável)',
    subtitle: 'Três pessoas deitadas de lado em sintonia perfeita',
    category: 'menage',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage • Conforto & Carícias',
    rating: 5,
    illustrationUrl: '/assets/art/art-menage-side-spoon.webp',
    description: 'Três pessoas deitadas de lado: quem fica no centro recebe beijos/oral pela frente e penetração/carícias por trás ao mesmo tempo.',
    instructions: [
      'A pessoa do centro deita de lado confortavelmente.',
      'Um parceiro encaixa-se por trás em Conchinha.',
      'O terceiro parceiro deita de frente para beijos, estímulo nos seios/peito ou sexo oral.'
    ],
    comfortTip: 'Uma das posições de ménage mais confortáveis para durar bastante tempo.',
    activeTip: 'Sincronizem toques suaves com o ritmo de trás.',
    passiveTip: 'Deixe-se envolver pelos dois lados sem precisar sustentar peso.',
    versatileTip: 'Podem trocar quem fica no meio a cada rodada.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-83',
    title: 'Canguru (Em Pé com Apoio)',
    subtitle: 'Encaixe em pé com uma perna erguida no quadril',
    category: 'acrobaticas',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Em Pé',
    focus: 'Em Pé • Olhar & Pegada',
    rating: 4,
    illustrationUrl: '/assets/art/art-standing-dip.webp',
    description: 'Versão mais acessível da Bailarina: quem recebe apoia um pé no chão e envolve a outra perna na cintura do ativo.',
    instructions: [
      'Fiquem de frente um para o outro, próximos a uma parede ou móvel firme se quiserem apoio.',
      'Quem recebe ergue uma das pernas passando pelo quadril do ativo.',
      'O ativo segura firme sob a coxa erguida e conduz o movimento.'
    ],
    comfortTip: 'Muito mais fácil de equilibrar do que segurar a pessoa inteira no ar.',
    activeTip: 'Dobre levemente os joelhos para alinhar a altura do quadril.',
    passiveTip: 'Apoie as mãos nos ombros do par para dar impulso.',
    versatileTip: 'Ótima para rapidinhas na cozinha, corredor ou banheiro.',
    roleFocus: 'ativo',
    isVip: false
  },
  {
    id: 'pos-84',
    title: 'Vênus (Venus — Sexpositions.club)',
    subtitle: 'Encaixe inclinado com pernas cruzadas sobre o ativo',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Clitóris / Próstata • Controle',
    rating: 5,
    illustrationUrl: '/assets/art/art-venus-sit.webp',
    description: 'Uma das posições mais famosas do diretório Sexpositions.club: quem está por cima apoia os pés para trás inclinando o tronco.',
    instructions: [
      'O ativo deita de costas com as pernas levemente dobradas formando apoio.',
      'Quem recebe senta por cima inclinando o tronco para frente e apoiando as mãos no colchão ao lado dos ombros do par.',
      'O movimento de deslizar para frente e para trás gera atrito intenso.'
    ],
    comfortTip: 'Ideal para manter o rosto próximo para beijos e respiração no ouvido.',
    activeTip: 'Apoie os joelhos contra os glúteos do par para ajudar no ritmo.',
    passiveTip: 'Use a inclinação do tronco para dosar a pressão interna.',
    versatileTip: 'Facilmente alternável com a Vaqueira Clássica.',
    roleFocus: 'passivo',
    isVip: true
  },
  // ==========================================
  // SELEÇÃO DE VERÃO, MESTRE, ANTIGA & PROFISSIONAL (POS-85 A POS-110)
  // ==========================================
  {
    id: 'pos-85',
    title: 'Borda da Piscina (Seleção de Verão)',
    subtitle: 'Sentada na borda da piscina com água refrescante',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Em Pé',
    focus: 'Verão • Água & Profundidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-pool-edge.webp',
    description: 'Quem recebe senta na borda da piscina enquanto o ativo permanece dentro da água na altura exata do quadril.',
    instructions: [
      'Estenda uma toalha macia na borda da piscina para sentar confortavelmente.',
      'O ativo entra na água rasa de frente e ajusta a altura dobrando levemente os joelhos.',
      'Segurem-se pelos ombros e cintura mantendo ritmo suave.'
    ],
    comfortTip: 'Use lubrificante à base de silicone, pois a água lava a lubrificação natural.',
    activeTip: 'Aproveite a leveza da água para sustentar as pernas do par.',
    passiveTip: 'Apoie as mãos atrás do corpo na borda para inclinar o quadril.',
    versatileTip: 'Ótima em piscinas aquecidas à noite ou hidromassagem.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-86',
    title: 'Rede Balançante (Seleção de Verão)',
    subtitle: 'Balanço natural da rede multiplicando o ritmo',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Sofá',
    focus: 'Verão • Balanço Contínuo',
    rating: 5,
    illustrationUrl: '/assets/art/art-hammock-summer.webp',
    description: 'O ativo senta-se atravessado na rede firme enquanto quem recebe senta no colo de frente, usando o embalo natural.',
    instructions: [
      'Verifique se os ganchos da rede suportam bem o peso de ambos.',
      'O ativo senta no centro da rede com pés no chão para dar impulso.',
      'Quem recebe monta de frente abraçando o pescoço e aproveitando o balanço.'
    ],
    comfortTip: 'Mantenham os pés do ativo próximos ao chão para estabilidade.',
    activeTip: 'Use o impulso dos pés para criar movimento sem esforço.',
    passiveTip: 'Incline-se para trás segurando nas bordas laterais da rede.',
    versatileTip: 'Pode ser feita também deitada de lado em redes largas.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-87',
    title: 'Banco Traseiro (Seleção de Verão)',
    subtitle: 'Vaqueira compacta com adrenalina dentro do carro',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Sofá',
    focus: 'Carro • Adrenalina & Rapidinha',
    rating: 5,
    illustrationUrl: '/assets/art/art-car-backseat.webp',
    description: 'Adaptação perfeita para o banco de trás do carro: banco dianteiro empurrado para frente e controle total por cima.',
    instructions: [
      'Empurre os bancos da frente ao máximo para ganhar espaço.',
      'O ativo senta ou recosta no banco traseiro.',
      'Quem recebe monta de frente ou de costas apoiando as mãos no encosto.'
    ],
    comfortTip: 'Estacione em local seguro e discreto; leve lenços umedecidos.',
    activeTip: 'Guie o quadril do par para evitar bater a cabeça no teto.',
    passiveTip: 'Mantenha o tronco levemente inclinado para frente.',
    versatileTip: 'Também funciona no banco do carona bem reclinado.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-88',
    title: 'Espreguiçadeira ao Sol (Verão)',
    subtitle: 'De costas com pernas apoiadas nos braços da cadeira',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Sofá',
    focus: 'Verão • Relaxamento',
    rating: 4,
    illustrationUrl: '/assets/art/art-sun-lounger.webp',
    description: 'Posição descontraída em espreguiçadeira ou sofá reclinado para preliminares longas ao ar livre privativo.',
    instructions: [
      'Recline a espreguiçadeira com uma toalha grande por baixo.',
      'Quem recebe senta na ponta enquanto o ativo ajoelha ou encaixa de frente.',
      'Mantenham movimentos lentos e mãos livres.'
    ],
    comfortTip: 'Evite exposição direta ao sol forte por muito tempo.',
    activeTip: 'Segure na cintura para manter o encaixe firme.',
    passiveTip: 'Relaxe os ombros e aproveite o vento.',
    versatileTip: 'Ideal para férias em chalé ou varanda privativa.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-89',
    title: 'Lótus do Sussurro (Seleção de Mestre)',
    subtitle: 'Sussurro no ouvido, pernas entrelaçadas',
    category: 'controle',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Chão / Tapete',
    focus: 'Mestre • Equilíbrio & Profundidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-ear-whisper-sit.webp',
    description: 'Sentados de frente com pernas entrelaçadas, um sussurra no ouvido do outro enquanto o encaixe acontece no colo, em ritmo lento e íntimo.',
    instructions: [
      'Sentem-se de frente com as pernas entrelaçadas e almofadas de apoio.',
      'Um sussurra no ouvido do outro enquanto se encaixam no colo.',
      'Movimento lento de balanço, respiração sincronizada.'
    ],
    comfortTip: 'Mantenha a coluna alongada para não perder o equilíbrio.',
    activeTip: 'Apoie as mãos nas coxas ou seios/peito do par.',
    passiveTip: 'Controle a descida usando a força das panturrilhas.',
    versatileTip: 'Variação avançada da Lótus tradicional.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-90',
    title: 'Pêndulo (Seleção de Mestre)',
    subtitle: 'Balanço alternado em pé com apoio nos braços',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Mestre • Ritmo Pendular',
    rating: 4,
    illustrationUrl: '/assets/art/art-pendulo-swing.webp',
    description: 'Ambos em pé frente a frente; quem recebe eleva uma perna por vez alternando como um pêndulo.',
    instructions: [
      'Encostem-se próximos a uma parede ou móvel.',
      'Quem recebe apoia uma perna no quadril do ativo e troca de perna após alguns minutos.',
      'O ativo acompanha o balanço lateral.'
    ],
    comfortTip: 'Descanse as pernas trocando de lado sempre que sentir fadiga.',
    activeTip: 'Mantenha a base firme com os pés afastados.',
    passiveTip: 'Use os ombros do par como ponto de apoio.',
    versatileTip: 'Dinâmica excelente para manter o ritmo vivo.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-91',
    title: 'Roda-Gigante (Seleção de Mestre)',
    subtitle: 'Giro completo de 360 graus mantendo o encaixe',
    category: 'acrobaticas',
    complexity: 'Avançado',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Mestre • Transição Contínua',
    rating: 5,
    illustrationUrl: '/assets/art/art-roda-gigante.webp',
    description: 'Sequência fluida onde o casal gira da Vaqueira Clássica para Lateral, depois Invertida e volta sem desencaixar.',
    instructions: [
      'Comecem na Vaqueira Clássica com boa lubrificação.',
      'Quem está por cima gira 90 graus para cada lado a cada 1 minuto.',
      'Completem a volta inteira sentindo cada ângulo interno.'
    ],
    comfortTip: 'Faça os giros bem devagar para não torcer ou desconectar.',
    activeTip: 'Ajude guiando o quadril do par a cada quarto de volta.',
    passiveTip: 'Mantenha a pressão para baixo durante a rotação.',
    versatileTip: 'Transforma uma única posição em quatro sensações diferentes.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-92',
    title: 'Escorpião (Seleção de Mestre)',
    subtitle: 'Apoio elevado sobre uma perna dobrada e tronco arqueado',
    category: 'acrobaticas',
    complexity: 'Acrobático',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Mestre • Flexibilidade',
    rating: 4,
    illustrationUrl: '/assets/art/art-scorpion-kneel.webp',
    description: 'Quem recebe apoia o peso em um joelho e nas mãos, elevando a outra perna para trás como a cauda de um escorpião.',
    instructions: [
      'Quem recebe fica de joelhos apoiado nas mãos.',
      'Ergue uma das pernas esticada para trás enquanto o ativo entra por trás segurando a coxa.',
      'Mantenham o ritmo controlado.'
    ],
    comfortTip: 'Exige bom alongamento posterior de coxa; aqueça antes.',
    activeTip: 'Segure a perna elevada para ajudar no equilíbrio.',
    passiveTip: 'Mantenha o abdômen firme para proteger a lombar.',
    versatileTip: 'Troque a perna elevada após 1 minuto.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-93',
    title: 'Serpente (Seleção Antiga)',
    subtitle: 'Ondulação lenta de corpo inteiro deitados de bruços',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Antiga • Sensualidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-serpente-wave.webp',
    description: 'Posição clássica do Kamasutra antigo onde os corpos deslizam em ondas suaves da cabeça aos pés.',
    instructions: [
      'Quem recebe deita de bruços com as pernas relaxadas.',
      'O ativo deita por cima alinhando coluna com coluna e encaixando o quadril.',
      'Façam movimentos ondulantes com a pelve sem levantar o peito.'
    ],
    comfortTip: 'A fricção corporal integral libera muito calor e intimidade.',
    activeTip: 'Beije a nuca e os ombros durante todo o movimento.',
    passiveTip: 'Relaxe os glúteos para permitir entrada suave e profunda.',
    versatileTip: 'Perfeita para noites românticas e lentas.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-94',
    title: 'Concha Aberta (Seleção Antiga)',
    subtitle: 'Pernas dobradas ao peito no Papai e Mamãe profundo',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Antiga • Ponto G Profundo',
    rating: 5,
    illustrationUrl: '/assets/art/art-open-shell.webp',
    description: 'Clássica do Kamasutra onde quem recebe traz os joelhos bem próximos ao peito, expondo o ângulo máximo.',
    instructions: [
      'Quem recebe deita de costas e abraça os próprios joelhos em direção ao peito.',
      'O ativo entra ajoelhado inclinando o tronco suavemente para frente.',
      'Avance devagar respeitando o limite confortável de profundidade.'
    ],
    comfortTip: 'Ideal para quem gosta de penetração bem profunda com contato visual.',
    activeTip: 'Controle a força para não pressionar demais o abdômen do par.',
    passiveTip: 'Ajuste o quanto dobra os joelhos para dosar a profundidade.',
    versatileTip: 'Pode ser suavizada apoiando os pés no peito do ativo.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-95',
    title: 'Fênix (Seleção Antiga)',
    subtitle: 'Elevação pélvica lateral com apoio no cotovelo',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Antiga • Lateral Suave',
    rating: 4,
    illustrationUrl: '/assets/art/art-phoenix-rise.webp',
    description: 'Variante antiga de lado onde ambos se apoiam parcialmente nos cotovelos mantendo olhar fixo e mãos livres.',
    instructions: [
      'Deitem de lado frente a frente com as pernas entrelaçadas.',
      'Apoiem o tronco levemente nos antebraços para ganhar amplitude no quadril.',
      'Mantenham o ritmo sincronizado com beijos constantes.'
    ],
    comfortTip: 'Coloque um travesseiro entre os joelhos se preferir mais altura.',
    activeTip: 'Use a mão livre para acariciar a face e pescoço.',
    passiveTip: 'Envolva a perna superior na cintura do par.',
    versatileTip: 'Muito confortável para manter a conversa e provocação.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-96',
    title: 'Esfinge (Seleção Profissional)',
    subtitle: 'De bruços apoiado nos cotovelos em arco firme',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Chão / Tapete',
    focus: 'Profissional • Arco Lombar',
    rating: 4,
    illustrationUrl: '/assets/art/art-esfinge-regal.webp',
    description: 'Quem recebe apoia os antebraços no tapete ou cama olhando para frente, criando curvatura acentuada na lombar.',
    instructions: [
      'Quem recebe deita de bruços e ergue o peito apoiando os cotovelos.',
      'O ativo ajoelha-se por trás segurando firme nos quadris.',
      'Movimentos ritmados mantêm pressão constante na parede frontal.'
    ],
    comfortTip: 'Use tapete macio ou edredom dobrado sob os cotovelos.',
    activeTip: 'Incline-se levemente para frente para variar o ângulo.',
    passiveTip: 'Mantenha o peito aberto e respiração fluida.',
    versatileTip: 'Ótima transição para o Cachorrinho tradicional.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-97',
    title: 'Leque (Seleção Profissional)',
    subtitle: 'Pernas abertas em leque apoiadas na cabeceira',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profissional • Amplitude',
    rating: 5,
    illustrationUrl: '/assets/art/art-fan-stretch.webp',
    description: 'Quem recebe apoia os pés abertos na parede ou cabeceira da cama enquanto o ativo entra por cima em ângulo amplo.',
    instructions: [
      'Deitem com os pés voltados para a parede ou cabeceira firme.',
      'Quem recebe apoia os pés afastados na superfície vertical.',
      'O ativo ajoelha-se entre as pernas conduzindo o ritmo.'
    ],
    comfortTip: 'Apoiar os pés na parede dá muito mais impulso para quem está por baixo.',
    activeTip: 'Aproveite a abertura para estimular o clitóris/base com o polegar.',
    passiveTip: 'Empurre suavemente a parede para controlar a contra-pressão.',
    versatileTip: 'Excelente para intensificar o ritmo final.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-98',
    title: 'Trono Real (Seleção Profissional)',
    subtitle: 'Sentado na beira da cama com pernas penduradas',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profissional • Beira da Cama',
    rating: 5,
    illustrationUrl: '/assets/art/art-trono-real-lap.webp',
    description: 'O ativo senta na beira da cama com os pés firmes no chão e quem recebe senta no colo de costas ou frente.',
    instructions: [
      'O ativo senta na borda da cama mantendo a coluna apoiada ou ereta.',
      'Quem recebe senta no colo apoiando os pés no chão para impulsionar.',
      'Usem o colchão como amortecedor natural para saltos suaves.'
    ],
    comfortTip: 'Muito menos cansativa para os joelhos do que na cama plana.',
    activeTip: 'Segure na cintura ou nádegas para ajudar a erguer o par.',
    passiveTip: 'Use a força das coxas apoiadas no chão para ditar a velocidade.',
    versatileTip: 'Fácil de alternar entre frente e costas.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-99',
    title: 'Sussurro Lateral (Seleção Profissional)',
    subtitle: 'Oral ou penetração lateral com rosto colado no ouvido',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Profissional • Dirty Talk',
    rating: 4,
    illustrationUrl: '/assets/art/art-missionary.webp',
    description: 'Deitados colados, um sobre o outro de frente, o ativo mantém os lábios junto ao ouvido do par para provocar com palavras ousadas.',
    instructions: [
      'Deitem colados de frente, um sobre o outro, ajustando o quadril para encaixe firme.',
      'O ativo aproxima o rosto do pescoço e orelha do par.',
      'Combine movimentos lentos e profundos com dirty talk no ouvido.'
    ],
    comfortTip: 'Ideal para casais que adoram estímulo auditivo junto com o toque.',
    activeTip: 'Sussurre o que está sentindo e dê comandos leves.',
    passiveTip: 'Incline a cabeça para trás apoiando no ombro do par.',
    versatileTip: 'Funciona perfeitamente tanto em Esquenta quanto em Kama +18.',
    roleFocus: 'ativo',
    isVip: false
  },
  {
    id: 'pos-100',
    title: 'Lâmina (Seleção Profissional)',
    subtitle: 'Pernas fechadas para cima apoiadas no peito do ativo',
    category: 'profundidade',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Profissional • Fricção Justa',
    rating: 5,
    illustrationUrl: '/assets/art/art-lamina-blade.webp',
    description: 'Quem recebe estica as pernas juntas para cima apoiando os tornozelos no peito ou ombros do ativo.',
    instructions: [
      'Quem recebe deita de costas e eleva as duas pernas juntas a 90 graus.',
      'O ativo ajoelha-se colado, segurando as panturrilhas juntas.',
      'O canal fica mais estreito e a penetração super intensa.'
    ],
    comfortTip: 'Use bastante lubrificante pois a posição gera atrito máximo.',
    activeTip: 'Mantenha ritmo curto e firme sem dobrar demais o par.',
    passiveTip: 'Apoie as mãos nas próprias coxas ou no lençol.',
    versatileTip: 'Uma das favoritas para atingir o clímax rapidamente.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-101',
    title: 'Perna Puxada Ajoelhado',
    subtitle: 'Ajoelhado segurando as pernas de quem está deitado',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profissional • Alinhamento Pélvico',
    rating: 5,
    illustrationUrl: '/assets/art/art-pillow-hips.webp',
    description: 'Quem recebe deita de costas e o par ajoelha entre as pernas, segurando as coxas e puxando o quadril para perto a cada movimento.',
    instructions: [
      'Quem recebe deita de costas com as pernas flexionadas.',
      'O par ajoelha entre as pernas segurando as coxas com firmeza.',
      'Puxe o quadril para perto em ritmo cadenciado, ajustando o ângulo.'
    ],
    comfortTip: 'Um travesseiro sob o quadril de quem está deitado melhora o ângulo.',
    activeTip: 'Mantenha o corpo próximo para estimular a região externa.',
    passiveTip: 'Balance levemente o quadril acompanhando cada entrada.',
    versatileTip: 'Funciona para literalmente qualquer casal.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-102',
    title: 'Arco Invertido (Seleção de Mestre)',
    subtitle: 'Vaqueira reclinada apoiada nas canelas do ativo',
    category: 'acrobaticas',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Mestre • Curvatura Invertida',
    rating: 4,
    illustrationUrl: '/assets/art/art-arco-invertido.webp',
    description: 'Na Vaqueira Clássica, quem está por cima inclina o corpo todo para trás apoiando as mãos nos tornozelos do par.',
    instructions: [
      'Comecem na Vaqueira Clássica.',
      'Quem está por cima inclina-se para trás devagar apoiando as mãos nas canelas do ativo.',
      'Movam o quadril para frente e para trás criando pressão frontal intensa.'
    ],
    comfortTip: 'Não faça se sentir desconforto nos joelhos; apoie com almofadas.',
    activeTip: 'Segure na cintura do par para dar segurança durante a inclinação.',
    passiveTip: 'Mantenha o pescoço alinhado olhando para o teto ou para frente.',
    versatileTip: 'Proporciona uma visão incrível para quem está por baixo.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-103',
    title: 'Abraço da Pantera (Seleção Profissional)',
    subtitle: 'Ajoelhados frente a frente com abraço apertado',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Chão / Tapete',
    focus: 'Profissional • Contato Total',
    rating: 5,
    illustrationUrl: '/assets/art/art-panther-embrace.webp',
    description: 'Ambos ficam de joelhos frente a frente abraçados, movendo o quadril em ritmo curto e intenso.',
    instructions: [
      'Ajoelhem-se frente a frente sobre um tapete macio ou cama.',
      'Quem recebe abre levemente os joelhos encaixando os quadris.',
      'Abracem-se firme pelos ombros e nuca movimentando apenas a pelve.'
    ],
    comfortTip: 'Coloque almofadas sob os joelhos se fizerem no chão.',
    activeTip: 'Segure as nádegas para puxar o par contra você.',
    passiveTip: 'Apoie o rosto no pescoço do ativo.',
    versatileTip: 'Muito intensa emocional e fisicamente.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-104',
    title: 'Ajoelhado por Trás Abraçado',
    subtitle: 'De joelhos atrás, abraçando quem está de bruços',
    category: 'controle',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Mestre • Força nas Pernas',
    rating: 5,
    illustrationUrl: '/assets/art/art-cowgirl-hug.webp',
    description: 'Quem recebe deita de bruços e o par ajoelha atrás, inclinado sobre as costas, abraçando e conduzindo o ritmo colado ao corpo.',
    instructions: [
      'Quem recebe deita de bruços com as pernas estendidas.',
      'O par ajoelha atrás, inclinando o tronco sobre as costas e abraçando a cintura.',
      'Ritmo curto e colado, com beijos na nuca e nos ombros.'
    ],
    comfortTip: 'Um travesseiro sob o quadril de quem está de bruços alinha o encaixe.',
    activeTip: 'Ajude sustentando parte do peso pelos quadris.',
    passiveTip: 'Proporciona o controle vertical mais rápido e intenso da Vaqueira.',
    versatileTip: 'Ótima para acelerar o clímax nos minutos finais.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-105',
    title: 'Balé na Barra (Pia / Balcão)',
    subtitle: 'Sentada no balcão da cozinha ou pia do banheiro',
    category: 'acrobaticas',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Profissional • Balcão / Pia',
    rating: 5,
    illustrationUrl: '/assets/art/art-counter-lift.webp',
    description: 'Quem recebe senta na altura perfeita de um balcão ou pia firme enquanto o ativo fica em pé entre as pernas.',
    instructions: [
      'Escolha uma bancada firme e limpa (toalha por baixo garante conforto).',
      'Quem recebe senta na borda e envolve a cintura do ativo com as pernas.',
      'O ativo fica em pé com postura reta e ritmo firme.'
    ],
    comfortTip: 'Altura ideal dispensa qualquer esforço de sustentação.',
    activeTip: 'Segure nas coxas ou apoie as mãos na bancada.',
    passiveTip: 'Incline-se para trás apoiando as mãos na pedra.',
    versatileTip: 'Clássica espontânea fora do quarto.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-106',
    title: 'Travesseiro Mágico (Oral Passivo)',
    aliases: '68 dela oral nela',
    subtitle: 'Oral relaxante com quadril elevado em almofada',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Oral • Conforto Total',
    rating: 5,
    illustrationUrl: '/assets/art/art-travesseiro-magico.webp',
    description: 'Quem recebe deita totalmente relaxado com um travesseiro sob o quadril, deixando o ângulo perfeito para o oral sem cansar o pescoço do par.',
    instructions: [
      'Coloque um travesseiro sob os quadris de quem recebe.',
      'Quem faz o oral acomoda-se de bruços entre as pernas.',
      'Combine língua suave, sucção leve e dedos sincronizados.'
    ],
    comfortTip: 'Elimina tensão cervical e permite sessões longas de preliminar.',
    activeTip: 'Mantenha ritmo constante quando notar que o par está perto do clímax.',
    passiveTip: 'Relaxe completamente e guie a pressão com a mão na nuca.',
    versatileTip: 'Ideal para abrir qualquer noite.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-107',
    title: 'Despertar Matinal (Conchinha Preguiçosa)',
    subtitle: 'Penetração suave logo ao acordar sem sair das cobertas',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Leve',
    location: 'Cama',
    focus: 'Clássica • Manhã Preguiçosa',
    rating: 5,
    illustrationUrl: '/assets/art/art-morning-blanket.webp',
    description: 'Movimentos curtos e sonolentos debaixo do edredom para começar o dia com prazer lento.',
    instructions: [
      'Permaneçam deitados de lado em Conchinha ainda debaixo das cobertas.',
      'O ativo encaixa devagar sem pressa.',
      'Acompanhem com beijos no ombro e carícias leves.'
    ],
    comfortTip: 'Use um pouco de lubrificante ao lado da cama para facilitar ao acordar.',
    activeTip: 'Mantenha o ritmo bem calmo e envolvente.',
    passiveTip: 'Apenas encoste o quadril para trás e aproveite.',
    versatileTip: 'Funciona em qualquer manhã.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-108',
    title: 'Êxtase em Pé na Porta',
    subtitle: 'Apoio firme no batente da porta para pressão profunda',
    category: 'acrobaticas',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Adrenalina • Em Pé',
    rating: 4,
    illustrationUrl: '/assets/art/art-extase-porta.webp',
    description: 'Quem recebe apoia as mãos e ombros no batente da porta enquanto o ativo entra por trás com base firme.',
    instructions: [
      'Quem recebe segura os dois lados do batente da porta inclinando o tronco.',
      'O ativo encaixa por trás segurando firme na cintura.',
      'Usem a tração dos braços no batente para ampliar a pressão.'
    ],
    comfortTip: 'Excelente opção em pé sem precisar erguer ninguém.',
    activeTip: 'Dobre levemente os joelhos para alinhar o encaixe.',
    passiveTip: 'Puxe suavemente o batente para trás encontrando o ritmo.',
    versatileTip: 'Ótima para surpreender o par ao chegar em casa.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-109',
    title: 'Cachoeira no Sofá (Oral Invertido)',
    subtitle: 'Cabeça pendurada no braço do sofá para oral profundo',
    category: 'oral',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Sofá',
    focus: 'Oral Profundo • Ângulo Reto',
    rating: 5,
    illustrationUrl: '/assets/art/art-waterfall-sofa.webp',
    description: 'Quem faz o oral deita de costas no sofá deixando a cabeça apoiada para trás na borda, alinhando a garganta em linha reta.',
    instructions: [
      'Quem faz o oral deita-se no sofá com o pescoço suavemente reclinado na borda.',
      'O par fica em pé à frente aproximando-se devagar.',
      'O ângulo reto reduz o reflexo e permite profundidade incrível.'
    ],
    comfortTip: 'Quem está em pé deve sempre respeitar o ritmo e pausas de quem está deitado.',
    activeTip: 'Mantenha uma mão apoiada no sofá e avance com suavidade.',
    passiveTip: 'Respire pelo nariz e use um toque na coxa como sinal de pausa.',
    versatileTip: 'Muito popular para casais que curtem garganta profunda.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-110',
    title: 'Cavalheiro de Honra (Seleção Antiga)',
    subtitle: 'Ajoelhado em reverência com oral seguido de penetração',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Antiga • Devoção & Preliminar',
    rating: 5,
    illustrationUrl: '/assets/art/art-cavalheiro-honra.webp',
    description: 'Quem recebe senta-se na beirada da cama como em um trono enquanto o par ajoelha-se à frente para oral e penetração contínua.',
    instructions: [
      'Quem recebe senta na beira da cama com as pernas abertas.',
      'O parceiro ajoelha-se no chão/tapete à frente iniciando com beijos nas coxas e sexo oral.',
      'Quando ambos estiverem no auge, ergam-se suavemente para continuar na borda da cama.'
    ],
    comfortTip: 'Coloque uma almofada sob os joelhos para conforto total.',
    activeTip: 'Alterne ritmo lento e rápido no oral antes de subir.',
    passiveTip: 'Passe os dedos pelos cabelos do par guiando o prazer.',
    versatileTip: 'Combina perfeitamente preliminar e ato principal sem quebrar o clima.',
    roleFocus: 'ativo',
    isVip: false
  },
  // ==========================================
  // FETICHES, MÉNAGE MMF/MFF, SWING, SURUBA 5-6+ & PAPÉIS (POS-111 A POS-130)
  // ==========================================
  {
    id: 'pos-111',
    title: 'Shibari / Amarração Sentada (Fetiche BDSM)',
    subtitle: 'Pulsos e tornozelos amarrados com corda macia em posição sentada',
    category: 'controle',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Chão / Tapete',
    focus: 'Fetiche Shibari • Restrição & Entrega',
    rating: 5,
    illustrationUrl: '/assets/art/art-shibari-ribbon.webp',
    description: 'Quem recebe fica sentado ou ajoelhado com os braços amarrados atrás das costas, recebendo carícias, oral e penetração controlada.',
    instructions: [
      'Use corda de algodão macia sem apertar demais os pulsos.',
      'Amarre os pulsos atrás das costas com folga de dois dedos e deixe o par sentado em almofadas.',
      'Alterne beijos no pescoço, oral e penetração lenta mantendo o controle total.'
    ],
    comfortTip: 'Tenha sempre uma tesoura sem ponta por perto e palavra de segurança combinada.',
    activeTip: 'Comande o ritmo com firmeza e olhe nos olhos durante cada movimento.',
    passiveTip: 'Entregue-se à imobilização e foque na respiração profunda.',
    versatileTip: 'Após soltar as cordas, invertam os papéis.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-112',
    title: 'Pegging no Sofá (Cintaralho / Inversão)',
    subtitle: 'Quem recebe apoia no sofá enquanto a parceira assume com cinta',
    category: 'lgbtqia',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Sofá',
    focus: 'Fetiche Pegging • Inversão de Papéis',
    rating: 5,
    illustrationUrl: '/assets/art/art-sofa-kneel-embrace.webp',
    description: 'Inversão empoderadora onde a parceira usa strap-on (cintaralho) e conduz o ritmo por trás no braço do sofá.',
    instructions: [
      'Quem recebe apoia o tronco no braço ou assento do sofá empinando o quadril.',
      'Prepare a região com bastante lubrificante à base de água e dilatação calma.',
      'Quem está no papel ativo encaixa devagar segurando a cintura e estimulando a frente com a mão.'
    ],
    comfortTip: 'Use prótese macia de silicone e comece com ritmo bem lento.',
    activeTip: 'Ajuste bem as alças da cinta para ter firmeza no quadril.',
    passiveTip: 'Respire fundo na entrada inicial e guie a velocidade.',
    versatileTip: 'Perfeita para casais que gostam de trocar quem domina.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-113',
    title: 'Chuva Dourada no Box (Fetiche Extremo)',
    subtitle: 'Prática consensual no chuveiro com limpeza imediata',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Chuveiro',
    focus: 'Fetiche Golden Shower • Água & Entrega',
    rating: 4,
    illustrationUrl: '/assets/art/art-chuva-dourada-box.webp',
    description: 'Para casais que curtem golden shower consensual: um fica sentado ou ajoelhado no box enquanto o outro conduz a prática sob água morna.',
    instructions: [
      'Combinem previamente os limites exatos (apenas pernas/corpo ou completo) dentro do box.',
      'Hidratem-se bem antes e deixem o chuveiro ligado em temperatura morna.',
      'Finalizem com banho completo e muito carinho.'
    ],
    comfortTip: 'O box do chuveiro garante higiene imediata e zero bagunça.',
    activeTip: 'Respeite 100% os limites combinados antes de entrar no banho.',
    passiveTip: 'Use a palavra de pausa se quiser encerrar ou mudar para banho normal.',
    versatileTip: 'Podem alternar logo em seguida para sexo em pé no chuveiro.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-114',
    title: 'Adoração Corporal / Worship (Fetiche)',
    subtitle: 'Devoção completa dos pés ao rosto antes da penetração',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Fetiche Worship • Submissão & Oral',
    rating: 5,
    illustrationUrl: '/assets/art/art-body-worship-recline.webp',
    description: 'Um dos parceiros assume o trono na cama enquanto o outro beija, lambe e adora cada centímetro do corpo (pés, pernas, seios, glúteos).',
    instructions: [
      'Quem recebe a adoração deita ou recosta nos travesseiros como realeza.',
      'O parceiro adorador começa pelos pés e vai subindo com beijos úmidos e elogios.',
      'Finalize com sexo oral dedicado até o clímax ou penetração.'
    ],
    comfortTip: 'Não tenha pressa — o foco aqui é a devoção lenta.',
    activeTip: 'Valorize cada zona erógena sem pular direto para o final.',
    passiveTip: 'Apenas receba, comande com a mão e aproveite os elogios.',
    versatileTip: 'Ótima para alternar quem é adorado em cada noite.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-115',
    title: 'Dupla Vaqueira (Ménage Feminino MFF)',
    subtitle: 'Uma mulher na montada e a outra no rosto em facesitting',
    category: 'menage',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage Feminino • Duplo Controle',
    rating: 5,
    illustrationUrl: '/assets/art/art-dupla-vaqueira-mff.webp',
    description: 'Enquanto uma mulher cavalga na Vaqueira, a segunda mulher senta sobre o rosto do parceiro (ou beija a outra em cima), formando prazer simultâneo.',
    instructions: [
      'O parceiro deita de costas bem apoiado no centro da cama.',
      'A primeira mulher monta no quadril conduzindo a penetração.',
      'A segunda mulher posiciona-se no rosto para oral ou de frente para beijar e estimular a primeira.'
    ],
    comfortTip: 'Revezem as posições entre as duas mulheres a cada 3 a 5 minutos.',
    activeTip: 'Use as mãos livres para acariciar as duas ao mesmo tempo.',
    passiveTip: 'Sintam-se livres para interagir diretamente uma com a outra.',
    versatileTip: 'Altamente estimulante para trios MFF.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-116',
    title: 'Trono da Rainha (Ménage Masculino MMF)',
    subtitle: 'Ela no comando por cima enquanto o segundo parceiro estimula por trás/frente',
    category: 'menage',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Ménage Masculino • Protagonismo Feminino',
    rating: 5,
    illustrationUrl: '/assets/art/art-menage-queen.webp',
    description: 'A mulher fica na Vaqueira comandando um parceiro enquanto recebe beijos, toques ou oral simultâneo do segundo parceiro atrás ou ao lado.',
    instructions: [
      'O primeiro parceiro deita de costas e recebe a mulher por cima.',
      'O segundo parceiro ajoelha-se atrás dela acariciando costas, seios e boca — ou fica à frente para oral.',
      'Depois de alguns minutos, os dois parceiros trocam de papel.'
    ],
    comfortTip: 'Mantém a mulher no centro total das atenções com zero sobrecarga física.',
    activeTip: 'Coordenem os toques para criar uma onda dupla de prazer nela.',
    passiveTip: 'Você dita o ritmo e escolhe para quem se inclina a cada momento.',
    versatileTip: 'Ideal para quem está realizando o primeiro ménage MMF.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-117',
    title: 'Sanduíche em Pé (Ménage MMF / MFF)',
    subtitle: 'Três em pé colados contra a parede com estímulo duplo',
    category: 'menage',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Ménage • Adrenalina em Pé',
    rating: 5,
    illustrationUrl: '/assets/art/art-menage-sandwich-stand.webp',
    description: 'Quem está no centro fica entre os dois parceiros em pé, recebendo penetração por trás e beijos/estímulo frontal intenso.',
    instructions: [
      'Apoiem-se próximos a uma parede ou pia firme.',
      'O parceiro da frente sustenta abraços, beijos e estímulo manual.',
      'O parceiro de trás encaixa alinhando a altura pelos joelhos.'
    ],
    comfortTip: 'Usem a parede para não cansar as pernas.',
    activeTip: 'Alinhem a respiração para não pressionar demais quem está no meio.',
    passiveTip: 'Apoie as mãos nos ombros do parceiro da frente.',
    versatileTip: 'Excelente para aquecer antes de ir para a cama.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-118',
    title: 'Duplo Cachorrinho Paralelo (Swing)',
    subtitle: 'Dois casais lado a lado na mesma cama em troca visual',
    category: 'swing',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Troca de Casais • Ritmo em Par',
    rating: 5,
    illustrationUrl: '/assets/art/art-duplo-paralelo-swing.webp',
    description: 'Dois casais ficam lado a lado na posição Cachorrinho de frente para um espelho ou voltados uns para os outros para troca de toques.',
    instructions: [
      'Os dois casais posicionam-se paralelamente sobre a cama grande.',
      'Quem está de quatro pode trocar beijos e carícias com quem está ao lado.',
      'Quando o clima esquentar, os ativos ou passivos trocam de par consentidamente.'
    ],
    comfortTip: 'Forma natural e sem pressão de iniciar uma troca de casais.',
    activeTip: 'Mantenha o respeito ao ritmo do outro casal.',
    passiveTip: 'Aproveite as mãos extras ao seu alcance.',
    versatileTip: 'Permite alternar entre interação com o próprio par e com o outro casal.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-119',
    title: 'Troca na Poltrona & Cama (Swing)',
    subtitle: 'Um casal na cama e outro no sofá/poltrona em revezamento',
    category: 'swing',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Sofá',
    focus: 'Troca de Casais • Soft ou Full Swap',
    rating: 5,
    illustrationUrl: '/assets/art/art-swing-bed-pair.webp',
    description: 'Dinâmica clássica de suíte de swing: um par fica no sofá/poltrona em Vaqueira enquanto o outro fica na cama, alternando os pares.',
    instructions: [
      'Combinem antes se haverá apenas carícias (soft) ou penetração (full).',
      'Um par inicia no sofá e o outro na cama mantendo contato visual.',
      'A cada rodada, trocam de ambiente ou de parceiro(a).'
    ],
    comfortTip: 'Espaços separados dão mais conforto físico do que todos espremidos em uma cama pequena.',
    activeTip: 'Mantenha o clima descontraído e comunicativo.',
    passiveTip: 'Sinta a liberdade de escolher quando trocar.',
    versatileTip: 'Ideal para clubes de swing ou quartos amplos.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-120',
    title: 'Hotwife / Cuckold na Borda (Swing & Voyeur)',
    subtitle: 'A parceira em destaque na borda enquanto o parceiro assiste ou participa',
    category: 'swing',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Cuckold / Hotwife • Exibição',
    rating: 5,
    illustrationUrl: '/assets/art/art-hotwife-borda.webp',
    description: 'A parceira fica na borda da cama voltada para o parceiro que observa, podendo incluir beijos no observador durante o ato.',
    instructions: [
      'O parceiro observador senta-se próximo à cabeceira ou lateral da cama.',
      'A parceira e o convidado(a) posicionam-se de forma que o observador veja tudo claramente.',
      'Ela mantém contato visual e beijos com o parceiro enquanto recebe estímulo.'
    ],
    comfortTip: 'Conexão constante entre o casal principal mantém a cumplicidade no auge.',
    activeTip: 'Valorize a química do casal e respeite cada limite combinado.',
    passiveTip: 'Divirta-se conduzindo os olhares e reações.',
    versatileTip: 'O observador pode entrar na cena a qualquer momento se combinarem.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-121',
    title: 'Estrela Coletiva (Suruba 5 a 6 Pessoas)',
    subtitle: 'Círculo amplo no chão ou colchões unidos com toques múltiplos',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Chão / Tapete',
    focus: 'Suruba 5-6+ • Toque Simultâneo',
    rating: 5,
    illustrationUrl: '/assets/art/art-estrela-coletiva.webp',
    description: 'Para grupos de 5 ou 6 pessoas: todos formam uma estrela com cabeças ou quadris voltados ao centro para oral, masturbação e troca contínua.',
    instructions: [
      'Unam dois colchões ou colchonetes grandes formando uma área ampla.',
      'Cinco ou seis pessoas deitam em círculo alternando posições de oral e penetração.',
      'Ninguém fica parado: mãos livres sempre acariciam quem está ao lado.'
    ],
    comfortTip: 'Essencial ter preservativos em quantidade e água fresca ao redor.',
    activeTip: 'Circule a atenção pelo grupo mantendo o ritmo coletivo.',
    passiveTip: 'Aproveite múltiplos pares de mãos e bocas ao mesmo tempo.',
    versatileTip: 'Estrutura perfeita para sexo a cinco ou seis sem ninguém sobrar.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-122',
    title: 'Rei ou Rainha no Centro (Suruba 5 a 6 Pessoas)',
    subtitle: 'Uma pessoa no centro recebendo atenção de até 4 ou 5 pares',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Suruba 5-6+ • Foco Total no Centro',
    rating: 5,
    illustrationUrl: '/assets/art/art-rei-rainha-centro.webp',
    description: 'Uma pessoa senta no centro, como rei ou rainha, enquanto 4 ou 5 pessoas se distribuem ao redor (boca, mãos, seios, pés e penetração) e depois revezam quem vai ao centro.',
    instructions: [
      'Escolham quem será o primeiro(a) protagonista no centro da cama.',
      'As outras 4 ou 5 pessoas escolhem uma zona: boca/beijos, mãos, seios/peito, pés ou penetração/oral.',
      'A cada 5 minutos, troquem quem vai para o centro.'
    ],
    comfortTip: 'Garante que todas as 5 ou 6 pessoas tenham seu momento de prazer máximo.',
    activeTip: 'Sincronizem a intensidade para não sobrecarregar quem está no meio.',
    passiveTip: 'Relaxe e entregue-se ao prazer vindo de todas as direções.',
    versatileTip: 'Funciona em grupos mistos, hétero ou LGBTQIA+.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-123',
    title: 'Duplo Comboio Cruzado (Suruba 6 Pessoas)',
    subtitle: 'Duas fileiras paralelas de 3 pessoas interagindo entre si',
    category: 'swing',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Chão / Tapete',
    focus: 'Sexo a Seis • Duas Fileiras',
    rating: 5,
    illustrationUrl: '/assets/art/art-duplo-comboio-6.webp',
    description: 'Seis pessoas divididas em duas linhas paralelas de 3 (estilo Trem/Comboio), frente a frente para que as fileiras também se beijem e troquem.',
    instructions: [
      'Formem duas linhas de 3 pessoas deitadas de lado ou ajoelhadas frente a frente.',
      'Cada linha mantém penetração/oral em sequência enquanto alcança a outra linha com mãos e beijos.',
      'Mudem de lugar livremente quando quiserem variar o par.'
    ],
    comfortTip: 'Organização visual evita confusão de braços e pernas em grupos de 6.',
    activeTip: 'Mantenha o ritmo estável acompanhando seu par imediato.',
    passiveTip: 'Curta o contato tanto de trás quanto da fileira oposta.',
    versatileTip: 'A geometria ideal para sexo a 6.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-124',
    title: 'Corredor de Prazer (Suruba 5+ Pessoas)',
    subtitle: 'Revezamento contínuo onde o par principal recebe estímulo em fila',
    category: 'swing',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Suruba 5+ • Revezamento',
    rating: 5,
    illustrationUrl: '/assets/art/art-swing-group.webp',
    description: 'Quem está na ponta da cama alterna entre oral e penetração com os participantes em revezamento fluido e consensual.',
    instructions: [
      'Quem recebe fica confortável na borda da cama ou em quatro apoios.',
      'Enquanto um participante atua atrás, outro atua na frente (beijos/oral) e os demais acariciam.',
      'Revezem os lugares a cada poucos minutos.'
    ],
    comfortTip: 'Troca obrigatória de preservativo a cada revezamento.',
    activeTip: 'Aguarde o sinal do par antes de assumir a posição.',
    passiveTip: 'Dite o ritmo e pause sempre que desejar.',
    versatileTip: 'Muito dinâmico para grupos de 5 ou mais.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-125',
    title: 'Ativo na Beira Alta (Foco Ativo)',
    subtitle: 'Sentada na mesa alta, ele em pé conduzindo',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Papel Ativo • Potência & Visão',
    rating: 5,
    illustrationUrl: '/assets/art/art-ativo-beira-alta.webp',
    description: 'Quem recebe senta na borda de uma mesa ou balcão alto, pernas ao redor da cintura do par, que fica em pé conduzindo o ritmo.',
    instructions: [
      'Quem recebe senta na borda da mesa alta e abraça a cintura do par com as pernas.',
      'O par fica em pé de frente, segurando os quadris com firmeza.',
      'Ritmo conduzido por quem está em pé, com beijos e contato visual.'
    ],
    comfortTip: 'Mesa firme, sem rodinhas, e altura alinhada ao quadril de quem está em pé.',
    activeTip: 'Mantenha a coluna reta e impulsione com o quadril.',
    passiveTip: 'Segure as bordas da cama ou abrace as próprias coxas.',
    versatileTip: 'Clássica indispensável para quem gosta de conduzir.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-126',
    title: 'Ativo Dominante em Pé na Mesa',
    subtitle: 'Por trás, debruçada na mesa ou balcão',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Papel Ativo • Pegada Firme',
    rating: 5,
    illustrationUrl: '/assets/art/art-doggy-sofa.webp',
    description: 'Quem recebe fica de pé debruçada sobre uma mesa ou balcão firme e o ativo encaixa por trás segurando os quadris.',
    instructions: [
      'Quem recebe debruça-se sobre a mesa ou balcão, antebraços apoiados e quadril empinado.',
      'O ativo fica em pé atrás, segurando firme a cintura.',
      'Ritmo conduzido por trás, com a mão livre livre para carícias.'
    ],
    comfortTip: 'Mesa firme e na altura do quadril; nada que escorregue.',
    activeTip: 'Controle a profundidade com as mãos na cintura.',
    passiveTip: 'Arqueie levemente a lombar para receber mais fundo.',
    versatileTip: 'Rápida e prática fora do quarto.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-127',
    title: 'Passivo no Comando Invertido (Foco Passivo)',
    subtitle: 'De costas por cima apoiado nas mãos para controlar cada milímetro',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Papel Passivo • Controle Total',
    rating: 5,
    illustrationUrl: '/assets/art/art-passivo-comando-inv.webp',
    description: 'Quem recebe senta de costas por cima e apoia as mãos nas coxas do ativo para subir, descer e girar no seu próprio tempo.',
    instructions: [
      'O ativo deita relaxado com os joelhos levemente dobrados.',
      'Quem recebe monta de costas inclinando um pouco para frente.',
      'Use o apoio das mãos para fazer movimentos circulares lentos.'
    ],
    comfortTip: 'Reduz impacto brusco e dá 100% de autonomia ao receptor.',
    activeTip: 'Acaricie costas, quadris e região frontal do par.',
    passiveTip: 'Explore o ângulo que mais estimula seu ponto de prazer.',
    versatileTip: 'Fácil de alternar para de frente sem perder o ritmo.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-128',
    title: 'Passivo Acolhido de Lado (Foco Passivo)',
    subtitle: 'Uma perna elevada no colo lateral para relaxamento máximo',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Papel Passivo • Relaxamento',
    rating: 5,
    illustrationUrl: '/assets/art/art-spooning.webp',
    description: 'Feita para o passivo relaxar completamente: deitado de lado com a perna superior apoiada no quadril do ativo, sem esforço muscular.',
    instructions: [
      'O passivo deita de lado sobre um travesseiro confortável.',
      'O ativo ajoelha entre as pernas mantendo uma perna do par apoiada em seu quadril.',
      'Entrem devagar mantendo ritmo suave e constante.'
    ],
    comfortTip: 'Excelente para sessões longas ou para quem está iniciando no anal.',
    activeTip: 'Massageie a coxa elevada enquanto conduz o ritmo.',
    passiveTip: 'Solte o corpo e foque apenas no prazer.',
    versatileTip: 'Muito fácil de trocar de lado.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-129',
    title: 'Versátil Espelhado (Troca no Meio)',
    subtitle: 'Começa com um no comando e inverte em giro único na cama',
    category: 'lgbtqia',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Papel Versátil • Revezamento Real',
    rating: 5,
    illustrationUrl: '/assets/art/art-versatil-espelhado.webp',
    description: 'Dinâmica pensada para casais versáteis: 5 minutos com um por cima na Vaqueira e, sem esfriar, rolam invertendo quem fica por cima/ativo.',
    instructions: [
      'Comecem frente a frente na cama com um conduzindo.',
      'Ao combinarem a troca, rolem juntos de lado mantendo beijos e estímulo manual.',
      'O outro assume o papel ativo ou por cima para a segunda etapa.'
    ],
    comfortTip: 'Tenham lubrificante e proteção dupla à mão para trocas ágeis.',
    activeTip: 'Mantenha a energia lá em cima na hora de passar o comando.',
    passiveTip: 'Aproveite os dois lados da mesma noite.',
    versatileTip: 'Celebra a versatilidade sem rótulos fixos.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-130',
    title: 'Versátil 69 com Transição (Foco Versátil)',
    subtitle: '69 por cima evoluindo direto para penetração alternada',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Papel Versátil • Oral & Penetração',
    rating: 5,
    illustrationUrl: '/assets/art/art-69-yin-yang.webp',
    description: 'Um deita de costas e o outro se posiciona por cima invertido para o oral mútuo; depois alternam quem assume a penetração.',
    instructions: [
      'Um deita de costas e o outro fica por cima invertido, boca na intimidade do par.',
      'Aquecam no oral mútuo sem pressa.',
      'Escolham quem recebe primeiro e sigam para Conchinha ou Vaqueira, invertendo depois.'
    ],
    comfortTip: 'Mantém os dois no mesmo nível de excitação do começo ao fim.',
    activeTip: 'Capriche no oral antes de assumir o comando.',
    passiveTip: 'Comunique quando estiver pronto para a transição.',
    versatileTip: 'A sequência mais completa para casais versáteis.',
    roleFocus: 'versatil',
    isVip: true
  },
  // ==========================================
  // CLÁSSICAS DOS PRINTS IKAMASUTRA (POS-131 A POS-150)
  // ==========================================
  {
    id: 'pos-131',
    title: 'Aconchego Dela',
    subtitle: 'Pausa acolhida no peito dele',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Oral • Conforto Total',
    rating: 5,
    illustrationUrl: '/assets/art/art-68-dela.webp',
    description: 'Ela reclina-se acolhida no peito dele, cabeça apoiada e corpo relaxado: pausa íntima e carinhosa entre uma rodada e outra do oral.',
    instructions: [
      'Ela reclina-se de lado com a cabeça apoiada no peito dele.',
      'Ele abraça e acaricia as costas e os cabelos dela.',
      'Respirem juntos e retomem quando quiserem, sem pressa.'
    ],
    comfortTip: 'Muito mais relaxante que o 69 quando o objetivo é focar 100% em uma pessoa por vez.',
    activeTip: 'Use as mãos livres nas coxas e quadris para guiar a pressão.',
    passiveTip: 'Relaxe totalmente apoiando as pernas ao lado dos ombros do par.',
    versatileTip: 'Depois troquem para 68 - Dele.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-132',
    title: 'Aconchego Dele',
    subtitle: 'Pausa acolhida no colo dela',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Oral • Foco no Ativo',
    rating: 5,
    illustrationUrl: '/assets/art/art-68-dele.webp',
    description: 'Inversão do Aconchego Dela: ele reclina-se acolhido nela, deitado de lado com a cabeça no colo, para recuperar o fôlego sem sair do clima.',
    instructions: [
      'Ele deita de lado com a cabeça apoiada no colo dela.',
      'Ela acaricia o rosto, o peito e os cabelos dele.',
      'Momento de recuperação e intimidade entre as rodadas.'
    ],
    comfortTip: 'Apoie os joelhos no colchão para não soltar peso excessivo.',
    activeTip: 'Conduza com suavidade respeitando a respiração do par.',
    passiveTip: 'Alterne língua, sucção e carícias manuais.',
    versatileTip: 'Combine com 68 - Dela na mesma noite.',
    roleFocus: 'ativo',
    isVip: false
  },
  {
    id: 'pos-133',
    title: 'Abrigado no Ninho',
    subtitle: 'Algo especial para quem domina sentada no colo',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Controle • Olhar & Intimidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-sofa-recline.webp',
    description: 'Quem domina senta-se encaixada bem fundo no colo do par apoiado na cabeceira, controlando o ritmo com abraço firme.',
    instructions: [
      'O par de baixo recosta sentado com travesseiros na cabeceira.',
      'Quem comanda senta por cima envolvendo as costas do par.',
      'Movimente o quadril em ondas curtas e profundas.'
    ],
    comfortTip: 'Excelente para manter beijos ininterruptos.',
    activeTip: 'Apoie as mãos nas nádegas ajudando no movimento.',
    passiveTip: 'Explore o ritmo lento alternado com acelerações.',
    versatileTip: 'Confortável para sessões demoradas.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-134',
    title: 'Ajoelhou, Tem que Rezar',
    subtitle: 'Oral ajoelhado sem complicações com visual incrível',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Em Pé',
    focus: 'Oral • Visual & Submissão',
    rating: 5,
    illustrationUrl: '/assets/art/art-standing-kneel-devotion.webp',
    description: 'Um parceiro fica em pé enquanto o outro ajoelha-se à frente para sexo oral dedicado com contato visual direto.',
    instructions: [
      'Coloque uma almofada macia no chão para os joelhos.',
      'Quem recebe fica em pé apoiado na parede ou cama.',
      'Mantenham o olhar conectado durante o oral.'
    ],
    comfortTip: 'Almofada sob os joelhos transforma completamente o conforto.',
    activeTip: 'Passe as mãos nos cabelos com carinho sem forçar.',
    passiveTip: 'Combine boca e mãos sincronizadas.',
    versatileTip: 'Clássica rápida e sempre eficiente.',
    roleFocus: 'ativo',
    isVip: false
  },
  {
    id: 'pos-135',
    title: 'Asiática',
    subtitle: 'Sentada inclinada para frente com atrito clitoriano',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Controle • Atrito Frontal',
    rating: 5,
    illustrationUrl: '/assets/art/art-asian-lotus-lean.webp',
    description: 'Variação envolvente da Vaqueira onde quem está por cima apoia as mãos no peito do par e desliza para frente e trás.',
    instructions: [
      'O ativo deita de costas com as pernas estendidas.',
      'Quem está por cima monta apoiando as mãos no peito ou ombros do par.',
      'Deslize o quadril em movimento horizontal gerando fricção constante.'
    ],
    comfortTip: 'Menos cansativa que saltar na vertical e muito estimulante.',
    activeTip: 'Acompanhe segurando a cintura.',
    passiveTip: 'Ajuste a inclinação até sentir pressão direta.',
    versatileTip: 'Facilmente invertida para Asiática Invertida.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-136',
    title: 'Berço',
    subtitle: 'Esse berço deve ser embalado a noite toda',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Romântico • Balanço',
    rating: 5,
    illustrationUrl: '/assets/art/art-cradle-sit.webp',
    description: 'Sentados bem próximos com o ativo embalando o par nos braços em balanço suave e ritmado.',
    instructions: [
      'Sentem-se frente a frente na cama entrelaçando as pernas.',
      'O ativo envolve as costas do par com os braços.',
      'Balançem juntos para frente e para trás em ritmo calmo.'
    ],
    comfortTip: 'Perfeita para conexão emocional intensa.',
    activeTip: 'Mantenha o abraço firme e beijos constantes.',
    passiveTip: 'Deixe-se embalar no ritmo do par.',
    versatileTip: 'Ideal para noites sem pressa.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-137',
    title: 'De Lado Colado por Trás',
    subtitle: 'Baixo e colado, de lado',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Profundidade • Ritmo Forte',
    rating: 5,
    illustrationUrl: '/assets/art/art-reverse-lean-back.webp',
    description: 'Versão baixa e colada: corpos deitados de lado, encaixe por trás com ritmo curto e pegada firme nos quadris.',
    instructions: [
      'Deitem-se de lado no mesmo sentido, corpos bem colados.',
      'O ativo encaixa por trás segurando firme os quadris.',
      'Ritmo curto e cadenciado, com carícias no pescoço.'
    ],
    comfortTip: 'Base baixa dá muita estabilidade para ambos.',
    activeTip: 'Use a força das pernas para controlar a intensidade.',
    passiveTip: 'Arqueie a lombar para ampliar o prazer.',
    versatileTip: 'Uma das favoritas para quem gosta de pegada forte.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-138',
    title: 'Cabeça aos Pés',
    subtitle: 'Deitados em direções opostas com atrito único',
    category: 'classicas',
    complexity: 'Intermediário',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Novidade • Contato Corporal',
    rating: 4,
    illustrationUrl: '/assets/art/art-head-to-toe-repose.webp',
    description: 'Corpos alinhados em sentidos opostos sobre a cama, criando uma perspectiva totalmente diferente.',
    instructions: [
      'Quem recebe deita de costas.',
      'O ativo posiciona-se por cima voltado para os pés do par, apoiando as mãos ao lado das coxas.',
      'Movimentos curtos garantem o encaixe confortável.'
    ],
    comfortTip: 'Use lubrificante extra e movimentos curtos.',
    activeTip: 'Aproveite o acesso livre às pernas e pés do par.',
    passiveTip: 'Use as mãos para acariciar as costas e glúteos do ativo.',
    versatileTip: 'Ótima para sair da rotina.',
    roleFocus: 'versatil',
    isVip: true
  },
  {
    id: 'pos-139',
    title: 'Cachorrinho Basset',
    subtitle: 'Dobre os joelhos: embaixo e devagar',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profundidade • Conforto',
    rating: 5,
    illustrationUrl: '/assets/art/art-basset-low-hug.webp',
    description: 'Versão mais baixa e íntima do Cachorrinho, com os corpos mais colados e ritmo cadenciado.',
    instructions: [
      'Quem recebe abaixa o tronco quase rente ao colchão.',
      'O ativo dobra bem os joelhos acompanhando a altura baixa por trás.',
      'Deslize devagar com pressão constante.'
    ],
    comfortTip: 'Excelente para durar mais tempo sem cansar.',
    activeTip: 'Apoie o peito nas costas do par para aumentar o contato.',
    passiveTip: 'Relaxe a cabeça nos braços dobrados.',
    versatileTip: 'Muito confortável para qualquer casal.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-140',
    title: 'Cavalgando de Lado',
    subtitle: 'Ação do começo ao fim em ângulo lateral',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Controle • Lateral',
    rating: 5,
    illustrationUrl: '/assets/art/art-cowgirl-sideways.webp',
    description: 'Na Vaqueira, quem está por cima gira 90 graus para o lado, mudando o ponto de atrito interno.',
    instructions: [
      'O ativo deita de costas com uma perna levemente dobrada.',
      'Quem está por cima monta de lado apoiando uma mão no colchão.',
      'Alterne o lado após alguns minutos.'
    ],
    comfortTip: 'Super estimulante para a parede lateral interna.',
    activeTip: 'Acaricie a cintura e coxas com as mãos livres.',
    passiveTip: 'Controle a inclinação para encontrar o ponto exato.',
    versatileTip: 'Combina perfeitamente com a Roda-Gigante.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-141',
    title: 'Dominadora',
    subtitle: 'Aqui quem manda é quem está por cima',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Sofá',
    focus: 'Dominação • Controle',
    rating: 5,
    illustrationUrl: '/assets/art/art-dominatrix-poise.webp',
    description: 'O par fica sentado no sofá ou cama enquanto quem domina controla o ritmo com postura ereta e mãos nos ombros.',
    instructions: [
      'Quem recebe o domínio senta-se com as mãos atrás do corpo.',
      'Quem domina senta por cima ditando cada movimento e comando.',
      'Varie entre ritmo lento provocante e aceleração total.'
    ],
    comfortTip: 'Perfeita para jogos de Dom/Sub.',
    activeTip: 'Dê comandos claros no ouvido do par.',
    passiveTip: 'Obedeça sem usar as mãos até receber permissão.',
    versatileTip: 'Inverta o papel na rodada seguinte.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-142',
    title: 'Escurinho do Cinema',
    subtitle: 'Uma sessão especial sem ninguém olhando',
    category: 'controle',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Sofá',
    focus: 'Sofá • Discreta & Quente',
    rating: 5,
    illustrationUrl: '/assets/art/art-escurinho-cinema.webp',
    description: 'Sentados lado a lado no sofá, quem recebe desliza para o colo de costas assistindo à tela ou olhando para trás.',
    instructions: [
      'Sentem-se juntos no sofá com uma manta se quiserem clima de cinema.',
      'Quem recebe senta de costas no colo do par apoiando os pés no chão.',
      'Movam o quadril devagar aproveitando a proximidade.'
    ],
    comfortTip: 'Uma das posições mais confortáveis fora da cama.',
    activeTip: 'Envolva a cintura e o pescoço do par por trás.',
    passiveTip: 'Incline a cabeça no ombro do par para beijos laterais.',
    versatileTip: 'Ótima para noites de filme em casa.',
    roleFocus: 'passivo',
    isVip: false
  },
  {
    id: 'pos-143',
    title: 'Fruto Proibido',
    subtitle: 'Uma forma menos ortodoxa e deliciosa de chegar lá',
    category: 'oral',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Oral • Provocação',
    rating: 5,
    illustrationUrl: '/assets/art/art-fruto-proibido.webp',
    description: 'Quem recebe fica de joelhos inclinado enquanto o par faz oral por trás ou de baixo para cima.',
    instructions: [
      'Quem recebe ajoelha-se apoiado nos cotovelos.',
      'O par deita ou ajoelha atrás explorando língua e dedos em conjunto.',
      'Alternem ritmo lento com sucção intensa.'
    ],
    comfortTip: 'Excelente preliminar antes do Cachorrinho.',
    activeTip: 'Use as duas mãos nos glúteos para abrir bem o ângulo.',
    passiveTip: 'Balance o quadril acompanhando a língua do par.',
    versatileTip: 'Funciona perfeitamente para todos os gêneros.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-144',
    title: 'Gangorra',
    subtitle: 'Menos movimento e mais paixão',
    category: 'classicas',
    complexity: 'Iniciante',
    intensity: 'Média',
    location: 'Cama',
    focus: 'Conexão • Ritmo Suave',
    rating: 5,
    illustrationUrl: '/assets/art/art-seesaw-sit.webp',
    description: 'Sentados de frente com as pernas estendidas alternadas, balançando o tronco como uma gangorra.',
    instructions: [
      'Sentem-se frente a frente na cama com as pernas entrelaçadas.',
      'Segurem as mãos ou antebraços um do outro.',
      'Enquanto um inclina para trás, o outro vem para frente em balanço sincronizado.'
    ],
    comfortTip: 'Zero cansaço físico e altíssima conexão visual.',
    activeTip: 'Puxe o par suavemente pelas mãos no ritmo.',
    passiveTip: 'Deixe o movimento fluir sem pressa.',
    versatileTip: 'Ideal para casais que gostam de sintonia.',
    roleFocus: 'versatil',
    isVip: false
  },
  {
    id: 'pos-145',
    title: 'Harpa',
    subtitle: 'Você vai se divertir tocando esse instrumento',
    category: 'profundidade',
    complexity: 'Intermediário',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profundidade • Mãos Livres',
    rating: 5,
    illustrationUrl: '/assets/art/art-harp-leg.webp',
    description: 'Quem recebe deita de costas com uma perna estendida para cima apoiada no peito do ativo ajoelhado.',
    instructions: [
      'Quem recebe deita de costas e eleva uma perna esticada.',
      'O ativo ajoelha-se segurando a perna erguida com uma mão e acariciando o corpo com a outra.',
      'Avance em ritmo firme controlando a profundidade.'
    ],
    comfortTip: 'Mantenha a perna elevada levemente flexionada se precisar.',
    activeTip: 'Use a mão livre para estimular o clitóris/frontal.',
    passiveTip: 'Relaxe os ombros na cama aproveitando o ângulo.',
    versatileTip: 'Troque a perna erguida no meio da relação.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-146',
    title: 'Esfinge por Cima',
    subtitle: 'Ajoelhada por cima, tronco erguido como esfinge',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Alta',
    location: 'Cama',
    focus: 'Profundidade • Conforto',
    rating: 5,
    illustrationUrl: '/assets/art/art-sphinx-arch.webp',
    description: 'Quem está por cima ajoelha sobre o parceiro deitado de bruços, tronco erguido e mãos apoiadas, controlando ângulo e ritmo.',
    instructions: [
      'Quem recebe deita de bruços com as pernas estendidas.',
      'O par ajoelha por cima, tronco erguido e mãos apoiadas nas costas ou no colchão.',
      'Ritmo controlado pelo quadril de quem está por cima.'
    ],
    comfortTip: 'Apoiar as mãos no colchão alivia os joelhos de quem comanda.',
    activeTip: 'Sussurre no ouvido e beije os ombros do par.',
    passiveTip: 'Aperte as pernas para intensificar o atrito.',
    versatileTip: 'Clássica indispensável do iKamasutra.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-147',
    title: 'Porta dos Fundos',
    subtitle: 'Ótima oportunidade de sussurrar palavras quentes por trás',
    category: 'profundidade',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Em Pé',
    focus: 'Por Trás • Sussurros',
    rating: 5,
    illustrationUrl: '/assets/art/art-porta-fundos-lean.webp',
    description: 'Em pé inclinados sobre a cama ou mesa, com o ativo colado às costas sussurrando no ouvido.',
    instructions: [
      'Quem recebe apoia as mãos na cama ou mesa inclinando o tronco.',
      'O ativo posiciona-se colado atrás alinhando os quadris.',
      'Combine pegada firme na cintura com provocações no ouvido.'
    ],
    comfortTip: 'A altura da cama deve deixar a coluna confortável.',
    activeTip: 'Use uma mão para acariciar a frente do par.',
    passiveTip: 'Empine o quadril para ajustar o ângulo perfeito.',
    versatileTip: 'Rápida, intensa e sem esforço.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-148',
    title: 'Tapa-ouvidos',
    subtitle: 'Coxas envolvendo os ouvidos em oral envolvente',
    category: 'oral',
    complexity: 'Iniciante',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Oral • Foco Total',
    rating: 5,
    illustrationUrl: '/assets/art/art-ear-whisper-recline.webp',
    description: 'Quem recebe deita de costas e envolve suavemente a cabeça do par com as coxas durante o sexo oral.',
    instructions: [
      'Quem recebe deita confortavelmente com os joelhos flexionados.',
      'O par acomoda-se entre as pernas para o oral.',
      'Ao aproximar do clímax, as coxas envolvem suavemente os lados da cabeça.'
    ],
    comfortTip: 'Mantenha pressão suave para não sufocar o par.',
    activeTip: 'Mantenha o ritmo constante quando sentir as coxas fecharem.',
    passiveTip: 'Guie suavemente o ritmo com as pernas.',
    versatileTip: 'Uma das posições de oral mais amadas.',
    roleFocus: 'passivo',
    isVip: true
  },
  {
    id: 'pos-149',
    title: 'Tesouro Pirata',
    subtitle: 'Pernas elevadas em ângulo ousado na borda da cama',
    category: 'acrobaticas',
    complexity: 'Avançado',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Acrobática • Profundidade',
    rating: 5,
    illustrationUrl: '/assets/art/art-tesouro-pirata.webp',
    description: 'Quem recebe fica na borda da cama com uma perna estendida no ombro do ativo e a outra apoiada no quadril.',
    instructions: [
      'Quem recebe posiciona o quadril na beira da cama.',
      'O ativo em pé apoia uma perna do par no ombro e segura a outra na cintura.',
      'Movimentos profundos criam sensação intensa.'
    ],
    comfortTip: 'Aqueça bem antes e ajuste a altura do colchão.',
    activeTip: 'Mantenha os pés firmes no chão para máxima estabilidade.',
    passiveTip: 'Segure as bordas do colchão para apoio.',
    versatileTip: 'Troquem qual perna vai ao ombro.',
    roleFocus: 'ativo',
    isVip: true
  },
  {
    id: 'pos-150',
    title: 'Êxtase de Eva',
    subtitle: 'Perna elevada na ponta da cama',
    category: 'controle',
    complexity: 'Intermediário',
    intensity: 'Intensa',
    location: 'Cama',
    focus: 'Controle • Clímax',
    rating: 5,
    illustrationUrl: '/assets/art/art-bed-edge.webp',
    description: 'Quem recebe deita na ponta da cama com uma perna elevada e o ativo ajoelha ao lado segurando a perna, ajustando o ângulo com as mãos.',
    instructions: [
      'Quem recebe deita na ponta da cama com uma perna elevada.',
      'O ativo ajoelha ao lado segurando a perna com firmeza.',
      'Ajustem o ângulo juntos até achar o ponto ideal.'
    ],
    comfortTip: 'Apoiar os pés dá muito mais resistência para quem comanda.',
    activeTip: 'Segure os quadris ajudando a manter o ritmo no momento final.',
    passiveTip: 'Concentre-se no ângulo que traz maior prazer.',
    versatileTip: 'Fechamento de ouro para o catálogo de 150 posições!',
    roleFocus: 'passivo',
    isVip: true
  }
];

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

export const INITIAL_FETISHES: FetishItem[] = [
  // Sensorial
  {
    id: 'fet-1',
    title: 'Venda nos Olhos',
    category: 'Sensorial',
    description: 'Privar a visão para amplificar cada toque, respiração e sussurro.',
    intensity: 'Leve'
  },
  {
    id: 'fet-2',
    title: 'Gelo & Calor (Temperatura)',
    category: 'Sensorial',
    description: 'Alternar cubos de gelo com sopro quente ou óleo aquecido pelo corpo.',
    intensity: 'Leve'
  },
  {
    id: 'fet-3',
    title: 'Massagem Erótica com Óleo',
    category: 'Sensorial',
    description: 'Preliminar lenta corpo a corpo usando óleo aromático ou comestível.',
    intensity: 'Leve'
  },
  {
    id: 'fet-4',
    title: 'Vela de Massagem Morna',
    category: 'Sensorial',
    description: 'Cera morna própria para pele derramada em pontos estratégicos.',
    intensity: 'Média'
  },
  // Roleplay & Fantasias
  {
    id: 'fet-5',
    title: 'Encontro de Desconhecidos',
    category: 'Roleplay & Fantasias',
    description: 'Fingir que se conheceram agora no bar ou hotel e se seduzir do zero.',
    intensity: 'Leve'
  },
  {
    id: 'fet-6',
    title: 'Fantasia / Uniforme Temático',
    category: 'Roleplay & Fantasias',
    description: 'Encenar personagens com figurino especial ou lingerie temática.',
    intensity: 'Média'
  },
  {
    id: 'fet-7',
    title: 'Dirty Talk Intenso',
    category: 'Roleplay & Fantasias',
    description: 'Comandos, elogios ousados e narração explícita no ouvido durante o ato.',
    intensity: 'Média'
  },
  // Dominação Leve
  {
    id: 'fet-8',
    title: 'Algemas ou Faixas de Seda',
    category: 'Dominação Leve',
    description: 'Prender os pulsos com conforto para entregar o controle total ao par.',
    intensity: 'Média'
  },
  {
    id: 'fet-9',
    title: 'Tapas & Pegada Firme',
    category: 'Dominação Leve',
    description: 'Ritmo intenso com pegada no pescoço/cintura e tapas consentidos.',
    intensity: 'Média'
  },
  {
    id: 'fet-10',
    title: 'Troca de Poder (Dom / Sub)',
    category: 'Dominação Leve',
    description: 'Um dita todas as ordens da noite enquanto o outro obedece.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-11',
    title: 'Edging (Controle do Orgasmo)',
    category: 'Dominação Leve',
    description: 'Levar quase ao limite e pausar para multiplicar a intensidade final.',
    intensity: 'Intensa'
  },
  // Exibicionismo
  {
    id: 'fet-12',
    title: 'De Frente para o Espelho',
    category: 'Exibicionismo',
    description: 'Assistir a cada movimento e expressão juntos no espelho grande.',
    intensity: 'Leve'
  },
  {
    id: 'fet-13',
    title: 'Striptease Privado',
    category: 'Exibicionismo',
    description: 'Dança lenta e provocante tirando peça por peça sem deixar tocar ainda.',
    intensity: 'Leve'
  },
  {
    id: 'fet-14',
    title: 'Fotos ou Vídeo Privado do Casal',
    category: 'Exibicionismo',
    description: 'Registrar um momento íntimo (com consentimento e PIN ativado).',
    intensity: 'Intensa'
  },
  {
    id: 'fet-15',
    title: 'Lugar Semi-Público / Risco Leve',
    category: 'Exibicionismo',
    description: 'Carícias ou rapidinha em local discreto com adrenalina de poder ser visto.',
    intensity: 'Intensa'
  },
  // Acessórios
  {
    id: 'fet-16',
    title: 'Vibrador para Casal',
    category: 'Acessórios',
    description: 'Usar estimulador durante as preliminares ou na penetração.',
    intensity: 'Leve'
  },
  {
    id: 'fet-17',
    title: 'Gel Térmico / Vibra',
    category: 'Acessórios',
    description: 'Geis com efeito esquenta/esfria ou pulsação para variar a sensação.',
    intensity: 'Leve'
  },
  {
    id: 'fet-18',
    title: 'Chibata Leve / Paddles',
    category: 'Acessórios',
    description: 'Estímulo tátil rítmico nas nádegas e coxas para aquecer a pele.',
    intensity: 'Intensa'
  },
  // Novos Fetiches & Fantasias (Podolatria, Wax Play, BDSM, Voyeur, Cuckold)
  {
    id: 'fet-19',
    title: 'Fetiche por Pés (Podolatria)',
    category: 'Sensorial',
    description: 'Adoração, beijos, massagem, lambidas e estímulos nos pés e dedos durante o sexo.',
    intensity: 'Média'
  },
  {
    id: 'fet-20',
    title: 'Vela Quente (Wax Play)',
    category: 'BDSM & Intensos',
    description: 'Pingar cera de vela quente na pele (distância segura) para provocar ardência e prazer.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-21',
    title: 'Sadomasoquismo (BDSM)',
    category: 'BDSM & Intensos',
    description: 'Jogos consensuais de dor, submissão, restrição, mordidas fortes e entrega total com palavra de segurança.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-22',
    title: 'Cuspir na Boca (Spitting)',
    category: 'BDSM & Intensos',
    description: 'Saliva e cuspe direto na boca ou corpo durante o ato para intensificar a entrega e submissão.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-23',
    title: 'Voyeur (Só Olhar)',
    category: 'Voyeur & Cuckold',
    description: 'Sentir tesão apenas observando o(a) parceiro(a) se tocando ou em ação sem interferir.',
    intensity: 'Média'
  },
  {
    id: 'fet-24',
    title: 'Cuckold (Ver a Mulher com Outro)',
    category: 'Voyeur & Cuckold',
    description: 'Fantasia ou prática de ver a parceira sendo desejada e ficando com outra pessoa enquanto assiste.',
    intensity: 'Intensa'
  },
  // Catálogo Expandido (BDSM, Sensorial, Roleplay, Oral/Anal, Grupal & Exibicionismo)
  {
    id: 'fet-25',
    title: 'Bondage / Shibari (Amarração com Cordas)',
    category: 'BDSM & Intensos',
    description: 'Imobilização estética e consensual com cordas macias de algodão ou seda.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-26',
    title: 'Spanking (Tapas Rítmicos)',
    category: 'BDSM & Intensos',
    description: 'Palmadas progressivas nas nádegas ou coxas com a mão, palma ou palmatória.',
    intensity: 'Média'
  },
  {
    id: 'fet-27',
    title: 'Mordaça (Ball Gag)',
    category: 'Acessórios',
    description: 'Impedir a fala durante o ato para intensificar a entrega, o controle e a respiração.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-28',
    title: 'Asfixia Erótica Leve (Breathplay / Choking)',
    category: 'BDSM & Intensos',
    description: 'Pressão controlada nas laterais do pescoço (sem bloquear vias aéreas) com sinal de pausa combinado.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-29',
    title: 'Degradação & Humilhação Consentida',
    category: 'BDSM & Intensos',
    description: 'Palavras intensas, ordens e jogos psicológicos de submissão previamente combinados.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-30',
    title: 'Pet Play (Papel de Animal / Coleira)',
    category: 'Roleplay & Fantasias',
    description: 'Usar coleira, guia ou assumir papel submisso e lúdico durante as preliminares.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-31',
    title: 'Praise / Adoração (Worship)',
    category: 'Dominação Leve',
    description: 'Elogios intensos, devoção corporal e beijos da cabeça aos pés.',
    intensity: 'Leve'
  },
  {
    id: 'fet-32',
    title: 'Facesitting (Sentar no Rosto)',
    category: 'Dominação Leve',
    description: 'Dominação sensorial onde quem está por cima controla o ritmo e o contato no sexo oral.',
    intensity: 'Média'
  },
  {
    id: 'fet-33',
    title: 'Garganta Profunda (Deepthroat)',
    category: 'Sensorial',
    description: 'Sexo oral intenso com ritmo profundo e controle de respiração.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-34',
    title: 'Beijo Grego (Rimming / Anilingus)',
    category: 'Sensorial',
    description: 'Estimulação oral na região anal durante as preliminares (com higiene prévia).',
    intensity: 'Intensa'
  },
  {
    id: 'fet-35',
    title: 'Sexo Anal',
    category: 'BDSM & Intensos',
    description: 'Penetração anal com preparação lenta, bastante lubrificante e comunicação constante.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-36',
    title: 'Pegging (Inversão com Cintaralho)',
    category: 'Acessórios',
    description: 'A parceira assume o papel ativo usando cinta peniana (strap-on) no parceiro.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-37',
    title: 'Footjob (Estímulo com os Pés)',
    category: 'Sensorial',
    description: 'Estimulação íntima usando a sola e os dedos dos pés com óleo ou hidratante.',
    intensity: 'Média'
  },
  {
    id: 'fet-38',
    title: 'Chuva Dourada (Golden Shower)',
    category: 'BDSM & Intensos',
    description: 'Prática extrema no chuveiro ou banheira envolvendo urina de forma consensual.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-39',
    title: 'Facial / Gozada no Corpo',
    category: 'Exibicionismo',
    description: 'Finalização visível no rosto, seios ou corpo como parte da fantasia visual.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-40',
    title: 'Ménage à Trois (FMM ou MFF)',
    category: 'Voyeur & Cuckold',
    description: 'Fantasia ou experiência a três com regras claras de limites para todo o grupo.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-41',
    title: 'Swing / Troca de Casais',
    category: 'Voyeur & Cuckold',
    description: 'Interação consensual com outro casal no mesmo ambiente ou em quartos separados.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-42',
    title: 'Dogging (Sexo em Público / Carro)',
    category: 'Exibicionismo',
    description: 'Transar dentro do carro ou local aberto com chance real de ser observado.',
    intensity: 'Intensa'
  },
  {
    id: 'fet-43',
    title: 'Látex, Couro ou Meia-Arrastão',
    category: 'Acessórios',
    description: 'Fetiche por texturas brilhantes, botas, espartilhos, couro ou lingerie marcante.',
    intensity: 'Média'
  },
  {
    id: 'fet-44',
    title: 'Sexting & Troca de Nudes',
    category: 'Roleplay & Fantasias',
    description: 'Esquentar o clima durante o dia com áudios, textos explícitos e fotos privadas.',
    intensity: 'Leve'
  },
  {
    id: 'fet-45',
    title: 'Sexo Tântrico (Conexão Lenta)',
    category: 'Sensorial',
    description: 'Respiração sincronizada, contato visual contínuo e prazer prolongado sem pressa.',
    intensity: 'Leve'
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
export const INITIAL_POSITIONS: Position[] = [...BASE_POSITIONS, ...EXTRA_POSITIONS, ...GROUP_POSITIONS, ...SCRIBD_POSITIONS, ...DONA_POSITIONS, ...METRO_POSITIONS, ...METRO2_POSITIONS];
export const INITIAL_CHALLENGES: Challenge[] = [...BASE_CHALLENGES, ...EXTRA_CHALLENGES, ...EXTRA2_EU_NUNCA, ...EXTRA3_FORMACOES, ...EXTRA4_SOLO, ...EXTRA4_DISTANCIA, ...EXTRA5_SOLO, ...EXTRA5_DISTANCIA, ...EXTRA7_AMIGOS, ...EXTRA8_ESQUENTA];
export const INITIAL_IDEAS: IdeaCard[] = [...BASE_IDEAS, ...EXTRA_IDEAS, ...EXTRA4_IDEIAS, ...EXTRA5_IDEIAS];
export const INITIAL_MAIS_PROVAVEL: MostLikelyCard[] = [...BASE_MAIS_PROVAVEL, ...EXTRA_MAIS_PROVAVEL, ...EXTRA2_MAIS_PROVAVEL, ...EXTRA4_MAIS_PROVAVEL];
export const INITIAL_PREFERE: PrefereCard[] = [...BASE_PREFERE, ...EXTRA_PREFERE, ...EXTRA2_PREFERE, ...EXTRA4_PREFERE];
export const INITIAL_PRENDAS: Record<'amigos' | 'esquenta' | 'kama', string[]> = {
  amigos: [...BASE_PRENDAS.amigos, ...EXTRA_PRENDAS.amigos],
  esquenta: [...BASE_PRENDAS.esquenta, ...EXTRA_PRENDAS.esquenta],
  kama: [...BASE_PRENDAS.kama, ...EXTRA_PRENDAS.kama],
};
