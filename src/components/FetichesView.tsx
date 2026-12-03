import React, { useState, useEffect } from 'react';
import { FetishCategory, FetishItem, FetishStatus, GameMode } from '../types';
import { INITIAL_FETISHES } from '../data/mockData';
import { Flame, Heart, Sparkles, Check, X, Users, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FetichesViewProps {
  onAddScore?: (pts: number) => void;
  gameMode?: GameMode;
  hideLgbt?: boolean;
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
  hideLgbt = false
}) => {
  const [activeView, setActiveView] = useState<'p1' | 'p2' | 'match'>('p1');
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | FetishCategory>('Todas');

  const [p1Map, setP1Map] = useState<Record<string, FetishStatus>>(() => {
    try {
      return JSON.parse(localStorage.getItem('kama_fetishes_p1') || '{}');
    } catch {
      return {};
    }
  });

  const [p2Map, setP2Map] = useState<Record<string, FetishStatus>>(() => {
    try {
      return JSON.parse(localStorage.getItem('kama_fetishes_p2') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('kama_fetishes_p1', JSON.stringify(p1Map));
  }, [p1Map]);

  useEffect(() => {
    localStorage.setItem('kama_fetishes_p2', JSON.stringify(p2Map));
  }, [p2Map]);

  const currentMap = activeView === 'p2' ? p2Map : p1Map;
  const setCurrentMap = activeView === 'p2' ? setP2Map : setP1Map;

  const handleSetStatus = (id: string, status: FetishStatus) => {
    setCurrentMap((prev) => {
      const nextStatus: FetishStatus = prev[id] === status ? 'none' : status;
      if (prev[id] !== status && (status === 'quero' || status === 'feito')) {
        onAddScore?.(10);
      }
      return { ...prev, [id]: nextStatus };
    });
  };

  const handleOpenMatch = () => {
    setActiveView('match');
    if (matches.length > 0) {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#FFDF78', '#D4AF37', '#8A0E26']
      });
    }
  };

  const handleClearCurrent = () => {
    if (activeView === 'p1') setP1Map({});
    if (activeView === 'p2') setP2Map({});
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
      ? INITIAL_FETISHES
      : INITIAL_FETISHES.filter((f) => f.category === selectedCategory);

  const matches = INITIAL_FETISHES.filter(
    (f) => isPositive(p1Map[f.id]) && isPositive(p2Map[f.id])
  );

  const p1Count = Object.values(p1Map).filter((v) => v && v !== 'none').length;
  const p2Count = Object.values(p2Map).filter((v) => v && v !== 'none').length;

  return (
    <div className="space-y-4">
      {/* Seletor Par 1 / Par 2 / Match */}
      <div className="bg-[#1C0307] p-2 rounded-2xl border border-[#D4AF37]/40 space-y-2">
        <div className="grid grid-cols-3 gap-1.5">
          <button
            onClick={() => setActiveView('p1')}
            className={`py-2 px-2 rounded-xl text-xs font-cinzel transition flex flex-col items-center ${
              activeView === 'p1'
                ? 'bg-[#8A0E26] text-[#FFDF78] font-bold border border-[#D4AF37]/50'
                : 'text-[#F6EAD2]/75 hover:text-white'
            }`}
          >
            <span>👤 Par 1</span>
            <span className="text-[10px] opacity-80">{p1Count} marcados</span>
          </button>

          <button
            onClick={() => setActiveView('p2')}
            className={`py-2 px-2 rounded-xl text-xs font-cinzel transition flex flex-col items-center ${
              activeView === 'p2'
                ? 'bg-[#8A0E26] text-[#FFDF78] font-bold border border-[#D4AF37]/50'
                : 'text-[#F6EAD2]/75 hover:text-white'
            }`}
          >
            <span>👤 Par 2</span>
            <span className="text-[10px] opacity-80">{p2Count} marcados</span>
          </button>

          <button
            onClick={handleOpenMatch}
            className={`py-2 px-2 rounded-xl text-xs font-cinzel transition flex flex-col items-center ${
              activeView === 'match'
                ? 'bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-[#FFDF78] font-bold border border-[#D4AF37]'
                : 'bg-[#2A050B] text-[#FFDF78]/90 border border-[#D4AF37]/30 hover:border-[#D4AF37]'
            }`}
          >
            <span>💞 Matches</span>
            <span className="text-[10px] opacity-90">{matches.length} em comum</span>
          </button>
        </div>

        {activeView !== 'match' && (
          <div className="flex items-center justify-between px-1 text-[11px] text-[#F6EAD2]/75">
            <span>
              {activeView === 'p1'
                ? 'Marque seus desejos e passe o celular para o Par 2.'
                : 'Agora o Par 2 marca sem espiar o Par 1!'}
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
      {activeView === 'match' ? (
        <div className="space-y-3">
          {matches.length === 0 ? (
            <div className="card-pergaminho p-5 border-gold-ornament text-center space-y-2">
              <Users className="w-8 h-8 text-[#8A0E26] mx-auto" />
              <h3 className="font-cinzel font-bold text-sm text-[#2E0B12]">
                Nenhum Match Ainda
              </h3>
              <p className="text-xs text-[#5A1E1E]">
                O <strong>Par 1</strong> e o <strong>Par 2</strong> precisam marcar pelo menos um item em comum como <em>Topo</em>, <em>Curioso</em> ou <em>Já Fiz</em>.
              </p>
            </div>
          ) : (
            matches.map((item) => {
              const s1 = p1Map[item.id];
              const s2 = p2Map[item.id];
              const isPerfect = s1 === 'quero' && s2 === 'quero';

              return (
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
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8A0E26] text-[#FFDF78]">
                      {isPerfect ? 'MATCH PERFEITO 🔥' : 'EM COMUM ✨'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A1E1E]">{item.description}</p>
                  <div className="text-[10px] text-[#6E3C2B] font-medium pt-1">
                    {item.category} • Intensidade {item.intensity}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <>
          {/* Filtro de Categorias */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {visibleCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-cinzel whitespace-nowrap transition border ${
                  selectedCategory === cat
                    ? 'bg-[#8A0E26] text-[#FFDF78] border-[#D4AF37] font-bold'
                    : 'bg-[#1C0307] text-[#F6EAD2]/75 border-[#D4AF37]/30 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Lista de Fetiches */}
          <div className="space-y-3">
            {filteredFetishes.map((item) => {
              const currentStatus = currentMap[item.id] || 'none';
              return (
                <div
                  key={item.id}
                  className="card-pergaminho p-3.5 border border-[#D4AF37]/50 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-cinzel font-bold text-sm text-[#2E0B12]">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-[#5A1E1E] mt-0.5">
                        {item.description}
                      </p>
                    </div>
                    <span className="text-[10px] bg-[#EEDBB7] text-[#421913] px-2 py-0.5 rounded font-bold shrink-0">
                      {item.intensity}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {STATUS_OPTIONS.map((opt) => {
                      const isSelected = currentStatus === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => handleSetStatus(item.id, opt.value)}
                          className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition ${
                            isSelected
                              ? opt.activeClass
                              : 'bg-[#FCF8EE] text-[#421913] border-[#D4AF37]/35 hover:bg-[#F5ECD7]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
