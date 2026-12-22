import React, { useState, useMemo, useRef } from 'react';
import { EmptyDeck } from './EmptyDeck';
import { GameMode, MostLikelyCard, Participant } from '../types';
import { RotateCcw, ChevronRight, Crown, Users, Smartphone } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck } from '../utils/deck';
import { neutralGender } from '../utils/pronouns';
import { claimScored, hasScored } from '../utils/scoredOnce';

interface MaisProvavelViewProps {
  cards: MostLikelyCard[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  participants: Participant[];
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
  isVip?: boolean;
}

// Acusação e Defesa (21/12/2026). Antes: um toque no nome encerrava e
// pontuava — a dois, o "mais votado" era ficção de quem segurava o
// celular. Agora a dois cada um acusa em segredo e o acusado se defende;
// no grupo o mais votado assume ou nega e a roda julga. Ponto só no
// fechamento (prenda cumprida/defesa aceita), 1x por carta.
type Phase = 'acusar1' | 'passa' | 'acusar2' | 'defesa' | 'grupo' | 'julgamento';

const TALLY_KEY = 'kama_mais_tally';

function loadTally(): Record<string, number> {
  try {
    const raw = localStorage.getItem(TALLY_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const MaisProvavelView: React.FC<MaisProvavelViewProps> = ({
  cards,
  gameMode,
  hideLgbt = false,
  participants,
  onAddScore,
  onAdvanceRound,
  isVip = false,
}) => {
  // Filtro sem vazamento: modo exato, sem solo/distância, kama só VIP.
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
  const deck = useShuffleDeck(`mais-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, pool);
  const currentItem = deck.total === 0 ? undefined : deck.current || pool[0];

  const aDois = participants.length === 2;
  const [phase, setPhase] = useState<Phase>(aDois ? 'acusar1' : 'grupo');
  const [accuse1, setAccuse1] = useState<string | null>(null);
  const [accuse2, setAccuse2] = useState<string | null>(null);
  const [accusedId, setAccusedId] = useState<string | null>(null);
  const [defenseStep, setDefenseStep] = useState<'escolhe' | 'versao' | 'prenda'>('escolhe');
  const [believe, setBelieve] = useState(0);
  const [disbelieve, setDisbelieve] = useState(0);
  const [tally, setTally] = useState<Record<string, number>>(loadTally);

  const lockRef = useRef(0);
  const lock = () => {
    const now = Date.now();
    if (now - lockRef.current < 800) return false;
    lockRef.current = now;
    return true;
  };

  const resetCard = () => {
    setPhase(participants.length === 2 ? 'acusar1' : 'grupo');
    setAccuse1(null);
    setAccuse2(null);
    setAccusedId(null);
    setDefenseStep('escolhe');
    setBelieve(0);
    setDisbelieve(0);
  };

  const bumpTally = (id: string) => {
    setTally((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 };
      try { localStorage.setItem(TALLY_KEY, JSON.stringify(next)); } catch { /* anônima: vale na visita */ }
      return next;
    });
  };

  const finish = (done: boolean, condemnedId?: string | null) => {
    if (!lock()) return;
    if (done && currentItem) {
      audioPlayer.playSuccessChime();
      confetti({ particleCount: 36, spread: 55, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
      if (claimScored(`mais:${currentItem.id}`)) onAddScore(currentItem.points || 20);
      onAdvanceRound?.();
      if (condemnedId) bumpTally(condemnedId);
    } else {
      audioPlayer.playClick();
    }
    resetCard();
    deck.next();
  };

  const handleReset = () => {
    audioPlayer.playClick();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ['#E9C987', '#F3D9A0'] });
    resetCard();
    setTally({});
    try { localStorage.removeItem(TALLY_KEY); } catch { /* ok */ }
    deck.reset();
  };

  const nameOf = (id: string | null) => participants.find((p) => p.id === id)?.name || '';
  const [p1, p2] = participants;
  const agreed = accuse1 !== null && accuse1 === accuse2;
  const alreadyScored = currentItem ? hasScored(`mais:${currentItem.id}`) : false;
  const ranked = participants
    .map((p) => ({ name: p.name, count: tally[p.id] || 0 }))
    .filter((i) => i.count > 0)
    .sort((a, b) => b.count - a.count);

  const nameButtons = (onPick: (p: Participant) => void) => (
    <div className="grid grid-cols-2 gap-2">
      {participants.map((p) => (
        <button
          key={p.id}
          onClick={() => { audioPlayer.playClick(); onPick(p); }}
          className="min-h-[48px] py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#6D1629] to-[#A61432] hover:brightness-110 text-[#F3D9A0] border border-[#E9C987]/45 font-cinzel font-bold text-xs shadow-md transition active:scale-95"
        >
          <span className="truncate">{p.name}</span>
        </button>
      ))}
    </div>
  );

  const prendaBox = currentItem?.penalty ? (
    <div className="bg-[#38101C]/10 border border-[#6D1629]/25 rounded-xl p-2.5 text-center text-xs text-[#4A1220]">
      <strong>Prenda:</strong> {neutralGender(currentItem.penalty)}
    </div>
  ) : null;

  const doneButtons = (condemnedId?: string | null, label = 'PRENDA CUMPRIDA') => (
    <div className="grid grid-cols-2 gap-2">
      <button
        onClick={() => finish(true, condemnedId)}
        className="min-h-[48px] py-2.5 rounded-xl bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black text-xs font-cinzel font-bold shadow transition"
      >
        {label} {alreadyScored ? '(já pontuou)' : `(+${currentItem?.points})`}
      </button>
      <button
        onClick={() => finish(false)}
        className="min-h-[48px] py-2.5 rounded-xl bg-[#38101C] text-[#FDF1EC] text-xs font-cinzel font-bold border border-[#E9C987]/40 transition"
      >
        PASSAR (0)
      </button>
    </div>
  );

  if (deck.total === 0 || !currentItem) return <EmptyDeck />;
  return (
    <div className="space-y-4">
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel">
        <span className="text-[#F3D9A0] font-bold">MAIS PROVÁVEL • {gameMode.toUpperCase()}</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 border-[#E9C987]/20">
            {deck.cycleNotice ? 'zerou e reembaralhou! ' : ''}
            {deck.total > 0 ? `${deck.remaining} de ${deck.total} no baralho` : '0 / 0'}
          </span>
          <button
            onClick={handleReset}
            className="flex items-center gap-1 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] px-2.5 py-1 rounded-lg text-[10px] font-bold transition shadow"
            title="Reiniciar baralho e placar"
          >
            <RotateCcw className="w-3 h-3" /> Reiniciar
          </button>
        </div>
      </div>
      <ComoJogarBox
        id="mais-provavel"
        title="Quem é Mais Provável? — Acusação e Defesa"
        steps={
          aDois
            ? [
                'Cada um acusa em segredo quem é o mais provável — passa o celular.',
                'Concordaram? O acusado assume a prenda ou conta a versão e tenta convencer.',
                'Discordaram? Cada um defende seu voto; quem não convence, cumpre a prenda.',
              ]
            : [
                'Contem até 3 e todos apontam. Toquem no nome mais votado.',
                'O acusado assume a prenda ou nega e conta a versão — a roda julga.',
              ]
        }
      />

      {!currentItem && (
        <div className="card-pergaminho p-5 border-gold-ornament text-center text-sm text-[#6D3542] font-serif">
          Nenhuma carta neste modo agora. Troque o clima ou reinicie o baralho.
        </div>
      )}

      {currentItem && (
        <div className="card-pergaminho p-5 border-gold-ornament shadow-2xl space-y-4">
          <div className="flex items-center justify-between text-[11px] font-cinzel text-[#6D1629] font-bold">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {phase === 'acusar1' && `${p1?.name.toUpperCase()} ACUSA EM SEGREDO`}
              {phase === 'passa' && 'PASSA O CELULAR'}
              {phase === 'acusar2' && `${p2?.name.toUpperCase()} ACUSA EM SEGREDO`}
              {phase === 'defesa' && 'HORA DA DEFESA'}
              {phase === 'grupo' && 'CONTEM ATÉ 3 E APONTEM!'}
              {phase === 'julgamento' && 'A RODA JULGA'}
            </span>
            <span>+{currentItem.points} PTS</span>
          </div>
          <p className="font-serif text-lg sm:text-xl font-bold text-[#38101C] leading-snug text-center py-2">
            {neutralGender(currentItem.text)}
          </p>

          {aDois && phase === 'acusar1' && (
            <div className="space-y-2">
              <p className="text-[11px] font-cinzel font-bold text-[#4A1220] text-center">
                {p1.name}, QUEM É O MAIS PROVÁVEL? (só você vê)
              </p>
              {nameButtons((p) => { setAccuse1(p.id); setPhase('passa'); })}
            </div>
          )}

          {aDois && phase === 'passa' && (
            <div className="text-center space-y-3 py-2">
              <Smartphone className="w-10 h-10 text-[#6D1629] mx-auto" />
              <p className="text-xs text-[#4A1220] font-serif">
                Acusação de {p1.name} escondida. Passa o celular pra <strong>{p2.name}</strong>.
              </p>
              <button
                onClick={() => { audioPlayer.playClick(); setPhase('acusar2'); }}
                className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold shadow-md active:scale-[0.98] transition"
              >
                Sou {p2.name} — acusar
              </button>
            </div>
          )}

          {aDois && phase === 'acusar2' && (
            <div className="space-y-2">
              <p className="text-[11px] font-cinzel font-bold text-[#4A1220] text-center">
                {p2.name}, QUEM É O MAIS PROVÁVEL? (só você vê)
              </p>
              {nameButtons((p) => {
                setAccuse2(p.id);
                setAccusedId(accuse1 === p.id ? p.id : null);
                setDefenseStep('escolhe');
                setPhase('defesa');
              })}
            </div>
          )}

          {aDois && phase === 'defesa' && (
            <div className="space-y-3">
              {agreed ? (
                <>
                  <p className="text-sm text-[#38101C] font-serif text-center">
                    Vocês concordaram: <strong>{nameOf(accuse1)}</strong> é o mais provável.
                  </p>
                  {defenseStep === 'escolhe' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => { audioPlayer.playClick(); setDefenseStep('prenda'); }}
                        className="min-h-[48px] py-2.5 rounded-xl bg-[#6D1629] text-[#F3D9A0] text-xs font-cinzel font-bold shadow"
                      >
                        ASSUMO — CUMPRO A PRENDA
                      </button>
                      <button
                        onClick={() => { audioPlayer.playClick(); setDefenseStep('versao'); }}
                        className="min-h-[48px] py-2.5 rounded-xl bg-[#FFFAF0] text-[#38101C] text-xs font-cinzel font-bold border border-[#E9C987]/60"
                      >
                        NEGO — CONTO MINHA VERSÃO
                      </button>
                    </div>
                  )}
                  {defenseStep === 'versao' && (
                    <>
                      <p className="text-xs text-[#4A1220] font-serif text-center">
                        {nameOf(accuse1)} conta a versão em 30 segundos. Convenceu?
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => finish(true, null)}
                          className="min-h-[48px] py-2.5 rounded-xl bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black text-xs font-cinzel font-bold shadow"
                        >
                          CONVENCEU {alreadyScored ? '(já pontuou)' : `(+${currentItem.points})`}
                        </button>
                        <button
                          onClick={() => { audioPlayer.playClick(); setDefenseStep('prenda'); }}
                          className="min-h-[48px] py-2.5 rounded-xl bg-[#38101C] text-[#FDF1EC] text-xs font-cinzel font-bold border border-[#E9C987]/40"
                        >
                          NÃO CONVENCEU
                        </button>
                      </div>
                    </>
                  )}
                  {defenseStep === 'prenda' && (
                    <>
                      {prendaBox}
                      {doneButtons(accuse1)}
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className="text-sm text-[#38101C] font-serif text-center">
                    Discordaram: {p1.name} acusou <strong>{nameOf(accuse1)}</strong>, {p2.name} acusou{' '}
                    <strong>{nameOf(accuse2)}</strong>. Cada um defende seu voto em 15 segundos.
                  </p>
                  <p className="text-[11px] font-cinzel font-bold text-[#4A1220] text-center">QUEM CONVENCEU?</p>
                  <div className="grid grid-cols-2 gap-2">
                    {participants.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          audioPlayer.playClick();
                          const loser = participants.find((x) => x.id !== p.id);
                          setAccusedId(loser?.id ?? null);
                          setDefenseStep('prenda');
                        }}
                        className="min-h-[48px] py-2.5 rounded-xl bg-[#FFFAF0] text-[#38101C] text-xs font-cinzel font-bold border border-[#E9C987]/60 active:scale-95 transition"
                      >
                        {p.name} convenceu
                      </button>
                    ))}
                  </div>
                  {defenseStep === 'prenda' && accusedId && (
                    <>
                      <p className="text-xs text-[#4A1220] font-serif text-center">
                        {nameOf(accusedId)} não convenceu — cumpre a prenda.
                      </p>
                      {prendaBox}
                      {doneButtons(accusedId)}
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {!aDois && phase === 'grupo' && (
            <div className="space-y-2">
              <p className="text-[11px] font-cinzel font-bold text-[#4A1220] text-center">QUEM LEVOU MAIS VOTOS?</p>
              {participants.length > 0 ? (
                nameButtons((p) => {
                  setAccusedId(p.id);
                  setDefenseStep('escolhe');
                  setBelieve(0);
                  setDisbelieve(0);
                  setPhase('julgamento');
                })
              ) : (
                <p className="text-xs text-[#6D3542] font-serif text-center">
                  Configure os participantes na Roda pra votar com nomes.
                </p>
              )}
            </div>
          )}

          {!aDois && phase === 'julgamento' && accusedId && (
            <div className="space-y-3">
              <p className="text-sm text-[#38101C] font-serif text-center">
                A roda apontou <strong>{nameOf(accusedId)}</strong>.
              </p>
              {defenseStep === 'escolhe' && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { audioPlayer.playClick(); setDefenseStep('prenda'); }}
                    className="min-h-[48px] py-2.5 rounded-xl bg-[#6D1629] text-[#F3D9A0] text-xs font-cinzel font-bold shadow"
                  >
                    ASSUMO — CUMPRO A PRENDA
                  </button>
                  <button
                    onClick={() => { audioPlayer.playClick(); setDefenseStep('versao'); }}
                    className="min-h-[48px] py-2.5 rounded-xl bg-[#FFFAF0] text-[#38101C] text-xs font-cinzel font-bold border border-[#E9C987]/60"
                  >
                    NEGO — CONTO MINHA VERSÃO
                  </button>
                </div>
              )}
              {defenseStep === 'versao' && (
                <>
                  <p className="text-xs text-[#4A1220] font-serif text-center">
                    {nameOf(accusedId)} conta a versão. A roda vota — cada um, menos o acusado, toca uma vez.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setBelieve((v) => Math.min(v + 1, Math.max(0, participants.length - 1)))}
                      className="min-h-[48px] py-2.5 rounded-xl bg-emerald-800 text-white text-xs font-cinzel font-bold"
                    >
                      ACREDITA ({believe})
                    </button>
                    <button
                      onClick={() => setDisbelieve((v) => Math.min(v + 1, Math.max(0, participants.length - 1)))}
                      className="min-h-[48px] py-2.5 rounded-xl bg-[#6D1629] text-[#F3D9A0] text-xs font-cinzel font-bold"
                    >
                      NÃO ACREDITA ({disbelieve})
                    </button>
                  </div>
                  {(believe > 0 || disbelieve > 0) && (
                    <button
                      onClick={() => {
                        if (disbelieve > believe) setDefenseStep('prenda');
                        else finish(true, null);
                      }}
                      className="w-full min-h-[48px] py-2.5 rounded-xl bg-[#38101C] text-[#F3D9A0] text-xs font-cinzel font-bold border border-[#E9C987]/40"
                    >
                      Fechar julgamento
                    </button>
                  )}
                </>
              )}
              {defenseStep === 'prenda' && (
                <>
                  {prendaBox}
                  {doneButtons(accusedId)}
                </>
              )}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => { if (lock()) { audioPlayer.playClick(); resetCard(); deck.next(); } }}
              className="flex-1 min-h-[44px] py-2 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold flex items-center justify-center gap-1 transition"
            >
              Pular Carta <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => { audioPlayer.playClick(); resetCard(); deck.banCurrent(); }}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold transition"
              title="Tirar esta carta do baralho (não volta mais)"
            >
              Não curtimos
            </button>
          </div>
        </div>
      )}

      {ranked.length > 0 && (
        <div className="bg-[#1D050B]/90 border border-[#E9C987]/30 rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-cinzel text-[#F3D9A0] font-bold">
            <Crown className="w-3.5 h-3.5 text-[#E9C987]" /> CONDENAÇÕES NESTE APARELHO
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ranked.map((r) => (
              <span key={r.name} className="text-[11px] bg-[#2C0812] border border-[#E9C987]/30 text-[#FDF1EC] px-2.5 py-1 rounded-lg">
                {r.name}: <strong className="text-[#F3D9A0]">{r.count}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
