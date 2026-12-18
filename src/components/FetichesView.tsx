import React, { useState, useEffect, useMemo } from 'react';
import { FetishCategory, FetishItem, FetishStatus, GameMode, Participant } from '../types';
import { INITIAL_FETISHES } from '../data/mockData';
import { Flame, Heart, Users, RotateCcw, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';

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

const STATUS_OPTIONS: Array<{
  value: FetishStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: 'quero',
    label: '🔥 Topo',
    activeClass: 'bg-[#8A0E26] text-[#FFDF78] border-[#D4AF37]'
  },
  {
    value: 'curiosidade',
    label: '✨ Curioso',
    activeClass: 'bg-amber-600 text-white border-amber-300'
  },
  {
    value: 'feito',
    label: '✅ Já Fiz',
    activeClass: 'bg-emerald-700 text-white border-emerald-400'
  },
  {
    value: 'passo',
    label: '✖ Passo',
    activeClass: 'bg-[#381A12] text-[#F6EAD2]/80 border-[#381A12]'
  }
];

function isPositive(status?: FetishStatus): boolean {
  return status === 'quero' || status === 'curiosidade' || status === 'feito';
}

export const FetichesView: React.FC<FetichesViewProps> = ({
  onAddScore,
  gameMode = 'esquenta',
  hideLgbt = false,
  participants = [],
  isVip = false,
  onOpenVipModal
}) => {
  const isVipCategory = (cat: FetishCategory) =>
    cat === 'BDSM & Intensos' || cat === 'Voyeur & Cuckold';
  // Usa os participantes reais da Roda (2, 3, 4+ pessoas) ou fallback Par 1 / Par 2
  const players = useMemo(() => {
    if (participants.length >= 2) {
      return participants.map((p) => ({ id: p.id, name: p.name }));
    }
    return [
      { id: 'p1', name: 'Par 1' },
      { id: 'p2', name: 'Par 2' }
    ];
  }, [participants]);

  const [activePlayerId, setActivePlayerId] = useState<string>(() => players[0]?.id || 'p1');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | FetishCategory>('Todas');

  // Mapa unificado por participante com migração automática dos antigos p1/p2
  const [mapsByPlayer, setMapsByPlayer] = useState<Record<string, Record<string, FetishStatus>>>(() => {
    try {
      const saved = localStorage.getItem('kama_fetishes_by_player');
      if (saved) return JSON.parse(saved);
      const legacyP1 = JSON.parse(localStorage.getItem('kama_fetishes_p1') || '{}');
      const legacyP2 = JSON.parse(localStorage.getItem('kama_fetishes_p2') || '{}');
      return { p1: legacyP1, p2: legacyP2 };
    } catch {
      return {};
    }
  });

  // Garante que activePlayerId sempre aponte para um jogador válido ou 'match'
  useEffect(() => {
    if (activePlayerId !== 'match' && !players.some((p) => p.id === activePlayerId)) {
      setActivePlayerId(players[0]?.id || 'p1');
    }
  }, [players, activePlayerId]);

  useEffect(() => {
    localStorage.setItem('kama_fetishes_by_player', JSON.stringify(mapsByPlayer));
  }, [mapsByPlayer]);

  const currentMap = activePlayerId === 'match' ? {} : mapsByPlayer[activePlayerId] || {};

  const handleSetStatus = (fetishId: string, status: FetishStatus) => {
    if (activePlayerId === 'match') return;
    const currentStatus = mapsByPlayer[activePlayerId]?.[fetishId];
    // só pontua na primeira vez por pessoa/item (alternar status não vira farm)
    let scoredFetishes: string[] = [];
    try {
      scoredFetishes = JSON.parse(localStorage.getItem('kama_scored_fetishes') || '[]');
    } catch { /* ignore */ }
    const scoreKey = `${activePlayerId}:${fetishId}`;
    const shouldAddScore =
      currentStatus !== status &&
      (status === 'quero' || status === 'feito') &&
      !scoredFetishes.includes(scoreKey);
    if (shouldAddScore) {
      localStorage.setItem('kama_scored_fetishes', JSON.stringify([...scoredFetishes, scoreKey]));
    }

    setMapsByPlayer((prev) => {
      const playerMap = prev[activePlayerId] || {};
      const nextStatus: FetishStatus = playerMap[fetishId] === status ? 'none' : status;
      return {
        ...prev,
        [activePlayerId]: { ...playerMap, [fetishId]: nextStatus }
      };
    });

    if (shouldAddScore) {
      onAddScore?.(10);
    }
  };

  const handleClearCurrent = () => {
    if (activePlayerId === 'match') return;
    setMapsByPlayer((prev) => ({
      ...prev,
      [activePlayerId]: {}
    }));
  };

  const visibleFetishes = INITIAL_FETISHES.filter((f) => {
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
  });

  const visibleCategories = CATEGORIES.filter((cat) => {
    if (cat === 'Todas') return true;
    if (hideLgbt && cat === 'Voyeur & Cuckold') return false;
    if (gameMode === 'amigos' && (cat === 'BDSM & Intensos' || cat === 'Voyeur & Cuckold')) {
      return false;
    }
    return true;
  });

  const filteredFetishes: FetishItem[] =
    selectedCategory === 'Todas'
      ? visibleFetishes
      : visibleFetishes.filter((f) => f.category === selectedCategory);

  // Calcula matches: 2 ou mais participantes da roda deram positivo no mesmo fetiche
  const matchedItems = visibleFetishes
    .map((item) => {
      const positivePlayers = players.filter((p) => isPositive(mapsByPlayer[p.id]?.[item.id]));
      const allTopo =
        positivePlayers.length === players.length &&
        players.every((p) => mapsByPlayer[p.id]?.[item.id] === 'quero');
      return {
        item,
        positivePlayers,
        allMatch: positivePlayers.length === players.length,
        isPerfect: allTopo
      };
    })
    .filter((entry) => entry.positivePlayers.length >= 2);

  const handleOpenMatch = () => {
    if (!isVip) {
      onOpenVipModal?.();
      return;
    }
    setActivePlayerId('match');
    if (matchedItems.length > 0) {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#FFDF78', '#D4AF37', '#8A0E26']
      });
    }
  };

  const activePlayerName = players.find((p) => p.id === activePlayerId)?.name || 'Participante';

  return (
    <div className="space-y-4">
      {/* Seletor Dinâmico de Participantes + Matches */}
      <div className="bg-[#1C0307] p-2 rounded-2xl border border-[#D4AF37]/40 space-y-2">
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {players.map((p) => {
            const count = Object.values(mapsByPlayer[p.id] || {}).filter(
              (v) => v && v !== 'none'
            ).length;
            return (
              <button
                key={p.id}
                onClick={() => setActivePlayerId(p.id)}
                className={`py-2 px-3 rounded-xl text-xs font-cinzel transition flex flex-col items-center shrink-0 min-w-[84px] ${
                  activePlayerId === p.id
                    ? 'bg-[#8A0E26] text-[#FFDF78] font-bold border border-[#D4AF37]/50'
                    : 'text-[#F6EAD2]/75 hover:text-white bg-[#240409]'
                }`}
              >
                <span className="truncate max-w-[90px]">👤 {p.name}</span>
                <span className="text-[10px] opacity-80">{count} marcados</span>
              </button>
            );
          })}

          <button
            onClick={handleOpenMatch}
            className={`py-2 px-3 rounded-xl text-xs font-cinzel transition flex flex-col items-center shrink-0 min-w-[94px] ${
              activePlayerId === 'match' && isVip
                ? 'bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-[#FFDF78] font-bold border border-[#D4AF37]'
                : 'bg-[#2A050B] text-[#FFDF78]/90 border border-[#D4AF37]/30 hover:border-[#D4AF37]'
            }`}
          >
            <span className="inline-flex items-center gap-1">
              {!isVip && <Lock className="w-3 h-3 text-[#D4AF37]" />}
              💞 Matches
            </span>
            <span className="text-[10px] opacity-90">
              {isVip ? `${matchedItems.length} em comum` : 'Exclusivo VIP'}
            </span>
          </button>
        </div>

        {activePlayerId !== 'match' && (
          <div className="flex items-center justify-between px-1 text-[11px] text-[#F6EAD2]/75">
            <span>
              Vez de <strong className="text-[#FFDF78]">{activePlayerName}</strong> marcar seus desejos sem ninguém espiar!
            </span>
            <button
              onClick={handleClearCurrent}
              className="text-[#D4AF37] hover:text-[#FFDF78] flex items-center gap-1 shrink-0 ml-2"
              title="Limpar marcações atuais"
            >
              <RotateCcw className="w-3 h-3" />
              Limpar
            </button>
          </div>
        )}
      </div>

      {/* Visão de Matches */}
      {activePlayerId === 'match' ? (
        <div className="space-y-3">
          {matchedItems.length === 0 ? (
            <div className="card-pergaminho p-5 border-gold-ornament text-center space-y-2">
              <Users className="w-8 h-8 text-[#8A0E26] mx-auto" />
              <h3 className="font-cinzel font-bold text-sm text-[#2E0B12]">
                Nenhum Match Ainda
              </h3>
              <p className="text-xs text-[#5A1E1E]">
                Pelo menos 2 participantes ({players.map((p) => p.name).join(', ')}) precisam marcar um item em comum como <em>Topo</em>, <em>Curioso</em> ou <em>Já Fiz</em>.
              </p>
            </div>
          ) : (
            matchedItems.map(({ item, positivePlayers, allMatch, isPerfect }) => (
              <div
                key={item.id}
                className="card-pergaminho p-4 border-gold-ornament space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-cinzel font-bold text-sm text-[#2E0B12] flex items-center gap-1.5">
                    {isPerfect ? (
                      <Flame className="w-4 h-4 text-[#8A0E26]" />
                    ) : (
                      <Heart className="w-4 h-4 text-[#8A0E26]" />
                    )}
                    {item.title}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8A0E26] text-[#FFDF78] shrink-0">
                    {isPerfect
                      ? 'MATCH PERFEITO 🔥'
                      : allMatch
                      ? 'TODOS TOPAM ✨'
                      : `${positivePlayers.length} EM COMUM`}
                  </span>
                </div>
                <p className="text-xs text-[#5A1E1E]">{item.description}</p>
                <div className="text-[10px] text-[#6E3C2B] font-semibold pt-1">
                  Combinaram: {positivePlayers.map((p) => p.name).join(' • ')}
                </div>
                <div className="text-[10px] text-[#6E3C2B]/80">
                  {item.category} • Intensidade {item.intensity}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <>
          {/* Filtro de Categorias */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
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
                  className={`px-2.5 py-1 rounded-full text-[11px] font-cinzel whitespace-nowrap transition border inline-flex items-center gap-1 ${
                    selectedCategory === cat
                      ? 'bg-[#8A0E26] text-[#FFDF78] border-[#D4AF37] font-bold'
                      : 'bg-[#1C0307] text-[#F6EAD2]/75 border-[#D4AF37]/30 hover:text-white'
                  }`}
                >
                  {lockedCat && <Lock className="w-2.5 h-2.5 text-[#D4AF37]" />}
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Lista de Fetiches */}
          <div className="space-y-3">
            {filteredFetishes.map((item) => {
              const currentStatus = currentMap[item.id] || 'none';
              const isLockedItem = !isVip && isVipCategory(item.category);
              return (
                <div
                  key={item.id}
                  className={`card-pergaminho p-3.5 border border-[#D4AF37]/50 space-y-2.5 ${
                    isLockedItem ? 'opacity-90' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-cinzel font-bold text-sm text-[#2E0B12] flex items-center gap-1.5">
                        {isLockedItem && <Lock className="w-3.5 h-3.5 text-[#8A0E26] shrink-0" />}
                        {item.title}
                      </h4>
                      <p className="text-xs text-[#5A1E1E] leading-snug mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <span className="text-[10px] bg-[#EEDBB7] text-[#421913] px-2 py-0.5 rounded-full font-semibold shrink-0">
                      {item.intensity}
                    </span>
                  </div>

                  {isLockedItem ? (
                    <button
                      onClick={() => onOpenVipModal?.()}
                      className="w-full py-2 bg-[#8A0E26] hover:bg-[#A31230] text-[#FFDF78] rounded-lg text-[11px] font-cinzel font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Lock className="w-3 h-3" /> Desbloquear categoria {item.category} no VIP
                    </button>
                  ) : (
                    <div className="grid grid-cols-4 gap-1.5">
                      {STATUS_OPTIONS.map((opt) => {
                        const isActive = currentStatus === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleSetStatus(item.id, opt.value)}
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition active:scale-95 ${
                              isActive
                                ? opt.activeClass
                                : 'bg-[#FCF8EE] text-[#421913] border-[#D4AF37]/40 hover:bg-[#F2E4CA]'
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
        </>
      )}
    </div>
  );
};
