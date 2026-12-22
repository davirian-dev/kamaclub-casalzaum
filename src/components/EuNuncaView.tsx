import React, { useRef, useState } from 'react';
import { EmptyDeck } from './EmptyDeck';
import { Challenge, GameMode, Participant } from '../types';
import { RotateCcw, Beer, Check, Sparkles, EyeOff } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck } from '../utils/deck';
import { neutralGender } from '../utils/pronouns';
import { claimScored, hasScored } from '../utils/scoredOnce';

interface EuNuncaViewProps {
  challenges: Challenge[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
  formationPool?: 'solo' | 'distancia' | null;
  isVip?: boolean;
  participants?: Participant[];
}

// Confessa e Cumpre (21/12/2026): antes era confissão binária sem dono
// nem ação — ponto por declarar. Agora: alguém já fez → quem fez (nomes)
// → ação por papel; ponto só quando a ação acontece, 1x por carta.
type Phase = 'carta' | 'quem' | 'acao';

function hashOf(id: string): number {
  return id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
}

function actionText(opts: {
  level: number;
  context: 'amigos' | 'casal' | 'grupo' | 'solo' | 'distancia';
  fez: string;
  nunca: string;
  nobody: boolean;
  seed: number;
}): string {
  const { level, context, fez, nunca, nobody, seed } = opts;
  if (nobody) {
    const optsNobody =
      context === 'amigos'
        ? [
            `Ninguém fez — então a roda escolhe: ${nunca} conta o que quase aconteceu uma vez, em 30 segundos.`,
            `Ninguém fez. ${nunca} imita como seria a cena, sem exagerar, e a roda decide se convenceu.`,
          ]
        : context === 'solo'
          ? ['Ninguém fez — nem você. Escolha: guardar a ideia pra um dia ou fazer a versão leve agora, por 1 minuto.']
          : [
              `Ninguém fez. ${nunca} escolhe: guardar a ideia pra um dia ou estrear a versão leve agora, com ${fez} conduzindo e qualquer um podendo parar.`,
              `Ninguém fez. Quem nunca fez comanda a versão leve por 1 minuto — e pode parar quando quiser, sem explicar.`,
            ];
    return optsNobody[seed % optsNobody.length];
  }
  const table: Record<string, string[][]> = {
    amigos: [
      [
        `${fez} conta em 30 segundos como foi — sem nomes de quem não está na roda. ${nunca} só ouve, sem interromper.`,
        `${fez} imita a cena em 15 segundos. A roda vota: convenceu ou bebe?`,
      ],
      [
        `${fez} conta a versão completa, com o detalhe que sempre omite. ${nunca} faz uma pergunta, e só uma.`,
        `${fez} escolhe alguém da roda pra encenar junto a versão leve da história.`,
      ],
      [
        `${fez} conta sem pular a parte constrangedora. Se travar, bebe e a roda completa a história.`,
      ],
    ],
    casal: [
      [
        `${fez} conta em 30 segundos como foi. ${nunca} só ouve, sem interromper — depois pode perguntar uma coisa.`,
        `${fez} mostra a versão leve, por 1 minuto, e ${nunca} só recebe. Qualquer um pode parar.`,
      ],
      [
        `${fez} conduz a versão de hoje por 2 minutos; ${nunca} dita o ritmo com "mais", "menos" ou "para".`,
        `${fez} recria o clima da história com ${nunca} — luz baixa, sem pressa, e troca de papel se os dois quiserem.`,
      ],
      [
        `${fez} comanda a cena completa combinada antes, com palavra de segurança valendo o tempo todo. ${nunca} pode parar sem explicar.`,
      ],
    ],
    grupo: [
      [
        `${fez} conta em 30 segundos como foi. Quem nunca fez só ouve — uma pergunta no fim, e só uma.`,
        `${fez} encena a versão leve com quem topar da roda.`,
      ],
      [
        `${fez} conduz a versão de hoje com quem nunca fez e topar — limites ditos em voz alta antes.`,
      ],
      [
        `${fez} comanda a cena combinada com quem topar, palavra de segurança combinada antes e valendo pra todos.`,
      ],
    ],
    solo: [
      ['Você já fez: repita a versão leve agora, por 1 minuto, do seu jeito.'],
      ['Você já fez: faça a sua versão de hoje por 2 minutos, sem pressa.'],
      ['Você já fez: cena completa consigo, no seu ritmo, parando quando quiser.'],
    ],
    distancia: [
      [
        `${fez} manda um áudio de 30 segundos contando como foi. ${nunca} só ouve e responde com uma pergunta.`,
        `${fez} descreve por mensagem, em detalhes, como seria repetir hoje com ${nunca}.`,
      ],
      [
        `${fez} conduz por chamada de voz por 2 minutos; ${nunca} dita o ritmo e pode parar quando quiser.`,
      ],
      [
        `${fez} comanda a cena por chamada, limites combinados antes e palavra de segurança valendo dos dois lados.`,
      ],
    ],
  };
  const rows = table[context] || table.casal;
  const row = rows[Math.min(level, rows.length) - 1] || rows[0];
  return row[seed % row.length];
}

export const EuNuncaView: React.FC<EuNuncaViewProps> = ({
  challenges,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onAdvanceRound,
  formationPool = null,
  isVip = false,
  participants = [],
}) => {
  const levelCap = gameMode === 'amigos' || !isVip ? 2 : 3;
  const rawList = challenges.filter(
    (c) =>
      (formationPool
        ? c.formationTag === formationPool
        : c.mode === gameMode && c.formationTag !== 'solo' && c.formationTag !== 'distancia') &&
      c.type === 'eu_nunca' &&
      c.level <= levelCap &&
      !(hideLgbt && c.isLiberalOrLgbt)
  );
  const lockRef = useRef(0);
  const lock = () => {
    const now = Date.now();
    if (now - lockRef.current < 800) return false;
    lockRef.current = now;
    return true;
  };
  const deck = useShuffleDeck(`eununca-${formationPool ?? gameMode}-${hideLgbt ? 'trad' : 'livre'}`, rawList, {
    order: (c) => c.level,
  });
  const currentItem = deck.total === 0 ? undefined : deck.current || rawList[0];

  const [phase, setPhase] = useState<Phase>('carta');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [nobody, setNobody] = useState(false);

  const context: 'amigos' | 'casal' | 'grupo' | 'solo' | 'distancia' =
    formationPool === 'solo'
      ? 'solo'
      : formationPool === 'distancia'
        ? 'distancia'
        : gameMode === 'amigos'
          ? 'amigos'
          : participants.length > 2
            ? 'grupo'
            : 'casal';

  const nextCard = () => {
    setPhase('carta');
    setSelected(new Set());
    setNobody(false);
    deck.next();
  };

  const handleReset = () => {
    audioPlayer.playClick();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ['#E9C987', '#F3D9A0'] });
    setPhase('carta');
    setSelected(new Set());
    setNobody(false);
    deck.reset();
  };

  const someoneDid = () => {
    if (!lock()) return;
    audioPlayer.playClick();
    setNobody(false);
    // Solo/distância e sem nomes cadastrados: direto pra ação.
    if (formationPool === 'solo' || participants.length === 0) setPhase('acao');
    else setPhase('quem');
  };

  const nobodyDid = () => {
    if (!lock()) return;
    audioPlayer.playClick();
    setNobody(true);
    setSelected(new Set());
    setPhase('acao');
  };

  const toggleWho = (id: string) => {
    audioPlayer.playClick();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const finishAction = (done: boolean) => {
    if (!lock()) return;
    if (done && currentItem) {
      audioPlayer.playSuccessChime();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
      // Ponto só na ação feita, 1x por carta (replay não farma coringa).
      if (claimScored(`eununca:${currentItem.id}`)) onAddScore(currentItem.points || 20);
      onAdvanceRound?.();
    } else {
      audioPlayer.playClick();
    }
    nextCard();
  };

  const fezNames = participants.filter((p) => selected.has(p.id)).map((p) => p.name);
  const nuncaNames = participants.filter((p) => !selected.has(p.id)).map((p) => p.name);
  const fezLabel =
    formationPool === 'solo'
      ? 'Você'
      : fezNames.length > 0
        ? fezNames.join(' e ')
        : 'Quem já fez';
  const nuncaLabel =
    formationPool === 'solo'
      ? 'você'
      : nuncaNames.length > 0
        ? nuncaNames.join(' e ')
        : 'quem nunca fez';
  const alreadyScored = currentItem ? hasScored(`eununca:${currentItem.id}`) : false;

  if (deck.total === 0 || !currentItem) return <EmptyDeck />;
  return (
    <div className="space-y-4">
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel">
        <div className="flex items-center gap-1.5">
          <span className="text-[#F3D9A0] font-bold whitespace-nowrap">EU NUNCA • {gameMode.toUpperCase()}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2.5 py-1 rounded-full border border-[#E9C987]/20 whitespace-nowrap shrink-0">
            {deck.cycleNotice ? 'zerou e reembaralhou! ' : ''}
            {deck.total > 0 ? `${deck.remaining} de ${deck.total} no baralho` : '0 / 0'}
          </span>
        </div>
      </div>
      <ComoJogarBox
        id="eu-nunca"
        title="Eu Nunca — Confessa e Cumpre"
        steps={[
          'Leiam a frase em voz alta.',
          'Alguém já fez? Marquem quem foi — quem fez ganha uma ação pra cumprir na hora.',
          'Ninguém fez? A carta vira estreia leve ou história do quase. Ponto só quando a ação acontece.',
        ]}
      />
      <div className="card-pergaminho p-5 border-2 border-[#E9C987]/60 text-center relative overflow-hidden shadow-xl">
        <div className="inline-flex items-center gap-1 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow mb-2">
          <Sparkles className="w-3 h-3 text-yellow-300" /> Confessa e Cumpre
        </div>
        <div className="w-16 h-16 mx-auto my-3 rounded-full border border-[#E9C987]/80 bg-gradient-to-br from-[#B2334D] via-[#6D1629] to-[#3A0C18] flex items-center justify-center shadow-[0_16px_34px_-12px_rgba(109,22,41,0.75)]">
          <EyeOff className="w-8 h-8 text-[#F3D9A0]" aria-hidden="true" />
        </div>
        <div className="min-h-[90px] flex items-center justify-center px-2 my-2">
          <p className="font-serif text-lg sm:text-xl text-[#38101C] leading-relaxed font-bold italic">
            "{neutralGender(currentItem?.text || 'Eu nunca joguei Kama & Desafios.')}"
          </p>
        </div>

        {phase === 'carta' && (
          <>
            <div className="bg-[#FBF4E4] border border-[#E9C987]/30 rounded-xl p-2.5 my-3 text-xs text-[#6D3542]">
              <span className="font-cinzel font-bold text-[#6D1629] block text-[10px] uppercase mb-0.5">Se alguém já fez:</span>
              <span className="font-medium">
                {currentItem?.refusalOption || 'Quem já fez cumpre a ação da carta — ou bebe 1 gole.'}
              </span>
            </div>
            <div className="space-y-2 mt-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={someoneDid}
                  className="min-h-[48px] py-3 px-2 bg-gradient-to-r from-[#C99B4E] via-[#E9C987] to-[#F3D9A0] text-black font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-1.5 border border-yellow-200"
                >
                  <Beer className="w-4 h-4 text-black" /> ALGUÉM JÁ FEZ
                </button>
                <button
                  onClick={nobodyDid}
                  className="min-h-[48px] py-3 px-2 bg-[#38101C] hover:bg-[#45111B] text-[#FDF1EC] font-cinzel font-bold text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5 border border-[#E9C987]/40"
                >
                  <Check className="w-4 h-4 text-emerald-400" /> NINGUÉM FEZ
                </button>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => { if (lock()) { audioPlayer.playClick(); nextCard(); } }}
                  className="flex-1 min-h-[44px] py-2 bg-[#FAF4E6] hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-xl text-xs font-cinzel font-bold text-[#6D3542] transition"
                >
                  Pular sem responder
                </button>
                <button
                  onClick={() => { if (lock()) { audioPlayer.playClick(); setPhase('carta'); deck.banCurrent(); } }}
                  className="min-h-[44px] px-3 py-2 bg-[#FAF4E6] hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-xl text-xs font-cinzel font-bold text-[#6D3542] transition"
                  title="Tirar esta frase do baralho (não volta mais)"
                >
                  Não curtimos
                </button>
                <button
                  onClick={handleReset}
                  className="min-h-[44px] px-4 py-2 bg-[#FAF4E6] hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-xl text-xs font-cinzel font-bold text-[#6D1629] transition flex items-center justify-center gap-1"
                  title="Reiniciar Eu Nunca"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
                </button>
              </div>
            </div>
          </>
        )}

        {phase === 'quem' && (
          <div className="space-y-3 mt-2">
            <p className="text-xs font-cinzel font-bold text-[#6D1629]">QUEM JÁ FEZ? TOQUE NOS NOMES</p>
            <div className="flex flex-wrap justify-center gap-2">
              {participants.map((p) => (
                <button
                  key={p.id}
                  onClick={() => toggleWho(p.id)}
                  aria-pressed={selected.has(p.id)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-xl font-cinzel font-bold text-xs border transition active:scale-95 ${
                    selected.has(p.id)
                      ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987]'
                      : 'bg-[#FFFAF0] text-[#38101C] border-[#E9C987]/60'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPhase('carta')}
                className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#6D1629]/30 text-[#4A1220] text-xs font-bold"
              >
                Voltar
              </button>
              <button
                disabled={selected.size === 0}
                onClick={() => { audioPlayer.playClick(); setPhase('acao'); }}
                className="flex-1 min-h-[48px] py-2.5 rounded-xl bg-[#6D1629] hover:bg-[#9C2740] disabled:opacity-40 text-[#F3D9A0] text-xs font-cinzel font-bold shadow transition"
              >
                Continuar pra ação
              </button>
            </div>
          </div>
        )}

        {phase === 'acao' && currentItem && (
          <div className="space-y-3 mt-2">
            <div className="bg-[#FBF4E4] border-2 border-[#E9C987]/60 rounded-xl p-3.5 text-left">
              <span className="font-cinzel font-bold text-[#6D1629] block text-[10px] uppercase mb-1">
                {nobody ? 'Estreia ou quase:' : 'Ação de quem já fez:'}
              </span>
              <p className="text-sm text-[#38101C] font-serif leading-relaxed">
                {actionText({
                  level: currentItem.level,
                  context,
                  fez: fezLabel,
                  nunca: nuncaLabel,
                  nobody,
                  seed: hashOf(currentItem.id),
                })}
              </p>
              <p className="text-[11px] text-[#6D3542] mt-2">
                Consentimento sempre: qualquer um pode parar ou trocar por beber/passar, sem precisar explicar.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => finishAction(true)}
                className="min-h-[48px] py-3 px-2 bg-gradient-to-r from-[#C99B4E] via-[#E9C987] to-[#F3D9A0] text-black font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition border border-yellow-200"
              >
                FEITO {alreadyScored ? '(já pontuou)' : `(+${currentItem.points || 20})`}
              </button>
              <button
                onClick={() => finishAction(false)}
                className="min-h-[48px] py-3 px-2 bg-[#38101C] hover:bg-[#45111B] text-[#FDF1EC] font-cinzel font-bold text-xs rounded-xl shadow transition active:scale-95 border border-[#E9C987]/40"
              >
                BEBER / PASSAR (0)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
