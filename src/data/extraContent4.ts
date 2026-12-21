import { Challenge, GameMode, IdeaCard, MostLikelyCard, PrefereCard } from '../types';

// Etapa solo + distância + pools finos (19/12/2026).
// Solo e casal à distância ganham formação própria e pool escrito pra
// eles (texto, áudio, chamada; consentimento e privacidade de imagem
// sempre). Mais Provável e Prefere específicos por formação eram 3/4 em
// 104/105 — aqui entram 16 de cada, originais e sem estereótipo.

type C = [string, Challenge['type'], GameMode, 1 | 2 | 3, string, number, number?];
const mk = (tag: Challenge['formationTag']) => ([id, type, mode, level, text, points, timeSeconds]: C): Challenge => ({
  id, type, mode, level, text, points, timeSeconds,
  formationTag: tag,
  isLiberalOrLgbt: tag === 'formacao',
  refusalOption: type === 'eu_nunca' ? 'Quem já fez, bebe 1 gole!' : 'Pular sem punição ou pagar prenda leve',
});
const solo = mk('solo');
const dist = mk('distancia');

export const EXTRA4_SOLO: Challenge[] = [
  solo(['solo-v-1', 'verdade', 'esquenta', 1, 'Só pra você: o que no seu corpo você mais gosta hoje, sem comparar com ninguém?', 30]),
  solo(['solo-v-2', 'verdade', 'esquenta', 2, 'Qual fantasia você nunca contou pra ninguém — e o que nela te atrai?', 40]),
  solo(['solo-v-3', 'verdade', 'kama', 2, 'Quando você está só, o que mais te ajuda a entrar no clima: música, banho, roupa, imaginação?', 45]),
  solo(['solo-v-4', 'verdade', 'esquenta', 1, 'Qual elogio você gostaria de se fazer mais vezes, em voz alta, sem vergonha?', 30]),
  solo(['solo-v-5', 'verdade', 'kama', 3, 'O que você descobriu sobre o seu prazer que mudou o jeito de você se relacionar?', 60]),
  solo(['solo-v-6', 'verdade', 'esquenta', 2, 'Se hoje fosse uma noite só sua, do seu jeito, como essa noite seria do começo ao fim?', 40]),
  solo(['solo-d-1', 'desafio', 'esquenta', 1, 'Arrume-se só pra você: roupa que te faz bem, perfume, espelho. Fique 1 minuto se olhando com carinho.', 35, 60]),
  solo(['solo-d-2', 'desafio', 'esquenta', 2, 'Banho demorado sem celular: água morna, música baixa e atenção total nas sensações do corpo.', 45]),
  solo(['solo-d-3', 'desafio', 'kama', 2, 'Explore-se devagar por 2 minutos, sem meta nenhuma: só descobrir onde o toque é melhor hoje.', 55, 120]),
  solo(['solo-d-4', 'desafio', 'esquenta', 1, 'Escreva (no papel ou no bloco de notas) três coisas que você quer viver na sua vida íntima este ano.', 35]),
  solo(['solo-d-5', 'desafio', 'kama', 3, 'Noite solo completa: luz baixa, porta trancada, seu ritmo, sem pressa e sem culpa. Você merece.', 65]),
  solo(['solo-d-6', 'desafio', 'esquenta', 2, 'Dance sozinho(a) a sua música favorita inteira, como se ninguém fosse ver — porque ninguém vai.', 40]),
  solo(['solo-en-1', 'eu_nunca', 'esquenta', 1, 'Eu nunca me arrumei só pra mim e me achei gostoso(a) no espelho.', 25]),
  solo(['solo-en-2', 'eu_nunca', 'esquenta', 2, 'Eu nunca tive uma noite só minha, planejada do meu jeito, sem culpa nenhuma.', 35]),
  solo(['solo-en-3', 'eu_nunca', 'kama', 2, 'Eu nunca descobri um ponto do meu corpo que eu nem sabia que era tão sensível.', 45]),
  solo(['solo-en-4', 'eu_nunca', 'esquenta', 2, 'Eu nunca li ou ouvi algo picante sozinho(a) só pelo prazer da imaginação.', 35]),
  solo(['solo-en-5', 'eu_nunca', 'kama', 3, 'Eu nunca me permiti um momento solo sem pressa, sem esconder de mim mesmo(a).', 55]),
  solo(['solo-en-6', 'eu_nunca', 'esquenta', 1, 'Eu nunca dancei sozinho(a) em casa como se fosse a melhor festa do ano.', 25]),
];

export const EXTRA4_DISTANCIA: Challenge[] = [
  dist(['dist-v-1', 'verdade', 'esquenta', 1, 'Pessoa B: do que você mais sente falta quando estamos longe — cheiro, toque, voz, presença?', 30]),
  dist(['dist-v-2', 'verdade', 'esquenta', 2, 'Qual mensagem minha você já releu mais de uma vez guardada no celular?', 40]),
  dist(['dist-v-3', 'verdade', 'kama', 2, 'Se eu estivesse aí agora, qual seria a primeira coisa que você faria comigo?', 50]),
  dist(['dist-v-4', 'verdade', 'esquenta', 2, 'O que te deixa mais seguro(a) na nossa relação à distância — e o que ainda te insegura?', 40]),
  dist(['dist-v-5', 'verdade', 'kama', 3, 'Descreva em detalhes a noite que você quer viver comigo quando a gente se encontrar.', 60]),
  dist(['dist-v-6', 'verdade', 'esquenta', 1, 'Qual é o nosso ritual à distância que você mais ama e não quer perder nunca?', 30]),
  dist(['dist-d-1', 'desafio', 'esquenta', 1, 'Mande um áudio de 20 segundos pra Pessoa B descrevendo o que você faria se ela estivesse aí agora.', 35]),
  dist(['dist-d-2', 'desafio', 'esquenta', 2, 'Chamada de vídeo de 2 minutos só de olhar e elogio: sem pressa, sem roupa de festa, só vocês.', 45, 120]),
  dist(['dist-d-3', 'desafio', 'kama', 2, 'Combinem uma hora hoje pra estarem os dois no clima ao mesmo tempo, cada um no seu lugar, trocando mensagens.', 55]),
  dist(['dist-d-4', 'desafio', 'esquenta', 2, 'Escreva uma carta (ou mensagem longa) pra Pessoa B contando o que você sente e o que deseja, sem apagar nada.', 45]),
  dist(['dist-d-5', 'desafio', 'kama', 3, 'Áudio sussurrado de 30 segundos pra Pessoa B com a sua fantasia favorita com ela — só se os dois toparem antes.', 65]),
  dist(['dist-d-6', 'desafio', 'esquenta', 1, 'Foto do seu sorriso agora pra Pessoa B (só do rosto, sem pressão) com uma legenda que só vocês entendem.', 30]),
  dist(['dist-en-1', 'eu_nunca', 'esquenta', 2, 'Eu nunca dormi abraçado(a) com uma roupa ou travesseiro pensando em alguém longe.', 35]),
  dist(['dist-en-2', 'eu_nunca', 'esquenta', 2, 'Eu nunca fiquei acordado(a) até tarde só pra conversar com alguém de outra cidade.', 35]),
  dist(['dist-en-3', 'eu_nunca', 'kama', 2, 'Eu nunca fiz chamada de vídeo picante com alguém que estava longe.', 45]),
  dist(['dist-en-4', 'eu_nunca', 'esquenta', 1, 'Eu nunca contei os dias no calendário pra ver alguém de novo.', 25]),
  dist(['dist-en-5', 'eu_nunca', 'kama', 3, 'Eu nunca combinei com o par um momento íntimo à distância, na mesma hora, cada um no seu lugar.', 55]),
  dist(['dist-en-6', 'eu_nunca', 'esquenta', 2, 'Eu nunca guardei um áudio de alguém só pra ouvir a voz quando bate a saudade.', 35]),
];

export const EXTRA4_IDEIAS: IdeaCard[] = [
  { id: 'ideia-solo-1', title: 'Noite só sua', category: 'Clássico', description: 'Banho demorado, luz baixa, música e o seu ritmo, sem culpa e sem pressa. Autocuidado também é intimidade.', status: 'todas' },
  { id: 'ideia-solo-2', title: 'Espelho sem julgamento', category: 'Acessível', description: 'Um minuto se olhando e nomeando o que você gosta no seu corpo hoje. Repita até acreditar.', status: 'todas' },
  { id: 'ideia-solo-3', title: 'Lista de desejos', category: 'Criativo', description: 'Escreva o que você quer viver na sua vida íntima. Lista escrita vira conversa — e conversa vira noite boa.', status: 'todas' },
  { id: 'ideia-solo-4', title: 'Descoberta lenta', category: 'Rápido', description: 'Dois minutos de toque sem meta, só mapeando onde o corpo responde melhor hoje.', status: 'todas' },
  { id: 'ideia-dist-1', title: 'Áudio da saudade', category: 'Rápido', description: 'Vinte segundos de voz sussurrada valem mais que cem mensagens. Combinem antes e mandem sem vergonha.', status: 'todas' },
  { id: 'ideia-dist-2', title: 'Mesma hora, dois lugares', category: 'Criativo', description: 'Marquem um horário pra estarem no clima ao mesmo tempo, trocando mensagens. Distância vira jogo.', status: 'todas' },
  { id: 'ideia-dist-3', title: 'Carta sem apagar', category: 'Clássico', description: 'Escreva o que sente e o que deseja, sem editar. Envie. Vulnerabilidade à distância aproxima mais que foto.', status: 'todas' },
  { id: 'ideia-dist-4', title: 'Privacidade combinada', category: 'Acessível', description: 'Antes de qualquer foto ou vídeo: combinem o que pode, onde fica guardado e que ninguém compartilha. Confiança é o tesão maior.', status: 'todas' },
];

type MP = [string, GameMode, string, string, number];
export const EXTRA4_MAIS_PROVAVEL: MostLikelyCard[] = ([
  ['mp4-1', 'esquenta', 'Quem é mais provável de propor uma noite a três um dia, com tudo combinado antes?', 'Contar qual seria sua condição inegociável', 40],
  ['mp4-2', 'esquenta', 'Quem tem mais chance de se apaixonar por alguém do mesmo gênero e admitir primeiro?', 'Contar como foi (ou seria) essa descoberta', 40],
  ['mp4-3', 'kama', 'Quem é mais provável de topar troca de casais numa festa liberal, só olhando primeiro?', 'Dizer o que te atrairia e o que te travaria', 55],
  ['mp4-4', 'esquenta', 'Quem é mais provável de mandar o primeiro áudio picante quando estiver longe do par?', 'Imitar a voz do áudio (sem mandar de verdade)', 40],
  ['mp4-5', 'esquenta', 'Quem tem mais chance de defender a palavra de segurança no meio da brincadeira, sem vergonha?', 'Escolher a palavra de segurança da roda', 35],
  ['mp4-6', 'kama', 'Quem é mais provável de virar o centro das atenções numa noite de grupo?', 'Fazer seu melhor olhar de centro das atenções', 55],
  ['mp4-7', 'esquenta', 'Quem é mais provável de perguntar o pronome certo de alguém antes de qualquer cantada?', 'Elogiar alguém da roda do jeito que ela gosta de ser chamada', 35],
  ['mp4-8', 'esquenta', 'Quem tem mais chance de planejar a noite solo perfeita, com banho, música e zero culpa?', 'Descrever sua noite solo ideal em 20 segundos', 35],
  ['mp4-9', 'kama', 'Quem é mais provável de trocar de papel a noite inteira, do começo ao fim?', 'Dizer o que você mais curte no papel oposto', 50],
  ['mp4-10', 'esquenta', 'Quem é mais provável de guardar um áudio do par só pra ouvir a voz na saudade?', 'Contar qual áudio você guardaria', 35],
  ['mp4-11', 'kama', 'Quem tem mais chance de propor testar uma posição do filtro de ménage do guia?', 'Escolher uma posição do guia e mostrar pra roda', 55],
  ['mp4-12', 'esquenta', 'Quem é mais provável de dizer "hoje eu só quero olhar" e curtir mesmo assim?', 'Contar o que você curte só observando', 40],
  ['mp4-13', 'esquenta', 'Quem é mais provável de combinar limites por escrito antes de uma noite diferente?', 'Ditar três combinados que você faria questão', 35],
  ['mp4-14', 'kama', 'Quem tem mais chance de se descobrir bi/pan depois dos 25 e viver isso sem drama?', 'Contar o que mudou (ou mudaria) pra você', 50],
  ['mp4-15', 'esquenta', 'Quem é mais provável de fazer chamada de vídeo só pra matar a saudade do rosto do par?', 'Fazer sua cara de saudade pra roda', 35],
  ['mp4-16', 'kama', 'Quem é mais provável de conduzir a roda inteira numa noite de grupo, cuidando de todo mundo?', 'Dar o primeiro combinado da noite em voz alta', 55],
] as MP[]).map(([id, mode, text, penalty, points]) => ({
  id, mode, text, penalty, points, isLiberalOrLgbt: true, formationTag: 'formacao' as const,
}));

type PF = [string, GameMode, string, string, string, number];
export const EXTRA4_PREFERE: PrefereCard[] = ([
  ['pf4-1', 'esquenta', 'Noite a três combinada com calma', 'Noite a dois intensa e sem interrupção', 'Defender sua escolha em 15 segundos', 40],
  ['pf4-2', 'esquenta', 'Receber um áudio sussurrado do par longe', 'Receber uma carta escrita à mão', 'Imitar como você reagiria', 35],
  ['pf4-3', 'kama', 'Troca de casais com outro casal conhecido', 'Festa liberal só pra olhar e sentir o clima', 'Dizer sua condição pra topar', 55],
  ['pf4-4', 'esquenta', 'Conduzir a noite inteira', 'Ser conduzido(a) a noite inteira', 'Mostrar seu melhor olhar de quem manda (ou obedece)', 40],
  ['pf4-5', 'esquenta', 'Noite solo planejada, só sua', 'Noite improvisada com o par', 'Descrever a noite escolhida', 35],
  ['pf4-6', 'kama', 'Ménage com duas mulheres', 'Ménage com dois homens', 'Contar o que te atrai na escolha (sem estereótipo)', 55],
  ['pf4-7', 'esquenta', 'Chamada de vídeo longa de saudade', 'Troca de mensagens picantes o dia todo', 'Mandar a primeira mensagem (de mentirinha) pra roda', 40],
  ['pf4-8', 'esquenta', 'Ser chamado(a) pelo nome na hora H', 'Ser chamado(a) por um apelido só de vocês', 'Dizer o apelido ou inventar um agora', 35],
  ['pf4-9', 'kama', 'Grupo pequeno e conhecido', 'Clube liberal cheio de desconhecidos', 'Dizer seu limite inegociável', 55],
  ['pf4-10', 'esquenta', 'Descobrir um desejo novo sozinho(a)', 'Descobrir um desejo novo com o par', 'Contar a última descoberta sua', 40],
  ['pf4-11', 'kama', 'Trisal fixo, com vínculo', 'Ménage ocasional, sem compromisso', 'Explicar o que pesou na escolha', 50],
  ['pf4-12', 'esquenta', 'Elogio em voz alta na frente da roda', 'Elogio sussurrado só no seu ouvido', 'Fazer o elogio em alguém da roda', 35],
  ['pf4-13', 'kama', 'Olhar o par com outra pessoa, combinado', 'Ser olhado(a) com outra pessoa, combinado', 'Dizer o que te excita em olhar ou ser olhado(a)', 60],
  ['pf4-14', 'esquenta', 'Combinar tudo antes, por escrito', 'Deixar fluir com palavra de segurança', 'Ditar seu primeiro combinado', 35],
  ['pf4-15', 'esquenta', 'Distância com rituais diários', 'Encontros raros e intensos', 'Contar seu ritual favorito', 40],
  ['pf4-16', 'kama', 'Posição nova do guia toda semana', 'A posição favorita repetida até virar assinatura', 'Escolher uma posição do guia pra mostrar', 50],
] as PF[]).map(([id, mode, optionA, optionB, penalty, points]) => ({
  id, mode, optionA, optionB, penalty, points, isLiberalOrLgbt: true, formationTag: 'formacao' as const,
}));
