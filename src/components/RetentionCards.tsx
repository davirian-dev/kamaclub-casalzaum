import React from 'react';
import { Bell, BellOff, CalendarPlus, Flame, Heart, Play } from 'lucide-react';
import type { IdeaCard } from '../types';

// Etapa 2 (retenção): continuar de onde pararam, carta do dia em destaque
// na abertura e lembrete opt-in honesto. Visual vinho/dourado mantido.

interface ContinueCardProps {
  modeLabel: string;
  roundNumber: number;
  score: number;
  streak: number;
  dailyPending: boolean;
  onContinue: () => void;
  onOpenDaily: () => void;
}

export const ContinueCard: React.FC<ContinueCardProps> = ({
  modeLabel,
  roundNumber,
  score,
  streak,
  dailyPending,
  onContinue,
  onOpenDaily,
}) => (
  <section
    aria-label="Continuar de onde paramos"
    className="card-pergaminho p-4 mb-3.5 text-left space-y-2.5 border-2 border-[#E9C987]"
  >
    <div className="flex items-center justify-between gap-2">
      <h2 className="font-cinzel text-xs font-bold tracking-[0.18em] text-[#6D1629]">
        CONTINUAR DE ONDE PARAMOS
      </h2>
      {streak > 0 && (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6D1629] shrink-0">
          <Flame className="w-3.5 h-3.5" aria-hidden />
          {streak} {streak === 1 ? 'dia' : 'dias'}
        </span>
      )}
    </div>
    <p className="text-[13px] text-[#6D3542] font-serif leading-relaxed">
      Modo {modeLabel} · Rodada #{roundNumber} · {score} pts
      {dailyPending ? ' · carta do dia esperando vocês' : ' · carta do dia feita hoje ✓'}
    </p>
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={onContinue}
        className="min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow flex items-center justify-center gap-1.5"
      >
        <Play className="w-3.5 h-3.5" aria-hidden /> Continuar
      </button>
      <button
        type="button"
        onClick={onOpenDaily}
        className="min-h-[48px] py-2.5 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-xs font-cinzel font-bold transition"
      >
        {dailyPending ? 'Ver carta do dia' : 'Carta do dia ✓'}
      </button>
    </div>
  </section>
);

interface DailyStripProps {
  dailyIdea: IdeaCard;
  isDailyDone: boolean;
  streak: number;
  isFav: boolean;
  onOpenDaily: () => void;
  onToggleFav: () => void;
}

/** Carta do dia compacta na abertura (aba Jogar); a completa fica em O Clube. */
export const DailyStrip: React.FC<DailyStripProps> = ({
  dailyIdea,
  isDailyDone,
  streak,
  isFav,
  onOpenDaily,
  onToggleFav,
}) => (
  <section
    aria-label="Carta do dia"
    className="card-pergaminho px-4 py-3 mb-3.5 text-left flex items-center gap-3"
  >
    <button type="button" onClick={onOpenDaily} className="flex-1 min-w-0 text-left min-h-[48px]">
      <span className="block font-cinzel text-[10px] font-bold tracking-[0.22em] text-[#B98A3E]">
        CARTA DO DIA {isDailyDone ? '· FEITA ✓' : '· PENDENTE'}
        {streak > 0 ? ` · ${streak} ${streak === 1 ? 'dia' : 'dias'} de sequência` : ''}
      </span>
      <span className="block font-serif text-[15px] font-semibold text-[#38101C] leading-snug truncate">
        {dailyIdea.title}
      </span>
    </button>
    <button
      type="button"
      onClick={onToggleFav}
      aria-pressed={isFav}
      aria-label={isFav ? 'Desfavoritar carta do dia' : 'Favoritar carta do dia'}
      className="shrink-0 w-11 h-11 rounded-full bg-[#EEDCAE] border border-[#E9C987]/60 flex items-center justify-center text-[#6D1629]"
    >
      <Heart className="w-5 h-5" fill={isFav ? 'currentColor' : 'none'} aria-hidden />
    </button>
  </section>
);

interface ReminderCardProps {
  enabled: boolean;
  time: string;
  notifPermission: NotificationPermission | 'unsupported';
  onToggle: (next: boolean) => void;
  onTimeChange: (time: string) => void;
  onRequestNotification: () => void;
  onAddToCalendar: () => void;
}

export const ReminderCard: React.FC<ReminderCardProps> = ({
  enabled,
  time,
  notifPermission,
  onToggle,
  onTimeChange,
  onRequestNotification,
  onAddToCalendar,
}) => (
  <section
    aria-label="Lembrete da carta do dia"
    className="card-pergaminho p-4 mb-3.5 text-left space-y-2.5"
  >
    <div className="flex items-center justify-between gap-2">
      <h3 className="font-cinzel text-xs font-bold tracking-[0.18em] text-[#6D1629] flex items-center gap-1.5">
        {enabled ? <Bell className="w-4 h-4" aria-hidden /> : <BellOff className="w-4 h-4" aria-hidden />}
        LEMBRETE DO NOSSO MOMENTO
      </h3>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label="Ligar ou desligar o lembrete"
        onClick={() => onToggle(!enabled)}
        className={`shrink-0 min-h-[40px] px-3 rounded-full text-[11px] font-cinzel font-bold transition ${
          enabled
            ? 'bg-[#6D1629] text-[#F3D9A0]'
            : 'bg-[#EEDCAE] text-[#38101C] border border-[#E9C987]/60'
        }`}
      >
        {enabled ? 'Ligado' : 'Desligado'}
      </button>
    </div>

    <p className="text-[12px] text-[#6D3542] font-serif leading-relaxed">
      Um empurrãozinho discreto pra carta do dia não passar batida. Sem conta,
      sem servidor: a preferência fica só neste celular. Na navegação
      anônima/privada o lembrete morre ao fechar a janela — o do calendário continua.
    </p>

    {enabled && (
      <>
        <label className="flex items-center justify-between gap-3 text-[13px] font-serif text-[#38101C]">
          Horário do lembrete
          <input
            type="time"
            value={time}
            onChange={(e) => onTimeChange(e.target.value)}
            aria-label="Horário do lembrete"
            className="min-h-[44px] px-3 rounded-xl bg-[#FBF4E4] border border-[#E9C987] text-[#38101C] font-bold"
          />
        </label>
        <p className="text-[11px] text-[#6D3542]/90 font-serif leading-relaxed">
          Sendo honesto: o lembrete do app aparece <strong>ao abrir o app</strong>{' '}
          depois desse horário, se a carta estiver pendente — não é push com o
          app fechado. Pra ser avisado com o app fechado, adicione no
          calendário do celular (o aviso vem do próprio aparelho).
        </p>
        {notifPermission === 'default' && (
          <button
            type="button"
            onClick={onRequestNotification}
            className="w-full min-h-[48px] py-2.5 px-3 bg-[#EEDCAE] hover:bg-[#DEC79B] text-[#38101C] border border-[#E9C987]/60 rounded-xl text-xs font-cinzel font-bold transition"
          >
            Permitir notificação ao abrir o app
          </button>
        )}
        {notifPermission === 'granted' && (
          <p className="text-[11px] text-[#6D3542] font-serif">
            Notificação permitida: ao abrir o app depois do horário, avisamos
            também pela notificação do aparelho.
          </p>
        )}
        {notifPermission === 'unsupported' && (
          <p className="text-[11px] text-[#6D3542] font-serif">
            Neste navegador não há notificação do app (no iPhone/iPad ela só
            existe com o app adicionado à Tela de Início pelo Safari, iOS
            16.4+). O lembrete interno ao abrir o app e o do calendário
            funcionam do mesmo jeito.
          </p>
        )}
        {notifPermission === 'denied' && (
          <p className="text-[11px] text-[#6D3542] font-serif">
            Notificação bloqueada no navegador — o lembrete interno continua
            funcionando ao abrir o app.
          </p>
        )}
      </>
    )}

    <button
      type="button"
      onClick={onAddToCalendar}
      className="w-full min-h-[48px] py-2.5 px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-xs font-cinzel font-bold transition shadow flex items-center justify-center gap-1.5"
    >
      <CalendarPlus className="w-4 h-4" aria-hidden />
      Adicionar lembrete no calendário
    </button>
    <p className="text-[11px] text-[#6D3542]/80 font-serif">
      Baixa um arquivo .ics diário e discreto (“Nosso momento ♥”) pra importar
      no calendário — funciona no Android e no iPhone, mesmo com o app fechado.
      No iPhone, abra o arquivo baixado e toque em “Adicionar” no Calendário.
      Pra parar, apague o evento no calendário.
    </p>
  </section>
);

interface ReminderBannerProps {
  onOpenDaily: () => void;
  onDismiss: () => void;
}

export const ReminderBanner: React.FC<ReminderBannerProps> = ({ onOpenDaily, onDismiss }) => (
  <div
    role="status"
    className="card-pergaminho px-4 py-3 mb-3.5 text-left border-2 border-[#E9C987] flex items-center gap-3"
  >
    <Bell className="w-5 h-5 text-[#6D1629] shrink-0" aria-hidden />
    <p className="flex-1 text-[13px] font-serif text-[#38101C] leading-snug">
      Nosso momento ♥ — a carta de hoje ainda está esperando vocês.
    </p>
    <button
      type="button"
      onClick={onOpenDaily}
      className="shrink-0 min-h-[44px] px-3 bg-[#6D1629] hover:bg-[#9C2740] text-[#F3D9A0] rounded-xl text-[11px] font-cinzel font-bold transition"
    >
      Ver carta
    </button>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dispensar lembrete de hoje"
      className="shrink-0 w-11 h-11 text-[#6D3542] font-bold"
    >
      ✕
    </button>
  </div>
);
