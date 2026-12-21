import { IdeaCard } from '../types';

// Leva extra 6 (19/12/2026): prendas por modo com nível e formação,
// ideias por ocasião, faces novas pros dados, modelos pra criar carta
// e desafios de missão por lugar. Conteúdo original, consensual e
// formulado por papel (quem faz / quem recebe), sem presumir gênero.
// Regra geral de todas as prendas: quem recebe pode dizer "para" a
// qualquer momento e a prenda acaba na hora, sem punição; onde houver
// gole, vale a bebida que a pessoa escolher, com ou sem álcool —
// água, suco ou refrigerante contam igual.

type Prenda = {
  text: string;
  level: 1 | 2 | 3;
  formation?: 'casal' | 'grupo' | 'solo' | 'distancia';
};

export const EXTRA6_PRENDAS: Record<'amigos' | 'esquenta' | 'kama', Prenda[]> = {
  amigos: [
    // nível 1 — leve, pra aquecer a roda
    { text: 'Quem paga a prenda escolhe um objeto da sala e faz um elogio sincero a ele, como se fosse uma pessoa querida.', level: 1, formation: 'grupo' },
    { text: 'Falar o próprio nome de trás pra frente três vezes, sem tropeçar. Tropeçou, a roda escolhe um apelido carinhoso pra rodada.', level: 1 },
    { text: 'Quem paga a prenda imita o som de um animal que a roda escolher, até alguém acertar qual é.', level: 1, formation: 'grupo' },
    { text: 'Contar em 15 segundos o melhor lanche que já comeu na vida, com detalhes de dar água na boca.', level: 1 },
    { text: 'Equilibrar um livro ou almofada na cabeça e dar a volta na roda sem deixar cair.', level: 1, formation: 'grupo' },
    { text: 'Quem paga a prenda faz uma reverência exagerada pra cada pessoa da roda, agradecendo por algo inventado.', level: 1, formation: 'grupo' },
    { text: 'Desenhar no ar, com o dedo, uma palavra que a roda escolher, até alguém adivinhar.', level: 1 },
    { text: 'Ficar 20 segundos falando só com perguntas — quem responder com afirmação perde e recomeça a contagem.', level: 1 },
    { text: 'Mandar pra pessoa parceira, à distância, uma foto fazendo a careta mais boba que conseguir, com a legenda "paguei prenda".', level: 1, formation: 'distancia' },
    { text: 'Sozinho(a) no seu canto: dançar a sua música favorita por 30 segundos como se ninguém fosse ver — porque ninguém vai.', level: 1, formation: 'solo' },
    // nível 2 — mico bom
    { text: 'Quem paga a prenda vira "repórter ao vivo" por 30 segundos e entrevista quem recebe a entrevista sobre um tema absurdo sorteado pela roda.', level: 2, formation: 'grupo' },
    { text: 'Improvisar um jingle de 15 segundos vendendo o próprio nome como se fosse um produto revolucionário.', level: 2 },
    { text: 'A roda escolhe três palavras sem relação; quem paga a prenda conta uma história de 30 segundos usando as três.', level: 2, formation: 'grupo' },
    { text: 'Imitar, sem falar, o jeito de alguém da roda rir, andar ou gesticular, até a roda adivinhar quem é — com carinho, sem deboche.', level: 2, formation: 'grupo' },
    { text: 'Quem paga a prenda liga o cronômetro e tenta falar 10 coisas que ama em 20 segundos, sem repetir nem travar.', level: 2 },
    { text: 'Fazer uma coreografia inventada de 20 segundos e ensinar o passo final pra roda repetir junto.', level: 2, formation: 'grupo' },
    { text: 'Contar a história mais vergonhosa de infância que topa compartilhar, em versão resumida de novela.', level: 2 },
    { text: 'Quem paga a prenda troca de assento com quem a roda indicar, andando como se o chão fosse de lava.', level: 2, formation: 'grupo' },
    { text: 'Gravar um áudio de 20 segundos narrando o próprio dia como trailer de filme de ação e mandar pra pessoa parceira à distância.', level: 2, formation: 'distancia' },
    { text: 'Quem paga a prenda bebe um gole da bebida que escolher — com ou sem álcool, água vale — de olhos fechados, tentando adivinhar o que a roda colocou no copo (só bebidas conhecidas e seguras).', level: 2 },
    // nível 3 — mico máximo, ainda leve
    { text: 'Quem paga a prenda faz um desfile de moda pela sala com o que tiver à mão (toalha, chapéu, óculos) e a roda narra o look.', level: 3, formation: 'grupo' },
    { text: 'Cantar o parabéns pra você em ritmo de outro gênero musical que a roda escolher, com palmas e tudo.', level: 3, formation: 'grupo' },
    { text: 'Quem paga a prenda defende, por 30 segundos e com toda seriedade, uma opinião absurda sorteada pela roda (ex.: "meia com sandália é o futuro").', level: 3 },
    { text: 'Fazer mímica de três profissões seguidas, 10 segundos cada; a roda precisa acertar pelo menos duas.', level: 3, formation: 'grupo' },
    { text: 'Quem paga a prenda conta um segredo bobo e inofensivo que ninguém da roda sabia — só o que topar contar, sem pressão.', level: 3 },
    { text: 'Dançar em câmera lenta por 30 segundos enquanto a roda faz a trilha sonora com a boca.', level: 3, formation: 'grupo' },
    { text: 'Quem paga a prenda vira estátua viva: a roda monta três poses engraçadas (sem tocar sem permissão) e fotografa se a pessoa topar.', level: 3, formation: 'grupo' },
    { text: 'Recitar um trava-língua difícil três vezes seguidas; cada erro rende um gole da bebida escolhida, com ou sem álcool.', level: 3 },
    { text: 'Quem paga a prenda faz uma serenata de 20 segundos pra janela ou pra porta, dedicando a música a quem a roda indicar.', level: 3 },
    { text: 'Sozinho(a): gravar um vídeo curto apresentando a si mesmo(a) como celebridade e guardar pra rir depois — enviar só se quiser.', level: 3, formation: 'solo' },
  ],
  esquenta: [
    // nível 1 — clima leve
    { text: 'Quem faz a prenda segura as mãos de quem recebe por 20 segundos, olhando nos olhos, e diz uma coisa que admira nela hoje.', level: 1, formation: 'casal' },
    { text: 'Desenhar com a ponta do dedo um coração nas costas de quem recebe, bem devagar, duas vezes.', level: 1, formation: 'casal' },
    { text: 'Quem recebe escolhe: cafuné de 30 segundos ou massagem nas mãos. Quem faz cumpre sem pressa.', level: 1, formation: 'casal' },
    { text: 'Sussurrar no ouvido de quem recebe o plano perfeito pra próxima noite a dois, em três frases.', level: 1, formation: 'casal' },
    { text: 'Quem faz a prenda elogia três detalhes de quem recebe — roupa, cheiro, jeito — sem repetir palavra.', level: 1 },
    { text: 'Encostar a testa na testa de quem recebe e ficar 15 segundos respirando junto, de olhos fechados.', level: 1, formation: 'casal' },
    { text: 'Quem recebe aponta um lugar do próprio rosto; quem faz deposita um beijo demorado exatamente ali.', level: 1, formation: 'casal' },
    { text: 'Mandar pra pessoa parceira, à distância, um áudio sussurrado de boa noite contando o que faria se ela estivesse perto.', level: 1, formation: 'distancia' },
    { text: 'Quem faz a prenda dança abraçado(a) com quem recebe por 30 segundos, no ritmo de uma música que os dois gostem.', level: 1, formation: 'casal' },
    { text: 'Sozinho(a): vestir a peça que mais te faz sentir atraente e ficar 2 minutos curtindo o espelho, sem crítica.', level: 1, formation: 'solo' },
    // nível 2 — esquentando
    { text: 'Quem recebe fica de olhos fechados; quem faz passa a ponta dos dedos pelo braço dela, do pulso ao ombro, bem devagar. Se disser "para", para.', level: 2, formation: 'casal' },
    { text: 'Quem faz a prenda beija o pescoço de quem recebe em três pontos diferentes, com pausa entre cada beijo pra olhar nos olhos.', level: 2, formation: 'casal' },
    { text: 'Sentar de frente pra quem recebe, joelhos encostados, e contar em voz baixa uma vontade que nunca teve coragem de pedir.', level: 2, formation: 'casal' },
    { text: 'Quem recebe escolhe uma música; quem faz dança só pra ela por 30 segundos, mantendo contato visual.', level: 2, formation: 'casal' },
    { text: 'Massagear os pés de quem recebe por 40 segundos, perguntando no meio se a pressão está do jeito que ela gosta.', level: 2, formation: 'casal' },
    { text: 'Quem faz a prenda tira um acessório ou peça leve de quem recebe — só o que ela autorizar — olhando nos olhos o tempo todo.', level: 2, formation: 'casal' },
    { text: 'Na roda: quem faz a prenda escolhe quem recebe (com o sim da pessoa) e faz um elogio quente sussurrado, que só os dois ouvem.', level: 2, formation: 'grupo' },
    { text: 'Trocar mensagens com a pessoa parceira à distância descrevendo, por turnos, um beijo imaginado em detalhes. Quem quiser parar, para.', level: 2, formation: 'distancia' },
    { text: 'Quem recebe deita a cabeça no colo de quem faz e recebe cafuné por 1 minuto, sem celular por perto.', level: 2, formation: 'casal' },
    { text: 'Quem faz a prenda oferece um gole da bebida escolhida — com ou sem álcool — na boca de quem recebe, com cuidado e olhando nos olhos.', level: 2, formation: 'casal' },
    // nível 3 — clima alto, ainda no esquenta
    { text: 'Quem recebe fica de olhos vendados (se topar); quem faz provoca só com respiração e beijos leves no pescoço por 40 segundos. "Para" encerra na hora.', level: 3, formation: 'casal' },
    { text: 'Quem faz a prenda senta no colo de quem recebe de frente, abraça pelo pescoço e fica 30 segundos só no clima, sem beijar ainda.', level: 3, formation: 'casal' },
    { text: 'Beijar quem recebe por 30 segundos alternando ritmo: devagar, depois intenso, depois devagar de novo.', level: 3, formation: 'casal' },
    { text: 'Quem recebe escolhe onde quer ser tocada(o) por cima da roupa; quem faz obedece exatamente ali, por 30 segundos, e em nenhum outro lugar.', level: 3, formation: 'casal' },
    { text: 'Quem faz a prenda sussurra, em detalhes, o que pretende fazer mais tarde — e quem recebe só pode responder "sim", "não" ou "talvez".', level: 3, formation: 'casal' },
    { text: 'Na roda: quem faz e quem recebe (com sim dos dois) dançam colados por 30 segundos enquanto a roda escolhe a música.', level: 3, formation: 'grupo' },
    { text: 'Quem recebe fica encostada(o) na parede; quem faz se aproxima até quase encostar, segura 10 segundos de tensão e só então beija — se houver sim.', level: 3, formation: 'casal' },
    { text: 'Chamada de voz com a pessoa parceira à distância: 2 minutos só de elogios e desejo sussurrado, combinando antes o que pode ser dito.', level: 3, formation: 'distancia' },
    { text: 'Quem faz a prenda massageia as costas de quem recebe por 1 minuto, descendo devagar até onde ela autorizar.', level: 3, formation: 'casal' },
    { text: 'Sozinho(a): escrever num bilhete uma fantasia sua, dobrar e guardar pra entregar a quem você quiser, quando quiser — ou guardar só pra você.', level: 3, formation: 'solo' },
  ],
  kama: [
    // nível 1 — entrada no +18, com consentimento explícito
    { text: 'Quem recebe escolhe uma posição do catálogo; quem faz lê a descrição em voz alta e os dois combinam se testam hoje.', level: 1, formation: 'casal' },
    { text: 'Quem faz a prenda tira uma peça própria, à sua escolha, e segue assim por duas rodadas — só até onde se sentir bem.', level: 1 },
    { text: 'Beijo intenso de 30 segundos em quem recebe, com as mãos onde ela autorizar. "Para" encerra sem discussão.', level: 1, formation: 'casal' },
    { text: 'Quem recebe diz três lugares onde gosta de ser beijada(o); quem faz visita os três, devagar, na ordem que ela indicar.', level: 1, formation: 'casal' },
    { text: 'Quem faz a prenda sussurra uma fantasia +18 que toparia realizar e quem recebe responde o que topa, o que não topa e o que quer pensar.', level: 1, formation: 'casal' },
    { text: 'Massagem demorada nas coxas de quem recebe por 40 segundos, subindo só até onde ela disser que pode.', level: 1, formation: 'casal' },
    { text: 'Quem recebe fica de olhos fechados; quem faz provoca com beijos leves pelo corpo por 30 segundos, parando onde ela pedir.', level: 1, formation: 'casal' },
    { text: 'À distância: trocar com a pessoa parceira uma mensagem descrevendo o que cada um faria no reencontro, só se os dois toparem o tema.', level: 1, formation: 'distancia' },
    { text: 'Na roda: quem faz escolhe quem recebe (com sim explícito) e faz uma massagem nos ombros e nuca por 30 segundos.', level: 1, formation: 'grupo' },
    { text: 'Sozinho(a): separar um tempo só seu, sem pressa e sem meta, pra explorar o que te dá prazer no seu ritmo.', level: 1, formation: 'solo' },
    // nível 2 — ousado consensual
    { text: 'Quem recebe escolhe quem comanda pelos próximos 2 minutos; quem obedece cumpre os comandos combinados e pode usar a palavra de parar quando quiser.', level: 2, formation: 'casal' },
    { text: 'Quem faz a prenda faz um striptease lento de 30 segundos pra quem recebe, tirando só as peças que topar tirar.', level: 2, formation: 'casal' },
    { text: 'Quem recebe deita de costas; quem faz beija descendo do pescoço pela barriga até onde ela autorizar, sem pressa.', level: 2, formation: 'casal' },
    { text: 'Trocar de papel no meio: 1 minuto quem faz comanda o ritmo, 1 minuto quem recebe comanda. A palavra de parar vale pros dois lados.', level: 2, formation: 'casal' },
    { text: 'Quem faz a prenda usa gelo ou a palma morna da mão pra provocar a pele de quem recebe por 30 segundos, alternando temperatura.', level: 2, formation: 'casal' },
    { text: 'Quem recebe fica vendada(o), se topar; quem faz provoca com toque e respiração por 1 minuto, sem revelar onde vai tocar.', level: 2, formation: 'casal' },
    { text: 'Na roda: quem faz e quem recebe (com sim dos dois) trocam um beijo de 20 segundos enquanto o resto só assiste, sem tocar.', level: 2, formation: 'grupo' },
    { text: 'À distância: chamada combinada em que cada um descreve o que está fazendo e sentindo, no ritmo do outro. Nada é gravado nem salvo.', level: 2, formation: 'distancia' },
    { text: 'Quem faz a prenda oferece a quem recebe um gole da bebida escolhida — com ou sem álcool — e depois beija o mesmo lugar onde a bebida tocou.', level: 2, formation: 'casal' },
    { text: 'Quem recebe escolhe um acessório ou textura da casa; quem faz usa pra acariciar as costas e pernas dela por 40 segundos.', level: 2, formation: 'casal' },
    // nível 3 — máximo do jogo, sempre com palavra de parar
    { text: 'Quem recebe entrega o comando por 3 minutos: quem comanda decide ritmo e toque dentro do que foi combinado antes. Palavra de parar encerra tudo.', level: 3, formation: 'casal' },
    { text: 'Quem faz a prenda provoca quem recebe sem deixar chegar lá: aproxima, para, recomeça — por 2 minutos ou até ela pedir pra continuar de verdade.', level: 3, formation: 'casal' },
    { text: 'Testar agora, por pelo menos 2 minutos, a posição que quem recebe escolher no catálogo, ajustando conforto e ritmo a cada sinal dela.', level: 3, formation: 'casal' },
    { text: 'Quem recebe fica de olhos vendados e mãos livres pra sinalizar; quem faz explora o corpo dela com beijos e toque por 2 minutos, respeitando cada limite dito.', level: 3, formation: 'casal' },
    { text: 'Quem faz a prenda descreve em voz alta, enquanto acontece, cada toque que está fazendo em quem recebe — e ela confirma o que quer mais.', level: 3, formation: 'casal' },
    { text: 'Na roda: formação combinada antes, com sim de todas as pessoas envolvidas; quem faz provoca quem recebe por 1 minuto e quem assiste só olha, sem tocar sem convite.', level: 3, formation: 'grupo' },
    { text: 'Quem recebe escolhe entre ser provocada(o) devagar por 3 minutos ou intensamente por 1 minuto; quem faz cumpre a escolha à risca.', level: 3, formation: 'casal' },
    { text: 'À distância: os dois combinam um roteiro por mensagem e cumprem ao mesmo tempo, cada um no seu lugar, contando um pro outro o que sentem. Parar é sempre opção.', level: 3, formation: 'distancia' },
    { text: 'Quem faz a prenda massageia o corpo inteiro de quem recebe com óleo ou creme por 3 minutos, terminando onde ela mais quiser ser tocada(o).', level: 3, formation: 'casal' },
    { text: 'Sozinho(a): noite de descoberta sem pressa — testar um ritmo, uma textura ou um acessório seu que sempre deu curiosidade, no seu tempo.', level: 3, formation: 'solo' },
  ],
};

// Ideias por ocasião: aniversário, viagem, reconciliação, rotina,
// chuva, distância e formações. Títulos novos, sem repetir os existentes.
export const EXTRA6_IDEIAS: IdeaCard[] = [
  { id: 'id6-1', title: 'Aniversário: Caça ao Tesouro em Casa', category: 'Criativo', description: 'No aniversário da pessoa parceira, espalhe 5 bilhetes pela casa, cada um com uma pista e um elogio. O último leva ao presente — ou a você, esperando com a sobremesa favorita dela.', status: 'novas' },
  { id: 'id6-2', title: 'Aniversário de Namoro: Linha do Tempo', category: 'Clássico', description: 'Pra comemorar o aniversário de vocês, montem juntos uma linha do tempo com fotos e datas marcantes e escolham um momento pra reviver esta semana, do jeito que der.', status: 'novas' },
  { id: 'id6-3', title: 'Aniversário Surpresa Sem Gastar Nada', category: 'Acessível', description: 'Aniversário apertado de grana: café da manhã caprichado com o que tem em casa, playlist das músicas de vocês e um vale-night escrito à mão pra usar quando quiserem.', status: 'novas' },
  { id: 'id6-4', title: 'Viagem: Roteiro Sorteado no Mapa', category: 'Criativo', description: 'Na próxima viagem, cada um sorteia um ponto no mapa da cidade e monta um mini-roteiro surpresa de meio período pro outro. Quem recebe só segue, sem opinar.', status: 'novas' },
  { id: 'id6-5', title: 'Viagem de Carro: Playlist de Estrada a Dois', category: 'Rápido', description: 'Antes de pegar a estrada na viagem, cada um adiciona 10 músicas que marcaram vocês. Na viagem, quem não está dirigindo conta a história de cada música que tocar.', status: 'novas' },
  { id: 'id6-6', title: 'Viagem: Diário de Bordo do Casal', category: 'Criativo', description: 'Durante a viagem, anotem num caderninho um momento bom por dia, com data e um detalhe bobo. Em casa, esse diário vira o souvenir mais valioso da mala.', status: 'novas' },
  { id: 'id6-7', title: 'Reconciliação: Carta Sem Enviar, Depois Conversar', category: 'Clássico', description: 'Depois de uma briga, cada um escreve o que sente sem enviar. No dia seguinte, leem juntos com calma, um ouvindo o outro até o fim, e combinam um gesto concreto de reconciliação.', status: 'novas' },
  { id: 'id6-8', title: 'Reconciliação: Refazer o Primeiro Encontro', category: 'Criativo', description: 'Pra selar a reconciliação, recriem o primeiro encontro de vocês: mesmo lugar ou mesmo cardápio, e cada um conta o que pensou naquele dia e o que pensa agora.', status: 'novas' },
  { id: 'id6-9', title: 'Reconciliação: Regras Novas no Papel', category: 'Acessível', description: 'Na reconciliação, escrevam juntos três combinados simples pra próxima discussão: pausa pra respirar, nada de dormir brigados sem conversar, e uma palavra pra pedir trégua.', status: 'novas' },
  { id: 'id6-10', title: 'Rotina: Terça do Date em Casa', category: 'Rápido', description: 'Quebre a rotina escolhendo um dia fixo da semana pra um date em casa de 1 hora: celular longe, um lanche diferente e um jogo ou conversa que não seja sobre contas e tarefas.', status: 'novas' },
  { id: 'id6-11', title: 'Rotina: Troca de Tarefas por Uma Semana', category: 'Acessível', description: 'Na rotina pesada, troquem as tarefas domésticas por uma semana. Quem faz descobre o trabalho do outro — e o agradecimento depois fica bem mais sincero.', status: 'novas' },
  { id: 'id6-12', title: 'Rotina: Elogio da Manhã no Bilhete', category: 'Rápido', description: 'Contra a rotina no automático: deixe um bilhete de elogio específico onde a pessoa parceira vai ver ao acordar, três vezes nesta semana, sem repetir o elogio.', status: 'novas' },
  { id: 'id6-13', title: 'Rotina: Jantar Temático de Outro País', category: 'Criativo', description: 'Uma noite por mês, a rotina vira viagem sem sair de casa: escolham um país, cozinhem um prato típico simples e ponham música de lá pra tocar durante o jantar.', status: 'novas' },
  { id: 'id6-14', title: 'Chuva: Cinema de Cobertor e Pipoca', category: 'Clássico', description: 'Dia de chuva pede cobertor no sofá, pipoca feita em casa e aquele filme que vocês sempre adiam. Regra: quem dormir primeiro paga o café da manhã seguinte.', status: 'novas' },
  { id: 'id6-15', title: 'Chuva: Sopas e Conversa Longa', category: 'Acessível', description: 'Com chuva lá fora, façam uma sopa juntos, cada um cuidando de uma parte, e usem o tempo de cozinhar pra uma conversa longa sem tela por perto.', status: 'novas' },
  { id: 'id6-16', title: 'Chuva: Dançar na Sala com a Janela Aberta', category: 'Criativo', description: 'Chuva forte é trilha sonora pronta: abram a janela pra ouvir, ponham uma música lenta e dancem abraçados na sala até a chuva diminuir.', status: 'novas' },
  { id: 'id6-17', title: 'Distância: Mesmo Jantar, Duas Mesas', category: 'Criativo', description: 'À distância, combinem o mesmo cardápio simples, montem a mesa ao mesmo tempo e jantem por chamada de vídeo, como se estivessem frente a frente.', status: 'novas', formationTag: 'distancia' },
  { id: 'id6-18', title: 'Distância: Carta que Viaja pelo Correio', category: 'Clássico', description: 'Namorando à distância, troquem o imediatismo da mensagem por uma carta de verdade pelo correio, com foto impressa e um cheiro de perfume no papel.', status: 'novas', formationTag: 'distancia' },
  { id: 'id6-19', title: 'Distância: Contagem Regressiva Compartilhada', category: 'Rápido', description: 'À distância, criem uma contagem regressiva igual nos dois celulares pro próximo encontro e, a cada semana que passar, um manda um plano novo pro dia do reencontro.', status: 'novas', formationTag: 'distancia' },
  { id: 'id6-20', title: 'Solo: Noite de Spa Só Pra Você', category: 'Acessível', description: 'Uma noite solo de autocuidado completo: banho demorado, creme no corpo inteiro, roupa confortável e o filme que só você gosta, sem negociar com ninguém.', status: 'novas', formationTag: 'solo' },
  { id: 'id6-21', title: 'Solo: Carta Pra Você do Futuro', category: 'Criativo', description: 'Sozinho(a), escreva uma carta pra você daqui a um ano contando o que quer ter vivido. Guarde num envelope com data e abra só quando o prazo chegar.', status: 'novas', formationTag: 'solo' },
  { id: 'id6-22', title: 'Solo: Descoberta Sem Pressa', category: 'Escandalosos', description: 'Tempo solo pra se conhecer melhor: explore ritmos e toques novos com calma, sem meta e sem culpa, anotando depois o que você descobriu que gosta.', status: 'novas', formationTag: 'solo' },
  { id: 'id6-23', title: 'Formação: Noite de Jogos a Quatro', category: 'Criativo', description: 'Com outro casal de confiança, montem uma noite de jogos de tabuleiro e petiscos, com combinados claros antes: o que vale, o que não vale e a palavra pra parar qualquer brincadeira.', status: 'novas', formationTag: 'formacao' },
  { id: 'id6-24', title: 'Formação: Roda de Elogios Combinada', category: 'Escandalosos', description: 'Numa formação com pessoas de confiança, roda de elogios: cada pessoa recebe um elogio sincero de cada outra, com limites combinados antes e liberdade de só assistir.', status: 'novas', formationTag: 'formacao' },
];

// Faces novas pros dados: clima (leve/romântico), ousado (+18
// consensual, sem explícito gráfico) e grupo (pra roda).
// 12 faces novas por lista, sem repetir as faces atuais dos dados.
export const DADOS_FACES_EXTRA: {
  clima: { acoes: string[]; ritmos: string[]; locais: string[] };
  ousado: { acoes: string[]; ritmos: string[]; locais: string[] };
  grupo: { acoes: string[]; ritmos: string[]; locais: string[] };
} = {
  clima: {
    acoes: [
      'Acariciar o rosto com as costas da mão',
      'Beijar a palma da mão de quem recebe',
      'Abraçar por trás, sem pressa',
      'Fazer cafuné contando uma memória boa',
      'Encostar o nariz no pescoço e respirar junto',
      'Segurar as duas mãos e balançar devagar',
      'Beijar a testa com calma',
      'Desenhar letras nas costas até adivinhar',
      'Massagear as mãos dedo por dedo',
      'Dançar abraçado(a) sem sair do lugar',
      'Sussurrar um plano bom pro fim de semana',
      'Deitar a cabeça no ombro de quem recebe',
    ],
    ritmos: [
      'Como se o tempo tivesse parado',
      'Sussurrando cada palavra',
      'Com pausas pra olhar nos olhos',
      'No ritmo da respiração de quem recebe',
      'Bem devagar, quase parando',
      'Alternando toque e espera',
      'Com um sorriso entre cada gesto',
      'Durante uma música inteira',
      'Sem falar nada, só sentindo',
      'Repetindo o gesto três vezes',
      'Começando leve e aquecendo aos poucos',
      'Terminando com um abraço demorado',
    ],
    locais: [
      'Na rede ou no balanço, se tiver',
      'Sentados no chão, encostados no sofá',
      'Na beira da janela vendo a rua',
      'Na cozinha, enquanto algo esquenta',
      'No quintal ou na varanda à noite',
      'Deitados de lado, frente a frente',
      'No banco da praça ou do jardim',
      'Encostados na porta, sem entrar ainda',
      'Na mesa do café, mãos dadas',
      'No tapete, com almofadas em volta',
      'No carro parado, ouvindo música',
      'Na escada, um degrau acima do outro',
    ],
  },
  ousado: {
    acoes: [
      'Provocar sem deixar encostar de verdade',
      'Beijar descendo até onde quem recebe autorizar',
      'Comandar o ritmo por 2 minutos combinados',
      'Tirar uma peça de quem recebe, com o sim de quem recebe',
      'Massagear com óleo morno, sem pressa',
      'Vendar quem recebe e provocar só com o toque',
      'Sussurrar exatamente o que vai fazer em seguida',
      'Alternar gelo e palma morna na pele',
      'Beijar o corpo inteiro por cima da roupa',
      'Segurar os pulsos de quem recebe, se topar',
      'Provocar com a respiração, sem tocar',
      'Trocar de papel no meio da provocação',
    ],
    ritmos: [
      'Parando toda vez que quem recebe pedir mais',
      'Com a palavra de parar combinada antes',
      'Devagar até quem recebe implorar o contrário',
      'Intenso por 1 minuto, depois só carinho',
      'Com elogio quente entre cada toque',
      'Sem usar as mãos, só boca e respiração',
      'Sem desviar o olhar de quem recebe',
      'Acelerando só com o sim de quem recebe',
      'Em ondas: provoca, pausa, provoca mais',
      'Durante 3 minutos sem interrupção',
      'Quem recebe dita o ritmo com sinais',
      'Terminando quando quem recebe mandar',
    ],
    locais: [
      'Na cama, com a luz bem baixa',
      'Em frente ao espelho, vendo a reação',
      'No chuveiro morno, com cuidado',
      'Encostados na parede do quarto',
      'No sofá, com quem recebe no colo',
      'No tapete, sobre um cobertor macio',
      'Sentados na beira da cama, frente a frente',
      'Deitados de lado, corpos colados',
      'Na cadeira firme, quem recebe no colo',
      'Perto da janela fechada, meia-luz',
      'No chão do quarto, entre almofadas',
      'Em pé, abraçados, sem pressa de deitar',
    ],
  },
  grupo: {
    acoes: [
      'Elogiar quem está à sua direita',
      'Contar um mico em 20 segundos',
      'Imitar alguém da roda com carinho',
      'Fazer uma pergunta ousada pra roda',
      'Dançar 15 segundos no meio da roda',
      'Escolher quem recebe o próximo elogio',
      'Contar uma verdade que ninguém sabia',
      'Fazer mímica até a roda acertar',
      'Brindar com a bebida escolhida, com ou sem álcool',
      'Trocar de lugar com quem a roda indicar',
      'Cantar um trecho que a roda escolher',
      'Passar a vez com um elogio pra próxima pessoa',
    ],
    ritmos: [
      'Sem poder rir, a roda tentando fazer rir',
      'Em 30 segundos, cronometrado pela roda',
      'Falando como apresentador de TV',
      'Com a roda fazendo a trilha sonora',
      'Em câmera lenta exagerada',
      'Sussurrando pra roda inteira ouvir',
      'Repetindo até a roda aprovar',
      'Com palmas marcando o ritmo',
      'Improvisando sem pensar muito',
      'Olhando nos olhos de quem recebe',
      'Com direito a pedir ajuda a uma pessoa',
      'Terminando com reverência pra roda',
    ],
    locais: [
      'No centro da roda, de pé',
      'Sentado(a) no chão, no meio de todos',
      'Atrás do sofá, como palco',
      'Na porta, fazendo entrada triunfal',
      'Em volta da mesa, andando devagar',
      'Perto da janela, com luz de palco',
      'De costas pra roda, virando no final',
      'Sentado(a) na cadeira do "trono" da roda',
      'Na varanda, com a roda assistindo',
      'Ao lado de quem recebe a ação',
      'No canto da sala, como canto do castigo engraçado',
      'Andando em círculo enquanto cumpre',
    ],
  },
};

// Modelos pra pessoa criar a própria carta: preencher a lacuna ___.
export const CRIAR_TEMPLATES: {
  id: string;
  kind: 'verdade' | 'desafio' | 'eu_nunca' | 'garrafa' | 'mais_provavel' | 'prefere';
  label: string;
  template: string;
}[] = [
  { id: 'tpl-v-1', kind: 'verdade', label: 'Verdade: memória marcante', template: 'Qual foi a vez em que você ___ e nunca contou pra ninguém da roda?' },
  { id: 'tpl-v-2', kind: 'verdade', label: 'Verdade: desejo guardado', template: 'Se pudesse realizar um desejo hoje, sem julgamento, você ___?' },
  { id: 'tpl-v-3', kind: 'verdade', label: 'Verdade: opinião sincera', template: 'O que você realmente acha de ___ e nunca teve coragem de dizer em voz alta?' },
  { id: 'tpl-d-1', kind: 'desafio', label: 'Desafio: por 30 segundos', template: 'Por 30 segundos, você precisa ___ sem parar e sem rir.' },
  { id: 'tpl-d-2', kind: 'desafio', label: 'Desafio: com quem a roda escolher', template: 'Escolha uma pessoa da roda (com o sim dela) e faça ___ por 20 segundos.' },
  { id: 'tpl-d-3', kind: 'desafio', label: 'Desafio: imitação livre', template: 'Imite ___ do jeito mais exagerado que conseguir, até a roda adivinhar.' },
  { id: 'tpl-en-1', kind: 'eu_nunca', label: 'Eu nunca: situação clássica', template: 'Eu nunca ___ na frente de outras pessoas.' },
  { id: 'tpl-en-2', kind: 'eu_nunca', label: 'Eu nunca: confissão leve', template: 'Eu nunca fingi que ___ só pra não passar vergonha.' },
  { id: 'tpl-en-3', kind: 'eu_nunca', label: 'Eu nunca: ousadia', template: 'Eu nunca tive coragem de ___ mesmo morrendo de vontade.' },
  { id: 'tpl-g-1', kind: 'garrafa', label: 'Garrafa: quem a garrafa escolher', template: 'A garrafa escolhe: quem cair precisa ___ com a pessoa da frente, se os dois toparem.' },
  { id: 'tpl-g-2', kind: 'garrafa', label: 'Garrafa: elogio ou prenda', template: 'Quem a garrafa apontar faz um elogio sincero sobre ___ ou paga uma prenda leve.' },
  { id: 'tpl-g-3', kind: 'garrafa', label: 'Garrafa: dupla sorteada', template: 'As duas pontas da garrafa decidem juntas como cumprir: ___ em 1 minuto.' },
  { id: 'tpl-mp-1', kind: 'mais_provavel', label: 'Mais provável: da roda', template: 'Quem da roda é mais provável de ___ no meio da festa?' },
  { id: 'tpl-mp-2', kind: 'mais_provavel', label: 'Mais provável: segredo', template: 'Quem aqui é mais provável de ter ___ e nunca ter contado?' },
  { id: 'tpl-mp-3', kind: 'mais_provavel', label: 'Mais provável: futuro', template: 'Daqui a 10 anos, quem da roda é mais provável de estar ___?' },
  { id: 'tpl-p-1', kind: 'prefere', label: 'Prefere: duas opções', template: 'Você prefere ___ ou ___ pelo resto do ano?' },
  { id: 'tpl-p-2', kind: 'prefere', label: 'Prefere: com consequência', template: 'Prefere ___ na frente da roda ou ___ sozinho(a) depois da festa?' },
  { id: 'tpl-p-3', kind: 'prefere', label: 'Prefere: desejo', template: 'Numa noite perfeita, você prefere começar com ___ ou terminar com ___?' },
];

// Desafios curtos de missão, ligáveis ao lugar sorteado:
// a frase se completa com o lugar que sair no sorteio.
export const MISSAO_LUGAR_DESAFIOS: string[] = [
  'No lugar sorteado, faça um elogio sincero a quem estiver com você e fique 1 minuto só conversando, sem celular.',
  'Vá até o lugar sorteado e tire uma foto criativa de vocês dois (ou sua, se solo) pra guardar de lembrança.',
  'No lugar sorteado, dance abraçado(a) com quem estiver junto por 30 segundos, com ou sem música.',
  'Chegando ao lugar sorteado, conte uma memória boa que esse lugar ou um parecido te traz.',
  'No lugar sorteado, escolha um detalhe bonito e mostre pra pessoa parceira, explicando por que chamou sua atenção.',
  'Fique 2 minutos no lugar sorteado só observando e respirando junto, sem falar nada.',
  'No lugar sorteado, faça uma massagem rápida nos ombros de quem estiver com você, se a pessoa topar.',
  'No lugar sorteado, sussurre um plano bom pra vocês fazerem ainda esta semana.',
  'Vá ao lugar sorteado e deixe um bilhetinho escondido pra pessoa parceira encontrar depois.',
  'No lugar sorteado, brindem com a bebida que tiverem à mão — com ou sem álcool — a uma conquista recente de vocês.',
  'No lugar sorteado, cada um conta uma coisa que admira no outro, olhando nos olhos.',
  'Fique no lugar sorteado até terminar uma música inteira que vocês gostem, ouvindo juntos.',
  'No lugar sorteado, recrie uma pose de foto famosa ou de um momento de vocês e registre se toparem.',
  'No lugar sorteado, faça uma pergunta que você nunca fez pra pessoa parceira e ouça a resposta até o fim.',
  'Vá ao lugar sorteado e escolha um cantinho pra ser "o lugar de vocês" a partir de hoje.',
  'No lugar sorteado, troquem um abraço demorado de 20 segundos, sem pressa de soltar.',
  'No lugar sorteado, planejem juntos a próxima missão: quem escolhe o lugar da vez que vem?',
  'Chegando ao lugar sorteado, quem chegou primeiro recebe um elogio e quem chegou depois paga um cafuné de 30 segundos.',
];
