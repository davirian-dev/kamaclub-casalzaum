import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { Header } from './components/Header';
// Telas/modais pesados fora do bundle inicial (21/12/2026, celular
// fraco): baixam ao abrir a aba/modal. O service worker precacheia os
// chunks, então offline continua completo. PinModal fica eager de
// propósito: a tela de bloqueio não pode atrasar nem piscar conteúdo.
const PositionsTab = React.lazy(() =>
  import('./components/PositionsTab').then((m) => ({ default: m.PositionsTab }))
);
const LugaresIdeiasView = React.lazy(() =>
  import('./components/LugaresIdeiasView').then((m) => ({ default: m.LugaresIdeiasView }))
);
const ClubeVipModal = React.lazy(() =>
  import('./components/ClubeVipModal').then((m) => ({ default: m.ClubeVipModal }))
);
const ConquistasModal = React.lazy(() =>
  import('./components/ConquistasModal').then((m) => ({ default: m.ConquistasModal }))
);
const CriarPersonalizadoModal = React.lazy(() =>
  import('./components/CriarPersonalizadoModal').then((m) => ({ default: m.CriarPersonalizadoModal }))
);

const TabLoading: React.FC = () => (
  <div role="status" className="card-pergaminho p-6 text-center text-sm font-serif text-[#6D3542]">
    Carregando…
  </div>
);

// Modal lazy monta na 1ª abertura e fica montado (estado/rascunho
// preservados ao fechar e reabrir, igual ao comportamento anterior).
const LazyModal: React.FC<{ open: boolean; children: React.ReactNode }> = ({ open, children }) => {
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => { if (open) setEverOpened(true); }, [open ]);
  if (!everOpened && !open) return null;
  return <Suspense fallback={null}>{children}</Suspense>;
};

import { BottomNav, TabType } from './components/BottomNav';
import { GameView } from './components/GameView';
import type { PositionReview } from './components/PositionsView';
import { RodaSetup } from './components/RodaSetup';
import { PinModal } from './components/PinModal';
import { audioPlayer, isTapSoundEnabled, setTapSoundEnabled } from './utils/audio';
import { track } from './utils/analytics';
import { sanitizeImportedExtraLocal, sanitizeImportedCustomPositions } from './utils/backupImport';
import { hashPin, verifyPin, isHashedPin } from './utils/pin';
import { ShareButtons } from './components/ShareButtons';
import { Formation } from './utils/positionFilters';
import { isSensitiveFormation } from './components/AgreementsDialog';
import { pickDailyId, nextDailySeen } from './utils/deck';
import { ContinueCard, DailyStrip, ReminderCard, ReminderBanner } from './components/RetentionCards';
import { PacksView } from './components/PacksView';
import { ComoJogarBox } from './components/ComoJogarBox';
import { isReminderDue, downloadReminderIcs } from './utils/reminder';
import { applyDailyCaps, clampCustomPoints, coupleLevelFromXp, legacyLevelXp, type DailyGain } from './utils/progressao';
import { hasValidAgeConfirmation } from './components/AgeGate';
import {
  registerServiceWorker,
  showLocalReminder,
  syncReminderPrefsToSw,
  tryRegisterPeriodicSync,
  subscribeToPush,
  updatePushSchedule,
  unsubscribeFromPush,
} from './utils/push';
import {
  INITIAL_CHALLENGES,
  INITIAL_PLACES,
  INITIAL_IDEAS
} from './data/mockData';
import { Participant, GameMode, IdeaCard, Challenge, Position, PlaceCategory, MostLikelyCard, PrefereCard } from './types';
import { ShieldCheck, ExternalLink, Heart, Sparkles, MessageSquare, Download, Upload } from 'lucide-react';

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


// Carta/desafio do dia: muda com a data, sem repetir as já vistas
// até fechar o ciclo. Tudo local, nada sai do celular.
function localDateKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function pickDailyIdea(seenIds: string[]): IdeaCard {
  const today = localDateKey();
  let hash = 0;
  for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
  const id = pickDailyId(INITIAL_IDEAS.map((i) => i.id), seenIds, hash);
  return INITIAL_IDEAS.find((i) => i.id === id) || INITIAL_IDEAS[0];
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
  // Som de toque de menu/botões: padrão DESLIGADO (discrição +18),
  // ligado só pelo toggle no menu do Header e persistido (kama_tap_sound).
  const [tapSoundOn, setTapSoundOn] = useState(() => isTapSoundEnabled());
  const [isPanicActive, setIsPanicActive] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isVipModalOpen, setIsVipModalOpen] = useState(false);
  const [isConquistasModalOpen, setIsConquistasModalOpen] = useState(false);
  const [isCriarModalOpen, setIsCriarModalOpen] = useState(false);
  const [liteManual, setLiteManual] = useState(() => { try { return localStorage.getItem('kama_lite_manual') === 'true'; } catch { return false; } });
  const toggleLite = () => {
    const next = !liteManual; setLiteManual(next);
    try { localStorage.setItem('kama_lite_manual', String(next)); } catch { /* vale nesta visita */ }
    document.documentElement.classList.toggle('kama-lite', next);
    if (next && !document.getElementById('kama-lite-style')) {
      const st = document.createElement('style'); st.id = 'kama-lite-style';
      st.textContent = '.kama-lite *, .kama-lite *::before, .kama-lite *::after { backdrop-filter:none !important; -webkit-backdrop-filter:none !important; animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; } .kama-lite .kama-glass { box-shadow:0 4px 14px rgba(0,0,0,.35); }';
      document.head.appendChild(st);
    }
    showToast(next ? 'Modo leve ligado: menos efeito, mesmo jogo.' : 'Modo leve desligado.');
  };
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  // Voltar do Android fecha o modal aberto em vez de sair do app
  const anyModalOpen = isVipModalOpen || isConquistasModalOpen || isCriarModalOpen || isResetConfirmOpen;
  useEffect(() => {
    if (!anyModalOpen) return;
    window.history.pushState({ kamaModal: true }, '');
    const onPop = () => {
      setIsVipModalOpen(false);
      setIsConquistasModalOpen(false);
      setIsCriarModalOpen(false);
      setIsResetConfirmOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [anyModalOpen]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const originalTitleRef = useRef<string>(document.title || 'KamaClub Casalzaum');
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);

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
  // kama_pin guarda hash PBKDF2 (utils/pin.ts); valor puro é legado e
  // migra no primeiro destrave/alteração bem-sucedido.
  const [currentPin, setCurrentPin] = useState(() => localStorage.getItem('kama_pin') || '');
  const handleSavePin = async (pin: string) => {
    if (!pin) {
      setCurrentPin('');
      localStorage.removeItem('kama_pin');
      setIsPinLocked(false);
      return;
    }
    const hashed = await hashPin(pin);
    setCurrentPin(hashed);
    try { localStorage.setItem('kama_pin', hashed); } catch { /* vale nesta visita */ }
  };
  const handleVerifyPin = async (entered: string): Promise<boolean> => {
    const ok = await verifyPin(currentPin, entered);
    if (ok && currentPin && !isHashedPin(currentPin)) {
      // Migra legado em claro pra hash sem o usuário perceber.
      void handleSavePin(entered);
    }
    return ok;
  };
  const [isPinLocked, setIsPinLocked] = useState(() => Boolean(localStorage.getItem('kama_pin')));
  const [isVip, setIsVip] = useState(() => localStorage.getItem('kama_vip') === 'true');
  const [vipCode, setVipCode] = useState(() => localStorage.getItem('kama_vip_code') || '');
  // Origem do VIP neste aparelho: 'pago' | 'cortesia' | '' (legado/sem marca).
  const [vipSource, setVipSource] = useState(() => localStorage.getItem('kama_vip_source') || '');
  const [score, setScore] = useState(() => safeParseNumber('kama_score', 120));
  const [coringas, setCoringas] = useState(() => safeParseNumber('kama_coringas', 3));
  const [roundNumber, setRoundNumber] = useState(() => safeParseNumber('kama_round_number', 1));
  // XP de nível separado do saldo e monotônico (utils/progressao.ts).
  // Migração suave: sem kama_level_xp gravado, entra o XP da fórmula
  // antiga — ninguém perde nível já ganho na correção de equilíbrio.
  const [levelXp, setLevelXp] = useState(() => {
    const stored = localStorage.getItem('kama_level_xp');
    if (stored !== null) return Math.max(0, safeParseNumber('kama_level_xp', 0));
    return legacyLevelXp(safeParseNumber('kama_score', 120), safeParseNumber('kama_streak', 0), safeParseNumber('kama_round_number', 1));
  });

  // Retenção local: sequência de dias, carta do dia e cartas favoritas
  const [streak, setStreak] = useState(() => safeParseNumber('kama_streak', 0));
  const [seenIdeaIds, setSeenIdeaIds] = useState<string[]>(() => safeParseJson<string[]>('kama_seen_ideas', [])
  );
  const [favIdeaIds, setFavIdeaIds] = useState<string[]>(() => safeParseJson<string[]>('kama_fav_ideas', [])
  );
  const [dailyDoneDate, setDailyDoneDate] = useState(
    () => localStorage.getItem('kama_daily_done') || '' );
  // A carta de hoje fica fixada na data (recarregar não troca a carta)
  const [dailyIdea] = useState<IdeaCard>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('kama_daily_idea') || 'null');
      if (saved?.date === localDateKey()) {
        const found = INITIAL_IDEAS.find((i) => i.id === saved.id);
        if (found) return found;
      }
    } catch { /* segue para sortear */ }
    const picked = pickDailyIdea(safeParseJson<string[]>('kama_seen_ideas', []));
    try {
      localStorage.setItem('kama_daily_idea', JSON.stringify({ date: localDateKey(), id: picked.id }));
    } catch { /* sem armazenamento, vale nesta visita */ }
    return picked;
  });
  const isDailyDone = dailyDoneDate === localDateKey();

  // Foto do armazenamento na abertura, ANTES dos efeitos gravarem os
  // defaults (score inicial 120, rodada 1): é o que separa usuário novo
  // de quem já tem progresso real neste aparelho.
  const [openingSnapshot] = useState(() => ({
    lastVisit: localStorage.getItem('kama_last_visit') || '',
    seenCount: safeParseJson<string[]>('kama_seen_ideas', []).length,
    hadScore: localStorage.getItem('kama_score') !== null,
  }));

  // Lembrete opt-in local (Etapa 2): preferência só neste aparelho.
  const [reminderEnabled, setReminderEnabled] = useState(
    () => localStorage.getItem('kama_reminder_enabled') === 'true');
  const [reminderTime, setReminderTime] = useState(
    () => localStorage.getItem('kama_reminder_time') || '21:00');
  const [showReminderBanner, setShowReminderBanner] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => ('Notification' in window ? Notification.permission : 'unsupported'));

  useEffect(() => {
    const today = localDateKey();
    const yesterday = localDateKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
    const last = localStorage.getItem('kama_last_visit') || '';
    if (last !== today) {
      const next = last === yesterday ? safeParseNumber('kama_streak', 0) + 1 : 1;
      setStreak(next);
      localStorage.setItem('kama_streak', String(next));
      localStorage.setItem('kama_last_visit', today);
    }
    // Marca a carta de hoje como vista (não repete até fechar o ciclo)
    setSeenIdeaIds((prev) => {
      const next = nextDailySeen(INITIAL_IDEAS.map((i) => i.id), prev, dailyIdea.id);
      if (next.length === prev.length && next.every((id, i) => id === prev[i])) return prev;
      localStorage.setItem('kama_seen_ideas', JSON.stringify(next));
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDailyDone = () => {
    if (isDailyDone) return;
    const today = localDateKey();
    setDailyDoneDate(today);
    localStorage.setItem('kama_daily_done', today);
    track('daily_card_done');
    handleAddScore(20);
    showToast('Carta do dia feita! +20 pontos para o casal. ');
  };

  // Pacotes temáticos (Etapa 3): pontos e rodada integrados ao jogo.
  const handleCompletePackCard = (points: number, advanceRound: boolean) => {
    if (points > 0) handleAddScore(points);
    if (advanceRound) setRoundNumber((prev) => prev + 1);
  };

  const handleToggleFavIdea = (id: string) => {
    setFavIdeaIds((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      localStorage.setItem('kama_fav_ideas', JSON.stringify(next));
      return next;
    });
  };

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

  const [customMaisProvavel, setCustomMaisProvavel] = useState<MostLikelyCard[]>(() => safeParseJson<MostLikelyCard[]>('kama_custom_mais_provavel', [])
  );

  const [customPrefere, setCustomPrefere] = useState<PrefereCard[]>(() => safeParseJson<PrefereCard[]>('kama_custom_prefere', [])
  );

  // Instalação PWA (Android/Chrome + instrução dedicada para iPhone/iOS Safari)
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [showIosBanner, setShowIosBanner] = useState(false);
  const [iosInstallHint, setIosInstallHint] = useState('');

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!localStorage.getItem('kama_install_dismissed')) setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    const ua = window.navigator.userAgent || '';
    // iPad moderno se apresenta como Mac com toque (sem "iPad" no UA).
    const isIos = /iPhone|iPad|iPod/i.test(ua)
      || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    // Adicionar a Tela de Inicio (e push) no iOS so pelo Safari: Chrome/
    // Firefox/Edge do iPhone nao instalam web app do mesmo jeito.
    const isIosSafari = isIos && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    setIosInstallHint(isIosSafari
      ? 'No iPhone/iPad: toque em Compartilhar (\u2191) e \u201cAdicionar \u00e0 Tela de In\u00edcio\u201d'
      : 'No iPhone/iPad: abra esta p\u00e1gina no Safari, toque em Compartilhar (\u2191) e \u201cAdicionar \u00e0 Tela de In\u00edcio\u201d');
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
    () => localStorage.getItem('kama_hide_lgbt') === 'true' );

  // Formação escolhida (casal, ménage, troca...): salva no aparelho,
  // filtra o guia sem esconder o catálogo de quem não escolher.
  const [formation, setFormation] = useState<Formation | null>(() => {
    const saved = localStorage.getItem('kama_formation');
    const valid: Formation[] = ['casal', 'dois-homens', 'duas-mulheres', 'trans-nb', 'menage', 'trisal', 'troca', 'grupo', 'solo', 'distancia'];
    const f = valid.includes(saved as Formation) ? (saved as Formation) : null;
    // Formação sensível nunca sobrevive ao fechamento: combinados são da sessão.
    if (isSensitiveFormation(f)) { try { localStorage.removeItem('kama_formation'); } catch { /* ok */ } return null; }
    return f;
  });
  const handleChangeFormation = (f: Formation | null, agreementsConfirmed = false) => {
    // Combinados não são contornáveis: formação sensível só liga com o
    // diálogo confirmado nesta sessão e nunca é salva no aparelho.
    if (isSensitiveFormation(f) && !agreementsConfirmed) return;
    setFormation(f);
    try {
      if (f && !isSensitiveFormation(f)) localStorage.setItem('kama_formation', f);
      else localStorage.removeItem('kama_formation');
    } catch { /* vale nesta visita */ }
  };

  // Estado das Posições (Feitas, Favoritas, Fazer)
  const [donePositionIds, setDonePositionIds] = useState<string[]>(() => safeParseJson<string[]>('kama_done_positions', [])
  );
  const [favoritePositionIds, setFavoritePositionIds] = useState<string[]>(() => safeParseJson<string[]>('kama_fav_positions', [])
  );
  const [todoPositionIds, setTodoPositionIds] = useState<string[]>(() => safeParseJson<string[]>('kama_todo_positions', [])
  );
  // Avaliação do casal + nota privada por posição (só neste aparelho)
  const [positionReviews, setPositionReviews] = useState<Record<string, PositionReview>>(
    () => safeParseJson<Record<string, PositionReview>>('kama_position_reviews', {})
  );
  const handleSaveReview = (id: string, review: PositionReview) => {
    setPositionReviews((prev) => {
      const next = { ...prev };
      if (review.stars <= 0 && !review.note.trim()) delete next[id];
      else next[id] = review;
      try { localStorage.setItem('kama_position_reviews', JSON.stringify(next)); } catch { /* vale nesta visita */ }
      return next;
    });
  };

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

  // --- Retenção (Etapa 2) ---
  const isReturningUser =
    (openingSnapshot.lastVisit !== '' && openingSnapshot.lastVisit !== localDateKey()) ||
    openingSnapshot.seenCount > 1;
  // Progresso real: rodada avançada, ou pontos diferentes do bônus inicial
  // (120) já gravados, ou posições feitas. Usuário novo não vê card vazio.
  const hasGameProgress =
    roundNumber > 1 ||
    donePositionIds.length > 0 ||
    (openingSnapshot.hadScore && score > 0 && score !== 120);
  const showContinueCard = hasGameProgress || (isReturningUser && !isDailyDone);
  const gameModeLabel =
    gameMode === 'kama' ? 'Kama +18' : gameMode === 'amigos' ? 'Amigos' : 'Esquenta';

  const handleOpenDaily = () => {
    track('daily_card_open');
    setShowReminderBanner(false);
    setCurrentTab('clube');
  };

  const handleContinue = () => {
    track('continue_click');
    if (hasGameProgress) {
      setCurrentTab('jogar');
      // Leva até o jogo (o card fica no topo da aba Jogar).
      window.setTimeout(() => {
        document
          .getElementById('kama-game-anchor')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      handleOpenDaily();
    }
  };

  // Service worker só depois do gate +18 confirmado.
  useEffect(() => {
    if (!hasValidAgeConfirmation()) return;
    void registerServiceWorker();
    if (reminderEnabled) {
      void syncReminderPrefsToSw(true, reminderTime);
      void tryRegisterPeriodicSync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleReminder = (next: boolean) => {
    setReminderEnabled(next);
    try {
      localStorage.setItem('kama_reminder_enabled', String(next));
      localStorage.setItem('kama_reminder_time', reminderTime);
    } catch { /* vale nesta visita */ }
    void syncReminderPrefsToSw(next, reminderTime);
    if (next) {
      void tryRegisterPeriodicSync();
      void subscribeToPush(reminderTime).then((result) => {
        if (result === 'subscribed') track('push_subscribed');
      });
      track('reminder_optin');
      showToast('Lembrete ligado neste aparelho. Ele aparece ao abrir o app depois do horário.');
    } else {
      void unsubscribeFromPush();
      setShowReminderBanner(false);
      showToast('Lembrete desligado.');
    }
  };

  const handleReminderTimeChange = (time: string) => {
    if (!time) return;
    setReminderTime(time);
    try { localStorage.setItem('kama_reminder_time', time); } catch { /* idem */ }
    void syncReminderPrefsToSw(reminderEnabled, time);
    if (reminderEnabled) void updatePushSchedule(time);
  };

  const handleRequestNotification = async () => {
    if (!('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === 'granted') showToast('Notificação permitida neste aparelho.');
    } catch { /* navegador recusou; lembrete interno segue */ }
  };

  const handleAddToCalendar = () => {
    downloadReminderIcs(reminderTime);
    track('calendar_add');
    showToast('Arquivo do lembrete baixado — abra pra adicionar no calendário.');
  };

  // Lembrete interno: ao abrir/voltar ao app depois do horário, com a carta
  // pendente, mostra 1x por dia (+ Notification local se houver permissão).
  // Não é push: com o app fechado nada dispara (ver texto no card).
  useEffect(() => {
    if (!reminderEnabled || isDailyDone) return;
    const check = () => {
      const today = localDateKey();
      if (!isReminderDue(reminderTime)) return;
      if (localStorage.getItem('kama_reminder_last_shown') === today) return;
      try { localStorage.setItem('kama_reminder_last_shown', today); } catch { /* idem */ }
      setShowReminderBanner(true);
      track('reminder_shown');
      void showLocalReminder(); // via SW: funciona no Android e no desktop
    };
    check();
    const timer = window.setInterval(check, 60 * 1000);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [reminderEnabled, reminderTime, isDailyDone]);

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
    localStorage.setItem('kama_level_xp', String(levelXp));
  }, [levelXp]);

  useEffect(() => {
    const doneIds = places.flatMap((cat) => cat.items.filter((it) => it.done).map((it) => it.id)
    );
    localStorage.setItem('kama_done_places', JSON.stringify(doneIds));
  }, [places]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentTab]);

  // Troca título da aba no Modo Pânico para manter discrição total
  useEffect(() => {
    if (isPanicActive) {
      document.title = 'Notícias Financeiras & Tech';
    } else {
      document.title = originalTitleRef.current;
    }
    return () => {
      document.title = originalTitleRef.current;
    };
  }, [isPanicActive]);

  // Pausa áudio ambiente automaticamente ao minimizar PWA ou bloquear a tela
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        audioPlayer.stop();
        setIsPlayingAudio(false);
      }
    };
    const handlePageHide = () => {
      audioPlayer.stop();
      setIsPlayingAudio(false);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  // Exportar / Importar Backup JSON (protege cartas e progresso no iOS/troca de aparelho)
  const handleExportBackup = () => {
    try {
      const donePlaceIds = places.flatMap((cat) => cat.items.filter((it) => it.done).map((it) => it.id)
      );
      const customIdeas = ideas.filter((i) => i.id.startsWith('custom-'));
      const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {
          participants,
          gameMode,
          hideLgbt,
          score,
          levelXp,
          coringas,
          roundNumber,
          donePositionIds,
          favoritePositionIds,
          todoPositionIds,
          positionReviews,
          formation,
          donePlaceIds,
          customChallenges,
          customPositions,
          customMaisProvavel,
          customPrefere,
          customIdeas,
          streak,
          seenIdeaIds,
          favIdeaIds,
          dailyDoneDate,
          reminderEnabled,
          reminderTime,
          extraLocal: Object.fromEntries(
            ['kama_fetish_matches','kama_place_meta','kama_done_ideas','kama_claimed_rewards','kama_manual_conquistas','kama_scored_places','kama_scored_positions']
              .map((k) => [k, safeParseJson(k, null)]).filter(([, v]) => v !== null)
          )
        }
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      // Nome discreto: download NÃO some na anônima e fica na lista de
      // downloads do aparelho — nada de nome do app no arquivo.
      a.download = `backup-casal-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup exportado com sucesso! Guarde o arquivo JSON em local seguro.');
    } catch {
      showToast('Não foi possível exportar o backup agora.');
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      // Backup legítimo é pequeno (foto custom em data-URL é o maior item);
      // teto evita travar o aparelho com arquivo gigante/forjado.
      if (file.size > 8 * 1024 * 1024) throw new Error('Arquivo muito grande');
      const text = await file.text();
      const parsed = JSON.parse(text);
      const d = parsed?.data;
      if (!d || typeof d !== 'object') {
        throw new Error('Formato inválido');
      }

      if (Array.isArray(d.participants)) setParticipants(d.participants);
      if (d.gameMode === 'amigos' || d.gameMode === 'esquenta' || d.gameMode === 'kama') {
        setGameMode(d.gameMode === 'kama' && !isVip ? 'esquenta' : d.gameMode);
      }
      if (typeof d.hideLgbt === 'boolean') setHideLgbt(d.hideLgbt);
      // Backup não liga formação sensível: combinados são da sessão, não do arquivo.
      if (typeof d.formation === 'string' && !isSensitiveFormation(d.formation as Formation)) handleChangeFormation(d.formation as Formation);
      if (typeof d.score === 'number' && Number.isFinite(d.score)) setScore(Math.max(0, d.score));
      if (typeof d.coringas === 'number' && Number.isFinite(d.coringas)) setCoringas(Math.max(0, d.coringas));
      if (typeof d.roundNumber === 'number' && Number.isFinite(d.roundNumber)) setRoundNumber(Math.max(1, d.roundNumber));
      // Nível nunca cai, nem importando backup antigo de outro aparelho.
      if (typeof d.levelXp === 'number' && Number.isFinite(d.levelXp)) setLevelXp((prev) => Math.max(prev, Math.max(0, d.levelXp)));
      if (Array.isArray(d.donePositionIds)) setDonePositionIds(d.donePositionIds);
      if (Array.isArray(d.favoritePositionIds)) setFavoritePositionIds(d.favoritePositionIds);
      if (Array.isArray(d.todoPositionIds)) setTodoPositionIds(d.todoPositionIds);
      if (d.positionReviews && typeof d.positionReviews === 'object' && !Array.isArray(d.positionReviews)) {
        const clean: Record<string, PositionReview> = {};
        for (const [id, r] of Object.entries(d.positionReviews as Record<string, unknown>)) {
          const rev = r as { stars?: unknown; note?: unknown };
          if (rev && typeof rev === 'object') {
            clean[id] = {
              stars: Math.min(5, Math.max(0, Math.round(Number(rev.stars) || 0))),
              note: typeof rev.note === 'string' ? rev.note.slice(0, 280) : '',
            };
          }
        }
        setPositionReviews(clean);
        localStorage.setItem('kama_position_reviews', JSON.stringify(clean));
      }

      if (Array.isArray(d.donePlaceIds)) {
        const doneSet = new Set<string>(d.donePlaceIds);
        setPlaces(
          INITIAL_PLACES.map((cat) => ({
            ...cat,
            items: cat.items.map((it) => ({ ...it, done: doneSet.has(it.id) }))
          }))
        );
      }
      if (Array.isArray(d.customChallenges)) {
        const cleanChallenges = d.customChallenges.map((c: Challenge) => ({ ...c, points: clampCustomPoints(c?.points) }));
        setCustomChallenges(cleanChallenges);
        localStorage.setItem('kama_custom_challenges', JSON.stringify(cleanChallenges));
      }
      if (Array.isArray(d.customPositions)) {
        const cleanPositions = sanitizeImportedCustomPositions(d.customPositions as Position[]);
        setCustomPositions(cleanPositions);
        localStorage.setItem('kama_custom_positions', JSON.stringify(cleanPositions));
      }
      if (Array.isArray(d.customMaisProvavel)) {
        const cleanMais = d.customMaisProvavel.map((c: MostLikelyCard) => ({ ...c, points: clampCustomPoints(c?.points, 20) }));
        setCustomMaisProvavel(cleanMais);
        localStorage.setItem('kama_custom_mais_provavel', JSON.stringify(cleanMais));
      }
      if (Array.isArray(d.customPrefere)) {
        const cleanPrefere = d.customPrefere.map((c: PrefereCard) => ({ ...c, points: clampCustomPoints(c?.points, 20) }));
        setCustomPrefere(cleanPrefere);
        localStorage.setItem('kama_custom_prefere', JSON.stringify(cleanPrefere));
      }
      if (Array.isArray(d.customIdeas)) {
        localStorage.setItem('kama_custom_ideas', JSON.stringify(d.customIdeas));
        setIdeas([...INITIAL_IDEAS, ...d.customIdeas]);
      }

      if (typeof d.streak === 'number' && Number.isFinite(d.streak)) {
        setStreak(Math.max(0, d.streak));
        localStorage.setItem('kama_streak', String(Math.max(0, d.streak)));
      }
      if (Array.isArray(d.seenIdeaIds)) {
        setSeenIdeaIds(d.seenIdeaIds);
        localStorage.setItem('kama_seen_ideas', JSON.stringify(d.seenIdeaIds));
      }
      if (Array.isArray(d.favIdeaIds)) {
        setFavIdeaIds(d.favIdeaIds);
        localStorage.setItem('kama_fav_ideas', JSON.stringify(d.favIdeaIds));
      }
      if (typeof d.dailyDoneDate === 'string') {
        setDailyDoneDate(d.dailyDoneDate);
        localStorage.setItem('kama_daily_done', d.dailyDoneDate);
      }
      if (typeof d.reminderEnabled === 'boolean') {
        setReminderEnabled(d.reminderEnabled);
        localStorage.setItem('kama_reminder_enabled', String(d.reminderEnabled));
      }
      if (typeof d.reminderTime === 'string' && /^\d{2}:\d{2}$/.test(d.reminderTime)) {
        setReminderTime(d.reminderTime);
        localStorage.setItem('kama_reminder_time', d.reminderTime);
      }

      // Allowlist estrita: backup de terceiro nunca escreve kama_vip,
      // kama_pin, kama_vip_code etc. (ver utils/backupImport.ts).
      for (const [k, v] of sanitizeImportedExtraLocal(d.extraLocal)) {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ }
      }
      showToast('Backup restaurado com sucesso!');
    } catch {
      showToast('Arquivo inválido. Selecione um backup .json gerado pelo KamaClub.');
    }
  };

  // Arrays estáveis pros sub-jogos (identidade nova a cada render
  // resetava o baralho do Eu Nunca/Mais Provável/Prefere a cada ponto)
  const allChallenges = useMemo(
    () => [...INITIAL_CHALLENGES, ...customChallenges],
    [customChallenges]
  );

  // Alternar Áudio Sexy
  const handleToggleAudio = () => {
    const isPlaying = audioPlayer.toggle();
    setIsPlayingAudio(isPlaying);
  };

  // Alternar som de toque (menu/botões). Ao ligar, um toque de prova
  // bem baixinho; ao desligar, silêncio imediato (playTap relê a chave).
  const handleToggleTapSound = () => {
    const next = !tapSoundOn;
    setTapSoundOn(next);
    setTapSoundEnabled(next);
    if (next) audioPlayer.playTap();
    showToast(next ? 'Som de toque ligado (bem baixinho).' : 'Som de toque desligado.');
  };

  // Toque em botão/menu dentro do app. O gate +18 fica fora do App
  // (main.tsx), então nunca recebe som. Checkout/VIP, PIN e modo
  // discreto ficam de fora via data-no-tap-sound e pelas travas abaixo.
  useEffect(() => {
    if (!tapSoundOn) return;
    const onClick = (e: MouseEvent) => {
      if (isVipModalOpen || isPanicActive || isPinModalOpen || isPinLocked) return;
      const el = e.target instanceof Element
        ? e.target.closest('button, [role="button"], a[href]')
        : null;
      if (!el || el.closest('[data-no-tap-sound]')) return;
      if (el instanceof HTMLButtonElement && el.disabled) return;
      audioPlayer.playTap();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [tapSoundOn, isVipModalOpen, isPanicActive, isPinModalOpen, isPinLocked]);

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

  // Pontuação & Coringas. Ganho positivo passa pelos tetos diários de
  // equilíbrio (600 pts de saldo e 150 XP de nível por dia local):
  // jogar continua valendo, farm de clique não vira nível/coringa.
  const handleAddScore = (pts: number) => {
    if (!Number.isFinite(pts) || pts <= 0) return;
    const today = localDateKey();
    let gain: DailyGain = { date: today, score: 0, xp: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem('kama_daily_gain') || 'null');
      if (raw && typeof raw === 'object') gain = raw as DailyGain;
    } catch { /* segue zerado */ }
    const { scoreGain, xpGain, next } = applyDailyCaps(gain, today, pts);
    try { localStorage.setItem('kama_daily_gain', JSON.stringify(next)); } catch { /* vale nesta visita */ }
    if (scoreGain > 0) setScore((prev) => prev + scoreGain);
    if (xpGain > 0) setLevelXp((prev) => prev + xpGain);
    if (scoreGain < pts) {
      try {
        if (localStorage.getItem('kama_daily_cap_toast') !== today) {
          localStorage.setItem('kama_daily_cap_toast', today);
          showToast('Teto de pontos de hoje atingido — o jogo continua, o nível volta a subir amanhã.');
        }
      } catch { /* sem aviso persistido */ }
    }
  };

  const handleUseCoringa = (): boolean => {
    // Como diz o rótulo do botão: usar coringa consome 1 coringa E 20 pts.
    if (coringas > 0 && score >= 20) {
      setCoringas((prev) => prev - 1);
      setScore((prev) => prev - 20);
      return true;
    }
    return false;
  };

  // Conquistas: 100 pts = 1 coringa (pular carta sem punição)
  const handleBuyCoringa = (): boolean => {
    if (score < 100) { showToast('Faltam pontos: coringa custa 100 pts.'); return false; }
    setScore((prev) => prev - 100);
    setCoringas((prev) => prev + 1);
    showToast('Coringa comprado! Use pra pular uma carta sem punição.');
    return true;
  };

  // Recompensa de conquista resgatada (1x, controlado no modal)
  const handleClaimReward = (rewardId: string) => {
    const coringaIds = ['c-1','c-4','c-10','m-1','m-5','m-9'];
    const surpresaIds = ['c-2','c-7','m-2','m-4','m-6','m-8','m-11'];
    if (coringaIds.includes(rewardId) || rewardId.includes('coringa')) {
      setCoringas((prev) => prev + 1);
      showToast('Recompensa: +1 coringa pra pular carta sem punição!');
    } else if (surpresaIds.includes(rewardId) || rewardId.includes('surpresa')) {
      handleAddScore(50);
      showToast('Carta surpresa desbloqueada: +50 pts e carta bônus na próxima rodada!');
    } else {
      showToast('Prévia de pacote liberada: veja os pacotes temáticos na aba Jogar.');
      setCurrentTab('jogar');
    }
  };

  // Nível nomeado do casal (local, sem servidor): XP próprio, monotônico,
  // com teto diário — sequência/rodada são só contadores (progressao.ts).
  const coupleLevel = coupleLevelFromXp(levelXp);
  const [sessionPlan, setSessionPlan] = useState<string | null>(() => { try { return localStorage.getItem('kama_session_plan'); } catch { return null; } });
  const applySession = (kind: 'rapida' | 'noite') => {
    handleChangeFormation('casal');
    setGameMode(kind === 'noite' && isVip ? 'kama' : 'esquenta');
    if (participants.length < 2) {
      setParticipants(['Pessoa 1', 'Pessoa 2'].map((name, i) => ({
        id: `preset-${i}-${Date.now()}`, name, gender: 'outro' as const,
        orientation: 'flexivel' as const, role: 'versatil' as const, interactsWithAll: true,
      })));
    }
    const plan = kind === 'rapida' ? 'Sessão rápida: 5 cartas, ~10 minutos, sem pressa de ir além.' : 'Noite completa: carta do dia + baralho até onde vocês quiserem, com pausas.';
    setSessionPlan(plan);
    try { localStorage.setItem('kama_session_plan', plan); } catch { /* ok */ }
    showToast(plan);
    setCurrentTab('jogar');
  };

  // Presets de 1 toque (Roda sem tela de configuração obrigatória)
  const applyPreset = (preset: 'casal' | 'grupo' | 'kama') => {
    if (preset === 'kama' && !isVip) { setIsVipModalOpen(true); return; }
    const mode: GameMode = preset === 'grupo' ? 'amigos' : preset === 'kama' ? 'kama' : 'esquenta';
    setGameMode(mode);
    if (preset === 'casal') handleChangeFormation('casal');
    if (participants.length < 2) {
      const base = preset === 'grupo'
        ? ['Pessoa 1', 'Pessoa 2', 'Pessoa 3', 'Pessoa 4']
        : ['Pessoa 1', 'Pessoa 2'];
      setParticipants(base.map((name, i) => ({
        id: `preset-${i}-${Date.now()}`,
        name,
        gender: 'outro' as const,
        orientation: 'flexivel' as const,
        role: 'versatil' as const,
        interactsWithAll: true,
      })));
      showToast('Preset pronto! Edite os nomes na aba Roda quando quiser.');
    } else {
      showToast(preset === 'grupo' ? 'Modo grupo amigos ligado!' : preset === 'kama' ? 'Modo Kama VIP ligado!' : 'Casal esquenta ligado!');
    }
    setCurrentTab('jogar');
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
    // Coringas NÃO são repostos na nova rodada (senão gastar os 3 e
    // resetar virava coringa infinito). Os que o casal tem, ficam.
    setRoundNumber(1);
    localStorage.setItem('kama_round_number', '1');
    setCurrentTab('roda');
    setIsResetConfirmOpen(false);
    showToast('Nova rodada iniciada! Suas posições favoritas e concluídas foram mantidas.');
  };
  const handleToggleDone = (id: string) => {
    const wasDone = donePositionIds.includes(id);
    setDonePositionIds((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
    if (!wasDone) {
      // só pontua na primeira vez (desmarcar/remarcar não vira farm)
      let scored: string[] = [];
      try {
        scored = JSON.parse(localStorage.getItem('kama_scored_positions') || '[]');
      } catch { /* ignore */ }
      if (!scored.includes(id)) {
        localStorage.setItem('kama_scored_positions', JSON.stringify([...scored, id]));
        handleAddScore(40);
      }
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavoritePositionIds((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleToggleTodo = (id: string) => {
    setTodoPositionIds((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  // Alternar Item de Lugares (só pontua ao marcar como feito)
  const handleTogglePlaceItem = (catId: string, itemId: string) => {
    const targetItem = places
      .find((cat) => cat.id === catId)
      ?.items.find((it) => it.id === itemId);
    const willBeDone = targetItem ? !targetItem.done : false;

    setPlaces((prev) => prev.map((cat) => {
        if (cat.id !== catId) return cat;
        return {
          ...cat,
          items: cat.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it))
        };
      })
    );
    if (willBeDone) {
      // +25 só na primeira vez neste aparelho (igual posições/ideias):
      // marcar -> comprar coringa -> desmarcar -> remarcar não farma.
      let scored: string[] = [];
      try {
        scored = JSON.parse(localStorage.getItem('kama_scored_places') || '[]');
      } catch { /* ignore */ }
      if (!scored.includes(itemId)) {
        localStorage.setItem('kama_scored_places', JSON.stringify([...scored, itemId]));
        handleAddScore(25);
      }
    }
    // Desmarcar não tira pontos: o que foi vivido, foi vivido.
  };

  // Criar pontua nas 3 primeiras criações do dia (uso normal sempre
  // pontua; criar em loop pra farmar coringa, não).
  const addCreateScore = (pts: number) => {
    const today = localDateKey();
    let rec: { date: string; count: number } = { date: today, count: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem('kama_create_scored') || 'null');
      if (raw && raw.date === today && typeof raw.count === 'number') rec = raw;
    } catch { /* ignore */ }
    if (rec.count >= 3) {
      showToast('Carta salva! Pontos de criação de hoje já foram (3 por dia) — criar continua liberado.');
      return;
    }
    try {
      localStorage.setItem('kama_create_scored', JSON.stringify({ date: today, count: rec.count + 1 }));
    } catch { /* ignore */ }
    handleAddScore(pts);
  };

  // Adicionar Nova Ideia Customizada
  const handleAddCustomIdea = (idea: IdeaCard) => {
    setIdeas((prev) => [idea, ...prev]);
    const customOnly = ideas.filter((i) => i.id.startsWith('custom-'));
    localStorage.setItem('kama_custom_ideas', JSON.stringify([idea, ...customOnly]));
    addCreateScore(50);
  };

  // Adicionar Desafio Customizado
  const handleAddCustomChallenge = (ch: Challenge) => {
    setCustomChallenges((prev) => [ch, ...prev]);
    localStorage.setItem('kama_custom_challenges', JSON.stringify([ch, ...customChallenges]));
    addCreateScore(30);
  };

  // Adicionar Posição Customizada
  const handleAddCustomPosition = (pos: Position) => {
    setCustomPositions((prev) => [pos, ...prev]);
    localStorage.setItem('kama_custom_positions', JSON.stringify([pos, ...customPositions]));
    addCreateScore(40);
  };

  const handleAddCustomMaisProvavel = (card: MostLikelyCard) => {
    setCustomMaisProvavel((prev) => {
      const next = [card, ...prev];
      localStorage.setItem('kama_custom_mais_provavel', JSON.stringify(next));
      return next;
    });
    addCreateScore(30);
  };

  const handleAddCustomPrefere = (card: PrefereCard) => {
    setCustomPrefere((prev) => {
      const next = [card, ...prev];
      localStorage.setItem('kama_custom_prefere', JSON.stringify(next));
      return next;
    });
    addCreateScore(30);
  };

  // Código de restauração: guardar neste aparelho p/ mostrar no modal VIP.
  const handleRestoreCodeSaved = (code: string) => {
    setVipCode(code);
    try { localStorage.setItem('kama_vip_code', code); } catch { /* vale nesta visita */ }
  };

  // Restauração confirmada pelo servidor (assinatura + pagamento aprovado,
  // ou código de cortesia do dono — nesse caso nenhum código fica guardado
  // no aparelho, só a marca de origem).
  const handleVipRestored = (code: string, source: 'pago' | 'cortesia' = 'pago') => {
    setIsVip(true);
    localStorage.setItem('kama_vip', 'true');
    setVipSource(source);
    try { localStorage.setItem('kama_vip_source', source); } catch { /* segue */ }
    if (code) handleRestoreCodeSaved(code);
    showToast('VIP restaurado neste aparelho. Bem-vindos de volta!');
  };

  // Verificação automática de retorno do Checkout Mercado Pago OU Pix pendente salvo no navegador
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // app.html move os parâmetros de retorno pra sessionStorage e limpa a
    // URL antes do GTM carregar (payment_id não vai pra analytics).
    let storedReturn: { vip_status?: string; payment_id?: string } = {};
    try {
      storedReturn = JSON.parse(sessionStorage.getItem('kama_mp_return') || '{}');
      sessionStorage.removeItem('kama_mp_return');
    } catch { /* segue só com a URL */ }
    const vipStatus = params.get('vip_status') || storedReturn.vip_status || null;
    const paymentId =
      params.get('payment_id') || params.get('collection_id') || storedReturn.payment_id || null;

    const verifyAndUnlock = (idToVerify: string, showPendingToast: boolean) => {
      fetch(`/api/mercadopago/verify-payment?payment_id=${encodeURIComponent(idToVerify)}`, {
        headers: { 'x-kama-checkout-nonce': localStorage.getItem('kama_checkout_nonce') || '' },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.approved) {
            localStorage.removeItem('kama_pending_pix');
            // Nonce já cumpriu o papel (prova do retorno): não fica
            // guardado à toa no aparelho depois do VIP liberado.
            try { localStorage.removeItem('kama_checkout_nonce'); } catch { /* segue */ }
            setIsVip(true);
            localStorage.setItem('kama_vip', 'true');
            setVipSource('pago');
            try { localStorage.setItem('kama_vip_source', 'pago'); } catch { /* segue */ }
            if (data?.restore_code) {
              setVipCode(data.restore_code);
              try { localStorage.setItem('kama_vip_code', data.restore_code); } catch { /* segue */ }
            }
            track('vip_activated');
            showToast('Pagamento aprovado! VIP liberado — guarde seu código de restauração no botão VIP.');
          } else if (data?.status === 'proof_required') {
            // Pagamento aprovado, mas este aparelho não iniciou a compra
            // (anti-replay): restaura com código ou ID + e-mail no modal.
            showToast('Pagamento confirmado! Pra liberar neste aparelho, abra o botão VIP e restaure com seu código ou com o ID do pagamento + e-mail usado na compra.');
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
    }
  }, []);

  // TELA DE PÂNICO DISCRETA
  if (isPanicActive) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 text-slate-100 p-6 flex flex-col justify-between font-sans"> <div> <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4"> <h1 className="text-lg font-bold">Portal de Notícias Financeiras & Tech</h1> <span className="text-xs text-slate-400">Atualizado agora</span> </div> <div className="space-y-3 text-sm text-slate-300"> <div className="p-3 bg-slate-800 rounded-lg"> <h2 className="font-bold text-white text-sm mb-1">Mercados Globais Fecham em Alta com IA</h2> <p className="text-xs text-slate-400">Investimentos em inteligência artificial e computação em nuvem superam expectativas no trimestre.</p> </div> <div className="p-3 bg-slate-800 rounded-lg"> <h2 className="font-bold text-white text-sm mb-1">Dólar Estável e Boas Perspectivas de Exportação</h2> <p className="text-xs text-slate-400">Indicadores apontam solidez nos mercados emergentes e inflação sob controle.</p> </div> </div> </div> <div className="text-center pt-4"> <button
            onClick={handleUnlockPanic}
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-medium text-slate-200 transition" > Destravar e Voltar ao App
          </button> </div> <PinModal
          isOpen={isPinModalOpen}
          onClose={() => setIsPinModalOpen(false)}
          hasPin={Boolean(currentPin)}
          onVerifyPin={handleVerifyPin}
          onSavePin={handleSavePin}
          onUnlockSuccess={() => {
            setIsPinLocked(false);
            setIsPanicActive(false);
            setIsPinModalOpen(false);
          }}
          isLockedScreen={true}
        /> </div> );
  }

  return (
    <div className="min-h-screen bg-[#130308] flex justify-center items-start sm:py-6"> {/* Contêiner Principal: No celular ocupa 100% da largura/altura sem travar rolagem; no PC centraliza com moldura */}
      <div className="w-full sm:max-w-md md:max-w-xl min-h-screen bg-damasco text-[#FDF1EC] flex flex-col relative shadow-[0_0_50px_rgba(0,0,0,0.9)] sm:rounded-[36px] sm:border-[5px] sm:border-[#3A0C18]"> {/* Banner de Instalação PWA no Celular (Android / Desktop) */}
        {showInstallBanner && (
          <div className="kama-gold-btn px-3 py-1.5 flex items-center justify-between text-xs font-bold z-50 shadow-md"> <div className="flex items-center gap-1.5"> <Download className="w-4 h-4" /> <span>Instalar Kama & Desafios no Celular?</span> </div> <div className="flex items-center gap-2"> <button
                onClick={handleInstallClick}
                className="bg-black text-white px-2 py-0.5 rounded text-[10px] font-cinzel" > Instalar
              </button> <button
                onClick={() => { localStorage.setItem('kama_install_dismissed', 'true'); setShowInstallBanner(false); }}
                className="text-black/70 font-bold" aria-label="Fechar aviso de instalação" > ✕
              </button> </div> </div> )}

        {/* Dica de Instalação na Tela de Início para iPhone / iOS */}
        {!showInstallBanner && showIosBanner && (
          <div className="kama-gold-btn px-3 py-1.5 pt-[max(6px,env(safe-area-inset-top))] flex items-center justify-between gap-2 text-[11px] font-bold z-50 shadow-md"> <div className="flex items-center gap-1.5 leading-tight"> <Download className="w-3.5 h-3.5 shrink-0" /> <span>{iosInstallHint}</span> </div> <button
              onClick={() => {
                localStorage.setItem('kama_ios_install_dismissed', 'true');
                setShowIosBanner(false);
              }}
              className="text-black/80 font-bold px-1" aria-label="Fechar dica para iPhone" > ✕
            </button> </div> )}

        {/* Header Fixo */}
        <Header
          isPlayingAudio={isPlayingAudio}
          onToggleAudio={handleToggleAudio}
          tapSoundOn={tapSoundOn}
          onToggleTapSound={handleToggleTapSound}
          onPanicMode={handlePanicMode}
          onOpenPinModal={() => setIsPinModalOpen(true)}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenConquistasModal={() => setIsConquistasModalOpen(true)}
          onOpenCriarModal={() => setIsCriarModalOpen(true)}
          isVip={isVip}
          score={score}
          coringas={coringas}
        /> {/* Conteúdo Principal com Rolagem 100% Livre */}
        <main className="flex-1 p-3.5 pb-[calc(128px+env(safe-area-inset-bottom))]"> {showReminderBanner && !isDailyDone && (
            <ReminderBanner
              onOpenDaily={handleOpenDaily}
              onDismiss={() => setShowReminderBanner(false)}
            /> )} {currentTab === 'jogar' && showContinueCard && (
            <ContinueCard
              modeLabel={gameModeLabel}
              roundNumber={roundNumber}
              score={score}
              streak={streak}
              dailyPending={!isDailyDone}
              onContinue={handleContinue}
              onOpenDaily={handleOpenDaily}
            /> )} {currentTab === 'jogar' && (
            <div className="grid grid-cols-3 gap-2 mb-3" role="group" aria-label="Começar rápido">
              {([['casal','Casal esquenta'],['grupo','Grupo amigos'],['kama', isVip ? 'Kama VIP' : 'Kama VIP (trava)']] as const).map(([id,label]) => {
                const selected =
                  (id === 'casal' && gameMode === 'esquenta' && formation === 'casal') ||
                  (id === 'grupo' && gameMode === 'amigos') ||
                  (id === 'kama' && gameMode === 'kama');
                return (
                <button key={id} type="button" onClick={() => applyPreset(id)} aria-pressed={selected}
                  className={`min-h-[48px] px-2 py-2 rounded-xl border font-cinzel font-bold text-[11px] active:scale-[0.98] transition ${selected ? 'kama-gold-btn border-[#F3D9A0]' : 'border-[#E9C987]/50 bg-[#1D050B] text-[#F3D9A0]'}`}>{selected ? '✓ ' : ''}{label}</button>
                );
              })}
            </div> )} {currentTab === 'jogar' && (
            <section aria-label="Nível do casal e sessão" className="mb-3 rounded-2xl border border-[#E9C987]/40 bg-[#1D050B] p-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <p className="font-cinzel text-[11px] font-bold tracking-[0.18em] text-[#F3D9A0]">NÍVEL DO CASAL: {coupleLevel.name}</p>
                <p className="text-[11px] text-[#F3D9A0]/80">{coupleLevel.xp} XP{coupleLevel.nextName ? ` · faltam ${coupleLevel.missing} pra ${coupleLevel.nextName}` : ' · nível máximo'}</p>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[#3A1022]" role="progressbar" aria-valuenow={coupleLevel.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresso do nível ${coupleLevel.name}`}>
                <div className="h-2 rounded-full bg-[#E0AA5E]" style={{ width: `${coupleLevel.progress}%` }} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => applySession('rapida')} className="min-h-[48px] rounded-xl border border-[#E9C987]/50 px-2 py-2 font-cinzel text-[11px] font-bold text-[#F3D9A0] active:scale-[0.98]">Sessão rápida · 10 min</button>
                <button type="button" onClick={() => applySession('noite')} className="min-h-[48px] rounded-xl border border-[#E9C987]/50 px-2 py-2 font-cinzel text-[11px] font-bold text-[#F3D9A0] active:scale-[0.98]">Noite completa</button>
              </div>
              {sessionPlan && <p className="mt-2 text-[11px] text-[#F3D9A0]/80">{sessionPlan}</p>}
            </section> )} {currentTab === 'jogar' && (
            <div className="grid grid-cols-4 gap-2 mb-3" role="group" aria-label="Recursos do KamaClub">
              {([
                ['Criar carta', () => setIsCriarModalOpen(true)],
                [`Coringa (${coringas})`, () => setIsConquistasModalOpen(true)],
                ['Tela discreta', handlePanicMode],
                [liteManual ? 'Leve: ligado' : 'Modo leve', toggleLite],
              ] as [string, () => void][]).map(([label, fn]) => (
                <button key={label} type="button" onClick={fn}
                  className="min-h-[48px] px-1 py-2 rounded-xl border border-[#E9C987]/40 bg-[#1D050B] text-[#F3D9A0] text-[11px] font-bold active:scale-[0.98] transition">{label}</button>
              ))}
            </div> )} {currentTab === 'jogar' && (
            <DailyStrip
              dailyIdea={dailyIdea}
              isDailyDone={isDailyDone}
              streak={streak}
              isFav={favIdeaIds.includes(dailyIdea.id)}
              onOpenDaily={handleOpenDaily}
              onToggleFav={() => handleToggleFavIdea(dailyIdea.id)}
            /> )} {currentTab === 'jogar' && (
            <PacksView
              isVip={isVip}
              onOpenVipModal={() => setIsVipModalOpen(true)}
              onCompleteCard={handleCompletePackCard}
              onNotify={showToast}
            /> )} {currentTab === 'jogar' && (
            <div id="kama-game-anchor"> <GameView
              challenges={allChallenges}
              participants={participants}
              gameMode={gameMode}
              hideLgbt={hideLgbt}
              formation={formation}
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
            /> </div> )}

          {currentTab === 'posicoes' && (
            <Suspense fallback={<TabLoading />}>
            <PositionsTab
              customPositions={customPositions}
              doneIds={donePositionIds}
              favoriteIds={favoritePositionIds}
              todoIds={todoPositionIds}
              onToggleDone={handleToggleDone}
              onToggleFavorite={handleToggleFavorite}
              onToggleTodo={handleToggleTodo}
              formation={formation}
              reviews={positionReviews}
              onSaveReview={handleSaveReview}
              hideLgbt={hideLgbt}
              isVip={isVip}
              onOpenVipModal={() => setIsVipModalOpen(true)}
              gameMode={gameMode}
              onGoToSetup={() => setCurrentTab('roda')}
            />
            </Suspense> )}

          {currentTab === 'roda' && (
            <RodaSetup
              participants={participants}
              gameMode={gameMode}
              onUpdateParticipants={setParticipants}
              onChangeGameMode={setGameMode}
              hideLgbt={hideLgbt}
              onToggleHideLgbt={setHideLgbt}
              formation={formation}
              onChangeFormation={handleChangeFormation}
              isVip={isVip}
              onOpenVipModal={() => setIsVipModalOpen(true)}
              onResetAll={handleResetGame}
              onStartGame={() => setCurrentTab('jogar')}
            /> )}

          {currentTab === 'lugares' && (
            <Suspense fallback={<TabLoading />}>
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
            </Suspense> )}

          {currentTab === 'clube' && (
            <>
            <div className="mb-3.5">
              <ComoJogarBox
                id="carta-do-dia"
                title="Carta do Dia"
                steps={[
                  'Todo dia sai uma carta nova pra vocês, sem repetir as já vistas.',
                  'Fizeram? Toquem em Fizemos hoje: +20 pts e a sequência de dias cresce.',
                  'Favorita guarda a carta. Amanhã tem outra — o lembrete avisa no horário escolhido.',
                ]}
              />
            </div>
            <section aria-label="Carta do dia" className="card-pergaminho p-5 mb-3.5 text-left space-y-2 relative overflow-hidden"> <div className="flex items-center justify-between gap-2"> <h2 className="font-cinzel text-xs font-bold tracking-[0.22em] text-[#B98A3E]">CARTA DO DIA</h2> <span className="text-[11px] font-bold text-[#6D1629]"> {streak} {streak === 1 ? 'dia' : 'dias'} de sequência
                </span> </div> <p className="font-serif text-xl font-semibold text-[#38101C] leading-snug">{dailyIdea.title}</p> <p className="text-[15px] text-[#6D3542] font-serif leading-relaxed">{dailyIdea.description}</p> <p className="text-[11px] text-[#6D3542]/80"> Progresso do casal: {score.toLocaleString('pt-BR')} pts · {donePositionIds.length} posições feitas · {favoritePositionIds.length + favIdeaIds.length} favoritos · Rodada #{roundNumber}
              </p> <div className="grid grid-cols-2 gap-2 pt-1"> <button
                  type="button" onClick={handleDailyDone}
                  disabled={isDailyDone}
                  className="min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] disabled:opacity-60 text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow" > {isDailyDone ? '✓ Feita hoje (+20)' : 'Fizemos hoje (+20 pts)'}
                </button> <button
                  type="button" onClick={() => handleToggleFavIdea(dailyIdea.id)}
                  aria-pressed={favIdeaIds.includes(dailyIdea.id)}
                  className="min-h-[48px] py-2.5 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-xs font-cinzel font-bold transition" > {favIdeaIds.includes(dailyIdea.id) ? '♥ Favoritada' : '♡ Favoritar carta'}
                </button> </div> <p className="text-[11px] text-[#6D3542]/80">Nova carta amanhã, sem repetir as já vistas. Consentimento sempre: palavra de segurança respeitada na hora.</p> </section> </> )}

          {currentTab === 'clube' && (
            <ReminderCard
              enabled={reminderEnabled}
              time={reminderTime}
              notifPermission={notifPermission}
              onToggle={handleToggleReminder}
              onTimeChange={handleReminderTimeChange}
              onRequestNotification={handleRequestNotification}
              onAddToCalendar={handleAddToCalendar}
            /> )}

          {currentTab === 'clube' && (
            <div className="space-y-4 text-center"> <div className="card-pergaminho p-5 border border-[#E9C987]/60 space-y-3"> <img
                  src="/assets/logo-crest.jpg" alt="Clube do Casalzão" className="w-20 h-20 rounded-full mx-auto border-2 border-[#E9C987] object-cover shadow-lg" /> <h2 className="font-cinzel text-lg font-bold text-[#38101C]"> ECOSSISTEMA CLUBE DO CASALZÃO
                </h2> <p className="text-xs text-[#6D3542] font-serif leading-relaxed"> Bem-vindo ao espaço oficial do Davi e Mari. Aqui você encontra novidades exclusivas, bastidores, nossa comunidade e atualizações do Kama & Desafios.
                </p> <div className="space-y-2 pt-2"> <a
                    href="https://clubcasalzaum.vercel.app" target="_blank" rel="noopener noreferrer" onClick={() => track('club_click')} className="w-full py-2.5 bg-[#6D1629] hover:bg-[#9C2740] text-white rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow" > <ExternalLink className="w-3.5 h-3.5" /> Site do Club Casalzaum (comunidade)
                  </a> <a
                    href="https://casalzaumofc.vercel.app/links" target="_blank" rel="noopener noreferrer" className="w-full py-2.5 kama-gold-btn rounded-xl text-xs font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow" > <Heart className="w-3.5 h-3.5" /> Nossas Redes Sociais Oficiais
                  </a> <div className="pt-4 flex items-center justify-center gap-4 text-[11px] text-[#6D3542]/80"> <a href="/privacidade.html" className="hover:text-[#38101C] underline underline-offset-2"> Privacidade & LGPD
                    </a> <span>•</span> <a href="/termos.html" className="hover:text-[#38101C] underline underline-offset-2"> Termos & 18+
                    </a> </div> </div> </div> {/* VIP + privacidade: ponte Club/VIP e discrição */}
              <div className="card-pergaminho p-4 border-2 border-[#E9C987] space-y-2.5 text-left"> <h3 className="font-cinzel text-xs font-bold text-[#38101C]"> {isVip ? ' VIP VITALÍCIO ATIVO' : ' VIP VITALÍCIO — R$ 29,90 (PAGAMENTO ÚNICO)'}
                </h3> <p className="text-[11px] text-[#6D3542] font-serif leading-relaxed"> {isVip
                    ? 'Acesso completo liberado, sem mensalidade. Seu código de restauração (no botão VIP) leva o VIP para outro aparelho. Membro do Club Casalzaum tem a comunidade, encontros e novidades por lá.' : 'Grátis: jogos leves, carta do dia, favoritos e prévia dos pacotes temáticos (3 cartas por pacote). VIP: tudo liberado (modos +18, guia completo, lugares, cartas e os pacotes completos de aniversário, viagem e reconciliação), sem mensalidade, liberado automaticamente pelo Mercado Pago ao voltar para o app — com código de restauração para trocar de aparelho sem perder o VIP.'}
                </p> <button
                    type="button" onClick={() => setIsVipModalOpen(true)}
                    className="w-full min-h-[48px] py-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow" > {isVip ? 'Meu código de restauração' : 'Quero o VIP Vitalício'}
                  </button>
                <ShareButtons />
                <p className="text-[11px] text-[#6D3542] font-serif leading-relaxed"> <strong>Privacidade:</strong> nomes, pontos, favoritos e cartas ficam só neste celular (nada disso vai para servidor). Pagamento é no Mercado Pago; métricas de visita são anônimas/agregadas.
                </p> </div>               {/* Conteúdo criado pelo casal: listar e apagar (bug 12) */}
              {(customChallenges.length + customPositions.length + customMaisProvavel.length + customPrefere.length + ideas.filter((i) => i.id.startsWith('custom-')).length) > 0 && (
              <div className="card-pergaminho p-4 border border-[#E9C987]/50 space-y-2 text-left">
                <h3 className="font-cinzel text-xs font-bold text-[#38101C]">CRIADO POR VOCÊS NESTE APARELHO</h3>
                <div className="space-y-1.5">
                  {customChallenges.map((c) => (
                    <div key={c.id} className="flex items-center gap-2 text-[12px] text-[#38101C] bg-[#FBF4E4] border border-[#E9C987]/40 rounded-lg px-2.5 py-1.5">
                      <span className="flex-1 min-w-0 truncate">Carta: {c.text}</span>
                      <button type="button" aria-label="Apagar carta criada" className="min-h-[44px] px-2 font-cinzel font-bold text-[#6D1629] shrink-0"
                        onClick={() => { const next = customChallenges.filter((x) => x.id !== c.id); setCustomChallenges(next); localStorage.setItem('kama_custom_challenges', JSON.stringify(next)); showToast('Carta criada apagada.'); }}>Apagar</button>
                    </div>
                  ))}
                  {customPositions.map((p) => (
                    <div key={p.id} className="flex items-center gap-2 text-[12px] text-[#38101C] bg-[#FBF4E4] border border-[#E9C987]/40 rounded-lg px-2.5 py-1.5">
                      <span className="flex-1 min-w-0 truncate">Posição: {p.title}</span>
                      <button type="button" aria-label="Apagar posição criada" className="min-h-[44px] px-2 font-cinzel font-bold text-[#6D1629] shrink-0"
                        onClick={() => { const next = customPositions.filter((x) => x.id !== p.id); setCustomPositions(next); localStorage.setItem('kama_custom_positions', JSON.stringify(next)); showToast('Posição criada apagada.'); }}>Apagar</button>
                    </div>
                  ))}
                  {customMaisProvavel.map((c) => (
                    <div key={c.id} className="flex items-center gap-2 text-[12px] text-[#38101C] bg-[#FBF4E4] border border-[#E9C987]/40 rounded-lg px-2.5 py-1.5">
                      <span className="flex-1 min-w-0 truncate">Mais Provável: {c.text}</span>
                      <button type="button" aria-label="Apagar carta criada" className="min-h-[44px] px-2 font-cinzel font-bold text-[#6D1629] shrink-0"
                        onClick={() => { const next = customMaisProvavel.filter((x) => x.id !== c.id); setCustomMaisProvavel(next); localStorage.setItem('kama_custom_mais_provavel', JSON.stringify(next)); showToast('Carta criada apagada.'); }}>Apagar</button>
                    </div>
                  ))}
                  {customPrefere.map((c) => (
                    <div key={c.id} className="flex items-center gap-2 text-[12px] text-[#38101C] bg-[#FBF4E4] border border-[#E9C987]/40 rounded-lg px-2.5 py-1.5">
                      <span className="flex-1 min-w-0 truncate">Prefere: {c.optionA} ou {c.optionB}</span>
                      <button type="button" aria-label="Apagar carta criada" className="min-h-[44px] px-2 font-cinzel font-bold text-[#6D1629] shrink-0"
                        onClick={() => { const next = customPrefere.filter((x) => x.id !== c.id); setCustomPrefere(next); localStorage.setItem('kama_custom_prefere', JSON.stringify(next)); showToast('Carta criada apagada.'); }}>Apagar</button>
                    </div>
                  ))}
                  {ideas.filter((i) => i.id.startsWith('custom-')).map((i) => (
                    <div key={i.id} className="flex items-center gap-2 text-[12px] text-[#38101C] bg-[#FBF4E4] border border-[#E9C987]/40 rounded-lg px-2.5 py-1.5">
                      <span className="flex-1 min-w-0 truncate">Ideia: {i.title}</span>
                      <button type="button" aria-label="Apagar ideia criada" className="min-h-[44px] px-2 font-cinzel font-bold text-[#6D1629] shrink-0"
                        onClick={() => { const next = ideas.filter((x) => x.id !== i.id); setIdeas(next); localStorage.setItem('kama_custom_ideas', JSON.stringify(next.filter((x) => x.id.startsWith('custom-')))); showToast('Ideia criada apagada.'); }}>Apagar</button>
                    </div>
                  ))}
                </div>
              </div> )}
              {/* Backup Local (JSON) */}
              <div className="card-pergaminho p-4 border border-[#E9C987]/50 space-y-2.5 text-left"> <div className="flex items-center gap-2"> <ShieldCheck className="w-4 h-4 text-[#6D1629] shrink-0" /> <h3 className="font-cinzel text-xs font-bold text-[#38101C]"> BACKUP DOS SEUS DADOS (JSON)
                  </h3> </div> <p className="text-[11px] text-[#6D3542] font-serif leading-relaxed"> Salve suas cartas personalizadas, posições feitas, lugares marcados e jogadores para não perder nada ao trocar de celular ou limpar o navegador. Na navegação anônima/privada, exporte antes de fechar: o progresso some, mas o arquivo baixado fica no aparelho — guarde ele em lugar privado.
                </p> <div className="grid grid-cols-2 gap-2 pt-1"> <button
                    type="button" onClick={handleExportBackup}
                    className="py-2 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5 transition shadow" > <Download className="w-3.5 h-3.5" /> Exportar
                  </button> <button
                    type="button" onClick={() => backupFileInputRef.current?.click()}
                    className="py-2 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5 transition" > <Upload className="w-3.5 h-3.5" /> Importar
                  </button> </div> <input
                  ref={backupFileInputRef}
                  type="file" accept="application/json,.json" onChange={handleImportBackup}
                  className="hidden" /> </div> </div> )}
        </main> {/* Navegação Inferior Fixa */}
        <BottomNav currentTab={currentTab} onChangeTab={setCurrentTab} /> {/* Modais Globais */}
        <LazyModal open={isVipModalOpen}>
        <ClubeVipModal
          isOpen={isVipModalOpen}
          onClose={() => setIsVipModalOpen(false)}
          isVip={isVip}
          vipCode={vipCode}
          vipSource={vipSource}
          onVipRestored={handleVipRestored}
          onRestoreCodeSaved={handleRestoreCodeSaved}
        />
        </LazyModal> <PinModal
          isOpen={isPinModalOpen || (isPinLocked && Boolean(currentPin))}
          onClose={() => {
            if (!isPinLocked) setIsPinModalOpen(false);
          }}
          hasPin={Boolean(currentPin)}
          onVerifyPin={handleVerifyPin}
          onSavePin={handleSavePin}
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
        /> <LazyModal open={isConquistasModalOpen}>
        <ConquistasModal
          isOpen={isConquistasModalOpen}
          onClose={() => setIsConquistasModalOpen(false)}
          score={score}
          donePositionsCount={donePositionIds.length}
          donePlacesCount={places.reduce((acc, cat) => acc + cat.items.filter((it) => it.done).length, 0)}
          roundNumber={roundNumber}
          coringas={coringas}
          onBuyCoringa={handleBuyCoringa}
          onClaimReward={handleClaimReward}
        />
        </LazyModal> <LazyModal open={isCriarModalOpen}>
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
        </LazyModal> {/* Modal de Confirmação: Nova Rodada */}
        {isResetConfirmOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"> <div className="card-pergaminho max-w-xs w-full p-5 border-2 border-[#E9C987] text-center space-y-4"> <h3 className="font-cinzel font-bold text-base text-[#38101C]"> INICIAR NOVA RODADA?
              </h3> <p className="text-xs text-[#6D3542] font-serif leading-relaxed"> Isso vai limpar os jogadores configurados, zerar os pontos da rodada e reiniciar para a Rodada #1. Seus coringas, favoritos e o nível do casal ficam como estão — nível nunca cai.
              </p> <div className="grid grid-cols-2 gap-2 pt-1"> <button
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="py-2 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] font-cinzel font-bold text-xs rounded-xl transition" > Cancelar
                </button> <button
                  onClick={confirmResetGame}
                  className="py-2 bg-[#6D1629] hover:bg-[#9C2740] text-white font-cinzel font-bold text-xs rounded-xl shadow transition" > Confirmar
                </button> </div> </div> </div> )}

        {/* Toast Global no Tema do App */}
        {toastMessage && (
          <div
            role="status" aria-live="polite" className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-xs w-[90%] bg-[#1D050B]/95 border border-[#E9C987] text-[#F3D9A0] px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-sans text-center" > {toastMessage}
          </div> )}
      </div> </div> );
};
