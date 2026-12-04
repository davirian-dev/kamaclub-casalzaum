import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { GameView } from './components/GameView';
import { PositionsView } from './components/PositionsView';
import { RodaSetup } from './components/RodaSetup';
import { LugaresIdeiasView } from './components/LugaresIdeiasView';
import { ClubeVipModal } from './components/ClubeVipModal';
import { PinModal } from './components/PinModal';
import { ConquistasModal } from './components/ConquistasModal';
import { CriarPersonalizadoModal } from './components/CriarPersonalizadoModal';
import { audioPlayer } from './utils/audio';
import {
  INITIAL_POSITIONS,
  INITIAL_CHALLENGES,
  INITIAL_PLACES,
  INITIAL_IDEAS
} from './data/mockData';
import { Participant, GameMode, IdeaCard, Challenge, Position, PlaceCategory, MostLikelyCard, PrefereCard } from './types';
import { ShieldCheck, ExternalLink, Heart, Sparkles, MessageSquare, Download } from 'lucide-react';

function safeParseJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeParseNumber(key: string, fallback: number): number {
  const raw = localStorage.getItem(key);
  if (raw === null || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const App: React.FC = () => {
  // Se o usuário ainda não tiver cadastrado jogadores, inicia diretamente na tela de configuração
  const [currentTab, setCurrentTab] = useState<TabType>(() => {
    const parsed = safeParseJson<Participant[]>('kama_participants', []);
    if (Array.isArray(parsed) && parsed.length >= 2) {
      return 'jogar';
    }
    return 'roda';
  });
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isPanicActive, setIsPanicActive] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isVipModalOpen, setIsVipModalOpen] = useState(false);
  const [isConquistasModalOpen, setIsConquistasModalOpen] = useState(false);
  const [isCriarModalOpen, setIsCriarModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);
  const [currentPin, setCurrentPin] = useState(() => localStorage.getItem('kama_pin') || '');
  const [isPinLocked, setIsPinLocked] = useState(() => Boolean(localStorage.getItem('kama_pin')));
  const [isVip, setIsVip] = useState(() => localStorage.getItem('kama_vip') === 'true');
  const [score, setScore] = useState(() => safeParseNumber('kama_score', 120));
  const [coringas, setCoringas] = useState(() => safeParseNumber('kama_coringas', 3));
  const [roundNumber, setRoundNumber] = useState(() => safeParseNumber('kama_round_number', 1));

  // Desafios e Posições Customizadas salvas no navegador
  const [customChallenges, setCustomChallenges] = useState<Challenge[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kama_custom_challenges') || '[]');
    } catch {
      return [];
    }
  });

  const [customPositions, setCustomPositions] = useState<Position[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('kama_custom_positions') || '[]');
    } catch {
      return [];
    }
  });

  const [customMaisProvavel, setCustomMaisProvavel] = useState<MostLikelyCard[]>(() =>
    safeParseJson<MostLikelyCard[]>('kama_custom_mais_provavel', [])
  );

  const [customPrefere, setCustomPrefere] = useState<PrefereCard[]>(() =>
    safeParseJson<PrefereCard[]>('kama_custom_prefere', [])
  );

  // Instalação PWA (Android/Chrome + instrução dedicada para iPhone/iOS Safari)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [showIosBanner, setShowIosBanner] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    const ua = window.navigator.userAgent || '';
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
    if (isIos && !isStandalone && !localStorage.getItem('kama_ios_install_dismissed')) {
      setShowIosBanner(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
    }
    setDeferredPrompt(null);
  };

  // Participantes da Roda - inicia vazio por padrão para novos usuários
  const [participants, setParticipants] = useState<Participant[]>(() => {
    const saved = localStorage.getItem('kama_participants');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [];
  });

  // Clima da Partida (Kama +18 exige VIP)
  const [gameMode, setGameMode] = useState<GameMode>(() => {
    const saved = (localStorage.getItem('kama_game_mode') as GameMode) || 'esquenta';
    const vip = localStorage.getItem('kama_vip') === 'true';
    if (saved === 'kama' && !vip) return 'esquenta';
    return saved;
  });

  // Filtro tradicional (oculta LGBT/menage para quem quiser)
  const [hideLgbt, setHideLgbt] = useState(
    () => localStorage.getItem('kama_hide_lgbt') === 'true'
  );

  // Estado das Posições (Feitas, Favoritas, Fazer)
  const [donePositionIds, setDonePositionIds] = useState<string[]>(() =>
    safeParseJson<string[]>('kama_done_positions', [])
  );
  const [favoritePositionIds, setFavoritePositionIds] = useState<string[]>(() =>
    safeParseJson<string[]>('kama_fav_positions', [])
  );
  const [todoPositionIds, setTodoPositionIds] = useState<string[]>(() =>
    safeParseJson<string[]>('kama_todo_positions', [])
  );

  // Lugares e Ideias (persiste progresso dos itens marcados no localStorage)
  const [places, setPlaces] = useState<PlaceCategory[]>(() => {
    const savedDoneIds = new Set(safeParseJson<string[]>('kama_done_places', []));
    if (savedDoneIds.size === 0) return INITIAL_PLACES;
    return INITIAL_PLACES.map((cat) => ({
      ...cat,
      items: cat.items.map((it) => ({
        ...it,
        done: it.done || savedDoneIds.has(it.id)
      }))
    }));
  });
  const [ideas, setIdeas] = useState<IdeaCard[]>(() => {
    const saved = safeParseJson<IdeaCard[]>('kama_custom_ideas', []);
    return saved.length > 0 ? [...INITIAL_IDEAS, ...saved] : INITIAL_IDEAS;
  });

  // Persistência no LocalStorage
  useEffect(() => {
    localStorage.setItem('kama_participants', JSON.stringify(participants));
  }, [participants]);

  useEffect(() => {
    localStorage.setItem('kama_game_mode', gameMode);
  }, [gameMode]);

  useEffect(() => {
    localStorage.setItem('kama_hide_lgbt', String(hideLgbt));
  }, [hideLgbt]);

  useEffect(() => {
    localStorage.setItem('kama_done_positions', JSON.stringify(donePositionIds));
  }, [donePositionIds]);

  useEffect(() => {
    localStorage.setItem('kama_fav_positions', JSON.stringify(favoritePositionIds));
  }, [favoritePositionIds]);

  useEffect(() => {
    localStorage.setItem('kama_todo_positions', JSON.stringify(todoPositionIds));
  }, [todoPositionIds]);

  useEffect(() => {
    localStorage.setItem('kama_score', String(score));
  }, [score]);

  useEffect(() => {
    localStorage.setItem('kama_coringas', String(coringas));
  }, [coringas]);

  useEffect(() => {
    localStorage.setItem('kama_round_number', String(roundNumber));
  }, [roundNumber]);

  useEffect(() => {
    const doneIds = places.flatMap((cat) =>
      cat.items.filter((it) => it.done).map((it) => it.id)
    );
    localStorage.setItem('kama_done_places', JSON.stringify(doneIds));
  }, [places]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentTab]);

  // Alternar Áudio Sexy
  const handleToggleAudio = () => {
    const isPlaying = audioPlayer.toggle();
    setIsPlayingAudio(isPlaying);
  };

  // Modo Pânico / Discreto (Tela de notícias/calculadora falsa com 1 clique)
  const handlePanicMode = () => {
    if (isPlayingAudio) {
      audioPlayer.stop();
      setIsPlayingAudio(false);
    }
    setIsPanicActive(true);
  };

  // Desativar Modo Pânico (exige PIN caso esteja configurado)
  const handleUnlockPanic = () => {
    if (currentPin) {
      setIsPinLocked(true);
      setIsPinModalOpen(true);
    } else {
      setIsPanicActive(false);
    }
  };

  // Pontuação & Coringas
  const handleAddScore = (pts: number) => {
    setScore((prev) => prev + pts);
  };

  const handleUseCoringa = (): boolean => {
    if (coringas > 0 && score >= 20) {
      setCoringas((prev) => prev - 1);
      setScore((prev) => prev - 20);
      return true;
    }
    return false;
  };

  // Nova Rodada / Limpar Jogadores e Partida
  const handleResetGame = () => {
    setIsResetConfirmOpen(true);
  };

  const confirmResetGame = () => {
    setParticipants([]);
    localStorage.removeItem('kama_participants');
    setScore(0);
    localStorage.setItem('kama_score', '0');
    setCoringas(3);
    localStorage.setItem('kama_coringas', '3');
    setRoundNumber(1);
    localStorage.setItem('kama_round_number', '1');
    setCurrentTab('roda');
    setIsResetConfirmOpen(false);
    showToast('Nova rodada iniciada! Suas posições favoritas e concluídas foram mantidas.');
  };
  const handleToggleDone = (id: string) => {
    setDonePositionIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
    if (!donePositionIds.includes(id)) {
      handleAddScore(40);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavoritePositionIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleToggleTodo = (id: string) => {
    setTodoPositionIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // Alternar Item de Lugares (só pontua ao marcar como feito)
  const handleTogglePlaceItem = (catId: string, itemId: string) => {
    const targetItem = places
      .find((cat) => cat.id === catId)
      ?.items.find((it) => it.id === itemId);
    const willBeDone = targetItem ? !targetItem.done : false;

    setPlaces((prev) =>
      prev.map((cat) => {
        if (cat.id !== catId) return cat;
        return {
          ...cat,
          items: cat.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it))
        };
      })
    );
    if (willBeDone) {
      handleAddScore(25);
    } else {
      setScore((prev) => Math.max(0, prev - 25));
    }
  };

  // Adicionar Nova Ideia Customizada
  const handleAddCustomIdea = (idea: IdeaCard) => {
    setIdeas((prev) => [idea, ...prev]);
    const customOnly = ideas.filter((i) => i.id.startsWith('custom-'));
    localStorage.setItem('kama_custom_ideas', JSON.stringify([idea, ...customOnly]));
    handleAddScore(50);
  };

  // Adicionar Desafio Customizado
  const handleAddCustomChallenge = (ch: Challenge) => {
    setCustomChallenges((prev) => [ch, ...prev]);
    localStorage.setItem('kama_custom_challenges', JSON.stringify([ch, ...customChallenges]));
    handleAddScore(30);
  };

  // Adicionar Posição Customizada
  const handleAddCustomPosition = (pos: Position) => {
    setCustomPositions((prev) => [pos, ...prev]);
    localStorage.setItem('kama_custom_positions', JSON.stringify([pos, ...customPositions]));
    handleAddScore(40);
  };

  const handleAddCustomMaisProvavel = (card: MostLikelyCard) => {
    setCustomMaisProvavel((prev) => {
      const next = [card, ...prev];
      localStorage.setItem('kama_custom_mais_provavel', JSON.stringify(next));
      return next;
    });
    handleAddScore(30);
  };

  const handleAddCustomPrefere = (card: PrefereCard) => {
    setCustomPrefere((prev) => {
      const next = [card, ...prev];
      localStorage.setItem('kama_custom_prefere', JSON.stringify(next));
      return next;
    });
    handleAddScore(30);
  };

  // Ativação VIP Mercado Pago
  const handleActivateVip = () => {
    setIsVip(true);
    localStorage.setItem('kama_vip', 'true');
    setIsVipModalOpen(false);
    showToast('Parabéns! Seu Acesso VIP do Clube do Casalzão foi ativado com sucesso!');
  };

  // Verificação automática de retorno do Checkout Mercado Pago OU Pix pendente salvo no navegador
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const vipStatus = params.get('vip_status');
    const paymentId = params.get('payment_id') || params.get('collection_id');

    const verifyAndUnlock = (idToVerify: string, showPendingToast: boolean) => {
      fetch(`/api/mercadopago/verify-payment?payment_id=${encodeURIComponent(idToVerify)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.approved) {
            localStorage.removeItem('kama_pending_pix');
            setIsVip(true);
            localStorage.setItem('kama_vip', 'true');
            showToast('Pagamento aprovado no Mercado Pago! Seu Acesso VIP foi liberado.');
          } else if (showPendingToast) {
            showToast('Pagamento ainda em processamento. Assim que aprovar, seu VIP será liberado.');
          }
        })
        .catch(() => {
          if (showPendingToast) {
            showToast('Não foi possível verificar o pagamento agora. Tente novamente em instantes.');
          }
        });
    };

    if (vipStatus === 'success' && paymentId) {
      verifyAndUnlock(paymentId, true);
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (vipStatus) {
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (localStorage.getItem('kama_vip') !== 'true') {
      const pendingPix = safeParseJson<{ payment_id?: string; expires_at?: string } | null>(
        'kama_pending_pix',
        null
      );
      if (
        pendingPix?.payment_id &&
        pendingPix?.expires_at &&
        new Date(pendingPix.expires_at).getTime() > Date.now()
      ) {
        verifyAndUnlock(pendingPix.payment_id, false);
      }
    }
  }, []);

  // TELA DE PÂNICO DISCRETA
  if (isPanicActive) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 text-slate-100 p-6 flex flex-col justify-between font-sans">
        <div>
          <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
            <h1 className="text-lg font-bold">Portal de Notícias Financeiras & Tech</h1>
            <span className="text-xs text-slate-400">Atualizado agora</span>
          </div>
          <div className="space-y-3 text-sm text-slate-300">
            <div className="p-3 bg-slate-800 rounded-lg">
              <h2 className="font-bold text-white text-sm mb-1">Mercados Globais Fecham em Alta com IA</h2>
              <p className="text-xs text-slate-400">Investimentos em inteligência artificial e computação em nuvem superam expectativas no trimestre.</p>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg">
              <h2 className="font-bold text-white text-sm mb-1">Dólar Estável e Boas Perspectivas de Exportação</h2>
              <p className="text-xs text-slate-400">Indicadores apontam solidez nos mercados emergentes e inflação sob controle.</p>
            </div>
          </div>
        </div>

        <div className="text-center pt-4">
          <button
            onClick={handleUnlockPanic}
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-medium text-slate-200 transition"
          >
            Destravar e Voltar ao App
          </button>
        </div>

        <PinModal
          isOpen={isPinModalOpen}
          onClose={() => setIsPinModalOpen(false)}
          currentPin={currentPin}
          onSavePin={(pin) => {
            setCurrentPin(pin);
            if (pin) {
              localStorage.setItem('kama_pin', pin);
            } else {
              localStorage.removeItem('kama_pin');
              setIsPinLocked(false);
            }
          }}
          onUnlockSuccess={() => {
            setIsPinLocked(false);
            setIsPanicActive(false);
            setIsPinModalOpen(false);
          }}
          isLockedScreen={true}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#110103] flex justify-center items-start sm:py-6">
      {/* Contêiner Principal: No celular ocupa 100% da largura/altura sem travar rolagem; no PC centraliza com moldura */}
      <div className="w-full sm:max-w-md min-h-screen bg-damasco text-[#F6EAD2] flex flex-col relative shadow-[0_0_50px_rgba(0,0,0,0.9)] sm:rounded-[36px] sm:border-[5px] sm:border-[#380710]">
        
        {/* Banner de Instalação PWA no Celular (Android / Desktop) */}
        {showInstallBanner && (
          <div className="bg-gradient-to-r from-amber-600 to-yellow-500 text-black px-3 py-1.5 flex items-center justify-between text-xs font-bold z-50 shadow-md sticky top-0">
            <div className="flex items-center gap-1.5">
              <Download className="w-4 h-4" />
              <span>Instalar Kama & Desafios no Celular?</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleInstallClick}
                className="bg-black text-white px-2 py-0.5 rounded text-[10px] font-cinzel"
              >
                Instalar
              </button>
              <button
                onClick={() => setShowInstallBanner(false)}
                className="text-black/70 font-bold"
                aria-label="Fechar aviso de instalação"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Dica de Instalação na Tela de Início para iPhone / iOS */}
        {!showInstallBanner && showIosBanner && (
          <div className="bg-gradient-to-r from-amber-600 to-yellow-500 text-black px-3 py-1.5 pt-[max(6px,env(safe-area-inset-top))] flex items-center justify-between gap-2 text-[11px] font-bold z-50 shadow-md">
            <div className="flex items-center gap-1.5 leading-tight">
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>No iPhone: toque em Compartilhar (↑) e &ldquo;Adicionar à Tela de Início&rdquo;</span>
            </div>
            <button
              onClick={() => {
                localStorage.setItem('kama_ios_install_dismissed', 'true');
                setShowIosBanner(false);
              }}
              className="text-black/80 font-bold px-1"
              aria-label="Fechar dica para iPhone"
            >
              ✕
            </button>
          </div>
        )}

        {/* Header Fixo */}
        <Header
          isPlayingAudio={isPlayingAudio}
          onToggleAudio={handleToggleAudio}
          onPanicMode={handlePanicMode}
          onOpenPinModal={() => setIsPinModalOpen(true)}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenConquistasModal={() => setIsConquistasModalOpen(true)}
          onOpenCriarModal={() => setIsCriarModalOpen(true)}
          isVip={isVip}
          score={score}
          coringas={coringas}
        />

        {/* Conteúdo Principal com Rolagem 100% Livre */}
        <main className="flex-1 p-3.5 pb-28">
          {currentTab === 'jogar' && (
            <GameView
              challenges={[...INITIAL_CHALLENGES, ...customChallenges]}
              participants={participants}
              gameMode={gameMode}
              hideLgbt={hideLgbt}
              onAddScore={handleAddScore}
              onUseCoringa={handleUseCoringa}
              score={score}
              coringas={coringas}
              roundNumber={roundNumber}
              onChangeRound={setRoundNumber}
              onNotify={showToast}
              onGoToSetup={() => setCurrentTab('roda')}
              onResetGame={handleResetGame}
              isVip={isVip}
              onOpenVipModal={() => setIsVipModalOpen(true)}
              customMaisProvavel={customMaisProvavel}
              customPrefere={customPrefere}
            />
          )}

          {currentTab === 'posicoes' && (
            <div className="px-4 py-10 flex flex-col items-center justify-center text-center">
              <div className="w-full max-w-sm rounded-3xl bg-gradient-to-b from-[#2A040C] to-[#160104] border border-[#D4AF37]/40 p-7 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
                <span className="inline-block px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#FFDF78] text-[11px] font-bold uppercase tracking-widest mb-4">
                  Em breve
                </span>
                <h2 className="text-2xl font-serif font-bold text-[#F6EAD2] mb-2">
                  Galeria de Posições
                </h2>
                <p className="text-sm text-[#F6EAD2]/75 leading-relaxed mb-6">
                  Estamos preparando novas ilustrações e filtros exclusivos para esta seção. Enquanto isso, aproveite todos os minijogos e desafios na aba Jogar.
                </p>
                <button
                  onClick={() => setCurrentTab('jogar')}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#FFDF78] to-[#D4AF37] text-[#160104] font-bold text-sm shadow-[0_4px_18px_rgba(212,175,55,0.35)] active:scale-95 transition-transform"
                >
                  Ir para Jogar
                </button>
              </div>
            </div>
          )}

          {currentTab === 'roda' && (
            <RodaSetup
              participants={participants}
              gameMode={gameMode}
              onUpdateParticipants={setParticipants}
              onChangeGameMode={setGameMode}
              hideLgbt={hideLgbt}
              onToggleHideLgbt={setHideLgbt}
              isVip={isVip}
              onOpenVipModal={() => setIsVipModalOpen(true)}
              onResetAll={handleResetGame}
              onStartGame={() => setCurrentTab('jogar')}
            />
          )}

          {currentTab === 'lugares' && (
            <LugaresIdeiasView
              places={places}
              ideas={ideas}
              participants={participants}
              onTogglePlaceItem={handleTogglePlaceItem}
              onAddCustomIdea={handleAddCustomIdea}
              onAddScore={handleAddScore}
              gameMode={gameMode}
              hideLgbt={hideLgbt}
              isVip={isVip}
              onOpenVipModal={() => setIsVipModalOpen(true)}
            />
          )}

          {currentTab === 'clube' && (
            <div className="space-y-4 pb-20 text-center">
              <div className="card-pergaminho p-5 border border-[#D4AF37]/60 space-y-3">
                <img
                  src="/assets/logo-crest.jpg"
                  alt="Clube do Casalzão"
                  className="w-20 h-20 rounded-full mx-auto border-2 border-[#D4AF37] object-cover shadow-lg"
                />
                <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
                  ECOSSISTEMA CLUBE DO CASALZÃO
                </h2>
                <p className="text-xs text-[#5C2B1D] font-serif leading-relaxed">
                  Bem-vindo ao espaço oficial do Davi e Mari. Aqui você encontra novidades exclusivas, bastidores, nossa comunidade e atualizações do Kama & Desafios.
                </p>

                <div className="space-y-2 pt-2">
                  <a
                    href="https://clubcasalzaum.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-[#8A0E26] hover:bg-[#A31230] text-white rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Acessar Landing Page Oficial
                  </a>

                  <a
                    href="https://casalzaumofc.vercel.app/links"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-yellow-500 text-black rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <Heart className="w-3.5 h-3.5" /> Nossas Redes Sociais Oficiais
                  </a>

                  <div className="pt-4 flex items-center justify-center gap-4 text-[11px] text-[#5C2B1D]/80">
                    <a href="/privacidade.html" className="hover:text-[#2E0B12] underline underline-offset-2">
                      Privacidade & LGPD
                    </a>
                    <span>•</span>
                    <a href="/termos.html" className="hover:text-[#2E0B12] underline underline-offset-2">
                      Termos & 18+
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Navegação Inferior Fixa */}
        <BottomNav currentTab={currentTab} onChangeTab={setCurrentTab} />

        {/* Modais Globais */}
        <ClubeVipModal
          isOpen={isVipModalOpen}
          onClose={() => setIsVipModalOpen(false)}
          isVip={isVip}
          onActivateVip={handleActivateVip}
        />

        <PinModal
          isOpen={isPinModalOpen || (isPinLocked && Boolean(currentPin))}
          onClose={() => {
            if (!isPinLocked) setIsPinModalOpen(false);
          }}
          currentPin={currentPin}
          onSavePin={(pin) => {
            setCurrentPin(pin);
            if (pin) {
              localStorage.setItem('kama_pin', pin);
            } else {
              localStorage.removeItem('kama_pin');
              setIsPinLocked(false);
            }
          }}
          onUnlockSuccess={() => {
            setIsPinLocked(false);
            setIsPanicActive(false);
            setIsPinModalOpen(false);
          }}
          onLockNow={() => {
            if (currentPin) {
              if (isPlayingAudio) {
                audioPlayer.stop();
                setIsPlayingAudio(false);
              }
              setIsPinLocked(true);
            }
          }}
          isLockedScreen={isPinLocked && Boolean(currentPin)}
        />

        <ConquistasModal
          isOpen={isConquistasModalOpen}
          onClose={() => setIsConquistasModalOpen(false)}
          score={score}
          donePositionsCount={donePositionIds.length}
          donePlacesCount={places.reduce((acc, cat) => acc + cat.items.filter((it) => it.done).length, 0)}
          roundNumber={roundNumber}
        />

        <CriarPersonalizadoModal
          isOpen={isCriarModalOpen}
          onClose={() => setIsCriarModalOpen(false)}
          onAddChallenge={handleAddCustomChallenge}
          onAddPosition={handleAddCustomPosition}
          onAddMaisProvavel={handleAddCustomMaisProvavel}
          onAddPrefere={handleAddCustomPrefere}
          onNotify={showToast}
          isVip={isVip}
          customCount={
            customChallenges.length +
            customPositions.length +
            customMaisProvavel.length +
            customPrefere.length
          }
          onOpenVipModal={() => setIsVipModalOpen(true)}
        />

        {/* Modal de Confirmação: Nova Rodada */}
        {isResetConfirmOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="card-pergaminho max-w-xs w-full p-5 border-2 border-[#D4AF37] text-center space-y-4">
              <h3 className="font-cinzel font-bold text-base text-[#2E0B12]">
                INICIAR NOVA RODADA?
              </h3>
              <p className="text-xs text-[#5C2B1D] font-serif leading-relaxed">
                Isso vai limpar os jogadores configurados, zerar os pontos da rodada e reiniciar para a Rodada #1.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="py-2 bg-[#EEDBB7] hover:bg-[#E2CA9E] text-[#421913] font-cinzel font-bold text-xs rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmResetGame}
                  className="py-2 bg-[#8A0E26] hover:bg-[#A31230] text-white font-cinzel font-bold text-xs rounded-xl shadow transition"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Global no Tema do App */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-xs w-[90%] bg-[#1C0307]/95 border border-[#D4AF37] text-[#FFDF78] px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-sans text-center"
          >
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
};
