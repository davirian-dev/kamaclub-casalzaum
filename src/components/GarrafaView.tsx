import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Participant, Challenge, GameMode } from '../types';
import { RotateCw, Users, Wine, CheckCircle, ArrowUpDown, Shuffle, Sparkles, X } from 'lucide-react';
import { injectNames, canParticipantsInteract } from '../utils/pronouns';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { drawFromBag, banId, bagRemaining } from '../utils/deck';
import { INITIAL_PRENDAS } from '../data/mockData';
import { EXTRA6_PRENDAS } from '../data/extraContent6';
import confetti from 'canvas-confetti';
import { claimScored, hasScored } from '../utils/scoredOnce';

interface GarrafaViewProps {
  participants: Participant[];
  challenges: Challenge[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onGoToSetup?: () => void;
  onAdvanceRound?: () => void;
  isVip?: boolean;
  onOpenVipModal?: () => void;
}

export const GarrafaView: React.FC<GarrafaViewProps> = ({
  participants: initialParticipants,
  challenges,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onGoToSetup,
  onAdvanceRound,
  isVip = false,
  onOpenVipModal
}) => {
  // Lista de participantes ordenada fisicamente na roda
  const [wheelParticipants, setWheelParticipants] = useState<Participant[]>(initialParticipants);
  const [isOrganizingWheel, setIsOrganizingWheel] = useState(false);

  // Estados de giro da garrafa
  const [bottleAngle, setBottleAngle] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [activeAuthor, setActiveAuthor] = useState<Participant | null>(null);
  const [activeTarget, setActiveTarget] = useState<Participant | null>(null);
  const [chosenChallenge, setChosenChallenge] = useState<Challenge | null>(null);
  const [bottleStats, setBottleStats] = useState<Record<string, { done: number; drinks: number }>>(() => {
    try { return JSON.parse(localStorage.getItem('kama_garrafa_stats') || '{}'); } catch { return {}; }
  });
  // Duelo a Dois (21/12/2026): com 2 pessoas a garrafa alternava papel
  // deterministicamente e virava V ou D com animação. Agora tem meta,
  // sequência que sobe o nível e revanche pra quem bebeu.
  const aDois = initialParticipants.length === 2;
  const [streak, setStreak] = useState(0);
  const [duelWins, setDuelWins] = useState(0);
  const [revengeId, setRevengeId] = useState<string | null>(null);
  const [duelWon, setDuelWon] = useState(false);
  const saveStats = (next: Record<string, { done: number; drinks: number }>) => {
    setBottleStats(next);
    try { localStorage.setItem('kama_garrafa_stats', JSON.stringify(next)); } catch { /* anônima */ }
  };
  const [activePrenda, setActivePrenda] = useState<string | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const [deckRemaining, setDeckRemaining] = useState<number | null>(null);
  const actionLockRef = useRef(0);
  const lockAction = () => {
    const now = Date.now();
    if (now - actionLockRef.current < 800) return false;
    actionLockRef.current = now;
    return true;
  };
  // Pool da garrafa: roda presencial, sem solo/distância (B2) e com
  // teto de nível igual ao V ou D (amigos/grátis até N2, VIP N3 — B3).
  const levelCap = gameMode === 'amigos' || !isVip ? 2 : 3;
  const bottlePool = challenges.filter(
    (c) =>
      c.mode === gameMode &&
      (c.type === 'garrafa' || c.type === 'desafio') &&
      c.formationTag !== 'solo' &&
      c.formationTag !== 'distancia' && !['casal','menage','troca','grupo'].includes(c.formationTag ?? '') &&
      c.level <= levelCap &&
      !(hideLgbt && c.isLiberalOrLgbt)
  );

  // Limpeza de timeout em caso de desmontagem rápida do componente
  useEffect(() => {
    return () => {
      if (spinTimerRef.current) {
        clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  // Mantém sincronizado caso a lista externa mude enquanto não estiver girando
  useEffect(() => {
    if (!isSpinning) {
      setWheelParticipants(initialParticipants);
    }
  }, [initialParticipants, isSpinning]);

  // Se houver menos de 2 participantes, exibe convite
  if (wheelParticipants.length < 2) {
    return (
      <div className="card-pergaminho p-6 border-2 border-[#E9C987]/60 text-center space-y-4"> <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#6D1629] to-[#3A0C18] border border-[#E9C987]/70 flex items-center justify-center shadow-lg"><Wine className="w-7 h-7 text-[#F3D9A0]" /></div> <h2 className="font-cinzel text-lg font-bold text-[#38101C]"> JOGO DA GARRAFA PRECISA DE UMA RODA
        </h2> <p className="text-xs text-[#6D3542] font-serif leading-relaxed"> Para girar a garrafa, configure pelo menos 2 participantes na Roda para que a garrafa possa apontar para quem vai cumprir e quem vai comandar a ação!
        </p> {onGoToSetup && (
          <button
            onClick={onGoToSetup}
            className="w-full py-3 bg-[#6D1629] hover:bg-[#9C2740] text-white font-cinzel font-bold text-xs rounded-xl shadow transition" > Configurar Jogadores Agora
          </button> )}
      </div> );
  }

  // Trocar posições na roda
  const moveParticipant = (idx: number, direction: 'up' | 'down') => {
    const newArr = [...wheelParticipants];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= newArr.length) return;
    const temp = newArr[idx];
    newArr[idx] = newArr[targetIdx];
    newArr[targetIdx] = temp;
    setWheelParticipants(newArr);
  };

  // Embaralhar a roda
  const shuffleWheel = () => {
    const shuffled = [...wheelParticipants].sort(() => Math.random() - 0.5);
    setWheelParticipants(shuffled);
  };

  // Giro com física e alinhamento exato aos participantes da roda
  const handleSpinBottle = () => {
    if (isSpinning || wheelParticipants.length < 2) return;
    setIsSpinning(true);
    audioPlayer.playSpin(1.9);
    setActiveAuthor(null);
    setActiveTarget(null);
    setChosenChallenge(null);

    const total = wheelParticipants.length;
    const angleStep = 360 / total;

    // Quem recebe sai de um baralho de pessoas: ninguém repete como
    // gargalo até todo mundo ter sido sorteado.
    const targetId = drawFromBag(
      `garrafa-alvo-${wheelParticipants.map((p) => p.id).join('-')}`,
      wheelParticipants.map((p) => p.id)
    );
    const targetIndex = Math.max(0, wheelParticipants.findIndex((p) => p.id === targetId));
    const target = wheelParticipants[targetIndex];

    // Quem comanda: compatível, variando (antes era sempre o oposto da
    // roda, então o mesmo par se repetia a noite inteira).
    const compatibleAuthors = wheelParticipants.filter((p) => canParticipantsInteract(p, target, gameMode)
    );
    const fallbackPool =
      compatibleAuthors.length > 0
        ? compatibleAuthors
        : wheelParticipants.filter((_, idx) => idx !== targetIndex);
    const authorId = drawFromBag(
      `garrafa-autor-${target.id}-${fallbackPool.map((p) => p.id).join('-')}`,
      fallbackPool.map((p) => p.id)
    );
    let author = fallbackPool.find((p) => p.id === authorId) || target;
    // Revanche: quem bebeu na rodada passada comanda esta, à força.
    if (aDois && revengeId) {
      const rev = wheelParticipants.find((p) => p.id === revengeId);
      if (rev && rev.id !== target.id) author = rev;
    }

    // Ângulo onde o gargalo da garrafa aponta para o participante alvo
    const targetAngle = targetIndex * angleStep;

    // Adiciona múltiplas rotações completas (5 a 8 voltas) para efeito dramático
    const extraSpins = 360 * (5 + Math.floor(Math.random() * 3));
    const currentNorm = bottleAngle % 360;
    const finalAngle = bottleAngle + extraSpins + (targetAngle - currentNorm + 360) % 360;

    setBottleAngle(finalAngle);

    if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setActiveTarget(target);
      setActiveAuthor(author);

      // Duelo a dois: sequência cumprida sobe o clima (teto do modo/VIP
      // sempre respeitado); revanche mantém o nível e inverte o comando.
      const effectiveLevel = aDois
        ? Math.min(levelCap, 1 + Math.floor(streak / 2))
        : levelCap;
      const leveled = aDois
        ? bottlePool.filter((c) => c.level <= effectiveLevel)
        : bottlePool;
      const bottleChallenges = leveled.length > 0 ? leveled : bottlePool;
      const chosenId = drawFromBag(
        `garrafa-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`,
        bottleChallenges.map((c) => c.id),
        { avoidId: chosenChallenge?.id }
      );
      const chosen =
        bottleChallenges.find((c) => c.id === chosenId) || bottleChallenges[0];
      setDeckRemaining(bagRemaining(`garrafa-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, bottleChallenges.map((c) => c.id)));
      setChosenChallenge(chosen);
      audioPlayer.playCardReveal();

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#E9C987', '#F3D9A0', '#6D1629']
      });
    }, 1900);
  };

  // Cálculo da posição de cada participante no círculo da arena
  const radius = 100; // raio da roda em px
  const center = 130; // centro x e y

  return (
    <div className="space-y-4"> {/* Barra de Topo do Jogo da Garrafa */}
      <div className="bg-[#1D050B] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between text-xs font-cinzel"> <div className="flex items-center gap-1.5">  <span className="text-[#F3D9A0] font-bold"> RODA DA GARRAFA ({gameMode.toUpperCase()})
          </span> <span className="text-[11px] text-[#E9C987]/80 bg-[#130308] px-2 py-1 rounded-full border border-[#E9C987]/20 whitespace-nowrap">{deckRemaining !== null ? `${deckRemaining} de ${bottlePool.length}` : `${bottlePool.length}`} no baralho</span> </div> <button
          onClick={() => setIsOrganizingWheel(!isOrganizingWheel)}
          className="flex items-center gap-1 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] px-2.5 py-1 rounded-lg text-[10px] font-bold transition shadow border border-[#E9C987]/40" > <Users className="w-3 h-3" /> {isOrganizingWheel ? 'Fechar Roda' : ' Fazer / Organizar Roda'}
        </button> </div> <ComoJogarBox
        id="garrafa"
        title="Roda da Garrafa" steps={[
          'Toque em "Girar Garrafa" para sortear quem recebe e quem faz o desafio.',
          'Se cumprir, toque em "Cumpriram" para somar pontos no placar.',
          'A dois é Duelo: quem cumprir 3 primeiro fecha e ganha bônus; sequência sobe o nível.',
          'Não quer cumprir? Sem pressão: "Beber" vira revanche com prenda leve sorteada, ou "Pular".' ]}
      />
      {aDois && (
        <div className="bg-[#2C0812]/95 border border-[#E9C987]/40 rounded-xl px-3 py-2.5 text-xs text-[#F3D9A0] font-serif space-y-1">
          <p className="font-cinzel font-bold text-[11px] tracking-wide">
            DUELO A DOIS — {duelWins}/3 cumpridos • sequência {streak} • clima até N{Math.min(levelCap, 1 + Math.floor(streak / 2))}
          </p>
          <p className="text-[#FDF1EC]/80">
            Cumpram 3 desafios pra fechar o duelo (+30 de bônus, 1x por dia). A sequência sobe o nível;
            quem bebe ganha revanche: comanda o próximo giro.
            {!isVip && levelCap < 3 && (
              <> O nível 3 é VIP.{' '}
                <button type="button" onClick={() => onOpenVipModal?.()} className="underline font-bold text-[#F3D9A0]">
                  Desbloquear
                </button>
              </>
            )}
          </p>
          {revengeId && (
            <p className="font-bold">
              Revanche de {wheelParticipants.find((p) => p.id === revengeId)?.name}: comanda o próximo giro.
            </p>
          )}
          {activePrenda && <p>Prenda de quem bebeu: {activePrenda}</p>}
          {duelWon && (
            <div className="pt-1 space-y-2">
              <p className="font-cinzel font-bold">DUELO FECHADO! Vocês cumpriram os 3.</p>
              <button
                type="button"
                onClick={() => { setDuelWins(0); setStreak(0); setDuelWon(false); setActivePrenda(null); }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black font-cinzel font-bold text-[11px]"
              >
                Novo duelo
              </button>
            </div>
          )}
        </div>
      )}
      {/* Painel Expansível de Organização da Roda de Jogadores */}
      {isOrganizingWheel && (
        <div className="card-pergaminho p-4 border-2 border-[#E9C987] rounded-xl space-y-3 shadow-xl animate-fadeIn"> <div className="flex items-center justify-between border-b border-[#E9C987]/40 pb-2"> <div> <h4 className="font-cinzel text-xs font-bold text-[#38101C] flex items-center gap-1"> <Users className="w-3.5 h-3.5 text-[#6D1629]" /> LUGARES NA RODA
              </h4> <p className="text-[10px] text-[#6D3542]"> Defina a ordem em que os jogadores estão sentados em círculo.
              </p> </div> <button
              onClick={shuffleWheel}
              className="flex items-center gap-1 text-[10px] bg-[#EEDCAE] hover:bg-[#E2CEAA] text-[#38101C] px-2 py-1 rounded border border-[#E9C987]/40 font-bold" title="Embaralhar lugares na roda" > <Shuffle className="w-3 h-3" /> Embaralhar
            </button> </div> <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1"> {wheelParticipants.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-[#FFFAF0] p-2 rounded-lg border border-[#E9C987]/40 text-xs text-[#38101C]" > <div className="flex items-center gap-2"> <span className="w-5 h-5 rounded-full bg-[#6D1629] text-white flex items-center justify-center text-[10px] font-bold font-cinzel"> {idx + 1}
                  </span> <span className="font-bold">{p.name}</span> <span className="text-[9px] text-[#6D1629] bg-[#6D1629]/10 px-1.5 py-0.2 rounded font-sans"> {p.gender.replace('_', ' ')}
                  </span> </div> <div className="flex items-center gap-1"> <button
                    disabled={idx === 0}
                    onClick={() => moveParticipant(idx, 'up')}
                    className="p-1 rounded bg-[#EEDCAE] hover:bg-[#E9C987] disabled:opacity-30 text-[#38101C]" title="Mover no sentido anti-horário" > ↑
                  </button> <button
                    disabled={idx === wheelParticipants.length - 1}
                    onClick={() => moveParticipant(idx, 'down')}
                    className="p-1 rounded bg-[#EEDCAE] hover:bg-[#E9C987] disabled:opacity-30 text-[#38101C]" title="Mover no sentido horário" > ↓
                  </button> </div> </div> ))}
          </div> <button
            onClick={() => setIsOrganizingWheel(false)}
            className="w-full py-2 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-xs rounded-lg shadow hover:brightness-110 transition" > Confirmar Lugares e Voltar para a Garrafa
          </button> </div> )}

      {/* Arena Circular da Garrafa com os Jogadores em Volta */}
      <div className="card-pergaminho p-4 border-2 border-[#E9C987]/60 text-center relative overflow-hidden shadow-2xl"> <div className="relative w-[276px] h-[276px] mx-auto my-1 flex items-center justify-center"> {/* Mesa / Medalhão Dourado de Luxo da Roda */}
          <div className="absolute inset-3 rounded-full bg-[radial-gradient(circle_at_center,_#3A0611_0%,_#1C0207_62%,_#110104_100%)] border-2 border-[#E9C987]/65 shadow-[inset_0_0_28px_rgba(0,0,0,0.85),0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-center pointer-events-none"> <div className="absolute inset-2.5 rounded-full border border-dashed border-[#E9C987]/30" /> <div className="w-14 h-14 rounded-full border border-[#E9C987]/25 bg-[#2A040B]/70" /> </div> {/* Renderização Polar dos Participantes na Roda */}
          {wheelParticipants.map((p, idx) => {
            const angleDeg = (idx * (360 / wheelParticipants.length)) - 90;
            const angleRad = (angleDeg * Math.PI) / 180;
            const left = center + radius * Math.cos(angleRad);
            const top = center + radius * Math.sin(angleRad);

            const isTarget = activeTarget?.id === p.id;
            const isAuthor = activeAuthor?.id === p.id;

            return (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  left: `${left}px`,
                  top: `${top}px`,
                  transform: 'translate(-50%, -50%)' }}
                className={`transition-all duration-300 z-20 flex flex-col items-center ${
                  isTarget ? 'scale-115' : isAuthor ? 'scale-110' : 'scale-100' }`}
              > <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-cinzel font-bold shadow-md transition-all ${
                    isTarget
                      ? 'bg-gradient-to-tr from-yellow-400 to-amber-200 text-black border-2 border-yellow-300 ring-4 ring-yellow-400/50 animate-bounce' : isAuthor
                      ? 'bg-gradient-to-tr from-[#6D1629] to-[#B2334D] text-[#F3D9A0] border-2 border-[#E9C987] ring-3 ring-[#6D1629]/50' : 'bg-[#38101C] text-[#FDF1EC] border border-[#E9C987]/50' }`}
                  title={p.name}
                > {p.name.substring(0, 2).toUpperCase()}
                </div> <span
                  className={`text-[9px] font-cinzel font-bold px-1.5 py-0.2 rounded-full mt-0.5 whitespace-nowrap shadow-sm ${
                    isTarget
                      ? 'bg-yellow-400 text-black font-extrabold' : isAuthor
                      ? 'bg-[#6D1629] text-white' : 'bg-[#FAF4E6]/90 text-[#38101C] border border-[#E9C987]/30' }`}
                > {p.name.split(' ')[0]}
                </span> {isTarget && (
                  <span className="text-[8px] font-bold text-amber-700 bg-yellow-200 px-1 rounded-sm mt-0.5 shadow"> Gargalo
                  </span> )}
                {isAuthor && (
                  <span className="text-[8px] font-bold text-white bg-[#6D1629] px-1 rounded-sm mt-0.5 shadow"> Fundo
                  </span> )}
              </div> );
          })}

          {/* Garrafa de Champanhe Modelada em SVG Realista */}
          <div
            onClick={handleSpinBottle}
            style={{
              transform: `rotate(${bottleAngle}deg)`,
              transition: isSpinning
                ? 'transform 1.9s cubic-bezier(0.12, 0.9, 0.22, 1)' : 'none' }}
            className="w-16 h-40 cursor-pointer flex items-center justify-center z-10 select-none hover:scale-105 active:scale-95 transition-transform" title="Clique para Girar a Garrafa" > <svg
              viewBox="0 0 80 200" className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)]" aria-label="Garrafa Giratória Kama" > <defs> {/* Vidro escuro de champanhe/vinho com reflexo */}
                <linearGradient id="bottleGlass" x1="0%" y1="0%" x2="100%" y2="0%"> <stop offset="0%" stopColor="#0A1F14" /> <stop offset="22%" stopColor="#19442D" /> <stop offset="42%" stopColor="#0E2B1C" /> <stop offset="78%" stopColor="#07170F" /> <stop offset="100%" stopColor="#1B3E2B" /> </linearGradient> {/* Cápsula dourada do gargalo */}
                <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="0%"> <stop offset="0%" stopColor="#8A6212" /> <stop offset="30%" stopColor="#F3D9A0" /> <stop offset="55%" stopColor="#E9C987" /> <stop offset="85%" stopColor="#8C6211" /> <stop offset="100%" stopColor="#F5D061" /> </linearGradient> {/* Rótulo pergaminho dourado */}
                <linearGradient id="labelParchment" x1="0%" y1="0%" x2="0%" y2="100%"> <stop offset="0%" stopColor="#FFF5D6" /> <stop offset="50%" stopColor="#EAD29E" /> <stop offset="100%" stopColor="#C9A24B" /> </linearGradient> {/* Reflexo especular do vidro */}
                <linearGradient id="glassShine" x1="0%" y1="0%" x2="0%" y2="100%"> <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" /> <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.22" /> <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" /> </linearGradient> </defs> {/* Rolha / Topo Carmesim Indicador do Gargalo */}
              <rect x="33" y="4" width="14" height="8" rx="3" fill="#9C2740" stroke="#F3D9A0" strokeWidth="1" /> <ellipse cx="40" cy="6" rx="5.5" ry="1.8" fill="#F3D9A0" opacity="0.85" /> {/* Gargalo com Folha Dourada */}
              <path
                d="M33 11 L47 11 L49 52 L31 52 Z" fill="url(#goldFoil)" stroke="#6E4B0A" strokeWidth="0.8" /> {/* Anel de Pescoço */}
              <rect x="30.5" y="49" width="19" height="4.5" rx="2" fill="#6D1629" stroke="#F3D9A0" strokeWidth="0.9" /> {/* Corpo da Garrafa (Ombros suaves + cilindro + base grossa) */}
              <path
                d="M31 53 C30 66 17 75 17 95 L17 182 C17 190 22 195 30 195 L50 195 C58 195 63 190 63 182 L63 95 C63 75 50 66 49 53 Z" fill="url(#bottleGlass)" stroke="#E9C987" strokeOpacity="0.55" strokeWidth="1.2" /> {/* Base de Vidro Espessa (Punt) */}
              <path
                d="M20 183 C20 190 25 193 40 193 C55 193 60 190 60 183 C54 187 26 187 20 183 Z" fill="#050F0A" opacity="0.8" /> {/* Reflexo de Luz Esquerdo (Efeito 3D de vidro real) */}
              <path
                d="M23 94 C23 80 32 71 34 57 L36.5 57 C34.5 72 26.5 81 26.5 95 L26.5 178 C26.5 181 24 182 23 178 Z" fill="url(#glassShine)" /> {/* Brilho Fino na Borda Direita */}
              <path
                d="M58 96 L58 176" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" /> {/* Rótulo Central de Luxo KAMA */}
              <rect
                x="21" y="102" width="38" height="56" rx="6" fill="url(#labelParchment)" stroke="#6D1629" strokeWidth="1.6" /> <rect
                x="23.5" y="104.5" width="33" height="51" rx="4" fill="none" stroke="#8A6212" strokeWidth="0.7" /> {/* Coroa minimalista no rótulo */}
              <path
                d="M34 115 L36.5 110 L40 113.5 L43.5 110 L46 115 Z" fill="#6D1629" /> <text
                x="40" y="131" textAnchor="middle" fill="#38101C" fontSize="10.5" fontWeight="bold" fontFamily="Georgia, serif" letterSpacing="1.2" > KAMA
              </text> <line x1="28" y1="136" x2="52" y2="136" stroke="#6D1629" strokeWidth="0.8" /> <text
                x="40" y="147" textAnchor="middle" fill="#6D3542" fontSize="6.5" fontWeight="bold" fontFamily="sans-serif" letterSpacing="1" > +18 VIP
              </text> </svg> </div> </div> {/* Botão de Giro Principal */}
        <div className="mt-2"> <button
            onClick={handleSpinBottle}
            disabled={isSpinning}
            className="px-6 py-2.5 bg-gradient-to-r from-[#6D1629] via-[#B2334D] to-[#6D1629] text-white font-cinzel font-bold text-xs rounded-full shadow-lg hover:brightness-110 active:scale-95 transition disabled:opacity-50 border border-[#E9C987]/50" > {isSpinning ? ' A Garrafa está girando...' : ' Toque para Girar a Garrafa'}
          </button> </div> {/* Resultado: Card da Garrafa com Ação Real */}
        {activeTarget && activeAuthor && chosenChallenge && (
          <div className="mt-4 p-4 bg-[#FAF4E6] border-2 border-[#E9C987] rounded-xl text-left space-y-2.5 shadow-lg animate-fadeIn"> <div className="flex items-center justify-between border-b border-[#E9C987]/40 pb-1.5"> <span className="font-cinzel text-xs font-bold text-[#6D1629] flex items-center gap-1"> <Sparkles className="w-3.5 h-3.5 text-[#E9C987]" /> A GARRAFA PAROU:
              </span> <span className="text-[10px] bg-[#6D1629] text-white px-2 py-0.5 rounded-full font-bold"> +{chosenChallenge.points} pts
              </span> </div> <div className="grid grid-cols-2 gap-2 text-xs"> <div className="bg-[#EEDCAE] p-2 rounded-lg border border-[#E9C987]/30"> <span className="text-[10px] font-bold text-[#6D1629] block font-cinzel"> FUNDO (QUEM COMANDA):
                </span> <strong className="text-[#38101C] font-cinzel text-sm"> {activeAuthor.name}
                </strong> </div> <div className="bg-yellow-200/80 p-2 rounded-lg border border-yellow-400/50"> <span className="text-[10px] font-bold text-amber-800 block font-cinzel"> GARGALO (QUEM RECEBE):
                </span> <strong className="text-[#38101C] font-cinzel text-sm"> {activeTarget.name}
                </strong> </div> </div> <div className="bg-[#FBF4E4] p-3 rounded-lg border border-[#E9C987]/40"> <span className="text-[10px] uppercase font-cinzel font-bold text-[#6D1629] block mb-1"> DESAFIO DA GARRAFA:
              </span> <p className="font-serif text-sm text-[#38101C] leading-relaxed italic font-medium"> {injectNames(chosenChallenge.text, activeAuthor, activeTarget)}
              </p> </div> <div className="grid grid-cols-3 gap-2 pt-1"> <button
                onClick={() => {
                  if (!lockAction()) return;
                  if (activeTarget) {
                    saveStats({
                      ...bottleStats,
                      [activeTarget.id]: {
                        done: (bottleStats[activeTarget.id]?.done || 0) + 1,
                        drinks: bottleStats[activeTarget.id]?.drinks || 0
                      }
                    });
                  }
                  if (claimScored(`garrafa:${chosenChallenge.id}`)) onAddScore(chosenChallenge.points);
                  if (aDois) {
                    const nextStreak = streak + 1;
                    const nextWins = duelWins + 1;
                    setStreak(nextStreak);
                    setDuelWins(nextWins);
                    setRevengeId(null);
                    if (nextWins >= 3) {
                      setDuelWon(true);
                      // Bônus de fechar o duelo: 1x por dia, sem farm.
                      const today = new Date().toISOString().slice(0, 10);
                      try {
                        if (localStorage.getItem('kama_garrafa_duelo_bonus') !== today) {
                          localStorage.setItem('kama_garrafa_duelo_bonus', today);
                          onAddScore(30);
                        }
                      } catch { /* anônima: sem bônus persistido */ }
                    }
                  }
                  onAdvanceRound?.();
                  audioPlayer.playSuccessChime();
                  setActiveTarget(null);
                  setActiveAuthor(null);
                  setChosenChallenge(null);
                  confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
                }}
                className="py-2.5 px-2 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-[11px] rounded-xl shadow transition hover:brightness-110 flex items-center justify-center gap-1" > <CheckCircle className="w-3.5 h-3.5 shrink-0" /> <span>Cumpriram {hasScored(`garrafa:${chosenChallenge.id}`) ? '(já pontuou)' : `(+${chosenChallenge.points})`}</span> </button> <button
                onClick={() => {
                  if (!lockAction()) return;
                  audioPlayer.playDrinkAlert();
                  if (activeTarget) {
                    saveStats({
                      ...bottleStats,
                      [activeTarget.id]: {
                        done: bottleStats[activeTarget.id]?.done || 0,
                        drinks: (bottleStats[activeTarget.id]?.drinks || 0) + 1
                      }
                    });
                    if (aDois) {
                      setStreak(0);
                      setRevengeId(activeTarget.id);
                      const prendas = [...(INITIAL_PRENDAS[gameMode] || []), ...(EXTRA6_PRENDAS[gameMode] || []).map((x) => x.text)];
                      if (prendas.length > 0) {
                        setActivePrenda(prendas[Math.floor(Math.random() * prendas.length)]);
                      }
                    }
                  }
                  setActiveTarget(null);
                  setActiveAuthor(null);
                  setChosenChallenge(null);
                }}
                className="py-2.5 px-2 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] font-cinzel font-bold text-[11px] rounded-xl shadow transition flex items-center justify-center gap-1" title={chosenChallenge.refusalOption || 'Beber 1 gole'}
              > <span> Beber</span> </button> <button
                onClick={() => {
                  audioPlayer.playClick();
                  if (aDois) setStreak(0);
                  setActiveTarget(null);
                  setActiveAuthor(null);
                  setChosenChallenge(null);
                }}
                className="py-2.5 px-2 bg-[#38101C] hover:bg-[#45111B] text-[#FDF1EC] font-cinzel font-bold text-[11px] rounded-xl border border-[#E9C987]/35 transition flex items-center justify-center gap-1" > <span>Pular</span> </button> </div> <button
              onClick={() => {
                banId(`garrafa-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, chosenChallenge.id);
                audioPlayer.playClick();
                setActiveTarget(null);
                setActiveAuthor(null);
                setChosenChallenge(null);
              }}
              className="text-[11px] font-cinzel font-bold text-[#6D3542] underline underline-offset-2" title="Tirar este desafio do baralho, sem punição" > Não curtimos este desafio (tirar do baralho)
            </button> </div> )}

        {/* Mini Placar da Garrafa (Cumpridos e Bebidas) */}
        {Object.keys(bottleStats).length > 0 && (
          <div className="mt-4 bg-[#1D050B]/95 border border-[#E9C987]/35 rounded-xl p-3 text-left space-y-2"> <div className="text-[11px] font-cinzel font-bold text-[#F3D9A0]"> PLACAR DA GARRAFA
            </div> <div className="flex flex-wrap gap-1.5"> {wheelParticipants
                .filter((p) => bottleStats[p.id])
                .map((p) => {
                  const st = bottleStats[p.id];
                  return (
                    <span
                      key={p.id}
                      className="text-[11px] bg-[#2C0812] border border-[#E9C987]/30 text-[#FDF1EC] px-2.5 py-1 rounded-lg" > <strong className="text-[#F3D9A0]">{p.name.split(' ')[0]}</strong>:  {st.done} •  {st.drinks}
                    </span> );
                })}
            </div> </div> )}
      </div> </div> );
};
