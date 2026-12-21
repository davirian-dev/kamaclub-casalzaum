import React, { useState } from 'react';
import { Participant, GameMode, GenderIdentity, SexualOrientation, IntimateRole } from '../types';
import { UserPlus, Trash2, HeartHandshake, ShieldCheck, Sparkles, AlertCircle, RotateCcw, Play, Lock, Zap, Users } from 'lucide-react';
import { Formation, FORMATION_LABELS, FORMATION_PEOPLE } from '../utils/positionFilters';
import { ComoJogarBox } from './ComoJogarBox';

// Mapeamento de rótulos elegantes para exibição dos badges
const GENDER_LABELS: Record<string, string> = {
  homem_cis: 'Homem Cis',
  mulher_cis: 'Mulher Cis',
  homem_trans: 'Homem Trans',
  mulher_trans: 'Mulher Trans',
  nao_binario: 'Não-binário',
  outro: 'Outro'
};

const ORIENTATION_LABELS: Record<string, string> = {
  hetero: 'Hétero',
  gay: 'Gay',
  lesbica: 'Lésbica',
  bi_pan: 'Bi / Pan',
  flexivel: 'Flexível / Sem Rótulo',
  lgbtqia: 'LGBTQIA+'
};

const ROLE_LABELS: Record<string, string> = {
  ativo: 'Ativo(a)',
  passivo: 'Passivo(a)',
  versatil: 'Versátil'
};

// Teto prático da roda: acima disso a Garrafa fica ilegível no celular.
export const MAX_PARTICIPANTS = 12;

interface RodaSetupProps {
  participants: Participant[];
  gameMode: GameMode;
  onUpdateParticipants: (list: Participant[]) => void;
  onChangeGameMode: (mode: GameMode) => void;
  hideLgbt: boolean;
  onToggleHideLgbt: (hide: boolean) => void;
  isVip: boolean;
  onOpenVipModal: () => void;
  onResetAll?: () => void;
  onStartGame?: () => void;
  formation?: Formation | null;
  onChangeFormation?: (f: Formation | null) => void;
}

export const RodaSetup: React.FC<RodaSetupProps> = ({
  participants,
  gameMode,
  onUpdateParticipants,
  onChangeGameMode,
  hideLgbt,
  onToggleHideLgbt,
  isVip,
  onOpenVipModal,
  onResetAll,
  onStartGame,
  formation = null,
  onChangeFormation
}) => {
  const [pendingFormation, setPendingFormation] = useState<Formation | null>(null);
  const [agreed, setAgreed] = useState<string[]>([]);
  const AGREEMENTS = [
    'Todo mundo tem 18+ e está aqui porque quer',
    'Limites combinados antes: o que pode, o que não pode',
    'Palavra de segurança vale na hora, sem discussão',
    'Proteção e saúde combinadas entre todos',
    'Discrição: nada sai daqui sem permissão de todos',
    'Álcool só pra quem quer — prenda de beber tem alternativa sem álcool',
  ];
  const chooseFormation = (f: Formation) => {
    if (f === 'menage' || f === 'trisal' || f === 'troca' || f === 'grupo') {
      setPendingFormation(f);
      setAgreed([]);
    } else {
      onChangeFormation?.(formation === f ? null : f);
    }
  };
  const [newName, setNewName] = useState('');
  const [newGender, setNewGender] = useState<GenderIdentity>('mulher_cis');
  const [newOrientation, setNewOrientation] = useState<SexualOrientation>('hetero');
  const [newRole, setNewRole] = useState<IntimateRole>('versatil');
  const [newInteractsWithAll, setNewInteractsWithAll] = useState(false);

  // Formação precisa bater com o tamanho da roda (matriz 21/12: antes
  // dava pra ligar Grupo com 2 ou Solo com 5 e o jogo ignorava o resto).
  const formationMismatch = (() => {
    if (!formation) return null;
    const n = participants.length;
    const need: Record<string, [number, number, string]> = {
      solo: [1, 1, 'Solo é pra 1 pessoa'],
      distancia: [2, 2, 'Casal à distância é pra 2 pessoas'],
      casal: [2, 2, 'Casal é pra 2 pessoas — com 3+ escolha ménage/trisal/grupo'],
      'dois-homens': [2, 2, 'Dois homens é pra 2 pessoas'],
      'duas-mulheres': [2, 2, 'Duas mulheres é pra 2 pessoas'],
      'trans-nb': [2, 2, 'Trans/NB é pra 2 pessoas'],
      menage: [3, 3, 'Ménage é pra 3 pessoas'],
      trisal: [3, 3, 'Trisal é pra 3 pessoas'],
      troca: [4, MAX_PARTICIPANTS, 'Troca de casais pede pelo menos 4 pessoas'],
      grupo: [5, MAX_PARTICIPANTS, 'Grupo pede pelo menos 5 pessoas'],
    };
    const rule = need[formation];
    if (!rule || (n >= rule[0] && n <= rule[1])) return null;
    return `${rule[2]} (a roda tem ${n}). Ajuste a roda ou troque a formação pra iniciar.`;
  })();

  const handleAddParticipant = () => {
    if (!newName.trim() || participants.length >= MAX_PARTICIPANTS) return;
    const effectiveGender: GenderIdentity = hideLgbt
      ? newGender.includes('homem')
        ? 'homem_cis' : 'mulher_cis' : newGender;
    const effectiveOrientation: SexualOrientation = hideLgbt ? 'hetero' : newOrientation;

    const newP: Participant = {
      id: 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
      name: newName.trim(),
      gender: effectiveGender,
      orientation: effectiveOrientation,
      role: newRole,
      interactsWithAll: hideLgbt ? false : newInteractsWithAll
    };
    onUpdateParticipants([...participants, newP]);
    setNewName('');
  };

  const handleRemove = (id: string) => {
    onUpdateParticipants(participants.filter((p) => p.id !== id));
  };

  const handleApplyPreset = (preset: 'casal_tradicional' | 'casal_livre' | 'grupo_4') => {
    const baseId = Date.now();
    if (preset === 'casal_tradicional') {
      onUpdateParticipants([
        { id: `p-${baseId}-1`, name: 'Ele', gender: 'homem_cis', orientation: 'hetero', role: 'versatil', interactsWithAll: false },
        { id: `p-${baseId}-2`, name: 'Ela', gender: 'mulher_cis', orientation: 'hetero', role: 'versatil', interactsWithAll: false }
      ]);
      return;
    }
    if (preset === 'casal_livre') {
      onUpdateParticipants([
        { id: `p-${baseId}-1`, name: 'Jogador 1', gender: 'mulher_cis', orientation: 'bi_pan', role: 'versatil', interactsWithAll: true },
        { id: `p-${baseId}-2`, name: 'Jogador 2', gender: 'homem_cis', orientation: 'bi_pan', role: 'versatil', interactsWithAll: true }
      ]);
      return;
    }
    onUpdateParticipants([
      { id: `p-${baseId}-1`, name: 'Jogador 1', gender: 'homem_cis', orientation: hideLgbt ? 'hetero' : 'bi_pan', role: 'versatil', interactsWithAll: !hideLgbt },
      { id: `p-${baseId}-2`, name: 'Jogador 2', gender: 'mulher_cis', orientation: hideLgbt ? 'hetero' : 'bi_pan', role: 'versatil', interactsWithAll: !hideLgbt },
      { id: `p-${baseId}-3`, name: 'Jogador 3', gender: 'homem_cis', orientation: hideLgbt ? 'hetero' : 'bi_pan', role: 'versatil', interactsWithAll: !hideLgbt },
      { id: `p-${baseId}-4`, name: 'Jogador 4', gender: 'mulher_cis', orientation: hideLgbt ? 'hetero' : 'bi_pan', role: 'versatil', interactsWithAll: !hideLgbt }
    ]);
  };

  return (
    <div className="space-y-4">
      <ComoJogarBox
        id="roda"
        title="Roda — quem joga e o clima"
        steps={[
          'Presets na tela Jogar começam em 1 toque. Aqui você ajusta fino: nomes, clima e formação.',
          'Clima: Amigos é leve e esconde posições; Esquenta é a dois; Kama +18 é sem tabus (VIP).',
          'Formação diz pra quem é a noite e filtra cartas e posições. Grupo pede combinados antes.',
        ]}
      />
      {/* Bloco 1: Seleção do Clima da Roda */}
      <div className="card-pergaminho p-4 border border-[#E9C987]/50"> <div className="flex items-center gap-2 mb-2"> <Sparkles className="w-5 h-5 text-[#6D1629]" /> <h2 className="font-cinzel font-bold text-base text-[#38101C]"> CLIMA & MODO DA PARTIDA
          </h2> </div> <p className="text-xs text-[#6D3542] mb-3 font-sans"> Escolha o nível de intensidade. No modo amigos, posições íntimas são ocultadas para evitar constrangimentos.
        </p> <div className="grid grid-cols-3 gap-2"> <button
            onClick={() => onChangeGameMode('amigos')}
            className={`p-2 rounded-xl text-center border transition-all ${
              gameMode === 'amigos' ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold shadow-md' : 'bg-[#F2E4CA] text-[#38101C] border-[#E9C987]/40 hover:bg-[#EBD6B5]' }`}
          >  <span className="text-xs block font-cinzel">Amigos / Leve</span> <span className="text-[10px] opacity-80">Zero explícito</span> </button> <button
            onClick={() => onChangeGameMode('esquenta')}
            className={`p-2 rounded-xl text-center border transition-all ${
              gameMode === 'esquenta' ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold shadow-md' : 'bg-[#F2E4CA] text-[#38101C] border-[#E9C987]/40 hover:bg-[#EBD6B5]' }`}
          >  <span className="text-xs block font-cinzel">Esquenta</span> <span className="text-[10px] opacity-80">Beijos & toques</span> </button> <button
            onClick={() => {
              if (!isVip) {
                onOpenVipModal();
                return;
              }
              onChangeGameMode('kama');
            }}
            className={`p-2 rounded-xl text-center border transition-all relative ${
              gameMode === 'kama' && isVip
                ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold shadow-md' : 'bg-[#F2E4CA] text-[#38101C] border-[#E9C987]/40 hover:bg-[#EBD6B5]' }`}
          > {!isVip && (
              <span className="inline-flex mb-0.5 items-center gap-0.5 bg-[#6D1629] text-[#F3D9A0] text-[9px] font-cinzel font-bold px-1.5 py-0.5 rounded-full"> <Lock className="w-2.5 h-2.5" /> VIP
              </span> )}
             <span className="text-xs block font-cinzel">Kama +18</span> <span className="text-[10px] opacity-80">Sem tabus</span> </button> </div> </div> {/* Formação: pra quem é a noite (salva no aparelho, filtra o guia) */}
      {!hideLgbt && onChangeFormation && (
      <div className="card-pergaminho p-4 border border-[#E9C987]/50 space-y-2.5">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[#6D1629]" />
          <h2 className="font-cinzel font-bold text-sm text-[#38101C]">FORMAÇÃO DA NOITE</h2>
        </div>
        <p className="text-xs text-[#6D3542] font-sans">
          Escolham a formação pra filtrar posições e jogos. Sem escolher, o catálogo inteiro continua visível.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(FORMATION_LABELS) as Formation[]).map((f) => (
            <button key={f} type="button" onClick={() => chooseFormation(f)} aria-pressed={formation === f}
              className={`px-3 min-h-[40px] rounded-full text-xs font-bold border transition ${formation === f ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987]' : 'bg-[#F2E4CA] text-[#38101C] border-[#E9C987]/40'}`}>
              {FORMATION_LABELS[f]} · {FORMATION_PEOPLE[f]}
            </button>
          ))}
        </div>
        {pendingFormation && (
          <div className="bg-[#FAF3E3] border-2 border-[#E9C987] rounded-2xl p-3.5 space-y-2.5" role="dialog" aria-label="Combinados e consentimento">
            <h3 className="font-cinzel font-bold text-sm text-[#38101C]">
              Combinados antes de {FORMATION_LABELS[pendingFormation].toLowerCase()}
            </h3>
            <p className="text-xs text-[#6D3542] font-serif">
              Marquem juntos, em voz alta. Sem todos os combinados, a formação não liga.
            </p>
            {AGREEMENTS.map((item) => (
              <label key={item} className="flex items-start gap-2 text-xs text-[#38101C] cursor-pointer">
                <input type="checkbox" checked={agreed.includes(item)}
                  onChange={(e) => setAgreed((prev) => e.target.checked ? [...prev, item] : prev.filter((x) => x !== item))}
                  className="accent-[#6D1629] w-4 h-4 mt-0.5 shrink-0" />
                <span>{item}</span>
              </label>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={() => setPendingFormation(null)}
                className="min-h-[44px] rounded-xl bg-[#EEDCAE] text-[#38101C] font-cinzel font-bold text-xs">
                Agora não
              </button>
              <button type="button" disabled={agreed.length < AGREEMENTS.length}
                onClick={() => { onChangeFormation(pendingFormation); setPendingFormation(null); }}
                className="min-h-[44px] rounded-xl bg-[#6D1629] text-[#F3D9A0] font-cinzel font-bold text-xs disabled:opacity-40">
                Combinado, ligar formação
              </button>
            </div>
          </div>
        )}
      </div>
      )}
      {/* Bloco 2: Filtro Sem Preconceito / Discrição Tradicional */}
      <div className="card-pergaminho p-3.5 border border-[#E9C987]/40 flex items-center justify-between"> <div className="flex items-center gap-2"> <ShieldCheck className="w-5 h-5 text-[#6D1629]" /> <div> <h3 className="font-cinzel text-xs font-bold text-[#38101C]"> Modo Tradicional (Homem & Mulher)
            </h3> <p className="text-[11px] text-[#6D3542]"> Ocultar posições e opções LGBTQIA+ / ménage do app
            </p> </div> </div> <button
          onClick={() => onToggleHideLgbt(!hideLgbt)}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
            hideLgbt
              ? 'bg-[#6D1629] text-white shadow-sm' : 'bg-[#DCD0B7] text-[#6D3542]' }`}
        > {hideLgbt ? 'ATIVADO' : 'DESLIGADO'}
        </button> </div> {/* Bloco 3: Cadastro de Participantes */}
      <div className="card-pergaminho p-4 border border-[#E9C987]/50 space-y-3"> <div className="flex items-center justify-between"> <div className="flex items-center gap-2"> <HeartHandshake className="w-5 h-5 text-[#6D1629]" /> <h2 className="font-cinzel font-bold text-sm text-[#38101C]"> PARTICIPANTES DA RODA ({participants.length})
            </h2> </div> {participants.length > 0 && onResetAll && (
            <button
              onClick={onResetAll}
              className="flex items-center gap-1 text-[10px] text-red-700 hover:text-red-900 border border-red-300 bg-red-50/70 px-2 py-0.5 rounded-lg transition" title="Limpar todos os jogadores" > <RotateCcw className="w-3 h-3" /> Limpar Roda
            </button> )}
        </div> {/* Início Rápido (1 clique) */}
        <div className="bg-[#FAF3E3] p-2.5 rounded-xl border border-[#E9C987]/40 space-y-2"> <div className="flex items-center gap-1.5 text-[11px] font-cinzel font-bold text-[#38101C]"> <Zap className="w-3.5 h-3.5 text-[#6D1629]" /> <span>INÍCIO RÁPIDO (1 CLIQUE)</span> </div> <div className={`grid ${hideLgbt ? 'grid-cols-2' : 'grid-cols-3'} gap-1.5`}> <button
              type="button" onClick={() => handleApplyPreset('casal_tradicional')}
              className="py-1.5 px-2 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/50 rounded-lg text-[11px] font-semibold transition" > Casal Ele &amp; Ela
            </button> {!hideLgbt && (
              <button
                type="button" onClick={() => handleApplyPreset('casal_livre')}
                className="py-1.5 px-2 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/50 rounded-lg text-[11px] font-semibold transition" > Casal Livre
              </button> )}
            <button
              type="button" onClick={() => handleApplyPreset('grupo_4')}
              className="py-1.5 px-2 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/50 rounded-lg text-[11px] font-semibold transition" > Grupo (4)
            </button> </div> </div> {/* Lista de Cadastrados */}
        {participants.length === 0 ? (
          <div className="p-4 border border-dashed border-[#E9C987]/50 rounded-xl bg-[#FAF3E3] text-center text-xs text-[#6D3542]"> Nenhum jogador configurado ainda. Adicione os nomes abaixo para começar a jogar!
          </div> ) : (
          <div className="space-y-2"> {participants.map((p, idx) => (
              <div
                key={p.id}
                className="bg-[#F7EFE0] p-2.5 rounded-xl border border-[#E9C987]/40 flex items-center justify-between" > <div> <span className="font-cinzel font-bold text-sm text-[#38101C]"> {idx + 1}. {p.name}
                  </span> <div className="flex flex-wrap gap-1.5 mt-1 text-[10px]"> <span className="bg-[#EEDCAE] px-2 py-0.5 rounded-full text-[#38101C] font-semibold border border-[#E9C987]/30"> {GENDER_LABELS[p.gender] || p.gender.replace('_', ' ')}
                    </span> <span className="bg-[#EEDCAE] px-2 py-0.5 rounded-full text-[#38101C] font-semibold border border-[#E9C987]/30"> {ORIENTATION_LABELS[p.orientation] || p.orientation}
                    </span> {gameMode !== 'amigos' && (
                      <span className="bg-[#6D1629] text-white px-2 py-0.5 rounded-full font-semibold"> Papel: {ROLE_LABELS[p.role] || p.role}
                      </span> )}
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${p.interactsWithAll ? 'bg-emerald-700 text-white' : 'bg-amber-800 text-white'}`}> {p.interactsWithAll ? 'Interage c/ todos' : 'Orientação estrita'}
                    </span> </div> </div> <button
                  onClick={() => handleRemove(p.id)}
                  className="p-1.5 text-red-700 hover:bg-red-100 rounded-lg transition" title="Remover participante" > <Trash2 className="w-4 h-4" /> </button> </div> ))}
          </div> )}

        {/* Formulário para Adicionar */}
        <div className="bg-[#EFE2C8] p-3 rounded-xl border border-[#E9C987]/40 space-y-2.5 mt-3"> <h3 className="font-cinzel text-xs font-bold text-[#38101C] flex items-center gap-1"> <UserPlus className="w-3.5 h-3.5" /> Adicionar Novo Participante
          </h3> <input
            type="text" value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome ou apelido (ex: Mari, Davi, Bruno)" className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg px-3 py-1.5 text-xs text-[#38101C] placeholder-[#8F725A] focus:outline-none focus:ring-1 focus:ring-[#6D1629]" /> <div className="grid grid-cols-2 gap-2 text-xs"> <div> <label className="block text-[10px] font-bold text-[#6D3542] mb-0.5">Identidade:</label> <select
                value={hideLgbt ? (newGender.includes('homem') ? 'homem_cis' : 'mulher_cis') : newGender}
                onChange={(e) => setNewGender(e.target.value as GenderIdentity)}
                className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-1 text-[11px] text-[#38101C]" > <option value="homem_cis">Homem Cis</option> <option value="mulher_cis">Mulher Cis</option> {!hideLgbt && (
                  <> <option value="homem_trans">Homem Trans</option> <option value="mulher_trans">Mulher Trans</option> <option value="nao_binario">Não-binário</option> <option value="outro">Outro</option> </> )}
              </select> </div> <div> <label className="block text-[10px] font-bold text-[#6D3542] mb-0.5">Orientação:</label> <select
                value={hideLgbt ? 'hetero' : newOrientation}
                onChange={(e) => setNewOrientation(e.target.value as SexualOrientation)}
                disabled={hideLgbt}
                className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-1 text-[11px] text-[#38101C] disabled:opacity-75" > <option value="hetero">Hétero</option> {!hideLgbt && (
                  <> <option value="bi_pan">Bi / Pan</option> <option value="gay">Gay</option> <option value="lesbica">Lésbica</option> <option value="flexivel">Flexível / Sem Rótulo</option> </> )}
              </select> </div> </div> {gameMode !== 'amigos' && (
            <div> <label className="block text-[10px] font-bold text-[#6D3542] mb-0.5">Papel Íntimo:</label> <div className="grid grid-cols-3 gap-1.5"> {(['ativo', 'passivo', 'versatil'] as IntimateRole[]).map((r) => (
                  <button
                    key={r}
                    type="button" onClick={() => setNewRole(r)}
                    className={`py-1 rounded text-[11px] capitalize border transition ${
                      newRole === r
                        ? 'bg-[#6D1629] text-white border-[#E9C987] font-bold' : 'bg-[#FFFAF0] text-[#38101C] border-[#E9C987]/40' }`}
                  > {r}
                  </button> ))}
              </div> </div> )}

          {!hideLgbt && (
            <div className="flex items-center gap-2 pt-1"> <input
                type="checkbox" id="interactsAll" checked={newInteractsWithAll}
                onChange={(e) => setNewInteractsWithAll(e.target.checked)}
                className="accent-[#6D1629] w-4 h-4 rounded cursor-pointer" /> <label htmlFor="interactsAll" className="text-[11px] text-[#38101C] cursor-pointer"> Interage livremente com qualquer gênero na roda
              </label> </div> )}

          <button
            onClick={handleAddParticipant}
            className="w-full py-2 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel font-bold text-xs rounded-lg shadow-md hover:brightness-110 transition mt-1" > + Adicionar à Roda
          </button> </div> {/* Botão de Iniciar Jogo (visível quando há pelo menos 2 participantes) */}
        {formationMismatch && (
          <p className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-400/30 rounded-lg px-3 py-2">
            {formationMismatch}
          </p>
        )}
        {(participants.length >= 2 || (formation === 'solo' && participants.length === 1)) && onStartGame && (
          <div className="pt-2"> <button
              onClick={() => { if (!formationMismatch) onStartGame(); }}
              className="w-full py-3 bg-gradient-to-r from-[#E9C987] via-[#F3D9A0] to-[#B98A3E] hover:brightness-110 active:scale-[0.98] text-[#1D050B] font-cinzel font-bold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2 border border-[#F3D9A0]/60" > <Play className="w-4 h-4 fill-[#1D050B]" /> INICIAR JOGO COM ESSES JOGADORES ({participants.length})
            </button> </div> )}
      </div> </div> );
};
