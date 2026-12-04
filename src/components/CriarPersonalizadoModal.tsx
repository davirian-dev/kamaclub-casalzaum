import React, { useState } from 'react';
import { Challenge, Position, GameMode, MostLikelyCard, PrefereCard } from '../types';
import { PlusCircle, X, BookOpen, Flame, Lock, Camera, Trash2 } from 'lucide-react';

type CustomGameKind =
  | 'verdade'
  | 'desafio'
  | 'eu_nunca'
  | 'garrafa'
  | 'mais_provavel'
  | 'prefere';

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

    if (chType === 'prefere') {
      if (!chOptionA.trim() || !chOptionB.trim()) return;
      onAddPrefere?.({
        id: 'custom-pref-' + Date.now(),
        mode: chMode,
        optionA: chOptionA.trim(),
        optionB: chOptionB.trim(),
        points: Number(chPoints) || 20
      });
      setChOptionA('');
      setChOptionB('');
      onNotify?.('Dilema "Você Prefere?" salvo e adicionado ao baralho! (+30 pts)');
      onClose();
      return;
    }

    if (!chText.trim()) return;

    if (chType === 'mais_provavel') {
      onAddMaisProvavel?.({
        id: 'custom-mp-' + Date.now(),
        mode: chMode,
        text: chText.trim(),
        points: Number(chPoints) || 20
      });
      setChText('');
      onNotify?.('Pergunta de "Mais Provável" salva no baralho! (+30 pts)');
      onClose();
      return;
    }

    const newChallenge: Challenge = {
      id: 'custom-ch-' + Date.now(),
      type: chType,
      mode: chMode,
      level: chLevel,
      text: chText.trim(),
      points: Number(chPoints) || 40,
      timeSeconds: chTime ? Number(chTime) : undefined,
      refusalOption: 'Beber 1 gole ou pagar prenda'
    };

    onAddChallenge(newChallenge);
    setChText('');
    onNotify?.('Pergunta/desafio personalizado salvo no baralho! (+30 pts)');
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
    onNotify?.('Posição personalizada criada e adicionada ao catálogo! (+40 pts)');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fadeIn">
      <div className="card-pergaminho w-full max-w-md p-5 border-2 border-[#D4AF37] relative max-h-[92vh] overflow-y-auto space-y-4">
        {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-[#5C2B1D] hover:text-[#8A0E26] p-1 rounded-full transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center border-b border-[#D4AF37]/30 pb-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#8A0E26] text-white flex items-center justify-center shadow-md mb-2">
            <PlusCircle className="w-6 h-6 text-[#FFDF78]" />
          </div>
          <h2 className="font-cinzel text-lg font-bold text-[#2E0B12]">
            CRIAR MEU PRÓPRIO CONTEÚDO
          </h2>
          <p className="text-xs text-[#5C2B1D] font-serif">
            Cadastre desafios, perguntas ou posições exclusivas para a sua partida
          </p>
        </div>

        {/* Abas Alternar entre Desafio e Posição */}
        {reachedFreeLimit ? (
          <div className="bg-[#FAF2DF] border border-[#D4AF37] rounded-2xl p-4 text-center space-y-3">
            <div className="w-10 h-10 mx-auto rounded-full bg-[#8A0E26] text-[#FFDF78] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-cinzel font-bold text-sm text-[#2E0B12]">
              LIMITE DE 3 CRIAÇÕES GRÁTIS ATINGIDO
            </h3>
            <p className="text-xs text-[#5C2B1D] font-serif leading-relaxed">
              No plano gratuito você já criou {customCount} itens personalizados. Assine o VIP Vitalício para criar desafios e posições ilimitadas!
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVipModal?.();
              }}
              className="w-full py-2.5 bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-[#FFDF78] font-cinzel font-bold text-xs rounded-xl shadow hover:brightness-110 transition"
            >
              Desbloquear Criações Ilimitadas no VIP
            </button>
          </div>
        ) : (
        <>
        <div className="grid grid-cols-2 gap-2 bg-[#1C0307] p-1.5 rounded-xl border border-[#D4AF37]/40 text-xs font-cinzel">
          <button
            type="button"
            onClick={() => setActiveTab('desafio')}
            className={`py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'desafio'
                ? 'bg-[#8A0E26] text-[#FFDF78] shadow'
                : 'text-[#F6EAD2]/70 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" /> Verdade / Desafio
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('posicao')}
            className={`py-2 rounded-lg font-bold transition flex items-center justify-center gap-1.5 ${
              activeTab === 'posicao'
                ? 'bg-[#8A0E26] text-[#FFDF78] shadow'
                : 'text-[#F6EAD2]/70 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Posição Íntima
          </button>
        </div>

        {/* Formulário de Desafio */}
        {activeTab === 'desafio' && (
          <form onSubmit={handleSubmitChallenge} className="space-y-3 text-xs text-[#2E0B12]">
            <div>
              <label className="block font-bold text-[#5C2B1D] mb-1 font-cinzel">
                Minijogo / Tipo da Carta:
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'verdade', label: '😇 Verdade' },
                  { id: 'desafio', label: '🔥 Desafio' },
                  { id: 'eu_nunca', label: '🤫 Eu Nunca' },
                  { id: 'garrafa', label: '🍾 Garrafa' },
                  { id: 'mais_provavel', label: '👉 Mais Provável' },
                  { id: 'prefere', label: '⚖️ Prefere?' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChType(opt.id as CustomGameKind)}
                    className={`py-1.5 px-1.5 rounded-lg font-bold border text-[11px] transition ${
                      chType === opt.id
                        ? 'bg-[#8A0E26] text-[#FFDF78] border-[#D4AF37]'
                        : 'bg-[#FCF8EE] text-[#2E0B12] border-[#D4AF37]/40'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1">Clima / Modo:</label>
                <select
                  value={chMode}
                  onChange={(e) => setChMode(e.target.value as GameMode)}
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
                >
                  <option value="amigos">Amigos (Leve)</option>
                  <option value="esquenta">Esquenta</option>
                  <option value="kama">Kama (+18)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1">Nível de Ousadia:</label>
                <select
                  value={chLevel}
                  onChange={(e) => setChLevel(Number(e.target.value) as 1 | 2 | 3)}
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
                >
                  <option value={1}>Nível 1 (Leve)</option>
                  <option value={2}>Nível 2 (Médio)</option>
                  <option value={3}>Nível 3 (Picante)</option>
                </select>
              </div>
            </div>

            {chType === 'prefere' ? (
              <div className="space-y-2">
                <div>
                  <label className="block font-bold text-[#5C2B1D] mb-1 font-cinzel">
                    Opção A:
                  </label>
                  <input
                    type="text"
                    value={chOptionA}
                    onChange={(e) => setChOptionA(e.target.value)}
                    placeholder="Ex: Passar a noite vendado(a)..."
                    className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs text-[#2E0B12]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#5C2B1D] mb-1 font-cinzel">
                    Opção B:
                  </label>
                  <input
                    type="text"
                    value={chOptionB}
                    onChange={(e) => setChOptionB(e.target.value)}
                    placeholder="Ex: Ter total controle da noite..."
                    className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs text-[#2E0B12]"
                    required
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1 font-cinzel">
                  Texto da Pergunta / Desafio:
                </label>
                <textarea
                  value={chText}
                  onChange={(e) => setChText(e.target.value)}
                  rows={3}
                  placeholder={
                    chType === 'eu_nunca'
                      ? 'Ex: Eu nunca mandei mensagem para a pessoa errada...'
                      : chType === 'mais_provavel'
                      ? 'Ex: Quem é mais provável de esquecer onde deixou a roupa?'
                      : 'Ex: Sussurre no ouvido de Pessoa B a sua fantasia mais secreta...'
                  }
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2.5 text-xs text-[#2E0B12] focus:ring-1 focus:ring-[#8A0E26]"
                  required
                />
                <span className="text-[10px] text-[#5C2B1D]/80 block">
                  Dica: Use <strong>Pessoa A</strong> para quem faz e <strong>Pessoa B</strong> para quem recebe.
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1">Pontos ao Cumprir:</label>
                <input
                  type="number"
                  value={chPoints}
                  onChange={(e) => setChPoints(Number(e.target.value))}
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
                  min={10}
                  max={200}
                />
              </div>

              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1">Tempo (segundos, opcional):</label>
                <input
                  type="number"
                  value={chTime || ''}
                  onChange={(e) => setChTime(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder="Ex: 30"
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-[#8A0E26] to-[#B5173B] text-white font-cinzel font-bold text-xs rounded-xl shadow-md transition hover:brightness-110 mt-2"
            >
              Salvar Desafio no Baralho
            </button>
          </form>
        )}

        {/* Formulário de Posição */}
        {activeTab === 'posicao' && (
          <form onSubmit={handleSubmitPosition} className="space-y-3 text-xs text-[#2E0B12]">
            <div>
              <label className="block font-bold text-[#5C2B1D] mb-1 font-cinzel">
                Nome da Posição:
              </label>
              <input
                type="text"
                value={posTitle}
                onChange={(e) => setPosTitle(e.target.value)}
                placeholder="Ex: Dança do Fogo, O Laço Secreto..."
                className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2.5 text-xs text-[#2E0B12]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#5C2B1D] mb-1">Subtítulo / Foco:</label>
              <input
                type="text"
                value={posSubtitle}
                onChange={(e) => setPosSubtitle(e.target.value)}
                placeholder="Ex: Foco em intimidade máxima e beijos no pescoço"
                className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1">Categoria:</label>
                <select
                  value={posCategory}
                  onChange={(e) => setPosCategory(e.target.value as Position['category'])}
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
                >
                  <option value="classicas">Clássicas</option>
                  <option value="controle">Controle</option>
                  <option value="profundidade">Profundidade</option>
                  <option value="acrobaticas">Acrobáticas</option>
                  <option value="oral">Oral</option>
                  <option value="menage">Ménage</option>
                  <option value="swing">Swing</option>
                  <option value="lgbtqia">LGBTQIA+</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#5C2B1D] mb-1">Local Sugerido:</label>
                <select
                  value={posLocation}
                  onChange={(e) => setPosLocation(e.target.value as Position['location'])}
                  className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
                >
                  <option value="Cama">Cama</option>
                  <option value="Sofá">Sofá</option>
                  <option value="Chão / Tapete">Chão / Tapete</option>
                  <option value="Em Pé">Em Pé</option>
                  <option value="Chuveiro">Chuveiro</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#5C2B1D] mb-1">Instruções Passo a Passo (1 por linha):</label>
              <textarea
                value={posInstructions}
                onChange={(e) => setPosInstructions(e.target.value)}
                rows={3}
                placeholder="1. Deitem-se de frente...&#10;2. Entrelacem as pernas...&#10;3. Mantenham o ritmo lento..."
                className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs text-[#2E0B12]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#5C2B1D] mb-1">Dica de Conforto:</label>
              <input
                type="text"
                value={posComfortTip}
                onChange={(e) => setPosComfortTip(e.target.value)}
                placeholder="Ex: Coloque uma almofada sob o quadril..."
                className="w-full bg-[#FCF8EE] border border-[#D4AF37]/60 rounded-lg p-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-bold text-[#5C2B1D] mb-1 font-cinzel">
                Foto da Posição (Opcional • salva só no seu aparelho):
              </label>
              {posPhotoUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-[#D4AF37]/60 bg-[#150104]">
                  <img
                    src={posPhotoUrl}
                    alt="Prévia da posição"
                    className="w-full h-36 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPosPhotoUrl(null)}
                    className="absolute top-2 right-2 bg-black/75 text-white p-1.5 rounded-full hover:bg-red-700 transition"
                    aria-label="Remover foto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#FCF8EE] hover:bg-[#F5ECD7] border border-dashed border-[#D4AF37] rounded-xl cursor-pointer text-xs font-bold text-[#8A0E26] transition">
                  <Camera className="w-4 h-4" />
                  <span>{isProcessingPhoto ? 'Processando foto...' : 'Enviar Foto da Galeria / Câmera'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-[#D4AF37] to-[#AA8010] text-[#1F0307] font-cinzel font-bold text-xs rounded-xl shadow-md transition hover:brightness-110 mt-2"
            >
              Salvar Posição no Catálogo
            </button>
          </form>
        )}
        </>
        )}
      </div>
    </div>
  );
};
