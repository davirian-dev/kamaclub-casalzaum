import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Participant, Challenge, GameMode } from '../types';
import { RotateCw, Users, CheckCircle, ArrowUpDown, Shuffle, Sparkles, X } from 'lucide-react';
import { injectNames, canParticipantsInteract } from '../utils/pronouns';
import { audioPlayer } from '../utils/audio';
import { ComoJogarBox } from './ComoJogarBox';
import { drawFromBag, banId } from '../utils/deck';
import confetti from 'canvas-confetti';

interface GarrafaViewProps {
  participants: Participant[];
  challenges: Challenge[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onGoToSetup?: () => void;
  onAdvanceRound?: () => void;
}

export const GarrafaView: React.FC<GarrafaViewProps> = ({
  participants: initialParticipants,
  challenges,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onGoToSetup,
  onAdvanceRound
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
  const [bottleStats, setBottleStats] = useState<Record<string, { done: number; drinks: number }>>({});
  const spinTimerRef = useRef<number | null>(null);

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
      <div className="card-pergaminho p-6 border-2 border-[#D4AF37]/60 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-[#8A0E26]/20 border border-[#D4AF37] flex items-center justify-center text-3xl">
          🍾
        </div>
        <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
          JOGO DA GARRAFA PRECISA DE UMA RODA
        </h2>
        <p className="text-xs text-[#5C2B1D] font-serif leading-relaxed">
          Para girar a garrafa, configure pelo menos 2 participantes na Roda para que a garrafa possa apontar para quem vai cumprir e quem vai comandar a ação!
        </p>
        {onGoToSetup && (
          <button
            onClick={onGoToSetup}
            className="w-full py-3 bg-[#8A0E26] hover:bg-[#A31230] text-white font-cinzel font-bold text-xs rounded-xl shadow transition"
          >
            Configurar Jogadores Agora
          </button>
        )}
      </div>
    );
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
    const compatibleAuthors = wheelParticipants.filter((p) =>
      canParticipantsInteract(p, target, gameMode)
    );
    const fallbackPool =
      compatibleAuthors.length > 0
        ? compatibleAuthors
        : wheelParticipants.filter((_, idx) => idx !== targetIndex);
    const authorId = drawFromBag(
      `garrafa-autor-${target.id}-${fallbackPool.map((p) => p.id).join('-')}`,
      fallbackPool.map((p) => p.id)
    );
    const author = fallbackPool.find((p) => p.id === authorId) || target;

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

      // Pega desafios do tipo garrafa ou desafio correspondente ao modo
      const bottleChallenges = challenges.filter(
        (c) =>
          c.mode === gameMode &&
          (c.type === 'garrafa' || c.type === 'desafio') &&
          !(hideLgbt && c.isLiberalOrLgbt)
      );
      const chosenId = drawFromBag(
        `garrafa-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`,
        bottleChallenges.map((c) => c.id),
        { avoidId: chosenChallenge?.id }
      );
      const chosen =
        bottleChallenges.find((c) => c.id === chosenId) || challenges[0];
      setChosenChallenge(chosen);
      audioPlayer.playCardReveal();

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#FFDF78', '#8A0E26']
      });
    }, 1900);
  };

  // Cálculo da posição de cada participante no círculo da arena
  const radius = 100; // raio da roda em px
  const center = 130; // centro x e y

  return (
    <div className="space-y-4">
      {/* Barra de Topo do Jogo da Garrafa */}
      <div className="bg-[#1C0307] p-2.5 rounded-xl border border-[#D4AF37]/40 flex items-center justify-between text-xs font-cinzel">
        <div className="flex items-center gap-1.5">
          <span className="text-base">🍾</span>
          <span className="text-[#FFDF78] font-bold">
            RODA DA GARRAFA ({gameMode.toUpperCase()})
          </span>
        </div>

        <button
          onClick={() => setIsOrganizingWheel(!isOrganizingWheel)}
          className="flex items-center gap-1 bg-[#8A0E26] hover:bg-[#A31230] text-[#FFDF78] px-2.5 py-1 rounded-lg text-[10px] font-bold transition shadow border border-[#D4AF37]/40"
        >
          <Users className="w-3 h-3" />
          {isOrganizingWheel ? 'Fechar Roda' : '👥 Fazer / Organizar Roda'}
        </button>
      </div>

      <ComoJogarBox
        title="Roda da Garrafa"
        steps={[
          'Toque em "Girar Garrafa" para sortear quem recebe e quem faz o desafio.',
          'Se cumprir, toque em "Cumpriram" para somar pontos no placar.',
          'Não quer cumprir? Sem pressão: escolha "Beber" (1 gole) ou "Pular".'
        ]}
      />

      {/* Painel Expansível de Organização da Roda de Jogadores */}
      {isOrganizingWheel && (
        <div className="card-pergaminho p-4 border-2 border-[#D4AF37] rounded-xl space-y-3 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#D4AF37]/40 pb-2">
            <div>
              <h4 className="font-cinzel text-xs font-bold text-[#2E0B12] flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#8A0E26]" /> LUGARES NA RODA
              </h4>
              <p className="text-[10px] text-[#5C2B1D]">
                Defina a ordem em que os jogadores estão sentados em círculo.
              </p>
            </div>
            <button
              onClick={shuffleWheel}
              className="flex items-center gap-1 text-[10px] bg-[#EEDBB7] hover:bg-[#E2CEAA] text-[#2E0B12] px-2 py-1 rounded border border-[#D4AF37]/40 font-bold"
              title="Embaralhar lugares na roda"
            >
              <Shuffle className="w-3 h-3" /> Embaralhar
            </button>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {wheelParticipants.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between bg-[#FCF8EE] p-2 rounded-lg border border-[#D4AF37]/40 text-xs text-[#2E0B12]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#8A0E26] text-white flex items-center justify-center text-[10px] font-bold font-cinzel">
                    {idx + 1}
                  </span>
                  <span className="font-bold">{p.name}</span>
                  <span className="text-[9px] text-[#8A0E26] bg-[#8A0E26]/10 px-1.5 py-0.2 rounded font-sans">
                    {p.gender.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    disabled={idx === 0}
                    onClick={() => moveParticipant(idx, 'up')}
                    className="p-1 rounded bg-[#EEDBB7] hover:bg-[#D4AF37] disabled:opacity-30 text-[#2E0B12]"
                    title="Mover no sentido anti-horário"
                  >
                    ↑
                  </button>
                  <button
                    disabled={idx === wheelParticipants.length - 1}
                    onClick={() => moveParticipant(idx, 'down')}
                    className="p-1 rounded bg-[#EEDBB7] hover:bg-[#D4AF37] disabled:opacity-30 text-[#2E0B12]"
                    title="Mover no sentido horário"
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setIsOrganizingWheel(false)}
            className="w-full py-2 bg-gradient-to-r from-[#D4AF37] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-xs rounded-lg shadow hover:brightness-110 transition"
          >
            Confirmar Lugares e Voltar para a Garrafa
          </button>
        </div>
      )}

      {/* Arena Circular da Garrafa com os Jogadores em Volta */}
      <div className="card-pergaminho p-4 border-2 border-[#D4AF37]/60 text-center relative overflow-hidden shadow-2xl">
        <div className="relative w-[276px] h-[276px] mx-auto my-1 flex items-center justify-center">
          {/* Mesa / Medalhão Dourado de Luxo da Roda */}
          <div className="absolute inset-3 rounded-full bg-[radial-gradient(circle_at_center,_#3A0611_0%,_#1C0207_62%,_#110104_100%)] border-2 border-[#D4AF37]/65 shadow-[inset_0_0_28px_rgba(0,0,0,0.85),0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-center pointer-events-none">
            <div className="absolute inset-2.5 rounded-full border border-dashed border-[#D4AF37]/30" />
            <div className="w-14 h-14 rounded-full border border-[#D4AF37]/25 bg-[#2A040B]/70" />
          </div>

          {/* Renderização Polar dos Participantes na Roda */}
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
                  transform: 'translate(-50%, -50%)'
                }}
                className={`transition-all duration-300 z-20 flex flex-col items-center ${
                  isTarget ? 'scale-115' : isAuthor ? 'scale-110' : 'scale-100'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-cinzel font-bold shadow-md transition-all ${
                    isTarget
                      ? 'bg-gradient-to-tr from-yellow-400 to-amber-200 text-black border-2 border-yellow-300 ring-4 ring-yellow-400/50 animate-bounce'
                      : isAuthor
                      ? 'bg-gradient-to-tr from-[#8A0E26] to-[#B5173B] text-[#FFDF78] border-2 border-[#D4AF37] ring-3 ring-[#8A0E26]/50'
                      : 'bg-[#2E0B12] text-[#F6EAD2] border border-[#D4AF37]/50'
                  }`}
                  title={p.name}
                >
                  {p.name.substring(0, 2).toUpperCase()}
                </div>

                <span
                  className={`text-[9px] font-cinzel font-bold px-1.5 py-0.2 rounded-full mt-0.5 whitespace-nowrap shadow-sm ${
                    isTarget
                      ? 'bg-yellow-400 text-black font-extrabold'
                      : isAuthor
                      ? 'bg-[#8A0E26] text-white'
                      : 'bg-[#FAF4E6]/90 text-[#2E0B12] border border-[#D4AF37]/30'
                  }`}
                >
                  {p.name.split(' ')[0]}
                </span>

                {isTarget && (
                  <span className="text-[8px] font-bold text-amber-700 bg-yellow-200 px-1 rounded-sm mt-0.5 shadow">
                    🎯 Gargalo
                  </span>
                )}
                {isAuthor && (
                  <span className="text-[8px] font-bold text-white bg-[#8A0E26] px-1 rounded-sm mt-0.5 shadow">
                    🔄 Fundo
                  </span>
                )}
              </div>
            );
          })}

          {/* Garrafa de Champanhe Modelada em SVG Realista */}
          <div
            onClick={handleSpinBottle}
            style={{
              transform: `rotate(${bottleAngle}deg)`,
              transition: isSpinning
                ? 'transform 1.9s cubic-bezier(0.12, 0.9, 0.22, 1)'
                : 'none'
            }}
            className="w-16 h-40 cursor-pointer flex items-center justify-center z-10 select-none hover:scale-105 active:scale-95 transition-transform"
            title="Clique para Girar a Garrafa"
          >
            <svg
              viewBox="0 0 80 200"
              className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.75)]"
              aria-label="Garrafa Giratória Kama"
            >
              <defs>
                {/* Vidro escuro de champanhe/vinho com reflexo */}
                <linearGradient id="bottleGlass" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0A1F14" />
                  <stop offset="22%" stopColor="#19442D" />
                  <stop offset="42%" stopColor="#0E2B1C" />
                  <stop offset="78%" stopColor="#07170F" />
                  <stop offset="100%" stopColor="#1B3E2B" />
                </linearGradient>
                {/* Cápsula dourada do gargalo */}
                <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8A6212" />
                  <stop offset="30%" stopColor="#FFDF78" />
                  <stop offset="55%" stopColor="#D4AF37" />
                  <stop offset="85%" stopColor="#8C6211" />
                  <stop offset="100%" stopColor="#F5D061" />
                </linearGradient>
                {/* Rótulo pergaminho dourado */}
                <linearGradient id="labelParchment" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFF5D6" />
                  <stop offset="50%" stopColor="#EAD29E" />
                  <stop offset="100%" stopColor="#C9A24B" />
                </linearGradient>
                {/* Reflexo especular do vidro */}
                <linearGradient id="glassShine" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
                </linearGradient>
              </defs>

              {/* Rolha / Topo Carmesim Indicador do Gargalo */}
              <rect x="33" y="4" width="14" height="8" rx="3" fill="#A31230" stroke="#FFDF78" strokeWidth="1" />
              <ellipse cx="40" cy="6" rx="5.5" ry="1.8" fill="#FFDF78" opacity="0.85" />

              {/* Gargalo com Folha Dourada */}
              <path
                d="M33 11 L47 11 L49 52 L31 52 Z"
                fill="url(#goldFoil)"
                stroke="#6E4B0A"
                strokeWidth="0.8"
              />
              {/* Anel de Pescoço */}
              <rect x="30.5" y="49" width="19" height="4.5" rx="2" fill="#8A0E26" stroke="#FFDF78" strokeWidth="0.9" />

              {/* Corpo da Garrafa (Ombros suaves + cilindro + base grossa) */}
              <path
                d="M31 53 C30 66 17 75 17 95 L17 182 C17 190 22 195 30 195 L50 195 C58 195 63 190 63 182 L63 95 C63 75 50 66 49 53 Z"
                fill="url(#bottleGlass)"
                stroke="#D4AF37"
                strokeOpacity="0.55"
                strokeWidth="1.2"
              />

              {/* Base de Vidro Espessa (Punt) */}
              <path
                d="M20 183 C20 190 25 193 40 193 C55 193 60 190 60 183 C54 187 26 187 20 183 Z"
                fill="#050F0A"
                opacity="0.8"
              />

              {/* Reflexo de Luz Esquerdo (Efeito 3D de vidro real) */}
              <path
                d="M23 94 C23 80 32 71 34 57 L36.5 57 C34.5 72 26.5 81 26.5 95 L26.5 178 C26.5 181 24 182 23 178 Z"
                fill="url(#glassShine)"
              />
              {/* Brilho Fino na Borda Direita */}
              <path
                d="M58 96 L58 176"
                stroke="#FFFFFF"
                strokeOpacity="0.18"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Rótulo Central de Luxo KAMA */}
              <rect
                x="21"
                y="102"
                width="38"
                height="56"
                rx="6"
                fill="url(#labelParchment)"
                stroke="#8A0E26"
                strokeWidth="1.6"
              />
              <rect
                x="23.5"
                y="104.5"
                width="33"
                height="51"
                rx="4"
                fill="none"
                stroke="#8A6212"
                strokeWidth="0.7"
              />
              {/* Coroa minimalista no rótulo */}
              <path
                d="M34 115 L36.5 110 L40 113.5 L43.5 110 L46 115 Z"
                fill="#8A0E26"
              />
              <text
                x="40"
                y="131"
                textAnchor="middle"
                fill="#2E0B12"
                fontSize="10.5"
                fontWeight="bold"
                fontFamily="Georgia, serif"
                letterSpacing="1.2"
              >
                KAMA
              </text>
              <line x1="28" y1="136" x2="52" y2="136" stroke="#8A0E26" strokeWidth="0.8" />
              <text
                x="40"
                y="147"
                textAnchor="middle"
                fill="#5C2B1D"
                fontSize="6.5"
                fontWeight="bold"
                fontFamily="sans-serif"
                letterSpacing="1"
              >
                +18 VIP
              </text>
            </svg>
          </div>
        </div>

        {/* Botão de Giro Principal */}
        <div className="mt-2">
          <button
            onClick={handleSpinBottle}
            disabled={isSpinning}
            className="px-6 py-2.5 bg-gradient-to-r from-[#8A0E26] via-[#B5173B] to-[#8A0E26] text-white font-cinzel font-bold text-xs rounded-full shadow-lg hover:brightness-110 active:scale-95 transition disabled:opacity-50 border border-[#D4AF37]/50"
          >
            {isSpinning ? '🍾 A Garrafa está girando...' : '🍾 Toque para Girar a Garrafa'}
          </button>
        </div>

        {/* Resultado: Card da Garrafa com Ação Real */}
        {activeTarget && activeAuthor && chosenChallenge && (
          <div className="mt-4 p-4 bg-[#FAF4E6] border-2 border-[#D4AF37] rounded-xl text-left space-y-2.5 shadow-lg animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#D4AF37]/40 pb-1.5">
              <span className="font-cinzel text-xs font-bold text-[#8A0E26] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" /> A GARRAFA PAROU:
              </span>
              <span className="text-[10px] bg-[#8A0E26] text-white px-2 py-0.5 rounded-full font-bold">
                +{chosenChallenge.points} pts
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#EEDBB7] p-2 rounded-lg border border-[#D4AF37]/30">
                <span className="text-[10px] font-bold text-[#8A0E26] block font-cinzel">
                  🔄 FUNDO (QUEM COMANDA):
                </span>
                <strong className="text-[#2E0B12] font-cinzel text-sm">
                  {activeAuthor.name}
                </strong>
              </div>

              <div className="bg-yellow-200/80 p-2 rounded-lg border border-yellow-400/50">
                <span className="text-[10px] font-bold text-amber-800 block font-cinzel">
                  🎯 GARGALO (QUEM RECEBE):
                </span>
                <strong className="text-[#2E0B12] font-cinzel text-sm">
                  {activeTarget.name}
                </strong>
              </div>
            </div>

            <div className="bg-[#FAF2DF] p-3 rounded-lg border border-[#D4AF37]/40">
              <span className="text-[10px] uppercase font-cinzel font-bold text-[#8A0E26] block mb-1">
                DESAFIO DA GARRAFA:
              </span>
              <p className="font-serif text-sm text-[#2E0B12] leading-relaxed italic font-medium">
                {injectNames(chosenChallenge.text, activeAuthor, activeTarget)}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => {
                  if (activeTarget) {
                    setBottleStats((prev) => ({
                      ...prev,
                      [activeTarget.id]: {
                        done: (prev[activeTarget.id]?.done || 0) + 1,
                        drinks: prev[activeTarget.id]?.drinks || 0
                      }
                    }));
                  }
                  onAddScore(chosenChallenge.points);
                  onAdvanceRound?.();
                  audioPlayer.playSuccessChime();
                  setActiveTarget(null);
                  setActiveAuthor(null);
                  setChosenChallenge(null);
                  confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
                }}
                className="py-2.5 px-2 bg-gradient-to-r from-[#D4AF37] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-[11px] rounded-xl shadow transition hover:brightness-110 flex items-center justify-center gap-1"
              >
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Cumpriram (+{chosenChallenge.points})</span>
              </button>

              <button
                onClick={() => {
                  audioPlayer.playDrinkAlert();
                  if (activeTarget) {
                    setBottleStats((prev) => ({
                      ...prev,
                      [activeTarget.id]: {
                        done: prev[activeTarget.id]?.done || 0,
                        drinks: (prev[activeTarget.id]?.drinks || 0) + 1
                      }
                    }));
                  }
                  setActiveTarget(null);
                  setActiveAuthor(null);
                  setChosenChallenge(null);
                }}
                className="py-2.5 px-2 bg-[#8A0E26] hover:bg-[#A31230] text-[#FFDF78] font-cinzel font-bold text-[11px] rounded-xl shadow transition flex items-center justify-center gap-1"
                title={chosenChallenge.refusalOption || 'Beber 1 gole'}
              >
                <span>🍺 Beber</span>
              </button>

              <button
                onClick={() => {
                  audioPlayer.playClick();
                  setActiveTarget(null);
                  setActiveAuthor(null);
                  setChosenChallenge(null);
                }}
                className="py-2.5 px-2 bg-[#2E0B12] hover:bg-[#45111B] text-[#F6EAD2] font-cinzel font-bold text-[11px] rounded-xl border border-[#D4AF37]/35 transition flex items-center justify-center gap-1"
              >
                <span>⏭️ Pular</span>
              </button>
            </div>
            <button
              onClick={() => {
                banId(`garrafa-${gameMode}-${hideLgbt ? 'trad' : 'livre'}`, chosenChallenge.id);
                audioPlayer.playClick();
                setActiveTarget(null);
                setActiveAuthor(null);
                setChosenChallenge(null);
              }}
              className="text-[11px] font-cinzel font-bold text-[#5C2B1D] underline underline-offset-2"
              title="Tirar este desafio do baralho, sem punição"
            >
              Não curtimos este desafio (tirar do baralho)
            </button>
          </div>
        )}

        {/* Mini Placar da Garrafa (Cumpridos e Bebidas) */}
        {Object.keys(bottleStats).length > 0 && (
          <div className="mt-4 bg-[#1C0307]/95 border border-[#D4AF37]/35 rounded-xl p-3 text-left space-y-2">
            <div className="text-[11px] font-cinzel font-bold text-[#FFDF78]">
              🏆 PLACAR DA GARRAFA
            </div>
            <div className="flex flex-wrap gap-1.5">
              {wheelParticipants
                .filter((p) => bottleStats[p.id])
                .map((p) => {
                  const st = bottleStats[p.id];
                  return (
                    <span
                      key={p.id}
                      className="text-[11px] bg-[#2A050B] border border-[#D4AF37]/30 text-[#F6EAD2] px-2.5 py-1 rounded-lg"
                    >
                      <strong className="text-[#FFDF78]">{p.name.split(' ')[0]}</strong>: ✅ {st.done} • 🍺 {st.drinks}
                    </span>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
