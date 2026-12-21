import React, { useState, useMemo, useRef } from 'react';
import { GameMode, PrefereCard } from '../types';
import { RotateCcw, ChevronRight, Scale, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck } from '../utils/deck';
import { neutralGender } from '../utils/pronouns';

interface PrefereViewProps {
  cards: PrefereCard[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
}

export const PrefereView: React.FC<PrefereViewProps> = ({
  cards,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onAdvanceRound
}) => {
  const getFiltered = (mode: GameMode) => {
    const byMode = cards.filter((c) => c.mode === mode && !(hideLgbt && c.isLiberalOrLgbt));
    return byMode.length > 0 ? byMode : cards.filter((c) => !(hideLgbt && c.isLiberalOrLgbt));
  };

  const [votesA, setVotesA] = useState(0);
  const [votesB, setVotesB] = useState(0);
  const pool = useMemo(() => getFiltered(gameMode), [cards, gameMode, hideLgbt]);
  const deck = useShuffleDeck(`prefere-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, pool);
  const currentItem = deck.current || cards[0];
  const totalVotes = votesA + votesB;
  const pctA = totalVotes > 0 ? Math.round((votesA / totalVotes) * 100) : 0;
  const pctB = totalVotes > 0 ? 100 - pctA : 0;
  const minoritySide =
    totalVotes >= 2 && votesA !== votesB ? (votesA < votesB ? 'A' : 'B') : null;

  const handleReset = () => {
    audioPlayer.playClick();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ['#E9C987', '#F3D9A0'] });
    deck.reset();
    setVotesA(0);
    setVotesB(0);
  };

  const lockRef = useRef(0);
  const handleNext = () => {
    const now = Date.now();
    if (now - lockRef.current < 800) return;
    lockRef.current = now;
    if (totalVotes > 0) {
      audioPlayer.playSuccessChime();
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
      onAddScore(currentItem?.points || 20);
      onAdvanceRound?.();
    } else {
      audioPlayer.playClick();
    }
    setVotesA(0);
    setVotesB(0);
    deck.next();
  };

  const handleBan = () => {
    audioPlayer.playClick();
    setVotesA(0);
    setVotesB(0);
    deck.banCurrent();
  };

  return (
    <div className="space-y-4"> {/* Barra de Controle */}
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel"> <div className="flex items-center gap-1.5">  <span className="text-[#F3D9A0] font-bold"> VOCÊ PREFERE • {gameMode.toUpperCase()}
          </span> </div> <div className="flex items-center gap-1.5"> <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 border-[#E9C987]/20"> {deck.cycleNotice ? 'zerou e reembaralhou! ' : ''}{deck.total > 0 ? `${deck.remaining} de ${deck.total} no baralho` : '0 / 0'}
          </span> <button
            onClick={handleReset}
            className="flex items-center gap-1 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] px-2.5 py-1 rounded-lg text-[10px] font-bold transition shadow" title="Reiniciar baralho" > <RotateCcw className="w-3 h-3" /> Reiniciar
          </button> </div> </div> <ComoJogarBox
        title="O Que Você Prefere?" steps={[
          'Leiam as duas opções (A ou B) e cada participante escolhe a sua.',
          'Toquem nas opções para contar os votos — quem ficar na minoria paga a prenda da carta!' ]}
      /> {/* Card Pergaminho com as 2 Opções */}
      {currentItem && (
        <div className="card-pergaminho p-5 border-gold-ornament shadow-2xl space-y-4"> <div className="flex items-center justify-between text-[11px] font-cinzel text-[#6D1629] font-bold"> <span className="flex items-center gap-1"> <Scale className="w-3.5 h-3.5" /> TOQUE NA OPÇÃO PARA VOTAR
            </span> <span>+{currentItem.points} PTS</span> </div> <div className="space-y-2.5"> {/* Opção A */}
            <button
              onClick={() => { audioPlayer.playClick(); setVotesA((v) => v + 1); }}
              className={`w-full text-left p-4 rounded-xl border-2 transition space-y-1.5 ${
                minoritySide === 'A' ? 'bg-[#6D1629]/15 border-[#6D1629]' : 'bg-[#FFF9ED] border-[#E9C987]/60 hover:border-[#6D1629]' }`}
            > <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-[#6D1629]"> <span>OPÇÃO A {minoritySide === 'A' ? '• MINORIA!' : ''}</span> <span>{votesA} voto{votesA === 1 ? '' : 's'} ({pctA}%)</span> </div> <p className="font-serif text-base font-bold text-[#38101C] leading-snug"> {neutralGender(currentItem.optionA)}
              </p> {totalVotes > 0 && (
                <div className="w-full h-1.5 bg-[#38101C]/10 rounded-full overflow-hidden"> <div
                    className="h-full bg-[#6D1629] transition-all duration-300" style={{ width: `${pctA}%` }}
                  /> </div> )}
            </button> <div className="flex items-center justify-center my-1"> <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E9C987]/60 to-transparent" /> <span className="mx-3 w-8 h-8 rounded-full bg-[#1D050B] border border-[#E9C987] text-[#F3D9A0] font-cinzel text-[10px] font-bold flex items-center justify-center shadow"> OU
              </span> <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E9C987]/60 to-transparent" /> </div> {/* Opção B */}
            <button
              onClick={() => { audioPlayer.playClick(); setVotesB((v) => v + 1); }}
              className={`w-full text-left p-4 rounded-xl border-2 transition space-y-1.5 ${
                minoritySide === 'B' ? 'bg-[#6D1629]/15 border-[#6D1629]' : 'bg-[#FFF9ED] border-[#E9C987]/60 hover:border-[#6D1629]' }`}
            > <div className="flex items-center justify-between text-[11px] font-cinzel font-bold text-[#6D1629]"> <span>OPÇÃO B {minoritySide === 'B' ? '• MINORIA!' : ''}</span> <span>{votesB} voto{votesB === 1 ? '' : 's'} ({pctB}%)</span> </div> <p className="font-serif text-base font-bold text-[#38101C] leading-snug"> {neutralGender(currentItem.optionB)}
              </p> {totalVotes > 0 && (
                <div className="w-full h-1.5 bg-[#38101C]/10 rounded-full overflow-hidden"> <div
                    className="h-full bg-[#E9C987] transition-all duration-300" style={{ width: `${pctB}%` }}
                  /> </div> )}
            </button> </div> {currentItem.penalty && (
            <div className="bg-[#38101C]/10 border border-[#6D1629]/25 rounded-xl p-2.5 text-center text-xs text-[#4A1220]"> <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#6D1629]" /> {neutralGender(currentItem.penalty)}
            </div> )}

          <div className="flex gap-2"> {totalVotes > 0 && (
              <button
                onClick={() => { audioPlayer.playClick(); setVotesA(0); setVotesB(0); }}
                className="px-3 py-2.5 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold transition" > Zerar Votos
              </button> )}
            <button
              onClick={handleNext}
              className="flex-1 py-2.5 rounded-xl bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 shadow transition" > {totalVotes > 0 ? 'Concluir & Próximo Dilema' : 'Pular Dilema'}
              <ChevronRight className="w-4 h-4" /> </button> <button
              onClick={handleBan}
              className="px-3 py-2.5 rounded-xl border border-[#6D1629]/30 text-[#4A1220] hover:bg-[#38101C]/10 text-xs font-bold transition" title="Tirar este dilema do baralho (volta só ao Reiniciar)" > Não curtimos
            </button> </div> </div> )}
    </div> );
};
