import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Challenge, Participant, GameMode, MostLikelyCard, PrefereCard } from '../types';
import { Play, Pause, RotateCcw, Beer, Award, CheckCircle, RefreshCw, Flame, Wine, UserPlus, Trash2, SkipForward, ArrowDown, ShieldAlert, HeartHandshake, Dices, Lock } from 'lucide-react';
import { audioPlayer } from '../utils/audio';
import { DadosClimaView } from './DadosClimaView';
import { GarrafaView } from './GarrafaView';
import { EuNuncaView } from './EuNuncaView';
import { MaisProvavelView } from './MaisProvavelView';
import { PrefereView } from './PrefereView';
import { INITIAL_MAIS_PROVAVEL, INITIAL_PREFERE, INITIAL_PRENDAS } from '../data/mockData';
import { injectNames, canParticipantsInteract } from '../utils/pronouns';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck, drawFromBag, shuffle } from '../utils/deck';
import confetti from 'canvas-confetti';

interface GameViewProps {
  challenges: Challenge[];
  participants: Participant[];
  gameMode: GameMode;
  hideLgbt?: boolean;
  onAddScore: (pts: number) => void;
  onUseCoringa: () => boolean; // retorna true se conseguiu usar
  score: number;
  coringas: number;
  roundNumber?: number;
  onChangeRound?: React.Dispatch<React.SetStateAction<number>>;
  onNotify?: (msg: string) => void;
  onGoToSetup?: () => void;
  onResetGame?: () => void;
  isVip?: boolean;
  onOpenVipModal?: () => void;
  customMaisProvavel?: MostLikelyCard[];
  customPrefere?: PrefereCard[];
}

export const GameView: React.FC<GameViewProps> = ({
  challenges,
  participants,
  gameMode,
  hideLgbt = false,
  onAddScore,
  onUseCoringa,
  score,
  coringas,
  roundNumber: externalRoundNumber,
  onChangeRound,
  onNotify,
  onGoToSetup,
  onResetGame,
  isVip = false,
  onOpenVipModal,
  customMaisProvavel = [],
  customPrefere = []
}) => {
  const [timerLeft, setTimerLeft] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeAuthor, setActiveAuthor] = useState<Participant | null>(null);
  const [activeTarget, setActiveTarget] = useState<Participant | null>(null);
  const [selectedSubGame, setSelectedSubGame] = useState<'verdade_desafio' | 'garrafa' | 'eu_nunca' | 'dados_clima' | 'mais_provavel' | 'prefere'>('verdade_desafio');
  const [internalRoundNumber, setInternalRoundNumber] = useState(1);
  const roundNumber = externalRoundNumber ?? internalRoundNumber;
  const setRoundNumber = onChangeRound ?? setInternalRoundNumber;
  const [selectedLevel, setSelectedLevel] = useState<number | 'todos'>('todos');
  const [isSpinningTurn, setIsSpinningTurn] = useState(false);
  const [chosenType, setChosenType] = useState<'verdade' | 'desafio' | null>(null);
  const [isRevealPending, setIsRevealPending] = useState(false);
  const [isSafePauseActive, setIsSafePauseActive] = useState(false);
  const [activePrenda, setActivePrenda] = useState<string | null>(null);
  const spinIntervalRef = useRef<number | null>(null);
  const lastPrendaRef = useRef<string | null>(null);
  const [surprise, setSurprise] = useState<string | null>(null);
  const maisCards = useMemo(
    () => [...INITIAL_MAIS_PROVAVEL, ...customMaisProvavel],
    [customMaisProvavel]
  );
  const prefereCards = useMemo(
    () => [...INITIAL_PREFERE, ...customPrefere],
    [customPrefere]
  );
  const authorQueueRef = useRef<string[]>([]);
  const lastAuthorRef = useRef<string | null>(null);
  const lastTargetRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (spinIntervalRef.current) {
        clearInterval(spinIntervalRef.current);
      }
    };
  }, []);

  // Nível incremental automático (só sobe cumprindo carta, não pulando):
  // Rodadas 1-4: Nível 1 | 5-9: Nível 2 | 10+: Nível 3 (VIP; amigos até N2)
  const rawAutoLevel = roundNumber <= 4 ? 1 : roundNumber <= 9 ? 2 : 3;
  const modeCap = gameMode === 'amigos' ? 2 : 3;
  const autoLevel = Math.min(modeCap, isVip ? rawAutoLevel : Math.min(2, rawAutoLevel));
  const effectiveLevel =
    selectedLevel === 'todos' ? autoLevel : isVip ? selectedLevel : Math.min(2, selectedLevel);

  // Filtra desafios pelo modo da partida, tipo de sub-jogo e nível incremental
  const baseChallenges = challenges.filter((c) => {
    if (c.mode !== gameMode) return false;
    if (hideLgbt && c.isLiberalOrLgbt) return false;
    if (selectedSubGame === 'eu_nunca') {
      return c.type === 'eu_nunca';
    }
    if (selectedSubGame === 'garrafa') {
      return c.type === 'garrafa';
    }
    // No modo verdade_desafio:
    if (chosenType && c.type !== chosenType) return false;
    if (c.type !== 'verdade' && c.type !== 'desafio') return false;
    return true;
  });

  // Pool cumulativo: nível é teto de intensidade, não gaveta fechada.
  // (Antes era nível exato: esquenta N3 tinha 1 carta e repetia toda rodada.)
  // O baralho ordena suave por nível, então a sessão aquece aos poucos
  // e só repete depois de esgotar o pool inteiro.
  const levelFilteredChallenges =
    selectedSubGame === 'verdade_desafio'
      ? baseChallenges.filter((c) => c.level <= effectiveLevel)
      : baseChallenges;

  const availableChallenges =
    levelFilteredChallenges.length > 0 ? levelFilteredChallenges : baseChallenges;

  const vdPool = useMemo(
    () => (chosenType ? availableChallenges : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chosenType, gameMode, hideLgbt, effectiveLevel, challenges]
  );
  const deck = useShuffleDeck(
    `vd-${gameMode}-${chosenType ?? 'none'}-${hideLgbt ? 'trad' : 'livre'}`,
    vdPool,
    { order: selectedLevel === 'todos' ? (c) => c.level : undefined }
  );
  const currentChallenge = deck.current || availableChallenges[0] || challenges[0];

  const SURPRISES = [
    '🎲 Carta Surpresa: cumpram olhando nos olhos o tempo todo!',
    '🎲 Carta Surpresa: vale o dobro de pontos se cumprirem sem rir!',
    '🎲 Carta Surpresa: sussurrando, bem pertinho do ouvido!',
    '🎲 Carta Surpresa: em câmera lenta, sem pressa nenhuma!',
    '🎲 Carta Surpresa: antes de começar, um elogio caprichado pra pessoa!',
    '🎲 Carta Surpresa: troquem os papéis na hora de cumprir!',
  ];

  const advanceCard = () => {
    deck.next();
    // evento surpresa raro (~1 em 7) pra quebrar o ritmo igual
    setSurprise(Math.random() < 0.15 ? SURPRISES[Math.floor(Math.random() * SURPRISES.length)] : null);
  };

  // Sorteia quem faz e quem recebe com animação de roleta de nomes
  const spinTurn = () => {
    if (participants.length < 2 || isSpinningTurn) return;
    setIsSpinningTurn(true);
    audioPlayer.playSpin(0.85);
    setChosenType(null); // Reseta a escolha para escolher Verdade ou Desafio
    setIsRevealPending(false);

    if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
    let counter = 0;
    spinIntervalRef.current = window.setInterval(() => {
      const randomAuthor = participants[Math.floor(Math.random() * participants.length)];
      const otherTargets = participants.filter((p) => p.id !== randomAuthor.id);
      const randomTarget = otherTargets[Math.floor(Math.random() * otherTargets.length)] || randomAuthor;
      setActiveAuthor(randomAuthor);
      setActiveTarget(randomTarget);
      counter++;

      if (counter > 9) {
        if (spinIntervalRef.current) {
          clearInterval(spinIntervalRef.current);
          spinIntervalRef.current = null;
        }
        // Sorteio definitivo respeitando orientações
        sortParticipants();
        setIsSpinningTurn(false);
        audioPlayer.playCardReveal();
        confetti({
          particleCount: 35,
          spread: 50,
          origin: { y: 0.4 },
          colors: ['#D4AF37', '#FFDF78', '#8A0E26']
        });
      }
    }, 80);
  };

  // Sorteia quem faz/recebe com rotação: ninguém repete como autor
  // até todo mundo ter jogado (casal alterna a vez automaticamente).
  const sortParticipants = () => {
    if (participants.length === 0) {
      setActiveAuthor(null);
      setActiveTarget(null);
      return;
    }
    if (participants.length === 1) {
      setActiveAuthor(participants[0]);
      setActiveTarget(participants[0]);
      return;
    }
    let queue = authorQueueRef.current.filter((id) =>
      participants.some((p) => p.id === id)
    );
    if (queue.length === 0) {
      queue = shuffle(participants.map((p) => p.id));
      if (queue.length > 1 && queue[0] === lastAuthorRef.current) {
        [queue[0], queue[1]] = [queue[1], queue[0]];
      }
    }
    const authorId = queue.shift()!;
    authorQueueRef.current = queue;
    const author = participants.find((p) => p.id === authorId) || participants[0];
    lastAuthorRef.current = author.id;
    setActiveAuthor(author);

    let possibleTargets = participants.filter((p) =>
      canParticipantsInteract(author, p, gameMode)
    );
    if (possibleTargets.length === 0) {
      possibleTargets = participants.filter((p) => p.id !== author.id);
    }
    // evita o mesmo alvo da rodada anterior quando há alternativa
    const fresh = possibleTargets.filter((p) => p.id !== lastTargetRef.current);
    const pool = fresh.length > 0 ? fresh : possibleTargets;
    const target = pool[Math.floor(Math.random() * pool.length)] || author;
    lastTargetRef.current = target.id;
    setActiveTarget(target);
  };

  const participantIdsKey = participants.map((p) => p.id).join(',');
  useEffect(() => {
    if (chosenType) sortParticipants();
    if (currentChallenge?.timeSeconds) {
      setTimerLeft(currentChallenge.timeSeconds);
    } else {
      setTimerLeft(null);
    }
    setIsTimerRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChallenge?.id, gameMode, participantIdsKey]);

  // Controle do Cronômetro
  useEffect(() => {
    let interval: number | null = null;
    if (isTimerRunning && timerLeft !== null && timerLeft > 0) {
      interval = window.setInterval(() => {
        setTimerLeft((prev) => (prev !== null ? prev - 1 : 0));
      }, 1000);
    } else if (timerLeft === 0) {
      setIsTimerRunning(false);
      // Alerta sonoro e vibração ao terminar o tempo da carta
      audioPlayer.playTimerChime();
      if ('vibrate' in navigator) {
        navigator.vibrate([200, 100, 200]);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerLeft]);

  // Completar desafio
  const handleComplete = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#D4AF37', '#8A0E26', '#FFDF78']
    });
    onAddScore(currentChallenge.points * (surprise?.includes('dobro') ? 2 : 1));
    audioPlayer.playSuccessChime();
    setChosenType(null);
    setIsRevealPending(false);
    setRoundNumber((r) => r + 1);
    advanceCard();
    spinTurn();
  };

  // Recusa / Beber
  const handleRefusal = () => {
    audioPlayer.playDrinkAlert();
    setChosenType(null);
    setIsRevealPending(false);
    advanceCard();
    spinTurn();
  };

  // Prenda sem repetir até esgotar, salvo no aparelho
  const drawNextPrenda = (): string => {
    const modePool = INITIAL_PRENDAS[gameMode] || INITIAL_PRENDAS.esquenta;
    const picked =
      drawFromBag(`prenda-${gameMode}`, modePool, { avoidId: lastPrendaRef.current || undefined }) ||
      modePool[0];
    lastPrendaRef.current = picked;
    return injectNames(picked, activeAuthor, activeTarget);
  };

  const handleOpenPrenda = () => {
    audioPlayer.playCardReveal();
    setIsTimerRunning(false);
    setActivePrenda(drawNextPrenda());
  };

  const handleConfirmPrenda = () => {
    audioPlayer.playSuccessChime();
    setActivePrenda(null);
    setChosenType(null);
    setIsRevealPending(false);
    setRoundNumber((r) => r + 1);
    advanceCard();
    spinTurn();
  };

  // Trocar carta com Coringa
  const handleCoringa = () => {
    const success = onUseCoringa();
    if (success) {
      audioPlayer.playCardReveal();
      advanceCard();
    } else if (coringas <= 0) {
      onNotify?.('Você não tem mais coringas disponíveis nesta partida!');
    } else {
      onNotify?.('Você precisa de 20 pontos para usar um coringa e trocar de carta!');
    }
  };

  // Carta Resgate / Inverter Papéis
  const handleRescueCard = () => {
    if (!activeAuthor || !activeTarget) return;
    audioPlayer.playCardReveal();
    const temp = activeAuthor;
    setActiveAuthor(activeTarget);
    setActiveTarget(temp);
    confetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#FFDF78']
    });
  };

  // Esfriar / Voltar 1 nível imediatamente
  const handleCoolDown = () => {
    audioPlayer.playClick();
    if (effectiveLevel <= 1) {
      onNotify?.('Já está no nível mais leve (N1). Troquei a carta pra vocês.');
      advanceCard();
      return;
    }
    const nextLevel = effectiveLevel - 1;
    setSelectedLevel(nextLevel);
    onNotify?.(`Clima reduzido para o Nível ${nextLevel}.`);
  };

  // Saída Respeitosa / Safe Word / Limite
  const handleSafeExit = () => {
    audioPlayer.playClick();
    setIsTimerRunning(false);
    setIsSafePauseActive(true);
  };

  // Pular desafio sem pontuar
  const handleSkip = () => {
    audioPlayer.playClick();
    setChosenType(null);
    setIsRevealPending(false);
    advanceCard();
    spinTurn();
  };

  // Não curtimos: tira a carta do baralho sem punição nenhuma
  const handleBanCard = () => {
    audioPlayer.playClick();
    setChosenType(null);
    setIsRevealPending(false);
    deck.banCurrent();
    setSurprise(null);
    onNotify?.('Carta fora do baralho. Sem punição, próxima!');
    spinTurn();
  };

  // Se não houver participantes cadastrados ou menos de 2 participantes, exibe tela de convite para cadastrar
  if (participants.length < 2) {
    return (
      <div className="space-y-4 pb-20">
        <div className="card-pergaminho p-6 border-2 border-[#D4AF37]/60 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#8A0E26]/20 border border-[#D4AF37] flex items-center justify-center text-3xl">
            😇🔥
          </div>
          <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
            QUEM VAI JOGAR HOJE?
          </h2>
          <p className="text-xs sm:text-sm text-[#5C2B1D] font-serif leading-relaxed px-2">
            {participants.length === 0
              ? 'Antes de começar a partida, configure os nomes dos participantes na Roda para que as cartas e desafios sejam personalizados com pronomes e regras exatas.'
              : `Você adicionou apenas 1 participante (${participants[0].name}). Adicione pelo menos mais uma pessoa para começar a diversão em dupla ou em grupo!`}
          </p>

          <div className="pt-2">
            <button
              onClick={onGoToSetup}
              className="w-full py-3 bg-gradient-to-r from-[#8A0E26] to-[#B5173B] hover:brightness-110 text-white font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              CONFIGURAR JOGADORES AGORA
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Seletor Rápido de Jogos (6 Abas) */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#1A0206] border border-[#D4AF37]/40 rounded-2xl text-center">
        <button
          onClick={() => { setSelectedSubGame('verdade_desafio'); setChosenType(null); }}
          className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center ${
            selectedSubGame === 'verdade_desafio'
              ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-md border border-[#D4AF37]/50'
              : 'text-[#F6EAD2]/70 hover:text-white'
          }`}
        >
          <span className="text-sm leading-none">😇🔥</span>
          <span className="text-[9px] font-cinzel tracking-tight">V ou D</span>
        </button>

        <button
          onClick={() => { setSelectedSubGame('garrafa'); }}
          className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center ${
            selectedSubGame === 'garrafa'
              ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-md border border-[#D4AF37]/50'
              : 'text-[#F6EAD2]/70 hover:text-white'
          }`}
        >
          <span className="text-sm">🍾</span>
          <span className="text-[9px] font-cinzel tracking-tight">Garrafa</span>
        </button>

        <button
          onClick={() => { setSelectedSubGame('eu_nunca'); }}
          className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center ${
            selectedSubGame === 'eu_nunca'
              ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-md border border-[#D4AF37]/50'
              : 'text-[#F6EAD2]/70 hover:text-white'
          }`}
        >
          <span className="text-sm">🤫</span>
          <span className="text-[9px] font-cinzel tracking-tight">Eu Nunca</span>
        </button>

        <button
          onClick={() => { setSelectedSubGame('dados_clima'); }}
          className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center ${
            selectedSubGame === 'dados_clima'
              ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-md border border-[#D4AF37]/50'
              : 'text-[#F6EAD2]/70 hover:text-white'
          }`}
        >
          <span className="text-sm">🎲</span>
          <span className="text-[9px] font-cinzel tracking-tight">Dados Clima</span>
        </button>

        <button
          onClick={() => { setSelectedSubGame('mais_provavel'); }}
          className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center ${
            selectedSubGame === 'mais_provavel'
              ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-md border border-[#D4AF37]/50'
              : 'text-[#F6EAD2]/70 hover:text-white'
          }`}
        >
          <span className="text-sm">👉</span>
          <span className="text-[9px] font-cinzel tracking-tight">Mais Provável</span>
        </button>

        <button
          onClick={() => { setSelectedSubGame('prefere'); }}
          className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center ${
            selectedSubGame === 'prefere'
              ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-md border border-[#D4AF37]/50'
              : 'text-[#F6EAD2]/70 hover:text-white'
          }`}
        >
          <span className="text-sm">⚖️</span>
          <span className="text-[9px] font-cinzel tracking-tight">Prefere?</span>
        </button>
      </div>

      {/* Botão de Ação Rápida: Nova Rodada / Limpar Jogadores */}
      <div className="flex justify-between items-center px-1">
        <span className="text-[11px] text-[#D4AF37]/80 font-cinzel">
          RODADA #{roundNumber} • NÍVEL INCREMENTAL: N{autoLevel}
        </span>
        {onResetGame && (
          <button
            onClick={onResetGame}
            className="flex items-center gap-1 text-[11px] bg-[#2A050B]/90 hover:bg-[#3D0811] text-[#FFDF78] border border-[#D4AF37]/40 px-2.5 py-1 rounded-lg transition"
            title="Resetar jogadores e iniciar nova partida"
          >
            <RotateCcw className="w-3 h-3" />
            Nova Rodada / Limpar
          </button>
        )}
      </div>

      {/* Renderização Condicional do Sub-Jogo Selecionado */}

      {/* CASO 1: DADOS DO CLIMA */}
      {selectedSubGame === 'dados_clima' && (
        <DadosClimaView
          gameMode={gameMode}
          participants={participants}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        />
      )}

      {/* CASO 2: JOGO DA GARRAFA COM RODA REAL */}
      {selectedSubGame === 'garrafa' && (
        <GarrafaView
          participants={participants}
          challenges={challenges}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          onAddScore={onAddScore}
          onGoToSetup={onGoToSetup}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        />
      )}

      {/* CASO 3: EU NUNCA COM BOTÃO DE REINICIAR */}
      {selectedSubGame === 'eu_nunca' && (
        <EuNuncaView
          challenges={challenges}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        />
      )}

      {/* CASO 3.5: QUEM É MAIS PROVÁVEL */}
      {selectedSubGame === 'mais_provavel' && (
        <MaisProvavelView
          cards={maisCards}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          participants={participants}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        />
      )}

      {/* CASO 3.6: O QUE VOCÊ PREFERE */}
      {selectedSubGame === 'prefere' && (
        <PrefereView
          cards={prefereCards}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        />
      )}

      {/* CASO 4: VERDADE OU DESAFIO */}
      {selectedSubGame === 'verdade_desafio' && (
        <>
          <ComoJogarBox
            title="Verdade ou Desafio"
            steps={[
              'Gire os nomes para sortear quem pergunta e quem responde.',
              'A pessoa sorteada escolhe entre VERDADE ou DESAFIO antes de ver a carta.',
              'Não quer responder a verdade ou cumprir o desafio? Sem problemas: toque em BEBER ou PRENDA!'
            ]}
          />

          {/* Banner de Sorteio de Vez / Roleta de Nomes */}
          <div className="bg-[#1F0307]/95 border-2 border-[#D4AF37]/50 rounded-2xl p-3 shadow-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🎲</span>
                  <span className="font-cinzel text-xs font-bold text-[#FFDF78] tracking-wider">
                    SORTEIO DE NOMES DA RODADA
                  </span>
                </div>
                <button
                  onClick={spinTurn}
                  disabled={isSpinningTurn}
                  className="px-3 py-1 bg-gradient-to-r from-[#D4AF37] via-[#FFDF78] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-[11px] rounded-lg shadow hover:brightness-110 active:scale-95 transition disabled:opacity-50 flex items-center gap-1"
                >
                  <RefreshCw className={`w-3 h-3 ${isSpinningTurn ? 'animate-spin' : ''}`} />
                  {isSpinningTurn ? 'Sorteando...' : 'Girar Nomes'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="bg-[#120104] p-2 rounded-xl border border-[#D4AF37]/30">
                  <span className="text-[10px] text-[#D4AF37]/80 block font-cinzel font-bold">
                    QUEM PERGUNTA / FAZ:
                  </span>
                  <span className={`font-cinzel text-sm font-bold block mt-0.5 ${isSpinningTurn ? 'text-amber-400 animate-pulse' : 'text-[#FFDF78]'}`}>
                    {activeAuthor ? activeAuthor.name : '—'}
                  </span>
                </div>

                <div className="bg-[#120104] p-2 rounded-xl border border-[#D4AF37]/30">
                  <span className="text-[10px] text-[#D4AF37]/80 block font-cinzel font-bold">
                    QUEM RESPONDE / RECEBE:
                  </span>
                  <span className={`font-cinzel text-sm font-bold block mt-0.5 ${isSpinningTurn ? 'text-amber-400 animate-pulse' : 'text-[#FFDF78]'}`}>
                    {activeTarget ? activeTarget.name : '—'}
                  </span>
                </div>
              </div>
            </div>

          {/* Escolha do Jogador: Verdade ou Desafio? */}
          {!chosenType && (
          <div className="card-pergaminho p-5 border-2 border-[#D4AF37]/60 text-center space-y-3 shadow-xl">
            <div className="text-4xl">🃏</div>
            <span className="text-xs font-cinzel font-bold text-[#8A0E26] block">
              {activeTarget ? activeTarget.name : 'Jogador'}, VOCÊ ESCOLHE:
            </span>
            <p className="text-xs text-[#5C2B1D] font-serif">
              Escolha abaixo para revelar a sua carta da rodada!
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => { audioPlayer.playCardReveal(); setChosenType('verdade'); setIsRevealPending(false); }}
                className="py-3 px-3 rounded-xl font-cinzel font-bold text-xs transition border-2 bg-[#FCF8EE] text-[#184824] border-emerald-700/50 hover:bg-emerald-50 shadow-sm active:scale-95"
              >
                😇 VERDADE
              </button>
              <button
                onClick={() => { audioPlayer.playCardReveal(); setChosenType('desafio'); setIsRevealPending(false); }}
                className="py-3 px-3 rounded-xl font-cinzel font-bold text-xs transition border-2 bg-[#FCF8EE] text-[#8A0E26] border-rose-700/50 hover:bg-rose-50 shadow-sm active:scale-95"
              >
                🔥 DESAFIO
              </button>
            </div>
          </div>
          )}

          {/* Tela de Suspense: aguardando revelação */}
          {chosenType && isRevealPending && (
          <div className="card-pergaminho p-8 border-2 border-[#D4AF37] text-center space-y-5">
            <div className="text-6xl animate-bounce">
              {chosenType === 'verdade' ? '😇' : '🔥'}
            </div>
            <h2 className="font-cinzel text-xl font-bold text-[#2E0B12] uppercase">
              {chosenType === 'verdade' ? 'VERDADE!' : 'DESAFIO!'}
            </h2>
            <p className="text-sm text-[#5C2B1D] font-serif">
              {activeTarget?.name ?? 'Jogador'}, prepare-se...
            </p>
            <button
              onClick={() => { audioPlayer.playCardReveal(); setIsRevealPending(false); }}
              className="w-full py-4 bg-gradient-to-r from-[#8A0E26] via-[#B5173B] to-[#8A0E26] text-white font-cinzel font-bold text-sm rounded-xl shadow-xl hover:brightness-110 active:scale-95 transition border border-[#D4AF37]/50"
            >
              🃏 REVELAR {chosenType === 'verdade' ? 'VERDADE' : 'DESAFIO'}
            </button>
          </div>
          )}

          {/* Seletor de Nível */}
          <div className="bg-[#1C0307] p-2 rounded-xl border border-[#D4AF37]/30 flex items-center justify-between gap-1 text-[11px] font-cinzel">
              <span className="text-[#D4AF37] font-bold text-[10px] px-1">NÍVEL:</span>
              <div className="flex gap-1 flex-1 justify-end">
                <button
                  onClick={() => { setSelectedLevel('todos'); }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    selectedLevel === 'todos'
                      ? 'bg-[#D4AF37] text-black shadow'
                      : 'bg-[#2A050B] text-[#F6EAD2]/70 hover:text-white'
                  }`}
                >
                  Auto (N{autoLevel})
                </button>
                <button
                  onClick={() => { setSelectedLevel(1); }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    selectedLevel === 1
                      ? 'bg-[#8A0E26] text-white shadow border border-[#D4AF37]/50'
                      : 'bg-[#2A050B] text-[#F6EAD2]/70 hover:text-white'
                  }`}
                >
                  N1
                </button>
                <button
                  onClick={() => { setSelectedLevel(2); }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    selectedLevel === 2
                      ? 'bg-[#8A0E26] text-white shadow border border-[#D4AF37]/50'
                      : 'bg-[#2A050B] text-[#F6EAD2]/70 hover:text-white'
                  }`}
                >
                  N2
                </button>
                <button
                  onClick={() => {
                    if (!isVip) {
                      onOpenVipModal?.();
                      return;
                    }
                    setSelectedLevel(3);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition inline-flex items-center gap-1 ${
                    selectedLevel === 3 && isVip
                      ? 'bg-[#8A0E26] text-white shadow border border-[#D4AF37]/50'
                      : 'bg-[#2A050B] text-[#F6EAD2]/70 hover:text-white'
                  }`}
                >
                  {!isVip && <Lock className="w-2.5 h-2.5 text-[#D4AF37]" />}
                  N3
                </button>
              </div>
            </div>

          {!isVip && rawAutoLevel === 3 && (
            <button
              onClick={() => onOpenVipModal?.()}
              className="w-full py-1.5 px-3 bg-[#1C0307] border border-[#D4AF37]/40 rounded-xl text-[11px] text-[#FFDF78] flex items-center justify-center gap-1.5 hover:bg-[#2A050B] transition"
            >
              <Lock className="w-3 h-3 text-[#D4AF37]" />
              <span>Rodada 10+ atingida! Desbloqueie o Nível 3 Picante no VIP</span>
            </button>
          )}

          {/* Card Pergaminho do Desafio / Verdade (só revela após escolher) */}
          {chosenType && !isRevealPending && (
          <div className="card-pergaminho p-5 border-2 border-[#D4AF37]/60 text-center relative overflow-hidden">
            {/* Selo do Nível */}
            <div className="inline-block bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-white font-cinzel text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-sm mb-3">
              {currentChallenge.type.replace('_', ' ')} • Nível {currentChallenge.level} ({gameMode}) • restam {deck.remaining} de {deck.total}
            </div>

            {/* Ilustração ou Ícone da Carta */}
            <div className="w-24 h-24 mx-auto my-2 rounded-full border-2 border-[#D4AF37]/70 overflow-hidden shadow-lg bg-[#180206] flex items-center justify-center relative">
              {gameMode === 'amigos' ? (
                <div className="text-3xl">🥂</div>
              ) : chosenType ? (
                <div className="text-4xl">{chosenType === 'verdade' ? '😇' : '🔥'}</div>
              ) : (
                <img
                  src="/assets/art/art-reclining-classic.webp"
                  alt="Silhueta Íntima"
                  className="w-full h-full object-cover scale-110 transition duration-300 hover:scale-115"
                />
              )}
            </div>

            {surprise && (
              <p className="text-[11px] font-bold text-[#8A0E26] bg-[#FAF2DF] border border-[#D4AF37]/50 rounded-lg px-2.5 py-1.5 mb-2">
                {surprise}
              </p>
            )}

            {/* Texto do Desafio com Nomes Injetados e Pronomes Adaptativos */}
            <p className="font-serif text-base sm:text-lg text-[#2E0B12] leading-relaxed my-3 font-medium px-2">
              {injectNames(currentChallenge.text, activeAuthor, activeTarget)}
            </p>

            {/* Cronômetro (se houver) */}
            {timerLeft !== null && (
              <div className="my-3 flex flex-col items-center justify-center">
                <div className="flex items-center gap-2 bg-[#F3E5CA] px-4 py-1.5 rounded-full border border-[#D4AF37]/50 text-[#3D120B]">
                  <span className="font-mono font-bold text-sm">
                    {Math.floor(timerLeft / 60)}:{String(timerLeft % 60).padStart(2, '0')}
                  </span>
                  <button
                    aria-label={isTimerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                    title={isTimerRunning ? 'Pausar' : 'Iniciar'}
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className="p-1 rounded-full bg-[#8A0E26] text-white hover:bg-[#A31230] transition"
                  >
                    {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    aria-label="Reiniciar cronômetro"
                    title="Reiniciar"
                    onClick={() => {
                      setIsTimerRunning(false);
                      setTimerLeft(currentChallenge.timeSeconds || 15);
                    }}
                    className="p-1 rounded-full bg-[#3D120B] text-white hover:bg-black transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="text-[10px] text-[#6E3C2B] mt-1 font-sans">
                  Timer na carta • Cronometre a ação!
                </span>
              </div>
            )}

            {/* Botão de Conclusão e Ações de Jogo */}
            <div className="space-y-2 mt-4">
              <button
                onClick={handleComplete}
                className="w-full py-3 bg-gradient-to-r from-[#D4AF37] via-[#FFDF78] to-[#AA8010] hover:brightness-110 active:scale-[0.98] text-[#1F0307] font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 border border-[#FFDF78]/50"
              >
                <CheckCircle className="w-4 h-4 text-[#8A0E26]" />
                {currentChallenge.type === 'verdade'
                  ? `RESPONDI A VERDADE (+${currentChallenge.points} pts)`
                  : `CUMPRI O DESAFIO (+${currentChallenge.points} pts)`}
              </button>

              <p className="text-[11px] text-[#5C2B1D] font-serif text-center bg-[#FAF2DF] border border-[#D4AF37]/30 rounded-lg px-2.5 py-1.5">
                {currentChallenge.type === 'verdade'
                  ? 'Não quer responder a verdade? Pode '
                  : 'Não quer cumprir o desafio? Pode '}
                <strong className="text-[#8A0E26]">Beber</strong> ou{' '}
                <strong className="text-[#8A0E26]">Sortear uma Prenda</strong> abaixo:
              </p>

              {/* Opções de Recusa / Beber / Pagar Prenda / Pular */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={handleRefusal}
                  className="py-2.5 px-1 bg-[#3D120B] hover:bg-[#52190F] active:scale-[0.97] text-[#F6EAD2] font-sans font-bold text-[11px] rounded-xl transition flex flex-col items-center justify-center border border-[#D4AF37]/30"
                  title="Beber 1 gole"
                >
                  <span className="flex items-center gap-1">
                    <Beer className="w-3.5 h-3.5 text-amber-400" />
                    BEBER
                  </span>
                  <span className="text-[8px] opacity-70 font-normal">1 gole / shot</span>
                </button>

                <button
                  onClick={handleOpenPrenda}
                  className="py-2.5 px-1 bg-[#751124] hover:bg-[#8F162D] active:scale-[0.97] text-white font-sans font-bold text-[11px] rounded-xl transition flex flex-col items-center justify-center border border-[#FFDF78]/30"
                  title="Sortear uma prenda criativa"
                >
                  <span className="flex items-center gap-1">
                    <Wine className="w-3.5 h-3.5 text-yellow-300" />
                    PRENDA
                  </span>
                  <span className="text-[8px] opacity-70 font-normal">sortear prenda</span>
                </button>

                <button
                  onClick={handleSkip}
                  className="py-2.5 px-1 bg-[#241316] hover:bg-[#381B20] active:scale-[0.97] text-[#F6EAD2] font-sans font-bold text-[11px] rounded-xl transition flex flex-col items-center justify-center border border-[#D4AF37]/30"
                  title="Pular esta carta e passar a vez"
                >
                  <span className="flex items-center gap-1">
                    <SkipForward className="w-3.5 h-3.5 text-slate-300" />
                    PULAR
                  </span>
                  <span className="text-[8px] opacity-70 font-normal">passar a vez</span>
                </button>
              </div>

              {/* Trocar com Coringa e Ações Especiais de Resgate / Esfriar */}
              <div className="pt-1 space-y-1.5">
                <button
                  onClick={handleCoringa}
                  className="w-full py-2 bg-[#F3E5CA]/80 hover:bg-[#F3E5CA] border border-[#D4AF37]/50 rounded-xl text-[11px] text-[#5C2B1D] hover:text-[#8A0E26] font-semibold flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#8A0E26]" /> Trocar Carta com Coringa (Gasta 20 pts • {coringas} disponíveis)
                </button>

                {/* Ações Especiais da Partida: Carta Resgate / Esfriar / Saída Segura */}
                <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
                  <button
                    onClick={handleRescueCard}
                    className="py-1.5 px-1 bg-[#1C0307] hover:bg-[#2A050B] text-[#FFDF78] border border-[#D4AF37]/40 rounded-lg font-cinzel font-bold flex items-center justify-center gap-1 transition"
                    title="Carta Resgate: inverte quem pergunta e quem responde"
                  >
                    <HeartHandshake className="w-3 h-3 text-[#D4AF37]" /> Resgate (Inverter)
                  </button>

                  <button
                    onClick={handleCoolDown}
                    className="py-1.5 px-1 bg-[#1C0307] hover:bg-[#2A050B] text-sky-300 border border-sky-400/30 rounded-lg font-cinzel font-bold flex items-center justify-center gap-1 transition"
                    title="Voltar 1 nível de intensidade caso o clima esteja muito quente"
                  >
                    <ArrowDown className="w-3 h-3" /> Esfriar (-1 Nível)
                  </button>

                  <button
                    onClick={handleBanCard}
                    className="py-1.5 px-1 bg-[#1C0307] hover:bg-[#2A050B] text-[#F6EAD2]/85 border border-[#D4AF37]/30 rounded-lg font-cinzel font-bold flex items-center justify-center gap-1 transition"
                    title="Tirar esta carta do baralho, sem punição (volta só ao reiniciar a partida)"
                  >
                    ✖ Não curtimos
                  </button>

                  <button
                    onClick={handleSafeExit}
                    className="py-1.5 px-1 bg-[#240306] hover:bg-[#38050A] text-rose-300 border border-rose-500/30 rounded-lg font-cinzel font-bold flex items-center justify-center gap-1 transition"
                    title="Pausa segura sem constrangimento"
                  >
                    <ShieldAlert className="w-3 h-3" /> Parada Segura
                  </button>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Modal de Prenda Sorteada (Sem Repetição) */}
          {activePrenda && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="card-pergaminho max-w-xs w-full p-5 border-2 border-[#D4AF37] text-center space-y-4 shadow-2xl">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#8A0E26] flex items-center justify-center text-white shadow">
                  <Wine className="w-6 h-6 text-[#FFDF78]" />
                </div>
                <div>
                  <span className="text-[10px] font-cinzel font-bold text-[#8A0E26] uppercase tracking-wider block">
                    PRENDA SORTEADA • {gameMode.toUpperCase()}
                  </span>
                  <h3 className="font-cinzel font-bold text-base text-[#2E0B12] mt-0.5">
                    {activeTarget ? `${activeTarget.name}, pague a prenda:` : 'Hora da Prenda!'}
                  </h3>
                </div>
                <p className="font-serif text-sm sm:text-base font-bold text-[#2E0B12] leading-relaxed bg-[#FAF2DF] border border-[#D4AF37]/40 rounded-xl p-3.5">
                  &ldquo;{activePrenda}&rdquo;
                </p>
                <div className="space-y-2 pt-1">
                  <button
                    onClick={handleConfirmPrenda}
                    className="w-full py-2.5 bg-gradient-to-r from-[#D4AF37] via-[#FFDF78] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 transition"
                  >
                    ✓ PRENDA PAGA • PRÓXIMA RODADA
                  </button>
                  <button
                    onClick={() => {
                      audioPlayer.playCardReveal();
                      setActivePrenda(drawNextPrenda());
                    }}
                    className="w-full py-2 bg-[#8A0E26] hover:bg-[#A31230] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sortear Outra Prenda
                  </button>
                  <button
                    onClick={() => {
                      audioPlayer.playClick();
                      setActivePrenda(null);
                    }}
                    className="text-xs text-[#6E3C2B] hover:text-[#2E0B12] font-medium block mx-auto pt-0.5"
                  >
                    Voltar para a Carta
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Overlay de Parada Segura (Consentimento & Respeito) */}
          {isSafePauseActive && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="card-pergaminho max-w-xs w-full p-5 border-2 border-[#D4AF37] text-center space-y-4 shadow-2xl">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#8A0E26] flex items-center justify-center text-white shadow">
                  <ShieldAlert className="w-6 h-6 text-[#FFDF78]" />
                </div>
                <h3 className="font-cinzel font-bold text-base text-[#2E0B12]">
                  PARADA SEGURA ATIVADA
                </h3>
                <p className="text-xs text-[#5C2B1D] font-serif leading-relaxed">
                  A partida e o cronômetro estão pausados sem qualquer perda de pontos. Respirem, conversem e só continuem quando todos estiverem 100% confortáveis.
                </p>
                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => {
                      setIsSafePauseActive(false);
                      const nextLevel = Math.max(1, effectiveLevel - 1);
                      setSelectedLevel(nextLevel);
                      setChosenType(null);
                      setIsRevealPending(false);
                      advanceCard();
                      spinTurn();
                      onNotify?.(`Carta pulada com respeito • Nível ${nextLevel}`);
                    }}
                    className="w-full py-2.5 bg-[#8A0E26] hover:bg-[#A31230] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl shadow transition"
                  >
                    Trocar Carta & Esfriar Clima (-1 Nível)
                  </button>
                  <button
                    onClick={() => setIsSafePauseActive(false)}
                    className="w-full py-2 bg-[#EAD8B5] hover:bg-[#DFC699] text-[#2E0B12] font-cinzel font-bold text-xs rounded-xl transition"
                  >
                    Retomar Mesma Carta
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
