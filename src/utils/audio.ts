// Player de Música Sexy Lounge
// Combina arquivo de áudio real (MP3 de alta qualidade) com fallback sintetizado via Web Audio API

class SexyLoungeAudioPlayer {
  private audioElement: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private volume: number = 0.5; // 50%
  private gainNode: GainNode | null = null;
  private timer: number | null = null;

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

  // Toca um chime suave e aveludado de 2 notas quando o cronômetro chega a zero
  public playTimerChime() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.001, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.15, now + idx * 0.12 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.45);
      });
    } catch (e) {
      console.warn('Erro ao tocar chime do timer:', e);
    }
  }

  // Clique sutil para votos, escolhas e botões de jogo
  public playClick() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    } catch {
      // ignora
    }
  }

  // Som de giro desacelerando (Garrafa / Roleta de Nomes)
  public playSpin(durationSec = 2.4) {
    try {
      this.initContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const ticks = 18;
      for (let i = 0; i < ticks; i++) {
        const progress = i / (ticks - 1);
        const offset = durationSec * Math.pow(progress, 1.85);
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(680 - progress * 240, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.09, now + offset + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.055);
      }
    } catch {
      // ignora
    }
  }

  // Som de dados rolando na mesa
  public playDiceRoll() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const offsets = [0, 0.08, 0.17, 0.27, 0.39, 0.52, 0.67, 0.84];
      offsets.forEach((offset, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'square';
        const baseFreq = 260 + (idx % 3) * 95;
        osc.frequency.setValueAtTime(baseFreq, now + offset);
        osc.frequency.exponentialRampToValueAtTime(120, now + offset + 0.035);
        gain.gain.setValueAtTime(0.05, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
        const filter = this.ctx!.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now + offset);
        osc.connect(gain);
        gain.connect(filter);
        filter.connect(this.ctx!.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.045);
      });
    } catch {
      // ignora
    }
  }

  // Brilho dourado ao revelar carta ou resultado
  public playCardReveal() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.001, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.06 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.32);
      });
    } catch {
      // ignora
    }
  }

  // Acorde alegre ao concluir desafio / pontuar
  public playSuccessChime() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.001, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.32);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.36);
      });
    } catch {
      // ignora
    }
  }
}

export const audioPlayer = new SexyLoungeAudioPlayer();
