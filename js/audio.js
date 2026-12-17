

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.isMuted = false;
    this.bgmPlaying = false;
    this.bgmMode = 'STAGE';
    this.bgmStep = 0;
    this.bgmInterval = null;
    this._bgmNextNoteTime = 0;
    this.tempo = 135;
    this.bgmVolume = this._loadSavedNumber('cyber_classica_bgm_vol', 0.35);
    this.sfxVolume = this._loadSavedNumber('cyber_classica_sfx_vol', 0.80);
    

    this.isMobile = (typeof window !== 'undefined') && (
      (window.matchMedia && window.matchMedia('(pointer: coarse), (max-width: 1024px)').matches) ||
      ('ontouchstart' in window)
    );
    // Disable Web Speech TTS on mobile: Android/iOS speechSynthesis.cancel()/speak() blocks the main thread via OS IPC right on sector transitions & boss spawns!
    this.speechSynth = (!this.isMobile && typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis : null;
    this._cachedDeepVoice = null;
    if (this.speechSynth && typeof this.speechSynth.addEventListener === 'function') {
      const cacheVoice = () => {
        try {
          const voices = this.speechSynth.getVoices();
          if (voices && voices.length > 0) {
            this._cachedDeepVoice =
              voices.find(v => v.lang && v.lang.toLowerCase().startsWith('pt-br')) ||
              voices.find(v => v.lang && v.lang.toLowerCase().startsWith('pt')) ||
              voices[0];
          }
        } catch (_) {}
      };
      cacheVoice();
      this.speechSynth.addEventListener('voiceschanged', cacheVoice);
    }
    this._announceTimer = null;
    this._noiseBuffer = null;
    this._unlocked = false;
    this.homeAudio = null;
    this.homeAudioWanted = false;
    this.homeTargetVolume = Math.min(0.65, this.bgmVolume * 0.8);
    this.homeStartOffset = 14;
    this._homeFadeTimer = null;
    this._setupMobileUnlock();
  }

  _loadSavedNumber(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const n = parseFloat(raw);
        if (Number.isFinite(n)) return Math.max(0, Math.min(1, n));
      }
    } catch (_) {}
    return fallback;
  }

  setBgmVolume(val) {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    if (!Number.isFinite(clamped)) return;
    this.bgmVolume = clamped;
    this.homeTargetVolume = Math.min(0.65, clamped * 0.8);
    if (this.bgmGain) this.bgmGain.gain.value = clamped;
    if (this.homeAudio && !this.isMuted) this.homeAudio.volume = this.homeTargetVolume;
    try { localStorage.setItem('cyber_classica_bgm_vol', String(clamped)); } catch (_) {}
  }

  setSfxVolume(val) {
    const clamped = Math.max(0, Math.min(1, Number(val)));
    if (!Number.isFinite(clamped)) return;
    this.sfxVolume = clamped;
    if (this.sfxGain) this.sfxGain.gain.value = clamped;
    try { localStorage.setItem('cyber_classica_sfx_vol', String(clamped)); } catch (_) {}
  }

  _initHomeAudio() {
    if (this.homeAudio || typeof Audio === 'undefined') return this.homeAudio;
    try {
      const el = new Audio('Sound%20game.m4a');
      el.preload = 'metadata';
      el.playsInline = true;
      el.volume = this.isMuted ? 0 : this.homeTargetVolume;

      const seekToStart = () => {
        if (el.currentTime < this.homeStartOffset) {
          try { el.currentTime = this.homeStartOffset; } catch (e) {}
        }
      };

      el.addEventListener('loadedmetadata', seekToStart);
      el.addEventListener('canplay', seekToStart, { once: true });
      el.addEventListener('ended', () => {
        try { el.currentTime = this.homeStartOffset; } catch (e) {}
        if (this.homeAudioWanted && !this.isMuted) {
          el.play().catch(() => {});
        }
      });

      this.homeAudio = el;
    } catch (e) {
      console.warn('Não foi possível inicializar o áudio da Home:', e);
    }
    return this.homeAudio;
  }

  startHomeAmbient() {
    this.homeAudioWanted = true;
    if (this._homeFadeTimer) {
      clearInterval(this._homeFadeTimer);
      this._homeFadeTimer = null;
    }
    const el = this._initHomeAudio();
    if (!el) return;
    if (el.readyState >= 1 && el.currentTime < this.homeStartOffset) {
      try { el.currentTime = this.homeStartOffset; } catch (e) {}
    }
    el.volume = this.isMuted ? 0 : this.homeTargetVolume;
    if (!this.isMuted && el.paused) {
      el.play().catch(() => {});
    }
  }

  stopHomeAmbient(fadeMs = 450) {
    this.homeAudioWanted = false;
    if (this._homeFadeTimer) {
      clearInterval(this._homeFadeTimer);
      this._homeFadeTimer = null;
    }
    const el = this.homeAudio;
    if (!el) return;
    if (fadeMs <= 0 || el.paused) {
      el.pause();
      return;
    }
    const startVol = el.volume;
    const steps = 9;
    let count = 0;
    this._homeFadeTimer = setInterval(() => {
      count++;
      if (!this.homeAudio || this.homeAudioWanted) {
        clearInterval(this._homeFadeTimer);
        this._homeFadeTimer = null;
        return;
      }
      el.volume = Math.max(0, startVol * (1 - count / steps));
      if (count >= steps) {
        clearInterval(this._homeFadeTimer);
        this._homeFadeTimer = null;
        el.pause();
      }
    }, Math.max(20, Math.round(fadeMs / steps)));
  }

  _setupMobileUnlock() {
    if (typeof window === 'undefined') return;
    const unlockEvents = ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown'];
    const detachUnlock = () => {
      unlockEvents.forEach(evt => {
        window.removeEventListener(evt, onGesture, { capture: true });
      });
    };
    const onGesture = () => {
      this.unlock();
      if (this._unlocked && this.ctx && this.ctx.state === 'running' && (!this.homeAudioWanted || (this.homeAudio && !this.homeAudio.paused) || this.isMuted)) {
        detachUnlock();
      }
    };
    unlockEvents.forEach(evt => {
      window.addEventListener(evt, onGesture, { passive: true, capture: true });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.resume();
      }
    });
    window.addEventListener('pageshow', () => this.resume());
    window.addEventListener('focus', () => this.resume());
  }

  _configureAudioSession() {
    try {
      if (typeof navigator !== 'undefined' && 'audioSession' in navigator) {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) {}
  }

  init() {
    this._configureAudioSession();
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmVolume;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.masterGain);

      const sampleRate = this.ctx.sampleRate;
      this._noiseBuffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
      const noiseData = this._noiseBuffer.getChannelData(0);
      for (let i = 0; i < sampleRate; i++) {
        noiseData[i] = Math.random() * 2 - 1;
      }
    } catch (e) {
      console.warn("Web Audio não suportado ou bloqueado:", e);
    }
  }

  unlock() {
    this._configureAudioSession();
    if (!this.ctx) this.init();
    if (!this.ctx) return;

    if (this.ctx.state !== 'running') {
      try {
        this.ctx.resume().catch(() => {});
      } catch (e) {}
    }

    if (!this._unlocked || this.ctx.state !== 'running') {
      try {
        const silentBuf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(this.ctx.destination);
        src.start(0);
        if (this.ctx.state === 'running') {
          this._unlocked = true;
        }
      } catch (e) {}
    }

    if (this.homeAudioWanted && !this.isMuted) {
      const hs = (typeof document !== 'undefined') ? document.getElementById('home-screen') : null;
      if (!hs || hs.style.display !== 'none') {
        this.startHomeAmbient();
      }
    }
  }

  resume() {
    this._configureAudioSession();
    if (this.ctx && this.ctx.state !== 'running') {
      try {
        this.ctx.resume().catch(() => {});
      } catch (e) {}
    }
    if (this.homeAudioWanted && !this.isMuted && this.homeAudio && this.homeAudio.paused) {
      const hs = (typeof document !== 'undefined') ? document.getElementById('home-screen') : null;
      if (!hs || hs.style.display !== 'none') {
        this.homeAudio.play().catch(() => {});
      }
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.isMuted ? 0 : 0.7;
    }
    if (this.homeAudio) {
      this.homeAudio.volume = this.isMuted ? 0 : this.homeTargetVolume;
      if (this.isMuted) {
        this.homeAudio.pause();
      } else if (this.homeAudioWanted) {
        this.startHomeAmbient();
      }
    }
    return this.isMuted;
  }


  announce(text) {
    if (this.isMuted) return;
    this.playAnnounceJingle();

    if (!this.speechSynth) return;
    if (this._announceTimer) clearTimeout(this._announceTimer);

    this._announceTimer = setTimeout(() => {
      this._announceTimer = null;
      try {
        this.speechSynth.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'pt-BR';
        utter.rate = 1.12;
        utter.pitch = 0.85;
        utter.volume = Math.min(1.0, this.sfxVolume);

        if (!this._cachedDeepVoice) {
          const voices = this.speechSynth.getVoices();
          if (voices && voices.length > 0) {
            this._cachedDeepVoice =
              voices.find(v => v.lang && v.lang.toLowerCase().startsWith('pt-br')) ||
              voices.find(v => v.lang && v.lang.toLowerCase().startsWith('pt')) ||
              voices[0];
          }
        }
        if (this._cachedDeepVoice) utter.voice = this._cachedDeepVoice;

        this.speechSynth.speak(utter);
      } catch (e) {
        console.log("Announce error:", e);
      }
    }, 16);
  }

  stopAnnounce() {
    if (this._announceTimer) {
      clearTimeout(this._announceTimer);
      this._announceTimer = null;
    }
    try {
      if (this.speechSynth) this.speechSynth.cancel();
    } catch (e) {}
  }

  playAnnounceJingle() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }



  playShootPistol() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);

    this.playNoise(0.05, 0.2, 1200);
  }

  playShootHMG() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.09);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.09);

    this.playNoise(0.06, 0.35, 800);
  }

  playShootShotgun() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);

    this.playNoise(0.22, 0.6, 600);
  }

  playShootRocket() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(500, now + 0.18);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);

    this.playNoise(0.25, 0.4, 1500, 'bandpass');
  }

  playShootFlame() {
    if (!this.ctx || this.isMuted) return;
    this.playNoise(0.12, 0.3, 400, 'lowpass');
  }

  playShootLaser() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playMeleeSlash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playAxeSwing() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.22);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);

    this.playNoise(0.18, 0.5, 900, 'bandpass');
  }

  playAxeHit() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.2);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);

    this.playNoise(0.15, 0.7, 1800, 'highpass');
  }

  playBowShot() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);

    this.playNoise(0.08, 0.4, 3000, 'highpass');
  }

  playBowSpecial() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.05;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1000 + i * 300, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.15);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.15);
    }
    this.playNoise(0.25, 0.6, 1500, 'highpass');
  }

  playPitFall() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(500, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.45);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playMechaRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.08;

      osc.type = i === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(280 - i * 50, t);
      osc.frequency.exponentialRampToValueAtTime(70, t + 0.7);

      gain.gain.setValueAtTime(0.7, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.7);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.7);
    }
    this.playNoise(0.65, 0.8, 400, 'lowpass');
    this.playNoise(0.4, 0.5, 1200, 'bandpass');
  }


  playGhidorahRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const baseFreqs = [520, 680, 840];
    baseFreqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.04;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.9);


      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(28 + idx * 4, t);
      lfoGain.gain.setValueAtTime(45, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + 0.9);

      gain.gain.setValueAtTime(0.45, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.9);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.9);
    });

    this.playNoise(0.8, 0.65, 2400, 'bandpass');
    this.playNoise(0.5, 0.75, 350, 'lowpass');
  }

  playGravityBeams() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.03;

      osc.type = 'square';
      osc.frequency.setValueAtTime(750 + i * 180, t);
      osc.frequency.linearRampToValueAtTime(320 + i * 60, t + 0.65);

      gain.gain.setValueAtTime(0.3, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.65);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.65);
    }
    this.playNoise(0.7, 0.6, 3200, 'highpass');
  }

  playGhidorahTornado() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.linearRampToValueAtTime(380, now + 0.5);
    osc.frequency.linearRampToValueAtTime(140, now + 1.2);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 1.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 1.2);

    this.playNoise(1.2, 0.7, 900, 'bandpass');
  }

  playGhidorahBurst() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.6);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.6);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.6);

    this.playNoise(0.75, 0.85, 500, 'lowpass');
    this.playNoise(0.4, 0.6, 2800, 'bandpass');
  }

  playGhidorahAscend() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.exponentialRampToValueAtTime(550, now + 0.55);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.55);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.55);

    this.playNoise(0.6, 0.6, 1200, 'bandpass');
  }


  playKongRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.linearRampToValueAtTime(170, now + 0.3);
    osc1.frequency.exponentialRampToValueAtTime(45, now + 1.2);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(65, now);
    osc2.frequency.linearRampToValueAtTime(95, now + 0.3);
    osc2.frequency.exponentialRampToValueAtTime(30, now + 1.2);

    gain.gain.setValueAtTime(0.85, now);
    gain.gain.linearRampToValueAtTime(0.9, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.2);
    osc2.stop(now + 1.2);

    this.playNoise(0.9, 0.55, 650, 'lowpass');
  }

  playKongChestPound() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    [0, 0.14, 0.28, 0.42].forEach(delay => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now + delay);
      osc.frequency.exponentialRampToValueAtTime(35, now + delay + 0.1);

      gain.gain.setValueAtTime(0.7, now + delay);
      gain.gain.linearRampToValueAtTime(0.01, now + delay + 0.1);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + 0.1);
    });

    this.playNoise(0.5, 0.4, 400, 'lowpass');
  }

  playKongSlam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 0.7);

    gain.gain.setValueAtTime(0.9, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.7);

    this.playNoise(0.8, 0.85, 350, 'lowpass');
  }

  playKongThrow() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.2);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);

    this.playNoise(0.3, 0.5, 900, 'bandpass');
  }

  playKongPunch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.18);

    gain.gain.setValueAtTime(0.75, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);

    this.playNoise(0.18, 0.6, 800, 'lowpass');
  }

  playProtonBeam() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const oscCharge = this.ctx.createOscillator();
    const gainCharge = this.ctx.createGain();
    oscCharge.type = 'sine';
    oscCharge.frequency.setValueAtTime(300, now);
    oscCharge.frequency.exponentialRampToValueAtTime(1400, now + 0.25);
    gainCharge.gain.setValueAtTime(0.4, now);
    gainCharge.gain.linearRampToValueAtTime(0.01, now + 0.25);
    oscCharge.connect(gainCharge);
    gainCharge.connect(this.sfxGain);
    oscCharge.start(now);
    oscCharge.stop(now + 0.25);


    const oscBeam = this.ctx.createOscillator();
    const gainBeam = this.ctx.createGain();
    oscBeam.type = 'sawtooth';
    oscBeam.frequency.setValueAtTime(440, now + 0.2);
    oscBeam.frequency.linearRampToValueAtTime(320, now + 1.2);
    gainBeam.gain.setValueAtTime(0.7, now + 0.2);
    gainBeam.gain.linearRampToValueAtTime(0.01, now + 1.2);
    oscBeam.connect(gainBeam);
    gainBeam.connect(this.sfxGain);
    oscBeam.start(now + 0.2);
    oscBeam.stop(now + 1.2);

    this.playNoise(0.9, 0.7, 1800, 'bandpass');
  }

  playMechaStep() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.exponentialRampToValueAtTime(25, now + 0.18);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.18);


    this.playNoise(0.12, 0.35, 300, 'lowpass');
  }

  playLaserCharge() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;


    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(1600, now + 0.55);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.45);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.55);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.55);
  }

  playExplosion(heavy = false) {
    if (!this.ctx || this.isMuted) return;
    const dur = heavy ? 0.6 : 0.35;
    const vol = heavy ? 0.7 : 0.45;
    this.playNoise(dur, vol, heavy ? 250 : 450, 'lowpass');

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + dur);

    gain.gain.setValueAtTime(vol * 0.8, now);
    gain.gain.linearRampToValueAtTime(0.01, now + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur);
  }

  playJump() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.12);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playHit() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playItemPickup() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.06);
    osc.frequency.setValueAtTime(783.99, now + 0.12);
    osc.frequency.setValueAtTime(1046.50, now + 0.18);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playSlugCannon() {
    if (!this.ctx || this.isMuted) return;
    this.playExplosion(true);
  }

  playSlugEnter() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.25);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  playBossWarning() {
    if (!this.ctx || this.isMuted) return;
    let count = 0;
    const playSiren = () => {
      if (count >= 3 || this.isMuted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.linearRampToValueAtTime(750, now + 0.25);
      osc.frequency.linearRampToValueAtTime(400, now + 0.5);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.5);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.5);

      count++;
      setTimeout(playSiren, 520);
    };
    playSiren();
  }

  playMissionComplete() {
    if (!this.ctx || this.isMuted) return;
    const notes = [440, 440, 440, 554.37, 659.25, 554.37, 659.25, 880];
    const times = [0, 0.15, 0.3, 0.45, 0.6, 0.8, 0.95, 1.2];
    const base = this.ctx.currentTime;

    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = base + times[idx];

      osc.type = 'sawtooth';
      osc.frequency.value = f;

      gain.gain.setValueAtTime(0.3, t);
      gain.gain.linearRampToValueAtTime(0.01, t + (idx === 7 ? 0.8 : 0.14));

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + (idx === 7 ? 0.8 : 0.14));
    });
  }


  playNoise(duration, volume, cutoff = 1000, filterType = 'lowpass') {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const dur = Math.max(0.02, Math.min(1.0, duration));

    let buffer = this._noiseBuffer;
    if (!buffer) {
      const bufferSize = Math.floor(this.ctx.sampleRate * dur);
      buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(cutoff, now);
    filter.frequency.exponentialRampToValueAtTime(40, now + dur);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.linearRampToValueAtTime(0.01, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now, 0, dur);
    noise.stop(now + dur);
  }

  playSwordSlash(comboStep = 0) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const baseFreq = 720 + comboStep * 140;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.11);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
    this.playNoise(0.11, 0.38, 2800, 'bandpass');
  }

  playTornado() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.55, 0.55, 1600, 'bandpass');
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.52);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.55);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.55);
  }

  playSniperShot(isHeadshot = false) {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isHeadshot ? 1500 : 1050, now);
    osc.frequency.exponentialRampToValueAtTime(isHeadshot ? 140 : 110, now + (isHeadshot ? 0.22 : 0.14));
    gain.gain.setValueAtTime(isHeadshot ? 0.52 : 0.36, now);
    gain.gain.linearRampToValueAtTime(0.01, now + (isHeadshot ? 0.24 : 0.15));
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + (isHeadshot ? 0.24 : 0.15));
    this.playNoise(isHeadshot ? 0.18 : 0.1, isHeadshot ? 0.45 : 0.28, 3200, 'highpass');
  }

  playWindSpiritUnleash() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.28, 0.36, 2600, 'bandpass');
    [392.0, 587.33, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.045;
      osc.type = i === 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, t + 0.22);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.24);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  playWindSpiritSnap() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.18, 0.45, 3400, 'highpass');
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.20);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.22);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playStudentSummon() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.065;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  playPetSummon() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Heroic arcade chime
    [587.33, 783.99, 987.77, 1174.66].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.16);
    });
    // Playful bark ("woof!") + meow slide
    const bark = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    bark.type = 'sawtooth';
    bark.frequency.setValueAtTime(320, now + 0.12);
    bark.frequency.exponentialRampToValueAtTime(140, now + 0.24);
    bGain.gain.setValueAtTime(0.24, now + 0.12);
    bGain.gain.linearRampToValueAtTime(0.01, now + 0.25);
    bark.connect(bGain);
    bGain.connect(this.sfxGain);
    bark.start(now + 0.12);
    bark.stop(now + 0.25);

    const meow = this.ctx.createOscillator();
    const mGain = this.ctx.createGain();
    meow.type = 'sine';
    meow.frequency.setValueAtTime(680, now + 0.24);
    meow.frequency.linearRampToValueAtTime(1020, now + 0.34);
    meow.frequency.linearRampToValueAtTime(760, now + 0.44);
    mGain.gain.setValueAtTime(0.20, now + 0.24);
    mGain.gain.linearRampToValueAtTime(0.01, now + 0.45);
    meow.connect(mGain);
    mGain.connect(this.sfxGain);
    meow.start(now + 0.24);
    meow.stop(now + 0.45);
  }

  playOrbitalStrike() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Hextech satellite lock-on chirp
    [880, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + i * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.20, t);
      g.gain.linearRampToValueAtTime(0.01, t + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.12);
    });
    // Deep ion cannon drop
    const beam = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    beam.type = 'sawtooth';
    beam.frequency.setValueAtTime(420, now + 0.15);
    beam.frequency.exponentialRampToValueAtTime(58, now + 0.62);
    bGain.gain.setValueAtTime(0.30, now + 0.15);
    bGain.gain.linearRampToValueAtTime(0.01, now + 0.65);
    beam.connect(bGain);
    bGain.connect(this.sfxGain);
    beam.start(now + 0.15);
    beam.stop(now + 0.66);
  }

  playVenomRoar() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.55);
    gain.gain.setValueAtTime(0.55, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.6);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.6);
    this.playNoise(0.5, 0.5, 650, 'bandpass');
  }

  playAnalfabetusGlitch() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [320, 190, 480, 140, 610].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.06;
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.linearRampToValueAtTime(0.01, t + 0.07);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.07);
    });
  }

  playDoomBlast() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.35);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.36);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.36);
    this.playNoise(0.3, 0.35, 1400, 'lowpass');
  }


  playVictoryRomance() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Melodia alegre e romântica em estilo 16-bit (C major arpeggio + fanfarra doce)
    const melody = [
      [523.25, 0.00, 0.22], [659.25, 0.24, 0.22], [783.99, 0.48, 0.22], [1046.50, 0.72, 0.44],
      [987.77, 1.20, 0.22], [880.00, 1.44, 0.22], [783.99, 1.68, 0.42],
      [659.25, 2.20, 0.22], [783.99, 2.44, 0.22], [880.00, 2.68, 0.22], [1046.50, 2.92, 0.55],
      [1174.66, 3.55, 0.25], [1318.51, 3.85, 0.85]
    ];
    melody.forEach(([freq, offset, dur]) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + offset;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  }

  playDash() {
    if (!this.ctx || this.isMuted) return;
    try { this.playNoise(0.14, 0.22, 2600, 'bandpass'); } catch (_) {}
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.13);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playPerfectDodge() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    [880, 1318.5, 1760].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.035;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  vibrate(pattern = 25) {
    if (this.isMuted) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  setMapTheme(mapId) {
    this.bgmMapId = (mapId === 2) ? 2 : 1;
  }

  setBossMusic(isBoss, isFinalBoss = false) {
    const nextMode = isBoss ? (isFinalBoss ? 'FINAL_BOSS' : 'BOSS') : 'STAGE';
    if (this.bgmMode === nextMode) return;
    this.bgmMode = nextMode;
    this.tempo = isBoss ? (isFinalBoss ? 168 : 158) : (this.bgmMapId === 2 ? 142 : 135);
    this.bgmStep = 0;
  }

  _scheduleBGMNote(step, time, stepDuration) {
    const isFinalBoss = this.bgmMode === 'FINAL_BOSS';
    const isBoss = this.bgmMode === 'BOSS' || isFinalBoss;
    const isMap2 = this.bgmMapId === 2;

    let bassNotes;
    let leadNotes;
    if (isFinalBoss) {
      // Tema épico de chefe final (escala menor harmônica)
      bassNotes = [73.42, 73.42, 87.31, 82.41, 110.00, 103.83, 87.31, 82.41];
      leadNotes = [293.66, 349.23, 440.00, 466.16, 554.37, 466.16, 440.00, 349.23];
    } else if (isBoss) {
      bassNotes = isMap2
        ? [92.50, 92.50, 110.00, 92.50, 123.47, 92.50, 130.81, 110.00]
        : [82.41, 82.41, 98.00, 82.41, 110.00, 82.41, 116.54, 98.00];
      leadNotes = isMap2
        ? [369.99, 440.00, 493.88, 523.25, 493.88, 440.00, 369.99, 329.63]
        : [329.63, 392.00, 440.00, 466.16, 440.00, 392.00, 329.63, 293.66];
    } else if (isMap2) {
      // Mapa 2: synthwave tropical-sombrio (Domínio do Caos)
      bassNotes = [98.00, 98.00, 116.54, 130.81, 146.83, 130.81, 116.54, 98.00];
      leadNotes = [196.00, 233.08, 293.66, 311.13, 392.00, 349.23, 293.66, 233.08];
    } else {
      // Mapa 1: Cyber Neo-Tokyo clássico
      bassNotes = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
      leadNotes = [220, 261.63, 293.66, 329.63, 392.00, 329.63, 293.66, 261.63];
    }

    const bFreq = bassNotes[step % bassNotes.length];
    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(bFreq, time);
    bassGain.gain.setValueAtTime(isBoss ? 0.24 : 0.2, time);
    bassGain.gain.exponentialRampToValueAtTime(0.01, time + stepDuration * 0.88);
    bassOsc.connect(bassGain);
    bassGain.connect(this.bgmGain);
    bassOsc.start(time);
    bassOsc.stop(time + stepDuration * 0.9);

    const kickBeat = isBoss ? (step % 2 === 0) : (step % 4 === 0);
    const snareBeat = isBoss ? (step % 4 === 2) : (step % 4 === 2);

    if (kickBeat) {
      const kickOsc = this.ctx.createOscillator();
      const kickGain = this.ctx.createGain();
      kickOsc.frequency.setValueAtTime(isBoss ? 165 : 140, time);
      kickOsc.frequency.exponentialRampToValueAtTime(30, time + 0.09);
      kickGain.gain.setValueAtTime(isBoss ? 0.4 : 0.35, time);
      kickGain.gain.linearRampToValueAtTime(0.01, time + 0.09);
      kickOsc.connect(kickGain);
      kickGain.connect(this.bgmGain);
      kickOsc.start(time);
      kickOsc.stop(time + 0.095);
    }

    if (snareBeat && this._noiseBuffer) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this._noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isBoss ? 1500 : 1200, time);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(isBoss ? 0.16 : 0.12, time);
      nGain.gain.exponentialRampToValueAtTime(0.005, time + 0.075);
      nSrc.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.bgmGain);
      nSrc.start(time);
      nSrc.stop(time + 0.08);
    }

    if (isBoss || step % 2 === 0) {
      const lIdx = isBoss ? (step % leadNotes.length) : (Math.floor(step / 2) % leadNotes.length);
      const lFreq = leadNotes[lIdx];
      const leadOsc = this.ctx.createOscillator();
      const leadGain = this.ctx.createGain();
      leadOsc.type = isBoss ? 'sawtooth' : 'square';
      leadOsc.frequency.setValueAtTime(lFreq, time);
      const dur = stepDuration * (isBoss ? 0.95 : 1.45);
      leadGain.gain.setValueAtTime(isBoss ? 0.1 : 0.085, time);
      leadGain.gain.exponentialRampToValueAtTime(0.005, time + dur);
      leadOsc.connect(leadGain);
      leadGain.connect(this.bgmGain);
      leadOsc.start(time);
      leadOsc.stop(time + dur + 0.01);
    }
  }

  _startBGMLoop() {
    if (this.bgmInterval || !this.ctx) return;
    this._bgmNextNoteTime = this.ctx.currentTime + 0.04;

    // Lookahead scheduler: rock-solid Web Audio timing with zero setInterval drift!
    this.bgmInterval = setInterval(() => {
      if (!this.bgmPlaying || !this.ctx || this.isMuted || this.ctx.state !== 'running') {
        if (this.ctx) this._bgmNextNoteTime = this.ctx.currentTime + 0.05;
        return;
      }
      const stepDuration = 60 / (this.tempo * 2);
      const now = this.ctx.currentTime;
      if (this._bgmNextNoteTime < now - 0.2) {
        this._bgmNextNoteTime = now + 0.03;
      }
      const lookaheadEnd = now + 0.14;
      while (this._bgmNextNoteTime < lookaheadEnd) {
        this._scheduleBGMNote(this.bgmStep, this._bgmNextNoteTime, stepDuration);
        this._bgmNextNoteTime += stepDuration;
        this.bgmStep++;
      }
    }, 45);
  }

  startBGM() {
    if (!this.ctx) return;
    if (this.bgmPlaying && this.bgmInterval) return;
    this.bgmPlaying = true;
    this.bgmMode = 'STAGE';
    this.tempo = this.bgmMapId === 2 ? 142 : 135;
    this.bgmStep = 0;
    this._startBGMLoop();
  }

  stopBGM() {
    this.bgmPlaying = false;
    this.bgmMode = 'STAGE';
    this.tempo = 135;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  pauseBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  resumeBGM() {
    if (this.bgmPlaying && !this.bgmInterval) {
      this._startBGMLoop();
    }
  }
}


const audio = new SoundSystem();
