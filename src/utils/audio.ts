// Player de Música Sexy Lounge
// Combina arquivo de áudio real (MP3 de alta qualidade) com fallback sintetizado via Web Audio API

// Som de toque (menu/botões) — pedido do Davi em 24/12/2026.
// PADRÃO DESLIGADO por discrição (+18): só toca se a pessoa ligar no menu
// do Header; a escolha persiste em localStorage. Gerado via WebAudio,
// sem arquivo de áudio e sem peso extra. Independente da música ambiente
// (que também nasce desligada e tem toggle próprio).
const TAP_SOUND_KEY = 'kama_tap_sound';

export function isTapSoundEnabled(): boolean {
  try {
    return localStorage.getItem(TAP_SOUND_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setTapSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(TAP_SOUND_KEY, String(on));
  } catch {
    // sem persistência: vale só nesta visita (playTap relê a chave)
  }
}

class SexyLoungeAudioPlayer {
  private audioElement: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private volume: number = 0.5; // 50%
  private gainNode: GainNode | null = null;
  private timer: number | null = null;
  private lastSfxAt: number = 0;

  private ensureAudioElement() {
    if (!this.audioElement && typeof window !== 'undefined') {
      try {
        this.audioElement = new Audio('/audio/sexy-lounge.mp3');
        this.audioElement.loop = true;
        this.audioElement.volume = this.volume;
        this.audioElement.preload = 'none';
      } catch (e) {
        console.warn('Audio element error:', e);
      }
    }
  }

  private initContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.gainNode = this.ctx.createGain();
        this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.gainNode.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Fallback: síntese de acordes de sintetizador aveludado caso o áudio falhe
  private playSensualChord(freqs: number[], duration: number) {
    if (!this.ctx || !this.gainNode || !this.isPlaying) return;

    freqs.forEach((freq) => {
      try {
        const osc = this.ctx!.createOscillator();
        const noteGain = this.ctx!.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);

        const now = this.ctx!.currentTime;
        noteGain.gain.setValueAtTime(0.001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.2, now + 0.8);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        const filter = this.ctx!.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);

        osc.connect(noteGain);
        noteGain.connect(filter);
        filter.connect(this.gainNode!);

        osc.start(now);
        osc.stop(now + duration + 0.5);
      } catch {
        // Ignora erros de oscilador
      }
    });
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start() {
    this.isPlaying = true;
    // iOS so libera audio a partir de gesto: criar/retomar o contexto
    // aqui (toque no botao de musica) destrava tambem o fallback e os
    // efeitos; sem isso o MP3 falha e o sintetizador nasce suspenso.
    this.initContext();
    this.ensureAudioElement();

    // Tentativa 1: Reproduzir arquivo MP3 nativo
    if (this.audioElement) {
      this.audioElement.currentTime = 0;
      this.audioElement.volume = this.volume;
      const playPromise = this.audioElement.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Reprodução iniciada com sucesso
          })
          .catch((err) => {
            console.warn('Erro ao tocar MP3, acionando fallback sintetizado:', err);
            this.startSynthesizer();
          });
        return;
      }
    }

    // Fallback sintetizado
    this.startSynthesizer();
  }

  private startSynthesizer() {
    this.initContext();
    const progressions = [
      [146.83, 220.00, 261.63, 329.63, 349.23], // Dm9
      [196.00, 246.94, 329.63, 392.00],         // G13
      [130.81, 196.00, 246.94, 329.63, 392.00], // Cmaj9
      [110.00, 164.81, 220.00, 261.63, 329.63], // Am9
    ];

    let step = 0;
    const loop = () => {
      if (!this.isPlaying) return;
      this.playSensualChord(progressions[step % progressions.length], 4.5);
      step++;
      this.timer = window.setTimeout(loop, 4000);
    };

    loop();
  }

  public stop() {
    this.isPlaying = false;
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private withReadyContext(fn: (ctx: AudioContext) => void) {
    this.lastSfxAt = Date.now();
    try {
      this.initContext();
      if (!this.ctx) return;
      const ctx = this.ctx;
      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => fn(ctx))
          .catch(() => {});
      } else {
        fn(ctx);
      }
    } catch {
      // ignora
    }
  }

  // Toca um chime suave e aveludado de 3 notas quando o cronômetro chega a zero
  public playTimerChime() {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.001, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.28, now + idx * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.46);
      });
    });
  }

  // Clique nítido para votos, escolhas e botões de jogo
  public playClick() {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.05);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    });
  }

  // Toque discreto de menu/botão: curtíssimo e bem baixinho (gain 0.035,
  // contra 0.22 do clique de jogo). Silencioso se o toggle estiver
  // desligado (padrão) e se um efeito de jogo acabou de tocar no mesmo
  // clique (sem som duplicado nos botões que já têm playClick etc.).
  public playTap() {
    if (!isTapSoundEnabled()) return;
    if (Date.now() - this.lastSfxAt < 250) return;
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    });
  }

  // Som de giro desacelerando (Garrafa / Roleta de Nomes)
  public playSpin(durationSec = 2.4) {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      const ticks = Math.max(10, Math.round(durationSec * 7.5));
      for (let i = 0; i < ticks; i++) {
        const progress = i / (ticks - 1);
        const offset = durationSec * Math.pow(progress, 1.8);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(720 - progress * 260, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.24, now + offset + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.06);
      }
    });
  }

  // Som de dados rolando na mesa
  public playDiceRoll() {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      const offsets = [0, 0.08, 0.17, 0.27, 0.39, 0.52, 0.67, 0.84];
      offsets.forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        const baseFreq = 280 + (idx % 3) * 105;
        osc.frequency.setValueAtTime(baseFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(130, now + offset + 0.04);
        gain.gain.setValueAtTime(0.18, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, now + offset);
        osc.connect(gain);
        gain.connect(filter);
        filter.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.05);
      });
    });
  }

  // Brilho dourado ao revelar carta ou resultado
  public playCardReveal() {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      [440, 554.37, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.001, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.26, now + idx * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.34);
      });
    });
  }

  // Acorde alegre ao concluir desafio / pontuar
  public playSuccessChime() {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.001, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.28, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.38);
      });
    });
  }

  // Som grave suave para recusa / beber gole
  public playDrinkAlert() {
    this.withReadyContext((ctx) => {
      const now = ctx.currentTime;
      [330, 246.94].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.24, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.28);
      });
    });
  }
}

export const audioPlayer = new SexyLoungeAudioPlayer();
