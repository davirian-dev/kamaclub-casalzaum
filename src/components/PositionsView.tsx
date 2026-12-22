import React, { useState, useEffect, useRef } from 'react';
import { Position } from '../types';
import { Star, Check, Bookmark, ArrowLeft, Heart, Sparkles, SlidersHorizontal, Lock, Dices, Filter, Calendar, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { drawFromBag, bagRemaining, pickDailyId, nextDailySeen } from '../utils/deck';
import { ComoJogarBox } from './ComoJogarBox';
import { AgreementsDialog, isSensitiveFormation } from './AgreementsDialog';
import {
  postureFamily, positionGoal, desireScores,
  POSTURE_LABELS, GOAL_LABELS, PostureFamily, PositionGoal,
  Formation, FORMATION_LABELS, positionFormations,
} from '../utils/positionFilters';

export interface PositionReview { stars: number; note: string; }

interface PositionsViewProps {
  positions: Position[];
  doneIds: string[];
  favoriteIds: string[];
  todoIds: string[];
  onToggleDone: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleTodo: (id: string) => void;
  hideLgbt: boolean;
  isVip: boolean;
  onOpenVipModal: () => void;
  gameMode?: 'amigos' | 'esquenta' | 'kama';
  onGoToSetup?: () => void;
  formation?: Formation | null;
  reviews?: Record<string, PositionReview>;
  onSaveReview?: (id: string, review: PositionReview) => void;
}

export const PositionsView: React.FC<PositionsViewProps> = ({
  positions,
  doneIds,
  favoriteIds,
  todoIds,
  onToggleDone,
  onToggleFavorite,
  onToggleTodo,
  hideLgbt,
  isVip,
  onOpenVipModal,
  gameMode = 'esquenta',
  onGoToSetup,
  formation = null,
  reviews = {},
  onSaveReview
}) => {
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  // Voltar do Android fecha o detalhe em vez de sair do app
  useEffect(() => {
    if (!selectedPosition) return;
    window.history.pushState({ kamaPosicao: selectedPosition.id }, '');
    const onPop = () => setSelectedPosition(null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [selectedPosition?.id]);
  const [filterTab, setFilterTab] = useState<'todas' | 'favoritas' | 'fazer' | 'feitas'>('todas');
  const [activeRoleView, setActiveRoleView] = useState<'ativo' | 'passivo' | 'versatil'>('ativo');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [selectedComplexity, setSelectedComplexity] = useState<string>('todas');
  const [selectedLocation, setSelectedLocation] = useState<string>('todos');
  const [selectedRole, setSelectedRole] = useState<'todos' | 'ativo' | 'passivo' | 'versatil'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosture, setSelectedPosture] = useState<'todas' | PostureFamily>('todas');
  const [selectedGoal, setSelectedGoal] = useState<'todos' | PositionGoal>('todos');
  const [selectedIntensity, setSelectedIntensity] = useState<string>('todas');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFormation, setSelectedFormation] = useState<'todas' | Formation>(formation ?? 'todas');
  const [pendingFormation, setPendingFormation] = useState<Formation | null>(null);
  const chooseFormation = (f: Formation) => {
    // Chip não contorna combinados: sensível pede o diálogo, salvo se já
    // foi confirmado nesta sessão (formação ativa vinda da Roda).
    if (isSensitiveFormation(f) && selectedFormation !== f && formation !== f) setPendingFormation(f);
    else setSelectedFormation(f);
  };

  // Sliders de preferência (Intimidade, Complexidade, Força)
  const [intimidade, setIntimidade] = useState(5);
  const [complexidade, setComplexidade] = useState(5);
  const [forca, setForca] = useState(5);
  const [showSliders, setShowSliders] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Posição do dia: fixada na data, sem repetir até fechar o ciclo.
  // Sem VIP, sorteia só entre as grátis (nada bloqueado na vitrine).
  const [dailyPosition] = useState<Position | null>(() => {
    const baseCatalog = hideLgbt
      ? positions.filter((x) => x.category !== 'lgbtqia' && x.category !== 'menage' && x.category !== 'swing')
      : positions;
    // Posição do dia respeita a formação: solo só sorteia das solo (4),
    // distância não tem posição presencial (sem vitrine), demais sem solo.
    const catalog =
      formation === 'solo'
        ? baseCatalog.filter((x) => x.focus.startsWith('Solo'))
        : formation === 'distancia'
          ? []
          : baseCatalog.filter((x) => !x.focus.startsWith('Solo'));
    const pool = isVip ? catalog : catalog.filter((x) => !x.isVip);
    if (pool.length === 0) return null;
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    try {
      const saved = JSON.parse(localStorage.getItem('kama_daily_position') || 'null');
      if (saved?.date === today) {
        const found = pool.find((x) => x.id === saved.id);
        if (found) return found;
      }
    } catch { /* sorteia abaixo */ }
    let seen: string[] = [];
    try { seen = JSON.parse(localStorage.getItem('kama_seen_daily_positions') || '[]'); } catch { seen = []; }
    let hash = 0;
    for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
    const pickedId = pickDailyId(pool.map((x) => x.id), seen, hash);
    const picked = pool.find((x) => x.id === pickedId) || pool[0];
    try {
      localStorage.setItem('kama_daily_position', JSON.stringify({ date: today, id: picked.id }));
      localStorage.setItem('kama_seen_daily_positions', JSON.stringify(nextDailySeen(pool.map((x) => x.id), seen, picked.id)));
    } catch { /* vale nesta visita */ }
    return picked;
  });

  const inferRoleFocus = (p: Position): 'ativo' | 'passivo' | 'versatil' => {
    if (p.roleFocus) return p.roleFocus;
    if (p.category === 'controle') return 'passivo';
    if (p.category === 'profundidade' || p.category === 'acrobaticas') return 'ativo';
    return 'versatil';
  };

  // Filtra posições
  let filtered = positions;
  if (hideLgbt) {
    filtered = filtered.filter((p) => p.category !== 'lgbtqia' && p.category !== 'menage' && p.category !== 'swing');
  }

  if (selectedCategory !== 'todas') {
    filtered = filtered.filter((p) => p.category === selectedCategory);
  }

  if (selectedComplexity !== 'todas') {
    filtered = filtered.filter((p) => p.complexity === selectedComplexity);
  }

  if (selectedLocation !== 'todos') {
    filtered = filtered.filter((p) => p.location === selectedLocation);
  }

  if (selectedRole !== 'todos') {
    filtered = filtered.filter((p) => inferRoleFocus(p) === selectedRole);
  }

  if (selectedPosture !== 'todas') {
    filtered = filtered.filter((p) => postureFamily(p) === selectedPosture);
  }

  if (selectedGoal !== 'todos') {
    filtered = filtered.filter((p) => positionGoal(p) === selectedGoal);
  }

  if (selectedIntensity !== 'todas') {
    filtered = filtered.filter((p) => p.intensity === selectedIntensity);
  }

  if (selectedFormation !== 'todas') {
    filtered = filtered.filter((p) => positionFormations(p).includes(selectedFormation));
  }

  if (showSliders) {
    filtered = filtered.filter((p) => {
      const sc = desireScores(p);
      return sc.intimidade <= intimidade && sc.complexidade <= complexidade && sc.forca <= forca;
    });
  }

  if (filterTab === 'favoritas') {
    filtered = filtered.filter((p) => favoriteIds.includes(p.id));
  } else if (filterTab === 'fazer') {
    filtered = filtered.filter((p) => todoIds.includes(p.id));
  } else if (filterTab === 'feitas') {
    filtered = filtered.filter((p) => doneIds.includes(p.id));
  }

  const normalizeText = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const trimmedQuery = searchQuery.trim();
  if (trimmedQuery) {
    const q = normalizeText(trimmedQuery);
    filtered = filtered.filter((p) => normalizeText(`${p.title} ${p.subtitle} ${p.focus} ${p.location} ${p.category} ${p.aliases ?? ''}`).includes(q)
    );
  }

  const hasActiveFilters =
    trimmedQuery.length > 0 ||
    filterTab !== 'todas' ||
    selectedCategory !== 'todas' ||
    selectedComplexity !== 'todas' ||
    selectedLocation !== 'todos' ||
    selectedRole !== 'todos' ||
    selectedPosture !== 'todas' ||
    selectedGoal !== 'todos' ||
    selectedIntensity !== 'todas' ||
    selectedFormation !== 'todas' ||
    showSliders;

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilterTab('todas');
    setSelectedCategory('todas');
    setSelectedComplexity('todas');
    setSelectedLocation('todos');
    setSelectedRole('todos');
    setSelectedPosture('todas');
    setSelectedGoal('todos');
    setSelectedIntensity('todas');
    setSelectedFormation('todas');
    setShowSliders(false);
    setIntimidade(5);
    setComplexidade(5);
    setForca(5);
  };

  const visibleCatalog = hideLgbt
    ? positions.filter((p) => p.category !== 'lgbtqia' && p.category !== 'menage' && p.category !== 'swing')
    : positions;

  const navList =
    selectedPosition && filtered.some((p) => p.id === selectedPosition.id)
      ? filtered
      : visibleCatalog;

  const currentIndex = selectedPosition
    ? navList.findIndex((p) => p.id === selectedPosition.id)
    : -1;

  const canNavigate = navList.length > 1 && currentIndex !== -1;

  const handlePrevPosition = () => {
    if (!canNavigate) return;
    setSelectedPosition(navList[(currentIndex - 1 + navList.length) % navList.length]);
  };

  const handleNextPosition = () => {
    if (!canNavigate) return;
    setSelectedPosition(navList[(currentIndex + 1) % navList.length]);
  };

  useEffect(() => {
    if (!selectedPosition || !canNavigate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedPosition(navList[(currentIndex - 1 + navList.length) % navList.length]);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedPosition(navList[(currentIndex + 1) % navList.length]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPosition, canNavigate, currentIndex, navList]);

  const [randomRemaining, setRandomRemaining] = useState<number | null>(null);
  const [randomMsg, setRandomMsg] = useState<string | null>(null);
  const handleRandomPosition = () => {
    if (filtered.length === 0) return;
    // Sem VIP, o sorteio só cai em posição grátis (igual posição do
    // dia) — nada de cair no detalhe bloqueado (N6).
    const accessible = isVip ? filtered : filtered.filter((p) => !p.isVip);
    if (accessible.length === 0) {
      setRandomMsg('Nesse filtro só há posições VIP. Limpe os filtros pra sortear entre as 62 grátis, ou libere o guia completo no VIP.');
      return;
    }
    setRandomMsg(null);
    // sem repetir até esgotar o filtro atual (salvo no aparelho);
    // prefere as que ainda não foram feitas, se houver
    const notDone = accessible.filter((p) => !doneIds.includes(p.id));
    const pool = notDone.length >= 3 ? notDone : accessible;
    const bagKeyPos = `posicoes-${selectedCategory}-${selectedComplexity}-${selectedLocation}-${selectedRole}-${selectedPosture}-${selectedGoal}-${selectedIntensity}-${selectedFormation}-${filterTab}-${hideLgbt ? 'trad' : 'livre'}-${isVip ? 'vip' : 'gratis'}-${trimmedQuery.toLowerCase()}-${showSliders ? `${intimidade}${complexidade}${forca}` : 'livre'}`;
    const id = drawFromBag(bagKeyPos, pool.map((p) => p.id), { avoidId: selectedPosition?.id });
    setRandomRemaining(bagRemaining(bagKeyPos, pool.map((p) => p.id)));
    setSelectedPosition(pool.find((p) => p.id === id) || pool[0]);
  };

  const handlePositionOfToday = () => {
    if (dailyPosition) setSelectedPosition(dailyPosition);
  };

  // Se o Modo Amigos (Leve) estiver ativado, bloqueia/oculta posições íntimas
  if (gameMode === 'amigos') {
    return (
      <div className="space-y-3.5"> <div className="card-pergaminho p-6 border-2 border-[#E9C987]/60 text-center space-y-4"> <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#6D1629] to-[#3A0C18] border border-[#E9C987]/70 flex items-center justify-center shadow-lg"><Heart className="w-7 h-7 text-[#F3D9A0]" /></div> <h2 className="font-cinzel text-lg font-bold text-[#38101C]"> MODO AMIGOS (LEVE) ATIVO
          </h2> <p className="text-xs sm:text-sm text-[#6D3542] font-serif leading-relaxed px-2"> No modo <strong>Amigos (Leve)</strong>, todas as posições íntimas e explícitas ficam protegidas e ocultadas para evitar constrangimentos na roda social.
          </p> <p className="text-xs text-[#6D1629] font-medium"> Para liberar o catálogo completo de posições, alterne o clima da partida para <strong>Esquenta</strong> ou <strong>Kama +18</strong> na aba Roda / Perfis.
          </p> {onGoToSetup && (
            <div className="pt-2"> <button
                onClick={onGoToSetup}
                className="w-full py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] hover:brightness-110 text-white font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2" > ALTERAR MODO DA PARTIDA
              </button> </div> )}
        </div> </div> );
  }

  // Visualização Detalhada da Posição
  if (selectedPosition) {
    const isDone = doneIds.includes(selectedPosition.id);
    const isFav = favoriteIds.includes(selectedPosition.id);
    const isTodo = todoIds.includes(selectedPosition.id);
    const isLocked = selectedPosition.isVip && !isVip;

    return (
      <div className="space-y-3.5"> <div className="flex items-center justify-between gap-2"> <button
            onClick={() => setSelectedPosition(null)}
            className="flex items-center gap-1.5 text-xs text-[#E9C987] hover:text-[#F3D9A0] font-cinzel font-bold transition" > <ArrowLeft className="w-4 h-4" /> VOLTAR AO CATÁLOGO
          </button> {canNavigate && (
            <div className="flex items-center gap-1.5 bg-[#1D050B]/90 border border-[#E9C987]/40 rounded-full px-1.5 py-1"> <button
                type="button" onClick={handlePrevPosition}
                aria-label="Posição anterior" title="Posição anterior" className="w-7 h-7 rounded-full bg-[#2E060D] hover:bg-[#6D1629] text-[#F3D9A0] flex items-center justify-center transition active:scale-90" > <ChevronLeft className="w-4 h-4" /> </button> <span className="text-[11px] font-cinzel font-bold text-[#FDF1EC] px-1 tabular-nums"> {currentIndex + 1} / {navList.length}
              </span> <button
                type="button" onClick={handleNextPosition}
                aria-label="Próxima posição" title="Próxima posição" className="w-7 h-7 rounded-full bg-[#2E060D] hover:bg-[#6D1629] text-[#F3D9A0] flex items-center justify-center transition active:scale-90" > <ChevronRight className="w-4 h-4" /> </button> </div> )}
        </div> {/* Card Principal da Posição */}
        <div className="card-pergaminho p-4 sm:p-5 border-2 border-[#E9C987]/60 space-y-3"> {/* Título e Subtítulo */}
          <div className="text-center border-b border-[#E9C987]/30 pb-3"> <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[#38101C]"> {selectedPosition.title}
            </h2> <p className="text-xs text-[#7A3B47] italic font-serif"> {selectedPosition.subtitle}
            </p> </div> {/* Tags de Classificação */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-sans"> <span className="bg-[#EEDCAE] px-2 py-0.5 rounded text-[#38101C] font-medium"> {selectedPosition.complexity}
            </span> <span className="bg-[#EEDCAE] px-2 py-0.5 rounded text-[#38101C] font-medium"> {selectedPosition.location}
            </span> <span className="bg-[#6D1629] text-white px-2 py-0.5 rounded font-medium"> Intensidade: {selectedPosition.intensity}
            </span> <span className="text-amber-700 flex items-center gap-0.5 font-bold"> ★ {selectedPosition.rating}.0
            </span> </div> {/* Ilustração em Destaque com Navegação Lateral e Swipe */}
          <div
            className="w-full h-72 rounded-xl border border-[#E9C987]/50 overflow-hidden bg-[#2C0812] relative shadow-inner flex items-center justify-center px-11 py-2 select-none" onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || !canNavigate) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (delta > 45) handlePrevPosition();
              else if (delta < -45) handleNextPosition();
            }}
          > {canNavigate && (
              <button
                type="button" onClick={handlePrevPosition}
                aria-label="Posição anterior" title="Posição anterior" className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#1D050B]/85 hover:bg-[#6D1629] border border-[#E9C987]/70 text-[#F3D9A0] flex items-center justify-center shadow-lg backdrop-blur-xs transition active:scale-90" > <ChevronLeft className="w-5 h-5" /> </button> )}
            <img
              src={selectedPosition.illustrationUrl}
              alt={selectedPosition.title}
              className={`w-full h-full object-contain transition ${isLocked ? 'blur-md opacity-40' : ''}`}
              style={selectedPosition.illustrationCrop === 'left-half' ? { transform: 'scale(2.45) translateX(27%)' } : undefined}
            /> {canNavigate && (
              <button
                type="button" onClick={handleNextPosition}
                aria-label="Próxima posição" title="Próxima posição" className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#1D050B]/85 hover:bg-[#6D1629] border border-[#E9C987]/70 text-[#F3D9A0] flex items-center justify-center shadow-lg backdrop-blur-xs transition active:scale-90" > <ChevronRight className="w-5 h-5" /> </button> )}
            {isLocked && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 px-14 py-4 text-center"> <Lock className="w-8 h-8 text-yellow-400 mb-1" /> <span className="font-cinzel font-bold text-xs text-white">POSIÇÃO EXCLUSIVA VIP</span> <button
                  onClick={onOpenVipModal}
                  className="mt-2 px-4 py-1.5 kama-gold-btn font-cinzel font-bold text-xs rounded-full shadow-lg" > Liberar via Mercado Pago (Pix)
                </button> </div> )}
          </div> {isLocked ? (
            <div className="bg-[#EFE2C8] p-4 rounded-xl border border-[#E9C987]/40 text-center space-y-2">
              <Lock className="w-6 h-6 mx-auto text-[#6D1629]" />
              <p className="text-xs text-[#38101C] font-sans leading-relaxed">
                As dicas por papel, o passo a passo e a dica de conforto desta posição fazem parte do VIP Vitalício (R$ 29,90, pagamento único).
              </p>
              <button onClick={onOpenVipModal} className="px-4 py-2 kama-gold-btn font-cinzel font-bold text-xs rounded-full shadow">
                Liberar o guia completo
              </button>
            </div>
          ) : (
            <>
{/* Seletor Dinâmico por Papel (Ativo / Passivo / Versátil) */}
          <div className="bg-[#EFE2C8] p-2.5 rounded-xl border border-[#E9C987]/40 space-y-2"> <span className="text-[10px] font-cinzel font-bold text-[#6D3542] block text-center"> DICAS PERSONALIZADAS POR PAPEL:
            </span> <div className="grid grid-cols-3 gap-1.5 text-xs font-sans"> <button
                onClick={() => setActiveRoleView('ativo')}
                className={`py-1 rounded text-center transition ${
                  activeRoleView === 'ativo' ? 'bg-[#6D1629] text-white font-bold' : 'bg-[#FFFAF0] text-[#38101C]' }`}
              > Ativo(a)
              </button> <button
                onClick={() => setActiveRoleView('passivo')}
                className={`py-1 rounded text-center transition ${
                  activeRoleView === 'passivo' ? 'bg-[#124B28] text-white font-bold' : 'bg-[#FFFAF0] text-[#38101C]' }`}
              > Passivo(a)
              </button> <button
                onClick={() => setActiveRoleView('versatil')}
                className={`py-1 rounded text-center transition ${
                  activeRoleView === 'versatil' ? 'bg-[#6D3542] text-white font-bold' : 'bg-[#FFFAF0] text-[#38101C]' }`}
              > Versátil
              </button> </div> <p className="text-xs text-[#38101C] font-serif leading-relaxed italic bg-[#FAF4E6] p-2 rounded-lg"> {activeRoleView === 'ativo' && (selectedPosition.activeTip || 'Mantenha ritmo e controle de sustentação.')}
              {activeRoleView === 'passivo' && (selectedPosition.passiveTip || 'Apoie o tronco e relaxe a respiração.')}
              {activeRoleView === 'versatil' && (selectedPosition.versatileTip || 'Revezem a condução do movimento para descanso mútuo.')}
            </p> </div> {/* Passo a Passo de Execução */}
          <div className="space-y-1.5 text-xs text-[#38101C] font-sans"> <h3 className="font-cinzel font-bold text-xs text-[#6D1629]"> Como Fazer Passo a Passo:
            </h3> <ol className="list-decimal list-inside space-y-1 pl-1"> {selectedPosition.instructions.map((inst, i) => (
                <li key={i} className="leading-relaxed"> {inst}
                </li> ))}
            </ol> </div> {/* Dica de Conforto */}
          <div className="bg-[#F5EAD0] border-l-2 border-[#6D1629] p-2.5 rounded-r-lg text-xs text-[#38101C] font-sans"> <strong className="text-[#6D1629] block font-cinzel text-[11px] mb-0.5"> Dica de Conforto:
            </strong> {selectedPosition.comfortTip}
            <span className="block mt-1 text-[11px] text-[#6D3542]">
              Adaptem ao corpo de vocês: almofada, apoio e ritmo menor valem sempre. Dor, gravidez ou mobilidade reduzida pedem a variação mais leve — e parar é sempre uma opção, sem punição.
            </span>
          </div>             </>
          )}
{!isLocked && onSaveReview && (
            <div className="bg-[#EFE2C8] p-3 rounded-xl border border-[#E9C987]/40 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-cinzel font-bold text-[#6D3542]">AVALIAÇÃO DO CASAL</span>
                <div className="flex gap-1" role="group" aria-label="Avaliar posição de 1 a 5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-label={`${n} de 5`} aria-pressed={(reviews[selectedPosition.id]?.stars ?? 0) === n}
                      onClick={() => onSaveReview(selectedPosition.id, {
                        stars: (reviews[selectedPosition.id]?.stars ?? 0) === n ? 0 : n,
                        note: reviews[selectedPosition.id]?.note ?? '',
                      })}
                      className="w-9 h-9 rounded-full grid place-items-center text-lg leading-none bg-[#FFFAF0] border border-[#E9C987]/60">
                      <span className={(reviews[selectedPosition.id]?.stars ?? 0) >= n ? 'text-amber-600' : 'text-[#38101C]/30'}>★</span>
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="text-[10px] font-cinzel font-bold text-[#6D3542]">NOTA PRIVADA (SÓ NESTE APARELHO)</span>
                <textarea
                  value={reviews[selectedPosition.id]?.note ?? ''}
                  onChange={(e) => onSaveReview(selectedPosition.id, {
                    stars: reviews[selectedPosition.id]?.stars ?? 0,
                    note: e.target.value.slice(0, 280),
                  })}
                  rows={2} maxLength={280}
                  placeholder="Ex.: com almofada ficou perfeita; repetir no fim de semana"
                  className="mt-1 w-full rounded-lg border border-[#E9C987]/60 bg-[#FFFAF0] px-2.5 py-2 text-xs text-[#38101C] placeholder:text-[#7A3B47]/60 outline-none focus:border-[#6D1629]"
                />
              </label>
            </div>
          )}
          {/* Barra de Ações (Feita, Favorita, Fazer) */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E9C987]/30"> <button
              onClick={() => { if (isLocked) { onOpenVipModal(); return; } onToggleDone(selectedPosition.id); }}
              className={`py-2 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 transition ${
                isDone
                  ? 'bg-emerald-700 text-white shadow-md' : 'bg-[#38101C] text-[#FDF1EC] hover:bg-[#4A1220]' }`}
            > <Check className="w-3.5 h-3.5" /> {isDone ? 'Feita (+40 pts)' : 'Já Fiz'}
            </button> <button
              onClick={() => onToggleFavorite(selectedPosition.id)}
              className={`py-2 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 transition ${
                isFav
                  ? 'bg-amber-600 text-white shadow-md' : 'bg-[#38101C] text-[#FDF1EC] hover:bg-[#4A1220]' }`}
            > <Star className="w-3.5 h-3.5" /> {isFav ? 'Favorita' : 'Favoritar'}
            </button> <button
              onClick={() => onToggleTodo(selectedPosition.id)}
              className={`py-2 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 transition ${
                isTodo
                  ? 'bg-[#6D1629] text-white shadow-md' : 'bg-[#38101C] text-[#FDF1EC] hover:bg-[#4A1220]' }`}
            > <Bookmark className="w-3.5 h-3.5" /> {isTodo ? 'Na Lista' : 'Quero Fazer'}
            </button> </div> </div> </div> );
  }

  // Lista do Catálogo com Filtros
  const doneCount = visibleCatalog.filter((p) => doneIds.includes(p.id)).length;
  const progressPct = visibleCatalog.length > 0 ? Math.round((doneCount / visibleCatalog.length) * 100) : 0;

  return (
    <div className="space-y-3.5">
      <ComoJogarBox
        id="posicoes"
        title="Guia de Posições"
        steps={[
          'Busque pelo nome ou filtre por postura, lugar, formação e desejo — ou toque em Aleatório.',
          'Abra a posição pra ver desenho, passo a passo e dicas de conforto. Cadeado é VIP.',
          'Marque Já Fizemos, Favorita ou Quero Fazer: fica salvo neste aparelho e conta no progresso.',
        ]}
      />
      {/* Barra de Progresso KamaClub (estilo iKamasutra) */}
      <div className="bg-[#1D050B]/95 border border-[#E9C987]/40 rounded-2xl p-3 space-y-2 shadow-lg"> <div className="flex items-center justify-between text-xs"> <span className="font-cinzel font-bold text-[#F3D9A0] tracking-wide"> PROGRESSO NO CATÁLOGO
          </span> <span className="font-sans font-bold text-[#FDF1EC]"> {doneCount} / {visibleCatalog.length} ({progressPct}%)
          </span> </div> <div className="w-full h-2 bg-[#130308] rounded-full overflow-hidden border border-[#E9C987]/25"> <div
            className="h-full bg-gradient-to-r from-[#6D1629] via-[#C81E45] to-[#E9C987] transition-all duration-500 rounded-full" style={{ width: `${progressPct}%` }}
          /> </div> <div className="flex items-center justify-between text-[10px] text-[#E9C987]/80 font-cinzel"> <span>Iniciante</span> <span>Grão-Mestre</span> </div> </div> {dailyPosition && (
        <div className="card-pergaminho p-3 border border-[#E9C987]/60 flex items-center gap-3">
          <img src={dailyPosition.illustrationUrl} alt="" loading="lazy" decoding="async"
            className="w-14 h-14 rounded-xl object-contain bg-[#2C0812] border border-[#E9C987]/40 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-cinzel font-bold tracking-[0.2em] text-[#B98A3E]">POSIÇÃO DO DIA</p>
            <p className="font-serif font-semibold text-[#38101C] leading-snug truncate">{dailyPosition.title}</p>
            <p className="text-[11px] text-[#7A3B47] font-serif truncate">{dailyPosition.subtitle}</p>
          </div>
          <div className="flex flex-col gap-1 shrink-0">
            <button type="button" onClick={handlePositionOfToday}
              className="min-h-[36px] px-3 rounded-full bg-[#6D1629] text-[#F3D9A0] text-[11px] font-cinzel font-bold">Abrir</button>
            <button type="button" onClick={() => onToggleFavorite(dailyPosition.id)} aria-pressed={favoriteIds.includes(dailyPosition.id)}
              className="min-h-[32px] px-3 rounded-full bg-[#EEDCAE] text-[#38101C] text-[11px] font-cinzel font-bold">
              {favoriteIds.includes(dailyPosition.id) ? 'Favorita ♥' : 'Favoritar'}
            </button>
          </div>
        </div>
      )}
      {/* Abas Superiores (Todas, Favoritas, Fazer, Feitas) + De Hoje + Aleatório */}
      <div className="flex items-center justify-between gap-1 bg-[#1D050B] p-1.5 rounded-xl border border-[#E9C987]/30"> <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar"> {(['todas', 'favoritas', 'fazer', 'feitas'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`py-1 px-2 rounded-lg text-[11px] capitalize font-cinzel transition whitespace-nowrap ${
                filterTab === tab
                  ? 'bg-[#6D1629] text-[#F3D9A0] font-bold shadow-sm' : 'text-[#FDF1EC]/70 hover:text-white' }`}
            > {tab}
            </button> ))}
        </div> <div className="flex items-center gap-1 shrink-0"> <button
            onClick={handlePositionOfToday}
            className="py-1 px-2 bg-[#2C0812] hover:bg-[#3A0C18] text-[#F3D9A0] border border-[#E9C987]/50 font-cinzel font-bold text-[10px] rounded-lg transition flex items-center gap-1 whitespace-nowrap" title="Ver a Posição de Hoje" > <Calendar className="w-3 h-3" /> Hoje
          </button> <button
            onClick={handleRandomPosition}
            className="py-1 px-2 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-[10px] rounded-lg shadow hover:brightness-110 active:scale-95 transition flex items-center gap-1 whitespace-nowrap" title="Abrir uma posição aleatória do catálogo" > <Dices className="w-3 h-3" /> Aleatório
          </button> </div> </div> {/* Busca Rápida por Nome, Foco ou Local */}
      <div className="relative"> <Search className="w-4 h-4 text-[#E9C987]/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" /> <input
          type="text" value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar posição (ex: vaqueira, 69, chuveiro, ménage)..." aria-label="Buscar posição por nome, foco ou local" className="w-full bg-[#1D050B]/95 border border-[#E9C987]/40 focus:border-[#F3D9A0] rounded-xl pl-10 pr-9 py-2.5 text-xs text-[#FDF1EC] placeholder:text-[#FDF1EC]/45 outline-none transition shadow-inner" /> {searchQuery && (
          <button
            type="button" onClick={() => setSearchQuery('')}
            aria-label="Limpar busca" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#2E060D] hover:bg-[#6D1629] text-[#F3D9A0] flex items-center justify-center transition" > <X className="w-3.5 h-3.5" /> </button> )}
      </div> {/* Formação: filtra sem esconder o catálogo (Todas sempre visível) */}
      <div>
        <p className="text-[10px] font-cinzel font-bold tracking-[0.18em] text-[#E9C987]/80 mb-1">FORMAÇÃO</p>
        <div className="kama-chips flex gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11px] font-sans">
          <button type="button" onClick={() => setSelectedFormation('todas')} aria-pressed={selectedFormation === 'todas'}
            className={`px-2.5 py-1.5 rounded-full whitespace-nowrap border transition ${selectedFormation === 'todas' ? 'bg-[#E9C987] text-[#1D050B] border-[#F3D9A0] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/75 border-[#E9C987]/30'}`}>
            Todas
          </button>
          {(Object.keys(FORMATION_LABELS) as Formation[]).filter((f) => f !== 'distancia').map((f) => {
            const count = visibleCatalog.filter((x) => positionFormations(x).includes(f)).length;
            if (count === 0) return null;
            return (
              <button key={f} type="button" onClick={() => chooseFormation(f)} aria-pressed={selectedFormation === f}
                className={`px-2.5 py-1.5 rounded-full whitespace-nowrap border transition ${selectedFormation === f ? 'bg-[#E9C987] text-[#1D050B] border-[#F3D9A0] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/75 border-[#E9C987]/30'}`}>
                {FORMATION_LABELS[f]} ({count})
              </button>
            );
          })}
        </div>
        {pendingFormation && (
          <div className="mt-2"><AgreementsDialog formation={pendingFormation} onCancel={() => setPendingFormation(null)}
            onConfirm={() => { setSelectedFormation(pendingFormation); setPendingFormation(null); }} /></div>
        )}
        {selectedFormation !== 'todas' && selectedFormation !== 'menage' && selectedFormation !== 'troca' && selectedFormation !== 'grupo' && (
          <p className="text-[11px] text-[#E6C2B8]/80 font-serif mt-0.5">
            Postura de casal vale pra qualquer casal: a condução é por papel (quem faz / quem recebe), adaptem aos corpos de vocês.
          </p>
        )}
      </div>
      {/* Famílias de postura com % feito pelo casal */}
      <div>
        <p className="text-[10px] font-cinzel font-bold tracking-[0.18em] text-[#E9C987]/80 mb-1">POSTURA</p>
        <div className="kama-chips flex gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11px] font-sans">
          <button type="button" onClick={() => setSelectedPosture('todas')} aria-pressed={selectedPosture === 'todas'}
            className={`px-2.5 py-1.5 rounded-full whitespace-nowrap border transition ${selectedPosture === 'todas' ? 'bg-[#E9C987] text-[#1D050B] border-[#F3D9A0] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/75 border-[#E9C987]/30'}`}>
            Todas · {progressPct}% feito
          </button>
          {(Object.keys(POSTURE_LABELS) as PostureFamily[]).map((fam) => {
            const inFam = visibleCatalog.filter((x) => postureFamily(x) === fam);
            if (inFam.length === 0) return null;
            const doneFam = inFam.filter((x) => doneIds.includes(x.id)).length;
            const pct = Math.round((doneFam / inFam.length) * 100);
            return (
              <button key={fam} type="button" onClick={() => setSelectedPosture(fam)} aria-pressed={selectedPosture === fam}
                className={`px-2.5 py-1.5 rounded-full whitespace-nowrap border transition ${selectedPosture === fam ? 'bg-[#E9C987] text-[#1D050B] border-[#F3D9A0] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/75 border-[#E9C987]/30'}`}>
                {POSTURE_LABELS[fam]} ({inFam.length}) · {pct}%
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-[#FDF1EC]/80 font-sans">
        <span>Exibindo <strong className="text-[#F3D9A0]">{filtered.length}</strong> de {visibleCatalog.length}{!isVip ? ` · ${filtered.filter((p) => !p.isVip).length} grátis no filtro` : ''}{randomRemaining !== null ? ` · sorteio: ${randomRemaining} restantes no baralho` : ''}</span>
        {hasActiveFilters && (
          <button type="button" onClick={handleClearFilters}
            className="text-[11px] text-[#F3D9A0] underline underline-offset-2 hover:text-white transition">Limpar filtros</button>
        )}
      </div>
      {randomMsg && (
        <p className="text-[12px] text-[#F3D9A0] bg-[#1D050B] border border-[#E9C987]/40 rounded-xl px-3 py-2.5" role="status">{randomMsg}</p>
      )}
      <button type="button" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}
        className="w-full min-h-[44px] rounded-xl border border-[#E9C987]/40 bg-[#1D050B] text-[#F3D9A0] font-cinzel font-bold text-xs flex items-center justify-center gap-2">
        <Filter className="w-4 h-4" /> {showFilters ? 'Ocultar filtros' : 'Filtros: lugar, dificuldade, intensidade, objetivo e desejo'}
      </button>
      {showFilters && (<>
      {/* Filtros Rápidos de Categoria */}
      <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar pb-1 text-[10px] font-sans"> {[
          { id: 'todas', label: 'Todas' },
          { id: 'classicas', label: 'Clássicas' },
          { id: 'controle', label: 'Controle' },
          { id: 'profundidade', label: 'Profundidade' },
          { id: 'acrobaticas', label: 'Acrobáticas' },
          { id: 'oral', label: 'Oral' },
          ...(!hideLgbt ? [{ id: 'menage', label: 'Ménage' }, { id: 'swing', label: 'Swing' }, { id: 'lgbtqia', label: 'LGBTQIA+' }] : [])
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-2 py-1 rounded-full whitespace-nowrap border transition ${
              selectedCategory === cat.id
                ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold shadow-xs' : 'bg-[#1D050B] text-[#FDF1EC]/70 border-[#E9C987]/30 hover:text-white' }`}
          > {cat.label}
          </button> ))}
      </div> {/* Filtro por Papel: Ativo / Passivo / Versátil */}
      <div className="grid grid-cols-4 gap-1 bg-[#1D050B] p-1 rounded-xl border border-[#E9C987]/30 text-[10px] font-cinzel"> {(
          [
            { id: 'todos', label: 'Todos Papéis' },
            { id: 'ativo', label: ' Ativo' },
            { id: 'passivo', label: ' Passivo' },
            { id: 'versatil', label: ' Versátil' }
          ] as const
        ).map((roleItem) => (
          <button
            key={roleItem.id}
            onClick={() => {
              setSelectedRole(roleItem.id);
              if (roleItem.id !== 'todos') {
                setActiveRoleView(roleItem.id);
              }
            }}
            className={`py-1.5 px-1 rounded-lg transition text-center ${
              selectedRole === roleItem.id
                ? 'bg-[#6D1629] text-[#F3D9A0] font-bold shadow-sm' : 'text-[#FDF1EC]/75 hover:text-white' }`}
          > {roleItem.label}
          </button> ))}
      </div> {/* Filtro por Local */}
      <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar pb-1 text-[10px] font-sans"> {[
          { id: 'todos', label: ' Todos Locais' },
          { id: 'Cama', label: ' Cama' },
          { id: 'Sofá', label: ' Sofá' },
          { id: 'Chuveiro', label: ' Chuveiro' },
          { id: 'Em Pé', label: ' Em Pé' },
          { id: 'Chão / Tapete', label: ' Chão / Tapete' },
          { id: 'Quarto', label: ' Quarto' }
        ].map((loc) => (
          <button
            key={loc.id}
            onClick={() => setSelectedLocation(loc.id)}
            className={`px-2 py-1 rounded-full whitespace-nowrap border transition ${
              selectedLocation === loc.id
                ? 'bg-[#E9C987] text-[#1D050B] border-[#F3D9A0] font-bold shadow-xs' : 'bg-[#1D050B] text-[#FDF1EC]/70 border-[#E9C987]/30 hover:text-white' }`}
          > {loc.label}
          </button> ))}
      </div> {/* Contagem de Resultados + Botão de Sliders de Desejo */}
      <div className="flex items-center justify-end gap-2"> <button
          onClick={() => setShowSliders(!showSliders)}
          className="flex items-center gap-1 text-xs text-[#F3D9A0] font-cinzel" > <SlidersHorizontal className="w-3.5 h-3.5" /> {showSliders ? 'Ocultar Por Desejo' : 'Por Desejo'}
        </button> </div> {/* Painel de Sliders */}
      {showSliders && (
        <div className="card-pergaminho p-3 border border-[#E9C987]/50 space-y-3"> <div> <div className="flex justify-between text-xs text-[#38101C] font-bold"> <span>Intimidade (até):</span> <span>{intimidade} / 5</span> </div> <input
              type="range" min="1" max="5" value={intimidade}
              onChange={(e) => setIntimidade(Number(e.target.value))}
              className="w-full accent-[#6D1629] cursor-pointer" /> </div> <div> <div className="flex justify-between text-xs text-[#38101C] font-bold"> <span>Complexidade (até):</span> <span>{complexidade} / 5</span> </div> <input
              type="range" min="1" max="5" value={complexidade}
              onChange={(e) => setComplexidade(Number(e.target.value))}
              className="w-full accent-[#6D1629] cursor-pointer" /> </div> <div> <div className="flex justify-between text-xs text-[#38101C] font-bold"> <span>Força física (até):</span> <span>{forca} / 5</span> </div> <input
              type="range" min="1" max="5" value={forca}
              onChange={(e) => setForca(Number(e.target.value))}
              className="w-full accent-[#6D1629] cursor-pointer" /> </div> </div> )}

      {/* Dificuldade, intensidade e objetivo */}
      <div>
        <p className="text-[10px] font-cinzel font-bold tracking-[0.18em] text-[#E9C987]/80 mb-1">DIFICULDADE</p>
        <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar pb-1 text-[10px] font-sans">
          {['todas', 'Iniciante', 'Intermediário', 'Avançado', 'Acrobático'].map((c) => (
            <button key={c} type="button" onClick={() => setSelectedComplexity(c)} aria-pressed={selectedComplexity === c}
              className={`px-2 py-1 rounded-full whitespace-nowrap border transition capitalize ${selectedComplexity === c ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/70 border-[#E9C987]/30'}`}>
              {c === 'todas' ? 'Todas' : c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-cinzel font-bold tracking-[0.18em] text-[#E9C987]/80 mb-1">INTENSIDADE</p>
        <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar pb-1 text-[10px] font-sans">
          {['todas', 'Leve', 'Média', 'Alta', 'Intensa'].map((c) => (
            <button key={c} type="button" onClick={() => setSelectedIntensity(c)} aria-pressed={selectedIntensity === c}
              className={`px-2 py-1 rounded-full whitespace-nowrap border transition capitalize ${selectedIntensity === c ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/70 border-[#E9C987]/30'}`}>
              {c === 'todas' ? 'Todas' : c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-cinzel font-bold tracking-[0.18em] text-[#E9C987]/80 mb-1">OBJETIVO</p>
        <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar pb-1 text-[10px] font-sans">
          <button type="button" onClick={() => setSelectedGoal('todos')} aria-pressed={selectedGoal === 'todos'}
            className={`px-2 py-1 rounded-full whitespace-nowrap border transition ${selectedGoal === 'todos' ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/70 border-[#E9C987]/30'}`}>
            Todos
          </button>
          {(Object.keys(GOAL_LABELS) as PositionGoal[]).map((g) => (
            <button key={g} type="button" onClick={() => setSelectedGoal(g)} aria-pressed={selectedGoal === g}
              className={`px-2 py-1 rounded-full whitespace-nowrap border transition ${selectedGoal === g ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold' : 'bg-[#1D050B] text-[#FDF1EC]/70 border-[#E9C987]/30'}`}>
              {GOAL_LABELS[g]}
            </button>
          ))}
        </div>
      </div>
      </>)}
      {/* Lista das Posições em Formato Pergaminho */}
      <div className="space-y-2.5"> {filtered.length === 0 ? (
          <div className="card-pergaminho p-6 border border-[#E9C987]/50 text-center space-y-3"> <p className="font-cinzel font-bold text-sm text-[#38101C]"> Nenhuma posição encontrada
            </p> <p className="text-xs text-[#7A3B47] font-serif"> {showSliders
                ? 'Os sliders de desejo (Intimidade/Complexidade/Força) zeraram o catálogo nesse limite. Suba os sliders ou relaxe pra 5/5/5.'
                : `Tente outro termo de busca ou limpe os filtros ativos para explorar todas as ${visibleCatalog.length} posições.`}
            </p> {showSliders && (
              <button type="button" onClick={() => { setIntimidade(5); setComplexidade(5); setForca(5); }}
                className="px-4 py-2 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-xs font-cinzel font-bold transition">
                Relaxar sliders (5/5/5)
              </button>
            )} <button
              type="button" onClick={handleClearFilters}
              className="px-4 py-2 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 transition" > Limpar filtros e ver todas
            </button> </div> ) : (
          filtered.map((pos) => {
            const isDone = doneIds.includes(pos.id);
            const isFav = favoriteIds.includes(pos.id);

            return (
              <div
                key={pos.id}
                onClick={() => setSelectedPosition(pos)}
                className="kama-pos-card card-pergaminho p-3 border border-[#E9C987]/50 flex items-center justify-between cursor-pointer hover:brightness-105 transition active:scale-[0.99]" > <div className="flex items-center gap-3"> <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E9C987]/40 bg-[#2C0812] flex-shrink-0"> <img
                      src={pos.illustrationUrl}
                      alt={pos.title}
                      loading="lazy" decoding="async" className="w-full h-full object-contain" style={pos.illustrationCrop === 'left-half' ? { transform: 'scale(2.45) translateX(27%)' } : undefined} /> </div> <div> <h3 className="font-cinzel font-bold text-sm text-[#38101C] flex items-center gap-1.5"> {pos.title}
                      {pos.isVip && !isVip && <Lock className="w-3 h-3 text-amber-700" />}
                    </h3> <p className="text-[11px] text-[#7A3B47] line-clamp-1 font-serif"> {pos.subtitle}
                    </p> <span className="text-[10px] text-[#6D1629] font-semibold mt-0.5 block"> {pos.complexity} • {pos.location}
                    </span> </div> </div> {/* Status à Direita */}
                <div className="flex items-center gap-1 shrink-0"> {(reviews[pos.id]?.stars ?? 0) > 0 && (
                    <span className="text-[11px] font-bold text-amber-700 whitespace-nowrap">★ {reviews[pos.id].stars}</span>
                  )} {isFav && <Star className="w-4 h-4 text-amber-600 fill-amber-600" />}
                  {isDone && <Check className="w-4 h-4 text-emerald-700 stroke-[3]" />}
                </div> </div> );
          })
        )}
      </div> </div> );
};
