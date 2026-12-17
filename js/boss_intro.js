/* =====================================================================
 * BOSS INTRO CUTSCENE — estilo Street Fighter / VS Arcade
 * Tela dividida na diagonal com ilustrações exclusivas do herói e do
 * vilão, emblema "VS" no centro, trash talk automático no rodapé e
 * retorno imediato para a gameplay.
 * ===================================================================== */

const BOSS_INTRO_PORTRAIT_CACHE = {};

function getIntroPortrait(path) {
  if (!path) return null;
  if (!BOSS_INTRO_PORTRAIT_CACHE[path]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = path;
    BOSS_INTRO_PORTRAIT_CACHE[path] = img;
  }
  return BOSS_INTRO_PORTRAIT_CACHE[path];
}

const BOSS_INTRO_DATA = {
  MECHAGODZILLA: {
    name: 'MECHAGODZILLA',
    title: 'TITÃ APEX',
    portrait: 'assets/portraits/mechagodzilla.jpg',
    fallbackSprite: (r) => r.mechaSprites && r.mechaSprites.idle,
    accent: '#ff2a3d',
    glow: '#ff7b39',
    bgDark: '#1c070b',
    scripts: {
      jessica: [
        ['boss', 'ALVO IDENTIFICADO: humana com luneta. Probabilidade de vitória dela: 0,0001%.'],
        ['hero', 'Engraçado... a minha mira calcula 100% de chance de acertar esse teu parafuso solto.'],
        ['boss', 'Fui construído com 40 mil toneladas de aço titânico!'],
        ['hero', 'E eu fui construída com café, rancor e munição hextech. Bora!']
      ],
      jessica_classic: [
        ['boss', 'ALVO IDENTIFICADO: humana com arco e flecha? Estamos na Idade Média?'],
        ['hero', 'Arco Cyber, lata velha! E cada flecha fura essa tua blindagem fácil.'],
        ['boss', 'Fui construído com 40 mil toneladas de aço titânico!'],
        ['hero', 'Então segura essa chuva de flechas explosivas!']
      ],
      claudio: [
        ['boss', 'DETECTADO: primata com espadinha de LED. Nível de ameaça: irrelevante.'],
        ['hero', 'Espadinha? Essa katana corta até o vento. Imagina uma lata velha.'],
        ['boss', 'Meus mísseis vão te mandar de volta para o tutorial.'],
        ['hero', 'Então capricha, porque eu não volto nem pra buscar o troco.']
      ],
      claudio_classic: [
        ['boss', 'DETECTADO: humano com machado de lenhador. Vai cortar árvore aqui?'],
        ['hero', 'Machado Leviatã, lata velha! Hoje eu vou rachar esse teu aço no meio.'],
        ['boss', 'Meus mísseis vão te mandar de volta para o tutorial.'],
        ['hero', 'Então segura o Spin 360° e o Degolar! Bora!']
      ]
    }
  },
  GHIDORAH: {
    name: 'KING GHIDORAH',
    title: 'REI DOS MONSTROS',
    portrait: 'assets/portraits/ghidorah.jpg',
    fallbackSprite: (r) => r.ghidorahSprites && r.ghidorahSprites.roaring_stand,
    accent: '#ffd23f',
    glow: '#fbbf24',
    bgDark: '#111428',
    scripts: {
      jessica: [
        ['boss', 'Três cabeças, três vezes mais poder! Ajoelhe-se, mortal!'],
        ['hero', 'Três cabeças e nenhuma usa protetor solar. Que bronzeado dourado é esse?'],
        ['boss', 'CABEÇA DA ESQUERDA: Ela tá zoando a gente?  CABEÇA DO MEIO: Cala a boca!'],
        ['hero', 'Relaxem, tenho bala pra todo mundo. Uma pra cada cabeça.']
      ],
      claudio: [
        ['boss', 'Você derrotou a lata velha? Agora enfrente o REI DOS MONSTROS!'],
        ['hero', 'Rei? Com três cabeças e nenhum juízo?'],
        ['boss', 'CABEÇA DA DIREITA: Deixa eu morder ele primeiro!  CABEÇA DA ESQUERDA: Eu vi primeiro!'],
        ['hero', 'Calma, gente. Tem corte de cabelo pra todo mundo.']
      ]
    }
  },
  KONG: {
    name: 'KING KONG',
    title: 'TITÃ DE MANHATTAN',
    portrait: 'assets/portraits/kong.jpg',
    fallbackSprite: (r) => r.kongSprites && r.kongSprites.roar && r.kongSprites.roar[0],
    accent: '#ff5a1f',
    glow: '#f97316',
    bgDark: '#1c0805',
    scripts: {
      jessica: [
        ['boss', 'UGH! UGH! *bate no peito* ESSA CIDADE É DO KONG!'],
        ['hero', 'Sua? Você nem paga IPTU, grandão.'],
        ['boss', 'KONG ESMAGA! KONG ARREMESSA PRÉDIO!'],
        ['hero', 'E a Jessica acerta uma banana no teu olho a 2 km. Vem!']
      ],
      claudio: [
        ['boss', 'UGH! Homem pequeno... com faca brilhante!'],
        ['hero', 'Katana, macaco. KA-TA-NA. Vou soletrar na base do golpe.'],
        ['boss', 'KONG MAIOR! KONG MAIS FORTE! KONG BATE NO PEITO!'],
        ['hero', 'Bate mesmo, que daqui a pouco quem bate sou eu.']
      ]
    }
  },
  COCO: {
    name: 'COCO RALADO',
    title: 'MONSTRO DA PRAIA',
    portrait: 'assets/portraits/coco.jpg',
    fallbackSprite: (r) => r.cocoSprites && r.cocoSprites.idle_1,
    accent: '#fbbf24',
    glow: '#f59e0b',
    bgDark: '#231306',
    scripts: {
      jessica: [
        ['boss', 'GRRR... Bem-vinda à minha praia. Aqui tudo vira coco ralado!'],
        ['hero', 'Credo, você tá mais estragado que cocada de rodoviária.'],
        ['boss', 'Vou te ralar todinha e servir de cobertura de bolo!'],
        ['hero', 'Prefiro tiro ao alvo. E o alvo é você, docinho.']
      ],
      claudio: [
        ['boss', 'GRRR... Mais um turista sem protetor solar pra eu ralar!'],
        ['hero', 'Monstro de coco? Sério? Tô sendo atacado por uma sobremesa.'],
        ['boss', 'Vou te transformar em quindim, guerreiro!'],
        ['hero', 'Minha katana tá afiada... hoje tem água de coco de graça.']
      ]
    }
  },
  DOOM: {
    name: 'DOCTOR DOOM',
    title: 'SOBERANO DO FUTURO',
    portrait: 'assets/portraits/doom.jpg',
    fallbackSprite: (r) => r.doomSprites && r.doomSprites.idle,
    accent: '#22ff66',
    glow: '#10b981',
    bgDark: '#051a0d',
    scripts: {
      jessica: [
        ['boss', 'DOOM saúda a plebeia. Ajoelhe-se diante do soberano da Latvéria!'],
        ['hero', 'Você fala de si mesmo em terceira pessoa. Isso é red flag, viu?'],
        ['boss', 'DOOM não tem red flags. DOOM tem um exército de robôs!'],
        ['hero', 'E eu tenho uma luneta mirando bem nessa máscara de lata.']
      ],
      claudio: [
        ['boss', 'Um mero espadachim ousa invadir o futuro de DOOM?'],
        ['hero', 'Ousa. E ainda vai amassar essa tua máscara de panela de pressão.'],
        ['boss', 'Esta armadura resistiu a deuses! DOOM é INEVITÁVEL!'],
        ['hero', 'Inevitável é a surra. Já ouviu falar em katana do vento?']
      ]
    }
  },
  ANALFABETUS: {
    name: 'ANALFABETUS',
    title: 'A NÃO-ALFABETIZAÇÃO',
    portrait: 'assets/portraits/analfabetus.jpg',
    fallbackSprite: (r) => r.analfabetusSprites && r.analfabetusSprites.idle,
    accent: '#fb7185',
    glow: '#ec4899',
    bgDark: '#1c0512',
    scripts: {
      jessica: [
        ['boss', 'A BIBLOTECA AGORA É MINHA! NINGUEM MAIS VAI LÊ NADA!'],
        ['hero', 'Primeiro: é BI-BLI-O-TECA. Segundo: "ninguém" tem acento.'],
        ['boss', 'ACENTO? VIRGULA? ISSO AÍ É COISA DE NERD!'],
        ['hero', 'Senta que a aula de hoje vai ser na prática. E com ortografia!']
      ],
      claudio: [
        ['boss', 'EU VOU APAGA TODAS AS LETRA DO MUNDO! HAHAHA!'],
        ['hero', '"Apagar todas as letras", cara. Até vilão precisa de concordância.'],
        ['boss', 'CONCORDANSSA? COM S, C, Ç... TANTO FAIS!'],
        ['hero', 'Hoje a lição é simples: L-U-T-A. Soletrou? Então vem!']
      ]
    }
  }
};

const BOSS_INTRO_HEROES = {
  claudio: {
    name: 'CLAUDIO',
    title: 'KATANA DO VENTO',
    color: '#38bdf8',
    bgDark: '#051524',
    portrait: 'assets/portraits/claudio.jpg',
    fallbackSprite: (r) => r.claudioSprites && r.claudioSprites.idle
  },
  claudio_classic: {
    name: 'CLAUDIO',
    title: 'MACHADO LEVIATÃ',
    color: '#fb923c',
    bgDark: '#240c05',
    portrait: 'assets/portraits/claudio_classic.jpg?v=3.6.1',
    fallbackSprite: (r) => r.claudioSprites && r.claudioSprites.idle
  },
  jessica: {
    name: 'JESSICA',
    title: 'HEXTECH SNIPER',
    color: '#c084fc',
    bgDark: '#170826',
    portrait: 'assets/portraits/jessica.jpg',
    fallbackSprite: (r) => r.jessicaSprites && r.jessicaSprites.idle
  },
  jessica_classic: {
    name: 'JESSICA',
    title: 'ARCO CYBER',
    color: '#00d9ff',
    bgDark: '#041c24',
    portrait: 'assets/portraits/jessica_classic.jpg?v=3.6.1',
    fallbackSprite: (r) => r.jessicaSprites && r.jessicaSprites.idle
  }
};

const BOSS_VICTORY_QUIPS = {
  MECHAGODZILLA: {
    jessica: 'Virou sucata reciclável. Próximo!',
    claudio: '40 mil toneladas de ferro-velho. Fácil demais.'
  },
  GHIDORAH: {
    jessica: 'Três cabeças derrubadas. Alguém anota a placa!',
    claudio: 'Cortei o cabelo das três cabeças de uma vez só.'
  },
  KONG: {
    jessica: 'Pode descer do prédio, grandão. A conta do IPTU venceu!',
    claudio: 'Bate no peito agora, macaco. Manhattan tá salva!'
  },
  COCO: {
    jessica: 'Pronto, já deu pra fazer uma cocada pra praia inteira.',
    claudio: 'Água de coco gelada liberada! Quem é o próximo?'
  },
  DOOM: {
    jessica: 'Avisa o "DOOM" que o futuro agora é nosso.',
    claudio: 'Amassou a máscara de panela de pressão. Inevitável, né?'
  },
  ANALFABETUS: {
    jessica: 'Reprovado em português e na porrada. Pode fechar o caderno!',
    claudio: 'Aprendeu a soletrar DERROTA? Biblioteca salva!'
  }
};

class BossIntroCutscene {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.seen = {};
    this.W = 960;
    this.H = 540;
    this.victoryQuip = null;
    this._onPointer = () => {
      // Pequena folga de 1.2s para quem estava apertando os controles touch no celular não pular sem querer
      if (this.active && this.total >= 1.2) this.skip();
    };
    this._preloadHeroPortraits();
  }

  _heroProfile(player) {
    const base = (player && player.characterId) === 'jessica' ? 'jessica' : 'claudio';
    const skin = (player && player.skin) || (typeof progression !== 'undefined' && progression.getSelectedSkin ? progression.getSelectedSkin(base) : 'default');
    const key = (skin === 'classic') ? `${base}_classic` : base;
    return BOSS_INTRO_HEROES[key] || BOSS_INTRO_HEROES[base];
  }

  showVictoryQuip(bossKey) {
    const quips = BOSS_VICTORY_QUIPS[bossKey];
    if (!quips) return;
    const p1 = this.game && this.game.players && this.game.players[0];
    const base = (p1 && p1.characterId) === 'jessica' ? 'jessica' : 'claudio';
    const profile = this._heroProfile(p1);
    this.victoryQuip = {
      profile,
      text: quips[base] || quips.claudio,
      timer: 0,
      duration: 3.4
    };
  }

  updateVictoryQuip(dt) {
    if (!this.victoryQuip) return;
    this.victoryQuip.timer += dt;
    if (this.victoryQuip.timer >= this.victoryQuip.duration) {
      this.victoryQuip = null;
    }
  }

  drawVictoryQuip(ctx) {
    const q = this.victoryQuip;
    if (!q) return;
    const W = this.W;
    const enter = Math.min(1, q.timer / 0.28);
    const exit = q.timer > q.duration - 0.35 ? Math.max(0, (q.duration - q.timer) / 0.35) : 1;
    const alpha = Math.min(enter, exit);
    const slideY = (1 - this._easeOut(enter)) * 50;

    const w = 680, h = 76;
    const x = (W - w) / 2;
    const y = 448 + slideY;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alpha;
    this._roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = 'rgba(8, 12, 24, 0.92)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = q.profile.color;
    ctx.stroke();

    // Mini retrato do herói
    ctx.save();
    this._roundRect(ctx, x + 8, y + 8, 60, 60, 7);
    ctx.clip();
    const img = getIntroPortrait(q.profile.portrait);
    this._drawPortraitCover(ctx, img, x + 8, y + 8, 60, 60, null, q.profile.bgDark, 1.05);
    ctx.restore();

    ctx.font = '10px "Press Start 2P", monospace';
    ctx.fillStyle = q.profile.color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`★ ${q.profile.name} · VITÓRIA!`, x + 82, y + 12);

    ctx.font = '11px "Press Start 2P", monospace';
    ctx.fillStyle = '#f8fafc';
    const lines = this._wrap(ctx, `"${q.text}"`, w - 100);
    lines.slice(0, 2).forEach((ln, i) => {
      ctx.fillText(ln, x + 82, y + 32 + i * 19);
    });
    ctx.restore();
  }

  _preloadHeroPortraits() {
    Object.values(BOSS_INTRO_HEROES).forEach(h => getIntroPortrait(h.portrait));
  }

  preloadForMap(mapId) {
    this._preloadHeroPortraits();
    const keys = mapId === 2 ? ['COCO', 'DOOM', 'ANALFABETUS'] : ['MECHAGODZILLA', 'GHIDORAH', 'KONG'];
    keys.forEach(k => {
      if (BOSS_INTRO_DATA[k]) getIntroPortrait(BOSS_INTRO_DATA[k].portrait);
    });
  }

  static bossKey(boss) {
    if (!boss) return null;
    const n = boss.constructor && boss.constructor.name;
    if (boss.isGhidorah || n === 'KingGhidorahBoss') return 'GHIDORAH';
    if (boss.isKingKong || n === 'KingKongBoss') return 'KONG';
    if (n === 'VenomBoss') return 'COCO';
    if (n === 'DoctorDoomBoss') return 'DOOM';
    if (n === 'AnalfabetusBoss') return 'ANALFABETUS';
    if (n === 'Boss') return 'MECHAGODZILLA';
    return null;
  }

  resetRun() {
    this.seen = {};
    this.victoryQuip = null;
    this.cancel();
  }

  tryStart(boss) {
    const key = BossIntroCutscene.bossKey(boss);
    if (!key || !BOSS_INTRO_DATA[key] || this.seen[key]) return false;
    this.seen[key] = true;

    const g = this.game;
    const players = (g.players || []).filter(Boolean);
    const p1 = players[0];
    const p1Char = (p1 && p1.characterId) || 'claudio';
    const p1Skin = (p1 && p1.skin) || 'default';
    const data = BOSS_INTRO_DATA[key];
    const scriptKey = (p1Skin === 'classic' && data.scripts[`${p1Char}_classic`]) ? `${p1Char}_classic` : p1Char;
    const script = data.scripts[scriptKey] || data.scripts[p1Char] || data.scripts.claudio;

    // Garante carregamento imediato dos retratos desta luta
    getIntroPortrait(data.portrait);
    this._preloadHeroPortraits();

    this.key = key;
    this.data = data;
    this.heroProfiles = players.map(p => this._heroProfile(p));
    if (this.heroProfiles.length === 0) this.heroProfiles = [BOSS_INTRO_HEROES.claudio];
    this.heroIds = players.map(p => p.characterId || 'claudio');
    if (this.heroIds.length === 0) this.heroIds = ['claudio'];
    this.lines = script.map(([who, text]) => ({ who, text }));
    this.lineIndex = 0;
    this.lineTime = 0;
    this.phase = 'IN';
    this.phaseTime = 0;
    this.total = 0;
    this._lastBlipChar = -1;
    this.active = true;

    g.shakeDuration = 0;
    document.body.classList.add('boss-intro-active');
    if (g.canvas) g.canvas.addEventListener('pointerdown', this._onPointer);
    this._whoosh();
    return true;
  }

  cancel() {
    if (!this.active) return;
    this.active = false;
    document.body.classList.remove('boss-intro-active');
    if (this.game.canvas) this.game.canvas.removeEventListener('pointerdown', this._onPointer);
  }

  skip() {
    if (this.phase !== 'OUT') this._setPhase('OUT');
  }

  _setPhase(p) {
    this.phase = p;
    this.phaseTime = 0;
    if (p === 'SLIDE') {
      this._impactThud();
      if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([35, 25, 55]);
    }
    if (p === 'FIGHT') {
      this._fightSting();
      if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([45, 20, 45]);
    }
    if (p === 'OUT') this._whoosh();
  }

  _finish() {
    this.cancel();
    const g = this.game;
    if (g.triggerScreenShake) g.triggerScreenShake(12, 0.45);
  }

  // ---------------------------------------------------------------- update
  _lineDuration(line) {
    return line.text.length / 40 + 1.55 + Math.min(1.1, line.text.length * 0.011);
  }

  update(dt, input) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05);
    this.total += dt;
    this.phaseTime += dt;

    if (input && input.isPressed('pause')) this.skip();

    switch (this.phase) {
      case 'IN':
        if (this.phaseTime >= 0.55) this._setPhase('SLIDE');
        break;
      case 'SLIDE':
        if (this.phaseTime >= 1.35) { this._setPhase('TALK'); this.lineTime = 0; }
        break;
      case 'TALK': {
        this.lineTime += dt;
        const line = this.lines[this.lineIndex];
        const shown = Math.floor(this.lineTime * 40);
        if (shown < line.text.length && shown !== this._lastBlipChar && shown % 2 === 0) {
          this._lastBlipChar = shown;
          this._blip(line.who === 'boss');
        }
        if (this.lineTime >= this._lineDuration(line)) {
          this.lineIndex++;
          this.lineTime = 0;
          this._lastBlipChar = -1;
          if (this.lineIndex >= this.lines.length) this._setPhase('FIGHT');
        }
        break;
      }
      case 'FIGHT':
        if (this.phaseTime >= 1.15) this._setPhase('OUT');
        break;
      case 'OUT':
        if (this.phaseTime >= 0.55) this._finish();
        break;
    }
  }

  // ---------------------------------------------------------------- audio
  _audio() {
    const a = typeof audio !== 'undefined' ? audio : null;
    if (!a || !a.ctx || a.isMuted || !a.sfxGain) return null;
    return a;
  }

  _blip(isBoss) {
    const a = this._audio();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isBoss ? 170 + Math.random() * 35 : 590 + Math.random() * 65, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(a.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  _whoosh() {
    const a = this._audio();
    if (!a || !a.playNoise) return;
    try { a.playNoise(0.32, 0.18, 2200, 'bandpass'); } catch (_) {}
  }

  _impactThud() {
    const a = this._audio();
    if (!a) return;
    const now = a.ctx.currentTime;
    const osc = a.ctx.createOscillator();
    const gain = a.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(a.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  _fightSting() {
    const a = this._audio();
    if (!a) return;
    const now = a.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.07;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (i === 3 ? 0.45 : 0.12));
      osc.connect(gain);
      gain.connect(a.sfxGain);
      osc.start(t);
      osc.stop(t + 0.5);
    });
  }

  // ---------------------------------------------------------------- draw
  _easeOut(t) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3); }

  draw(ctx) {
    if (!this.active) return;
    const W = this.W, H = this.H;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (this.phase === 'IN') {
      const p = Math.min(1, this.phaseTime / 0.55);
      if (this.phaseTime < 0.12) {
        ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - this.phaseTime / 0.12)})`;
        ctx.fillRect(0, 0, W, H);
      }
      this._stripePath(ctx, p, false);
      ctx.fillStyle = '#06070d';
      ctx.fill();
    } else if (this.phase === 'OUT') {
      const p = 1 - Math.min(1, this.phaseTime / 0.55);
      ctx.save();
      this._stripePath(ctx, p, true);
      ctx.clip();
      this._drawVsScene(ctx);
      ctx.restore();
    } else {
      this._drawVsScene(ctx);
    }

    ctx.restore();
  }

  _stripePath(ctx, p, reverse) {
    const W = this.W, H = this.H;
    const bars = 10;
    const bh = H / bars;
    ctx.beginPath();
    for (let i = 0; i < bars; i++) {
      const delay = (i % 2 === 0 ? i : bars - i) * 0.025;
      const local = Math.max(0, Math.min(1, (p - delay) / 0.72));
      const eased = reverse ? local : 1 - Math.pow(1 - local, 3);
      const w = W * eased;
      const x = (i % 2 === 0) ? 0 : W - w;
      ctx.rect(x, Math.floor(i * bh), w, Math.ceil(bh) + 1);
    }
  }

  _drawPortraitCover(ctx, img, x, y, w, h, fallbackImg, fallbackColor, zoom) {
    const ok = img && img.complete && img.naturalWidth > 0;
    if (ok) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(w / iw, h / ih) * (zoom || 1);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = x + (w - dw) * 0.5;
      // Alinha mais para o topo para nunca cortar a cabeça
      const dy = y + (h - dh) * 0.12;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);
      return;
    }
    // Fallback se a imagem ainda estiver carregando
    if (fallbackImg && fallbackImg.complete && fallbackImg.naturalWidth > 0) {
      const s = Math.min((w * 0.72) / fallbackImg.naturalWidth, (h * 0.72) / fallbackImg.naturalHeight);
      const dw = fallbackImg.naturalWidth * s;
      const dh = fallbackImg.naturalHeight * s;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(fallbackImg, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = fallbackColor || '#334155';
      ctx.fillRect(x, y, w, h);
    }
  }

  _drawVsScene(ctx) {
    const W = this.W, H = this.H;
    const d = this.data;
    const h1 = (this.heroProfiles && this.heroProfiles[0]) || BOSS_INTRO_HEROES[this.heroIds[0]] || BOSS_INTRO_HEROES.claudio;
    const h2 = (this.heroProfiles && this.heroProfiles.length > 1) ? this.heroProfiles[1] : null;
    const r = typeof renderer !== 'undefined' ? renderer : null;
    const t = this.total;

    // Fundo escuro base
    ctx.fillStyle = '#07080f';
    ctx.fillRect(0, 0, W, H);

    // Entrada deslizante dos dois lados (Street Fighter VS slam!)
    const slide = this.phase === 'SLIDE' ? this._easeOut(this.phaseTime / 0.52) : 1;
    const leftOffset = -(1 - slide) * 520;
    const rightOffset = (1 - slide) * 520;

    // Micro-shake no impacto da chegada
    let jx = 0, jy = 0;
    if (this.phase === 'SLIDE' && this.phaseTime > 0.42 && this.phaseTime < 0.72) {
      const amp = (1 - (this.phaseTime - 0.42) / 0.3) * 8;
      jx = (Math.random() - 0.5) * amp * 2;
      jy = (Math.random() - 0.5) * amp * 2;
    }

    const speaking = this.phase === 'TALK' ? this.lines[this.lineIndex] : null;
    const heroTalking = speaking && speaking.who === 'hero';
    const bossTalking = speaking && speaking.who === 'boss';

    // Diagonal no meio da tela: topo x = 515, base x = 445
    const splitTop = 515;
    const splitBot = 445;

    ctx.save();
    ctx.translate(jx, jy);

    // ==================== LADO ESQUERDO: HERÓI(S) ====================
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0 + leftOffset, 0);
    ctx.lineTo(splitTop + leftOffset, 0);
    ctx.lineTo(splitBot + leftOffset, H);
    ctx.lineTo(0 + leftOffset, H);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = h1.bgDark;
    ctx.fillRect(0 + leftOffset, 0, 560, H);

    const heroZoom = heroTalking ? (1.05 + Math.sin(t * 9) * 0.01) : 1.01;
    if (h2) {
      // Modo 2P: divide o lado esquerdo em 2 retratos lado a lado
      const p1Img = getIntroPortrait(h1.portrait);
      const p2Img = getIntroPortrait(h2.portrait);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0 + leftOffset, 0, 260, H);
      ctx.clip();
      this._drawPortraitCover(ctx, p2Img, leftOffset - 10, 0, 280, H - 60, r && h2.fallbackSprite(r), h2.bgDark, 1.04);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(250 + leftOffset, 0, 290, H);
      ctx.clip();
      this._drawPortraitCover(ctx, p1Img, 240 + leftOffset, 0, 290, H - 60, r && h1.fallbackSprite(r), h1.bgDark, heroZoom);
      ctx.restore();

      // Linha sutil entre os 2 heróis
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(255 + leftOffset, 0);
      ctx.lineTo(245 + leftOffset, H);
      ctx.stroke();
    } else {
      const heroImg = getIntroPortrait(h1.portrait);
      this._drawPortraitCover(ctx, heroImg, leftOffset, 0, 515, H - 40, r && h1.fallbackSprite(r), h1.bgDark, heroZoom);
    }

    // Vinheta na base + destaque/diminuição conforme quem fala
    const lgHero = ctx.createLinearGradient(0, H * 0.58, 0, H);
    lgHero.addColorStop(0, 'rgba(0,0,0,0)');
    lgHero.addColorStop(1, 'rgba(5,7,14,0.88)');
    ctx.fillStyle = lgHero;
    ctx.fillRect(leftOffset, 0, 560, H);

    if (bossTalking) {
      ctx.fillStyle = 'rgba(5, 8, 18, 0.44)';
      ctx.fillRect(leftOffset, 0, 560, H);
    }
    ctx.restore();

    // ==================== LADO DIREITO: VILÃO ====================
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(splitTop + rightOffset, 0);
    ctx.lineTo(W + rightOffset, 0);
    ctx.lineTo(W + rightOffset, H);
    ctx.lineTo(splitBot + rightOffset, H);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = d.bgDark;
    ctx.fillRect(430 + rightOffset, 0, 560, H);

    const bossZoom = bossTalking ? (1.05 + Math.sin(t * 9) * 0.01) : 1.01;
    const bossImg = getIntroPortrait(d.portrait);
    this._drawPortraitCover(ctx, bossImg, 445 + rightOffset, 0, 515, H - 40, r && d.fallbackSprite(r), d.bgDark, bossZoom);

    const lgBoss = ctx.createLinearGradient(0, H * 0.58, 0, H);
    lgBoss.addColorStop(0, 'rgba(0,0,0,0)');
    lgBoss.addColorStop(1, 'rgba(5,7,14,0.88)');
    ctx.fillStyle = lgBoss;
    ctx.fillRect(430 + rightOffset, 0, 560, H);

    if (heroTalking) {
      ctx.fillStyle = 'rgba(5, 8, 18, 0.44)';
      ctx.fillRect(430 + rightOffset, 0, 560, H);
    }
    ctx.restore();

    // ==================== DIVISÓRIA DIAGONAL ELÉTRICA ====================
    if (slide > 0.85) {
      ctx.save();
      ctx.strokeStyle = '#05060b';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(splitTop, -10);
      ctx.lineTo(splitBot, H + 10);
      ctx.stroke();

      // Brilho central colorido
      ctx.shadowColor = bossTalking ? d.accent : h1.color;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(splitTop, -10);
      ctx.lineTo(splitBot, H + 10);
      ctx.stroke();
      ctx.restore();
    }

    // ==================== FAIXAS DE NOME (ESTILO STREET FIGHTER) ====================
    const bannerIn = this.phase === 'SLIDE' ? this._easeOut((this.phaseTime - 0.35) / 0.45) : 1;
    if (bannerIn > 0) {
      const heroLabel = h2 ? `${h1.name} & ${h2.name}` : h1.name;
      const heroSub = h2 ? 'DUPLA CYBER' : h1.title;
      this._nameplateLeft(ctx, -(1 - bannerIn) * 380, 18, heroLabel, heroSub, h1.color, heroTalking);
      this._nameplateRight(ctx, W + (1 - bannerIn) * 380, 18, d.name, d.title, d.accent, bossTalking);
    }

    // ==================== EMBLEMA "VS" NO CENTRO ====================
    if (this.phase === 'SLIDE' || this.phase === 'TALK') {
      const vsIn = this.phase === 'SLIDE' ? this._easeOut((this.phaseTime - 0.42) / 0.28) : 1;
      if (vsIn > 0) {
        const vsY = this.phase === 'TALK' ? 196 : 242;
        const vsScale = this.phase === 'SLIDE'
          ? (2.4 - 1.4 * vsIn)
          : (0.76 + Math.sin(t * 4) * 0.025);
        this._drawVsBadge(ctx, 480, vsY, vsScale, h1.color, d.accent, vsIn);
      }
    }

    // Flash branco breve quando o VS bate na tela
    if (this.phase === 'SLIDE' && this.phaseTime >= 0.48 && this.phaseTime <= 0.66) {
      const fa = 1 - (this.phaseTime - 0.48) / 0.18;
      ctx.fillStyle = `rgba(255,255,255,${0.55 * fa})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();

    // ==================== CAIXA DE TRASH TALK NO RODAPÉ ====================
    if (this.phase === 'TALK' && speaking) {
      this._dialogBox(ctx, speaking, h1, d);
    } else if (this.phase === 'SLIDE' && this.phaseTime > 0.72) {
      this._introBannerBar(ctx, `${d.name} ENTRA NA ARENA!`, d.accent);
    }

    // ==================== GRITO FINAL "FIGHT!" ====================
    if (this.phase === 'FIGHT' || this.phase === 'OUT') {
      const p = this.phase === 'FIGHT' ? Math.min(1, this.phaseTime / 0.24) : 1;
      ctx.fillStyle = `rgba(0,0,0,${0.42 * p})`;
      ctx.fillRect(0, 0, W, H);
      this._bigSlantedText(ctx, 'HORA DA LUTA!', W / 2, 245, 42, '#ffe14d', '#ff3b30', p, 1 + (1 - p) * 1.4);
    }

    // Dica discreta para pular (com fundo escuro para não misturar com a linha central)
    if (this.phase === 'TALK') {
      ctx.save();
      ctx.font = '8px "Press Start 2P", monospace';
      const hint = 'ESC / P / TOQUE: PULAR';
      const hw = ctx.measureText(hint).width + 20;
      this._roundRect(ctx, W / 2 - hw / 2, 6, hw, 20, 6);
      ctx.fillStyle = 'rgba(6, 8, 16, 0.78)';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText(hint, W / 2, 16);
      ctx.restore();
    }
  }

  _nameplateLeft(ctx, x, y, name, subtitle, color, active) {
    const w = 365, h = 62;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - 26, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(8, 12, 24, 0.88)';
    ctx.fill();
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.strokeStyle = color;
    ctx.stroke();

    // Barra colorida lateral
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 8, h);

    let fs = 16;
    ctx.font = `${fs}px "Press Start 2P", monospace`;
    while (ctx.measureText(name).width > w - 48 && fs > 9) {
      fs--;
      ctx.font = `${fs}px "Press Start 2P", monospace`;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(name, x + 20, y + 12);

    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = color;
    ctx.fillText(subtitle, x + 20, y + 40);
    ctx.restore();
  }

  _nameplateRight(ctx, rightEdgeX, y, name, subtitle, color, active) {
    const w = 375, h = 62;
    const x = rightEdgeX - w;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 26, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(18, 8, 14, 0.88)';
    ctx.fill();
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.strokeStyle = color;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillRect(x + w - 8, y, 8, h);

    let fs = 16;
    ctx.font = `${fs}px "Press Start 2P", monospace`;
    while (ctx.measureText(name).width > w - 52 && fs > 9) {
      fs--;
      ctx.font = `${fs}px "Press Start 2P", monospace`;
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(name, x + w - 20, y + 12);

    ctx.font = '9px "Press Start 2P", monospace';
    ctx.fillStyle = color;
    ctx.fillText(subtitle, x + w - 20, y + 40);
    ctx.restore();
  }

  _drawVsBadge(ctx, cx, cy, scale, cLeft, cRight, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Losango escuro com brilho atrás do VS
    ctx.save();
    ctx.rotate(-0.14);
    ctx.shadowColor = cRight;
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#090b14';
    ctx.strokeStyle = '#ffe14d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(74, 0);
    ctx.lineTo(0, 56);
    ctx.lineTo(-74, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Texto VS com gradiente ouro/fogo
    ctx.font = '46px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0a0c16';
    ctx.strokeText('VS', 0, 4);

    const grad = ctx.createLinearGradient(0, -28, 0, 28);
    grad.addColorStop(0, '#fff7ad');
    grad.addColorStop(0.5, '#ffbe0b');
    grad.addColorStop(1, '#ff3b30');
    ctx.fillStyle = grad;
    ctx.fillText('VS', 0, 4);
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  _wrap(ctx, text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    words.forEach(wd => {
      const test = cur ? cur + ' ' + wd : wd;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = wd;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  _introBannerBar(ctx, text, accent) {
    const W = this.W;
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 20, 0.9)';
    ctx.fillRect(0, 444, W, 56);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 444, W, 3);
    ctx.fillRect(0, 497, W, 3);
    ctx.font = '16px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, 473);
    ctx.restore();
  }

  _dialogBox(ctx, speaking, h1, d) {
    const W = this.W;
    const isBoss = speaking.who === 'boss';
    const accent = isBoss ? d.accent : h1.color;
    const speakerName = isBoss ? d.name : h1.name;

    const x = 22, y = 398, w = W - 44, h = 126;
    ctx.save();
    // Sombra + fundo escuro estilo arcade
    this._roundRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = 'rgba(8, 11, 22, 0.92)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Etiqueta inclinada do falante (esquerda pro herói, direita pro chefão!)
    ctx.font = '12px "Press Start 2P", monospace';
    const tw = ctx.measureText(speakerName).width + 38;
    const tagX = isBoss ? (x + w - tw - 18) : (x + 18);
    const tagY = y - 22;
    ctx.beginPath();
    ctx.moveTo(tagX + 12, tagY);
    ctx.lineTo(tagX + tw, tagY);
    ctx.lineTo(tagX + tw - 12, tagY + 30);
    ctx.lineTo(tagX, tagY + 30);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#080b16';
    ctx.stroke();

    ctx.fillStyle = '#080b16';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(speakerName, tagX + tw / 2, tagY + 16);

    // Texto máquina de escrever
    ctx.font = '14px "Press Start 2P", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const shown = Math.min(speaking.text.length, Math.floor(this.lineTime * 40));
    const allLines = this._wrap(ctx, speaking.text, w - 68);
    let remaining = shown;
    allLines.slice(0, 3).forEach((ln, i) => {
      if (remaining <= 0) return;
      const part = ln.slice(0, remaining);
      remaining -= ln.length + 1;
      ctx.fillText(part, x + 30, y + 28 + i * 30);
    });

    // Seta piscando no canto quando termina de digitar
    if (shown >= speaking.text.length && Math.floor(this.total * 3) % 2 === 0) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(x + w - 38, y + h - 28);
      ctx.lineTo(x + w - 22, y + h - 28);
      ctx.lineTo(x + w - 30, y + h - 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _bigSlantedText(ctx, text, cx, cy, size, colorTop, colorBot, alpha, scale) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.transform(1, 0, -0.14, 1, 0, 0);
    ctx.font = `${size}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#090b14';
    ctx.strokeText(text, 0, 0);
    const grad = ctx.createLinearGradient(0, -size * 0.6, 0, size * 0.6);
    grad.addColorStop(0, colorTop);
    grad.addColorStop(1, colorBot);
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
}

window.BossIntroCutscene = BossIntroCutscene;
