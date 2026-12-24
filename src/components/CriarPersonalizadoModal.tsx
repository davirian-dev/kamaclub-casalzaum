import React, { useRef, useState } from 'react';
import { clampCustomPoints } from '../utils/progressao';
import { Challenge, Position, GameMode, MostLikelyCard, PrefereCard } from '../types';
import { PlusCircle, X, BookOpen, Flame, Lock, Camera, Trash2, Shuffle, Layers } from 'lucide-react';
import { CRIAR_TEMPLATES } from '../data/extraContent6';
import { ComoJogarBox } from './ComoJogarBox';
import { INITIAL_CHALLENGES } from '../data/mockData';

type CustomGameKind =
  | 'verdade' | 'desafio' | 'eu_nunca' | 'garrafa' | 'mais_provavel' | 'prefere';

const KIND_LABEL: Record<CustomGameKind, string> = {
  verdade: 'Verdade',
  desafio: 'Desafio',
  eu_nunca: 'Eu Nunca',
  garrafa: 'Garrafa',
  mais_provavel: 'Mais Provável',
  prefere: 'Prefere?'
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagem inválido.'));
      img.onload = () => {
        const maxSide = 640;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface CriarPersonalizadoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddChallenge: (ch: Challenge) => void;
  onAddPosition: (pos: Position) => void;
  onAddMaisProvavel?: (card: MostLikelyCard) => void;
  onAddPrefere?: (card: PrefereCard) => void;
  onNotify?: (msg: string) => void;
  isVip?: boolean;
  customCount?: number;
  onOpenVipModal?: () => void;
}

export const CriarPersonalizadoModal: React.FC<CriarPersonalizadoModalProps> = ({
  isOpen,
  onClose,
  onAddChallenge,
  onAddPosition,
  onAddMaisProvavel,
  onAddPrefere,
  onNotify,
  isVip = false,
  customCount = 0,
  onOpenVipModal
}) => {
  const reachedFreeLimit = !isVip && customCount >= 3;
  const [activeTab, setActiveTab] = useState<'desafio' | 'posicao'>('desafio');

  // Form Minijogos
  const [chText, setChText] = useState('');
  const [chOptionA, setChOptionA] = useState('');
  const [chOptionB, setChOptionB] = useState('');
  const [chType, setChType] = useState<CustomGameKind>('verdade');
  const [chMode, setChMode] = useState<GameMode>('esquenta');
  const [chLevel, setChLevel] = useState<1 | 2 | 3>(2);
  const [chPoints, setChPoints] = useState(40);
  const [chTime, setChTime] = useState<number | undefined>(undefined);
  // Criar sem fricção: modelo de 1 toque / variar carta pronta
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [fillHint, setFillHint] = useState<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement | null>(null);
  const optionARef = useRef<HTMLInputElement | null>(null);
  const optionBRef = useRef<HTMLInputElement | null>(null);
  const lastVariedIdRef = useRef<string | null>(null);

  // Foca o campo e deixa a lacuna ___ selecionada (destacada) pra completar
  // digitando por cima, sem precisar caçar o cursor no celular.
  const focusLacuna = (el: HTMLTextAreaElement | HTMLInputElement | null, value: string) => {
    // Espera o teclado abrir e o layout assentar: selecionar a lacuna
    // durante a animação fazia o teclado Android substituir a seleção
    // por tecla/autocorreção (lacuna virava "6y" no aparelho).
    window.setTimeout(() => {
      if (!el) return;
      el.focus({ preventScroll: true });
      const select = () => {
        const start = value.indexOf('___');
        if (start >= 0) {
          el.setSelectionRange(start, start + 3);
        } else {
          el.setSelectionRange(value.length, value.length);
        }
      };
      select();
      // Campo acima do teclado (21/12/2026): sem rolar, o textarea
      // ficava abaixo da dobra/coberto ao aplicar o modelo e o
      // usuário tinha que caçar o campo. Rola o modal até o campo
      // ficar visível e reseleciona a lacuna depois (rolar não pode
      // desfazer a seleção nem reabrir o bug do "6y").
      const bringIntoView = () => {
        try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch { /* ignore */ }
        select();
      };
      bringIntoView();
      // Teclado ainda animando/abertura atrasada: confere de novo.
      window.setTimeout(bringIntoView, 350);
    }, 350);
  };

  const reselectLacuna = (el: HTMLTextAreaElement | HTMLInputElement, value: string) => {
    const start = value.indexOf('___');
    window.setTimeout(() => {
      try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch { /* ignore */ }
      if (start >= 0) {
        try { el.setSelectionRange(start, start + 3); } catch { /* ignore */ }
      }
    }, 300);
  };

  const applyTemplate = (tpl: (typeof CRIAR_TEMPLATES)[number]) => {
    setActiveTemplateId(tpl.id);
    setChType(tpl.kind);
    if (tpl.kind === 'prefere') {
      // Modelo "Você prefere ___ ou ___?" vira Opção A / Opção B
      const body = tpl.template.replace(/^.*?prefere\s+/i, '').replace(/\?+\s*$/, '');
      const parts = body.split(/\s+ou\s+/i);
      const a = (parts[0] || tpl.template).trim();
      const b = (parts.slice(1).join(' ou ') || '___').trim();
      setChOptionA(a);
      setChOptionB(b);
      setFillHint('Modelo aplicado: complete as lacunas ___ das duas opções.');
      focusLacuna(optionARef.current, a);
      return;
    }
    setChText(tpl.template);
    setFillHint('Modelo aplicado: a lacuna ___ já está destacada, é só completar.');
    focusLacuna(textRef.current, tpl.template);
  };

  const variarCartaExistente = () => {
    // Carta pronta do baralho geral (sem solo/distância/formação, que têm
    // contexto próprio). Se o tipo atual é de carta, varia dentro dele.
    const deckKinds: CustomGameKind[] = ['verdade', 'desafio', 'eu_nunca', 'garrafa'];
    const pool = INITIAL_CHALLENGES.filter(
      (c) => !c.formationTag && (!deckKinds.includes(chType) || c.type === chType)
    );
    if (pool.length === 0) return;
    let card = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && card.id === lastVariedIdRef.current) {
      card = pool[(pool.indexOf(card) + 1) % pool.length];
    }
    lastVariedIdRef.current = card.id;
    setActiveTemplateId(null);
    setChType(card.type);
    setChMode(card.mode);
    setChLevel(card.level);
    setChPoints(card.points);
    setChTime(card.timeSeconds);
    setChText(card.text);
    setFillHint('Carta pronta carregada: mude o que quiser e salve como sua. Toque de novo para sortear outra.');
    focusLacuna(textRef.current, card.text);
  };

  // Form Posição
  const [posTitle, setPosTitle] = useState('');
  const [posSubtitle, setPosSubtitle] = useState('');
  const [posCategory, setPosCategory] = useState<Position['category']>('classicas');
  const [posComplexity, setPosComplexity] = useState<Position['complexity']>('Iniciante');
  const [posLocation, setPosLocation] = useState<Position['location']>('Cama');
  const [posInstructions, setPosInstructions] = useState('');
  const [posComfortTip, setPosComfortTip] = useState('');
  const [posPhotoUrl, setPosPhotoUrl] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  if (!isOpen) return null;

  const handleSubmitChallenge = (e: React.FormEvent) => {
    e.preventDefault();

    // Lacuna de modelo não pode ir pro baralho sem completar
    const hasLacuna =
      chType === 'prefere'
        ? chOptionA.includes('___') || chOptionB.includes('___')
        : chText.includes('___');
    if (hasLacuna) {
      setFillHint('Falta completar a lacuna ___ destacada antes de salvar.');
      if (chType === 'prefere') {
        focusLacuna(
          chOptionA.includes('___') ? optionARef.current : optionBRef.current,
          chOptionA.includes('___') ? chOptionA : chOptionB
        );
      } else {
        focusLacuna(textRef.current, chText);
      }
      return;
    }

    if (chType === 'prefere') {
      if (!chOptionA.trim() || !chOptionB.trim()) return;
      onAddPrefere?.({
        id: 'custom-pref-' + Date.now(),
        mode: chMode,
        optionA: chOptionA.trim(),
        optionB: chOptionB.trim(),
        points: clampCustomPoints(chPoints, 20)
      });
      setChOptionA('');
      setChOptionB('');
      onNotify?.('Dilema "Você Prefere?" salvo e adicionado ao baralho! (pontos nas 3 primeiras criações do dia)');
      onClose();
      return;
    }

    if (!chText.trim()) return;

    if (chType === 'mais_provavel') {
      onAddMaisProvavel?.({
        id: 'custom-mp-' + Date.now(),
        mode: chMode,
        text: chText.trim(),
        points: clampCustomPoints(chPoints, 20)
      });
      setChText('');
      onNotify?.('Pergunta de "Mais Provável" salva no baralho! (pontos nas 3 primeiras criações do dia)');
      onClose();
      return;
    }

    const newChallenge: Challenge = {
      id: 'custom-ch-' + Date.now(),
      type: chType,
      mode: chMode,
      level: chLevel,
      text: chText.trim(),
      points: clampCustomPoints(chPoints, 40),
      timeSeconds: chTime ? Number(chTime) : undefined,
      refusalOption: 'Beber 1 gole ou pagar prenda' };

    onAddChallenge(newChallenge);
    setChText('');
    onNotify?.('Pergunta/desafio personalizado salvo no baralho! (pontos nas 3 primeiras criações do dia)');
    onClose();
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingPhoto(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setPosPhotoUrl(compressed);
    } catch {
      onNotify?.('Não foi possível carregar essa imagem. Tente outra foto.');
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSubmitPosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posTitle.trim()) return;

    const newPosition: Position = {
      id: 'custom-pos-' + Date.now(),
      title: posTitle.trim(),
      subtitle: posSubtitle.trim() || 'Posição personalizada do casal/grupo',
      category: posCategory,
      complexity: posComplexity,
      intensity: 'Média',
      location: posLocation,
      focus: 'Conexão Personalizada',
      rating: 5,
      illustrationUrl: posPhotoUrl || '/assets/art/art-lotus.webp',
      description: posSubtitle.trim() || 'Criada sob medida para a noite de vocês.',
      instructions: posInstructions
        ? posInstructions.split('\n').filter((l) => l.trim().length > 0)
        : ['Ajustem o ritmo e a respiração confortavelmente juntos.'],
      comfortTip: posComfortTip.trim() || 'Usem travesseiros de apoio para não cansar as articulações.',
      isVip: false
    };

    onAddPosition(newPosition);
    setPosTitle('');
    setPosSubtitle('');
    setPosInstructions('');
    setPosComfortTip('');
    setPosPhotoUrl(null);
    onNotify?.('Posição personalizada criada e adicionada ao catálogo! (pontos nas 3 primeiras criações do dia)');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn"> <div className="card-pergaminho w-full max-w-md md:max-w-lg p-5 border-2 border-[#E9C987] relative max-h-[92dvh] overflow-y-auto space-y-4"> {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center text-[#6D3542] hover:text-[#6D1629] rounded-full transition" aria-label="Fechar criar conteúdo" > <X className="w-5 h-5" /> </button> <div className="text-center border-b border-[#E9C987]/30 pb-3"> <div className="w-12 h-12 mx-auto rounded-full bg-[#6D1629] text-white flex items-center justify-center shadow-md mb-2"> <PlusCircle className="w-6 h-6 text-[#F3D9A0]" /> </div> <h2 className="font-cinzel text-lg font-bold text-[#38101C]"> CRIAR MEU PRÓPRIO CONTEÚDO
          </h2> <p className="text-xs text-[#6D3542] font-serif"> Cadastre desafios, perguntas ou posições exclusivas para a sua partida
          </p> </div>
        <ComoJogarBox
          id="criar"
          title="Criar meu conteúdo"
          steps={[
            'Toque num modelo e complete a lacuna, ou escreva do zero.',
            'A carta entra no baralho do modo escolhido e pode sair já na próxima rodada.',
            'Grátis cria 3 itens; VIP cria sem limite. Fica neste aparelho — backup no Clube.',
          ]}
        />
        {/* Abas Alternar entre Desafio e Posição */}
        {reachedFreeLimit ? (
          <div className="bg-[#FBF4E4] border border-[#E9C987] rounded-2xl p-4 text-center space-y-3"> <div className="w-10 h-10 mx-auto rounded-full bg-[#6D1629] text-[#F3D9A0] flex items-center justify-center"> <Lock className="w-5 h-5" /> </div> <h3 className="font-cinzel font-bold text-sm text-[#38101C]"> LIMITE DE 3 CRIAÇÕES GRÁTIS ATINGIDO
            </h3> <p className="text-xs text-[#6D3542] font-serif leading-relaxed"> No plano gratuito você já criou {customCount} itens personalizados. Assine o VIP Vitalício para criar desafios e posições ilimitadas!
            </p> <button
              type="button" onClick={() => {
                onClose();
                onOpenVipModal?.();
              }}
              className="w-full min-h-[44px] py-2.5 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-[#F3D9A0] font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 transition" > Desbloquear Criações Ilimitadas no VIP
            </button> </div> ) : (
        <> <div className="grid grid-cols-2 gap-2 bg-[#1D050B] p-1.5 rounded-xl border border-[#E9C987]/40 text-xs font-cinzel"> <button
            type="button" onClick={() => setActiveTab('desafio')}
            className={`min-h-[44px] py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'desafio' ? 'bg-[#6D1629] text-[#F3D9A0] shadow' : 'text-[#FDF1EC]/70 hover:text-white' }`}
          > <Flame className="w-3.5 h-3.5" /> Verdade / Desafio
          </button> <button
            type="button" onClick={() => setActiveTab('posicao')}
            className={`min-h-[44px] py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'posicao' ? 'bg-[#6D1629] text-[#F3D9A0] shadow' : 'text-[#FDF1EC]/70 hover:text-white' }`}
          > <BookOpen className="w-3.5 h-3.5" /> Posição Íntima
          </button> </div> {/* Formulário de Desafio */}
        {activeTab === 'desafio' && (
          <form onSubmit={handleSubmitChallenge} className="space-y-3 text-xs text-[#38101C]">
            {/* Aviso claro: onde a carta criada vai parar */}
            <div className="bg-[#1D050B] border border-[#E9C987]/50 rounded-xl px-3 py-2.5 flex items-start gap-2">
              <Layers className="w-4 h-4 text-[#F3D9A0] shrink-0 mt-0.5" />
              <p className="text-[11px] text-[#FDF1EC]/90 font-serif leading-snug">
                Sua carta entra no baralho do <strong className="text-[#F3D9A0]">Verdade ou Desafio/Garrafa</strong> (ou do minijogo escolhido: Eu Nunca, Mais Provável, Prefere) e pode sair já na próxima rodada.
              </p>
            </div>

            {/* Modelos de 1 toque */}
            <div>
              <label className="block font-bold text-[#6D3542] mb-1.5 font-cinzel">
                Comece de um modelo (1 toque e complete a lacuna):
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {CRIAR_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    aria-pressed={activeTemplateId === tpl.id}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left transition ${
                      activeTemplateId === tpl.id
                        ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987] shadow'
                        : 'bg-[#FFFAF0] text-[#38101C] border-[#E9C987]/50 hover:border-[#E9C987]'
                    }`}
                  >
                    <span className="block text-[11px] font-bold leading-tight">{tpl.label}</span>
                    <span className={`block text-[9px] font-cinzel mt-0.5 ${activeTemplateId === tpl.id ? 'text-[#F3D9A0]/80' : 'text-[#6D3542]'}`}>
                      {KIND_LABEL[tpl.kind]}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={variarCartaExistente}
                className="w-full min-h-[44px] mt-1.5 px-3 py-2 bg-[#F2E4CA] hover:bg-[#EAD9B8] border border-[#E9C987]/60 text-[#6D1629] font-cinzel font-bold text-[11px] rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Shuffle className="w-4 h-4" /> Variar uma carta existente
              </button>
              {fillHint && (
                <p role="status" className="mt-1.5 text-[11px] font-sans font-semibold text-[#6D1629] bg-[#FBF4E4] border border-[#E9C987]/60 rounded-lg px-2.5 py-2">
                  {fillHint}
                </p>
              )}
            </div>

            <div> <label className="block font-bold text-[#6D3542] mb-1 font-cinzel"> Minijogo / Tipo da Carta:
              </label> <div className="grid grid-cols-3 gap-1.5"> {[
                  { id: 'verdade', label: ' Verdade' },
                  { id: 'desafio', label: ' Desafio' },
                  { id: 'eu_nunca', label: ' Eu Nunca' },
                  { id: 'garrafa', label: ' Garrafa' },
                  { id: 'mais_provavel', label: ' Mais Provável' },
                  { id: 'prefere', label: ' Prefere?' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button" onClick={() => setChType(opt.id as CustomGameKind)}
                    className={`min-h-[44px] py-1.5 px-1.5 rounded-lg font-bold border text-[11px] transition ${
                      chType === opt.id
                        ? 'bg-[#6D1629] text-[#F3D9A0] border-[#E9C987]' : 'bg-[#FFFAF0] text-[#38101C] border-[#E9C987]/40' }`}
                  > {opt.label}
                  </button> ))}
              </div> </div> <div className="grid grid-cols-2 gap-2"> <div> <label className="block font-bold text-[#6D3542] mb-1">Clima / Modo:</label> <select
                  value={chMode}
                  onChange={(e) => setChMode(e.target.value as GameMode)}
                  className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" > <option value="amigos">Amigos (Leve)</option> <option value="esquenta">Esquenta</option> <option value="kama">Kama (+18)</option> </select> </div> <div> <label className="block font-bold text-[#6D3542] mb-1">Nível de Ousadia:</label> <select
                  value={chLevel}
                  onChange={(e) => setChLevel(Number(e.target.value) as 1 | 2 | 3)}
                  className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" > <option value={1}>Nível 1 (Leve)</option> <option value={2}>Nível 2 (Médio)</option> <option value={3}>Nível 3 (Picante)</option> </select> </div> </div> {chType === 'prefere' ? (
              <div className="space-y-2"> <div> <label className="block font-bold text-[#6D3542] mb-1 font-cinzel"> Opção A:
                  </label> <input
                    ref={optionARef}
                    type="text" value={chOptionA}
                    autoCorrect="off" autoCapitalize="off" autoComplete="off" spellCheck={false}
                    onFocus={(e) => reselectLacuna(e.currentTarget, chOptionA)}
                    onChange={(e) => { setChOptionA(e.target.value); setActiveTemplateId(null); }}
                    placeholder="Ex: Passar a noite vendado(a)..." className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px] text-[#38101C]" required
                  /> </div> <div> <label className="block font-bold text-[#6D3542] mb-1 font-cinzel"> Opção B:
                  </label> <input
                    ref={optionBRef}
                    type="text" value={chOptionB}
                    autoCorrect="off" autoCapitalize="off" autoComplete="off" spellCheck={false}
                    onFocus={(e) => reselectLacuna(e.currentTarget, chOptionB)}
                    onChange={(e) => { setChOptionB(e.target.value); setActiveTemplateId(null); }}
                    placeholder="Ex: Ter total controle da noite..." className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px] text-[#38101C]" required
                  /> </div> </div> ) : (
              <div> <label className="block font-bold text-[#6D3542] mb-1 font-cinzel"> Texto da Pergunta / Desafio:
                </label> <textarea
                  ref={textRef}
                  value={chText}
                  autoCorrect="off" autoCapitalize="off" autoComplete="off" spellCheck={false}
                  onFocus={(e) => reselectLacuna(e.currentTarget, chText)}
                  onChange={(e) => { setChText(e.target.value); setActiveTemplateId(null); }}
                  rows={3}
                  placeholder={
                    chType === 'eu_nunca' ? 'Ex: Eu nunca mandei mensagem para a pessoa errada...' : chType === 'mais_provavel' ? 'Ex: Quem é mais provável de esquecer onde deixou a roupa?' : 'Ex: Sussurre no ouvido de Pessoa B a sua fantasia mais secreta...' }
                  className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2.5 text-xs min-h-[44px] text-[#38101C] focus:ring-1 focus:ring-[#6D1629]" required
                /> <span className="text-[10px] text-[#6D3542]/80 block"> Dica: Use <strong>Pessoa A</strong> para quem faz e <strong>Pessoa B</strong> para quem recebe.
                </span> </div> )}

            <div className="grid grid-cols-2 gap-2"> <div> <label className="block font-bold text-[#6D3542] mb-1">Pontos ao Cumprir:</label> <input
                  type="number" value={chPoints}
                  onChange={(e) => setChPoints(Number(e.target.value))}
                  className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" min={10}
                  max={200}
                /> </div> <div> <label className="block font-bold text-[#6D3542] mb-1">Tempo (segundos, opcional):</label> <input
                  type="number" value={chTime || ''}
                  onChange={(e) => setChTime(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Ex: 30" className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" /> </div> </div> <button
              type="submit" className="w-full min-h-[44px] py-3 bg-gradient-to-r from-[#6D1629] to-[#B2334D] text-white font-cinzel font-bold text-xs rounded-xl shadow-md transition hover:brightness-110 mt-2" > Salvar Desafio no Baralho
            </button> </form> )}

        {/* Formulário de Posição */}
        {activeTab === 'posicao' && (
          <form onSubmit={handleSubmitPosition} className="space-y-3 text-xs text-[#38101C]"> <div> <label className="block font-bold text-[#6D3542] mb-1 font-cinzel"> Nome da Posição:
              </label> <input
                type="text" value={posTitle}
                onChange={(e) => setPosTitle(e.target.value)}
                placeholder="Ex: Dança do Fogo, O Laço Secreto..." className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2.5 text-xs min-h-[44px] text-[#38101C]" required
              /> </div> <div> <label className="block font-bold text-[#6D3542] mb-1">Subtítulo / Foco:</label> <input
                type="text" value={posSubtitle}
                onChange={(e) => setPosSubtitle(e.target.value)}
                placeholder="Ex: Foco em intimidade máxima e beijos no pescoço" className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" /> </div> <div className="grid grid-cols-2 gap-2"> <div> <label className="block font-bold text-[#6D3542] mb-1">Categoria:</label> <select
                  value={posCategory}
                  onChange={(e) => setPosCategory(e.target.value as Position['category'])}
                  className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" > <option value="classicas">Clássicas</option> <option value="controle">Controle</option> <option value="profundidade">Profundidade</option> <option value="acrobaticas">Acrobáticas</option> <option value="oral">Oral</option> <option value="menage">Ménage</option> <option value="swing">Swing</option> <option value="lgbtqia">LGBTQIA+</option> </select> </div> <div> <label className="block font-bold text-[#6D3542] mb-1">Local Sugerido:</label> <select
                  value={posLocation}
                  onChange={(e) => setPosLocation(e.target.value as Position['location'])}
                  className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" > <option value="Cama">Cama</option> <option value="Sofá">Sofá</option> <option value="Chão / Tapete">Chão / Tapete</option> <option value="Em Pé">Em Pé</option> <option value="Chuveiro">Chuveiro</option> </select> </div> </div> <div> <label className="block font-bold text-[#6D3542] mb-1">Instruções Passo a Passo (1 por linha):</label> <textarea
                value={posInstructions}
                onChange={(e) => setPosInstructions(e.target.value)}
                rows={3}
                placeholder="1. Deitem-se de frente...&#10;2. Entrelacem as pernas...&#10;3. Mantenham o ritmo lento..." className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px] text-[#38101C]" /> </div> <div> <label className="block font-bold text-[#6D3542] mb-1">Dica de Conforto:</label> <input
                type="text" value={posComfortTip}
                onChange={(e) => setPosComfortTip(e.target.value)}
                placeholder="Ex: Coloque uma almofada sob o quadril..." className="w-full bg-[#FFFAF0] border border-[#E9C987]/60 rounded-lg p-2 text-xs min-h-[44px]" /> </div> <div> <label className="block font-bold text-[#6D3542] mb-1 font-cinzel"> Foto da Posição (Opcional • salva só no seu aparelho):
              </label> {posPhotoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-[#E9C987]/60 bg-[#150104]"> <img
                    src={posPhotoUrl}
                    alt="Prévia da posição" className="w-full h-36 object-cover" /> <button
                    type="button" onClick={() => setPosPhotoUrl(null)}
                    className="absolute top-2 right-2 bg-black/75 text-white p-1.5 rounded-full hover:bg-red-700 transition" aria-label="Remover foto" > <Trash2 className="w-3.5 h-3.5" /> </button> </div> ) : (
                <label className="flex items-center justify-center gap-2 min-h-[44px] py-2.5 px-3 bg-[#FFFAF0] hover:bg-[#F5ECD7] border border-dashed border-[#E9C987] rounded-xl cursor-pointer text-xs font-bold text-[#6D1629] transition"> <Camera className="w-4 h-4" /> <span>{isProcessingPhoto ? 'Processando foto...' : 'Enviar Foto da Galeria / Câmera'}</span> <input
                    type="file" accept="image/*" onChange={handlePhotoChange}
                    className="hidden" /> </label> )}
            </div> <button
              type="submit" className="w-full min-h-[44px] py-3 bg-gradient-to-r from-[#E9C987] to-[#B98A3E] text-[#1D050B] font-cinzel font-bold text-xs rounded-xl shadow-md transition hover:brightness-110 mt-2" > Salvar Posição no Catálogo
            </button> </form> )}
        </> )}
      </div> </div> );
};
