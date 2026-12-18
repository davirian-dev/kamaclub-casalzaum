// Pacotes temáticos (Etapa 3): ocasiões especiais com cartas próprias,
// do leve ao picante, sempre consensuais e com saída sem punição.
// Prévia grátis honesta: as 3 primeiras cartas de cada pacote (nível 1);
// o restante faz parte do VIP Vitalício já existente (sem cobrança nova).

export interface PackCard {
  id: string;
  level: 1 | 2 | 3;
  title: string;
  text: string;
  points: number;
  /** carta da prévia grátis */
  free?: boolean;
}

export interface ThemedPack {
  id: 'aniversario' | 'viagem' | 'reconciliacao';
  title: string;
  tagline: string;
  cards: PackCard[];
}

type C = [string, 1 | 2 | 3, string, string];
const cards = (pack: string, list: C[]): PackCard[] =>
  list.map(([id, level, title, text], i) => ({
    id: `${pack}-${id}`,
    level,
    title,
    text,
    points: level === 1 ? 25 : level === 2 ? 40 : 60,
    free: i < 3,
  }));

export const THEMED_PACKS: ThemedPack[] = [
  {
    id: 'aniversario',
    title: 'Aniversário de Namoro',
    tagline: 'Pra celebrar a história de vocês — e esquentar a próxima página dela.',
    cards: cards('aniv', [
      ['1', 1, 'Linha do tempo a dois', 'Cada um conta, em 1 minuto, o momento em que percebeu que era pra valer. Sem interromper: só ouvir, olhando nos olhos.'],
      ['2', 1, 'Primeiro encontro, de novo', 'Recriem em casa, por 10 minutos, o clima do primeiro encontro de vocês: onde estavam, o que falaram, aquele nervosismo bom.'],
      ['3', 1, 'Carta de três linhas', 'Cada um escreve 3 linhas: uma memória, um agradecimento e um desejo pro próximo ano. Troquem e leiam em voz alta, bem perto.'],
      ['4', 1, 'A música de vocês', 'Escolham a música que marca a história de vocês (ou elejam uma hoje) e dancem ela inteira abraçados, sem celular por perto.'],
      ['5', 1, 'Lista do próximo ano', 'Montem juntos uma lista com 3 desejos pro próximo ano: um romântico, um divertido e um ousado que os dois topem tentar.'],
      ['6', 2, 'Beijos contados', 'Um beijo demorado pra cada ano (ou pra cada mês, se forem poucos) de namoro — em lugares diferentes, escolhidos por quem recebe.'],
      ['7', 2, 'Foto antiga, versão nova', 'Achem uma foto antiga de vocês dois e recriem a pose hoje. Depois, uma segunda foto: a versão atual, bem mais coladinhos.'],
      ['8', 2, 'Degustação às cegas', 'De olhos vendados (se topar), um prova pedacinhos de fruta ou doce da mão do outro e tenta adivinhar. Errou, paga um beijo.'],
      ['9', 2, 'Peça por memória', 'Tirem uma peça de roupa por vez, alternando: cada peça só sai depois de contar uma memória quente ou engraçada de vocês.'],
      ['10', 2, 'Desconhecidos no bar', 'Finjam que se conheceram agora num bar: nomes inventados, cantada nova, flerte do zero — até um dos dois "convidar" o outro pra sair dali.'],
      ['11', 3, 'Roteiro em duas metades', 'Dividam a noite: na primeira metade um comanda o clima, na segunda o outro. Limites combinados antes e palavra de segurança valendo o tempo todo.'],
      ['12', 3, 'Vales de aniversário', 'Cada um escreve 3 vales íntimos pra resgatar durante a semana (dentro dos limites combinados). Troquem os vales e guardem num lugar secreto.'],
      ['13', 3, 'Provocação sem toque', 'Por 3 minutos, um provoca o outro só com voz e olhar, relembrando em detalhes o momento mais quente que já viveram. Sem encostar.'],
      ['14', 3, 'Sobremesa no corpo', 'Com mel, chantilly ou chocolate (cuidado com alergia), um desenha um caminho no corpo do outro e prova bem devagar, seguindo o desenho.'],
      ['15', 3, 'O pedido da noite', 'Luz baixa e playlist de vocês: cada um pede uma coisa que quer receber hoje. Cumpram alternando, sem pressa, parando quando qualquer um pedir.'],
    ]),
  },
  {
    id: 'viagem',
    title: 'Viagem a Dois',
    tagline: 'Clima de estrada, quarto de hotel e zero rotina — mesmo sem sair de casa.',
    cards: cards('viagem', [
      ['1', 1, 'Roteiro dos sonhos', 'Desenhem juntos a viagem dos sonhos de vocês: destino, primeira parada e uma coisa que fariam lá que nunca fizeram. Vale sonhar alto.'],
      ['2', 1, 'Mala imaginária', 'Cada um monta a mala imaginária do outro com 5 itens pra uma viagem surpresa — um deles tem que ser bem ousado. Expliquem as escolhas.'],
      ['3', 1, 'Cartão-postal em casa', 'Montem um cenário de "destino" num canto da casa e tirem uma foto de cartão-postal de vocês dois, como turistas apaixonados.'],
      ['4', 1, 'Playlist da estrada', 'Montem a trilha da próxima viagem: cada um indica 3 músicas de estrada e vocês cantam juntos o refrão da favorita um do outro.'],
      ['5', 1, 'Frase em outra língua', 'Aprendam juntos uma frase romântica num idioma que nenhum dos dois fala e digam um pro outro, com sotaque caprichado e olho no olho.'],
      ['6', 2, 'Check-in no hotel', 'Transformem o quarto em hotel por uma noite: um é a recepção, o outro chega de "viagem" com mala e tudo. O check-in inclui um beijo de boas-vindas.'],
      ['7', 2, 'Vista da janela', 'Abraçados perto da janela ou varanda (com privacidade), olhem a cidade por 2 minutos e contem o que fariam se aquela fosse uma cidade nova pra vocês.'],
      ['8', 2, 'Massagem pós-estrada', 'Depois de um dia "na estrada": massagem demorada nos pés e nas pernas um do outro, subindo devagar, por 5 minutos cada.'],
      ['9', 2, 'Bilhete na mala', 'Escondam um bilhete ousado na bolsa, mala ou bolso um do outro pra ser achado amanhã. Quem achar, manda uma foto do bilhete (só pra vocês).'],
      ['10', 2, 'Turistas perdidos', 'Finjam que estão perdidos numa cidade estranha e só têm um ao outro: peçam informações, riam do mapa e terminem pedindo um beijo como "pagamento".'],
      ['11', 3, 'Noite sem relógio', 'Celulares numa gaveta e nada de olhar a hora: a noite dura o que durar. Um conduz o começo, o outro decide como termina.'],
      ['12', 3, 'Desconhecidos no hotel', 'No "bar do hotel" (sala ou cozinha), finjam que nunca se viram: flerte, conversa fiada e o convite pra subir pro quarto.'],
      ['13', 3, 'Espelho do quarto', 'De frente pro espelho, um fica atrás do outro provocando com beijos no pescoço e mãos explorando devagar — só olhando pelo reflexo.'],
      ['14', 3, 'Em pé, com vista', 'Escolham um lugar seguro da casa com uma "vista" (janela, varanda, parede) e se provoquem em pé, bem colados, até onde os dois quiserem ir.'],
      ['15', 3, 'Amanhecer combinado', 'Antes de dormir, combinem explicitamente se topam ser acordados com carinho íntimo. Só vale com o sim claro dos dois — sem sim, vale o abraço.'],
    ]),
  },
  {
    id: 'reconciliacao',
    title: 'Reconciliação',
    tagline: 'Pra fazer as pazes com calma: conversa primeiro, carinho no ritmo dos dois.',
    cards: cards('recon', [
      ['1', 1, 'Do que eu senti falta', 'Cada um diz, sem ser interrompido, uma coisa de que sentiu falta nos últimos dias. O outro só escuta e agradece por ter ouvido.'],
      ['2', 1, 'Desculpa com reparo', 'Quem quiser começa: um pedido de desculpas específico (pelo quê, sem "mas") e um reparo concreto pra esta semana.'],
      ['3', 1, 'Abraço de um minuto', 'Um minuto de abraço em silêncio, respirando juntos. Se um dos dois quiser parar antes, para — sem mágoa e sem cobrança.'],
      ['4', 1, 'Três coisas boas', 'Cada um lista 3 coisas boas que o outro fez recentemente, por menores que sejam. Vale repetir em voz alta olhando nos olhos.'],
      ['5', 1, 'Palavra de pausa', 'Combinem uma palavra de pausa pra quando a conversa esquentar: quem falar, os dois param, respiram e retomam depois, com calma.'],
      ['6', 2, 'Carta que não foi enviada', 'Cada um escreve o que não conseguiu dizer e lê só o trecho que quiser compartilhar. O resto pode ficar guardado, sem pressão.'],
      ['7', 2, 'Cuidado trocado', 'Um prepara uma bebida quente ou faz massagem nos ombros do outro enquanto conversam de um assunto leve. Depois, invertem.'],
      ['8', 2, 'Momento bom, de novo', 'Recriem um momento bom de antes da briga: mesmo lugar, mesma música ou mesmo lanche. A ideia é lembrar por que vocês se escolheram.'],
      ['9', 2, 'Elogio reparador', 'Cada um faz um elogio bem específico sobre a presença e o corpo do outro — daqueles que a gente esquece de dizer na rotina.'],
      ['10', 2, 'Dança sem pauta', 'Uma música lenta inteira dançando abraçados, com uma regra: nada de falar do problema durante a música. Só presença.'],
      ['11', 3, 'Beijo com check-in', 'Só se os dois quiserem: beijo bem lento, parando de vez em quando pra perguntar "continuo?". Qualquer "não" ou dúvida encerra com carinho.'],
      ['12', 3, 'Toque guiado', 'Um guia a mão do outro dizendo onde quer e onde não quer carinho agora. Quem toca obedece o mapa sem negociar — confiança se reconstrói assim.'],
      ['13', 3, 'Noite sem obrigação', 'Combinem uma noite de reconexão sem obrigação de terminar em sexo: carinho, conversa e o que vier. Parar a qualquer momento é sucesso, não fracasso.'],
      ['14', 3, 'Pedido sem cobrança', 'Cada um pede uma coisa íntima de que sente falta, sem cobrança. O outro pode dizer sim, não ou "outro dia" — e a resposta é respeitada na hora.'],
      ['15', 3, 'Dormir coladinhos', 'Terminem o dia abraçados ou de conchinha, do jeito que os dois estiverem confortáveis. Se um quiser espaço pra dormir, espaço também é cuidado.'],
    ]),
  },
];

export const FREE_CARDS_PER_PACK = 3;
