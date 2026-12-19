import { Position } from '../types';

// Comparativo com as galerias "Pouca Vergonha" (Metrópoles, 19/12/2026):
// o artigo das 30 não abriu na leitura; cruzamento feito pelos nomes que
// aparecem nas republicações da mesma coluna. Estes 9 faltavam.
// Texto e arte originais, linguagem por papel.
type Row = [string, string, string, Position['category'], Position['complexity'],
  Position['intensity'], Position['location'], string, string, string[], string, boolean];
const R: Row[] = [
  ['polvo', 'Polvo', 'Sentados frente a frente, pernas enroladas no tronco', 'classicas', 'Intermediário', 'Média', 'Cama', 'Intimidade • Abraço',
   'Sentados frente a frente, quem recebe enrola as pernas no tronco do par como tentáculos, com os braços livres para abraçar, beijar e ditar o balanço.',
   ['Sentem frente a frente, bem próximos, com apoio nas costas se quiserem.', 'Quem recebe enrola as pernas no tronco do par e cruza os tornozelos atrás.', 'Balanço conjunto de quadril, abraço apertado e olho no olho.'],
   'Almofada atrás de quem senta protege a lombar dos dois.', true],
  ['colher-inclinada', 'Colher Inclinada', 'Conchinha com o tronco inclinado, ângulo novo', 'classicas', 'Iniciante', 'Leve', 'Cama', 'Conforto • Ângulo',
   'A conchinha de sempre com um truque: quem recebe inclina o tronco para a frente, mudando o ângulo do encaixe sem sair do abraço.',
   ['Deitem de lado em conchinha, bem colados.', 'Quem recebe inclina o tronco para a frente, apoiando a cabeça no braço.', 'Quem faz acompanha o ângulo e conduz devagar, com a mão livre em carícias.'],
   'Inclinar aos poucos até achar o ângulo bom pros dois.', false],
  ['montanha-russa', 'Montanha-Russa', 'Por cima inclinada pra trás, sobe e desce', 'controle', 'Intermediário', 'Alta', 'Cama', 'Controle • Ritmo',
   'Quem recebe fica por cima inclinando o tronco para trás, apoiado nas mãos, enquanto quem está embaixo dobra os joelhos e ajuda no sobe-e-desce.',
   ['Quem faz deita de costas com os joelhos dobrados e pés firmes.', 'Quem recebe sobe por cima e inclina o tronco para trás, apoiando as mãos nas coxas do par.', 'Os dois ritmam juntos: quem está embaixo empurra com o quadril, quem está por cima desce no tempo.'],
   'Apoiar as mãos bem firmes evita escorregar no auge do ritmo.', true],
  ['mola', 'Mola', 'Agachada por cima, quicando no próprio ritmo', 'controle', 'Avançado', 'Alta', 'Cama', 'Controle • Fôlego',
   'Quem recebe agacha por cima com os pés firmes na cama e quica como uma mola, controlando altura, velocidade e profundidade só com as pernas.',
   ['Quem faz deita de costas e segura o quadril do par para dar estabilidade.', 'Quem recebe agacha por cima, pés firmes dos lados do tronco.', 'Sobe-e-desce curto e rápido, com pausas sentando por completo.'],
   'Exige perna: alternar com a montada clássica quando cansar.', true],
  ['flexao-invertida', 'Flexão Invertida', 'Prancha com mãos no chão, conduzido por trás', 'acrobaticas', 'Avançado', 'Alta', 'Chão / Tapete', 'Novidade • Força',
   'Quem recebe fica em prancha com as mãos no chão e o corpo esticado, enquanto quem faz ajoelha atrás segurando o quadril e conduzindo o ritmo.',
   ['Quem recebe apoia as mãos no chão ou na beira da cama, corpo em prancha.', 'Quem faz ajoelha atrás e segura o quadril do par com as duas mãos.', 'Ritmo firme e curto, com checagem de fôlego e conforto dos braços.'],
   'Tapete sob as mãos e rodadas curtas: braço cansa rápido.', true],
  ['vela', 'Vela', 'Pernas retas pra cima, profundidade total', 'profundidade', 'Intermediário', 'Alta', 'Cama', 'Profundidade • Ângulo',
   'Quem recebe deita de costas com as pernas retas apontando para o teto, como uma vela, e quem faz ajoelha entre elas segurando os tornozelos.',
   ['Quem recebe deita de costas e eleva as pernas retas, com travesseiro sob o quadril se quiser.', 'Quem faz ajoelha entre as pernas e segura os tornozelos ou as panturrilhas.', 'Movimento curto e profundo, ajustando a abertura das pernas ao conforto.'],
   'Pernas retas puxam a posterior da coxa: dobrar um pouco não estraga nada.', true],
  ['espiral', 'Espiral do Prazer', 'Por cima reclinada, quadril girando em espiral', 'controle', 'Intermediário', 'Média', 'Cama', 'Controle • Novidade',
   'Quem recebe fica por cima reclinando o tronco para trás, apoiado nas mãos, e gira o quadril em movimentos de espiral em vez de só subir e descer.',
   ['Quem faz deita de costas com as pernas levemente afastadas.', 'Quem recebe sobe por cima e reclina o tronco, apoiando as mãos atrás.', 'Quadril em círculos lentos que vão apertando, como um saca-rolhas.'],
   'Círculos pequenos e lentos funcionam melhor que giro grande.', true],
  ['escada', 'Escada', 'Diferença de altura a favor do encaixe', 'classicas', 'Iniciante', 'Média', 'Quarto', 'Novidade • Altura',
   'A escada resolve a diferença de altura: quem recebe senta num degrau e quem faz fica em pé um degrau abaixo, frente a frente e na altura perfeita.',
   ['Quem recebe senta num degrau firme, com apoio nas mãos atrás.', 'Quem faz fica em pé no degrau de baixo, frente a frente.', 'Segurar o quadril do par e conduzir com calma, degrau firme sempre.'],
   'Só em escada firme e seca, com corrimão por perto.', false],
  ['carrinho-bate-bate', 'Carrinho Bate-Bate', 'De quatro com tornozelos elevados e segurados', 'profundidade', 'Avançado', 'Intensa', 'Cama', 'Profundidade • Intensidade',
   'Quem recebe fica de quatro e quem faz, em pé ou ajoelhado atrás, eleva e segura os tornozelos do par, conduzindo o vai-e-vem como um carrinho bate-bate.',
   ['Quem recebe fica de quatro com travesseiro sob os joelhos.', 'Quem faz se posiciona atrás e eleva os tornozelos do par até a altura do quadril.', 'Ritmo combinado antes, com palavra de parar e checagem constante.'],
   'Elevar só até onde a lombar de quem recebe aguenta sem arquear demais.', true],
];
export const METRO_POSITIONS: Position[] = R.map(([id, title, subtitle, category, complexity, intensity, location, focus, description, instructions, comfortTip, isVip]) => ({
  id, title, subtitle, category, complexity, intensity, location, focus,
  rating: 4, illustrationUrl: `/assets/art/art-${id}.svg`, description, instructions, comfortTip,
  activeTip: 'Conduza no ritmo combinado e cheque o conforto do par a cada mudança.',
  passiveTip: 'Diga o que funciona: ritmo, pressão e onde tocar.',
  versatileTip: 'Troquem de papel na mesma sessão pra sentir os dois lados.',
  roleFocus: 'versatil', isVip,
}));
