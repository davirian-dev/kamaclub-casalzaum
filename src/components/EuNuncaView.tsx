import React, { useRef } from 'react';
import { Challenge, GameMode } from '../types';
import { RotateCcw, Beer, Check, ChevronRight, Sparkles, EyeOff } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck } from '../utils/deck';
import { neutralGender } from '../utils/pronouns';

interface EuNuncaViewProps {
  challenges: Challenge[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onAdvanceRound?: () => void;
  formationPool?: 'solo' | 'distancia' | null;
  isVip?: boolean;
}

export const EuNuncaView: React.FC<EuNuncaViewProps> = ({
  challenges,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onAdvanceRound,
  formationPool = null,
  isVip = false
}) => {
  // Teto de nível igual ao V ou D: amigos até N2, grátis até N2, VIP N3.
  const levelCap = gameMode === 'amigos' || !isVip ? 2 : 3;
  // Filtra as afirmações de Eu Nunca para o modo selecionado.
  // Na roda presencial (sem formação solo/distância) cartas solo/
  // distância NÃO entram (B2) e N3 não vaza pro grátis (B3).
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

  // Baralho sem repetir até esgotar, salvo no aparelho (reload/aba não reseta)
  const deck = useShuffleDeck(`eununca-${formationPool ?? gameMode}-${hideLgbt ? 'trad' : 'livre'}`, rawList, {
    order: (c) => c.level,
  });
  const currentItem = deck.current || rawList[0];

  const handleResetEuNunca = () => {
    audioPlayer.playClick();
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.6 }, colors: ['#E9C987', '#F3D9A0'] });
    deck.reset();
  };

  const handleAlreadyDone = () => {
    if (!lock()) return;
    audioPlayer.playSuccessChime();
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
    onAddScore(currentItem.points || 20);
    onAdvanceRound?.();
    deck.next();
  };

  const handleNeverDone = () => {
    if (!lock()) return;
    audioPlayer.playClick();
    deck.next();
  };

  const handleBan = () => {
    if (!lock()) return;
    audioPlayer.playClick();
    deck.banCurrent();
  };

  return (
    <div className="space-y-4"> {/* Barra de Controle do Eu Nunca */}
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel"> <div className="flex items-center gap-1.5">  <span className="text-[#F3D9A0] font-bold whitespace-nowrap"> EU NUNCA • {gameMode.toUpperCase()}
          </span> </div> <div className="flex items-center gap-1.5"> <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2.5 py-1 rounded-full border border-[#E9C987]/20 whitespace-nowrap shrink-0"> {deck.cycleNotice ? 'zerou e reembaralhou! ' : ''}{deck.total > 0 ? `${deck.remaining} de ${deck.total} no baralho` : '0 / 0'}
          </span> </div> </div> <ComoJogarBox
        title="Eu Nunca" steps={[
          'Leiam a frase em voz alta para toda a roda.',
          'Quem JÁ FEZ o que está escrito bebe 1 gole e toca em "Eu Já Fiz!" para somar pontos.',
          'Quem nunca fez apenas passa para a próxima frase.' ]}
      /> {/* Card Pergaminho Nobre do Eu Nunca */}
      <div className="card-pergaminho p-5 border-2 border-[#E9C987]/60 text-center relative overflow-hidden shadow-xl"> <div className="inline-flex items-center gap-1 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow mb-2"> <Sparkles className="w-3 h-3 text-yellow-300" /> Roda do Eu Nunca • Quem já fez, bebe!
        </div> {/* Medalhão Temático */}
        <div className="w-16 h-16 mx-auto my-3 rounded-full border border-[#E9C987]/80 bg-gradient-to-br from-[#B2334D] via-[#6D1629] to-[#3A0C18] flex items-center justify-center shadow-[0_16px_34px_-12px_rgba(109,22,41,0.75)]"> <EyeOff className="w-8 h-8 text-[#F3D9A0]" aria-hidden="true" /> </div> {/* Frase do Eu Nunca */}
        <div className="min-h-[90px] flex items-center justify-center px-2 my-2"> <p className="font-serif text-lg sm:text-xl text-[#38101C] leading-relaxed font-bold italic"> "{neutralGender(currentItem?.text || 'Eu nunca joguei Kama & Desafios.')}" </p> </div> {/* Regra de Consequência */}
        <div className="bg-[#FBF4E4] border border-[#E9C987]/30 rounded-xl p-2.5 my-3 text-xs text-[#6D3542]"> <span className="font-cinzel font-bold text-[#6D1629] block text-[10px] uppercase mb-0.5"> CONSEQUÊNCIA:
          </span> <span className="font-medium"> {currentItem?.refusalOption || 'Quem já fez esta afirmação na vida real, deve tomar 1 gole ou shot!'}
          </span> </div> {/* Botões de Ação Dinâmicos */}
        <div className="space-y-2 mt-4"> <div className="grid grid-cols-2 gap-2"> <button
              onClick={handleAlreadyDone}
              className="py-3 px-2 bg-gradient-to-r from-[#C99B4E] via-[#E9C987] to-[#F3D9A0] text-black font-cinzel font-bold text-xs rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-1.5 border border-yellow-200" > <Beer className="w-4 h-4 text-black" /> EU JÁ FIZ! (BEBO)
            </button> <button
              onClick={handleNeverDone}
              className="py-3 px-2 bg-[#38101C] hover:bg-[#45111B] text-[#FDF1EC] font-cinzel font-bold text-xs rounded-xl shadow transition active:scale-95 flex items-center justify-center gap-1.5 border border-[#E9C987]/40" > <Check className="w-4 h-4 text-emerald-400" /> NUNCA FIZ (PASSO)
            </button> </div> <div className="flex gap-2 pt-1"> <button
              onClick={handleNeverDone}
              className="flex-1 py-2 bg-[#FAF4E6] hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-xl text-xs font-cinzel font-bold text-[#6D3542] transition flex items-center justify-center gap-1" > Próxima Frase <ChevronRight className="w-4 h-4" /> </button> <button
              onClick={handleBan}
              className="px-3 py-2 bg-[#FAF4E6] hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-xl text-xs font-cinzel font-bold text-[#6D3542] transition" title="Tirar esta frase do baralho (volta só ao Reiniciar)" > Não curtimos
            </button> <button
              onClick={handleResetEuNunca}
              className="px-4 py-2 bg-[#FAF4E6] hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-xl text-xs font-cinzel font-bold text-[#6D1629] transition flex items-center justify-center gap-1" title="Reiniciar Eu Nunca" > <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
            </button> </div> </div> </div> </div> );
};
