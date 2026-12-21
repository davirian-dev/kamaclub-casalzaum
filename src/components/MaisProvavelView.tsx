import React, { useState, useMemo, useRef } from 'react';
import { GameMode, MostLikelyCard, Participant } from '../types';
import { RotateCcw, ChevronRight, Crown, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck } from '../utils/deck';
import { neutralGender } from '../utils/pronouns';

interface MaisProvavelViewProps {
  cards: MostLikelyCard[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  participants: Participant[];
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
}

export const MaisProvavelView: React.FC<MaisProvavelViewProps> = ({
  cards,
  gameMode,
  hideLgbt = false,
  participants,
  onAddScore,
  onAdvanceRound
}) => {
  const getFiltered = (mode: GameMode) => {
    const byMode = cards.filter((c) => c.mode === mode && !(hideLgbt && c.isLiberalOrLgbt));
    return byMode.length > 0 ? byMode : cards.filter((c) => !(hideLgbt && c.isLiberalOrLgbt));
  };

  const [voteTally, setVoteTally] = useState<Record<string, number>>({});
  const [lastWinner, setLastWinner] = useState<string | null>(null);
  const pool = useMemo(() => getFiltered(gameMode), [cards, gameMode, hideLgbt]);
  const deck = useShuffleDeck(`mais-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, pool);
  const currentItem = deck.current || cards[0];

  const handleReset = () => {
    audioPlayer.playClick();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ['#E9C987', '#F3D9A0'] });
    deck.reset();
    setVoteTally({});
    setLastWinner(null);
  };

  const lockRef = useRef(0);
  const handleSelectMostVoted = (participant: Participant) => {
    const now = Date.now();
    if (now - lockRef.current < 800) return;
    lockRef.current = now;
    audioPlayer.playSuccessChime();
    confetti({ particleCount: 36, spread: 55, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
    setVoteTally((prev) => ({ ...prev, [participant.id]: (prev[participant.id] || 0) + 1 }));
    setLastWinner(participant.name);
    onAddScore(currentItem?.points || 20);
    onAdvanceRound?.();
    deck.next();
  };

  const handleSkip = () => {
    audioPlayer.playClick();
    setLastWinner(null);
    deck.next();
  };

  const handleBan = () => {
    audioPlayer.playClick();
    setLastWinner(null);
    deck.banCurrent();
  };

  const ranked = participants
    .map((p) => ({ name: p.name, count: voteTally[p.id] || 0 }))
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-4"> {/* Barra de Controle */}
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel"> <div className="flex items-center gap-1.5">  <span className="text-[#F3D9A0] font-bold"> MAIS PROVÁVEL • {gameMode.toUpperCase()}
          </span> </div> <div className="flex items-center gap-1.5"> <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 border-[#E9C987]/20"> {deck.cycleNotice ? 'zerou e reembaralhou! ' : ''}{deck.total > 0 ? `${deck.remaining} de ${deck.total} no baralho` : '0 / 0'}
          </span> <button
            onClick={handleReset}
            className="flex items-center gap-1 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] px-2.5 py-1 rounded-lg text-[10px] font-bold transition shadow" title="Reiniciar baralho e placar" > <RotateCcw className="w-3 h-3" /> Reiniciar
          </button> </div> </div> <ComoJogarBox
        title="Quem é Mais Provável?" steps={[
          'Leiam a pergunta, contem até 3 e todos apontam para alguém da roda.',
          'Toquem no nome da pessoa mais votada para registrar o voto e passar para a próxima.' ]}
      /> {/* Feedback rápido do último votado */}
      {lastWinner && (
        <div className="bg-[#2C0812]/90 border border-[#E9C987]/40 rounded-xl px-3 py-2 text-center text-xs text-[#F3D9A0]"> Último mais votado: <strong className="font-bold">{lastWinner}</strong> </div> )}

      {/* Card Pergaminho */}
      {currentItem && (
        <div className="card-pergaminho p-5 border-gold-ornament shadow-2xl space-y-4"> <div className="flex items-center justify-between text-[11px] font-cinzel text-[#6D1629] font-bold"> <span className="flex items-center gap-1"> <Users className="w-3.5 h-3.5" /> CONTEM ATÉ 3 E APONTEM!
            </span> <span>+{currentItem.points} PTS</span> </div> <p className="font-serif text-lg sm:text-xl font-bold text-[#38101C] leading-snug text-center py-2"> {neutralGender(currentItem.text)}
          </p> {currentItem.penalty && (
            <div className="bg-[#38101C]/10 border border-[#6D1629]/25 rounded-xl p-2.5 text-center text-xs text-[#4A1220]"> <strong>Prenda do mais votado:</strong> {currentItem.penalty}
            </div> )}

          {/* Votação rápida nos participantes */}
          <div className="space-y-2 pt-1"> <p className="text-[11px] font-cinzel font-bold text-[#4A1220] text-center"> QUEM LEVOU MAIS VOTOS?
            </p> <div className="grid grid-cols-2 gap-2"> {participants.map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSelectMostVoted(p)}
                  className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#6D1629] to-[#A61432] hover:brightness-110 text-[#F3D9A0] border border-[#E9C987]/45 font-cinzel font-bold text-xs shadow-md transition flex items-center justify-between gap-1" > <span className="truncate">{p.name}</span> {(voteTally[p.id] || 0) > 0 && (
                    <span className="bg-[#1D050B]/70 text-[#F3D9A0] px-1.5 py-0.5 rounded text-[10px]"> {voteTally[p.id]}
                    </span> )}
                </button> ))}
            </div> </div> <div className="flex gap-2"> <button
              onClick={handleSkip}
              className="flex-1 py-2 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold flex items-center justify-center gap-1 transition" > Pular Carta
              <ChevronRight className="w-3.5 h-3.5" /> </button> <button
              onClick={handleBan}
              className="px-3 py-2 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold transition" title="Tirar esta carta do baralho (volta só ao Reiniciar)" > Não curtimos
            </button> </div> </div> )}

      {/* Mini Placar da Sessão */}
      {ranked.length > 0 && (
        <div className="bg-[#1D050B]/90 border border-[#E9C987]/30 rounded-xl p-3 space-y-2"> <div className="flex items-center gap-1.5 text-[11px] font-cinzel text-[#F3D9A0] font-bold"> <Crown className="w-3.5 h-3.5 text-[#E9C987]" /> RANKING DA RODA NESTA PARTIDA
          </div> <div className="flex flex-wrap gap-1.5"> {ranked.map((r, idx) => (
              <span
                key={r.name}
                className="text-[11px] bg-[#2C0812] border border-[#E9C987]/30 text-[#FDF1EC] px-2.5 py-1 rounded-lg" > {idx === 0 ? ' ' : ''}{r.name}: <strong className="text-[#F3D9A0]">{r.count}</strong> </span> ))}
          </div> </div> )}
    </div> );
};
