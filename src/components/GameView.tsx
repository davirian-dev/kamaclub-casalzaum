import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { EmptyDeck } from './EmptyDeck';
import { Challenge, Participant, GameMode, MostLikelyCard, PrefereCard } from '../types';
import { Play, Pause, RotateCcw, Beer, Award, CheckCircle, RefreshCw, Flame, Wine, UserPlus, Trash2, SkipForward, ArrowDown, ShieldAlert, HeartHandshake, Dices, Lock, Heart, EyeOff, Hand, Scale, Layers, Sparkles, Users, Snowflake, X } from 'lucide-react';
import { audioPlayer } from '../utils/audio';
import { INITIAL_MAIS_PROVAVEL, INITIAL_PREFERE, INITIAL_PRENDAS } from '../data/mockData';
import { EXTRA6_PRENDAS } from '../data/extraContent6';
import { injectNames, canParticipantsInteract } from '../utils/pronouns';
import { ComoJogarBox } from './ComoJogarBox';
import { useShuffleDeck, drawFromBag, shuffle, bagRemaining } from '../utils/deck';
import { Formation } from '../utils/positionFilters';
import { claimScored, hasScored } from '../utils/scoredOnce';
import { clampCustomPoints } from '../utils/progressao';


// Sub-jogos fora do bundle inicial (21/12/2026, celular fraco): o
// Verdade ou Desafio (tela inicial) fica eager; os outros baixam ao
// tocar no chip. SW precacheia os chunks (offline completo).
const DadosClimaView = React.lazy(() => import('./DadosClimaView').then((m) => ({ default: m.DadosClimaView })));
const GarrafaView = React.lazy(() => import('./GarrafaView').then((m) => ({ default: m.GarrafaView })));
const EuNuncaView = React.lazy(() => import('./EuNuncaView').then((m) => ({ default: m.EuNuncaView })));
const MaisProvavelView = React.lazy(() => import('./MaisProvavelView').then((m) => ({ default: m.MaisProvavelView })));
const PrefereView = React.lazy(() => import('./PrefereView').then((m) => ({ default: m.PrefereView })));

// Confete só quando dispara (não pesa a abertura).
const fireConfetti = (opts: Record<string, unknown>) => {
  void import('canvas-confetti').then((m) => m.default(opts as never)).catch(() => undefined);
};
const SubGameLoading: React.FC = () => (
  <div role="status" className="card-pergaminho p-6 text-center text-sm font-serif text-[#6D3542]">Carregando…</div>
);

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
  formation?: Formation | null;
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
  customPrefere = [],
  formation = null
}) => {
  const [timerLeft, setTimerLeft] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [activeAuthor, setActiveAuthor] = useState<Participant | null>(null);
  const [activeTarget, setActiveTarget] = useState<Participant | null>(null);
  const [selectedSubGame, setSelectedSubGameState] = useState<'verdade_desafio' | 'garrafa' | 'eu_nunca' | 'dados_clima' | 'mais_provavel' | 'prefere'>(() => {
    const saved = localStorage.getItem('kama_sub_game');
    return saved === 'garrafa' || saved === 'eu_nunca' || saved === 'dados_clima' || saved === 'mais_provavel' || saved === 'prefere'
      ? saved : 'verdade_desafio';
  });
  const setSelectedSubGame = (mode: typeof selectedSubGame) => {
    setSelectedSubGameState(mode);
    try { localStorage.setItem('kama_sub_game', mode); } catch { /* vale nesta visita */ }
  };
  const [showMoreActions, setShowMoreActions] = useState(false);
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
  const [prendaRemaining, setPrendaRemaining] = useState<number | null>(null);
  const [prendaTotal, setPrendaTotal] = useState(0);
  // Double-tap não pontua 2x: trava ações da carta por 800ms (bug 4)
  const actionLockRef = useRef(0);
  const lockAction = () => {
    const now = Date.now();
    if (now - actionLockRef.current < 800) return false;
    actionLockRef.current = now;
    return true;
  };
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
    selectedLevel === 'todos' ? autoLevel : Math.min(modeCap, isVip ? selectedLevel : Math.min(2, selectedLevel));

  // Filtra desafios pelo modo da partida, tipo de sub-jogo e nível incremental
  const formationPool = formation === 'solo' || formation === 'distancia' ? formation : null;
  // Cartas específicas por formação (22/12): casal/ménage/trisal/troca/grupo
  // recebem genéricas do modo + as da formação; outra formação não vaza.
  const specificTag = formation === 'casal' || formation === 'menage' || formation === 'troca' || formation === 'grupo'
    ? formation : formation === 'trisal' ? 'menage' : null;
  const baseChallenges = challenges.filter((c) => {
    if (formationPool) {
      if (c.formationTag !== formationPool) return false;
    } else if (c.mode !== gameMode || c.formationTag === 'solo' || c.formationTag === 'distancia'
      || (c.formationTag && c.formationTag !== 'formacao' && c.formationTag !== specificTag)) return false;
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
    selectedSubGame === 'verdade_desafio' ? baseChallenges.filter((c) => c.level <= effectiveLevel)
      : baseChallenges;

  const availableChallenges =
    levelFilteredChallenges.length > 0 ? levelFilteredChallenges : baseChallenges;

  const vdPool = useMemo(
    () => (chosenType ? availableChallenges : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chosenType, gameMode, hideLgbt, effectiveLevel, challenges]
  );
  const deck = useShuffleDeck(
    `vd-${formationPool ?? specificTag ?? gameMode}-${chosenType ?? 'none'}-${hideLgbt ? 'trad' : 'livre'}`,
    vdPool,
    { order: selectedLevel === 'todos' ? (c) => c.level : undefined }
  );
  const currentChallenge = deck.total === 0 ? undefined : deck.current || availableChallenges[0] || challenges[0];

  const SURPRISES = [
    ' Carta Surpresa: cumpram olhando nos olhos o tempo todo!',
    ' Carta Surpresa: vale o dobro de pontos se cumprirem sem rir!',
    ' Carta Surpresa: sussurrando, bem pertinho do ouvido!',
    ' Carta Surpresa: em câmera lenta, sem pressa nenhuma!',
    ' Carta Surpresa: antes de começar, um elogio caprichado pra pessoa!',
    ' Carta Surpresa: troquem os papéis na hora de cumprir!',
  ];

  const advanceCard = () => {
    deck.next();
    // evento surpresa raro (~1 em 7) pra quebrar o ritmo igual
    setSurprise(Math.random() < 0.15 ? SURPRISES[Math.floor(Math.random() * SURPRISES.length)] : null);
  };

  // Sorteia quem faz e quem recebe com animação de roleta de nomes
  const spinTurn = () => {
    if (formation === 'solo' && participants.length >= 1) {
      setActiveAuthor(participants[0]);
      setActiveTarget(participants[0]);
      setChosenType(null);
      setIsRevealPending(false);
      audioPlayer.playCardReveal();
      return;
    }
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
        fireConfetti({
          particleCount: 35,
          spread: 50,
          origin: { y: 0.4 },
          colors: ['#E9C987', '#F3D9A0', '#6D1629']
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
    let queue = authorQueueRef.current.filter((id) => participants.some((p) => p.id === id)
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

    let possibleTargets = participants.filter((p) => canParticipantsInteract(author, p, gameMode)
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
    // NÃO re-sortear aqui: quem foi sorteado no Girar é quem pergunta/
    // responde; re-sortear ao revelar invertia o turno (bug 9).
    if (currentChallenge?.timeSeconds) {
      setTimerLeft(currentChallenge?.timeSeconds);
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
    if (!lockAction()) return;
    fireConfetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#E9C987', '#6D1629', '#F3D9A0']
    });
    // VD pontua 1x por carta neste aparelho (igual aos outros modos):
    // replay continua jogável, só não repaga — era o farm de ~3 min.
    // Carta customizada tem teto mesmo se veio de backup editado.
    if (currentChallenge && claimScored(`vd:${currentChallenge.id}`)) {
      const base = currentChallenge.id.startsWith('custom-')
        ? clampCustomPoints(currentChallenge.points)
        : (currentChallenge.points || 0);
      onAddScore(base * (surprise?.includes('dobro') ? 2 : 1));
    }
    audioPlayer.playSuccessChime();
    setChosenType(null);
    setIsRevealPending(false);
    setRoundNumber((r) => r + 1);
    advanceCard();
    spinTurn();
  };

  // Recusa / Beber
  const handleRefusal = () => {
    if (!lockAction()) return;
    audioPlayer.playDrinkAlert();
    setChosenType(null);
    setIsRevealPending(false);
    advanceCard();
    spinTurn();
  };

  // Prenda sem repetir até esgotar, salvo no aparelho
  const drawNextPrenda = (): string => {
    // pool maior, filtrado por nível atual e formação; sem repetir (bag)
    const extra = (EXTRA6_PRENDAS[gameMode] || [])
      .filter((p) => p.level <= Math.max(1, effectiveLevel))
      .filter((p) => !p.formation || p.formation === 'casal' ||
        (p.formation === 'grupo' && participants.length >= 3) ||
        (formation !== null && p.formation === formation))
      .map((p) => p.text);
    const modePool = [...(INITIAL_PRENDAS[gameMode] || INITIAL_PRENDAS.esquenta), ...extra];
    const picked =
      drawFromBag(`prenda-${gameMode}`, modePool, { avoidId: lastPrendaRef.current || undefined }) ||
      modePool[0];
    lastPrendaRef.current = picked;
    setPrendaTotal(modePool.length);
    setPrendaRemaining(bagRemaining(`prenda-${gameMode}`, modePool));
    return injectNames(picked, activeAuthor, activeTarget);
  };

  const handleOpenPrenda = () => {
    audioPlayer.playCardReveal();
    setIsTimerRunning(false);
    setActivePrenda(drawNextPrenda());
  };

  const handleConfirmPrenda = () => {
    if (!lockAction()) return;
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
    if (!lockAction()) return;
    const success = onUseCoringa();
    if (success) {
      audioPlayer.playCardReveal();
      onNotify?.('Coringa usado: -1 coringa e -20 pts, carta trocada sem punição.');
      advanceCard();
    } else if (coringas <= 0) {
      onNotify?.('Você não tem mais coringas: troque 100 pts por 1 nas Conquistas.');
    } else {
      onNotify?.('Usar coringa custa 20 pts e o saldo não cobre agora. Cumpram uma carta e tentem de novo.');
    }
  };

  // Carta Resgate / Inverter Papéis
  const handleRescueCard = () => {
    if (!activeAuthor || !activeTarget) return;
    audioPlayer.playCardReveal();
    const temp = activeAuthor;
    setActiveAuthor(activeTarget);
    setActiveTarget(temp);
    fireConfetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.6 },
      colors: ['#E9C987', '#F3D9A0']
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
    if (!lockAction()) return;
    audioPlayer.playClick();
    setChosenType(null);
    setIsRevealPending(false);
    advanceCard();
    spinTurn();
  };

  // Não curtimos: tira a carta do baralho sem punição nenhuma
  const handleBanCard = () => {
    if (!lockAction()) return;
    audioPlayer.playClick();
    setChosenType(null);
    setIsRevealPending(false);
    deck.banCurrent();
    setSurprise(null);
    onNotify?.('Carta fora do baralho. Sem punição, próxima!');
    spinTurn();
  };

  // Se não houver participantes cadastrados ou menos de 2 participantes, exibe tela de convite para cadastrar
  if (participants.length < 2 && !(formation === 'solo' && participants.length === 1)) {
    return (
      <div className="space-y-3.5"> <div className="card-pergaminho p-6 border-2 border-[#E9C987]/60 text-center space-y-4"> <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#6D1629] to-[#3A0C18] border border-[#E9C987]/70 flex items-center justify-center shadow-lg"><Users className="w-7 h-7 text-[#F3D9A0]" /></div> <h2 className="font-cinzel text-lg font-bold text-[#38101C]"> QUEM VAI JOGAR HOJE?
          </h2> <p className="text-xs sm:text-sm text-[#6D3542] font-serif leading-relaxed px-2"> {participants.length === 0
              ? 'Antes de começar a partida, configure os nomes dos participantes na Roda para que as cartas e desafios sejam personalizados com pronomes e regras exatas.' : `Você adicionou apenas 1 participante (${participants[0].name}). Adicione pelo menos mais uma pessoa para começar a diversão em dupla ou em grupo!`}
          </p> <div className="pt-2"> <button
              onClick={onGoToSetup}
              className="w-full min-h-[44px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] hover:brightness-110 text-white font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2" > <UserPlus className="w-4 h-4" /> CONFIGURAR JOGADORES AGORA
            </button> </div> </div> </div> );
  }

  return (
    <div className="space-y-3.5"> {/* Modos em chips roláveis (prévia vinho aprovada) */}
      <div className="kama-chips kama-modes-sticky flex gap-2 overflow-x-auto no-scrollbar -mx-3.5 px-3.5" role="group" aria-label="Modos de jogo"><button onClick={() => { setSelectedSubGame('verdade_desafio'); setChosenType(null); }} aria-pressed={selectedSubGame === 'verdade_desafio'} className={`kama-chip shrink-0 flex items-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-bold ${selectedSubGame === 'verdade_desafio' ? 'kama-gold-btn border-[#E9C987]' : 'kama-glass text-[#FDF1EC]/85'}`}><Heart className="w-[18px] h-[18px]" />V ou D</button>
        <button onClick={() => setSelectedSubGame('garrafa')} aria-pressed={selectedSubGame === 'garrafa'} className={`kama-chip shrink-0 flex items-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-bold ${selectedSubGame === 'garrafa' ? 'kama-gold-btn border-[#E9C987]' : 'kama-glass text-[#FDF1EC]/85'}`}><Wine className="w-[18px] h-[18px]" />Garrafa</button>
        <button onClick={() => setSelectedSubGame('eu_nunca')} aria-pressed={selectedSubGame === 'eu_nunca'} className={`kama-chip shrink-0 flex items-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-bold ${selectedSubGame === 'eu_nunca' ? 'kama-gold-btn border-[#E9C987]' : 'kama-glass text-[#FDF1EC]/85'}`}><EyeOff className="w-[18px] h-[18px]" />Eu Nunca</button>
        <button onClick={() => setSelectedSubGame('dados_clima')} aria-pressed={selectedSubGame === 'dados_clima'} className={`kama-chip shrink-0 flex items-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-bold ${selectedSubGame === 'dados_clima' ? 'kama-gold-btn border-[#E9C987]' : 'kama-glass text-[#FDF1EC]/85'}`}><Dices className="w-[18px] h-[18px]" />Dados Clima</button>
        <button onClick={() => setSelectedSubGame('mais_provavel')} aria-pressed={selectedSubGame === 'mais_provavel'} className={`kama-chip shrink-0 flex items-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-bold ${selectedSubGame === 'mais_provavel' ? 'kama-gold-btn border-[#E9C987]' : 'kama-glass text-[#FDF1EC]/85'}`}><Hand className="w-[18px] h-[18px]" />Mais Provável</button>
        <button onClick={() => setSelectedSubGame('prefere')} aria-pressed={selectedSubGame === 'prefere'} className={`kama-chip shrink-0 flex items-center gap-2 min-h-[48px] px-4 rounded-full border text-sm font-bold ${selectedSubGame === 'prefere' ? 'kama-gold-btn border-[#E9C987]' : 'kama-glass text-[#FDF1EC]/85'}`}><Scale className="w-[18px] h-[18px]" />Prefere?</button></div> {/* Renderização Condicional do Sub-Jogo Selecionado */}

      {/* CASO 1: DADOS DO CLIMA */}
      {selectedSubGame === 'dados_clima' && (
        <Suspense fallback={<SubGameLoading />}><DadosClimaView
          gameMode={gameMode}
          participants={participants}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        /></Suspense> )}

      {/* CASO 2: JOGO DA GARRAFA COM RODA REAL */}
      {selectedSubGame === 'garrafa' && (
        <Suspense fallback={<SubGameLoading />}><GarrafaView
          participants={participants}
          challenges={challenges}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          isVip={isVip}
          onOpenVipModal={onOpenVipModal}
          onAddScore={onAddScore}
          onGoToSetup={onGoToSetup}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        /></Suspense> )}

      {/* CASO 3: EU NUNCA COM BOTÃO DE REINICIAR */}
      {selectedSubGame === 'eu_nunca' && (
        <Suspense fallback={<SubGameLoading />}><EuNuncaView
          challenges={formationPool ? challenges.filter((c) => c.formationTag === formationPool) : challenges.filter((c) => c.formationTag !== 'solo' && c.formationTag !== 'distancia' && (!c.formationTag || c.formationTag === 'formacao' || c.formationTag === specificTag))}
          formationPool={formationPool}
          participants={participants}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          isVip={isVip}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        /></Suspense> )}

      {/* CASO 3.5: QUEM É MAIS PROVÁVEL */}
      {selectedSubGame === 'mais_provavel' && (
        <Suspense fallback={<SubGameLoading />}><MaisProvavelView
          cards={maisCards}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          isVip={isVip}
          participants={participants}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        /></Suspense> )}

      {/* CASO 3.6: O QUE VOCÊ PREFERE */}
      {selectedSubGame === 'prefere' && (
        <Suspense fallback={<SubGameLoading />}><PrefereView
          cards={prefereCards}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          participants={participants}
          isVip={isVip}
          onAddScore={onAddScore}
          onAdvanceRound={() => setRoundNumber((r) => r + 1)}
        /></Suspense> )}

      {/* CASO 4: VERDADE OU DESAFIO */}
      {selectedSubGame === 'verdade_desafio' && (
        <> {!chosenType && <ComoJogarBox
            id="verdade-ou-desafio"
            title="Verdade ou Desafio" steps={[
              'Gire os nomes para sortear quem pergunta e quem responde.',
              'A pessoa sorteada escolhe entre VERDADE ou DESAFIO antes de ver a carta.',
              'Não quer responder ou cumprir? Toque em BEBER ou PRENDA: a prenda é uma tarefa leve sorteada no lugar, sem punição.',
              'Coringa pula a carta sem prenda. Consentimento manda: ninguém é obrigado a nada.' ]}
          />} {/* Vez da rodada em uma linha (prévia vinho aprovada) */}
          <div className="kama-glass rounded-full pl-4 pr-1.5 py-1.5 flex items-center justify-between gap-2 bg-[#2C0812]/60">
            <p className="text-[13px] min-w-0 flex-1">
              {activeAuthor && activeTarget ? (<>
              <strong className={isSpinningTurn ? 'text-[#F3D9A0] animate-pulse' : ''}>{activeAuthor.name}</strong>
              <span className="text-[#E6C2B8]"> pergunta · </span>
              <strong className={isSpinningTurn ? 'text-[#F3D9A0] animate-pulse' : ''}>{activeTarget.name}</strong>
              <span className="text-[#E6C2B8]"> responde</span></>) : (
              <span className="text-[#E6C2B8]">Gire pra sortear quem pergunta e quem responde</span>)}
              <span className="block text-[10px] font-extrabold tracking-[0.18em] text-[#E9C987]">RODADA {roundNumber} · CLIMA ATÉ N{effectiveLevel}</span>
            </p>
{onResetGame && (
              <button onClick={onResetGame} aria-label="Nova rodada / limpar jogadores" title="Nova rodada / limpar" className="kama-glass shrink-0 w-11 h-11 rounded-full grid place-items-center text-[#E6C2B8]">
                <RotateCcw className="w-4 h-4" />
              </button>)}
            <button onClick={spinTurn} disabled={isSpinningTurn} className="kama-gold-btn shrink-0 min-h-[40px] px-4 rounded-full font-bold text-xs flex items-center gap-1.5 disabled:opacity-50">
              <RefreshCw className={`w-3.5 h-3.5 ${isSpinningTurn ? 'animate-spin' : ''}`} />
              {isSpinningTurn ? 'Sorteando…' : 'Girar'}
            </button>
          </div> {/* Escolha do Jogador: Verdade ou Desafio? */}
          {!chosenType && (
          <div className="card-pergaminho p-5 border-2 border-[#E9C987]/60 text-center space-y-3 shadow-xl"> <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-[#6D1629] to-[#3A0C18] flex items-center justify-center shadow-lg"><Layers className="w-6 h-6 text-[#F3D9A0]" /></div> <span className="text-xs font-cinzel font-bold text-[#6D1629] block"> {activeTarget ? activeTarget.name : 'Jogador'}, VOCÊ ESCOLHE:
            </span> <p className="text-xs text-[#6D3542] font-serif"> Escolha abaixo para revelar a sua carta da rodada!
            </p> <div className="grid grid-cols-2 gap-2.5 pt-1"> <button
                onClick={() => { audioPlayer.playCardReveal(); if (!activeAuthor || !activeTarget) sortParticipants(); setChosenType('verdade'); setIsRevealPending(false); }}
                className="min-h-[56px] px-3 rounded-full font-bold text-sm border-2 bg-[#FFFAF0] text-[#38101C] border-[#C99B4E]/70 shadow-sm flex items-center justify-center gap-2" ><Sparkles className="w-4 h-4" /> VERDADE
              </button> <button
                onClick={() => { audioPlayer.playCardReveal(); if (!activeAuthor || !activeTarget) sortParticipants(); setChosenType('desafio'); setIsRevealPending(false); }}
                className="min-h-[56px] px-3 rounded-full font-bold text-sm text-white bg-gradient-to-r from-[#6D1629] to-[#B2334D] shadow-md flex items-center justify-center gap-2" ><Flame className="w-4 h-4" /> DESAFIO
              </button> </div> </div> )}

          {/* Tela de Suspense: aguardando revelação */}
          {chosenType && isRevealPending && (
          <div className="card-pergaminho p-8 border-2 border-[#E9C987] text-center space-y-5"> <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-[#6D1629] to-[#3A0C18] flex items-center justify-center shadow-xl animate-pulse">{chosenType === 'verdade' ? <Sparkles className="w-9 h-9 text-[#F3D9A0]" /> : <Flame className="w-9 h-9 text-[#F3D9A0]" />}</div> <h2 className="font-cinzel text-xl font-bold text-[#38101C] uppercase"> {chosenType === 'verdade' ? 'VERDADE!' : 'DESAFIO!'}
            </h2> <p className="text-sm text-[#6D3542] font-serif"> {activeTarget?.name ?? 'Jogador'}, prepare-se...
            </p> <button
              onClick={() => { audioPlayer.playCardReveal(); setIsRevealPending(false); }}
              className="w-full py-4 bg-gradient-to-r from-[#6D1629] via-[#B2334D] to-[#6D1629] text-white font-cinzel font-bold text-sm rounded-xl shadow-xl hover:brightness-110 active:scale-95 transition border border-[#E9C987]/50" > REVELAR {chosenType === 'verdade' ? 'VERDADE' : 'DESAFIO'}
            </button> </div> )}

          {/* Seletor de Nível (some com a carta revelada pra primeira tela fechar) */}
          {!chosenType && (
          <div className="bg-[#1D050B] p-2 rounded-xl border border-[#E9C987]/30 flex items-center justify-between gap-1 text-[11px] font-cinzel"> <span className="text-[#E9C987] font-bold text-[10px] px-1">NÍVEL:</span> <div className="flex gap-1 flex-1 justify-end"> <button
                  onClick={() => { setSelectedLevel('todos'); }}
                  className={`px-3 min-h-[38px] rounded-full text-[11px] font-bold transition ${
                    selectedLevel === 'todos' ? 'bg-[#E9C987] text-black shadow' : 'bg-[#2C0812] text-[#FDF1EC]/70 hover:text-white' }`}
                > Auto (N{autoLevel})
                </button> <button
                  onClick={() => { setSelectedLevel(1); }}
                  className={`px-3 min-h-[38px] rounded-full text-[11px] font-bold transition ${
                    selectedLevel === 1
                      ? 'bg-[#6D1629] text-white shadow border border-[#E9C987]/50' : 'bg-[#2C0812] text-[#FDF1EC]/70 hover:text-white' }`}
                > N1
                </button> <button
                  onClick={() => { setSelectedLevel(2); }}
                  className={`px-3 min-h-[38px] rounded-full text-[11px] font-bold transition ${
                    selectedLevel === 2
                      ? 'bg-[#6D1629] text-white shadow border border-[#E9C987]/50' : 'bg-[#2C0812] text-[#FDF1EC]/70 hover:text-white' }`}
                > N2
                </button> <button
                  onClick={() => {
                    if (!isVip) {
                      onOpenVipModal?.();
                      return;
                    }
                    setSelectedLevel(3);
                  }}
                  className={`px-3 min-h-[38px] rounded-full text-[11px] font-bold transition inline-flex items-center gap-1 ${
                    selectedLevel === 3 && isVip
                      ? 'bg-[#6D1629] text-white shadow border border-[#E9C987]/50' : 'bg-[#2C0812] text-[#FDF1EC]/70 hover:text-white' }`}
                > {!isVip && <Lock className="w-2.5 h-2.5 text-[#E9C987]" />}
                  N3
                </button> </div> </div> )}
          {!isVip && rawAutoLevel === 3 && (
            <button
              onClick={() => onOpenVipModal?.()}
              className="w-full py-1.5 px-3 bg-[#1D050B] border border-[#E9C987]/40 rounded-xl text-[11px] text-[#F3D9A0] flex items-center justify-center gap-1.5 hover:bg-[#2C0812] transition" > <Lock className="w-3 h-3 text-[#E9C987]" /> <span>Rodada 10+ atingida! Desbloqueie o Nível 3 Picante no VIP</span> </button> )}

          {/* Card Pergaminho do Desafio / Verdade (só revela após escolher) */}
          {chosenType && !isRevealPending && !currentChallenge && <EmptyDeck />}
          {chosenType && !isRevealPending && currentChallenge && (
          <div className="card-pergaminho p-5 pt-6 text-center relative overflow-hidden" key={currentChallenge.id}> <span className="kama-corner tl" aria-hidden="true">K<br/>♥</span><span className="kama-corner br" aria-hidden="true">K<br/>♥</span> {/* Selo do Nível */}
            <div className="inline-block max-w-[calc(100%-72px)] bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-sm mb-3"> {currentChallenge.type.replace('_', ' ')} • Carta nível {currentChallenge.level} de até N{effectiveLevel} ({gameMode}) • {deck.remaining} de {deck.total} no baralho
            </div> {/* Ilustração ou Ícone da Carta */}
            <div className="w-[52px] h-[52px] mx-auto my-2 rounded-full border border-[#E9C987]/80 overflow-hidden shadow-[0_16px_34px_-12px_rgba(109,22,41,0.75)] bg-gradient-to-br from-[#B2334D] via-[#6D1629] to-[#3A0C18] flex items-center justify-center relative"> {gameMode === 'amigos' ? (
                <Wine className="w-8 h-8 text-[#F3D9A0]" /> ) : chosenType ? (
                chosenType === 'verdade' ? <Sparkles className="w-8 h-8 text-[#F3D9A0]" /> : <Flame className="w-8 h-8 text-[#F3D9A0]" /> ) : (
                <img
                  src="/assets/art/art-reclining-classic.webp" alt="Silhueta Íntima" className="w-full h-full object-cover scale-110 transition duration-300 hover:scale-115" /> )}
            </div> {surprise && (
              <p className="text-[11px] font-bold text-[#6D1629] bg-[#FBF4E4] border border-[#E9C987]/50 rounded-lg px-2.5 py-1.5 mb-2"> {surprise}
              </p> )}

            {/* Texto do Desafio com Nomes Injetados e Pronomes Adaptativos */}
            <p className="font-serif text-[20px] sm:text-2xl text-[#38101C] leading-snug my-3 font-medium px-2"> {injectNames(currentChallenge.text, activeAuthor, activeTarget)}
            </p> {/* Cronômetro (se houver) */}
            {timerLeft !== null && (
              <div className="my-3 flex flex-col items-center justify-center"> <div className="flex items-center gap-2 bg-[#F5EAD0] px-4 py-1.5 rounded-full border border-[#E9C987]/50 text-[#38101C]"> <span className="font-mono font-bold text-sm"> {Math.floor(timerLeft / 60)}:{String(timerLeft % 60).padStart(2, '0')}
                  </span> <button
                    aria-label={isTimerRunning ? 'Pausar cronômetro' : 'Iniciar cronômetro'}
                    title={isTimerRunning ? 'Pausar' : 'Iniciar'}
                    onClick={() => setIsTimerRunning(!isTimerRunning)}
                    className="w-11 h-11 grid place-items-center rounded-full bg-[#6D1629] text-white hover:bg-[#9C2740] transition shrink-0" > {isTimerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button> <button
                    aria-label="Reiniciar cronômetro" title="Reiniciar" onClick={() => {
                      setIsTimerRunning(false);
                      setTimerLeft(currentChallenge.timeSeconds || 15);
                    }}
                    className="w-11 h-11 grid place-items-center rounded-full bg-[#38101C] text-white hover:bg-black transition shrink-0" > <RotateCcw className="w-3.5 h-3.5" /> </button> </div> <span className="text-[10px] text-[#7A3B47] mt-1 font-sans"> Timer na carta • Cronometre a ação!
                </span> </div> )}

            <div className="mt-3 text-left" aria-label={`Baralho sem repetir: ${deck.remaining} de ${deck.total} contando a carta atual`}>
              <div className="h-1.5 rounded-full bg-[#38101C]/15 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-[#B2334D] to-[#E9C987] transition-all duration-300" style={{ width: `${deck.total ? Math.round(((deck.total - deck.remaining + 1) / deck.total) * 100) : 0}%` }} /></div>
              <p className="text-[11px] text-[#6D3542] mt-1 flex justify-between"><span>{deck.cycleNotice ? 'Baralho zerou e reembaralhou — ciclo novo!' : 'Baralho sem repetir (contando esta)'}</span><span>{deck.remaining} de {deck.total}</span></p>
            </div>
            {/* Botão de Conclusão e Ações de Jogo */}
            <div className="space-y-2 mt-4"> <button
                onClick={handleComplete}
                className="kama-gold-btn w-full min-h-[54px] font-extrabold text-sm sm:text-base rounded-full flex items-center justify-center gap-2" > <CheckCircle className="w-4 h-4 text-[#6D1629]" /> {hasScored(`vd:${currentChallenge.id}`)
                  ? (currentChallenge.type === 'verdade' ? 'RESPONDI A VERDADE (já pontuou)' : 'CUMPRI O DESAFIO (já pontuou)')
                  : currentChallenge.type === 'verdade' ? `RESPONDI A VERDADE (+${currentChallenge.points} pts)`
                  : `CUMPRI O DESAFIO (+${currentChallenge.points} pts)`}
              </button>  {/* Opções de Recusa / Beber / Pagar Prenda / Pular */}
              <div className="grid grid-cols-3 gap-2"> <button
                  onClick={handleRefusal}
                  className="min-h-[50px] py-1.5 px-1 bg-[#38101C] hover:bg-[#4A1220] active:scale-[0.97] text-[#FDF1EC] font-sans font-bold text-xs rounded-2xl flex flex-col items-center justify-center border border-[#E9C987]/30" title="Beber 1 gole" > <span className="flex items-center gap-1"> <Beer className="w-3.5 h-3.5 text-amber-400" /> BEBER
                  </span> <span className="text-[8px] opacity-70 font-normal">1 gole / shot</span> </button> <button
                  onClick={handleOpenPrenda}
                  className="min-h-[50px] py-1.5 px-1 bg-[#751124] hover:bg-[#8F162D] active:scale-[0.97] text-white font-sans font-bold text-xs rounded-2xl flex flex-col items-center justify-center border border-[#F3D9A0]/30" title="Sortear uma prenda criativa" > <span className="flex items-center gap-1"> <Wine className="w-3.5 h-3.5 text-yellow-300" /> PRENDA
                  </span> <span className="text-[8px] opacity-70 font-normal">sortear prenda</span> </button> <button
                  onClick={handleSkip}
                  className="min-h-[50px] py-1.5 px-1 bg-[#241316] hover:bg-[#381B20] active:scale-[0.97] text-[#FDF1EC] font-sans font-bold text-xs rounded-2xl flex flex-col items-center justify-center border border-[#E9C987]/30" title="Pular esta carta e passar a vez" > <span className="flex items-center gap-1"> <SkipForward className="w-3.5 h-3.5 text-slate-300" /> PULAR
                  </span> <span className="text-[8px] opacity-70 font-normal">passar a vez</span> </button> </div> {/* Secundárias visíveis + mais ações recolhidas (primeira tela fecha acima da nav) */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button onClick={handleBanCard} className="min-h-[48px] px-2 rounded-full text-xs font-bold text-[#FDF1EC] flex items-center justify-center gap-1.5 bg-[#38101C] border border-[#E9C987]/40 shadow" title="Tirar esta carta do baralho, sem punição">
                  <X className="w-4 h-4" /> Não curtimos
                </button>
                <button onClick={handleCoolDown} className="min-h-[48px] px-2 rounded-full text-xs font-bold text-sky-200 flex items-center justify-center gap-1.5 bg-[#38101C] border border-sky-300/40 shadow" title="Voltar 1 nível de intensidade">
                  <Snowflake className="w-4 h-4" /> Esfriar nível
                </button>
              </div>
              <button type="button" onClick={() => setShowMoreActions((v) => !v)} aria-expanded={showMoreActions} className="w-full min-h-[42px] text-xs font-bold text-[#6D3542] underline underline-offset-4">
                {showMoreActions ? 'Menos ações' : 'Mais ações: coringa, resgate e parada segura'}
              </button>
              {showMoreActions && (
              <div className="space-y-2">
                <button onClick={handleCoringa} className="w-full min-h-[46px] py-2 bg-[#F5EAD0]/80 hover:bg-[#F5EAD0] border border-[#E9C987]/50 rounded-full text-[11px] text-[#6D3542] hover:text-[#6D1629] font-semibold flex items-center justify-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 text-[#6D1629]" /> Trocar Carta com Coringa (Gasta 20 pts • {coringas} disponíveis)
                </button>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button onClick={handleRescueCard} className="min-h-[46px] px-2 bg-[#1D050B] hover:bg-[#2C0812] text-[#F3D9A0] border border-[#E9C987]/40 rounded-full font-bold flex items-center justify-center gap-1" title="Carta Resgate: inverte quem pergunta e quem responde">
                    <HeartHandshake className="w-3.5 h-3.5 text-[#E9C987]" /> Resgate (Inverter)
                  </button>
                  <button onClick={handleSafeExit} className="min-h-[46px] px-2 bg-[#240306] hover:bg-[#38050A] text-rose-200 border border-rose-500/30 rounded-full font-bold flex items-center justify-center gap-1" title="Pausa segura sem constrangimento">
                    <ShieldAlert className="w-3.5 h-3.5" /> Parada Segura
                  </button>
                </div>
              </div> )}
            </div> </div> )}

          {/* Modal de Prenda Sorteada (Sem Repetição) */}
          {activePrenda && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"> <div className="card-pergaminho max-w-xs w-full p-5 border-2 border-[#E9C987] text-center space-y-4 shadow-2xl"> <div className="w-12 h-12 mx-auto rounded-full bg-[#6D1629] flex items-center justify-center text-white shadow"> <Wine className="w-6 h-6 text-[#F3D9A0]" /> </div> <div> <span className="text-[10px] font-cinzel font-bold text-[#6D1629] uppercase tracking-wider block"> PRENDA SORTEADA • {gameMode.toUpperCase()}{prendaRemaining !== null && prendaTotal > 0 ? ` • ${prendaRemaining} de ${prendaTotal} no baralho` : ''}
                  </span> <h3 className="font-cinzel font-bold text-base text-[#38101C] mt-0.5"> {activeTarget ? `${activeTarget.name}, pague a prenda:` : 'Hora da Prenda!'}
                  </h3> </div> <p className="font-serif text-sm sm:text-base font-bold text-[#38101C] leading-relaxed bg-[#FBF4E4] border border-[#E9C987]/40 rounded-xl p-3.5"> &ldquo;{activePrenda}&rdquo;
                </p> <div className="space-y-2 pt-1"> <button
                    onClick={handleConfirmPrenda}
                    className="w-full py-2.5 bg-gradient-to-r from-[#E9C987] via-[#F3D9A0] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 transition" > ✓ PRENDA PAGA • PRÓXIMA RODADA
                  </button> <button
                    onClick={() => {
                      audioPlayer.playCardReveal();
                      setActivePrenda(drawNextPrenda());
                    }}
                    className="w-full py-2 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] font-cinzel font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5" > <RefreshCw className="w-3.5 h-3.5" /> Sortear Outra Prenda
                  </button> <button
                    onClick={() => {
                      audioPlayer.playClick();
                      setActivePrenda(null);
                    }}
                    className="text-xs text-[#7A3B47] hover:text-[#38101C] font-medium block mx-auto pt-0.5" > Voltar para a Carta
                  </button> </div> </div> </div> )}

          {/* Overlay de Parada Segura (Consentimento & Respeito) */}
          {isSafePauseActive && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"> <div className="card-pergaminho max-w-xs w-full p-5 border-2 border-[#E9C987] text-center space-y-4 shadow-2xl"> <div className="w-12 h-12 mx-auto rounded-full bg-[#6D1629] flex items-center justify-center text-white shadow"> <ShieldAlert className="w-6 h-6 text-[#F3D9A0]" /> </div> <h3 className="font-cinzel font-bold text-base text-[#38101C]"> PARADA SEGURA ATIVADA
                </h3> <p className="text-xs text-[#6D3542] font-serif leading-relaxed"> A partida e o cronômetro estão pausados sem qualquer perda de pontos. Respirem, conversem e só continuem quando todos estiverem 100% confortáveis.
                </p> <div className="space-y-2 pt-1"> <button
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
                    className="w-full py-2.5 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] font-cinzel font-bold text-xs rounded-xl shadow transition" > Trocar Carta & Esfriar Clima (-1 Nível)
                  </button> <button
                    onClick={() => setIsSafePauseActive(false)}
                    className="w-full py-2 bg-[#EAD8B5] hover:bg-[#DFC699] text-[#38101C] font-cinzel font-bold text-xs rounded-xl transition" > Retomar Mesma Carta
                  </button> </div> </div> </div> )}
        </> )}
    </div> );
};
