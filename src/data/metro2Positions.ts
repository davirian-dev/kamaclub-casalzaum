import { Position } from '../types';

// Comparativo com os prints das galerias do Metrópoles que Davi mandou em
// 19/12/2026 (Masturbação com dildo de ventosa, Balanço erótico, Sentada,
// Dupla penetração, Sexo anal, Sexo grupal/suruba), cruzados com as 241
// posições do catálogo. Só entraram as que faltavam de verdade; Sentada já
// tinha equivalente pra todas as variações dos prints (ver relatório).
// Texto e arte originais, linguagem por papel, sem presumir gênero.
//
// ATENÇÃO ANTES DE INTEGRAR (não integrar sem isto):
// 1) SOLO: hoje posição solo NÃO cabe no guia. positionFormations()
//    (src/utils/positionFilters.ts) nunca devolve 'solo' — qualquer
//    categoria existente etiquetaria estas 4 como formação de casal — e o
//    seletor em PositionsView.tsx exclui 'solo'/'distancia' dos chips.
//    As 4 solo abaixo trazem o marcador machine-readable focus 'Solo • …'.
//    Integração exige, antes: (a) positionFormations reconhecer focus
//    começando com 'Solo' e devolver ['solo']; (b) tirar 'solo' da exclusão
//    dos chips em PositionsView; (c) conferir posição do dia/sorteio pra
//    solo não cair em sessão de casal sem querer. Sem (a)+(b), não publicar
//    as solo — o resto do arquivo pode entrar sozinho.
// 2) BALANÇO: categoria 'swing' do catálogo é troca de casais/grupo
//    (positionFormations devolve troca/grupo), NÃO é o balanço suspenso.
//    Por isso os 3 balanços usam category 'acrobaticas'. Não "corrigir"
//    pra 'swing'.
// 3) Arte: illustrationUrl aponta pra /assets/art/art-<id>.svg, que ainda
//    não existe — gerar no estilo flat antes de publicar (lista de ids e
//    postura de cada um no relatório da entrega).
type Row = [string, string, string, Position['category'], Position['complexity'],
  Position['intensity'], Position['location'], string, string, string[], string, boolean];
const R: Row[] = [
  // — Solo com ventosa (formação solo; ver trava de integração acima) —
  ['ventosa-cadeira', 'Ventosa na Cadeira', 'Solo: sentar e subir no próprio ritmo', 'controle', 'Iniciante', 'Média', 'Quarto', 'Solo • Ventosa',
   'Sozinho(a) com um brinquedo de ventosa fixado num assento firme e liso: você senta sobre ele e controla altura, ângulo e ritmo só com as pernas, com as mãos livres.',
   ['Fixe a ventosa num assento firme, liso e limpo (cadeira sem estofado, banquinho ou borda da banheira) e teste a fixação puxando antes de sentar.', 'Lubrificante generoso e compatível com o material do brinquedo; desça devagar, apoiando o peso nas pernas.', 'Sobe-e-desce curto no seu ritmo, com pausas sentado(a) por completo; qualquer dor, pare e ajuste o ângulo.'],
   'Brinquedo limpo antes e depois; pra uso anal, só com base larga que impeça o brinquedo de entrar inteiro.', false],
  ['ventosa-parede', 'Ventosa na Parede', 'Solo: de costas pra parede, quadril ditando', 'controle', 'Intermediário', 'Alta', 'Em Pé', 'Solo • Ventosa',
   'Sozinho(a), de costas para uma parede lisa com o brinquedo de ventosa fixado nela: você inclina o tronco, apoia as mãos nas coxas e dita o vai-e-vem com o quadril.',
   ['Fixe a ventosa numa parede lisa e limpa (azulejo ou vidro funcionam melhor) na altura do quadril e teste a fixação com a mão antes.', 'De costas pra parede, pés firmes e afastados, incline o tronco pra frente apoiando as mãos nas coxas.', 'Movimento de quadril curto e controlado; você manda na profundidade encostando ou afastando o corpo da parede.'],
   'Piso seco e antiderrapante: escorregar com o brinquedo fixo machuca. Porta trancada e privacidade garantida.', true],
  ['ventosa-chao', 'Ventosa no Chão', 'Solo: reclinado(a), descida lenta e funda', 'controle', 'Intermediário', 'Média', 'Chão / Tapete', 'Solo • Ventosa',
   'Sozinho(a) com o brinquedo de ventosa fixado no chão liso: você reclina o tronco apoiado nos braços e desce sobre ele devagar, com controle total da profundidade.',
   ['Fixe a ventosa num trecho de chão liso e limpo, sobre um tapete fino antiderrapante se o piso for frio.', 'Ajoelhe ou agache sobre o brinquedo e desça aos poucos, apoiando o peso nas pernas e nas mãos.', 'Recline o tronco para trás apoiado nos braços e balance o quadril em movimentos curtos.'],
   'Joelhos sobre almofada e lubrificante de sobra: descer rápido demais é o erro clássico aqui.', true],
  ['ventosa-de-quatro', 'Ventosa de Quatro', 'Solo: de quatro, empurrando contra a parede', 'controle', 'Avançado', 'Alta', 'Chão / Tapete', 'Solo • Ventosa',
   'Sozinho(a) de quatro, de costas para a parede com o brinquedo de ventosa fixado nela na altura certa: o ritmo vem do quadril empurrando para trás, no seu tempo.',
   ['Fixe a ventosa na parede lisa e limpa, baixa, e teste a fixação; tapete ou almofada sob os joelhos.', 'Fique de quatro de costas pra parede e encoste devagar até encaixar, sem forçar a lombar.', 'Empurre o quadril para trás em movimentos curtos; afastar o corpo interrompe na hora, você está no comando.'],
   'Confira a altura antes de encaixar: ventosa alta ou baixa demais força a lombar e solta no meio.', true],
  // — Balanço erótico suspenso (category 'acrobaticas', nunca 'swing') —
  ['balanco-frente', 'Balanço de Frente', 'Suspenso(a) nas alças, par em pé na frente', 'acrobaticas', 'Avançado', 'Alta', 'Em Pé', 'Balanço • Suspenso',
   'Quem recebe fica suspenso(a) nas alças do balanço erótico, reclinado(a) com as pernas apoiadas, enquanto quem faz fica em pé na frente segurando as alças e ditando o embalo. O peso sai das pernas dos dois e o ângulo é outro.',
   ['Antes de tudo: estrutura e fixação conferidas (viga ou portal próprio pra isso, nunca gancho improvisado), limite de peso do fabricante respeitado e combinado claro com palavra de parar.', 'Quem recebe senta nas alças devagar, com o par segurando, e testa o peso aos poucos antes de soltar os pés do chão.', 'Quem faz, em pé na frente, segura as alças e embala em movimentos curtos; checagem de conforto e de circulação nas pernas a cada pausa.'],
   'Alça apertando coxa formiga rápido: pausas frequentes e descer devagar, com apoio, pra não dar tontura.', false],
  ['balanco-costas', 'Balanço de Costas', 'Suspenso(a) de costas, par atrás conduzindo', 'acrobaticas', 'Avançado', 'Alta', 'Em Pé', 'Balanço • Suspenso',
   'Quem recebe fica suspenso(a) nas alças de costas para o par, tronco inclinado e mãos segurando as alças da frente, enquanto quem faz conduz por trás em pé, segurando o quadril e o embalo.',
   ['Estrutura, fixação e limite de peso conferidos antes; combinem palavra de parar e quem segura o quê — quem está suspenso não enxerga o par.', 'Quem recebe senta nas alças de costas, com ajuda, e só tira os pés do chão quando o balanço estiver estável.', 'Quem faz segura o quadril do par e embala curto e firme, falando o tempo todo pra quem recebe saber o que vem.'],
   'Sem contato visual, a voz é o freio: qualquer "para" interrompe o embalo na hora, sem terminar o movimento.', true],
  ['balanco-invertido', 'Balanço Invertido', 'Cabeça pra baixo nas alças, só pra quem já domina', 'acrobaticas', 'Acrobático', 'Intensa', 'Em Pé', 'Balanço • Suspenso',
   'A variação extrema do balanço: quem recebe fica invertido(a) nas alças, cabeça para baixo e pernas apoiadas no alto, com o par em pé conduzindo. Só pra quem já fez as outras variações sem susto.',
   ['Só com estrutura profissional conferida, limite de peso respeitado, colchão embaixo e combinado detalhado com palavra de parar — esta não é posição de estreia.', 'Subida e descida sempre com o par sustentando o corpo; nunca entrar ou sair da inversão sozinho(a).', 'Rodadas bem curtas, com checagem de tontura, pressão na cabeça e circulação a cada pausa.'],
   'Tontura, formigamento ou pressão na cabeça = descer na hora, devagar e com apoio. Nunca alça no pescoço.', true],
  // — Dupla a dois (casal + brinquedo; a dupla a três já existe no catálogo) —
  ['dupla-a-dois', 'Dupla a Dois', 'Dupla penetração a dois, com brinquedo de ventosa', 'profundidade', 'Avançado', 'Intensa', 'Cama', 'Dupla • Brinquedo',
   'Dupla penetração sem terceira pessoa: quem recebe fica de quatro ou montado(a) e o par conduz, enquanto um brinquedo de ventosa fixado na cabeceira ou um plug completa a segunda via. Quem recebe dita o ritmo das duas.',
   ['Combinem antes as vias, o brinquedo e a palavra de parar; preparação e lubrificante generoso nas duas vias, sem pressa.', 'Comece por uma via só e só some a segunda quando quem recebe pedir; brinquedo com base larga se for anal.', 'Movimento curto e sincronizado, com checagem constante: quem recebe é quem manda na profundidade.'],
   'Higiene do brinquedo antes e depois e camisinha nova nele se trocar de via — nunca anal pra vaginal sem trocar/lavar.', true],
  // — Anal com quem recebe no comando —
  ['redeas-invertidas', 'Rédeas Invertidas', 'Anal montado(a) de costas, quem recebe dita a descida', 'controle', 'Avançado', 'Alta', 'Cama', 'Anal • Controle',
   'Quem faz deita de costas e quem recebe monta de costas para o rosto do par, segurando nas pernas dele: no anal, quem recebe controla descida, profundidade e pausa com o próprio peso — o jeito mais seguro de dosar.',
   ['Preparação anal com calma, lubrificante de sobra e camisinha; combinem palavra de parar antes de montar.', 'Quem recebe desce milímetro a milímetro, expirando e relaxando; quem está embaixo fica parado e só segura o quadril se for pedido.', 'Sobe-e-desce curto ditado por quem recebe; qualquer dor (não é desconforto leve, é dor) para na hora.'],
   'Nunca trocar de anal pra vaginal sem trocar a camisinha; lubrificante reaplicado a cada pausa.', true],
  // — Grupal: centro em pé (o centro deitado/sentado já existe) —
  ['centro-em-pe', 'Centro em Pé', 'Grupo: centro em pé cercado, atenção de todos os lados', 'swing', 'Avançado', 'Intensa', 'Quarto', 'Grupo • Centro',
   'Cinco ou mais pessoas e uma no centro, em pé, recebendo atenção de todos os lados — mãos, bocas e corpos ao redor, com rodízio combinado de quem ocupa o centro. Diferente do centro deitado: aqui o equilíbrio e o apoio fazem parte da cena.',
   ['Combinados antes de começar: quem pode tocar quem, proteção (camisinha nova a cada troca de par e de via), palavra de parar valendo pra todo mundo e rodízio do centro.', 'Centro em pé com apoio por perto (parede ou móvel firme) e pelo menos uma pessoa responsável por sustentar e checar o conforto dele.', 'Check-ins rápidos a cada rodada: todo mundo bem? Só continua com todos os sins; quem quiser só olhar, olha — sem pressão.'],
   'Água e pausas ao alcance, chão livre de objetos e ninguém pendurado no centro: peso demais derruba todo mundo.', true],
];
export const METRO2_POSITIONS: Position[] = R.map(([id, title, subtitle, category, complexity, intensity, location, focus, description, instructions, comfortTip, isVip]) => {
  const solo = focus.startsWith('Solo');
  const grupo = category === 'menage' || category === 'swing';
  return {
    id, title, subtitle, category, complexity, intensity, location, focus,
    rating: 4, illustrationUrl: `/assets/art/art-${id}.svg`, description, instructions, comfortTip,
    activeTip: solo
      ? 'Seu corpo, seu ritmo: avance só até onde estiver gostoso e pare quando quiser.'
      : grupo
        ? 'Ritmo combinado com o grupo e checagem de conforto a cada mudança.'
        : 'Conduza no ritmo combinado e cheque o conforto do par a cada mudança.',
    passiveTip: solo
      ? 'Preste atenção no que funciona: ângulo, pressão e velocidade são seus pra ajustar.'
      : grupo
        ? 'Quem está no centro dita ritmo, pressão e pausa — palavra de parar vale pra todos.'
        : 'Diga o que funciona: ritmo, pressão e onde tocar.',
    versatileTip: solo
      ? 'Troque a postura na mesma sessão pra sentir ângulos diferentes.'
      : grupo
        ? 'Rodem os papéis na mesma sessão pra ninguém ficar de fora.'
        : 'Troquem de papel na mesma sessão pra sentir os dois lados.',
    roleFocus: 'versatil' as const, isVip,
  };
});
