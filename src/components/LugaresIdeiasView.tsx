import React, { useMemo, useState } from 'react';
import { PlaceCategory, IdeaCard, GameMode, Participant } from '../types';
import {
  MapPin,
  CheckCircle2,
  Circle,
  Lightbulb,
  Plus,
  Dices,
  Target,
  Pencil,
  Check
} from 'lucide-react';
import { FetichesView } from './FetichesView';
import { ComoJogarBox } from './ComoJogarBox';
import { drawFromBag, bagRemaining } from '../utils/deck';
import { EXTRA6_IDEIAS, MISSAO_LUGAR_DESAFIOS } from '../data/extraContent6';

interface LugaresIdeiasViewProps {
  places: PlaceCategory[];
  ideas: IdeaCard[];
  participants?: Participant[];
  onTogglePlaceItem: (catId: string, itemId: string) => void;
  onAddCustomIdea: (idea: IdeaCard) => void;
  onAddScore?: (pts: number) => void;
  gameMode?: GameMode;
  hideLgbt?: boolean;
  isVip?: boolean;
  onOpenVipModal?: () => void;
}

const PLACE_META_KEY = 'kama_place_meta';
const DONE_IDEAS_KEY = 'kama_done_ideas';
const IDEA_DONE_POINTS = 15;

type PlaceMeta = Record<string, { date: string; note?: string }>;

function loadPlaceMeta(): PlaceMeta {
  try {
    const raw = localStorage.getItem(PLACE_META_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadDoneIdeas(): string[] {
  try {
    const raw = localStorage.getItem(DONE_IDEAS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

// Ocasião extraída do título/descrição da ideia (diferencia da carta do dia).
type Occasion = 'Aniversário' | 'Viagem' | 'Reconciliação' | 'Rotina' | 'Distância' | 'Solo';
const OCCASIONS: Occasion[] = [
  'Aniversário',
  'Viagem',
  'Reconciliação',
  'Rotina',
  'Distância',
  'Solo'
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const OCCASION_PATTERNS: Array<[Occasion, RegExp]> = [
  ['Aniversário', /aniversario|comemor|data especial|mesversario/],
  ['Viagem', /viagem|hotel|praia|estrada|pousada|motel|passeio|ferias/],
  ['Reconciliação', /reconcili|briga|perdao|desculp|fazer as pazes|pos-briga/],
  ['Distância', /distancia|longe|videochamada|chamada de video|online|mensagem|audio/],
  ['Solo', /solo|sozinho|sozinha|autoconhecimento|masturb/],
  ['Rotina', /rotina|dia a dia|em casa|semana|antes de dormir|acordar/]
];

function occasionOf(idea: IdeaCard): Occasion | null {
  if (idea.formationTag === 'solo') return 'Solo';
  if (idea.formationTag === 'distancia') return 'Distância';
  // Título manda (ex.: "Rotina: ..." que cita viagem na descrição);
  // descrição só decide quando o título não diz a ocasião.
  for (const text of [normalize(idea.title), normalize(idea.description)]) {
    for (const [occasion, pattern] of OCCASION_PATTERNS) {
      if (pattern.test(text)) return occasion;
    }
  }
  return null;
}

interface Mission {
  catId: string;
  itemId: string;
  challenge: string;
}

export const LugaresIdeiasView: React.FC<LugaresIdeiasViewProps> = ({
  places,
  ideas,
  participants = [],
  onTogglePlaceItem,
  onAddCustomIdea,
  onAddScore,
  gameMode = 'esquenta',
  hideLgbt = false,
  isVip = false,
  onOpenVipModal
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'lugares' | 'ideias' | 'fetiches' | 'criar'>(
    'lugares'
  );
  const [selectedIdeaCategory, setSelectedIdeaCategory] = useState<'Todas' | IdeaCard['category']>(
    'Todas'
  );
  const [selectedOccasion, setSelectedOccasion] = useState<'Todas' | Occasion>('Todas');
  const [highlightedIdeaId, setHighlightedIdeaId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<IdeaCard['category']>('Criativo');
  const [newDesc, setNewDesc] = useState('');

  const [mission, setMission] = useState<Mission | null>(null);
  const [missionNote, setMissionNote] = useState('');
  const [placeMeta, setPlaceMeta] = useState<PlaceMeta>(() => loadPlaceMeta());
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [doneIdeas, setDoneIdeas] = useState<string[]>(() => loadDoneIdeas());
  const [ideaRemaining, setIdeaRemaining] = useState<number | null>(null);
  const [missionRemaining, setMissionRemaining] = useState<number | null>(null);

  // Ideias recebidas + EXTRA6, sem duplicar id (a recebida vence).
  const allIdeas = useMemo(() => {
    const seen = new Set(ideas.map((i) => i.id));
    return [...ideas, ...EXTRA6_IDEIAS.filter((i) => !seen.has(i.id))];
  }, [ideas]);

  const occasionCounts = useMemo(() => {
    const counts = new Map<Occasion, number>();
    allIdeas.forEach((idea) => {
      const occ = occasionOf(idea);
      if (occ) counts.set(occ, (counts.get(occ) || 0) + 1);
    });
    return counts;
  }, [allIdeas]);

  const filteredIdeas = useMemo(
    () =>
      allIdeas.filter((idea) => {
        if (selectedIdeaCategory !== 'Todas' && idea.category !== selectedIdeaCategory)
          return false;
        if (selectedOccasion !== 'Todas' && occasionOf(idea) !== selectedOccasion) return false;
        return true;
      }),
    [allIdeas, selectedIdeaCategory, selectedOccasion]
  );

  const savePlaceMeta = (next: PlaceMeta) => {
    setPlaceMeta(next);
    try {
      localStorage.setItem(PLACE_META_KEY, JSON.stringify(next));
    } catch {
      /* sem armazenamento: vale nesta visita */
    }
  };

  // Marcar feito grava data (+ nota, se houver). Pontos ficam só no
  // onTogglePlaceItem do pai — nada duplicado aqui.
  const markPlaceDone = (catId: string, itemId: string, note?: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const prev = placeMeta[itemId];
    savePlaceMeta({
      ...placeMeta,
      [itemId]: { date: today, note: note?.trim() || prev?.note }
    });
    onTogglePlaceItem(catId, itemId);
  };

  const handleTogglePlace = (category: PlaceCategory, item: PlaceCategory['items'][number]) => {
    if (item.done) {
      // Desmarcar mantém data/nota guardadas; só some da tela enquanto desmarcado.
      onTogglePlaceItem(category.id, item.id);
    } else {
      markPlaceDone(category.id, item.id);
    }
  };

  const saveNote = (itemId: string) => {
    const prev = placeMeta[itemId];
    savePlaceMeta({
      ...placeMeta,
      [itemId]: {
        date: prev?.date || new Date().toISOString().slice(0, 10),
        note: noteDraft.trim() || undefined
      }
    });
    setEditingNoteId(null);
    setNoteDraft('');
  };

  const undonePlaces = useMemo(
    () =>
      places.flatMap((cat) =>
        cat.items.filter((i) => !i.done).map((i) => ({ cat, item: i }))
      ),
    [places]
  );

  const drawMission = () => {
    if (undonePlaces.length === 0) {
      setMission(null);
      return;
    }
    const pool = undonePlaces.map(({ cat, item }) => `${cat.id}:${item.id}`);
    const picked = drawFromBag('missao-lugar', pool, {
      avoidId: mission ? `${mission.catId}:${mission.itemId}` : undefined
    });
    const target = undonePlaces.find(({ cat, item }) => `${cat.id}:${item.id}` === picked);
    if (!target) return;
    setMissionRemaining(bagRemaining('missao-lugar', pool));
    let challenge = '';
    if (MISSAO_LUGAR_DESAFIOS.length > 0) {
      const idx = drawFromBag(
        'missao-lugar-desafio',
        MISSAO_LUGAR_DESAFIOS.map((_, i) => String(i))
      );
      challenge = MISSAO_LUGAR_DESAFIOS[Number(idx ?? 0)] || MISSAO_LUGAR_DESAFIOS[0];
    }
    setMission({ catId: target.cat.id, itemId: target.item.id, challenge });
    setMissionNote('');
  };

  const missionTarget = mission
    ? (() => {
        const cat = places.find((c) => c.id === mission.catId);
        const item = cat?.items.find((i) => i.id === mission.itemId);
        return cat && item ? { cat, item } : null;
      })()
    : null;

  const handleMissionDone = () => {
    if (!mission || !missionTarget || missionTarget.item.done) return;
    markPlaceDone(mission.catId, mission.itemId, missionNote);
    setMission(null);
    setMissionNote('');
  };

  const drawIdea = () => {
    if (filteredIdeas.length === 0) return;
    const pickedId = drawFromBag(
      `ideias6-${selectedIdeaCategory}-${selectedOccasion}`,
      filteredIdeas.map((i) => i.id),
      { avoidId: highlightedIdeaId || undefined }
    );
    setIdeaRemaining(bagRemaining(`ideias6-${selectedIdeaCategory}-${selectedOccasion}`, filteredIdeas.map((i) => i.id)));
    setHighlightedIdeaId(pickedId || filteredIdeas[0].id);
  };

  // +15 só 1x por ideia: uma vez feita, fica feita (sem farm desmarcando).
  const handleIdeaDone = (ideaId: string) => {
    if (doneIdeas.includes(ideaId)) return;
    const next = [...doneIdeas, ideaId];
    setDoneIdeas(next);
    try {
      localStorage.setItem(DONE_IDEAS_KEY, JSON.stringify(next));
    } catch {
      /* sem armazenamento: vale nesta visita */
    }
    onAddScore?.(IDEA_DONE_POINTS);
  };

  const handleCreate = () => {
    if (!newTitle.trim() || !newDesc.trim()) return;
    const item: IdeaCard = {
      id: 'custom-' + Date.now(),
      title: newTitle.trim(),
      category: newCategory,
      description: newDesc.trim(),
      status: 'novas'
    };
    onAddCustomIdea(item);
    setNewTitle('');
    setNewDesc('');
    setActiveSubTab('ideias');
  };

  const subTabs = [
    { id: 'lugares' as const, label: 'Lugares' },
    { id: 'ideias' as const, label: 'Ideias' },
    { id: 'fetiches' as const, label: 'Fetiches' },
    { id: 'criar' as const, label: 'Criar' }
  ];

  return (
    <div className="space-y-3.5">
      {/* Seletor de Sub-Abas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-[#1D050B] p-1 rounded-xl border border-[#E9C987]/30">
        {subTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-cinzel transition ${
              activeSubTab === tab.id
                ? 'bg-[#6D1629] text-[#F3D9A0] font-bold shadow-sm'
                : 'text-[#FDF1EC]/70'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 0. Módulo de Fetiches & Match */}
      {activeSubTab === 'fetiches' && (
        <FetichesView
          onAddScore={onAddScore}
          gameMode={gameMode}
          hideLgbt={hideLgbt}
          participants={participants}
          isVip={isVip}
          onOpenVipModal={onOpenVipModal}
        />
      )}

      {/* 1. Módulo de Lugares — missão sorteada + progresso */}
      {activeSubTab === 'lugares' && (
        <div className="space-y-3">
          <ComoJogarBox
            id="lugares"
            title="Lugares — Missão"
            steps={[
              'Toque em Sortear missão: sai um lugar que vocês ainda não fizeram + um desafio pra cumprir lá.',
              'Fizeram? Marquem feito (vale ponto e grava a data). Não rolou? Outra missão, sem repetir.',
              'A lista abaixo é o mapa completo: dá pra marcar direto, sem sorteio.',
            ]}
          />
          <div className="bg-[#1D050B] p-3.5 rounded-2xl border border-[#E9C987]/40 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-cinzel font-bold text-sm text-[#F3D9A0] flex items-center gap-1.5">
                <Target className="w-4 h-4 text-[#E9C987]" /> Missão do lugar
              </h3>
              <span className="text-[11px] text-[#FDF1EC]/70">
                {undonePlaces.length}{' '}
                {undonePlaces.length === 1 ? 'lugar por fazer' : 'lugares por fazer'}
                {missionRemaining !== null ? ` · sorteio: ${missionRemaining} restantes` : ''}
              </span>
            </div>

            {undonePlaces.length === 0 ? (
              <p className="text-xs text-[#FDF1EC]/85 leading-relaxed">
                Todos os lugares feitos. Desmarque algum abaixo se quiser repetir a missão.
              </p>
            ) : mission && missionTarget ? (
              <div className="space-y-2.5">
                <div className="bg-[#2C0812] border border-[#E9C987]/40 rounded-xl p-3 space-y-1">
                  <p className="font-cinzel font-bold text-base text-[#F3D9A0]">
                    {missionTarget.item.name}
                  </p>
                  <p className="text-[11px] text-[#FDF1EC]/70">{missionTarget.cat.name}</p>
                  {mission.challenge && (
                    <p className="text-xs text-[#FDF1EC]/90 leading-relaxed pt-1">
                      {mission.challenge}
                    </p>
                  )}
                </div>
                <input
                  type="text"
                  value={missionNote}
                  onChange={(e) => setMissionNote(e.target.value)}
                  placeholder="Nota opcional (ex: no aniversário, foi perfeito)"
                  className="w-full min-h-[44px] bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg px-3 py-2 text-xs text-[#38101C] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={drawMission}
                    className="min-h-[48px] py-2.5 bg-[#2C0812] text-[#F3D9A0] border border-[#E9C987]/40 rounded-xl text-xs font-cinzel font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                  >
                    <Dices className="w-4 h-4" /> Outra missão
                  </button>
                  <button
                    onClick={handleMissionDone}
                    className="min-h-[48px] py-2.5 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold inline-flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition"
                  >
                    <Check className="w-4 h-4" /> Marcar feito
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#FDF1EC]/80 leading-relaxed">
                  Sorteia um lugar que vocês ainda não fizeram, com um desafio pra cumprir lá. Sem
                  repetir até esgotar os que faltam.
                </p>
                <button
                  onClick={drawMission}
                  className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] rounded-xl text-sm font-cinzel font-bold inline-flex items-center justify-center gap-2 shadow active:scale-[0.98] transition"
                >
                  <Dices className="w-4 h-4" /> Sortear missão
                </button>
              </>
            )}
          </div>

          {places.map((category) => {
            const completedCount = category.items.filter((i) => i.done).length;
            const total = category.items.length;
            const percentage = total === 0 ? 0 : Math.round((completedCount / total) * 100);

            return (
              <div
                key={category.id}
                className="card-pergaminho p-4 border border-[#E9C987]/50 space-y-2"
              >
                <div className="flex items-center justify-between border-b border-[#E9C987]/30 pb-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#6D1629]" />
                    <h3 className="font-cinzel font-bold text-sm text-[#38101C]">
                      {category.name}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-[#6D1629] bg-[#EEDCAE] px-2 py-0.5 rounded-full">
                    {completedCount}/{total} • {percentage}%
                  </span>
                </div>
                <div
                  className="h-2 rounded-full bg-[#EEDCAE]/60 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={completedCount}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-label={`Progresso em ${category.name}`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6D1629] to-[#B98A3E] transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {category.items.map((item) => {
                    const meta = placeMeta[item.id];
                    const isEditing = editingNoteId === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`rounded-lg border transition ${
                          item.done
                            ? 'bg-emerald-900/10 border-emerald-600/40'
                            : 'bg-[#FFFAF0] border-[#E9C987]/30'
                        }`}
                      >
                        <button
                          onClick={() => handleTogglePlace(category, item)}
                          aria-pressed={item.done}
                          className={`w-full min-h-[44px] flex items-center justify-between gap-2 p-2.5 text-left text-xs ${
                            item.done
                              ? 'text-emerald-900 font-medium'
                              : 'text-[#38101C] hover:bg-[#F5ECD7] rounded-lg'
                          }`}
                        >
                          <span>{item.name}</span>
                          {item.done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#B98A3E]/50 shrink-0" />
                          )}
                        </button>
                        {item.done && (
                          <div className="px-2.5 pb-2.5 space-y-1">
                            {meta?.date && (
                              <p className="text-[10px] text-emerald-900/80">
                                Feito em {formatDate(meta.date)}
                                {meta.note ? ` — ${meta.note}` : ''}
                              </p>
                            )}
                            {isEditing ? (
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  value={noteDraft}
                                  onChange={(e) => setNoteDraft(e.target.value)}
                                  placeholder="Nota (opcional)"
                                  className="flex-1 min-h-[44px] bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg px-2.5 py-2 text-xs text-[#38101C] focus:outline-none"
                                />
                                <button
                                  onClick={() => saveNote(item.id)}
                                  className="min-h-[44px] px-3 bg-[#6D1629] text-[#F3D9A0] rounded-lg text-[11px] font-cinzel font-bold shrink-0"
                                >
                                  Salvar
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingNoteId(item.id);
                                  setNoteDraft(meta?.note || '');
                                }}
                                className="min-h-[44px] inline-flex items-center gap-1 text-[11px] font-cinzel font-bold text-[#6D1629] underline"
                              >
                                <Pencil className="w-3 h-3" />
                                {meta?.note ? 'Editar nota' : 'Adicionar nota'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Módulo de Ideias — ocasião + categoria, sorteio sem repetir */}
      {activeSubTab === 'ideias' && (
        <div className="space-y-3">
          <ComoJogarBox
            id="ideias"
            title="Ideias"
            steps={[
              'Filtre por ocasião e categoria, ou deixe em Todas.',
              'Sorteie uma ideia pra fazer juntos — sem repetir até esgotar o filtro.',
              'Fizeram? Marquem pra pontuar. Favorita guarda pra repetir outro dia.',
            ]}
          />
          <div className="bg-[#1D050B] p-2 rounded-xl border border-[#E9C987]/30 space-y-1.5">
            <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar">
              {(['Todas', 'Criativo', 'Escandalosos', 'Acessível', 'Rápido', 'Clássico'] as const).map(
                (cat) => {
                  const comboCount = allIdeas.filter(
                    (i) => (cat === 'Todas' || i.category === cat) &&
                      (selectedOccasion === 'Todas' || occasionOf(i) === selectedOccasion)
                  ).length;
                  return (
                  <button
                    key={cat}
                    disabled={comboCount === 0}
                    title={comboCount === 0 ? 'Sem ideias nessa combinação de categoria e ocasião' : undefined}
                    onClick={() => {
                      setSelectedIdeaCategory(cat);
                      setHighlightedIdeaId(null);
                      setIdeaRemaining(null);
                    }}
                    className={`min-h-[44px] px-3 py-2 rounded-lg whitespace-nowrap text-[11px] font-cinzel transition disabled:opacity-35 disabled:line-through ${
                      selectedIdeaCategory === cat
                        ? 'bg-[#6D1629] text-[#F3D9A0] font-bold'
                        : 'text-[#FDF1EC]/70 hover:text-white'
                    }`}
                  >
                    {cat} ({comboCount})
                  </button>
                  );
                }
              )}
            </div>
            <div className="kama-chips flex gap-1 overflow-x-auto no-scrollbar">
              <button
                onClick={() => {
                  setSelectedOccasion('Todas');
                  setHighlightedIdeaId(null);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-lg whitespace-nowrap text-[11px] font-cinzel transition border ${
                  selectedOccasion === 'Todas'
                    ? 'bg-[#E9C987] text-[#1D050B] font-bold border-[#E9C987]'
                    : 'text-[#F3D9A0]/85 border-[#E9C987]/30 hover:text-white'
                }`}
              >
                Toda ocasião
              </button>
              {OCCASIONS.filter((occ) => (occasionCounts.get(occ) || 0) > 0).map((occ) => {
                const comboCount = allIdeas.filter(
                  (i) => (selectedIdeaCategory === 'Todas' || i.category === selectedIdeaCategory) &&
                    occasionOf(i) === occ
                ).length;
                return (
                <button
                  key={occ}
                  disabled={comboCount === 0}
                  title={comboCount === 0 ? 'Sem ideias nessa combinação de categoria e ocasião' : undefined}
                  onClick={() => {
                    setSelectedOccasion(occ);
                    setHighlightedIdeaId(null);
                    setIdeaRemaining(null);
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-lg whitespace-nowrap text-[11px] font-cinzel transition border disabled:opacity-35 disabled:line-through ${
                    selectedOccasion === occ
                      ? 'bg-[#E9C987] text-[#1D050B] font-bold border-[#E9C987]'
                      : 'text-[#F3D9A0]/85 border-[#E9C987]/30 hover:text-white'
                  }`}
                >
                  {occ} ({comboCount})
                </button>
                );
              })}
            </div>
            <button
              onClick={drawIdea}
              disabled={filteredIdeas.length === 0}
              className="w-full min-h-[48px] py-2.5 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-xs rounded-lg shadow flex items-center justify-center gap-1.5 active:scale-[0.98] transition disabled:opacity-40"
              title="Sortear uma ideia do filtro atual, sem repetir"
            >
              <Dices className="w-4 h-4" /> Sortear ideia do filtro ({filteredIdeas.length}{ideaRemaining !== null ? ` · ${ideaRemaining} restantes sem repetir` : ''})
            </button>
            {filteredIdeas.length > 0 && filteredIdeas.length <= 3 && (
              <p className="text-[11px] text-[#F3D9A0]/85 px-1">Filtro curto: só {filteredIdeas.length} {filteredIdeas.length === 1 ? 'ideia' : 'ideias'} — o sorteio repete rápido. Troque categoria ou ocasião pra variar.</p>
            )}
          </div>

          <div className="space-y-2.5">
            {(highlightedIdeaId
              ? filteredIdeas.filter((i) => i.id === highlightedIdeaId)
              : filteredIdeas
            ).map((idea) => {
              const occ = occasionOf(idea);
              const isDone = doneIdeas.includes(idea.id);
              return (
                <div
                  key={idea.id}
                  className={`card-pergaminho p-4 border space-y-2 ${
                    highlightedIdeaId === idea.id
                      ? 'border-2 border-[#E9C987] shadow-lg'
                      : 'border-[#E9C987]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-cinzel font-bold text-sm text-[#38101C] flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-[#6D1629] shrink-0" /> {idea.title}
                    </h4>
                    <span className="text-[10px] bg-[#6D1629] text-white px-2 py-0.5 rounded font-sans shrink-0">
                      {idea.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#6D3542] font-serif leading-relaxed">
                    {idea.description}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[10px] font-bold text-[#7A3B47]">
                      {occ ? `Ocasião: ${occ}` : ''}
                    </span>
                    <button
                      onClick={() => handleIdeaDone(idea.id)}
                      disabled={isDone}
                      className={`min-h-[44px] px-4 py-2 rounded-lg text-[11px] font-cinzel font-bold inline-flex items-center gap-1.5 transition ${
                        isDone
                          ? 'bg-emerald-700/15 text-emerald-900 border border-emerald-600/40'
                          : 'bg-[#6D1629] text-[#F3D9A0] active:scale-95'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Feita
                        </>
                      ) : (
                        <>Fizemos (+{IDEA_DONE_POINTS} pts)</>
                      )}
                    </button>
                  </div>
                  {highlightedIdeaId === idea.id && (
                    <button
                      onClick={() => setHighlightedIdeaId(null)}
                      className="min-h-[44px] text-[11px] font-cinzel font-bold text-[#6D1629] underline"
                    >
                      Ver todas as ideias do filtro
                    </button>
                  )}
                </div>
              );
            })}
            {filteredIdeas.length === 0 && (
              <div className="card-pergaminho p-5 border border-[#E9C987]/50 text-center">
                <p className="text-xs text-[#4A1220]">
                  Nenhuma ideia nessa combinação de categoria e ocasião. Troque um dos filtros.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Módulo de Criar Próprio Desafio */}
      {activeSubTab === 'criar' && (
        <div className="space-y-3">
        <ComoJogarBox
          id="criar-ideia"
          title="Criar"
          steps={[
            'Escreva título, categoria e como funciona — do jeito de vocês.',
            'Salvou, entra na lista de Ideias deste aparelho e pode sair no sorteio.',
            'Fica só neste celular: exporte o backup no Clube pra não perder.',
          ]}
        />
        <div className="card-pergaminho p-4 border border-[#E9C987]/50 space-y-3">
          <div className="flex items-center gap-2 border-b border-[#E9C987]/30 pb-2">
            <Plus className="w-4 h-4 text-[#6D1629]" />
            <h3 className="font-cinzel font-bold text-sm text-[#38101C]">
              CRIAR NOVO DESAFIO OU IDEIA
            </h3>
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-[#6D3542] mb-1">Título:</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex: Noite de Massagem com Óleos Aromáticos"
                className="w-full min-h-[44px] bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2.5 text-xs text-[#38101C] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#6D3542] mb-1">Categoria:</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as IdeaCard['category'])}
                className="w-full min-h-[44px] bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2.5 text-xs text-[#38101C]"
              >
                <option value="Criativo">Criativo</option>
                <option value="Escandalosos">Escandalosos</option>
                <option value="Acessível">Acessível</option>
                <option value="Rápido">Rápido</option>
                <option value="Clássico">Clássico</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-[#6D3542] mb-1">
                Instruções / Como Funciona:
              </label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Descreva a regra, a prenda ou o passo a passo..."
                rows={3}
                className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2.5 text-xs text-[#38101C] focus:outline-none"
              />
            </div>
            <button
              onClick={handleCreate}
              className="w-full min-h-[48px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel font-bold text-xs rounded-xl shadow-md hover:brightness-110 transition"
            >
              Salvar Desafio no Aplicativo
            </button>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};
