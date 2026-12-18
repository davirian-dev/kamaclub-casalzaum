import React, { useState, useEffect, useRef } from 'react';
import { Position } from '../types';
import { Star, Check, Bookmark, ArrowLeft, Heart, Sparkles, SlidersHorizontal, Lock, Dices, Filter, Calendar, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { drawFromBag } from '../utils/deck';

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
  onGoToSetup
}) => {
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [filterTab, setFilterTab] = useState<'todas' | 'favoritas' | 'fazer' | 'feitas'>('todas');
  const [activeRoleView, setActiveRoleView] = useState<'ativo' | 'passivo' | 'versatil'>('ativo');
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [selectedComplexity, setSelectedComplexity] = useState<string>('todas');
  const [selectedLocation, setSelectedLocation] = useState<string>('todos');
  const [selectedRole, setSelectedRole] = useState<'todos' | 'ativo' | 'passivo' | 'versatil'>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Sliders de preferência (Intimidade, Complexidade, Força)
  const [intimidade, setIntimidade] = useState(5);
  const [complexidade, setComplexidade] = useState(5);
  const [forca, setForca] = useState(5);
  const [showSliders, setShowSliders] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const intensityRank: Record<Position['intensity'], number> = {
    Leve: 1,
    Média: 3,
    Alta: 4,
    Intensa: 5
  };

  const complexityRank: Record<Position['complexity'], number> = {
    Iniciante: 1,
    Intermediário: 3,
    Avançado: 4,
    Acrobático: 5
  };

  const strengthRank = (p: Position): number => {
    if (p.complexity === 'Acrobático' || p.location === 'Em Pé') return 5;
    if (p.complexity === 'Avançado') return 4;
    if (p.complexity === 'Intermediário') return 3;
    return 1;
  };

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

  if (showSliders) {
    filtered = filtered.filter(
      (p) =>
        (intensityRank[p.intensity] ?? 3) <= intimidade &&
        (complexityRank[p.complexity] ?? 3) <= complexidade &&
        strengthRank(p) <= forca
    );
  }

  if (filterTab === 'favoritas') {
    filtered = filtered.filter((p) => favoriteIds.includes(p.id));
  } else if (filterTab === 'fazer') {
    filtered = filtered.filter((p) => todoIds.includes(p.id));
  } else if (filterTab === 'feitas') {
    filtered = filtered.filter((p) => doneIds.includes(p.id));
  }

  const normalizeText = (value: string) =>
    value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const trimmedQuery = searchQuery.trim();
  if (trimmedQuery) {
    const q = normalizeText(trimmedQuery);
    filtered = filtered.filter((p) =>
      normalizeText(`${p.title} ${p.subtitle} ${p.focus} ${p.location} ${p.category}`).includes(q)
    );
  }

  const hasActiveFilters =
    trimmedQuery.length > 0 ||
    filterTab !== 'todas' ||
    selectedCategory !== 'todas' ||
    selectedComplexity !== 'todas' ||
    selectedLocation !== 'todos' ||
    selectedRole !== 'todos' ||
    showSliders;

  const handleClearFilters = () => {
    setSearchQuery('');
    setFilterTab('todas');
    setSelectedCategory('todas');
    setSelectedComplexity('todas');
    setSelectedLocation('todos');
    setSelectedRole('todos');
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

  const handleRandomPosition = () => {
    if (filtered.length === 0) return;
    // sem repetir até esgotar o filtro atual (salvo no aparelho);
    // prefere as que ainda não foram feitas, se houver
    const notDone = filtered.filter((p) => !doneIds.includes(p.id));
    const pool = notDone.length >= 3 ? notDone : filtered;
    const id = drawFromBag(
      `posicoes-${selectedCategory}-${selectedComplexity}-${selectedLocation}-${selectedRole}-${filterTab}`,
      pool.map((p) => p.id),
      { avoidId: selectedPosition?.id }
    );
    setSelectedPosition(pool.find((p) => p.id === id) || pool[0]);
  };

  const handlePositionOfToday = () => {
    if (visibleCatalog.length === 0) return;
    const now = new Date();
    const daySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    setSelectedPosition(visibleCatalog[daySeed % visibleCatalog.length]);
  };

  // Se o Modo Amigos (Leve) estiver ativado, bloqueia/oculta posições íntimas
  if (gameMode === 'amigos') {
    return (
      <div className="space-y-4 pb-20">
        <div className="card-pergaminho p-6 border-2 border-[#D4AF37]/60 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#8A0E26]/20 border border-[#D4AF37] flex items-center justify-center text-3xl">
            🥂
          </div>
          <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
            MODO AMIGOS (LEVE) ATIVO
          </h2>
          <p className="text-xs sm:text-sm text-[#5C2B1D] font-serif leading-relaxed px-2">
            No modo <strong>Amigos (Leve)</strong>, todas as posições íntimas e explícitas ficam protegidas e ocultadas para evitar constrangimentos na roda social.
          </p>
          <p className="text-xs text-[#8A0E26] font-medium">
            Para liberar o catálogo completo de posições, alterne o clima da partida para <strong>Esquenta</strong> ou <strong>Kama +18</strong> na aba Roda / Perfis.
          </p>

          {onGoToSetup && (
            <div className="pt-2">
              <button
                onClick={onGoToSetup}
                className="w-full py-3 bg-gradient-to-r from-[#8A0E26] to-[#B5173B] hover:brightness-110 text-white font-cinzel font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
              >
                ALTERAR MODO DA PARTIDA
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Visualização Detalhada da Posição
  if (selectedPosition) {
    const isDone = doneIds.includes(selectedPosition.id);
    const isFav = favoriteIds.includes(selectedPosition.id);
    const isTodo = todoIds.includes(selectedPosition.id);
    const isLocked = selectedPosition.isVip && !isVip;

    return (
      <div className="space-y-4 pb-20">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => setSelectedPosition(null)}
            className="flex items-center gap-1.5 text-xs text-[#D4AF37] hover:text-[#FFDF78] font-cinzel font-bold transition"
          >
            <ArrowLeft className="w-4 h-4" /> VOLTAR AO CATÁLOGO
          </button>

          {canNavigate && (
            <div className="flex items-center gap-1.5 bg-[#1A0206]/90 border border-[#D4AF37]/40 rounded-full px-1.5 py-1">
              <button
                type="button"
                onClick={handlePrevPosition}
                aria-label="Posição anterior"
                title="Posição anterior"
                className="w-7 h-7 rounded-full bg-[#2E060D] hover:bg-[#8A0E26] text-[#FFDF78] flex items-center justify-center transition active:scale-90"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-cinzel font-bold text-[#F6EAD2] px-1 tabular-nums">
                {currentIndex + 1} / {navList.length}
              </span>
              <button
                type="button"
                onClick={handleNextPosition}
                aria-label="Próxima posição"
                title="Próxima posição"
                className="w-7 h-7 rounded-full bg-[#2E060D] hover:bg-[#8A0E26] text-[#FFDF78] flex items-center justify-center transition active:scale-90"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Card Principal da Posição */}
        <div className="card-pergaminho p-4 sm:p-5 border-2 border-[#D4AF37]/60 space-y-3">
          {/* Título e Subtítulo */}
          <div className="text-center border-b border-[#D4AF37]/30 pb-3">
            <h2 className="font-cinzel text-lg sm:text-xl font-bold text-[#2E0B12]">
              {selectedPosition.title}
            </h2>
            <p className="text-xs text-[#6E3C2B] italic font-serif">
              {selectedPosition.subtitle}
            </p>
          </div>

          {/* Tags de Classificação */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-sans">
            <span className="bg-[#EEDBB7] px-2 py-0.5 rounded text-[#421913] font-medium">
              {selectedPosition.complexity}
            </span>
            <span className="bg-[#EEDBB7] px-2 py-0.5 rounded text-[#421913] font-medium">
              {selectedPosition.location}
            </span>
            <span className="bg-[#8A0E26] text-white px-2 py-0.5 rounded font-medium">
              Intensidade: {selectedPosition.intensity}
            </span>
            <span className="text-amber-700 flex items-center gap-0.5 font-bold">
              ★ {selectedPosition.rating}.0
            </span>
          </div>

          {/* Ilustração em Destaque com Navegação Lateral e Swipe */}
          <div
            className="w-full h-64 rounded-xl border border-[#D4AF37]/50 overflow-hidden bg-[#150104] relative shadow-inner flex items-center justify-center px-12 py-2 select-none"
            onTouchStart={(e) => {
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
          >
            {canNavigate && (
              <button
                type="button"
                onClick={handlePrevPosition}
                aria-label="Posição anterior"
                title="Posição anterior"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#1F0307]/85 hover:bg-[#8A0E26] border border-[#D4AF37]/70 text-[#FFDF78] flex items-center justify-center shadow-lg backdrop-blur-xs transition active:scale-90"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <img
              src={selectedPosition.illustrationUrl}
              alt={selectedPosition.title}
              className={`w-full h-full object-contain transition ${isLocked ? 'blur-md opacity-40' : ''}`}
            />
            {canNavigate && (
              <button
                type="button"
                onClick={handleNextPosition}
                aria-label="Próxima posição"
                title="Próxima posição"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#1F0307]/85 hover:bg-[#8A0E26] border border-[#D4AF37]/70 text-[#FFDF78] flex items-center justify-center shadow-lg backdrop-blur-xs transition active:scale-90"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            {isLocked && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/60 px-14 py-4 text-center">
                <Lock className="w-8 h-8 text-yellow-400 mb-1" />
                <span className="font-cinzel font-bold text-xs text-white">POSIÇÃO EXCLUSIVA VIP</span>
                <button
                  onClick={onOpenVipModal}
                  className="mt-2 px-4 py-1.5 bg-gradient-to-r from-amber-600 to-yellow-500 text-black font-cinzel font-bold text-xs rounded-full shadow-lg"
                >
                  Liberar via Mercado Pago (Pix)
                </button>
              </div>
            )}
          </div>

          {/* Seletor Dinâmico por Papel (Ativo / Passivo / Versátil) */}
          <div className="bg-[#EFE2C8] p-2.5 rounded-xl border border-[#D4AF37]/40 space-y-2">
            <span className="text-[10px] font-cinzel font-bold text-[#5C2B1D] block text-center">
              DICAS PERSONALIZADAS POR PAPEL:
            </span>
            <div className="grid grid-cols-3 gap-1.5 text-xs font-sans">
              <button
                onClick={() => setActiveRoleView('ativo')}
                className={`py-1 rounded text-center transition ${
                  activeRoleView === 'ativo'
                    ? 'bg-[#8A0E26] text-white font-bold'
                    : 'bg-[#FCF8EE] text-[#421913]'
                }`}
              >
                🔵 Ativo(a)
              </button>
              <button
                onClick={() => setActiveRoleView('passivo')}
                className={`py-1 rounded text-center transition ${
                  activeRoleView === 'passivo'
                    ? 'bg-[#124B28] text-white font-bold'
                    : 'bg-[#FCF8EE] text-[#421913]'
                }`}
              >
                🟢 Passivo(a)
              </button>
              <button
                onClick={() => setActiveRoleView('versatil')}
                className={`py-1 rounded text-center transition ${
                  activeRoleView === 'versatil'
                    ? 'bg-[#5C2B1D] text-white font-bold'
                    : 'bg-[#FCF8EE] text-[#421913]'
                }`}
              >
                🔄 Versátil
              </button>
            </div>

            <p className="text-xs text-[#381A12] font-serif leading-relaxed italic bg-[#FAF4E6] p-2 rounded-lg">
              {activeRoleView === 'ativo' && (selectedPosition.activeTip || 'Mantenha ritmo e controle de sustentação.')}
              {activeRoleView === 'passivo' && (selectedPosition.passiveTip || 'Apoie o tronco e relaxe a respiração.')}
              {activeRoleView === 'versatil' && (selectedPosition.versatileTip || 'Revezem a condução do movimento para descanso mútuo.')}
            </p>
          </div>

          {/* Passo a Passo de Execução */}
          <div className="space-y-1.5 text-xs text-[#2E0B12] font-sans">
            <h3 className="font-cinzel font-bold text-xs text-[#8A0E26]">
              Como Fazer Passo a Passo:
            </h3>
            <ol className="list-decimal list-inside space-y-1 pl-1">
              {selectedPosition.instructions.map((inst, i) => (
                <li key={i} className="leading-relaxed">
                  {inst}
                </li>
              ))}
            </ol>
          </div>

          {/* Dica de Conforto */}
          <div className="bg-[#F3E5CA] border-l-2 border-[#8A0E26] p-2.5 rounded-r-lg text-xs text-[#421913] font-sans">
            <strong className="text-[#8A0E26] block font-cinzel text-[11px] mb-0.5">
              Dica de Conforto:
            </strong>
            {selectedPosition.comfortTip}
          </div>

          {/* Barra de Ações (Feita, Favorita, Fazer) */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#D4AF37]/30">
            <button
              onClick={() => onToggleDone(selectedPosition.id)}
              className={`py-2 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 transition ${
                isDone
                  ? 'bg-emerald-700 text-white shadow-md'
                  : 'bg-[#3D120B] text-[#F6EAD2] hover:bg-[#52190F]'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isDone ? 'Feita (+40 pts)' : 'Já Fiz'}
            </button>

            <button
              onClick={() => onToggleFavorite(selectedPosition.id)}
              className={`py-2 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 transition ${
                isFav
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'bg-[#3D120B] text-[#F6EAD2] hover:bg-[#52190F]'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              {isFav ? 'Favorita' : 'Favoritar'}
            </button>

            <button
              onClick={() => onToggleTodo(selectedPosition.id)}
              className={`py-2 rounded-xl text-xs font-bold font-sans flex items-center justify-center gap-1 transition ${
                isTodo
                  ? 'bg-[#8A0E26] text-white shadow-md'
                  : 'bg-[#3D120B] text-[#F6EAD2] hover:bg-[#52190F]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {isTodo ? 'Na Lista' : 'Quero Fazer'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Lista do Catálogo com Filtros
  const doneCount = visibleCatalog.filter((p) => doneIds.includes(p.id)).length;
  const progressPct = visibleCatalog.length > 0 ? Math.round((doneCount / visibleCatalog.length) * 100) : 0;

  return (
    <div className="space-y-4 pb-20">
      {/* Barra de Progresso KamaClub (estilo iKamasutra) */}
      <div className="bg-[#1C0307]/95 border border-[#D4AF37]/40 rounded-2xl p-3 space-y-2 shadow-lg">
        <div className="flex items-center justify-between text-xs">
          <span className="font-cinzel font-bold text-[#FFDF78] tracking-wide">
            PROGRESSO NO CATÁLOGO
          </span>
          <span className="font-sans font-bold text-[#F6EAD2]">
            {doneCount} / {visibleCatalog.length} ({progressPct}%)
          </span>
        </div>
        <div className="w-full h-2 bg-[#120104] rounded-full overflow-hidden border border-[#D4AF37]/25">
          <div
            className="h-full bg-gradient-to-r from-[#8A0E26] via-[#C81E45] to-[#D4AF37] transition-all duration-500 rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[10px] text-[#D4AF37]/80 font-cinzel">
          <span>Iniciante</span>
          <span>Grão-Mestre</span>
        </div>
      </div>

      {/* Abas Superiores (Todas, Favoritas, Fazer, Feitas) + De Hoje + Aleatório */}
      <div className="flex items-center justify-between gap-1 bg-[#1A0206] p-1.5 rounded-xl border border-[#D4AF37]/30">
        <div className="flex gap-1 overflow-x-auto">
          {(['todas', 'favoritas', 'fazer', 'feitas'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterTab(tab)}
              className={`py-1 px-2 rounded-lg text-[11px] capitalize font-cinzel transition whitespace-nowrap ${
                filterTab === tab
                  ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-sm'
                  : 'text-[#F6EAD2]/70 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handlePositionOfToday}
            className="py-1 px-2 bg-[#2A050B] hover:bg-[#3D0811] text-[#FFDF78] border border-[#D4AF37]/50 font-cinzel font-bold text-[10px] rounded-lg transition flex items-center gap-1 whitespace-nowrap"
            title="Ver a Posição de Hoje"
          >
            <Calendar className="w-3 h-3" /> Hoje
          </button>
          <button
            onClick={handleRandomPosition}
            className="py-1 px-2 bg-gradient-to-r from-[#D4AF37] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-[10px] rounded-lg shadow hover:brightness-110 active:scale-95 transition flex items-center gap-1 whitespace-nowrap"
            title="Abrir uma posição aleatória do catálogo"
          >
            <Dices className="w-3 h-3" /> Aleatório
          </button>
        </div>
      </div>

      {/* Busca Rápida por Nome, Foco ou Local */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#D4AF37]/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Buscar posição (ex: vaqueira, 69, chuveiro, ménage)..."
          aria-label="Buscar posição por nome, foco ou local"
          className="w-full bg-[#1A0206]/95 border border-[#D4AF37]/40 focus:border-[#FFDF78] rounded-xl pl-10 pr-9 py-2.5 text-xs text-[#F6EAD2] placeholder:text-[#F6EAD2]/45 outline-none transition shadow-inner"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Limpar busca"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#2E060D] hover:bg-[#8A0E26] text-[#FFDF78] flex items-center justify-center transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filtros Rápidos de Categoria */}
      <div className="flex gap-1 overflow-x-auto pb-1 text-[10px] font-sans">
        {[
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
                ? 'bg-[#8A0E26] text-white border-[#D4AF37] font-bold shadow-xs'
                : 'bg-[#1F0307] text-[#F6EAD2]/70 border-[#D4AF37]/30 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Filtro por Papel: Ativo / Passivo / Versátil */}
      <div className="grid grid-cols-4 gap-1 bg-[#1A0206] p-1 rounded-xl border border-[#D4AF37]/30 text-[10px] font-cinzel">
        {(
          [
            { id: 'todos', label: 'Todos Papéis' },
            { id: 'ativo', label: '🔵 Ativo' },
            { id: 'passivo', label: '🟢 Passivo' },
            { id: 'versatil', label: '🔄 Versátil' }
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
                ? 'bg-[#8A0E26] text-[#FFDF78] font-bold shadow-sm'
                : 'text-[#F6EAD2]/75 hover:text-white'
            }`}
          >
            {roleItem.label}
          </button>
        ))}
      </div>

      {/* Filtro por Local */}
      <div className="flex gap-1 overflow-x-auto pb-1 text-[10px] font-sans">
        {[
          { id: 'todos', label: '📍 Todos Locais' },
          { id: 'Cama', label: '🛏️ Cama' },
          { id: 'Sofá', label: '🛋️ Sofá' },
          { id: 'Chuveiro', label: '🚿 Chuveiro' },
          { id: 'Em Pé', label: '🧍 Em Pé' },
          { id: 'Chão / Tapete', label: '🧘 Chão / Tapete' }
        ].map((loc) => (
          <button
            key={loc.id}
            onClick={() => setSelectedLocation(loc.id)}
            className={`px-2 py-1 rounded-full whitespace-nowrap border transition ${
              selectedLocation === loc.id
                ? 'bg-[#D4AF37] text-[#1F0307] border-[#FFDF78] font-bold shadow-xs'
                : 'bg-[#1F0307] text-[#F6EAD2]/70 border-[#D4AF37]/30 hover:text-white'
            }`}
          >
            {loc.label}
          </button>
        ))}
      </div>

      {/* Contagem de Resultados + Botão de Sliders de Desejo */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] text-[#F6EAD2]/80 font-sans">
          <span>
            Exibindo <strong className="text-[#FFDF78]">{filtered.length}</strong> de {visibleCatalog.length}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-[10px] text-[#FFDF78] underline underline-offset-2 hover:text-white transition"
            >
              Limpar filtros
            </button>
          )}
        </div>
        <button
          onClick={() => setShowSliders(!showSliders)}
          className="flex items-center gap-1 text-xs text-[#FFDF78] font-cinzel"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {showSliders ? 'Ocultar Sliders' : 'Sliders de Desejo'}
        </button>
      </div>

      {/* Painel de Sliders */}
      {showSliders && (
        <div className="card-pergaminho p-3 border border-[#D4AF37]/50 space-y-3">
          <div>
            <div className="flex justify-between text-xs text-[#421913] font-bold">
              <span>Intimidade:</span>
              <span>{intimidade} / 5</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={intimidade}
              onChange={(e) => setIntimidade(Number(e.target.value))}
              className="w-full accent-[#8A0E26] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-[#421913] font-bold">
              <span>Complexidade:</span>
              <span>{complexidade} / 5</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={complexidade}
              onChange={(e) => setComplexidade(Number(e.target.value))}
              className="w-full accent-[#8A0E26] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-[#421913] font-bold">
              <span>Força Física:</span>
              <span>{forca} / 5</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={forca}
              onChange={(e) => setForca(Number(e.target.value))}
              className="w-full accent-[#8A0E26] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Lista das Posições em Formato Pergaminho */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="card-pergaminho p-6 border border-[#D4AF37]/50 text-center space-y-3">
            <p className="font-cinzel font-bold text-sm text-[#2E0B12]">
              Nenhuma posição encontrada
            </p>
            <p className="text-xs text-[#6E3C2B] font-serif">
              Tente outro termo de busca ou limpe os filtros ativos para explorar todas as {visibleCatalog.length} posições.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-4 py-2 bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-white font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 transition"
            >
              Limpar filtros e ver todas
            </button>
          </div>
        ) : (
          filtered.map((pos) => {
            const isDone = doneIds.includes(pos.id);
            const isFav = favoriteIds.includes(pos.id);

            return (
              <div
                key={pos.id}
                onClick={() => setSelectedPosition(pos)}
                className="card-pergaminho p-3 border border-[#D4AF37]/50 flex items-center justify-between cursor-pointer hover:brightness-105 transition active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#D4AF37]/40 bg-[#150104] flex-shrink-0 p-0.5">
                    <img
                      src={pos.illustrationUrl}
                      alt={pos.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain brightness-125 contrast-125"
                    />
                  </div>
                  <div>
                    <h3 className="font-cinzel font-bold text-sm text-[#2E0B12] flex items-center gap-1.5">
                      {pos.title}
                      {pos.isVip && !isVip && <Lock className="w-3 h-3 text-amber-700" />}
                    </h3>
                    <p className="text-[11px] text-[#6E3C2B] line-clamp-1 font-serif">
                      {pos.subtitle}
                    </p>
                    <span className="text-[10px] text-[#8A0E26] font-semibold mt-0.5 block">
                      {pos.complexity} • {pos.location}
                    </span>
                  </div>
                </div>

                {/* Status à Direita */}
                <div className="flex items-center gap-1">
                  {isFav && <Star className="w-4 h-4 text-amber-600 fill-amber-600" />}
                  {isDone && <Check className="w-4 h-4 text-emerald-700 stroke-[3]" />}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
