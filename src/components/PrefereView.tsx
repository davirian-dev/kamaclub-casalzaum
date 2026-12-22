import React, { useState, useMemo, useRef } from 'react';
import { EmptyDeck } from './EmptyDeck';
import { GameMode, Participant, PrefereCard } from '../types';
import { RotateCcw, ChevronRight, Scale, Smartphone } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck } from '../utils/deck';
import { neutralGender } from '../utils/pronouns';
import { claimScored, hasScored } from '../utils/scoredOnce';

interface PrefereViewProps {
  cards: PrefereCard[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
  participants?: Participant[];
  isVip?: boolean;
}

// Aposta a dois + voto com dono (21/12/2026). Antes: tocar somava voto
// sem dono (uma pessoa votava pela roda), a dois era sempre empate e a
// prenda era decorativa. Agora a dois o jogo é ler o outro; no grupo
// cada um vota 1x em segredo e a minoria cumpre. Ponto só na ação, 1x.
type Side = 'A' | 'B';
type Phase = 'escolha1' | 'passa' | 'escolha2' | 'revela' | 'fila' | 'acao';

export const PrefereView: React.FC<PrefereViewProps> = ({
  cards,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onAdvanceRound,
  participants = [],
  isVip = false,
}) => {
  // Filtro sem vazamento: modo exato, sem solo/distância na roda
  // presencial, kama só com VIP. Pool vazio = vazio honesto, nunca
  // carta de outro modo (antes o fallback vazava kama pro grátis).
  const pool = useMemo(
    () =>
      cards.filter(
        (c) =>
          c.mode === gameMode &&
          c.formationTag !== 'solo' &&
          c.formationTag !== 'distancia' && !['casal','menage','troca','grupo'].includes(c.formationTag ?? '') &&
          (gameMode !== 'kama' || isVip) &&
          !(hideLgbt && c.isLiberalOrLgbt)
      ),
    [cards, gameMode, hideLgbt, isVip]
  );
  const deck = useShuffleDeck(`prefere-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, pool);
  const currentItem = deck.total === 0 ? undefined : deck.current || pool[0];

  const aDois = participants.length === 2;
  const grupo = participants.length >= 3;
  const [phase, setPhase] = useState<Phase>('escolha1');
  const [choice1, setChoice1] = useState<Side | null>(null);
  const [bet, setBet] = useState<Side | null>(null);
  const [choice2, setChoice2] = useState<Side | null>(null);
  const [votes, setVotes] = useState<Record<string, Side>>({});
  const [voterIdx, setVoterIdx] = useState(0);

  const lockRef = useRef(0);
  const lock = () => {
    const now = Date.now();
    if (now - lockRef.current < 800) return false;
    lockRef.current = now;
    return true;
  };

  const resetCard = () => {
    setPhase('escolha1');
    setChoice1(null);
    setBet(null);
    setChoice2(null);
    setVotes({});
    setVoterIdx(0);
  };

  const handleReset = () => {
    audioPlayer.playClick();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ['#E9C987', '#F3D9A0'] });
    resetCard();
    deck.reset();
  };

  const finishAction = (done: boolean) => {
    if (!lock()) return;
    if (done && currentItem) {
      audioPlayer.playSuccessChime();
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
      if (claimScored(`prefere:${currentItem.id}`)) onAddScore(currentItem.points || 20);
      onAdvanceRound?.();
    } else {
      audioPlayer.playClick();
    }
    resetCard();
    deck.next();
  };

  const skip = () => {
    if (!lock()) return;
    audioPlayer.playClick();
    resetCard();
    deck.next();
  };

  const ban = () => {
    audioPlayer.playClick();
    resetCard();
    deck.banCurrent();
  };

  // Grupo: contagem e minoria com nomes.
  const votesA = Object.values(votes).filter((v) => v === 'A').length;
  const votesB = Object.values(votes).filter((v) => v === 'B').length;
  const minority: Side | null =
    grupo && phase === 'acao' && votesA !== votesB ? (votesA < votesB ? 'A' : 'B') : null;
  const minorityNames = minority
    ? participants.filter((p) => votes[p.id] === minority).map((p) => p.name)
    : [];

  const optionButton = (side: Side, text: string, onPick: () => void, extra?: string) => (
    <button
      onClick={() => { audioPlayer.playClick(); onPick(); }}
      className="w-full min-h-[56px] text-left p-4 rounded-xl border-2 transition space-y-1.5 bg-[#FFF9ED] border-[#E9C987]/60 hover:border-[#6D1629] active:scale-[0.99]"
    >
      <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-[#6D1629]">
        <span>OPÇÃO {side}</span>
        {extra && <span>{extra}</span>}
      </div>
      <p className="font-serif text-base font-bold text-[#38101C] leading-snug">{neutralGender(text)}</p>
    </button>
  );

  const alreadyScored = currentItem ? hasScored(`prefere:${currentItem.id}`) : false;
  const [p1, p2] = participants;

  if (deck.total === 0 || !currentItem) return <EmptyDeck />;
  return (
    <div className="space-y-4">
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel">
        <span className="text-[#F3D9A0] font-bold">VOCÊ PREFERE • {gameMode.toUpperCase()}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 border-[#E9C987]/20">
            {deck.cycleNotice ? 'zerou e reembaralhou! ' : ''}
            {deck.total > 0 ? `${deck.remaining} de ${deck.total} no baralho` : '0 / 0'}
          </span>
          <button
            onClick={handleReset}
            className="flex items-center gap-1 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] px-2.5 py-1 rounded-lg text-[10px] font-bold transition shadow"
            title="Reiniciar baralho"
          >
            <RotateCcw className="w-3 h-3" /> Reiniciar
          </button>
        </div>
      </div>
      <ComoJogarBox
        id="prefere"
        title="O Que Você Prefere?"
        steps={
          aDois
            ? [
                `${p1.name} escolhe a sua opção e aposta no que ${p2.name} vai escolher.`,
                'Passa o celular: a outra pessoa escolhe sem ver a aposta.',
                'Acertou a aposta, comanda a ação. Errou, cumpre a prenda da carta.',
              ]
            : grupo
              ? [
                  'Cada um vota em segredo, um por vez — 1 voto por pessoa.',
                  'Revela a contagem: quem ficou na minoria cumpre a prenda da carta.',
                ]
              : ['Escolha A ou B e cumpram a ação da opção escolhida.']
        }
      />

      {!currentItem && (
        <div className="card-pergaminho p-5 border-gold-ornament text-center text-sm text-[#6D3542] font-serif">
          Nenhum dilema neste modo agora. Troque o clima ou reinicie o baralho.
        </div>
      )}

      {currentItem && (
        <div className="card-pergaminho p-5 border-gold-ornament shadow-2xl space-y-4">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#6D1629] font-bold">
            <span className="flex items-center gap-1">
              <Scale className="w-3.5 h-3.5" />
              {aDois && phase === 'escolha1' && `VEZ DE ${p1.name.toUpperCase()}`}
              {aDois && phase === 'passa' && 'PASSA O CELULAR'}
              {aDois && phase === 'escolha2' && `VEZ DE ${p2.name.toUpperCase()}`}
              {aDois && phase === 'revela' && 'REVELAÇÃO DA APOSTA'}
              {grupo && phase !== 'acao' && `VOTO DE ${participants[voterIdx]?.name.toUpperCase() ?? ''} (${voterIdx + 1}/${participants.length})`}
              {grupo && phase === 'acao' && 'MINORIA CUMPRE'}
              {!aDois && !grupo && 'ESCOLHA UMA OPÇÃO'}
            </span>
            <span>+{currentItem.points} PTS</span>
          </div>

          {/* A DOIS: escolha + aposta da pessoa 1 */}
          {aDois && phase === 'escolha1' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6D3542] font-serif">
                {p1.name}, primeiro a <strong>sua</strong> escolha:
              </p>
              {optionButton('A', currentItem.optionA, () => setChoice1('A'), choice1 === 'A' ? 'SUA ESCOLHA' : undefined)}
              {optionButton('B', currentItem.optionB, () => setChoice1('B'), choice1 === 'B' ? 'SUA ESCOLHA' : undefined)}
              {choice1 && (
                <>
                  <p className="text-xs text-[#6D3542] font-serif pt-1">
                    Agora aposta: o que <strong>{p2.name}</strong> vai escolher?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['A', 'B'] as Side[]).map((s) => (
                      <button
                        key={s}
                        onClick={() => { audioPlayer.playClick(); setBet(s); }}
                        aria-pressed={bet === s}
                        className={`min-h-[48px] py-2.5 rounded-xl font-cinzel font-bold text-xs border transition ${
                          bet === s ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987]' : 'bg-[#FFFAF0] text-[#38101C] border-[#E9C987]/60'
                        }`}
                      >
                        Aposto na {s}
                      </button>
                    ))}
                  </div>
                  <button
                    disabled={!bet}
                    onClick={() => { audioPlayer.playClick(); setPhase('passa'); }}
                    className="w-full min-h-[48px] py-2.5 rounded-xl bg-[#6D1629] hover:bg-[#9C2740] disabled:opacity-40 text-[#F3D9A0] text-xs font-cinzel font-bold shadow transition"
                  >
                    Apostei — passar pra {p2.name}
                  </button>
                </>
              )}
            </div>
          )}

          {aDois && phase === 'passa' && (
            <div className="text-center space-y-3 py-2">
              <Smartphone className="w-10 h-10 text-[#6D1629] mx-auto" />
              <p className="text-xs text-[#4A1220] font-serif leading-relaxed">
                Escolha e aposta de {p1.name} estão escondidas. Passa o celular pra{' '}
                <strong>{p2.name}</strong> escolher sem espiar.
              </p>
              <button
                onClick={() => { audioPlayer.playClick(); setPhase('escolha2'); }}
                className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold shadow-md active:scale-[0.98] transition"
              >
                Sou {p2.name} — escolher
              </button>
            </div>
          )}

          {aDois && phase === 'escolha2' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6D3542] font-serif">{p2.name}, a sua escolha — sem pensar no outro:</p>
              {optionButton('A', currentItem.optionA, () => { setChoice2('A'); setPhase('revela'); })}
              {optionButton('B', currentItem.optionB, () => { setChoice2('B'); setPhase('revela'); })}
            </div>
          )}

          {aDois && phase === 'revela' && choice1 && choice2 && bet && (
            <div className="space-y-3">
              <div className="bg-[#FBF4E4] border-2 border-[#E9C987]/60 rounded-xl p-3.5 space-y-1.5 text-sm text-[#38101C] font-serif">
                <p>{p1.name} escolheu <strong>{choice1}</strong> e apostou que {p2.name} escolheria <strong>{bet}</strong>.</p>
                <p>{p2.name} escolheu <strong>{choice2}</strong>.</p>
                <p className="font-bold text-[#6D1629]">
                  {bet === choice2
                    ? `${p1.name} leu ${p2.name} certinho: ${p1.name} comanda a versão leve da opção ${choice2} por 1 minuto, ${p2.name} faz — qualquer um pode parar.`
                    : `${p1.name} errou a leitura: cumpre a prenda da carta.`}
                </p>
                {bet !== choice2 && currentItem.penalty && (
                  <p className="text-xs text-[#4A1220]">{neutralGender(currentItem.penalty)}</p>
                )}
                {choice1 === choice2 && (
                  <p className="text-xs text-[#6D3542]">E vocês escolheram igual — façam a opção {choice1} juntos depois da ação.</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => finishAction(true)}
                  className="min-h-[48px] py-2.5 rounded-xl bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black text-xs font-cinzel font-bold shadow transition"
                >
                  FEITO {alreadyScored ? '(já pontuou)' : `(+${currentItem.points})`}
                </button>
                <button
                  onClick={() => finishAction(false)}
                  className="min-h-[48px] py-2.5 rounded-xl bg-[#38101C] text-[#FDF1EC] text-xs font-cinzel font-bold border border-[#E9C987]/40 transition"
                >
                  PASSAR (0)
                </button>
              </div>
            </div>
          )}

          {/* GRUPO: fila de voto secreto */}
          {grupo && phase !== 'acao' && participants[voterIdx] && (
            <div className="space-y-3">
              <p className="text-xs text-[#6D3542] font-serif">
                {participants[voterIdx].name}, seu voto em segredo — ninguém vê a contagem até todos votarem.
              </p>
              {optionButton('A', currentItem.optionA, () => {
                setVotes((v) => ({ ...v, [participants[voterIdx].id]: 'A' }));
                if (voterIdx + 1 >= participants.length) setPhase('acao');
                else setVoterIdx(voterIdx + 1);
              })}
              {optionButton('B', currentItem.optionB, () => {
                setVotes((v) => ({ ...v, [participants[voterIdx].id]: 'B' }));
                if (voterIdx + 1 >= participants.length) setPhase('acao');
                else setVoterIdx(voterIdx + 1);
              })}
            </div>
          )}

          {grupo && phase === 'acao' && (
            <div className="space-y-3">
              <div className="bg-[#FBF4E4] border-2 border-[#E9C987]/60 rounded-xl p-3.5 space-y-1.5 text-sm text-[#38101C] font-serif">
                <p>Opção A: <strong>{votesA} voto{votesA === 1 ? '' : 's'}</strong> • Opção B: <strong>{votesB} voto{votesB === 1 ? '' : 's'}</strong></p>
                {minority ? (
                  <p className="font-bold text-[#6D1629]">
                    Minoria: {minorityNames.join(', ')} — cumpre a prenda da carta.
                  </p>
                ) : (
                  <p className="font-bold text-[#6D1629]">Empate: a roda inteira faz a versão leve da prenda, ou brindam e seguem.</p>
                )}
                {currentItem.penalty && <p className="text-xs text-[#4A1220]">{neutralGender(currentItem.penalty)}</p>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => finishAction(true)}
                  className="min-h-[48px] py-2.5 rounded-xl bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black text-xs font-cinzel font-bold shadow transition"
                >
                  MINORIA CUMPRIU {alreadyScored ? '(já pontuou)' : `(+${currentItem.points})`}
                </button>
                <button
                  onClick={() => finishAction(false)}
                  className="min-h-[48px] py-2.5 rounded-xl bg-[#38101C] text-[#FDF1EC] text-xs font-cinzel font-bold border border-[#E9C987]/40 transition"
                >
                  PASSAR (0)
                </button>
              </div>
            </div>
          )}

          {/* Sem nomes / solo: escolha simples com ação */}
          {!aDois && !grupo && (
            <div className="space-y-3">
              {optionButton('A', currentItem.optionA, () => setChoice1('A'), choice1 === 'A' ? 'ESCOLHIDA' : undefined)}
              {optionButton('B', currentItem.optionB, () => setChoice1('B'), choice1 === 'B' ? 'ESCOLHIDA' : undefined)}
              {choice1 && (
                <button
                  onClick={() => finishAction(true)}
                  className="w-full min-h-[48px] py-2.5 rounded-xl bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] text-xs font-cinzel font-bold shadow transition"
                >
                  Fizemos a opção {choice1} {alreadyScored ? '(já pontuou)' : `(+${currentItem.points})`}
                </button>
              )}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={skip}
              className="flex-1 min-h-[44px] py-2.5 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              Pular Dilema <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={ban}
              className="min-h-[44px] px-3 py-2.5 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold transition"
              title="Tirar este dilema do baralho (não volta mais)"
            >
              Não curtimos
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
