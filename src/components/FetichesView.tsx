import React, { useState, useMemo } from 'react';
import { FetishCategory, FetishItem, FetishStatus, GameMode, Participant } from '../types';
import { INITIAL_FETISHES } from '../data/fetishes';
import { Flame, Heart, Users, Lock, EyeOff, Smartphone, Sparkles, BookmarkCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ComoJogarBox } from './ComoJogarBox';

interface FetichesViewProps {
  onAddScore?: (pts: number) => void;
  gameMode?: GameMode;
  hideLgbt?: boolean;
  participants?: Participant[];
  isVip?: boolean;
  onOpenVipModal?: () => void;
}

const CATEGORIES: Array<'Todas' | FetishCategory> = [
  'Todas',
  'Sensorial',
  'Roleplay & Fantasias',
  'Dominação Leve',
  'BDSM & Intensos',
  'Exibicionismo',
  'Voyeur & Cuckold',
  'Acessórios'
];

// Descoberta a dois: só três marcas, sempre em segredo.
const STATUS_OPTIONS: Array<{
  value: FetishStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: 'quero',
    label: 'Quero',
    activeClass: 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987]'
  },
  {
    value: 'curiosidade',
    label: 'Curiosidade',
    activeClass: 'bg-amber-600 text-white border-amber-300'
  },
  {
    value: 'passo',
    label: 'Passo',
    activeClass: 'bg-[#38101C] text-[#FDF1EC]/80 border-[#38101C]'
  }
];

type Mark = 'quero' | 'curiosidade' | 'passo';
type Marks = Record<string, Mark>;
type Phase = 'p1' | 'pass' | 'p2' | 'result' | 'saved' | 'carta';

interface SavedMatch {
  id: string;
  title: string;
  description: string;
  category: FetishCategory;
  intensity: FetishItem['intensity'];
  perfect: boolean;
  date: string; // ISO yyyy-mm-dd da revelação
  doneCount?: number; // vezes que o match virou carta e foi feito
  lastDone?: string; // ISO yyyy-mm-dd da última vez
}

const MATCHES_KEY = 'kama_fetish_matches';
const POINTS_PER_NEW_MATCH = 10;

function isPositive(mark?: Mark): boolean {
  return mark === 'quero' || mark === 'curiosidade';
}

function loadSavedMatches(): SavedMatch[] {
  try {
    const raw = localStorage.getItem(MATCHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Carta/desafio pronto pra fazer, gerado do título + categoria do match.
// Escolha determinística pelo id: o mesmo match sempre sugere a mesma carta.
const CARD_TEMPLATES: Record<FetishCategory, string[]> = {
  Sensorial: [
    'Carta de hoje: {title}. Um conduz, o outro só sente — 10 minutos sem pressa, depois trocam.',
    'Desafio: {title} com luz baixa e celular longe. Quem conduz narra o que vai fazer antes de tocar.'
  ],
  'Roleplay & Fantasias': [
    'Carta de hoje: {title}. Combinem os personagens em 2 minutos e entrem na cena sem rir no meio.',
    'Desafio: {title} do zero — figurino improvisado do armário vale, e a cena só acaba quando os dois saírem do personagem.'
  ],
  'Dominação Leve': [
    'Carta de hoje: {title}. Um manda, o outro obedece — combinem antes uma palavra pra pausar.',
    'Desafio: {title} por 15 minutos, com ordens curtas e elogio a cada obediência. Depois trocam o comando.'
  ],
  'BDSM & Intensos': [
    'Carta de hoje: {title}. Palavra de segurança combinada antes, intensidade subindo aos poucos e check-in no meio.',
    'Desafio: {title} em versão combinada: limites ditos em voz alta antes de começar, sem surpresa fora do acordo.'
  ],
  Exibicionismo: [
    'Carta de hoje: {title}. Comecem no ambiente mais seguro pra vocês e só avancem se os dois pedirem.',
    'Desafio: {title} com plateia de um só: um se mostra, o outro só olha e descreve o que está vendo.'
  ],
  'Voyeur & Cuckold': [
    'Carta de hoje: {title}. Conversem o roteiro antes, com limites claros, e fechem a noite só os dois.',
    'Desafio: {title} em fantasia narrada: um conta a cena em detalhes enquanto o outro escuta de olhos fechados.'
  ],
  Acessórios: [
    'Carta de hoje: {title}. Separem o acessório antes, testem com calma e guardem o que funcionou pra repetir.',
    'Desafio: {title} como novidade da noite — um apresenta o acessório, o outro decide o ritmo.'
  ]
};

function suggestionFor(match: Pick<SavedMatch, 'id' | 'title' | 'category' | 'perfect'>): string {
  const templates = CARD_TEMPLATES[match.category] || CARD_TEMPLATES.Sensorial;
  const hash = match.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const base = templates[hash % templates.length].replace('{title}', match.title.toLowerCase());
  return match.perfect
    ? base
    : `${base} Como é curiosidade em comum, vale a versão leve primeiro — e qualquer um pode parar sem precisar explicar.`;
}

export const FetichesView: React.FC<FetichesViewProps> = ({
  onAddScore,
  gameMode = 'esquenta',
  hideLgbt = false,
  participants = [],
  isVip = false,
  onOpenVipModal
}) => {
  const isVipCategory = (cat: FetishCategory) => cat === 'BDSM & Intensos' || cat === 'Voyeur & Cuckold';

  // Descoberta é a dois: usa os dois primeiros participantes da roda, se houver.
  const [name1, name2] = useMemo(() => {
    if (participants.length >= 2) return [participants[0].name, participants[1].name];
    return ['Pessoa 1', 'Pessoa 2'];
  }, [participants]);

  const [phase, setPhase] = useState<Phase>('p1');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | FetishCategory>('Todas');
  // Marcas individuais vivem só na memória desta rodada — nunca são
  // persistidas nem exibidas pra outra pessoa. Só o match é salvo.
  const [marks1, setMarks1] = useState<Marks>({});
  const [marks2, setMarks2] = useState<Marks>({});
  const [revealed, setRevealed] = useState<SavedMatch[]>([]);
  const [hasRevealed, setHasRevealed] = useState(false);
  const [newMatchCount, setNewMatchCount] = useState(0);
  const [savedMatches, setSavedMatches] = useState<SavedMatch[]>(() => loadSavedMatches());
  // Match vira carta jogável (21/12/2026): antes a marcação terminava
  // numa lista morta. Agora sorteia, conduz/troca papel e marca feito.
  const [cardMatch, setCardMatch] = useState<SavedMatch | null>(null);
  const [conductor, setConductor] = useState<1 | 2>(1);
  const [cardSwaps, setCardSwaps] = useState(0);
  const [roundItemIds, setRoundItemIds] = useState<string[] | null>(null);

  const visibleFetishes = useMemo(
    () =>
      INITIAL_FETISHES.filter((f) => {
        if (hideLgbt && f.category === 'Voyeur & Cuckold') return false;
        if (
          gameMode === 'amigos' &&
          (f.intensity === 'Intensa' ||
            f.category === 'BDSM & Intensos' ||
            f.category === 'Voyeur & Cuckold')
        ) {
          return false;
        }
        return true;
      }),
    [hideLgbt, gameMode]
  );

  const visibleCategories = CATEGORIES.filter((cat) => {
    if (cat === 'Todas') return true;
    if (hideLgbt && cat === 'Voyeur & Cuckold') return false;
    if (gameMode === 'amigos' && (cat === 'BDSM & Intensos' || cat === 'Voyeur & Cuckold')) {
      return false;
    }
    return true;
  });

  const roundPool = roundItemIds
    ? visibleFetishes.filter((f) => roundItemIds.includes(f.id))
    : visibleFetishes;
  const filteredFetishes: FetishItem[] =
    selectedCategory === 'Todas'
      ? roundPool
      : roundPool.filter((f) => f.category === selectedCategory);

  const activeMarks = phase === 'p2' ? marks2 : marks1;
  const setActiveMarks = phase === 'p2' ? setMarks2 : setMarks1;
  const markedCount = Object.keys(activeMarks).length;

  const handleSetStatus = (fetishId: string, status: Mark) => {
    setActiveMarks((prev) => {
      const next = { ...prev };
      if (next[fetishId] === status) delete next[fetishId];
      else next[fetishId] = status;
      return next;
    });
  };

  const resetRound = () => {
    setMarks1({});
    setMarks2({});
    setRevealed([]);
    setHasRevealed(false);
    setNewMatchCount(0);
    setSelectedCategory('Todas');
    setRoundItemIds(null);
    setCardMatch(null);
    setPhase('p1');
  };

  // Rodada curta: 12 itens ainda sem match, pra descobrir sem remarcar
  // a lista inteira. Completa com já vistos se sobrar pouco.
  const startShortRound = () => {
    const known = new Set(savedMatches.map((m) => m.id));
    const fresh = visibleFetishes.filter((f) => !known.has(f.id) && (isVip || !isVipCategory(f.category)));
    const rest = visibleFetishes.filter((f) => known.has(f.id) && (isVip || !isVipCategory(f.category)));
    const shuffle = (arr: FetishItem[]) => [...arr].sort(() => Math.random() - 0.5);
    const picked = [...shuffle(fresh), ...shuffle(rest)].slice(0, 12);
    setRoundItemIds(picked.map((f) => f.id));
    setMarks1({});
    setMarks2({});
    setRevealed([]);
    setHasRevealed(false);
    setSelectedCategory('Todas');
    setPhase('p1');
  };

  const openCard = (match: SavedMatch) => {
    if (!isVip) { onOpenVipModal?.(); return; }
    setCardMatch(match);
    setConductor(Math.random() < 0.5 ? 1 : 2);
    setCardSwaps(0);
    setPhase('carta');
  };

  const drawCardOfDay = () => {
    if (!isVip) { onOpenVipModal?.(); return; }
    if (savedMatches.length === 0) return;
    // Peso maior pra match perfeito e pra quem ainda não foi feito.
    const weighted = savedMatches.flatMap((m) => {
      const w = (m.perfect ? 2 : 1) + ((m.doneCount || 0) === 0 ? 2 : 0);
      return Array.from({ length: w }, () => m);
    });
    openCard(weighted[Math.floor(Math.random() * weighted.length)]);
  };

  const swapCard = () => {
    if (cardSwaps >= 2 || savedMatches.length < 2) return;
    const others = savedMatches.filter((m) => m.id !== cardMatch?.id);
    setCardSwaps((n) => n + 1);
    setCardMatch(others[Math.floor(Math.random() * others.length)]);
  };

  const markCardDone = () => {
    if (!cardMatch) return;
    const today = new Date().toISOString().slice(0, 10);
    const firstTime = (cardMatch.doneCount || 0) === 0;
    const next = savedMatches.map((m) =>
      m.id === cardMatch.id
        ? { ...m, doneCount: (m.doneCount || 0) + 1, lastDone: today }
        : m
    );
    try { localStorage.setItem(MATCHES_KEY, JSON.stringify(next)); } catch { /* anônima */ }
    setSavedMatches(next);
    setRevealed((prev) => prev.map((m) => next.find((n) => n.id === m.id) || m));
    // +15 só na primeira vez que cada match é feito — repetir é pelo
    // prazer, não pelo placar (mesma regra dos 10/match novo).
    if (firstTime) onAddScore?.(15);
    confetti({ particleCount: 45, spread: 65, origin: { y: 0.7 }, colors: ['#F3D9A0', '#E9C987', '#6D1629'] });
    setCardMatch(null);
    setPhase('saved');
  };

  // Revela SÓ o que os dois marcaram quero/curiosidade. O que um marcou
  // sozinho (e qualquer "passo") nunca aparece — nem em contagem.
  const revealMatches = () => {
    const today = new Date().toISOString().slice(0, 10);
    const matches: SavedMatch[] = visibleFetishes
      .filter((item) => isPositive(marks1[item.id]) && isPositive(marks2[item.id]))
      .map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        intensity: item.intensity,
        perfect: marks1[item.id] === 'quero' && marks2[item.id] === 'quero',
        date: today
      }));

    const knownIds = new Set(savedMatches.map((m) => m.id));
    const fresh = matches.filter((m) => !knownIds.has(m.id));
    // Atualiza perfect/data dos que já existiam, sem duplicar.
    const merged = [
      ...matches.map((m) => {
        const old = savedMatches.find((o) => o.id === m.id);
        return old ? { ...m, doneCount: old.doneCount, lastDone: old.lastDone } : m;
      }),
      ...savedMatches.filter((m) => !matches.some((n) => n.id === m.id))
    ];
    try {
      localStorage.setItem(MATCHES_KEY, JSON.stringify(merged));
    } catch {
      /* sem armazenamento: vale nesta visita */
    }
    setSavedMatches(merged);
    setRevealed(matches);
    setHasRevealed(true);
    setNewMatchCount(fresh.length);
    // Pontos só 1x por match novo revelado — repetir a rodada não farma.
    if (fresh.length > 0) onAddScore?.(fresh.length * POINTS_PER_NEW_MATCH);
    setPhase('result');
    if (matches.length > 0) {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#F3D9A0', '#E9C987', '#6D1629']
      });
    }
  };

  const handleFinishP2 = () => {
    if (!isVip) {
      // Gate VIP existente: o resultado (matches) é exclusivo VIP.
      // As marcas ficam na memória; nada é revelado nem salvo.
      setPhase('result');
      return;
    }
    revealMatches();
  };

  const stepLabel =
    phase === 'p1'
      ? `Passo 1 de 3 — ${name1} marca em segredo`
      : phase === 'pass'
        ? 'Passo 2 de 3 — passa o celular'
        : phase === 'p2'
          ? `Passo 3 de 3 — ${name2} marca em segredo`
          : phase === 'saved'
            ? 'Matches salvos neste aparelho'
            : phase === 'carta'
              ? 'Carta do match — pra fazer agora'
              : 'Resultado — só o que os dois querem';

  const renderMatchCard = (match: SavedMatch) => (
    <div key={match.id} className="card-pergaminho p-4 border-gold-ornament space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-cinzel font-bold text-sm text-[#38101C] flex items-center gap-1.5">
          {match.perfect ? (
            <Flame className="w-4 h-4 text-[#6D1629] shrink-0" />
          ) : (
            <Heart className="w-4 h-4 text-[#6D1629] shrink-0" />
          )}
          {match.title}
        </h4>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#6D1629] text-[#F3D9A0] shrink-0">
          {match.perfect ? 'OS DOIS QUEREM' : 'CURIOSIDADE EM COMUM'}
        </span>
      </div>
      <p className="text-xs text-[#4A1220]">{match.description}</p>
      <div className="bg-[#FFFAF0] border border-[#E9C987]/50 rounded-lg p-3 space-y-1">
        <p className="text-[10px] font-cinzel font-bold text-[#6D1629] flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> PRA FAZER A DOIS
        </p>
        <p className="text-xs text-[#38101C] leading-relaxed">{suggestionFor(match)}</p>
      </div>
      <div className="text-[10px] text-[#7A3B47]/80">
        {match.category} • Intensidade {match.intensity}
        {(match.doneCount || 0) > 0 &&
          ` • feito ${match.doneCount}×${match.lastDone ? ` • última vez ${match.lastDone.split('-').reverse().join('/')}` : ''}`}
      </div>
      <button
        type="button"
        onClick={() => openCard(match)}
        className="w-full min-h-[44px] py-2 rounded-lg bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] text-[11px] font-cinzel font-bold transition"
      >
        Jogar esta carta
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      <ComoJogarBox
        id="fetiches"
        title="Fetiches — Match em Segredo"
        steps={[
          'Cada um marca em segredo o que quer, tem curiosidade ou passa — mínimo 3 marcados.',
          'Passa o celular: o resultado mostra SÓ o que os dois querem. O que um só marcou nunca aparece.',
          'Match vira carta jogável: sorteiem a de hoje, conduzam, troquem papéis e marquem feito.',
        ]}
      />
      {/* Cabeçalho do fluxo */}
      <div className="bg-[#1D050B] p-3 rounded-2xl border border-[#E9C987]/40 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-cinzel font-bold text-[#F3D9A0]">{stepLabel}</p>
          {savedMatches.length > 0 && phase !== 'saved' && (
            <button
              onClick={() => (isVip ? setPhase('saved') : onOpenVipModal?.())}
              className="min-h-[44px] px-3 rounded-xl text-[11px] font-cinzel font-bold bg-[#2C0812] text-[#F3D9A0] border border-[#E9C987]/40 inline-flex items-center gap-1.5 shrink-0"
            >
              {!isVip && <Lock className="w-3 h-3 text-[#E9C987]" />}
              <BookmarkCheck className="w-3.5 h-3.5" />
              Matches salvos ({savedMatches.length})
            </button>
          )}
        </div>
        {(phase === 'p1' || phase === 'p2') && (
          <p className="text-[11px] text-[#FDF1EC]/75 flex items-start gap-1.5">
            <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E9C987]" />
            <span>
              Marque sem ninguém espiar: no fim, só aparece o que os dois marcaram{' '}
              <strong className="text-[#F3D9A0]">Quero</strong> ou{' '}
              <strong className="text-[#F3D9A0]">Curiosidade</strong>. O resto fica em segredo —
              inclusive o que você passar.
              {!isVip && ' O resultado é exclusivo VIP.'}
            </span>
          </p>
        )}
      </div>

      {/* Tela de passagem: esconde tudo que a Pessoa 1 marcou */}
      {phase === 'pass' && (
        <div className="card-pergaminho p-6 border-gold-ornament text-center space-y-3">
          <Smartphone className="w-10 h-10 text-[#6D1629] mx-auto" />
          <h3 className="font-cinzel font-bold text-base text-[#38101C]">Passa o celular</h3>
          <p className="text-xs text-[#4A1220] leading-relaxed">
            {name1} já marcou — e as marcas estão escondidas. Agora é a vez de{' '}
            <strong>{name2}</strong> marcar em segredo, sem ver nada do outro lado.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('Todas');
              setPhase('p2');
            }}
            className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold shadow-md active:scale-[0.98] transition"
          >
            Sou {name2} — começar
          </button>
        </div>
      )}

      {/* Resultado da rodada */}
      {phase === 'result' &&
        (!isVip ? (
          <div className="card-pergaminho p-5 border-gold-ornament text-center space-y-3">
            <Lock className="w-8 h-8 text-[#6D1629] mx-auto" />
            <h3 className="font-cinzel font-bold text-sm text-[#38101C]">
              Resultado exclusivo VIP
            </h3>
            <p className="text-xs text-[#4A1220] leading-relaxed">
              Os dois já marcaram em segredo. Desbloqueie o VIP pra revelar só os matches — o que
              um marcou sozinho continua escondido, sempre.
            </p>
            <button
              onClick={() => onOpenVipModal?.()}
              className="w-full min-h-[48px] py-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold transition"
            >
              Desbloquear resultado no VIP
            </button>
            <button
              onClick={resetRound}
              className="w-full min-h-[44px] py-2 text-xs font-cinzel font-bold text-[#6D1629] underline"
            >
              Descartar rodada e recomeçar
            </button>
          </div>
        ) : !hasRevealed ? (
          // Virou VIP com a rodada já marcada: revela agora, sem remarcar.
          <div className="card-pergaminho p-5 border-gold-ornament text-center space-y-3">
            <Heart className="w-8 h-8 text-[#6D1629] mx-auto" />
            <h3 className="font-cinzel font-bold text-sm text-[#38101C]">Pronto pra revelar</h3>
            <p className="text-xs text-[#4A1220] leading-relaxed">
              Os dois marcaram em segredo. Revele só o que coincidiu em Quero ou Curiosidade.
            </p>
            <button
              onClick={revealMatches}
              className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold shadow-md active:scale-[0.98] transition"
            >
              Revelar matches
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {revealed.length === 0 ? (
              <div className="card-pergaminho p-5 border-gold-ornament text-center space-y-2">
                <Users className="w-8 h-8 text-[#6D1629] mx-auto" />
                <h3 className="font-cinzel font-bold text-sm text-[#38101C]">
                  Nenhum match dessa vez
                </h3>
                <p className="text-xs text-[#4A1220] leading-relaxed">
                  Isso não revela o que cada um marcou — só diz que, nesta rodada, nada coincidiu
                  em Quero ou Curiosidade. Marquem mais itens ou tentem outra categoria.
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#FDF1EC]/80 px-1">
                  {revealed.length} {revealed.length === 1 ? 'match' : 'matches'} em comum
                  {newMatchCount > 0 &&
                    ` — ${newMatchCount} ${newMatchCount === 1 ? 'novo' : 'novos'}, +${
                      newMatchCount * POINTS_PER_NEW_MATCH
                    } pts`}
                  . Salvo em Matches salvos.
                </p>
                {revealed.map(renderMatchCard)}
              </>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={startShortRound}
                className="min-h-[48px] py-3 bg-[#6D1629] text-[#F3D9A0] border border-[#E9C987]/40 rounded-xl text-xs font-cinzel font-bold active:scale-[0.98] transition"
              >
                Rodada curta (12 novos)
              </button>
              <button
                onClick={resetRound}
                className="min-h-[48px] py-3 bg-[#1D050B] text-[#F3D9A0] border border-[#E9C987]/40 rounded-xl text-xs font-cinzel font-bold active:scale-[0.98] transition"
              >
                Rodada completa
              </button>
            </div>
          </div>
        ))}

      {/* Matches salvos — guarda VIP na renderização: se o VIP cair com
          a lista aberta, ela não continua visível. */}
      {phase === 'saved' &&
        (!isVip ? (
          <div className="card-pergaminho p-5 border-gold-ornament text-center space-y-3">
            <Lock className="w-8 h-8 text-[#6D1629] mx-auto" />
            <h3 className="font-cinzel font-bold text-sm text-[#38101C]">Matches são exclusivos VIP</h3>
            <button
              onClick={() => onOpenVipModal?.()}
              className="w-full min-h-[48px] py-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold transition"
            >
              Desbloquear no VIP
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              onClick={drawCardOfDay}
              className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black rounded-xl text-sm font-cinzel font-bold shadow-md active:scale-[0.98] transition"
            >
              Sortear carta de hoje
            </button>
            {savedMatches.map(renderMatchCard)}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={startShortRound}
                className="min-h-[48px] py-3 bg-[#6D1629] text-[#F3D9A0] border border-[#E9C987]/40 rounded-xl text-xs font-cinzel font-bold active:scale-[0.98] transition"
              >
                Rodada curta (12 novos)
              </button>
              <button
                onClick={resetRound}
                className="min-h-[48px] py-3 bg-[#1D050B] text-[#F3D9A0] border border-[#E9C987]/40 rounded-xl text-xs font-cinzel font-bold active:scale-[0.98] transition"
              >
                Rodada completa
              </button>
            </div>
          </div>
        ))}

      {/* Carta jogável do match */}
      {phase === 'carta' && cardMatch && isVip && (
        <div className="space-y-3">
          <div className="card-pergaminho p-5 border-gold-ornament space-y-3">
            <h3 className="font-cinzel font-bold text-base text-[#38101C] flex items-center gap-1.5">
              {cardMatch.perfect ? <Flame className="w-4 h-4 text-[#6D1629]" /> : <Heart className="w-4 h-4 text-[#6D1629]" />}
              {cardMatch.title}
            </h3>
            <p className="text-xs text-[#4A1220]">{cardMatch.description}</p>
            <div className="bg-[#FFFAF0] border border-[#E9C987]/50 rounded-lg p-3 space-y-1">
              <p className="text-[10px] font-cinzel font-bold text-[#6D1629] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> CARTA DE HOJE
              </p>
              <p className="text-xs text-[#38101C] leading-relaxed">{suggestionFor(cardMatch)}</p>
            </div>
            <p className="text-sm text-[#38101C] font-serif text-center">
              <strong>{conductor === 1 ? name1 : name2}</strong> conduz,{' '}
              <strong>{conductor === 1 ? name2 : name1}</strong> recebe — e qualquer um pode parar.
            </p>
            <button
              type="button"
              onClick={() => setConductor((c) => (c === 1 ? 2 : 1))}
              className="w-full min-h-[44px] py-2 rounded-lg border border-[#6D1629]/30 text-[#4A1220] text-xs font-cinzel font-bold"
            >
              Trocar papéis
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={markCardDone}
              className="min-h-[48px] py-2.5 rounded-xl bg-gradient-to-r from-[#C99B4E] to-[#F3D9A0] text-black text-xs font-cinzel font-bold shadow"
            >
              FIZEMOS {(cardMatch.doneCount || 0) === 0 ? '(+15)' : ''}
            </button>
            <button
              onClick={swapCard}
              disabled={cardSwaps >= 2 || savedMatches.length < 2}
              className="min-h-[48px] py-2.5 rounded-xl bg-[#FFFAF0] text-[#38101C] text-xs font-cinzel font-bold border border-[#E9C987]/60 disabled:opacity-40"
            >
              Trocar carta ({2 - cardSwaps})
            </button>
            <button
              onClick={() => { setCardMatch(null); setPhase('saved'); }}
              className="min-h-[48px] py-2.5 rounded-xl bg-[#38101C] text-[#FDF1EC] text-xs font-cinzel font-bold border border-[#E9C987]/40"
            >
              Hoje não
            </button>
          </div>
        </div>
      )}

      {/* Marcação secreta (Pessoa 1 ou Pessoa 2) */}
      {(phase === 'p1' || phase === 'p2') && (
        <>
          <div className="kama-chips flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {visibleCategories.map((cat) => {
              const lockedCat = !isVip && cat !== 'Todas' && isVipCategory(cat);
              return (
                <button
                  key={cat}
                  onClick={() => {
                    if (lockedCat) {
                      onOpenVipModal?.();
                      return;
                    }
                    setSelectedCategory(cat);
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-full text-[11px] font-cinzel whitespace-nowrap transition border inline-flex items-center gap-1 ${
                    selectedCategory === cat
                      ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987] font-bold'
                      : 'bg-[#1D050B] text-[#FDF1EC]/75 border-[#E9C987]/30 hover:text-white'
                  }`}
                >
                  {lockedCat && <Lock className="w-2.5 h-2.5 text-[#E9C987]" />}
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {filteredFetishes.map((item) => {
              const currentStatus = activeMarks[item.id];
              const isLockedItem = !isVip && isVipCategory(item.category);
              return (
                <div
                  key={item.id}
                  className={`card-pergaminho p-3.5 border border-[#E9C987]/50 space-y-2.5 ${
                    isLockedItem ? 'opacity-90' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-cinzel font-bold text-sm text-[#38101C] flex items-center gap-1.5">
                        {isLockedItem && (
                          <Lock className="w-3.5 h-3.5 text-[#6D1629] shrink-0" />
                        )}
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#4A1220] leading-snug mt-0.5">
                        {isLockedItem
                          ? 'Descrição exclusiva VIP — desbloqueie pra ver e marcar.'
                          : item.description}
                      </p>
                    </div>
                    <span className="text-[10px] bg-[#EEDCAE] text-[#38101C] px-2 py-0.5 rounded-full font-semibold shrink-0">
                      {item.intensity}
                    </span>
                  </div>
                  {isLockedItem ? (
                    <button
                      onClick={() => onOpenVipModal?.()}
                      className="w-full min-h-[44px] py-2 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-lg text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Lock className="w-3 h-3" /> Desbloquear categoria {item.category} no VIP
                    </button>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const isActive = currentStatus === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleSetStatus(item.id, opt.value as Mark)}
                            aria-pressed={isActive}
                            className={`min-h-[44px] py-2 px-1 rounded-lg text-[11px] font-bold border transition active:scale-95 ${
                              isActive
                                ? opt.activeClass
                                : 'bg-[#FFFAF0] text-[#38101C] border-[#E9C987]/40 hover:bg-[#F2E4CA]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="sticky bottom-2 bg-[#1D050B]/95 backdrop-blur p-2.5 rounded-2xl border border-[#E9C987]/40 space-y-1.5">
            <p className="text-[11px] text-[#FDF1EC]/75 text-center">
              {markedCount} {markedCount === 1 ? 'item marcado' : 'itens marcados'} em segredo
              {markedCount < 3 && ' — marque pelo menos 3 pra continuar'}
            </p>
            <button
              disabled={markedCount < 3}
              onClick={() => (phase === 'p1' ? setPhase('pass') : handleFinishP2())}
              className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] rounded-xl text-sm font-cinzel font-bold shadow-md active:scale-[0.98] transition disabled:opacity-40 disabled:active:scale-100"
            >
              {phase === 'p1' ? `Terminei — passar pra ${name2}` : 'Terminei — revelar matches'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
