/* ============================================================================
 * BOSS VS BOSS — ARENA STREET FIGHTER (P1 vs P2 / P1 vs CPU)
 * Controle os 6 chefões do jogo em lutas 1v1 melhor de 3 rounds com
 * barras de vida com damage trail, bloqueio, combos, projéteis, barra de
 * SUPER (100%), tela VS arcade, K.O. em câmera lenta e IA tática.
 * ============================================================================ */

const VERSUS_BOSS_ROSTER = [
  {
    id: 'KONG',
    name: 'KING KONG',
    shortName: 'KONG',
    title: 'TITÃ DE MANHATTAN',
    flag: '🇺🇸',
    country: 'MANHATTAN · EUA',
    mapX: 162,
    mapY: 66,
    portrait: 'assets/portraits/kong.jpg',
    thumb: 'assets/kong_hd/idle_1.png',
    accent: '#f97316',
    glow: '#fbbf24',
    hp: 1180,
    speed: 4.8,
    jumpPower: 14.8,
    targetH: 186,
    hitboxW: 112,
    hitboxH: 168,
    lightDmg: 62,
    lightFinisher: 102,
    lightCd: 0.23,
    heavyDmg: 128,
    stats: { power: 98, speed: 80, special: 88 },
    moves: {
      light: 'COMBO TITÂNICO',
      heavy: 'TERREMOTO (ARMOR)',
      proj: 'ROCHA QUICANTE',
      superName: 'FÚRIA DO REI KONG!'
    },
    winQuote: 'UGH! ESSA CIDADE TEM UM SÓ REI — E ELE ACABOU DE ESMAGAR VOCÊ!',
    roarSfx: () => typeof audio !== 'undefined' && audio.playKongRoar && audio.playKongRoar()
  },
  {
    id: 'MECHAGODZILLA',
    name: 'MECHAGODZILLA',
    shortName: 'MECHA-G',
    title: 'TITÃ APEX',
    flag: '🇯🇵',
    country: 'TÓQUIO · JAPÃO',
    mapX: 694,
    mapY: 88,
    portrait: 'assets/portraits/mechagodzilla.jpg',
    thumb: 'assets/mecha_hd/idle.png',
    accent: '#ef4444',
    glow: '#ff6b35',
    hp: 1220,
    speed: 4.3,
    jumpPower: 15.0,
    airJumpsMax: 1,
    canFly: true,
    flightMax: 1.35,
    targetH: 196,
    hitboxW: 124,
    hitboxH: 172,
    lightDmg: 58,
    lightFinisher: 96,
    lightCd: 0.23,
    heavyDmg: 124,
    stats: { power: 96, speed: 70, special: 96 },
    moves: {
      light: 'GARRA DE TITÂNIO',
      heavy: 'AVANÇO APEX (ARMOR)',
      proj: 'MÍSSEIS TELEG.',
      superName: 'PROTON SCREAM!'
    },
    winQuote: 'ALVO EXTERMINADO. 40 MIL TONELADAS DE AÇO SEMPRE VENCEM.',
    roarSfx: () => typeof audio !== 'undefined' && audio.playMechaRoar && audio.playMechaRoar()
  },
  {
    id: 'GHIDORAH',
    name: 'KING GHIDORAH',
    shortName: 'GHIDORAH',
    title: 'DRAGÃO DOURADO',
    flag: '🐉',
    country: 'MONTE FUJI · ÁSIA',
    mapX: 582,
    mapY: 74,
    portrait: 'assets/portraits/ghidorah.jpg',
    thumb: 'assets/ghidorah/roaring_stand.png',
    accent: '#eab308',
    glow: '#fde047',
    hp: 1150,
    speed: 4.9,
    jumpPower: 16.4,
    airJumpsMax: 2,
    canFly: true,
    flightMax: 2.1,
    targetH: 200,
    hitboxW: 122,
    hitboxH: 168,
    lightDmg: 54,
    lightFinisher: 92,
    lightCd: 0.21,
    heavyDmg: 118,
    stats: { power: 90, speed: 92, special: 96 },
    moves: {
      light: 'MORDIDA TRIPLA',
      heavy: 'VOO + RAIOS',
      proj: 'RAIOS GRAVITACIONAIS',
      superName: 'TEMPESTADE DO APOCALIPSE!'
    },
    winQuote: 'TRÊS CABEÇAS, UM IMPÉRIO. AJOELHE-SE DIANTE DO FALSO REI!',
    roarSfx: () => typeof audio !== 'undefined' && audio.playGhidorahRoar && audio.playGhidorahRoar()
  },
  {
    id: 'COCO',
    name: 'COCO RALADO',
    shortName: 'COCO',
    title: 'MONSTRO DA PRAIA',
    flag: '🇧🇷',
    country: 'PRAIA · BRASIL',
    mapX: 214,
    mapY: 152,
    portrait: 'assets/portraits/coco.jpg',
    thumb: 'assets/coco/idle_1.png',
    accent: '#f59e0b',
    glow: '#84cc16',
    hp: 1110,
    speed: 5.7,
    jumpPower: 15.6,
    targetH: 156,
    hitboxW: 98,
    hitboxH: 146,
    lightDmg: 48,
    lightFinisher: 86,
    lightCd: 0.16,
    heavyDmg: 112,
    stats: { power: 86, speed: 99, special: 88 },
    moves: {
      light: 'COMBO VELOZ',
      heavy: 'MORDIDA (+HP)',
      proj: 'DISPARO ÁCIDO',
      superName: 'CATACLISMO SIMBIONTE!'
    },
    winQuote: 'GRRR! VIROU COBERTURA DE BOLO NA MINHA PRAIA!',
    roarSfx: () => typeof audio !== 'undefined' && audio.playVenomRoar && audio.playVenomRoar()
  },
  {
    id: 'DOOM',
    name: 'DR. DOOM',
    shortName: 'DR. DOOM',
    title: 'MONARCA DE LATVÉRIA',
    flag: '🇪🇺',
    country: 'LATVÉRIA · EUROPA',
    mapX: 368,
    mapY: 56,
    portrait: 'assets/portraits/doom.jpg',
    thumb: 'assets/doom/idle.png',
    accent: '#22c55e',
    glow: '#34d399',
    hp: 1120,
    speed: 5.7,
    jumpPower: 16.8,
    airJumpsMax: 2,
    canFly: true,
    flightMax: 2.4,
    airDashMax: 2,
    targetH: 118,
    hitboxW: 72,
    hitboxH: 112,
    lightDmg: 52,
    lightFinisher: 90,
    lightCd: 0.19,
    heavyDmg: 116,
    stats: { power: 89, speed: 95, special: 98 },
    moves: {
      light: 'PALMA ARCANA',
      heavy: 'REFLETOR + TROVÃO',
      proj: 'FEIXE AÉREO',
      superName: 'JULGAMENTO DE DOOM!'
    },
    winQuote: 'DOOM NÃO PERDE. SUA DERROTA JÁ ESTAVA ESCRITA.',
    roarSfx: () => typeof audio !== 'undefined' && audio.playDoomBlast && audio.playDoomBlast()
  },
  {
    id: 'ANALFABETUS',
    name: 'ANALFABETUS',
    shortName: 'ANALFABETUS',
    title: 'LORDE DAS RASURAS',
    flag: '🇪🇬',
    country: 'BIBLIOTECA · EGITO',
    mapX: 396,
    mapY: 118,
    portrait: 'assets/portraits/analfabetus.jpg',
    thumb: 'assets/analfabetus/idle.png',
    accent: '#ec4899',
    glow: '#f43f5e',
    hp: 1130,
    speed: 5.2,
    jumpPower: 15.2,
    targetH: 162,
    hitboxW: 98,
    hitboxH: 150,
    lightDmg: 54,
    lightFinisher: 92,
    lightCd: 0.20,
    heavyDmg: 118,
    stats: { power: 90, speed: 93, special: 99 },
    moves: {
      light: 'CORTE DE RASURA',
      heavy: 'TELEPORTE GLITCH',
      proj: 'CHUVA DE ERROS',
      superName: 'APAGÃO DO CONHECIMENTO!'
    },
    winQuote: 'NÓIS VENCEU FÁCIL! VOU RASURAR O TEU NOME DA HISTÓRIA!',
    roarSfx: () => typeof audio !== 'undefined' && audio.playAnalfabetusGlitch && audio.playAnalfabetusGlitch()
  },
  {
    id: 'THOR',
    name: 'THOR',
    shortName: 'THOR',
    title: 'DEUS DO TROVÃO',
    flag: '⚡',
    country: 'ASGARD · NOVE REINOS',
    mapX: 430,
    mapY: 36,
    portrait: 'assets/portraits/thor.jpg?v=3.8.1',
    thumb: 'assets/thor_hd/idle.png',
    accent: '#00d9ff',
    glow: '#7dd3fc',
    hp: 1150,
    speed: 5.4,
    jumpPower: 16.2,
    airJumpsMax: 2,
    canFly: true,
    flightMax: 1.9,
    airDashMax: 1,
    targetH: 138,
    hitboxW: 78,
    hitboxH: 126,
    lightDmg: 56,
    lightFinisher: 96,
    lightCd: 0.20,
    heavyDmg: 122,
    stats: { power: 95, speed: 92, special: 99 },
    moves: {
      light: 'GOLPE DO MJOLNIR',
      heavy: 'IMPACTO DO TROVÃO',
      proj: 'MJOLNIR BOOMERANG',
      superName: 'TEMPESTADE DE ASGARD!'
    },
    winQuote: 'PELO PODER DE ASGARD! NENHUM TITÃ RESISTE AO TROVÃO DO MJOLNIR!',
    roarSfx: () => typeof audio !== 'undefined' && audio.playBossWarning && audio.playBossWarning()
  },
  {
    id: 'BILLY',
    name: 'BILLY',
    shortName: 'BILLY',
    title: 'JACARÉ RAMBO DO PÂNTANO',
    flag: '🐊',
    country: 'PANTANAL · BRASIL',
    mapX: 255,
    mapY: 138,
    portrait: 'assets/portraits/billy.jpg?v=3.9.0',
    thumb: 'assets/billy_hd/idle.png',
    accent: '#22c55e',
    glow: '#86efac',
    hp: 1220,
    speed: 5.0,
    jumpPower: 15.6,
    airJumpsMax: 1,
    canFly: false,
    flightMax: 0,
    airDashMax: 1,
    targetH: 146,
    hitboxW: 86,
    hitboxH: 132,
    lightDmg: 58,
    lightFinisher: 98,
    lightCd: 0.21,
    heavyDmg: 118,
    stats: { power: 94, speed: 82, special: 98 },
    moves: {
      light: 'PORRADA DE JACARÉ',
      heavy: 'CHUTE + BAZUCA!',
      proj: 'RAJADA DE AK-47',
      superName: 'CHUTE & BAZUCA TOTAL!'
    },
    winQuote: 'NO MEU PÂNTANO QUEM MANDA É A AK-47 E A BAZUCA! CHORA PRO JACARÉ!',
    roarSfx: () => typeof audio !== 'undefined' && (audio.playKongRoar ? audio.playKongRoar() : audio.playExplosion && audio.playExplosion(true))
  }
];

const VERSUS_ARENAS = [
  {
    id: 'manhattan',
    name: 'MANHATTAN NEON 3D',
    bgPath: 'assets/arenas/manhattan_3d.jpg?v=3.7.0',
    weather: 'rain',
    reflectAlpha: 0.22,
    skyTop: '#080b1c',
    skyMid: '#1b1442',
    skyBot: '#3a1a47',
    floorTop: '#262b40',
    floorBot: '#0f1320',
    lineColor: '#38bdf8',
    accent: '#00d9ff'
  },
  {
    id: 'volcano',
    name: 'CALDEIRA APEX 3D',
    bgPath: 'assets/arenas/volcano_3d.jpg?v=3.7.0',
    weather: 'embers',
    reflectAlpha: 0.14,
    skyTop: '#160606',
    skyMid: '#3d0e0a',
    skyBot: '#7c1f0c',
    floorTop: '#331c18',
    floorBot: '#140b09',
    lineColor: '#f97316',
    accent: '#ff5500'
  },
  {
    id: 'library',
    name: 'TEMPLO DO CAOS 3D',
    bgPath: 'assets/arenas/temple_3d.jpg?v=3.7.0',
    weather: 'arcane',
    reflectAlpha: 0.20,
    skyTop: '#09071a',
    skyMid: '#1f103d',
    skyBot: '#42124d',
    floorTop: '#291c3a',
    floorBot: '#100a19',
    lineColor: '#c084fc',
    accent: '#a855f7'
  }
];

class BossFighter {
  constructor(rosterDef, playerNum, spawnX, groundY) {
    this.def = rosterDef;
    this.id = rosterDef.id;
    this.playerNum = playerNum; // 1 or 2
    this.x = spawnX;
    this.groundY = groundY;
    this.width = rosterDef.hitboxW;
    this.height = rosterDef.hitboxH;
    this.y = groundY - this.height;
    this.vx = 0;
    this.vy = 0;
    this.facing = playerNum === 1 ? 1 : -1;
    this.onGround = true;

    this.maxHp = rosterDef.hp;
    this.hp = rosterDef.hp;
    this.displayHp = rosterDef.hp; // damage trail
    this.superMeter = 0; // 0..100

    this.state = 'IDLE'; // IDLE, WALK, JUMP, BLOCK, DASH, LIGHT, HEAVY, PROJ, SUPER, HURT, KO, VICTORY
    this.stateTimer = 0;
    this.stateDuration = 0.2;
    this.animTime = 0;
    this.comboStep = 0;
    this.comboResetTimer = 0;
    this.hitComboCount = 0;
    this.hitComboTimer = 0;

    this.lightCd = 0;
    this.heavyCd = 0;
    this.projCd = 0;
    this.dashCd = 0;
    this.invulnTimer = 0;
    this.shieldTimer = 0;
    this.armorTimer = 0;
    this.flashTimer = 0;
    this.hitApplied = false;
    this.isBlocking = false;
    this.guardMax = 100;
    this.guardHp = 100;
    this.guardBrokenTimer = 0;
    this.parryWindow = 0;
    this.parryCd = 0;
    this.isDead = false;
    this.damageTakenThisRound = 0;

    this.prevKeys = {};
    this.airJumps = rosterDef.airJumpsMax || 0;
    this.canFly = Boolean(rosterDef.canFly);
    this.flightMax = rosterDef.flightMax || 0;
    this.flightEnergy = this.flightMax;
    this.isFlying = false;
    this.airDashMax = rosterDef.airDashMax || 1;
    this.airDashCount = this.airDashMax;
    this.lastTapDir = 0;
    this.lastTapTimer = 0;
    this.aiDecisionTimer = 0.35;
    this.aiActionCd = 0.45;
    this.aiBlockTimer = 0;
    this.aiLastThreatId = '';
    this.aiIntent = 'APPROACH';
    this.afterimages = [];
  }

  get centerX() { return this.x + this.width * 0.5; }
  get centerY() { return this.y + this.height * 0.5; }
}

class BossVersusMode {
  constructor() {
    this.active = false;
    this.selectOpen = false;
    this.matchType = 'P1_VS_CPU'; // 'P1_VS_P2' | 'P1_VS_CPU'
    this.cpuDifficulty = 'NORMAL'; // 'EASY' | 'NORMAL' | 'HARD'
    this.p1BossId = 'KONG';
    this.p2BossId = 'MECHAGODZILLA';
    this.activePickSide = 1;
    this.p1Locked = false;
    this.p2Locked = false;
    this.arenaIdx = 0;

    this.phase = 'IDLE'; // VS_INTRO, ROUND_BANNER, FIGHT, SUPER_FREEZE, KO_SLOWMO, MATCH_OVER
    this.phaseTimer = 0;
    this.roundNum = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.roundTimer = 99;
    this.winnerNum = 0;
    this.koBannerText = 'K.O.!';

    this.f1 = null;
    this.f2 = null;
    this.projectiles = [];
    this.shockwaves = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lightningBolts = [];
    this.superBeams = [];
    this.attackArcs = [];

    this.hitStop = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.superFreezeTimer = 0;
    this.superFreezeFighter = null;
    this.superFreezeName = '';
    this.kongSuperSeq = null;
    this.billySuperSeq = null;
    this.matchTime = 0;

    this.keys = {};
    this.portraitCache = {};
    this.camPanX = 0;
    this.weatherParticles = [];
    for (let i = 0; i < 42; i++) {
      this.weatherParticles.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        speed: 0.6 + Math.random() * 1.4,
        size: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2
      });
    }
    this.gameRef = null;
    this._bound = false;
    this._rafLast = 0;

    // Preload 3D stage backdrops immediately so the first Boss vs Boss fight NEVER shows a fallback!
    if (typeof Image !== 'undefined') {
      VERSUS_ARENAS.forEach(a => this.getPortrait(a.bgPath));
    }
  }

  getRoster() {
    return VERSUS_BOSS_ROSTER;
  }

  getDef(id) {
    return VERSUS_BOSS_ROSTER.find(b => b.id === id) || VERSUS_BOSS_ROSTER[0];
  }

  getPortrait(path) {
    if (!path) return null;
    if (!this.portraitCache[path]) {
      const img = new Image();
      img.decoding = 'async';
      this.portraitCache[path] = img;
      if (typeof renderer !== 'undefined' && renderer._loadImageResilient) {
        renderer._loadImageResilient(img, path);
      } else {
        img.src = path;
      }
    } else {
      const img = this.portraitCache[path];
      if (img._failed && !img._loading && typeof renderer !== 'undefined' && renderer._loadImageResilient) {
        renderer._loadImageResilient(img, path);
      }
    }
    return this.portraitCache[path];
  }

  bindListeners(game) {
    this.gameRef = game;
    if (this._bound) return;
    this._bound = true;

    const moveCursor = (side, dCol, dRow) => {
      const ids = VERSUS_BOSS_ROSTER.map(b => b.id);
      const curId = side === 1 ? this.p1BossId : this.p2BossId;
      const idx = Math.max(0, ids.indexOf(curId));
      const cols = 3;
      const len = ids.length;
      let nextIdx = idx;
      if (dCol !== 0) {
        nextIdx = (idx + dCol + len) % len;
      } else if (dRow !== 0) {
        const rows = Math.ceil(len / cols);
        const col = idx % cols;
        const row = (Math.floor(idx / cols) + dRow + rows) % rows;
        nextIdx = Math.min(len - 1, row * cols + col);
      }
      const nextId = ids[nextIdx];
      if (side === 1) { this.p1BossId = nextId; this.p1Locked = false; }
      else { this.p2BossId = nextId; this.p2Locked = false; }
      if (typeof audio !== 'undefined' && audio.playMenuSelect) audio.playMenuSelect();
      this.renderSelectUI();
    };

    window.addEventListener('keydown', (e) => {
      if (this.selectOpen && !this.active) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        if (e.code === 'Escape') { this.closeSelectModal(); return; }
        if (e.code === 'Enter' || e.code === 'Space') { this.startMatch(this.gameRef); return; }
        // P1 cursor on shared 3x2 SF2 grid
        if (e.code === 'KeyA') moveCursor(1, -1, 0);
        else if (e.code === 'KeyD') moveCursor(1, 1, 0);
        else if (e.code === 'KeyW') moveCursor(1, 0, -1);
        else if (e.code === 'KeyS') moveCursor(1, 0, 1);
        else if (e.code === 'KeyJ' || e.code === 'KeyF') {
          this.p1Locked = !this.p1Locked;
          const d = this.getDef(this.p1BossId);
          if (this.p1Locked && d && d.roarSfx) d.roarSfx();
          this.renderSelectUI();
          if (this.p1Locked && (this.p2Locked || this.matchType === 'P1_VS_CPU')) {
            setTimeout(() => { if (this.selectOpen && !this.active && this.p1Locked) this.startMatch(this.gameRef); }, 420);
          }
        }
        // P2 / CPU rival cursor on shared 3x2 SF2 grid
        else if (e.code === 'ArrowLeft') moveCursor(2, -1, 0);
        else if (e.code === 'ArrowRight') moveCursor(2, 1, 0);
        else if (e.code === 'ArrowUp') moveCursor(2, 0, -1);
        else if (e.code === 'ArrowDown') moveCursor(2, 0, 1);
        else if (e.code === 'Numpad1' || e.code === 'KeyM') {
          this.p2Locked = !this.p2Locked;
          const d = this.getDef(this.p2BossId);
          if (this.p2Locked && d && d.roarSfx) d.roarSfx();
          this.renderSelectUI();
          if (this.p1Locked && this.p2Locked) {
            setTimeout(() => { if (this.selectOpen && !this.active && this.p1Locked && this.p2Locked) this.startMatch(this.gameRef); }, 420);
          }
        }
        return;
      }

      if (!this.active) return;
      this.keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape') {
        this.exitToSelect();
        return;
      }
      if (this.phase === 'VS_INTRO' && this.phaseTimer > 0.55) {
        this.startRoundBanner();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      this.keys = {};
    });

    const canvas = game && game.canvas;
    if (canvas && canvas.addEventListener) {
      canvas.addEventListener('pointerdown', () => {
        if (this.active && this.phase === 'VS_INTRO' && this.phaseTimer > 0.45) {
          this.startRoundBanner();
        }
      });
    }
  }

  openSelectModal(game) {
    this.bindListeners(game);
    if (typeof renderer !== 'undefined') {
      if (renderer.ensureBossById) {
        // Prioritize ONLY the currently selected fighters first so 4G isn't flooded with 125 requests!
        renderer.ensureBossById(this.p1BossId);
        renderer.ensureBossById(this.p2BossId);
      }
      if (!renderer.isMobile && renderer.ensureMapBossSprites) {
        renderer.ensureMapBossSprites(1);
        renderer.ensureMapBossSprites(2);
      }
    }
    VERSUS_BOSS_ROSTER.forEach(b => this.getPortrait(b.portrait));
    VERSUS_ARENAS.forEach(a => this.getPortrait(a.bgPath));

    const isTouch = (typeof window !== 'undefined') && (
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window)
    );
    if (isTouch && !this._modePickedByUser) {
      this.matchType = 'P1_VS_CPU';
    }

    const modal = document.getElementById('boss-versus-screen');
    if (!modal) return;
    ['start-screen', 'map-select-screen', 'gameover-screen', 'victory-screen', 'pause-screen'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    this.selectOpen = true;
    this.activePickSide = 1;
    this.p1Locked = false;
    this.p2Locked = false;
    this._setCampaignChromeVisible(false);
    modal.style.display = 'flex';
    this.renderSelectUI();
  }

  closeSelectModal() {
    this.selectOpen = false;
    const modal = document.getElementById('boss-versus-screen');
    if (modal) modal.style.display = 'none';
    this._setCampaignChromeVisible(true);
    const start = document.getElementById('start-screen');
    if (start) start.style.display = 'flex';
  }

  _setCampaignChromeVisible(visible) {
    ['hud-layer', 'btn-toggle-fullscreen', 'btn-toggle-audio'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = visible ? '' : 'none';
    });
  }

  renderSelectUI() {
    const sharedGrid = document.getElementById('sf-shared-grid');
    const modeP2Btn = document.getElementById('bv-mode-pvp');
    const modeCpuBtn = document.getElementById('bv-mode-cpu');
    const p2Heading = document.getElementById('bv-p2-heading');
    const arenaLabel = document.getElementById('bv-arena-name');
    const arenaThumb = document.getElementById('bv-arena-thumb');
    const diffRow = document.getElementById('bv-diff-row');
    const pickP1Btn = document.getElementById('sf-pick-p1');
    const pickP2Btn = document.getElementById('sf-pick-p2');

    if (modeP2Btn) modeP2Btn.classList.toggle('active', this.matchType === 'P1_VS_P2');
    if (modeCpuBtn) modeCpuBtn.classList.toggle('active', this.matchType === 'P1_VS_CPU');
    const p2Short = this.matchType === 'P1_VS_P2' ? '2P' : 'CPU';
    if (p2Heading) p2Heading.textContent = p2Short;
    if (pickP1Btn) pickP1Btn.classList.toggle('active', this.activePickSide === 1);
    if (pickP2Btn) {
      pickP2Btn.classList.toggle('active', this.activePickSide === 2);
      pickP2Btn.textContent = this.matchType === 'P1_VS_P2' ? '🎯 ESCOLHER 2P' : '🎯 ESCOLHER CPU';
    }
    const curArena = VERSUS_ARENAS[this.arenaIdx % VERSUS_ARENAS.length];
    if (arenaLabel) arenaLabel.textContent = curArena.name;
    if (arenaThumb) arenaThumb.src = curArena.bgPath;
    if (diffRow) {
      diffRow.style.display = this.matchType === 'P1_VS_CPU' ? 'flex' : 'none';
      diffRow.querySelectorAll('.cc-diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.diff === this.cpuDifficulty);
        if (!btn.dataset.bound) {
          btn.dataset.bound = '1';
          btn.addEventListener('click', () => {
            this.cpuDifficulty = btn.dataset.diff || 'NORMAL';
            if (typeof audio !== 'undefined' && audio.playMenuSelect) audio.playMenuSelect();
            this.renderSelectUI();
          });
        }
      });
    }

    const b1 = this.getDef(this.p1BossId);
    const b2 = this.getDef(this.p2BossId);
    if (typeof renderer !== 'undefined' && renderer.ensureBossById) {
      renderer.ensureBossById(this.p1BossId);
      renderer.ensureBossById(this.p2BossId);
    }

    // 1. Update Cyber Classica Matchup Ribbon
    const matchupEl = document.getElementById('cc-matchup-ribbon');
    if (matchupEl) {
      matchupEl.innerHTML = `<span>${b1.flag} ${b1.country}</span><strong class="cc-vs-spark">⚡ VS ⚡</strong><span>${b2.flag} ${b2.country}</span>`;
    }

    // 2. Update Shared 4x2 Cyber Classica Roster Grid (7 Fighters + Random!)
    if (sharedGrid) {
      const cellsHtml = VERSUS_BOSS_ROSTER.map(b => {
        const is1 = b.id === this.p1BossId;
        const is2 = b.id === this.p2BossId;
        const cls = [
          'cc-roster-cell',
          is1 ? 'sel-p1' : '',
          is2 ? 'sel-p2' : '',
          is1 && is2 ? 'sel-both' : ''
        ].filter(Boolean).join(' ');
        return `
          <button type="button" class="${cls}" data-boss="${b.id}" style="--bv-accent:${b.accent}">
            ${is1 ? `<span class="cc-cursor-badge p1">${this.p1Locked ? '✔1P' : '1P'}</span>` : ''}
            ${is2 ? `<span class="cc-cursor-badge p2">${this.p2Locked ? '✔' + p2Short : p2Short}</span>` : ''}
            <div class="cc-cell-img-wrap">
              <img src="${b.portrait}" alt="${b.name}" class="cc-cell-img" loading="eager">
            </div>
            <span class="cc-cell-name">${b.shortName}</span>
          </button>
        `;
      }).join('');
      const randomHtml = `
        <button type="button" class="cc-roster-cell cc-random-cell" data-boss="RANDOM" title="Sortear lutador aleatório">
          <div class="cc-cell-img-wrap">
            <div class="cc-random-glyph">🎲</div>
          </div>
          <span class="cc-cell-name">ALEATÓRIO</span>
        </button>
      `;
      sharedGrid.innerHTML = cellsHtml + randomHtml;
      sharedGrid.querySelectorAll('.cc-roster-cell').forEach(btn => {
        btn.addEventListener('click', () => this._handleGridPick(btn.dataset.boss));
      });
    }

    // 3. Update Left (1P) & Right (2P/CPU) Cyber Classica Fighter Cards
    const updateSide = (num, b, locked) => {
      const nameEl = document.getElementById(`sf-p${num}-name`);
      const titleEl = document.getElementById(`sf-p${num}-title`);
      const imgEl = document.getElementById(`sf-p${num}-portrait`);
      const countryEl = document.getElementById(`sf-p${num}-country`);
      const lockEl = document.getElementById(`sf-p${num}-lock`);
      const statsEl = document.getElementById(`sf-p${num}-stats`);
      const frameEl = document.getElementById(`sf-p${num}-frame`);
      if (nameEl) { nameEl.textContent = b.name; nameEl.style.color = b.glow; }
      if (titleEl) titleEl.textContent = b.title;
      if (imgEl) imgEl.src = b.portrait;
      if (countryEl) countryEl.textContent = `${b.flag} ${b.country}`;
      if (lockEl) {
        lockEl.textContent = locked ? '✔ PRONTO' : (num === this.activePickSide ? '▸ SELECIONANDO' : 'AGUARDANDO');
        lockEl.classList.toggle('locked', locked);
      }
      if (frameEl) frameEl.style.borderColor = locked ? '#ffcc00' : (num === 1 ? '#00d9ff' : '#ff2a6d');
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="cc-stat-row"><span>FOR</span><div><i style="width:${b.stats.power}%;background:${b.accent}"></i></div></div>
          <div class="cc-stat-row"><span>VEL</span><div><i style="width:${b.stats.speed}%;background:#00d9ff"></i></div></div>
          <div class="cc-stat-row"><span>ESP</span><div><i style="width:${b.stats.special}%;background:#ffcc00"></i></div></div>
          <div class="cc-moves-mini">
            <span>👊 ${b.moves.light}</span>
            <span>💥 ${b.moves.heavy}</span>
            <span>🔥 ${b.moves.proj}</span>
            <span class="cc-super-tag">★ ${b.moves.superName}</span>
          </div>
        `;
      }
    };

    updateSide(1, b1, this.p1Locked);
    updateSide(2, b2, this.p2Locked);
  }

  _handleGridPick(bossId) {
    let pickedId = bossId;
    if (pickedId === 'RANDOM') {
      const curId = this.activePickSide === 1 ? this.p1BossId : this.p2BossId;
      const pool = VERSUS_BOSS_ROSTER.filter(b => b.id !== curId);
      const chosen = pool[Math.floor(Math.random() * pool.length)] || VERSUS_BOSS_ROSTER[0];
      pickedId = chosen.id;
    }
    if (this.activePickSide === 1) {
      this.p1BossId = pickedId;
      this.p1Locked = true;
      const d = this.getDef(pickedId);
      if (d && d.roarSfx) d.roarSfx();
      this.activePickSide = 2;
    } else {
      this.p2BossId = pickedId;
      this.p2Locked = true;
      const d = this.getDef(pickedId);
      if (d && d.roarSfx) d.roarSfx();
    }
    this.renderSelectUI();
  }

  startMatch(game) {
    this.bindListeners(game || this.gameRef);
    const g = this.gameRef;
    if (!g) return;

    if (typeof renderer !== 'undefined') {
      if (renderer.ensureBossById) {
        // Prioritize active fighters' sprites first (only ~20 files instead of 125 on 4G!)
        renderer.ensureBossById(this.p1BossId);
        renderer.ensureBossById(this.p2BossId);
      } else if (renderer.ensureMapBossSprites) {
        renderer.ensureMapBossSprites(1);
        renderer.ensureMapBossSprites(2);
      }
    }

    // Hide all overlays & standard campaign HUD
    ['start-screen', 'map-select-screen', 'boss-versus-screen', 'gameover-screen', 'victory-screen', 'pause-screen', 'boss-versus-victory'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    this._setCampaignChromeVisible(false);
    const bossHud = document.getElementById('boss-hud');
    if (bossHud) bossHud.style.display = 'none';
    if (g.pauseBtn) g.pauseBtn.style.display = 'none';

    // Show back button / mobile controls if touch
    const exitBtn = document.getElementById('bv-exit-btn');
    if (exitBtn) exitBtn.style.display = 'inline-flex';

    // Relabel mobile buttons for fighting mode
    this._setMobileFighterLabels(true);

    this.selectOpen = false;
    this.active = true;
    g.state = 'BOSS_VERSUS';
    this.roundNum = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.winnerNum = 0;
    this.matchTime = 0;
    this.keys = {};
    if (g.input && g.input.reset) g.input.reset();

    this.setupRoundEntities();

    this.phase = 'VS_INTRO';
    this.phaseTimer = 0;

    if (typeof audio !== 'undefined') {
      if (audio.init) audio.init();
      if (audio.playBossWarning) audio.playBossWarning();
      if (audio.setBossMusic) audio.setBossMusic(true, 'FINAL');
      if (audio.startBGM) audio.startBGM();
    }
    const d1 = this.getDef(this.p1BossId);
    if (d1 && d1.roarSfx) d1.roarSfx();
  }

  setupRoundEntities() {
    const H = (this.gameRef && this.gameRef.canvas) ? this.gameRef.canvas.height : 540;
    const groundY = H - 72;
    const d1 = this.getDef(this.p1BossId);
    const d2 = this.getDef(this.p2BossId);

    this.f1 = new BossFighter(d1, 1, 180, groundY);
    this.f2 = new BossFighter(d2, 2, 960 - 180 - d2.hitboxW, groundY);
    if (this.matchType === 'P1_VS_CPU') {
      const hpMul = this.cpuDifficulty === 'EASY' ? 0.84 : (this.cpuDifficulty === 'HARD' ? 1.0 : 0.92);
      this.f2.maxHp = Math.round(this.f2.maxHp * hpMul);
      this.f2.hp = this.f2.maxHp;
      this.f2.displayHp = this.f2.maxHp;
    }
    this.f1.facing = 1;
    this.f2.facing = -1;

    this.projectiles = [];
    this.shockwaves = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lightningBolts = [];
    this.superBeams = [];
    this.attackArcs = [];
    this.roundTimer = 99;
    this.hitStop = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.superFreezeTimer = 0;
    this.superFreezeFighter = null;
    this.kongSuperSeq = null;
    this.billySuperSeq = null;
  }

  startRoundBanner() {
    this.phase = 'ROUND_BANNER';
    this.phaseTimer = 0;
    if (typeof audio !== 'undefined' && audio.playAnnounceJingle) audio.playAnnounceJingle();
  }

  exitToSelect() {
    this.active = false;
    this.phase = 'IDLE';
    this.keys = {};
    this.kongSuperSeq = null;
    this.billySuperSeq = null;
    this._setMobileFighterLabels(false);
    const exitBtn = document.getElementById('bv-exit-btn');
    if (exitBtn) exitBtn.style.display = 'none';
    const winModal = document.getElementById('boss-versus-victory');
    if (winModal) winModal.style.display = 'none';
    if (typeof audio !== 'undefined' && audio.stopBGM) audio.stopBGM();
    if (this.gameRef) {
      if (this.gameRef.input && this.gameRef.input.reset) this.gameRef.input.reset();
      this.gameRef.state = 'MENU';
    }
    this.openSelectModal(this.gameRef);
  }

  exitToMainMenu() {
    this.active = false;
    this.selectOpen = false;
    this.phase = 'IDLE';
    this.keys = {};
    this.kongSuperSeq = null;
    this.billySuperSeq = null;
    this._setMobileFighterLabels(false);
    this._setCampaignChromeVisible(true);
    const exitBtn = document.getElementById('bv-exit-btn');
    if (exitBtn) exitBtn.style.display = 'none';
    const winModal = document.getElementById('boss-versus-victory');
    if (winModal) winModal.style.display = 'none';
    const selModal = document.getElementById('boss-versus-screen');
    if (selModal) selModal.style.display = 'none';
    if (typeof audio !== 'undefined' && audio.stopBGM) audio.stopBGM();
    if (this.gameRef) {
      if (this.gameRef.input && this.gameRef.input.reset) this.gameRef.input.reset();
      this.gameRef.state = 'MENU';
    }
    const start = document.getElementById('start-screen');
    if (start) start.style.display = 'flex';
  }

  _setMobileFighterLabels(on) {
    const map = [
      ['btn-touch-shoot', on ? '👊 SOCO' : 'ATACAR'],
      ['btn-touch-bomb', on ? '💥 ESP' : 'ESPECIAL'],
      ['btn-touch-special', on ? '🔥 PROJ' : 'ULT'],
      ['btn-touch-companion', on ? '★ SUPER' : 'PETS'],
      ['btn-touch-dash', on ? '💨 DASH' : 'DASH'],
      ['btn-touch-enter', on ? '🛡️ DEF' : '🚜 SLUG']
    ];
    map.forEach(([id, txt]) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (on && !el.dataset.origLabel) el.dataset.origLabel = el.textContent;
      el.textContent = on ? txt : (el.dataset.origLabel || txt);
    });
    const defBtn = document.getElementById('btn-touch-enter');
    if (defBtn) {
      if (on) {
        defBtn.style.display = 'inline-flex';
        defBtn.style.borderColor = '#38bdf8';
        defBtn.style.boxShadow = '0 0 12px rgba(56, 189, 248, 0.55)';
      } else {
        defBtn.style.display = '';
        defBtn.style.borderColor = '';
        defBtn.style.boxShadow = '';
      }
    }
  }

  // Read unified input for Fighter 1 or Fighter 2
  readFighterInput(f, opp, dt = 1 / 60) {
    const k = this.keys;
    const gi = (this.gameRef && this.gameRef.input && this.gameRef.input.keys) ? this.gameRef.input.keys : {};
    const anyKey = (...codes) => codes.some(c => Boolean(c && (k[c] || gi[c])));

    if (f.playerNum === 1) {
      // Allow arrow keys in P1 vs CPU mode + mobile touch controls
      const allowArrows = (this.matchType === 'P1_VS_CPU');
      const downPressed = anyKey('KeyS', 'TouchDown', allowArrows ? 'ArrowDown' : '');
      return {
        left: anyKey('KeyA', 'TouchLeft', allowArrows ? 'ArrowLeft' : ''),
        right: anyKey('KeyD', 'TouchRight', allowArrows ? 'ArrowRight' : ''),
        up: anyKey('KeyW', 'Space', 'TouchJump', 'TouchUp', allowArrows ? 'ArrowUp' : ''),
        down: downPressed,
        guard: downPressed || anyKey('KeyE', 'KeyC', 'TouchEnter'),
        light: anyKey('KeyJ', 'KeyF', 'TouchShoot'),
        heavy: anyKey('KeyK', 'KeyG', 'TouchBomb'),
        proj: anyKey('KeyL', 'KeyH', 'TouchSpecial'),
        superBtn: anyKey('KeyR', 'KeyT', 'Semicolon', 'Backslash', 'TouchCompanion'),
        dash: anyKey('ShiftLeft', 'KeyQ', 'TouchDash')
      };
    }

    if (this.matchType === 'P1_VS_P2') {
      const downPressed = anyKey('ArrowDown');
      return {
        left: anyKey('ArrowLeft'),
        right: anyKey('ArrowRight'),
        up: anyKey('ArrowUp'),
        down: downPressed,
        guard: downPressed || anyKey('KeyO', 'Numpad5'),
        light: anyKey('Numpad1', 'KeyM'),
        heavy: anyKey('Numpad2', 'Comma'),
        proj: anyKey('Numpad3', 'Period'),
        superBtn: anyKey('Numpad4', 'KeyU'),
        dash: anyKey('Numpad0', 'KeyI', 'ShiftRight')
      };
    }

    // CPU AI Controller
    return this.computeAIInput(f, opp, dt);
  }

  computeAIInput(f, opp, rawDt = 1 / 60) {
    const out = { left: false, right: false, up: false, down: false, guard: false, light: false, heavy: false, proj: false, superBtn: false, dash: false };
    if (!opp || opp.isDead) return out;

    const dt = Math.min(Math.max(rawDt || (1 / 60), 0.001), 0.05);
    const dx = opp.centerX - f.centerX;
    const absDx = Math.abs(dx);
    const dir = dx >= 0 ? 1 : -1;

    // Difficulty tuning (NORMAL is fun & fair — NO 60Hz input reading!)
    const cfg = this.cpuDifficulty === 'EASY'
      ? { blockChance: 0.12, projBlockChance: 0.20, actMin: 0.72, actMax: 1.18, superChance: 0.28, whiffPause: 0.78 }
      : (this.cpuDifficulty === 'HARD'
        ? { blockChance: 0.42, projBlockChance: 0.55, actMin: 0.24, actMax: 0.46, superChance: 0.65, whiffPause: 0.30 }
        : { blockChance: 0.22, projBlockChance: 0.34, actMin: 0.44, actMax: 0.80, superChance: 0.45, whiffPause: 0.56 });

    if (f.aiActionCd > 0) f.aiActionCd -= dt;
    if (f.aiBlockTimer > 0) {
      f.aiBlockTimer -= dt;
      out.down = true;
      return out;
    }

    // Decide ONCE per incoming threat (never re-roll 60 times per second!)
    const threatProj = this.projectiles.find(p =>
      p.ownerNum !== f.playerNum &&
      Math.abs(p.x - f.centerX) < 155 &&
      Math.sign(p.vx) === Math.sign(f.centerX - p.x)
    );
    if (threatProj && f.onGround) {
      const threatId = `P_${threatProj.kind}_${Math.round(threatProj.life * 2)}`;
      if (f.aiLastThreatId !== threatId) {
        f.aiLastThreatId = threatId;
        if (Math.random() < cfg.projBlockChance) {
          if (Math.random() < 0.32) { out.up = true; return out; }
          f.aiBlockTimer = 0.28;
          out.down = true;
          return out;
        }
      }
    }

    if (absDx < 170 && (opp.state === 'LIGHT' || opp.state === 'HEAVY' || opp.state === 'SUPER')) {
      const threatId = `M_${opp.state}_${opp.comboStep}_${Math.floor(opp.stateDuration * 100)}`;
      if (f.aiLastThreatId !== threatId) {
        f.aiLastThreatId = threatId;
        if (Math.random() < cfg.blockChance) {
          f.aiBlockTimer = 0.26;
          out.down = true;
          return out;
        }
      }
    } else if (!threatProj) {
      f.aiLastThreatId = '';
    }

    // Human pacing decision cycle
    f.aiDecisionTimer -= dt;
    if (f.aiDecisionTimer <= 0) {
      f.aiDecisionTimer = 0.36 + Math.random() * 0.44;
      const r = Math.random();
      if (absDx > 300) {
        f.aiIntent = r < 0.42 ? 'ZONE' : (r < 0.85 ? 'APPROACH' : 'WAIT');
      } else if (absDx > 155) {
        f.aiIntent = r < 0.38 ? 'HEAVY_ENGAGE' : (r < 0.78 ? 'APPROACH' : 'WAIT');
      } else {
        f.aiIntent = r < 0.56 ? 'BRAWL' : (r < 0.82 ? 'RETREAT' : 'WAIT');
      }
    }

    const canAct = f.aiActionCd <= 0;
    const setActCd = (extra = 0) => {
      f.aiActionCd = cfg.actMin + Math.random() * (cfg.actMax - cfg.actMin) + extra;
    };

    // Unleash SUPER occasionally when ready (not instant frame-1)
    if (canAct && f.superMeter >= 100 && absDx < 460 && Math.random() < cfg.superChance) {
      out.superBtn = true;
      setActCd(cfg.whiffPause);
      return out;
    }

    if (f.aiIntent === 'WAIT') {
      // Natural human breather window where player can punish or engage!
      return out;
    } else if (f.aiIntent === 'APPROACH') {
      if (absDx > 110) { if (dir > 0) out.right = true; else out.left = true; }
      if (canAct && absDx < 148 && f.lightCd <= 0) {
        out.light = true;
        setActCd(0);
      }
    } else if (f.aiIntent === 'ZONE') {
      if (canAct && f.projCd <= 0) {
        out.proj = true;
        setActCd(cfg.whiffPause);
      } else if (absDx > 380) {
        if (dir > 0) out.right = true; else out.left = true;
      }
    } else if (f.aiIntent === 'HEAVY_ENGAGE') {
      if (canAct && f.heavyCd <= 0) {
        out.heavy = true;
        setActCd(cfg.whiffPause);
      } else if (absDx > 140) {
        if (dir > 0) out.right = true; else out.left = true;
      }
    } else if (f.aiIntent === 'BRAWL') {
      if (canAct && f.lightCd <= 0) {
        out.light = true;
        setActCd(0);
      } else if (canAct && f.heavyCd <= 0 && Math.random() < 0.38) {
        out.heavy = true;
        setActCd(cfg.whiffPause);
      } else if (absDx > 125) {
        if (dir > 0) out.right = true; else out.left = true;
      }
    } else if (f.aiIntent === 'RETREAT') {
      if (dir > 0) out.left = true; else out.right = true;
      if (canAct && f.projCd <= 0 && absDx > 185) {
        out.proj = true;
        setActCd(cfg.whiffPause);
      }
    }
    return out;
  }

  update(dt) {
    if (!this.active) return;
    const clampedDt = Math.min(dt, 0.05);
    this.matchTime += clampedDt;

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - clampedDt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }

    // Smooth 2.5D/3D camera pan tracking midpoint of both titans
    if (this.f1 && this.f2) {
      const midX = (this.f1.centerX + this.f2.centerX) * 0.5;
      const targetPan = Math.max(-240, Math.min(240, midX - 480));
      this.camPanX += (targetPan - this.camPanX) * Math.min(1, clampedDt * 4.5);
    }

    // Update atmospheric 3D weather particles
    const curArena = VERSUS_ARENAS[this.arenaIdx % VERSUS_ARENAS.length];
    for (let i = 0; i < this.weatherParticles.length; i++) {
      const wp = this.weatherParticles[i];
      if (curArena.weather === 'rain') {
        wp.y += 420 * wp.speed * clampedDt;
        wp.x -= 95 * wp.speed * clampedDt;
        if (wp.y > 540) { wp.y = -12; wp.x = Math.random() * 1080; }
        if (wp.x < -20) wp.x = 980;
      } else if (curArena.weather === 'embers') {
        wp.y -= 75 * wp.speed * clampedDt;
        wp.x += Math.sin(this.matchTime * 2.5 + wp.phase) * 32 * clampedDt;
        if (wp.y < -10) { wp.y = 535; wp.x = Math.random() * 960; }
      } else {
        wp.y -= 32 * wp.speed * clampedDt;
        wp.x += Math.cos(this.matchTime * 1.8 + wp.phase) * 26 * clampedDt;
        if (wp.y < -10) { wp.y = 535; wp.x = Math.random() * 960; }
      }
    }

    // Update particles & floating texts even during freeze
    this.updateParticles(clampedDt);

    if (this.phase === 'VS_INTRO') {
      this.phaseTimer += clampedDt;
      if (this.phaseTimer >= 2.2) {
        this.startRoundBanner();
      }
      return;
    }

    if (this.phase === 'ROUND_BANNER') {
      this.phaseTimer += clampedDt;
      if (this.f1) this.f1.animTime += clampedDt;
      if (this.f2) this.f2.animTime += clampedDt;
      if (this.phaseTimer >= 1.75) {
        this.phase = 'FIGHT';
        this.phaseTimer = 0;
      }
      return;
    }

    if (this.phase === 'SUPER_FREEZE') {
      this.superFreezeTimer -= clampedDt;
      if (this.superFreezeTimer <= 0) {
        this.phase = 'FIGHT';
        this.executeSuperEffect(this.superFreezeFighter, this.superFreezeFighter === this.f1 ? this.f2 : this.f1);
        this.superFreezeFighter = null;
      }
      return;
    }

    if (this.phase === 'KO_SLOWMO') {
      this.phaseTimer += clampedDt;
      const slowDt = clampedDt * 0.28;
      this.updateFighterPhysicsOnly(this.f1, slowDt);
      this.updateFighterPhysicsOnly(this.f2, slowDt);
      this.updateDisplayHp(clampedDt);
      if (this.phaseTimer >= 2.3) {
        if (this.p1Wins >= 2 || this.p2Wins >= 2) {
          this.phase = 'MATCH_OVER';
          this.showMatchVictoryModal();
        } else {
          this.roundNum++;
          this.setupRoundEntities();
          this.startRoundBanner();
        }
      }
      return;
    }

    if (this.phase === 'MATCH_OVER') {
      if (this.f1) this.f1.animTime += clampedDt;
      if (this.f2) this.f2.animTime += clampedDt;
      return;
    }

    // FIGHT PHASE
    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - clampedDt);
      return;
    }

    // Cinematic Kong Tower-Dive Super Sequence (Stun Punch -> Climb Building -> Roar -> Dive Smash!)
    if (this.kongSuperSeq) {
      this.updateKongSuper(clampedDt);
      this.updateShockwaves(clampedDt);
      this.updateDisplayHp(clampedDt);
      if (!this.kongSuperSeq && (this.f1.hp <= 0 || this.f2.hp <= 0)) {
        this.triggerRoundKO();
      }
      return;
    }

    // Cinematic Billy Kick + Bazooka Super Sequence (Push Kick -> Laser Lock-On -> Super Bazooka Blast!)
    if (this.billySuperSeq) {
      this.updateBillySuper(clampedDt);
      this.updateShockwaves(clampedDt);
      this.updateDisplayHp(clampedDt);
      if (!this.billySuperSeq && (this.f1.hp <= 0 || this.f2.hp <= 0)) {
        this.triggerRoundKO();
      }
      return;
    }

    this.roundTimer = Math.max(0, this.roundTimer - clampedDt);
    if (this.roundTimer <= 0) {
      this.finishRoundByTimeout();
      return;
    }

    const in1 = this.readFighterInput(this.f1, this.f2, clampedDt);
    const in2 = this.readFighterInput(this.f2, this.f1, clampedDt);

    this.updateFighter(this.f1, this.f2, in1, clampedDt);
    if (this.phase !== 'FIGHT') return;
    this.updateFighter(this.f2, this.f1, in2, clampedDt);
    if (this.phase !== 'FIGHT') return;

    // Body pushbox so fighters never stack inside each other
    this.resolvePushbox();

    // Update projectiles, shockwaves, beams
    this.updateProjectiles(clampedDt);
    this.updateShockwaves(clampedDt);
    this.updateSuperBeams(clampedDt);
    this.updateDisplayHp(clampedDt);

    // Check KO
    if (this.f1.hp <= 0 || this.f2.hp <= 0) {
      this.triggerRoundKO();
    }
  }

  updateDisplayHp(dt) {
    [this.f1, this.f2].forEach(f => {
      if (!f) return;
      if (f.displayHp > f.hp) {
        f.displayHp = Math.max(f.hp, f.displayHp - f.maxHp * 0.55 * dt);
      } else {
        f.displayHp = f.hp;
      }
    });
  }

  updateFighterPhysicsOnly(f, dt) {
    if (!f) return;
    f.animTime += dt;
    f.x += f.vx * dt * 60;
    if (!f.onGround) {
      f.vy += 0.65 * dt * 60;
      f.y += f.vy * dt * 60;
      if (f.y + f.height >= f.groundY) {
        f.y = f.groundY - f.height;
        f.vy = 0;
        f.onGround = true;
      }
    }
    f.vx *= Math.pow(0.86, dt * 60);
    f.x = Math.max(24, Math.min(960 - f.width - 24, f.x));
  }

  updateFighter(f, opp, inp, dt) {
    f.animTime += dt;
    if (f.lightCd > 0) f.lightCd -= dt;
    if (f.heavyCd > 0) f.heavyCd -= dt;
    if (f.projCd > 0) f.projCd -= dt;
    if (f.dashCd > 0) f.dashCd -= dt;
    if (f.invulnTimer > 0) f.invulnTimer -= dt;
    if (f.shieldTimer > 0) f.shieldTimer -= dt;
    if (f.armorTimer > 0) f.armorTimer -= dt;
    if (f.flashTimer > 0) f.flashTimer -= dt;
    if (f.parryWindow > 0) f.parryWindow = Math.max(0, f.parryWindow - dt);
    if (f.parryCd > 0) f.parryCd = Math.max(0, f.parryCd - dt);
    if (f.guardBrokenTimer > 0) {
      f.guardBrokenTimer = Math.max(0, f.guardBrokenTimer - dt);
      if (f.guardBrokenTimer <= 0) f.guardHp = f.guardMax;
    }
    if (f.comboResetTimer > 0) {
      f.comboResetTimer -= dt;
      if (f.comboResetTimer <= 0) f.comboStep = 0;
    }
    if (f.hitComboTimer > 0) {
      f.hitComboTimer -= dt;
      if (f.hitComboTimer <= 0) f.hitComboCount = 0;
    }

    // Afterimages decay
    for (let i = f.afterimages.length - 1; i >= 0; i--) {
      f.afterimages[i].life -= dt;
      if (f.afterimages[i].life <= 0) f.afterimages.splice(i, 1);
    }

    const justPressed = (name) => Boolean(inp[name] && !f.prevKeys[name]);

    // Auto-face opponent when idle/walk/block on ground
    if (f.onGround && (f.state === 'IDLE' || f.state === 'WALK' || f.state === 'BLOCK')) {
      f.facing = opp.centerX >= f.centerX ? 1 : -1;
    }

    f.isBlocking = false;
    f.isFlying = false;

    if (f.onGround && f.flightMax > 0) {
      f.flightEnergy = Math.min(f.flightMax, f.flightEnergy + dt * 1.85);
      f.airDashCount = f.airDashMax;
    }

    if (f.state === 'HURT') {
      f.stateTimer -= dt;
      if (f.stateTimer <= 0) {
        f.state = f.onGround ? 'IDLE' : 'JUMP';
        f.invulnTimer = Math.max(f.invulnTimer, 0.10); // Brief wake-up escape window!
      }
    } else if (f.state === 'DASH') {
      f.stateTimer -= dt;
      if (Math.random() < 0.65) {
        f.afterimages.push({ x: f.x, y: f.y, facing: f.facing, life: 0.18, maxLife: 0.18 });
      }
      if (f.stateTimer <= 0) {
        f.state = f.onGround ? 'IDLE' : 'JUMP';
        f.vx *= 0.45;
      }
    } else if (f.state === 'LIGHT' || f.state === 'HEAVY' || f.state === 'PROJ' || f.state === 'SUPER') {
      f.stateTimer -= dt;
      const progress = 1 - Math.max(0, f.stateTimer) / Math.max(0.05, f.stateDuration);

      // Active hit frame window (Analfabetus glitch teleport & Billy kick strike snappily!)
      const activeAt = (f.state === 'HEAVY' && (f.id === 'ANALFABETUS' || f.id === 'BILLY')) ? 0.22 : 0.34;
      if (!f.hitApplied && progress >= activeAt) {
        f.hitApplied = true;
        if (f.state === 'LIGHT') this.performLightHit(f, opp);
        else if (f.state === 'HEAVY') this.performHeavyHit(f, opp);
        else if (f.state === 'PROJ') this.fireFighterProjectile(f, opp);
      }

      // Billy's 2-stage Special (CHUTE + BAZUCA!): after the push-kick, he pulls out the bazooka and fires!
      if (f.state === 'HEAVY' && f.id === 'BILLY' && !f.billyBazookaFired && progress >= 0.56) {
        f.billyBazookaFired = true;
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.vx = -f.facing * 4.8;
        const bx = f.centerX + f.facing * (f.width * 0.55);
        const by = Math.max(f.centerY - 22, f.groundY - 92);
        this.projectiles.push({
          ownerNum: f.playerNum,
          x: bx, y: by,
          vx: f.facing * 15.8, vy: 0, gravity: 0,
          radius: 20, damage: 94, color: '#f97316',
          kind: 'bazooka_rocket', life: 2.1
        });
        // Front muzzle blast + rear exhaust smoke!
        this.spawnBurst(bx, by, '#fbbf24', 14);
        this.spawnBurst(f.centerX - f.facing * 46, by, '#cbd5e1', 10);
        this.triggerShake(10, 0.22);
        this.addFloatingText(f.centerX, f.y - 22, '🚀 BAZUCA!', '#f97316', 14);
        if (typeof audio !== 'undefined') {
          if (audio.playSlugCannon) audio.playSlugCannon();
          else if (audio.playExplosion) audio.playExplosion(true);
        }
      }

      // Snappy Street Fighter combo chain cancel (press Light near end of Light to chain hits 1->2->3!)
      if (f.state === 'LIGHT' && progress >= 0.64 && justPressed('light') && f.comboStep < 3) {
        const lDur = f.id === 'COCO' ? 0.20 : 0.24;
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.stateDuration = lDur;
        f.stateTimer = lDur;
        f.lightCd = Math.max(0.14, (f.def.lightCd || 0.21) - 0.04);
        f.hitApplied = false;
        f.comboStep = (f.comboStep % 3) + 1;
        f.comboResetTimer = 0.95;
        f.vx = f.facing * (f.comboStep === 3 ? 7.2 : 3.8);
        if (typeof audio !== 'undefined' && audio.playSwordSlash) audio.playSwordSlash(f.comboStep);
      } else if (f.stateTimer <= 0) {
        f.state = f.onGround ? 'IDLE' : 'JUMP';
      }
    } else {
      // Controllable states: IDLE, WALK, JUMP, BLOCK
      const holdingBack = (f.facing === 1 && inp.left && !inp.right) || (f.facing === -1 && inp.right && !inp.left);
      const oppAttacking = (opp.state === 'LIGHT' || opp.state === 'HEAVY' || opp.state === 'SUPER') ||
        this.projectiles.some(p => p.ownerNum !== f.playerNum && Math.abs(p.x - f.centerX) < 220);

      // Double-tap left/right dash detector
      if (f.lastTapTimer > 0) f.lastTapTimer -= dt;
      let doubleTapDashDir = 0;
      if (justPressed('right')) {
        if (f.lastTapDir === 1 && f.lastTapTimer > 0) doubleTapDashDir = 1;
        f.lastTapDir = 1; f.lastTapTimer = 0.24;
      } else if (justPressed('left')) {
        if (f.lastTapDir === -1 && f.lastTapTimer > 0) doubleTapDashDir = -1;
        f.lastTapDir = -1; f.lastTapTimer = 0.24;
      }

      const canDashNow = f.dashCd <= 0 && (f.onGround || f.airDashCount > 0);

      // Priority 1: SUPER!
      if (justPressed('superBtn') && f.superMeter >= 100) {
        this.triggerSuper(f);
      }
      // Priority 2: DASH / AIR-DASH ESCAPE (button or double-tap!)
      else if ((justPressed('dash') || doubleTapDashDir !== 0) && canDashNow) {
        const dashDir = doubleTapDashDir || (inp.right ? 1 : (inp.left ? -1 : f.facing));
        const inAir = !f.onGround;
        if (inAir) f.airDashCount = Math.max(0, f.airDashCount - 1);
        f.state = 'DASH';
        f.stateDuration = inAir ? 0.24 : 0.20;
        f.stateTimer = f.stateDuration;
        f.dashCd = inAir ? 0.48 : 0.62;
        f.invulnTimer = inAir ? 0.28 : 0.22;
        f.vx = dashDir * (inAir ? 16.5 : 14.8);
        if (inAir) f.vy = -3.8; // Lift slightly to cleanly fly over titans & escape corners!
        this.spawnBurst(f.centerX, f.y + f.height - 16, f.id === 'DOOM' ? '#22ff66' : '#38bdf8', 10);
        if (typeof audio !== 'undefined' && audio.playJump) audio.playJump();
      }
      // Priority 3: LIGHT COMBO (3-hit chain, works in air too!)
      else if (justPressed('light') && f.lightCd <= 0) {
        const lDur = f.id === 'COCO' ? 0.21 : 0.25;
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.state = 'LIGHT';
        f.stateDuration = lDur;
        f.stateTimer = lDur;
        f.lightCd = f.def.lightCd || 0.21;
        f.hitApplied = false;
        f.comboStep = (f.comboStep % 3) + 1;
        f.comboResetTimer = 0.95;
        f.vx = f.facing * (f.comboStep === 3 ? 6.5 : 3.4);
        if (!f.onGround && f.vy > 0) f.vy *= 0.35;
        if (typeof audio !== 'undefined' && audio.playSwordSlash) audio.playSwordSlash(f.comboStep);
      }
      // Priority 4: HEAVY SPECIAL
      else if (justPressed('heavy') && f.heavyCd <= 0) {
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.state = 'HEAVY';
        const hDur = f.id === 'BILLY' ? 0.68 : 0.44;
        f.stateDuration = hDur;
        f.stateTimer = hDur;
        f.heavyCd = f.id === 'BILLY' ? 1.75 : 1.55;
        f.hitApplied = false;
        f.billyBazookaFired = false;
        this.startHeavyMovement(f, opp);
      }
      // Priority 5: PROJECTILE / MAGIC (works mid-flight too!)
      else if (justPressed('proj') && f.projCd <= 0) {
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.state = 'PROJ';
        f.stateDuration = 0.34;
        f.stateTimer = 0.34;
        f.projCd = 1.40;
        f.hitApplied = false;
        f.vx *= 0.25;
        if (!f.onGround && f.canFly) f.vy = Math.min(f.vy, 0.5);
      }
      // Priority 6: DEDICATED DEFENSE + PERFECT PARRY + AIR GUARD!
      else if ((inp.guard || inp.down || (f.onGround && holdingBack && oppAttacking)) && f.guardBrokenTimer <= 0 && f.guardHp > 0) {
        const justPressedGuard = Boolean((inp.guard && !f.prevKeys.guard) || (inp.down && !f.prevKeys.down));
        if (justPressedGuard && f.parryCd <= 0) {
          f.parryWindow = 0.22;
          f.parryCd = 0.46;
        }
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.state = 'BLOCK';
        f.isBlocking = true;
        f.vx *= 0.62;
      }
      // Priority 7: MOVE, JUMP & FREE FLIGHT (Dr. Doom, Ghidorah, Mecha-G!)
      else {
        if (f.guardBrokenTimer <= 0 && f.guardHp < f.guardMax) {
          f.guardHp = Math.min(f.guardMax, f.guardHp + 28 * dt);
        }
        let move = 0;
        if (inp.left) move -= 1;
        if (inp.right) move += 1;
        if (f.onGround) {
          f.vx = move * f.def.speed;
          f.airJumps = f.def.airJumpsMax || 0;
          f.state = move !== 0 ? 'WALK' : 'IDLE';
          if (justPressed('up')) {
            f.vy = -f.def.jumpPower;
            f.onGround = false;
            f.state = 'JUMP';
            this.spawnBurst(f.centerX, f.groundY - 4, f.id === 'DOOM' ? '#22ff66' : '#cbd5e1', 8);
            if (typeof audio !== 'undefined' && audio.playJump) audio.playJump();
          }
        } else {
          f.state = 'JUMP';
          // Free Flight / Hover: hold Jump in mid-air to soar over opponents & escape!
          if (justPressed('up') && f.airJumps > 0) {
            f.airJumps--;
            f.vy = -f.def.jumpPower * 0.88;
            if (f.canFly) f.isFlying = true;
            this.spawnBurst(f.centerX, f.y + f.height, f.def.glow, 12);
            if (typeof audio !== 'undefined' && audio.playJump) audio.playJump();
          } else if (f.canFly && inp.up && f.flightEnergy > 0.04) {
            f.isFlying = true;
            f.flightEnergy = Math.max(0, f.flightEnergy - dt);
            f.vy = Math.max(-5.6, Math.min(0.4, f.vy - 1.15 * dt * 60));
            if (Math.random() < 0.45) {
              this.particles.push({
                x: f.centerX + (Math.random() - 0.5) * 26,
                y: f.y + f.height - 4,
                vx: -move * 2.0 + (Math.random() - 0.5) * 1.5,
                vy: 2.5 + Math.random() * 2.5,
                r: 3 + Math.random() * 2.5,
                color: f.id === 'DOOM' ? '#22ff66' : (f.id === 'MECHAGODZILLA' ? '#ff6b35' : '#fde047'),
                life: 0.22,
                maxLife: 0.22
              });
            }
          }
          const airMul = f.isFlying ? (f.id === 'DOOM' ? 1.32 : 1.18) : (f.id === 'DOOM' ? 1.15 : 1.0);
          f.vx = move * f.def.speed * airMul;
          if (move !== 0) f.facing = move;
        }
      }
    }

    // Physics integration
    f.x += f.vx * dt * 60;
    if (f.state === 'LIGHT' || f.state === 'HURT' || f.state === 'PROJ') {
      f.vx *= Math.pow(0.84, dt * 60);
    }
    if (!f.onGround) {
      const grav = f.isFlying ? 0.08 : (f.state === 'DASH' ? 0.16 : 0.64);
      f.vy += grav * dt * 60;
      f.y += f.vy * dt * 60;
      if (f.y < 64) {
        f.y = 64;
        if (f.vy < 0) f.vy = 0;
      }
      if (f.y + f.height >= f.groundY) {
        f.y = f.groundY - f.height;
        f.vy = 0;
        f.onGround = true;
        f.isFlying = false;
        f.airDashCount = f.airDashMax;
        if (f.state === 'JUMP') f.state = 'IDLE';
        this.spawnBurst(f.centerX, f.groundY - 4, '#94a3b8', 5);
      }
    }

    // Arena walls
    if (f.x < 24) { f.x = 24; if (f.vx < 0) f.vx = 0; }
    if (f.x + f.width > 936) { f.x = 936 - f.width; if (f.vx > 0) f.vx = 0; }

    f.prevKeys = { ...inp };
  }

  startHeavyMovement(f, opp) {
    if (f.id === 'KONG') {
      if (f.onGround) { f.vy = -8.6; f.onGround = false; }
      f.vx = f.facing * 7.6;
      f.armorTimer = 0.42; // Super Armor during Terremoto Slam!
      if (typeof audio !== 'undefined' && audio.playKongRoar) audio.playKongRoar();
    } else if (f.id === 'MECHAGODZILLA') {
      f.vx = f.facing * 12.2;
      f.armorTimer = 0.40; // Titanium Super Armor during Avanço Apex!
      this.spawnBurst(f.centerX - f.facing * 45, f.centerY + 12, '#ff6b35', 14);
      if (typeof audio !== 'undefined' && audio.playMechaRoar) audio.playMechaRoar();
    } else if (f.id === 'GHIDORAH') {
      if (f.onGround) { f.vy = -8.8; f.onGround = false; }
      f.vx = f.facing * 12.6;
      this.spawnBurst(f.centerX, f.centerY, '#fde047', 12);
      if (typeof audio !== 'undefined' && audio.playGhidorahRoar) audio.playGhidorahRoar();
    } else if (f.id === 'COCO') {
      f.vx = f.facing * 13.8;
      this.spawnBurst(f.centerX, f.centerY, '#84cc16', 10);
      if (typeof audio !== 'undefined' && audio.playVenomRoar) audio.playVenomRoar();
    } else if (f.id === 'DOOM') {
      f.shieldTimer = 1.25; // Reflects enemy projectiles + blocks melee!
      f.vx = f.facing * 2.4;
      this.spawnBurst(f.centerX, f.centerY, '#22ff66', 12);
      if (typeof audio !== 'undefined' && audio.playDoomBlast) audio.playDoomBlast();
    } else if (f.id === 'THOR') {
      // Asgardian Thunder Leap with brief Super Armor!
      if (f.onGround) { f.vy = -9.2; f.onGround = false; }
      f.vx = f.facing * 9.8;
      f.armorTimer = 0.35;
      this.spawnBurst(f.centerX, f.centerY, '#00d9ff', 14);
      if (typeof audio !== 'undefined' && audio.playBossWarning) audio.playBossWarning();
    } else if (f.id === 'BILLY') {
      // Billy lunges in for his Push-Kick -> Bazooka 2-stage Special!
      f.vx = f.facing * 8.6;
      f.armorTimer = 0.30;
      this.spawnBurst(f.centerX, f.groundY - 10, '#22c55e', 10);
      if (typeof audio !== 'undefined' && audio.playSwordSlash) audio.playSwordSlash(2);
    } else if (f.id === 'ANALFABETUS') {
      // Invulnerable Glitch Teleport right behind opponent!
      f.invulnTimer = Math.max(f.invulnTimer, 0.22);
      this.spawnBurst(f.centerX, f.centerY, '#ec4899', 14);
      const behindX = opp.centerX - opp.facing * 102 - f.width * 0.5;
      f.x = Math.max(28, Math.min(932 - f.width, behindX));
      f.facing = opp.centerX >= f.centerX ? 1 : -1;
      f.vx = f.facing * 5.8;
      this.spawnBurst(f.centerX, f.centerY, '#fde047', 14);
      if (typeof audio !== 'undefined' && audio.playAnalfabetusGlitch) audio.playAnalfabetusGlitch();
    }
  }

  performLightHit(f, opp) {
    const reach = f.id === 'MECHAGODZILLA' || f.id === 'GHIDORAH' ? 156 : (f.id === 'KONG' ? 148 : 140);
    this.attackArcs.push({
      x: f.centerX + f.facing * 52,
      y: f.centerY - 12,
      facing: f.facing,
      radius: f.comboStep === 3 ? 68 : 48,
      color: f.def.glow,
      life: 0.16,
      maxLife: 0.16
    });
    const dx = (opp.centerX - f.centerX) * f.facing;
    const dy = Math.abs(opp.centerY - f.centerY);
    if (dx > -35 && dx < reach && dy < 135) {
      const isFinisher = f.comboStep === 3;
      const baseDmg = isFinisher ? (f.def.lightFinisher || 90) : (f.def.lightDmg || 54);
      const kbX = f.facing * (isFinisher ? 11.5 : 4.8);
      const kbY = isFinisher ? -8.5 : -1.5;
      this.applyHit(f, opp, baseDmg, kbX, kbY, isFinisher ? 0.06 : 0.03, isFinisher ? f.def.moves.light + '!' : null);
    }
  }

  performHeavyHit(f, opp) {
    this.attackArcs.push({
      x: f.centerX + f.facing * 64,
      y: f.centerY - 10,
      facing: f.facing,
      radius: 82,
      color: f.def.accent,
      life: 0.22,
      maxLife: 0.22
    });
    let specialHitLanded = false;
    let spawnedShockwave = null;

    if (f.id === 'KONG') {
      // Ground slam shockwave!
      this.triggerShake(13, 0.30);
      spawnedShockwave = {
        ownerNum: f.playerNum,
        x: f.centerX + f.facing * 48,
        y: f.groundY - 8,
        vx: f.facing * 10.2,
        radius: 44,
        damage: 122,
        color: '#f97316',
        life: 0.78,
        hit: false
      };
      this.shockwaves.push(spawnedShockwave);
      this.spawnBurst(f.centerX + f.facing * 40, f.groundY - 12, '#fbbf24', 20);
      if (typeof audio !== 'undefined' && audio.playExplosion) audio.playExplosion(true);
    } else if (f.id === 'GHIDORAH') {
      // Swoop drops 2 golden gravity lightning bolts along flight path!
      for (let i = 0; i < 2; i++) {
        const lx = Math.max(60, Math.min(900, f.centerX + f.facing * (70 + i * 95)));
        this.lightningBolts.push({ x: lx, y: f.groundY, color: '#fde047', life: 0.34, maxLife: 0.34 });
        if (!specialHitLanded && Math.abs(opp.centerX - lx) < 72) {
          specialHitLanded = true;
          this.applyHit(f, opp, 114, f.facing * 9.5, -7.5, 0.055, '⚡ RAIO DO DRAGÃO!');
        }
      }
      this.triggerShake(9, 0.22);
    } else if (f.id === 'THOR') {
      // IMPACTO DO TROVÃO: Sky thunderbolt + ground electric shockwave right where Mjolnir slams!
      const lx = Math.max(60, Math.min(900, f.centerX + f.facing * 124));
      this.lightningBolts.push({ x: lx, y: f.groundY, color: '#00d9ff', life: 0.40, maxLife: 0.40 });
      spawnedShockwave = {
        ownerNum: f.playerNum,
        x: f.centerX + f.facing * 52,
        y: f.groundY - 8,
        vx: f.facing * 11.2,
        radius: 42,
        damage: 112,
        color: '#00d9ff',
        life: 0.72,
        hit: false
      };
      this.shockwaves.push(spawnedShockwave);
      this.triggerShake(13, 0.28);
      this.spawnBurst(lx, f.groundY - 12, '#7dd3fc', 22);
      if (Math.abs(opp.centerX - lx) < 92) {
        specialHitLanded = true;
        spawnedShockwave.hit = true;
        this.applyHit(f, opp, 124, f.facing * 9.8, -8.2, 0.065, '⚡ IMPACTO DO TROVÃO!');
      }
      if (typeof audio !== 'undefined' && audio.playExplosion) audio.playExplosion(true);
    } else if (f.id === 'DOOM') {
      // Smart-targeted Latverian Lightning tracks opponent within 280px!
      const rawDist = (opp.centerX - f.centerX) * f.facing;
      const targetOff = Math.max(70, Math.min(280, rawDist > 20 ? rawDist : 155));
      const lx = Math.max(60, Math.min(900, f.centerX + f.facing * targetOff));
      this.lightningBolts.push({ x: lx, y: f.groundY, color: '#22ff66', life: 0.36, maxLife: 0.36 });
      this.triggerShake(10, 0.24);
      if (Math.abs(opp.centerX - lx) < 92) {
        specialHitLanded = true;
        this.applyHit(f, opp, 118, f.facing * 8.5, -7.2, 0.055, '⚡ TROVÃO DE LATVÉRIA!');
      }
    } else if (f.id === 'BILLY') {
      // Phase 1 of Billy's Special: Heavy Front Push-Kick to blast the opponent into bazooka range!
      specialHitLanded = true;
      const dx = (opp.centerX - f.centerX) * f.facing;
      const dy = Math.abs(opp.centerY - f.centerY);
      if (dx > -45 && dx < 185 && dy < 140) {
        this.applyHit(f, opp, 56, f.facing * 16.5, -4.4, 0.06, '🦶 CHUTE DE REPULSÃO!');
        this.spawnBurst(opp.centerX - f.facing * 24, opp.centerY, '#86efac', 16);
      }
    }

    // Melee heavy check for all bosses (skip double-hit if lightning already connected)
    if (!specialHitLanded) {
      const reach = f.id === 'ANALFABETUS' ? 178 : 168;
      const dx = (opp.centerX - f.centerX) * f.facing;
      const dy = Math.abs(opp.centerY - f.centerY);
      if (dx > -45 && dx < reach && dy < 140) {
        if (spawnedShockwave) spawnedShockwave.hit = true;
        const prevHp = opp.hp;
        const dmg = f.def.heavyDmg || 116;
        this.applyHit(f, opp, dmg, f.facing * 11.2, -7.5, 0.065, f.def.moves.heavy + '!');
        // Coco Ralado Symbiote Bite Lifesteal!
        if (f.id === 'COCO' && opp.hp < prevHp && !opp.isBlocking && opp.shieldTimer <= 0) {
          const heal = 45;
          f.hp = Math.min(f.maxHp, f.hp + heal);
          f.displayHp = Math.max(f.displayHp, f.hp);
          this.addFloatingText(f.centerX, f.y - 24, `💚 +${heal} HP`, '#4ade80', 13);
        }
      }
    }
  }

  fireFighterProjectile(f, opp) {
    const sx = f.centerX + f.facing * (f.width * 0.48);
    // Aim projectile at fair chest height so giant kaijus cleanly hit nimble Dr. Doom too!
    const sy = Math.max(f.centerY - 8, f.groundY - 76);
    if (f.id === 'KONG') {
      this.projectiles.push({
        ownerNum: f.playerNum,
        x: sx, y: sy - 28,
        vx: f.facing * 10.6, vy: -4.4, gravity: 0.28,
        radius: 26, damage: 108, color: '#a8a29e', kind: 'boulder', bounces: 1, life: 2.5
      });
      if (typeof audio !== 'undefined' && audio.playExplosion) audio.playExplosion(false);
    } else if (f.id === 'MECHAGODZILLA') {
      for (let i = -1; i <= 1; i++) {
        this.projectiles.push({
          ownerNum: f.playerNum,
          x: sx, y: sy + i * 24,
          vx: f.facing * 12.2, vy: i * 1.0, gravity: 0, homing: true,
          radius: 13, damage: 46, color: '#ef4444', kind: 'missile', life: 1.9
        });
      }
      if (typeof audio !== 'undefined' && audio.playLaser) audio.playLaser();
    } else if (f.id === 'GHIDORAH') {
      for (let i = -1; i <= 1; i++) {
        this.projectiles.push({
          ownerNum: f.playerNum,
          x: sx, y: sy - 10 + i * 20,
          vx: f.facing * 13.6, vy: i * 1.5, gravity: 0,
          radius: 14, damage: 50, color: '#fde047', kind: 'bolt', life: 1.85
        });
      }
      if (typeof audio !== 'undefined' && audio.playGhidorahRoar) audio.playGhidorahRoar();
    } else if (f.id === 'COCO') {
      for (let i = 0; i < 2; i++) {
        this.projectiles.push({
          ownerNum: f.playerNum,
          x: sx + f.facing * i * 22, y: sy + (i === 0 ? -10 : 14),
          vx: f.facing * 12.4, vy: 0, gravity: 0,
          radius: 15, damage: 58, color: '#84cc16', kind: 'slime', life: 1.85
        });
      }
      if (typeof audio !== 'undefined' && audio.playShoot) audio.playShoot();
    } else if (f.id === 'THOR') {
      // MJOLNIR BOOMERANG: Flies forward hitting the opponent, then boomerangs back to Thor's hand!
      let vy = 0;
      let startY = sy;
      if (!f.onGround && opp) {
        startY = f.centerY;
        const dx = Math.max(120, Math.abs(opp.centerX - sx));
        vy = Math.max(-5.0, Math.min(6.8, ((opp.centerY - startY) / dx) * 14.8));
      }
      this.projectiles.push({
        ownerNum: f.playerNum,
        x: sx, y: startY,
        vx: f.facing * 14.8, vy, gravity: 0,
        radius: 23, damage: 76, color: '#00d9ff',
        kind: 'mjolnir', life: 2.3,
        returning: false, returnTimer: 0.40,
        hitOut: false, hitBack: false
      });
      this.spawnBurst(sx, startY, '#7dd3fc', 10);
      if (typeof audio !== 'undefined' && audio.playSwordSlash) audio.playSwordSlash(3);
    } else if (f.id === 'BILLY') {
      // RAJADA DE AK-47: 3 high-velocity tracer rounds + muzzle flash + ejecting brass casings!
      const gunY = Math.max(f.centerY - 12, f.groundY - 78);
      for (let i = 0; i < 3; i++) {
        this.projectiles.push({
          ownerNum: f.playerNum,
          x: sx + f.facing * (i * 26),
          y: gunY + (i - 1) * 7,
          vx: f.facing * (18.2 + i * 0.4),
          vy: (i - 1) * 0.35,
          gravity: 0,
          radius: 10,
          damage: 34,
          color: '#fbbf24',
          kind: 'ak_bullet',
          life: 1.5
        });
        // Ejecting golden brass shell casing particle
        this.particles.push({
          x: f.centerX + f.facing * 12,
          y: gunY - 4,
          vx: -f.facing * (2.5 + Math.random() * 2.5),
          vy: -4.2 - Math.random() * 2.5,
          r: 2.8,
          color: '#facc15',
          life: 0.48,
          maxLife: 0.48
        });
      }
      this.spawnBurst(sx + f.facing * 12, gunY, '#fbbf24', 10);
      this.triggerShake(4, 0.09);
      if (typeof audio !== 'undefined') {
        if (audio.playShootHMG) audio.playShootHMG();
        else if (audio.playShoot) audio.playShoot();
      }
    } else if (f.id === 'DOOM') {
      // Mid-air Doom aims his Latverian plasma beam diagonally toward grounded rival!
      let vy = 0;
      let startY = sy;
      if (!f.onGround && opp) {
        startY = f.centerY;
        const dx = Math.max(120, Math.abs(opp.centerX - sx));
        const dy = opp.centerY - startY;
        vy = Math.max(-5.5, Math.min(7.5, (dy / dx) * 15.8));
      }
      this.projectiles.push({
        ownerNum: f.playerNum,
        x: sx, y: startY,
        vx: f.facing * 15.8, vy, gravity: 0,
        radius: 19, damage: 102, color: '#22ff66', kind: 'plasma', life: 1.8
      });
      if (typeof audio !== 'undefined' && audio.playDoomBlast) audio.playDoomBlast();
    } else {
      const glyphs = ['✗', 'Я', 'Ç'];
      for (let i = 0; i < 3; i++) {
        this.projectiles.push({
          ownerNum: f.playerNum,
          x: sx, y: sy - 20 + i * 22,
          vx: f.facing * 11.8, vy: (i - 1) * 1.4, gravity: 0, homing: true,
          radius: 15, damage: 46, color: '#f43f5e', kind: 'glyph', glyph: glyphs[i], life: 2.0
        });
      }
      if (typeof audio !== 'undefined' && audio.playAnalfabetusGlitch) audio.playAnalfabetusGlitch();
    }
  }

  triggerSuper(f) {
    f.superMeter = 0;
    f.state = 'SUPER';
    f.stateDuration = 0.72;
    f.stateTimer = 0.72;
    f.invulnTimer = 0.75;
    f.hitApplied = true;
    this.phase = 'SUPER_FREEZE';
    this.superFreezeTimer = 0.75;
    this.superFreezeFighter = f;
    this.superFreezeName = f.def.moves.superName;
    this.triggerShake(15, 0.45);
    if (f.def.roarSfx) f.def.roarSfx();
    if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([40, 25, 65]);
  }

  executeSuperEffect(f, opp) {
    if (!f || !opp) return;
    f.facing = opp.centerX >= f.centerX ? 1 : -1;
    this.triggerShake(18, 0.5);

    if (f.id === 'KONG') {
      // Cinematic Kong Super: Stun Punch -> Rival stunned in place -> Kong climbs skyscraper -> Meteor Dive Smash!
      const towerX = opp.centerX >= 480 ? 118 : 842;
      this.projectiles = []; // Clear stray projectiles during cinematic Super
      f.invulnTimer = 3.2;
      f.state = 'LIGHT';
      f.comboStep = 3;
      this.kongSuperSeq = {
        stage: 'DASH_PUNCH',
        timer: 0,
        attacker: f,
        victim: opp,
        towerX,
        towerRise: 0,
        stunHit: false,
        diveStartX: f.x,
        diveStartY: f.y,
        diveTargetX: opp.x,
        diveTargetY: opp.groundY - f.height
      };
      this.spawnBurst(f.centerX, f.centerY, '#fbbf24', 18);
      if (typeof audio !== 'undefined' && audio.playKongRoar) audio.playKongRoar();
      return;
    } else if (f.id === 'MECHAGODZILLA' || f.id === 'DOOM') {
      const col = f.id === 'MECHAGODZILLA' ? '#ff2233' : '#22ff66';
      // Fair chest-level beam height so giant Mecha hits nimble Dr. Doom cleanly!
      const beamY = Math.max(f.centerY - 6, f.groundY - 72);
      this.superBeams.push({
        ownerNum: f.playerNum,
        x: f.centerX + f.facing * 48,
        y: beamY,
        dir: f.facing,
        color: col,
        life: 0.68,
        maxLife: 0.68,
        tickTimer: 0
      });
      if (f.id === 'DOOM') {
        // Doom's Super also calls 2 flanking arcane lightning bolts!
        for (const off of [-60, 60]) {
          const lx = Math.max(60, Math.min(900, opp.centerX + off));
          this.lightningBolts.push({ x: lx, y: f.groundY, color: '#22ff66', life: 0.5, maxLife: 0.5 });
        }
      }
    } else if (f.id === 'GHIDORAH' || f.id === 'ANALFABETUS') {
      const col = f.id === 'GHIDORAH' ? '#fde047' : '#f43f5e';
      const centerTarget = Math.max(180, Math.min(780, opp.centerX));
      let boltHits = 0;
      for (let i = -2; i <= 2; i++) {
        const lx = Math.max(60, Math.min(900, centerTarget + i * 68));
        this.lightningBolts.push({ x: lx, y: f.groundY, color: col, life: 0.58, maxLife: 0.58 });
        if (Math.abs(opp.centerX - lx) < 82) boltHits++;
      }
      if (boltHits > 0) {
        const dmg = Math.min(250, 170 + boltHits * 35);
        this.applyHit(f, opp, dmg, f.facing * 11.5, -10.5, 0.09, f.def.moves.superName);
      }
    } else if (f.id === 'COCO') {
      // Symbiote cataclysm dash + ground spikes + heal boost!
      f.vx = f.facing * 16.5;
      for (let i = 0; i < 4; i++) {
        this.shockwaves.push({
          ownerNum: f.playerNum,
          x: f.centerX + f.facing * (40 + i * 75),
          y: f.groundY - 10,
          vx: f.facing * 11,
          radius: 46,
          damage: 82,
          color: '#84cc16',
          life: 0.88,
          hit: false
        });
      }
      if (Math.abs(opp.centerX - f.centerX) < 230) {
        this.applyHit(f, opp, 155, f.facing * 12, -9.5, 0.08, '🥥 CATACLISMO!');
      }
    } else if (f.id === 'THOR') {
      // ⚡ TEMPESTADE DE ASGARD! — Bifrost pillar on Thor + 6 giant sky thunderbolts + twin electric waves!
      this.lightningBolts.push({ x: f.centerX, y: f.groundY, color: '#e0f2fe', life: 0.72, maxLife: 0.72 });
      const centerTarget = Math.max(160, Math.min(800, opp.centerX));
      let boltHits = 0;
      for (let i = -2; i <= 3; i++) {
        const lx = Math.max(55, Math.min(905, centerTarget + (i - 0.5) * 66));
        this.lightningBolts.push({ x: lx, y: f.groundY, color: i % 2 === 0 ? '#00d9ff' : '#e0f2fe', life: 0.68, maxLife: 0.68 });
        if (Math.abs(opp.centerX - lx) < 86) boltHits++;
      }
      for (const dir of [-1, 1]) {
        this.shockwaves.push({
          ownerNum: f.playerNum,
          x: f.centerX + dir * 40,
          y: f.groundY - 10,
          vx: dir * 13.0,
          radius: 48,
          damage: 74,
          color: '#00d9ff',
          life: 0.80,
          hit: false
        });
      }
      this.spawnBurst(f.centerX, f.centerY, '#00d9ff', 28);
      if (boltHits > 0) {
        const dmg = Math.min(248, 175 + boltHits * 32);
        this.applyHit(f, opp, dmg, f.facing * 12, -10.5, 0.10, '⚡ TEMPESTADE DE ASGARD!');
      }
    } else if (f.id === 'BILLY') {
      // 🐊 CHUTE & BAZUCA TOTAL! — Cinematic Super: Dash Push-Kick -> Rival flies back -> Red Laser Lock-On -> Giant Bazooka Blast!
      this.projectiles = [];
      f.invulnTimer = 3.0;
      f.state = 'SUPER';
      f.billySuperPose = 'kick';
      this.billySuperSeq = {
        stage: 'DASH_KICK',
        timer: 0,
        attacker: f,
        victim: opp,
        kickHit: false,
        rocket: null,
        blastX: 0,
        blastY: 0,
        blastTimer: 0
      };
      this.spawnBurst(f.centerX, f.centerY, '#22c55e', 18);
      if (typeof audio !== 'undefined' && audio.playKongRoar) audio.playKongRoar();
      return;
    }
    if (typeof audio !== 'undefined' && audio.playExplosion) audio.playExplosion(true);
  }

  updateKongSuper(dt) {
    const seq = this.kongSuperSeq;
    if (!seq) return;
    const f = seq.attacker;
    const opp = seq.victim;
    if (!f || !opp) { this.kongSuperSeq = null; return; }

    seq.timer += dt;
    f.animTime += dt;
    opp.animTime += dt;
    if (f.flashTimer > 0) f.flashTimer -= dt;
    if (opp.flashTimer > 0) opp.flashTimer -= dt;

    // Decay afterimages
    for (let i = f.afterimages.length - 1; i >= 0; i--) {
      f.afterimages[i].life -= dt;
      if (f.afterimages[i].life <= 0) f.afterimages.splice(i, 1);
    }

    const cpuMul = (this.matchType === 'P1_VS_CPU' && f.playerNum === 2)
      ? (this.cpuDifficulty === 'EASY' ? 0.72 : (this.cpuDifficulty === 'HARD' ? 1.0 : 0.85))
      : 1.0;

    if (seq.stage === 'DASH_PUNCH') {
      f.facing = opp.centerX >= f.centerX ? 1 : -1;
      f.x += f.facing * 18.5 * dt * 60;
      f.x = Math.max(24, Math.min(936 - f.width, f.x));
      f.y = f.groundY - f.height;
      f.onGround = true;
      if (Math.random() < 0.75) {
        f.afterimages.push({ x: f.x, y: f.y, facing: f.facing, life: 0.18, maxLife: 0.18 });
      }
      const absDx = Math.abs(opp.centerX - f.centerX);
      const absDy = Math.abs(opp.centerY - f.centerY);
      if (absDx < 155 && absDy < 185) {
        // Stun Punch connects! Rival is dazed & frozen in place while Kong climbs the skyscraper!
        const punchDmg = Math.round(48 * cpuMul);
        opp.hp = Math.max(1, opp.hp - punchDmg); // Keep at least 1 HP so the dramatic tower dive finishes the KO!
        opp.damageTakenThisRound += punchDmg;
        opp.flashTimer = 0.18;
        opp.isBlocking = false;
        opp.state = 'HURT';
        opp.vx = 0;
        opp.vy = 0;
        opp.y = opp.groundY - opp.height;
        opp.onGround = true;
        seq.stunHit = true;
        seq.stage = 'CLIMB';
        seq.timer = 0;
        seq.climbStartX = f.x;
        seq.climbStartY = f.y;
        this.hitStop = 0.09;
        this.triggerShake(14, 0.28);
        this.attackArcs.push({
          x: f.centerX + f.facing * 60, y: f.centerY - 10,
          facing: f.facing, radius: 84, color: '#fde047', life: 0.24, maxLife: 0.24
        });
        this.spawnBurst(opp.centerX, opp.centerY - 15, '#fde047', 24);
        this.addFloatingText(opp.centerX, opp.y - 26, `💫 ATORDOADO! -${punchDmg}`, '#fde047', 15);
        if (typeof audio !== 'undefined') {
          if (audio.playHit) audio.playHit();
          if (audio.vibrate) audio.vibrate([35, 20, 45]);
        }
      } else if (seq.timer >= 0.44) {
        // Whiffed punch (rival escaped high or too far)
        this.addFloatingText(f.centerX, f.y - 22, '💨 ERROU O SOCO!', '#94a3b8', 13);
        f.state = 'IDLE';
        f.invulnTimer = 0.15;
        this.kongSuperSeq = null;
      }
      return;
    }

    if (seq.stage === 'CLIMB') {
      // Keep victim dazed and locked in place!
      opp.state = 'HURT';
      opp.vx = 0;
      opp.y = opp.groundY - opp.height;
      opp.onGround = true;

      // Skyscraper rises up rapidly!
      seq.towerRise = Math.min(1, seq.timer / 0.24);
      const t = Math.min(1, seq.timer / 1.05);
      const targetX = seq.towerX - f.width * 0.5;
      const topY = 84;
      if (t < 0.24) {
        // Leap quickly over to the building wall
        const lt = t / 0.24;
        f.x = seq.climbStartX + (targetX - seq.climbStartX) * lt;
        f.y = seq.climbStartY - Math.sin(lt * Math.PI) * 75;
        f.facing = targetX >= seq.climbStartX ? 1 : -1;
      } else {
        // Climb straight up the skyscraper!
        const ct = (t - 0.24) / 0.76;
        f.x = targetX;
        f.y = (f.groundY - f.height) + (topY - (f.groundY - f.height)) * ct;
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        f.onGround = false;
        if (Math.random() < 0.35) {
          this.spawnBurst(seq.towerX, f.y + f.height * 0.7, '#94a3b8', 2);
        }
      }
      if (seq.timer >= 1.05) {
        seq.stage = 'ROAR_TOP';
        seq.timer = 0;
        f.x = targetX;
        f.y = topY;
        f.facing = opp.centerX >= f.centerX ? 1 : -1;
        this.triggerShake(10, 0.25);
        this.spawnBurst(f.centerX, f.centerY, '#f97316', 18);
        this.addFloatingText(f.centerX, Math.max(82, f.y + 10), '🦍 DO TOPO DO PRÉDIO!', '#fbbf24', 14);
        if (typeof audio !== 'undefined' && audio.playKongRoar) audio.playKongRoar();
      }
      return;
    }

    if (seq.stage === 'ROAR_TOP') {
      opp.state = 'HURT';
      opp.vx = 0;
      seq.towerRise = 1;
      f.facing = opp.centerX >= f.centerX ? 1 : -1;
      if (seq.timer >= 0.42) {
        seq.stage = 'DIVE';
        seq.timer = 0;
        seq.diveStartX = f.x;
        seq.diveStartY = f.y;
        seq.diveTargetX = Math.max(24, Math.min(936 - f.width, opp.centerX - f.width * 0.5));
        seq.diveTargetY = f.groundY - f.height;
        if (typeof audio !== 'undefined' && audio.playJump) audio.playJump();
      }
      return;
    }

    if (seq.stage === 'DIVE') {
      opp.state = 'HURT';
      opp.vx = 0;
      const t = Math.min(1, seq.timer / 0.44);
      const ease = t * t; // Accelerating meteor dive!
      f.x = seq.diveStartX + (seq.diveTargetX - seq.diveStartX) * t;
      f.y = seq.diveStartY + (seq.diveTargetY - seq.diveStartY) * ease - Math.sin(t * Math.PI) * 58;
      f.facing = seq.diveTargetX >= seq.diveStartX ? 1 : -1;
      f.afterimages.push({ x: f.x, y: f.y, facing: f.facing, life: 0.20, maxLife: 0.20 });
      if (Math.random() < 0.7) {
        this.particles.push({
          x: f.centerX + (Math.random() - 0.5) * 44,
          y: f.centerY + (Math.random() - 0.5) * 44,
          vx: (Math.random() - 0.5) * 3, vy: -2 - Math.random() * 3,
          r: 4 + Math.random() * 4, color: Math.random() < 0.5 ? '#f97316' : '#fde047',
          life: 0.28, maxLife: 0.28
        });
      }

      if (t >= 1) {
        // 💥 SEISMIC METEOR IMPACT!
        f.x = seq.diveTargetX;
        f.y = seq.diveTargetY;
        f.onGround = true;
        f.vy = 0;
        seq.stage = 'IMPACT';
        seq.timer = 0;

        const impactDmg = Math.round(215 * cpuMul);
        opp.hp = Math.max(0, opp.hp - impactDmg);
        opp.damageTakenThisRound += impactDmg;
        opp.flashTimer = 0.24;
        opp.state = 'HURT';
        opp.stateDuration = 0.45;
        opp.stateTimer = 0.45;
        opp.vx = f.facing * 11;
        opp.vy = -12.5;
        opp.onGround = false;
        f.hitComboCount += 2;
        f.hitComboTimer = 1.8;

        this.hitStop = 0.12;
        this.triggerShake(24, 0.58);
        this.spawnBurst(f.centerX, f.groundY - 14, '#f97316', 24);
        this.spawnBurst(f.centerX, f.groundY - 14, '#fde047', 22);
        this.addFloatingText(opp.centerX, opp.y - 26, `💥 ESMAGAMENTO! -${impactDmg}`, '#ff9900', 16);

        // Twin seismic shockwaves radiating outward!
        for (const dir of [-1, 1]) {
          this.shockwaves.push({
            ownerNum: f.playerNum,
            x: f.centerX + dir * 32,
            y: f.groundY - 12,
            vx: dir * 13.5,
            radius: 56,
            damage: 0, // visual shockwave burst (main impact damage already dealt)
            color: '#f97316',
            life: 0.65,
            hit: true
          });
        }
        if (typeof audio !== 'undefined') {
          if (audio.playExplosion) audio.playExplosion(true);
          if (audio.vibrate) audio.vibrate([55, 25, 90]);
        }
      }
      return;
    }

    if (seq.stage === 'IMPACT') {
      // Skyscraper slides back out smoothly while victim flies from impact
      seq.towerRise = Math.max(0, 1 - seq.timer / 0.34);
      this.updateFighterPhysicsOnly(opp, dt);
      if (seq.timer >= 0.50) {
        f.state = 'IDLE';
        f.invulnTimer = 0.20;
        this.kongSuperSeq = null;
      }
    }
  }

  updateBillySuper(dt) {
    const seq = this.billySuperSeq;
    if (!seq) return;
    const f = seq.attacker;
    const opp = seq.victim;
    if (!f || !opp) { this.billySuperSeq = null; return; }

    seq.timer += dt;
    f.animTime += dt;
    opp.animTime += dt;
    if (f.flashTimer > 0) f.flashTimer -= dt;
    if (opp.flashTimer > 0) opp.flashTimer -= dt;

    for (let i = f.afterimages.length - 1; i >= 0; i--) {
      f.afterimages[i].life -= dt;
      if (f.afterimages[i].life <= 0) f.afterimages.splice(i, 1);
    }

    const cpuMul = (this.matchType === 'P1_VS_CPU' && f.playerNum === 2)
      ? (this.cpuDifficulty === 'EASY' ? 0.72 : (this.cpuDifficulty === 'HARD' ? 1.0 : 0.85))
      : 1.0;

    if (seq.stage === 'DASH_KICK') {
      f.billySuperPose = 'kick';
      f.facing = opp.centerX >= f.centerX ? 1 : -1;
      f.x += f.facing * 18.0 * dt * 60;
      f.x = Math.max(24, Math.min(936 - f.width, f.x));
      f.y = f.groundY - f.height;
      f.onGround = true;
      if (Math.random() < 0.78) {
        f.afterimages.push({ x: f.x, y: f.y, facing: f.facing, life: 0.18, maxLife: 0.18 });
      }
      const absDx = Math.abs(opp.centerX - f.centerX);
      const absDy = Math.abs(opp.centerY - f.centerY);
      if (absDx < 155 && absDy < 185) {
        // Massive Push-Kick connects and launches rival far across the arena!
        const kickDmg = Math.round(55 * cpuMul);
        opp.hp = Math.max(1, opp.hp - kickDmg);
        opp.damageTakenThisRound += kickDmg;
        opp.flashTimer = 0.22;
        opp.isBlocking = false;
        opp.state = 'HURT';
        opp.vx = f.facing * 19.5;
        opp.vy = -7.8;
        opp.onGround = false;
        seq.kickHit = true;
        seq.stage = 'AIM_BAZOOKA';
        seq.timer = 0;
        f.vx = -f.facing * 4.2;
        f.billySuperPose = 'bazooka';
        f.hitComboCount++;
        f.hitComboTimer = 2.0;

        this.hitStop = 0.08;
        this.triggerShake(15, 0.28);
        this.spawnBurst(opp.centerX - f.facing * 20, opp.centerY, '#22c55e', 22);
        this.spawnBurst(opp.centerX, opp.centerY, '#fde047', 14);
        this.addFloatingText(opp.centerX, opp.y - 24, `🦶 CHUTÃO! -${kickDmg}`, '#86efac', 16);
        this.addFloatingText(f.centerX, f.y - 32, '🎯 MIRA TRAVADA! BAZUCA!', '#f97316', 15);
        if (typeof audio !== 'undefined') {
          if (audio.playExplosion) audio.playExplosion(false);
          if (audio.vibrate) audio.vibrate([35, 20, 50]);
        }
        return;
      }
      if (seq.timer >= 0.40) {
        // Even if opponent was far away, pull out the bazooka and lock on!
        seq.stage = 'AIM_BAZOOKA';
        seq.timer = 0;
        f.vx = 0;
        f.billySuperPose = 'bazooka';
        this.addFloatingText(f.centerX, f.y - 32, '🎯 MIRA TRAVADA! BAZUCA!', '#f97316', 15);
      }
      return;
    }

    if (seq.stage === 'AIM_BAZOOKA') {
      f.billySuperPose = 'bazooka';
      f.facing = opp.centerX >= f.centerX ? 1 : -1;
      f.x += f.vx * dt * 60;
      f.x = Math.max(24, Math.min(936 - f.width, f.x));
      f.vx *= Math.pow(0.82, dt * 60);
      f.y = f.groundY - f.height;
      f.onGround = true;

      // Let kicked opponent fly back and land at bazooka range
      this.updateFighterPhysicsOnly(opp, dt);
      if (opp.onGround) opp.vx *= Math.pow(0.76, dt * 60);

      if (seq.timer >= 0.52) {
        // Fire Giant Super Bazooka Rocket!
        seq.stage = 'FIRE_BAZOOKA';
        seq.timer = 0;
        const muzzleX = f.centerX + f.facing * (f.width * 0.62);
        const muzzleY = Math.max(f.centerY - 22, f.groundY - 94);
        const dx = opp.centerX - muzzleX;
        const dy = (opp.centerY - 8) - muzzleY;
        const dist = Math.hypot(dx, dy) || 1;
        const spd = 21.5;
        seq.rocket = {
          x: muzzleX,
          y: muzzleY,
          vx: (dx / dist) * spd,
          vy: (dy / dist) * spd,
          angle: Math.atan2(dy, dx),
          radius: 30
        };
        f.vx = -f.facing * 8.5;
        this.triggerShake(16, 0.32);
        this.spawnBurst(muzzleX, muzzleY, '#fbbf24', 24);
        this.spawnBurst(f.centerX - f.facing * 52, muzzleY, '#e2e8f0', 18);
        if (typeof audio !== 'undefined') {
          if (audio.playSlugCannon) audio.playSlugCannon();
          if (audio.playExplosion) audio.playExplosion(true);
        }
      }
      return;
    }

    if (seq.stage === 'FIRE_BAZOOKA') {
      f.billySuperPose = 'bazooka';
      f.x += f.vx * dt * 60;
      f.x = Math.max(24, Math.min(936 - f.width, f.x));
      f.vx *= Math.pow(0.84, dt * 60);
      this.updateFighterPhysicsOnly(opp, dt);
      if (opp.onGround) opp.vx *= Math.pow(0.78, dt * 60);

      const r = seq.rocket;
      if (r) {
        // Light homing toward rival center so the cinematic shot always lands dramatically!
        const dx = opp.centerX - r.x;
        const dy = (opp.centerY - 6) - r.y;
        const dist = Math.hypot(dx, dy) || 1;
        r.vx = (dx / dist) * 21.5;
        r.vy = (dy / dist) * 21.5;
        r.angle = Math.atan2(r.vy, r.vx);
        r.x += r.vx * dt * 60;
        r.y += r.vy * dt * 60;

        // Dense fire & smoke rocket trail
        for (let k = 0; k < 2; k++) {
          this.particles.push({
            x: r.x - Math.cos(r.angle) * 24 + (Math.random() - 0.5) * 10,
            y: r.y - Math.sin(r.angle) * 24 + (Math.random() - 0.5) * 10,
            vx: -r.vx * 0.14 + (Math.random() - 0.5) * 2.5,
            vy: -1.5 + (Math.random() - 0.5) * 2.5,
            r: 5 + Math.random() * 6,
            color: Math.random() < 0.55 ? '#f97316' : (Math.random() < 0.6 ? '#fde047' : '#cbd5e1'),
            life: 0.34,
            maxLife: 0.34
          });
        }

        if (dist < 62 || seq.timer >= 0.95) {
          // 💥 COLOSSAL BAZOOKA DETONATION!
          seq.blastX = opp.centerX;
          seq.blastY = opp.centerY;
          seq.blastTimer = 0.56;
          seq.rocket = null;
          seq.stage = 'IMPACT';
          seq.timer = 0;

          const blastDmg = Math.round((seq.kickHit ? 215 : 235) * cpuMul);
          opp.hp = Math.max(0, opp.hp - blastDmg);
          opp.damageTakenThisRound += blastDmg;
          opp.flashTimer = 0.28;
          opp.state = 'HURT';
          opp.stateDuration = 0.50;
          opp.stateTimer = 0.50;
          opp.vx = f.facing * 14.5;
          opp.vy = -12.8;
          opp.onGround = false;
          f.hitComboCount += 2;
          f.hitComboTimer = 2.0;

          this.hitStop = 0.12;
          this.triggerShake(26, 0.60);
          this.spawnBurst(seq.blastX, seq.blastY, '#ff4500', 32);
          this.spawnBurst(seq.blastX, seq.blastY, '#fde047', 26);
          this.spawnBurst(seq.blastX, seq.blastY, '#22c55e', 18);
          this.addFloatingText(opp.centerX, opp.y - 32, `💥 BAZUCA DO PÂNTANO! -${blastDmg}`, '#ff7700', 17);

          for (const dir of [-1, 1]) {
            this.shockwaves.push({
              ownerNum: f.playerNum,
              x: seq.blastX + dir * 24,
              y: opp.groundY - 12,
              vx: dir * 14.5,
              radius: 58,
              damage: 0,
              color: '#f97316',
              life: 0.68,
              hit: true
            });
          }
          if (typeof audio !== 'undefined') {
            if (audio.playExplosion) audio.playExplosion(true);
            if (audio.vibrate) audio.vibrate([60, 25, 100]);
          }
        }
      }
      return;
    }

    if (seq.stage === 'IMPACT') {
      seq.blastTimer = Math.max(0, seq.blastTimer - dt);
      this.updateFighterPhysicsOnly(opp, dt);
      if (seq.timer >= 0.56) {
        f.state = 'IDLE';
        f.billySuperPose = null;
        f.invulnTimer = 0.20;
        this.billySuperSeq = null;
      }
    }
  }

  applyHit(attacker, defender, rawDamage, kbX, kbY, stopSec = 0.04, label = null) {
    if (!defender || defender.isDead || defender.invulnTimer > 0) return;

    // ✨ PERFECT PARRY! (Tapped Defense right as attack lands: 0 damage + +22% Super + stuns close attacker!)
    if (defender.isBlocking && defender.parryWindow > 0) {
      defender.parryWindow = 0;
      defender.superMeter = Math.min(100, defender.superMeter + 22);
      defender.guardHp = Math.min(defender.guardMax, defender.guardHp + 25);
      this.hitStop = Math.max(this.hitStop, 0.08);
      this.triggerShake(7, 0.14);
      this.spawnBurst(defender.centerX + defender.facing * 26, defender.centerY, '#fde047', 18);
      this.addFloatingText(defender.centerX, defender.y - 24, '✨ PARRY PERFEITO! +SUPER', '#fde047', 14);
      if (attacker && !attacker.isDead && Math.abs(attacker.centerX - defender.centerX) < 210) {
        attacker.state = 'HURT';
        attacker.stateDuration = 0.42;
        attacker.stateTimer = 0.42;
        attacker.vx = -attacker.facing * 7.5;
      }
      if (typeof audio !== 'undefined') {
        if (audio.playPowerup) audio.playPowerup();
        else if (audio.playHit) audio.playHit();
        if (audio.vibrate) audio.vibrate([22, 14, 30]);
      }
      return;
    }

    // Fair CPU damage scaling so P1 vs CPU is exciting & winnable!
    let scaledRaw = rawDamage;
    if (this.matchType === 'P1_VS_CPU' && attacker && attacker.playerNum === 2) {
      const dmgMul = this.cpuDifficulty === 'EASY' ? 0.72 : (this.cpuDifficulty === 'HARD' ? 1.0 : 0.85);
      scaledRaw = rawDamage * dmgMul;
    }

    const blocked = defender.isBlocking || defender.shieldTimer > 0;
    const hasArmor = !blocked && defender.armorTimer > 0;
    const dmg = blocked
      ? Math.max(5, Math.round(scaledRaw * 0.20))
      : (hasArmor ? Math.max(12, Math.round(scaledRaw * 0.65)) : Math.round(scaledRaw));

    defender.hp = Math.max(0, defender.hp - dmg);
    defender.damageTakenThisRound += dmg;
    defender.flashTimer = 0.12;

    // Super meter gain
    attacker.superMeter = Math.min(100, attacker.superMeter + (blocked ? 6 : 13));
    defender.superMeter = Math.min(100, defender.superMeter + (blocked ? 8 : 10));

    if (blocked) {
      defender.vx = Math.sign(kbX || attacker.facing) * 3.8;
      if (defender.shieldTimer <= 0) {
        defender.guardHp = Math.max(0, defender.guardHp - Math.round(scaledRaw * 0.28));
      }
      if (defender.guardHp <= 0 && defender.shieldTimer <= 0) {
        // 💥 GUARD BREAK!
        defender.guardBrokenTimer = 0.85;
        defender.isBlocking = false;
        defender.state = 'HURT';
        defender.stateDuration = 0.85;
        defender.stateTimer = 0.85;
        defender.vx = Math.sign(kbX || attacker.facing) * 8.5;
        this.hitStop = Math.max(this.hitStop, 0.09);
        this.triggerShake(12, 0.28);
        this.spawnBurst(defender.centerX, defender.centerY, '#ef4444', 22);
        this.addFloatingText(defender.centerX, defender.y - 24, '💥 QUEBRA DE GUARDA!', '#ef4444', 15);
      } else {
        this.spawnBurst(defender.centerX + defender.facing * 26, defender.centerY, '#38bdf8', 10);
        this.addFloatingText(defender.centerX, defender.y - 16, `🛡️ DEFENDEU! -${dmg}`, '#38bdf8', 13);
      }
      if (typeof audio !== 'undefined' && audio.playHit) audio.playHit();
    } else if (hasArmor) {
      // Super Armor absorbs hitstun and knockback!
      this.spawnBurst(defender.centerX, defender.centerY - 10, '#fbbf24', 12);
      this.addFloatingText(defender.centerX, defender.y - 18, `🛡️ ARMADURA! -${dmg}`, '#fbbf24', 13);
      if (typeof audio !== 'undefined' && audio.playHit) audio.playHit();
    } else {
      defender.state = 'HURT';
      defender.stateDuration = 0.24;
      defender.stateTimer = 0.24;
      defender.vx = kbX;
      if (kbY < -2) {
        defender.vy = kbY;
        defender.onGround = false;
      }
      attacker.hitComboCount++;
      attacker.hitComboTimer = 1.65;
      this.hitStop = Math.max(this.hitStop, stopSec);
      this.triggerShake(Math.min(14, 5 + dmg / 18), 0.16);
      this.spawnBurst(defender.centerX, defender.centerY - 10, attacker.def.accent, 14);
      this.addFloatingText(
        defender.centerX,
        defender.y - 18,
        label ? `${label} -${dmg}` : `-${dmg}`,
        attacker.def.glow,
        dmg >= 100 ? 15 : 13
      );
      if (typeof audio !== 'undefined') {
        if (audio.playHit) audio.playHit();
        if (audio.vibrate) audio.vibrate(dmg >= 100 ? [28, 16, 36] : 18);
      }
    }
  }

  resolvePushbox() {
    if (!this.f1 || !this.f2) return;
    const minDist = (this.f1.width + this.f2.width) * 0.36;
    const dx = this.f2.centerX - this.f1.centerX;
    const dist = Math.abs(dx);
    const vertOverlap = Math.abs(this.f2.centerY - this.f1.centerY) < 130;
    if (vertOverlap && dist < minDist) {
      const push = (minDist - dist) * 0.5;
      const sign = dx >= 0 ? 1 : -1;
      this.f1.x = Math.max(24, Math.min(936 - this.f1.width, this.f1.x - sign * push));
      this.f2.x = Math.max(24, Math.min(936 - this.f2.width, this.f2.x + sign * push));
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt * 60;
      p.vy += (p.gravity || 0) * dt * 60;
      p.y += p.vy * dt * 60;

      const att = p.ownerNum === 1 ? this.f1 : this.f2;
      const def = p.ownerNum === 1 ? this.f2 : this.f1;

      // Subtle vertical homing for Mecha missiles & Analfabetus error glyphs
      if (p.homing && def && !def.isDead) {
        const dy = def.centerY - p.y;
        const accel = p.kind === 'missile' ? 0.11 : 0.16;
        p.vy += Math.sign(dy) * accel * dt * 60;
        p.vy = Math.max(-4.5, Math.min(4.5, p.vy));
      }

      // Thor's MJOLNIR BOOMERANG: Flies out, reverses, homes back to Thor's hand, can hit twice!
      if (p.kind === 'mjolnir' && !p.reflected && att && !att.isDead) {
        if (!p.returning) {
          p.returnTimer -= dt;
          if (p.returnTimer <= 0 || p.x < 36 || p.x > 924) {
            p.returning = true;
            this.spawnBurst(p.x, p.y, '#00d9ff', 8);
          }
        } else {
          const dxA = att.centerX - p.x;
          const dyA = att.centerY - p.y;
          const distA = Math.hypot(dxA, dyA) || 1;
          p.vx = (dxA / distA) * 16.2;
          p.vy = (dyA / distA) * 16.2;
          if (distA < 46) {
            // Thor catches Mjolnir cleanly!
            this.spawnBurst(att.centerX, att.centerY - 12, '#7dd3fc', 10);
            this.projectiles.splice(i, 1);
            continue;
          }
        }
      }

      // Kong's Giant Boulder bounces once on the arena floor with rock sparks!
      const floorY = (def ? def.groundY : 468) - p.radius * 0.6;
      if (p.kind === 'boulder' && p.bounces > 0 && p.y >= floorY && p.vy > 0) {
        p.y = floorY;
        p.vy = -7.2;
        p.bounces--;
        this.spawnBurst(p.x, floorY + 8, '#a8a29e', 10);
        this.triggerShake(5, 0.12);
      }

      // Billy's Bazooka Rocket leaves blazing fire & smoke trail!
      if (p.kind === 'bazooka_rocket' && Math.random() < 0.78) {
        this.particles.push({
          x: p.x - Math.sign(p.vx) * 18 + (Math.random() - 0.5) * 6,
          y: p.y + (Math.random() - 0.5) * 6,
          vx: -Math.sign(p.vx) * (1.8 + Math.random() * 2.0),
          vy: -0.6 + (Math.random() - 0.5) * 1.4,
          r: 4 + Math.random() * 4,
          color: Math.random() < 0.55 ? '#f97316' : (Math.random() < 0.6 ? '#fde047' : '#cbd5e1'),
          life: 0.26,
          maxLife: 0.26
        });
      }

      if (def && !def.isDead &&
        p.x + p.radius > def.x && p.x - p.radius < def.x + def.width &&
        p.y + p.radius > def.y && p.y - p.radius < def.y + def.height) {
        // Dr. Doom's Arcane Shield OR ANY Fighter's PERFECT PARRY reflects incoming projectiles!
        const isParryReflect = (def.isBlocking && def.parryWindow > 0);
        if ((def.shieldTimer > 0 || isParryReflect) && !p.reflected) {
          p.ownerNum = def.playerNum;
          p.vx = -p.vx * (isParryReflect ? 1.28 : 1.18);
          p.vy = -p.vy * 0.5;
          p.reflected = true;
          p.returning = false;
          p.color = isParryReflect ? '#fde047' : '#22ff66';
          p.life = Math.max(p.life, 1.4);
          if (isParryReflect) {
            def.parryWindow = 0;
            def.superMeter = Math.min(100, def.superMeter + 22);
            def.guardHp = Math.min(def.guardMax, def.guardHp + 20);
            this.hitStop = Math.max(this.hitStop, 0.06);
          }
          this.spawnBurst(p.x, p.y, p.color, 16);
          this.addFloatingText(def.centerX, def.y - 22, isParryReflect ? '✨ PARRY REFLETIU!' : '⚡ REFLETIU!', p.color, 14);
          if (typeof audio !== 'undefined' && audio.playDoomBlast) audio.playDoomBlast();
          continue;
        }
        // Boomerang Mjolnir passes through on outward hit & can strike a second time returning!
        if (p.kind === 'mjolnir' && !p.reflected) {
          if (!p.returning && !p.hitOut) {
            p.hitOut = true;
            this.applyHit(att, def, p.damage, Math.sign(p.vx) * 6.5, -3.5, 0.04, '🔨 MJOLNIR!');
            this.spawnBurst(p.x, p.y, '#00d9ff', 14);
          } else if (p.returning && !p.hitBack) {
            p.hitBack = true;
            this.applyHit(att, def, Math.round(p.damage * 0.8), Math.sign(p.vx) * 5.2, -4.5, 0.04, '⚡ VOLTA DO MJOLNIR!');
            this.spawnBurst(p.x, p.y, '#7dd3fc', 14);
          }
          continue;
        }
        if (p.kind === 'bazooka_rocket') {
          this.applyHit(att, def, p.damage, Math.sign(p.vx) * 10.5, -7.2, 0.065, '💥 BAZUCA!');
          this.spawnBurst(p.x, p.y, '#ff4500', 22);
          this.spawnBurst(p.x, p.y, '#fde047', 16);
          this.triggerShake(14, 0.28);
          if (typeof audio !== 'undefined' && audio.playExplosion) audio.playExplosion(true);
        } else {
          this.applyHit(att, def, p.damage, Math.sign(p.vx) * 6.5, -3.5, 0.035);
          this.spawnBurst(p.x, p.y, p.color, p.kind === 'slime' ? 16 : 10);
        }
        this.projectiles.splice(i, 1);
        continue;
      }

      if (p.life <= 0 || p.x < -60 || p.x > 1020 || p.y > 540) {
        if (p.kind === 'boulder' && p.y > 460) this.spawnBurst(p.x, 465, '#a8a29e', 10);
        this.projectiles.splice(i, 1);
      }
    }
  }

  updateShockwaves(dt) {
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life -= dt;
      s.x += s.vx * dt * 60;
      const att = s.ownerNum === 1 ? this.f1 : this.f2;
      const def = s.ownerNum === 1 ? this.f2 : this.f1;
      if (!s.hit && def && !def.isDead && def.onGround && Math.abs(def.centerX - s.x) < s.radius + def.width * 0.35) {
        s.hit = true;
        this.applyHit(att, def, s.damage, Math.sign(s.vx || att.facing) * 9.0, -7.5, 0.05);
      }
      if (s.life <= 0 || s.x < -80 || s.x > 1040) {
        this.shockwaves.splice(i, 1);
      }
    }
  }

  updateSuperBeams(dt) {
    for (let i = this.superBeams.length - 1; i >= 0; i--) {
      const b = this.superBeams[i];
      b.life -= dt;
      b.tickTimer -= dt;
      if (b.tickTimer <= 0) {
        b.tickTimer = 0.11;
        const att = b.ownerNum === 1 ? this.f1 : this.f2;
        const def = b.ownerNum === 1 ? this.f2 : this.f1;
        const inDir = (def.centerX - b.x) * b.dir > -30;
        const inY = Math.abs(def.centerY - b.y) < 135;
        if (inDir && inY) {
          this.applyHit(att, def, 58, b.dir * 5.2, -2.0, 0.025);
        }
      }
      if (b.life <= 0) this.superBeams.splice(i, 1);
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.vy += 0.25 * dt * 60;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.life -= dt;
      t.y -= 38 * dt;
      if (t.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].life -= dt;
      if (this.lightningBolts[i].life <= 0) this.lightningBolts.splice(i, 1);
    }
    for (let i = this.attackArcs.length - 1; i >= 0; i--) {
      this.attackArcs[i].life -= dt;
      if (this.attackArcs[i].life <= 0) this.attackArcs.splice(i, 1);
    }
  }

  spawnBurst(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 6.5;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2,
        r: 2.5 + Math.random() * 3.5,
        color,
        life: 0.28 + Math.random() * 0.25,
        maxLife: 0.5
      });
    }
  }

  addFloatingText(x, y, text, color = '#fff', size = 14) {
    this.floatingTexts.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
  }

  triggerShake(mag, dur) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  triggerRoundKO() {
    this.phase = 'KO_SLOWMO';
    this.phaseTimer = 0;
    this.triggerShake(18, 0.55);

    if (this.f1.hp <= 0 && this.f2.hp <= 0) {
      this.f1.isDead = true; this.f1.state = 'KO';
      this.f2.isDead = true; this.f2.state = 'KO';
      this.koBannerText = 'DOUBLE K.O.!';
      if (this.p1Wins < 1) this.p1Wins++;
      if (this.p2Wins < 1) this.p2Wins++;
    } else if (this.f2.hp <= 0) {
      this.f2.isDead = true; this.f2.state = 'KO';
      this.f1.state = 'VICTORY';
      this.p1Wins++;
      this.winnerNum = 1;
      this.koBannerText = this.f1.damageTakenThisRound === 0 ? 'PERFECT K.O.!' : 'K.O.!';
      if (this.f1.def.roarSfx) this.f1.def.roarSfx();
    } else {
      this.f1.isDead = true; this.f1.state = 'KO';
      this.f2.state = 'VICTORY';
      this.p2Wins++;
      this.winnerNum = 2;
      this.koBannerText = this.f2.damageTakenThisRound === 0 ? 'PERFECT K.O.!' : 'K.O.!';
      if (this.f2.def.roarSfx) this.f2.def.roarSfx();
    }

    if (typeof audio !== 'undefined') {
      if (audio.playExplosion) audio.playExplosion(true);
      if (audio.vibrate) audio.vibrate([50, 30, 80]);
    }
  }

  finishRoundByTimeout() {
    const r1 = this.f1.hp / this.f1.maxHp;
    const r2 = this.f2.hp / this.f2.maxHp;
    this.phase = 'KO_SLOWMO';
    this.phaseTimer = 0;
    this.koBannerText = 'TIME OVER!';
    if (r1 >= r2) {
      this.f1.state = 'VICTORY';
      this.f2.state = 'KO';
      this.p1Wins++;
      this.winnerNum = 1;
    } else {
      this.f2.state = 'VICTORY';
      this.f1.state = 'KO';
      this.p2Wins++;
      this.winnerNum = 2;
    }
  }

  showMatchVictoryModal() {
    const modal = document.getElementById('boss-versus-victory');
    if (!modal) return;
    const winF = this.p1Wins >= 2 ? this.f1 : this.f2;
    const winSide = this.p1Wins >= 2 ? 'JOGADOR 1 VENCEU!' : (this.matchType === 'P1_VS_P2' ? 'JOGADOR 2 VENCEU!' : 'CPU VENCEU!');

    const img = document.getElementById('bv-win-portrait');
    const title = document.getElementById('bv-win-title');
    const name = document.getElementById('bv-win-boss');
    const quote = document.getElementById('bv-win-quote');
    const score = document.getElementById('bv-win-score');

    if (img) img.src = winF.def.portrait;
    if (title) title.textContent = `🏆 ${winSide}`;
    if (name) {
      name.textContent = winF.def.name;
      name.style.color = winF.def.glow;
    }
    if (quote) quote.textContent = `"${winF.def.winQuote}"`;
    if (score) score.textContent = `PLACAR FINAL: P1 ${this.p1Wins} × ${this.p2Wins} ${this.matchType === 'P1_VS_P2' ? 'P2' : 'CPU'}`;

    modal.style.display = 'flex';
    if (typeof audio !== 'undefined' && audio.playVictoryFanfare) audio.playVictoryFanfare();
  }

  // ==========================================================================
  // RENDERING
  // ==========================================================================
  render(ctx, W, H) {
    if (!this.active) return;

    if (this.phase === 'VS_INTRO') {
      this.renderVsIntro(ctx, W, H);
      return;
    }

    ctx.save();
    if (this.shakeTime > 0) {
      const sx = (Math.random() - 0.5) * this.shakeMag * 2;
      const sy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(sx, sy);
    }

    // 1. Arena background
    this.renderArena(ctx, W, H);

    // 2. Super Freeze dark backdrop & Kong Super Empire State Skyscraper!
    if (this.phase === 'SUPER_FREEZE') {
      ctx.fillStyle = 'rgba(4, 6, 18, 0.72)';
      ctx.fillRect(0, 0, W, H);
    }
    if (this.kongSuperSeq && this.kongSuperSeq.towerRise > 0.01) {
      this.renderKongSuperBuilding(ctx, W, H);
    }

    // 3. Fighters
    this.renderFighter(ctx, this.f1);
    this.renderFighter(ctx, this.f2);

    // Orbiting dizzy stars above stunned victim during Kong's Tower Dive Super!
    if (this.kongSuperSeq && this.kongSuperSeq.stunHit && this.kongSuperSeq.stage !== 'IMPACT') {
      this.renderKongStunStars(ctx, this.kongSuperSeq.victim);
    }

    // 4. Attack Arcs, Super Beams, Lightning, Shockwaves, Projectiles, Particles
    this.renderAttackArcs(ctx);
    this.renderSuperBeams(ctx);
    this.renderLightning(ctx);
    this.renderShockwaves(ctx);
    this.renderProjectiles(ctx);
    if (this.billySuperSeq) {
      this.renderBillySuperFx(ctx, W, H);
    }
    this.renderParticles(ctx);

    ctx.restore();

    // 5. Classic Street Fighter HUD
    this.renderFightingHUD(ctx, W, H);

    // 6. Floating damage/callout texts
    this.floatingTexts.forEach(t => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life / t.maxLife));
      ctx.font = `900 ${t.size}px "Press Start 2P", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    });

    // 7. Round / Super / KO Banners
    this.renderPhaseBanners(ctx, W, H);
  }

  renderVsIntro(ctx, W, H) {
    const d1 = this.getDef(this.p1BossId);
    const d2 = this.getDef(this.p2BossId);
    const p = Math.min(1, this.phaseTimer / 0.42);
    const ease = 1 - Math.pow(1 - p, 3);

    // Diagonal split background
    ctx.fillStyle = '#070a18';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W * 0.56, 0); ctx.lineTo(W * 0.44, H); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.clip();
    const g1 = ctx.createLinearGradient(0, 0, W * 0.5, H);
    g1.addColorStop(0, '#090d1f'); g1.addColorStop(1, d1.accent);
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
    const img1 = this.getPortrait(d1.portrait);
    if (img1 && img1.complete && img1.naturalWidth > 0) {
      const slideX = -120 * (1 - ease);
      ctx.drawImage(img1, slideX, 16, W * 0.52, H - 32);
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(W * 0.56, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * 0.44, H);
    ctx.closePath();
    ctx.clip();
    const g2 = ctx.createLinearGradient(W * 0.5, 0, W, H);
    g2.addColorStop(0, d2.accent); g2.addColorStop(1, '#090d1f');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);
    const img2 = this.getPortrait(d2.portrait);
    if (img2 && img2.complete && img2.naturalWidth > 0) {
      const slideX = 120 * (1 - ease);
      ctx.drawImage(img2, W * 0.46 + slideX, 16, W * 0.52, H - 32);
    }
    ctx.restore();

    // Diagonal lightning divider
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(W * 0.56, 0);
    ctx.lineTo(W * 0.44, H);
    ctx.stroke();
    ctx.restore();

    // VS Emblem
    const vsScale = 0.7 + ease * 0.35 + Math.sin(this.phaseTimer * 12) * 0.04;
    ctx.save();
    ctx.translate(W * 0.5, H * 0.48);
    ctx.scale(vsScale, vsScale);
    ctx.font = 'italic 900 88px Impact, Arial Black, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#000';
    ctx.strokeText('VS', 0, 0);
    const vsGrad = ctx.createLinearGradient(0, -45, 0, 45);
    vsGrad.addColorStop(0, '#fff7cc');
    vsGrad.addColorStop(0.5, '#fbbf24');
    vsGrad.addColorStop(1, '#ef4444');
    ctx.fillStyle = vsGrad;
    ctx.fillText('VS', 0, 0);
    ctx.restore();

    // Nameplates bottom
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(0, H - 84, W, 84);
    ctx.font = '900 22px "Press Start 2P", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = d1.glow;
    ctx.fillText(`P1 · ${d1.name}`, 28, H - 46);
    ctx.font = 'bold 12px Arial';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(d1.title, 28, H - 22);

    ctx.font = '900 22px "Press Start 2P", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = d2.glow;
    const p2Tag = this.matchType === 'P1_VS_P2' ? 'P2' : 'CPU';
    ctx.fillText(`${d2.name} · ${p2Tag}`, W - 28, H - 46);
    ctx.font = 'bold 12px Arial';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(d2.title, W - 28, H - 22);
  }

  renderArena(ctx, W, H) {
    const a = VERSUS_ARENAS[this.arenaIdx % VERSUS_ARENAS.length];
    const groundY = H - 72;
    const bgImg = this.getPortrait(a.bgPath);

    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      // 3D Parallax Stage Background (overscaled horizontally so camera pan reveals depth!)
      const extraW = 84;
      const extraH = 18;
      const panShift = Math.max(-extraW * 0.45, Math.min(extraW * 0.45, -this.camPanX * 0.14));
      const drawX = -extraW * 0.5 + panShift;
      const drawY = -extraH * 0.5;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bgImg, drawX, drawY, W + extraW, H + extraH);
      ctx.restore();

      // Subtle atmospheric volumetric light sweep
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sway = Math.sin(this.matchTime * 0.9) * 85;
      const beamGrad = ctx.createLinearGradient(W * 0.5 + sway, 0, W * 0.5 - sway * 0.4, groundY);
      beamGrad.addColorStop(0, a.weather === 'embers' ? 'rgba(255, 110, 30, 0.14)' : (a.weather === 'arcane' ? 'rgba(168, 85, 247, 0.18)' : 'rgba(0, 217, 255, 0.12)'));
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, W, groundY);
      ctx.restore();

      // Live 3D Weather Particles (neon rain / rising lava embers / arcane motes)
      ctx.save();
      for (let i = 0; i < this.weatherParticles.length; i++) {
        const wp = this.weatherParticles[i];
        if (a.weather === 'rain') {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(wp.x, wp.y);
          ctx.lineTo(wp.x - 5, wp.y + 16);
          ctx.stroke();
        } else if (a.weather === 'embers') {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 120, 20, 0.24)' : 'rgba(255, 70, 20, 0.22)';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, wp.size * 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 175, 55, 0.85)' : 'rgba(255, 85, 25, 0.82)';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, wp.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(168, 85, 247, 0.24)' : 'rgba(52, 211, 153, 0.22)';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, wp.size * 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = i % 2 === 0 ? 'rgba(192, 132, 252, 0.80)' : 'rgba(52, 211, 153, 0.76)';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, wp.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Top & bottom contrast vignettes so Street Fighter HP bars & Move HUD stay ultra-readable
      const topShade = ctx.createLinearGradient(0, 0, 0, 74);
      topShade.addColorStop(0, 'rgba(4, 7, 19, 0.78)');
      topShade.addColorStop(1, 'rgba(4, 7, 19, 0)');
      ctx.fillStyle = topShade;
      ctx.fillRect(0, 0, W, 74);

      const botShade = ctx.createLinearGradient(0, H - 78, 0, H);
      botShade.addColorStop(0, 'rgba(4, 7, 19, 0)');
      botShade.addColorStop(1, 'rgba(4, 7, 19, 0.84)');
      ctx.fillStyle = botShade;
      ctx.fillRect(0, H - 78, W, 78);
      return;
    }

    // Fallback gradient if image still loading
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, a.skyTop);
    sky.addColorStop(0.58, a.skyMid);
    sky.addColorStop(1, a.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, groundY);
    const floor = ctx.createLinearGradient(0, groundY, 0, H);
    floor.addColorStop(0, a.floorTop);
    floor.addColorStop(1, a.floorBot);
    ctx.fillStyle = floor;
    ctx.fillRect(0, groundY, W, H - groundY);
  }

  renderKongSuperBuilding(ctx, W, H) {
    const seq = this.kongSuperSeq;
    if (!seq) return;
    const groundY = H - 72;
    const rise = seq.towerRise;
    const fullH = 310;
    const bH = fullH * rise;
    const bW = 114;
    const bx = seq.towerX - bW * 0.5;
    const by = groundY - bH;

    ctx.save();
    // Slight dramatic dim behind skyscraper
    ctx.fillStyle = `rgba(4, 7, 19, ${0.32 * rise})`;
    ctx.fillRect(0, 0, W, H);

    // Art-Deco Empire State body
    const bodyGrad = ctx.createLinearGradient(bx, by, bx + bW, groundY);
    bodyGrad.addColorStop(0, '#334155');
    bodyGrad.addColorStop(0.45, '#1e293b');
    bodyGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.fillRect(bx, by, bW, bH);
    ctx.strokeRect(bx, by, bW, bH);

    // Upper stepped Art-Deco crown + Spire antenna
    if (rise > 0.4) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 16, by - 26, bW - 32, 26);
      ctx.strokeRect(bx + 16, by - 26, bW - 32, 26);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(seq.towerX - 4, by - 76, 8, 52);
      // Blinking red aviation beacon at spire tip
      ctx.fillStyle = '#ff2a2a';
      ctx.shadowColor = '#ff2a2a';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(seq.towerX, by - 78, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Lit neon gold/cyan skyscraper windows
    const cols = 4;
    const rows = Math.floor(bH / 26);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = bx + 12 + c * 24;
        const wy = by + 12 + r * 24;
        if (wy + 14 > groundY - 6) continue;
        const lit = ((r * 7 + c * 3) % 5) !== 0;
        ctx.fillStyle = lit ? ((r + c) % 3 === 0 ? '#38bdf8' : '#fde047') : '#0b1120';
        ctx.globalAlpha = lit ? 0.85 : 0.7;
        ctx.fillRect(wx, wy, 15, 14);
      }
    }
    ctx.restore();
  }

  renderKongStunStars(ctx, victim) {
    if (!victim) return;
    ctx.save();
    const cx = victim.centerX;
    const cy = victim.y - 10;
    for (let i = 0; i < 4; i++) {
      const ang = this.matchTime * 6.5 + (i * Math.PI * 0.5);
      const sx = cx + Math.cos(ang) * 34;
      const sy = cy + Math.sin(ang) * 10;
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 10;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fff';
      ctx.fillText('★', sx, sy);
    }
    ctx.restore();
  }

  getBossSpriteImage(f) {
    if (typeof renderer === 'undefined') return null;
    const t = f.animTime;
    const st = f.state;

    if (f.id === 'KONG') {
      const ks = renderer.kongSprites;
      if (!ks) return null;
      if (this.kongSuperSeq && this.kongSuperSeq.attacker === f) {
        const stage = this.kongSuperSeq.stage;
        if (stage === 'DASH_PUNCH') return (ks.punch && ks.punch[1]) || (ks.punch && ks.punch[0]) || ks.idle[0];
        if (stage === 'CLIMB') {
          const cArr = (ks.climb && ks.climb.length) ? ks.climb : ks.jump;
          return cArr[Math.floor(t * 10) % cArr.length] || ks.idle[0];
        }
        if (stage === 'ROAR_TOP') {
          const hArr = (ks.hang && ks.hang.length) ? ks.hang : ks.roar;
          return hArr[Math.floor(t * 6) % hArr.length] || ks.roar[0];
        }
        if (stage === 'DIVE') return (ks.slam && ks.slam[0]) || (ks.jump && ks.jump[0]) || ks.idle[0];
        if (stage === 'IMPACT') return (ks.slam && ks.slam[1]) || (ks.slam && ks.slam[0]) || ks.idle[0];
      }
      let arr = ks.idle;
      if (st === 'KO') arr = ks.death;
      else if (st === 'VICTORY') arr = ks.victory && ks.victory.length ? ks.victory : ks.roar;
      else if (st === 'HURT') arr = ks.hurt;
      else if (st === 'SUPER') arr = ks.roar;
      else if (st === 'LIGHT') arr = ks.punch;
      else if (st === 'HEAVY') arr = ks.slam;
      else if (st === 'PROJ') arr = ks.throw;
      else if (st === 'JUMP' || st === 'DASH') arr = ks.jump;
      else if (st === 'WALK') arr = ks.walk;
      else if (st === 'BLOCK') arr = (ks.block && ks.block.length) ? ks.block : ks.idle;
      if (!arr || !arr.length) arr = ks.idle;
      const idx = (st === 'LIGHT' || st === 'HEAVY' || st === 'PROJ')
        ? Math.min(arr.length - 1, Math.floor((1 - Math.max(0, f.stateTimer) / Math.max(0.05, f.stateDuration)) * arr.length))
        : Math.floor(t * (st === 'WALK' ? 7 : 3.5)) % arr.length;
      return arr[idx] || arr[0];
    }

    if (f.id === 'MECHAGODZILLA') {
      const ms = renderer.mechaSprites;
      if (!ms) return null;
      if (st === 'KO') return ms.death || ms.hurt || ms.idle;
      if (st === 'HURT') return ms.hurt || ms.idle;
      if (st === 'SUPER' || st === 'VICTORY') return ms.proton_scream || ms.laser || ms.idle;
      if (st === 'PROJ') return ms.missiles || ms.aim || ms.idle;
      if (st === 'HEAVY' || st === 'DASH') return ms.jet_charge || ms.walk1 || ms.idle;
      if (st === 'LIGHT') return (f.comboStep >= 2 ? ms.punch2 : ms.punch1) || ms.aim || ms.idle;
      if (st === 'JUMP') return ms.jump || ms.jet_charge || ms.idle;
      if (st === 'BLOCK') return ms.block || ms.stance || ms.idle;
      if (st === 'WALK') return Math.floor(t * 7) % 2 === 0 ? ms.walk1 : ms.walk2;
      return ms.idle;
    }

    if (f.id === 'GHIDORAH') {
      const gs = renderer.ghidorahSprites;
      if (!gs) return null;
      if (st === 'KO') return gs.dead;
      if (st === 'HURT') return gs.crouch_hurt;
      if (st === 'SUPER') return gs.energy_burst;
      if (st === 'PROJ') return gs.gravity_beam;
      if (st === 'HEAVY' || st === 'DASH') return gs.swoop_1;
      if (st === 'LIGHT') return gs.battle_pose;
      if (st === 'JUMP') return [gs.fly_1, gs.fly_2, gs.fly_3][Math.floor(t * 9) % 3];
      if (st === 'WALK') return Math.floor(t * 6) % 2 === 0 ? gs.walk_1 : gs.walk_2;
      return gs.roaring_stand;
    }

    if (f.id === 'COCO') {
      const cs = renderer.cocoSprites;
      if (!cs) return null;
      let anim = 'idle';
      if (st === 'KO') anim = 'death';
      else if (st === 'HURT') anim = 'fall';
      else if (st === 'LIGHT') anim = 'bite';
      else if (st === 'HEAVY' || st === 'SUPER') anim = 'smash';
      else if (st === 'PROJ') anim = 'rotten';
      else if (st === 'JUMP') anim = 'jump';
      else if (st === 'DASH') anim = 'run';
      else if (st === 'WALK') anim = 'walk';
      const count = (renderer.cocoCounts && renderer.cocoCounts[anim]) || 4;
      const idx = (Math.floor(t * 8) % count) + 1;
      return cs[`${anim}_${idx}`] || cs.idle_1;
    }

    if (f.id === 'DOOM') {
      const ds = renderer.doomSprites;
      if (!ds) return null;
      if (st === 'KO') return ds.dead;
      if (st === 'HURT') return ds.hurt;
      if (st === 'SUPER') return ds.beam_fire;
      if (st === 'PROJ') return ds.beam;
      if (st === 'HEAVY') return ds.lightning1;
      if (st === 'LIGHT') return ds.beam_charge;
      if (st === 'BLOCK') return ds.shield;
      if (st === 'DASH') return ds.fly_dash;
      if (st === 'JUMP') return (f.isFlying && Math.abs(f.vx) < 2.2) ? (ds.hover || ds.fly_dash) : ds.fly_dash;
      if (st === 'WALK') return [ds.walk1, ds.walk2, ds.walk3][Math.floor(t * 7) % 3];
      return ds.idle;
    }

    if (f.id === 'ANALFABETUS') {
      const as = renderer.analfabetusSprites;
      if (!as) return null;
      if (st === 'KO') return as.dead;
      if (st === 'HURT') return as.hurt;
      if (st === 'SUPER' || st === 'HEAVY') return as.storm;
      if (st === 'LIGHT' || st === 'PROJ') return as.attack;
      return Math.floor(t * 4) % 2 === 0 ? as.idle : as.idle2;
    }

    if (f.id === 'THOR') {
      const ts = renderer.thorSprites;
      if (!ts) return null;
      if (st === 'SUPER' || st === 'VICTORY') return ts.super || ts.idle;
      if (st === 'HEAVY') return ts.attack_2 || ts.attack_1 || ts.idle;
      if (st === 'LIGHT') return (f.comboStep === 3 ? ts.attack_2 : ts.attack_1) || ts.idle;
      if (st === 'PROJ') return ts.throw || ts.idle;
      if (st === 'BLOCK') return ts.block || ts.idle;
      if (st === 'JUMP' || st === 'DASH') return ts.jump || ts.idle;
      if (st === 'WALK') return Math.floor(t * 7) % 2 === 0 ? (ts.walk || ts.idle) : ts.idle;
      if (st === 'HURT' || st === 'KO') return ts.throw || ts.idle;
      return ts.idle;
    }

    if (f.id === 'BILLY') {
      const bs = renderer.billySprites;
      if (!bs) return null;
      if (this.billySuperSeq && this.billySuperSeq.attacker === f) {
        if (f.billySuperPose === 'bazooka') return bs.bazooka || bs.idle;
        if (f.billySuperPose === 'kick') return bs.kick || bs.idle;
      }
      if (st === 'VICTORY') return bs.victory || bs.idle;
      if (st === 'SUPER') return bs.bazooka || bs.idle;
      if (st === 'HEAVY') {
        const progress = 1 - Math.max(0, f.stateTimer) / Math.max(0.05, f.stateDuration);
        return (progress >= 0.48 ? bs.bazooka : bs.kick) || bs.idle;
      }
      if (st === 'LIGHT') return (f.comboStep === 3 ? bs.kick : bs.attack_1) || bs.idle;
      if (st === 'PROJ') return bs.shoot_ak || bs.idle;
      if (st === 'BLOCK') return bs.block || bs.idle;
      if (st === 'JUMP' || st === 'DASH') return bs.jump || bs.idle;
      if (st === 'WALK') return Math.floor(t * 8) % 2 === 0 ? (bs.walk_1 || bs.idle) : (bs.walk_2 || bs.walk_1 || bs.idle);
      if (st === 'HURT' || st === 'KO') return bs.hurt || bs.idle;
      return bs.idle;
    }
    return null;
  }

  renderFighter(ctx, f) {
    if (!f) return;

    // Ground shadow
    ctx.save();
    const heightOffGround = Math.max(0, f.groundY - (f.y + f.height));
    const shadowScale = Math.max(0.45, 1 - heightOffGround / 280);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(f.centerX, f.groundY - 4, f.width * 0.58 * shadowScale, 15 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let img = this.getBossSpriteImage(f);
    if (typeof renderer !== 'undefined' && renderer._pickReadyImage) {
      const setMap = {
        KONG: renderer.kongSprites,
        MECHAGODZILLA: renderer.mechaSprites,
        GHIDORAH: renderer.ghidorahSprites,
        COCO: renderer.cocoSprites,
        DOOM: renderer.doomSprites,
        ANALFABETUS: renderer.analfabetusSprites,
        THOR: renderer.thorSprites,
        BILLY: renderer.billySprites
      };
      const bossSet = setMap[f.id];
      img = renderer._pickReadyImage(img, bossSet);
      if (!img && renderer.ensureBossById) {
        renderer.ensureBossById(f.id);
      }
    }

    // Subtle 3D wet/polished floor reflection right under each fighter!
    const arenaCfg = VERSUS_ARENAS[this.arenaIdx % VERSUS_ARENAS.length];
    if (img && img.complete && img.naturalWidth > 0 && arenaCfg && arenaCfg.reflectAlpha > 0) {
      const airGap = Math.max(0, f.groundY - (f.y + f.height));
      if (airGap < 120) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, f.groundY - 4, 960, 120);
        ctx.clip();
        ctx.globalAlpha = arenaCfg.reflectAlpha * (1 - airGap / 140);
        const targetH = f.state === 'KO' ? f.def.targetH * 0.78 : f.def.targetH;
        const drawW = targetH * (img.naturalWidth / img.naturalHeight);
        ctx.translate(f.centerX, f.groundY + airGap * 0.35);
        ctx.scale(f.facing, -0.32);
        ctx.drawImage(img, -drawW * 0.5, -targetH, drawW, targetH);
        ctx.restore();
      }
    }

    // Dash afterimages
    f.afterimages.forEach(ai => {
      if (!img || !img.complete || !img.naturalWidth) return;
      ctx.save();
      ctx.globalAlpha = (ai.life / ai.maxLife) * 0.35;
      const targetH = f.def.targetH;
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.translate(ai.x + f.width * 0.5, ai.y + f.height);
      ctx.scale(ai.facing, 1);
      ctx.drawImage(img, -drawW * 0.5, -targetH, drawW, targetH);
      ctx.restore();
    });

    ctx.save();
    ctx.translate(f.centerX, f.y + f.height);

    // P1 / P2 floor ring indicator (hidden while Kong is climbing/diving off the skyscraper)
    const onTowerAir = this.kongSuperSeq && this.kongSuperSeq.attacker === f &&
      (this.kongSuperSeq.stage === 'CLIMB' || this.kongSuperSeq.stage === 'ROAR_TOP' || this.kongSuperSeq.stage === 'DIVE');
    if (!onTowerAir) {
      ctx.save();
      ctx.strokeStyle = f.playerNum === 1 ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.ellipse(0, -3, f.width * 0.45, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.scale(f.facing, 1);

    if (f.flashTimer > 0) {
      ctx.filter = 'brightness(2.3) saturate(0.35)';
    } else if (f.armorTimer > 0 && !f.isDead) {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 22;
    } else if (f.superMeter >= 100 && !f.isDead) {
      ctx.shadowColor = f.def.glow;
      ctx.shadowBlur = 16 + Math.sin(this.matchTime * 10) * 6;
    }

    const breathe = f.state === 'IDLE' ? Math.sin(f.animTime * 4) * 2 : 0;
    let tilt = f.state === 'HURT' ? -0.18 : (f.state === 'DASH' ? 0.12 : 0);
    let scaleY = f.state === 'BLOCK' ? 0.93 : 1;
    let offsetY = breathe;
    if ((f.id === 'THOR' || f.id === 'BILLY') && f.state === 'KO') {
      tilt = -1.28;
      offsetY = -16;
    }
    ctx.translate(0, offsetY);
    ctx.rotate(tilt);
    ctx.scale(1, scaleY);

    if (img && img.complete && img.naturalWidth > 0) {
      const koFactor = (f.id === 'MECHAGODZILLA' && f.state === 'KO') ? 0.56 : 0.78;
      // Thor's SUPER pose includes tall overhead lightning bolts: scale targetH up so his body matches his normal height!
      const superBoost = (f.id === 'THOR' && (f.state === 'SUPER' || f.state === 'VICTORY')) ? 1.28 : 1.0;
      const targetH = f.state === 'KO' ? f.def.targetH * koFactor : f.def.targetH * superBoost;
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, -drawW * 0.5, -targetH, drawW, targetH);
    } else {
      // Graceful neon portrait badge fallback ONLY if zero frames of this fighter loaded yet (never a raw flat block!)
      const pImg = this.getPortrait(f.def.portrait);
      const bw = Math.round(f.width * 0.92);
      const bh = Math.round(f.height * 0.96);
      ctx.save();
      ctx.fillStyle = 'rgba(7, 13, 30, 0.88)';
      ctx.strokeStyle = f.def.accent || '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, -bh, bw, bh, 12);
      ctx.fill();
      if (pImg && pImg.complete && pImg.naturalWidth > 0) {
        ctx.save();
        ctx.clip();
        ctx.drawImage(pImg, -bw * 0.5, -bh, bw, bh);
        ctx.restore();
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Subtle Flight Energy Bar for flying fighters (Dr. Doom, Thor, Ghidorah, Mecha-G)
    if (f.flightMax > 0 && !f.isDead && (f.isFlying || f.flightEnergy < f.flightMax - 0.05)) {
      const ratio = Math.max(0, Math.min(1, f.flightEnergy / f.flightMax));
      const bw = 56, bh = 5;
      const bx = f.centerX - bw * 0.5;
      const by = f.y + f.height + 6;
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = f.id === 'DOOM' ? '#22ff66' : (f.id === 'THOR' ? '#00d9ff' : (f.id === 'MECHAGODZILLA' ? '#ff6b35' : '#fde047'));
      ctx.fillRect(bx + 1, by + 1, (bw - 2) * ratio, bh - 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.restore();
    }

    // Block / Perfect Parry / Doom shield aura + Guard Durability bar
    if ((f.isBlocking || f.shieldTimer > 0) && !f.isDead) {
      ctx.save();
      const isParry = f.isBlocking && f.parryWindow > 0;
      const col = isParry ? '#fde047' : (f.shieldTimer > 0 ? '#22ff66' : '#38bdf8');
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = isParry ? 20 : 12;
      ctx.fillStyle = isParry
        ? 'rgba(253, 224, 71, 0.24)'
        : (f.shieldTimer > 0 ? 'rgba(34, 255, 102, 0.18)' : 'rgba(56, 189, 248, 0.20)');
      ctx.lineWidth = isParry ? 4.5 : 3;
      ctx.beginPath();
      ctx.arc(f.centerX + f.facing * 26, f.centerY, isParry ? 62 : 56, -Math.PI * 0.48, Math.PI * 0.48, f.facing < 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(f.centerX, f.centerY, f.width * 0.56, f.height * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (!f.isDead && (f.isBlocking || f.guardHp < f.guardMax || f.guardBrokenTimer > 0)) {
      const gRatio = Math.max(0, Math.min(1, f.guardHp / f.guardMax));
      const bw = 58, bh = 5;
      const bx = f.centerX - bw * 0.5;
      const by = f.y + f.height + ((f.flightMax > 0 && (f.isFlying || f.flightEnergy < f.flightMax - 0.05)) ? 13 : 6);
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = f.guardBrokenTimer > 0 ? '#ef4444' : (gRatio < 0.35 ? '#f97316' : '#38bdf8');
      ctx.fillRect(bx + 1, by + 1, (bw - 2) * gRatio, bh - 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.restore();
    }

    // Small P1 / P2 floating tag above head
    ctx.save();
    ctx.font = 'bold 11px "Press Start 2P", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    const tag = f.playerNum === 1 ? 'P1' : (this.matchType === 'P1_VS_P2' ? 'P2' : 'CPU');
    const tagY = f.y - 12;
    ctx.strokeText(tag, f.centerX, tagY);
    ctx.fillStyle = f.playerNum === 1 ? '#38bdf8' : '#fb7185';
    ctx.fillText(tag, f.centerX, tagY);
    ctx.restore();
  }

  renderProjectiles(ctx) {
    this.projectiles.forEach(p => {
      ctx.save();
      if (p.kind === 'boulder') {
        const bImg = typeof renderer !== 'undefined' && renderer.kongSprites && renderer.kongSprites.boulder;
        ctx.translate(p.x, p.y);
        ctx.rotate(this.matchTime * 11 * Math.sign(p.vx || 1));
        if (bImg && bImg.complete && bImg.naturalWidth > 0) {
          ctx.drawImage(bImg, -p.radius, -p.radius, p.radius * 2, p.radius * 2);
        } else {
          ctx.fillStyle = '#78716c';
          ctx.beginPath(); ctx.arc(0, 0, p.radius, 0, Math.PI * 2); ctx.fill();
        }
      } else if (p.kind === 'mjolnir') {
        const mImg = typeof renderer !== 'undefined' && renderer.thorSprites && renderer.thorSprites.mjolnir;
        ctx.translate(p.x, p.y);
        // Electric cyan aura ring around spinning Mjolnir!
        ctx.save();
        ctx.strokeStyle = p.returning ? '#fde047' : '#00d9ff';
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, p.radius + 5, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.rotate(this.matchTime * 22 * Math.sign(p.vx || 1));
        if (mImg && mImg.complete && mImg.naturalWidth > 0) {
          ctx.drawImage(mImg, -p.radius * 1.25, -p.radius * 1.25, p.radius * 2.5, p.radius * 2.5);
        } else {
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(-16, -10, 32, 20);
        }
      } else if (p.kind === 'ak_bullet') {
        const dir = Math.sign(p.vx || 1);
        ctx.translate(p.x, p.y);
        ctx.scale(dir, 1);
        ctx.fillStyle = 'rgba(249, 115, 22, 0.45)';
        ctx.fillRect(-26, -4.5, 32, 9);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-16, -2.6, 26, 5.2);
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(0, -1.6, 13, 3.2);
      } else if (p.kind === 'bazooka_rocket') {
        const ang = Math.atan2(p.vy || 0, p.vx || 1);
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        // Flame thruster cone
        const fl = 16 + Math.sin(this.matchTime * 45) * 6;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-16, -7);
        ctx.lineTo(-16 - fl, 0);
        ctx.lineTo(-16, 7);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-16, -4);
        ctx.lineTo(-16 - fl * 0.65, 0);
        ctx.lineTo(-16, 4);
        ctx.closePath();
        ctx.fill();
        // Stabilizer fins
        ctx.fillStyle = '#334155';
        ctx.fillRect(-18, -10, 8, 20);
        // Chunky olive-green military rocket body
        ctx.fillStyle = '#4d7c0f';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.fillRect(-14, -7, 26, 14);
        ctx.strokeRect(-14, -7, 26, 14);
        // Red warhead nose cone
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(12, -7);
        ctx.lineTo(25, 0);
        ctx.lineTo(12, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Highlight stripe
        ctx.fillStyle = '#facc15';
        ctx.fillRect(4, -6, 4, 12);
      } else if (p.kind === 'glyph') {
        ctx.font = '900 26px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#fde047';
        ctx.fillText(p.glyph || '✗', p.x, p.y);
      } else {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.radius * 1.4, p.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.radius * 0.7, p.radius * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  renderBillySuperFx(ctx, W, H) {
    const seq = this.billySuperSeq;
    if (!seq) return;
    const f = seq.attacker;
    const opp = seq.victim;
    if (!f || !opp) return;

    if (seq.stage === 'AIM_BAZOOKA') {
      const muzzleX = f.centerX + f.facing * (f.width * 0.62);
      const muzzleY = Math.max(f.centerY - 22, f.groundY - 94);
      const tx = opp.centerX;
      const ty = opp.centerY - 8;
      const pulse = 0.65 + Math.sin(this.matchTime * 34) * 0.35;

      // Red military laser targeting beam
      ctx.save();
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.82 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(muzzleX, muzzleY);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      // Spinning red lock-on crosshair over the rival
      ctx.translate(tx, ty);
      ctx.rotate(this.matchTime * 4.5);
      const rad = 40 - Math.min(1, seq.timer / 0.45) * 12;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI * 0.5) * i;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (rad - 10), Math.sin(a) * (rad - 10));
        ctx.lineTo(Math.cos(a) * (rad + 10), Math.sin(a) * (rad + 10));
        ctx.stroke();
      }
      ctx.restore();

      // Muzzle charge glow
      ctx.save();
      ctx.fillStyle = `rgba(251, 191, 36, ${0.55 * pulse})`;
      ctx.beginPath();
      ctx.arc(muzzleX, muzzleY, 16 + pulse * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (seq.stage === 'FIRE_BAZOOKA' && seq.rocket) {
      const r = seq.rocket;
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);
      // Giant blazing thruster
      const fl = 38 + Math.sin(this.matchTime * 55) * 10;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-26, -13);
      ctx.lineTo(-26 - fl, 0);
      ctx.lineTo(-26, 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-26, -7);
      ctx.lineTo(-26 - fl * 0.7, 0);
      ctx.lineTo(-26, 7);
      ctx.closePath();
      ctx.fill();
      // Giant super bazooka warhead
      ctx.fillStyle = '#334155';
      ctx.fillRect(-28, -17, 12, 34);
      ctx.fillStyle = '#3f6212';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-22, -12, 42, 24);
      ctx.strokeRect(-22, -12, 42, 24);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(20, -12);
      ctx.lineTo(42, 0);
      ctx.lineTo(20, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(6, -11, 7, 22);
      ctx.restore();
    } else if (seq.stage === 'IMPACT' && seq.blastTimer > 0) {
      const p = 1 - seq.blastTimer / 0.56;
      const rad = 45 + p * 175;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.fillStyle = '#ff4500';
      ctx.beginPath();
      ctx.arc(seq.blastX, seq.blastY, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(seq.blastX, seq.blastY, rad * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(seq.blastX, seq.blastY, rad * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  renderShockwaves(ctx) {
    this.shockwaves.forEach(s => {
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 14;
      ctx.globalAlpha = Math.max(0.2, Math.min(1, s.life * 2));
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, Math.PI, 0);
      ctx.stroke();
      ctx.globalAlpha *= 0.35;
      ctx.fill();
      ctx.restore();
    });
  }

  renderSuperBeams(ctx) {
    this.superBeams.forEach(b => {
      const endX = b.dir > 0 ? 960 : 0;
      const bw = 62 * (b.life / b.maxLife) + 22;
      ctx.save();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 24;
      ctx.fillStyle = b.color;
      ctx.globalAlpha = 0.82;
      ctx.fillRect(Math.min(b.x, endX), b.y - bw * 0.5, Math.abs(endX - b.x), bw);
      ctx.fillStyle = '#fff';
      ctx.globalAlpha = 0.92;
      ctx.fillRect(Math.min(b.x, endX), b.y - bw * 0.22, Math.abs(endX - b.x), bw * 0.44);
      ctx.restore();
    });
  }

  renderLightning(ctx) {
    this.lightningBolts.forEach(l => {
      ctx.save();
      ctx.strokeStyle = l.color;
      ctx.shadowColor = l.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 6 * (l.life / l.maxLife) + 2;
      ctx.beginPath();
      ctx.moveTo(l.x, 0);
      let cy = 0;
      while (cy < l.y) {
        cy += 42;
        ctx.lineTo(l.x + (Math.random() - 0.5) * 34, Math.min(l.y, cy));
      }
      ctx.stroke();
      ctx.restore();
    });
  }

  renderAttackArcs(ctx) {
    this.attackArcs.forEach(a => {
      const frac = Math.max(0, a.life / a.maxLife);
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.scale(a.facing, 1);
      ctx.globalAlpha = frac * 0.9;
      ctx.strokeStyle = a.color;
      ctx.shadowColor = a.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 8 * frac + 2;
      ctx.beginPath();
      ctx.arc(0, 0, a.radius * (1.15 - frac * 0.25), -Math.PI * 0.48, Math.PI * 0.42);
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3 * frac + 1;
      ctx.beginPath();
      ctx.arc(4, 0, a.radius * (1.08 - frac * 0.22), -Math.PI * 0.36, Math.PI * 0.32);
      ctx.stroke();
      ctx.restore();
    });
  }

  renderParticles(ctx) {
    this.particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  renderFightingHUD(ctx, W, H) {
    const barW = 345;
    const barH = 24;
    const topY = 22;

    const drawSide = (f, isLeft) => {
      const x = isLeft ? 74 : W - 74 - barW;
      const hpRatio = Math.max(0, f.hp / f.maxHp);
      const trailRatio = Math.max(0, f.displayHp / f.maxHp);

      // Portrait square
      const px = isLeft ? 16 : W - 66;
      ctx.save();
      ctx.fillStyle = '#090d1a';
      ctx.fillRect(px, topY - 4, 50, 50);
      const pImg = this.getPortrait(f.def.portrait);
      if (pImg && pImg.complete && pImg.naturalWidth > 0) {
        ctx.drawImage(pImg, px + 2, topY - 2, 46, 46);
      }
      ctx.strokeStyle = isLeft ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px, topY - 4, 50, 50);
      ctx.restore();

      // HP Bar Frame
      ctx.fillStyle = '#111827';
      ctx.fillRect(x, topY, barW, barH);

      // Damage trail (red)
      ctx.fillStyle = '#dc2626';
      if (isLeft) {
        ctx.fillRect(x + barW * (1 - trailRatio), topY + 2, barW * trailRatio, barH - 4);
      } else {
        ctx.fillRect(x, topY + 2, barW * trailRatio, barH - 4);
      }

      // Active HP (green/yellow gradient draining toward center like Street Fighter!)
      const hpGrad = ctx.createLinearGradient(x, topY, x, topY + barH);
      hpGrad.addColorStop(0, hpRatio < 0.25 ? '#fb923c' : '#fde047');
      hpGrad.addColorStop(1, hpRatio < 0.25 ? '#ef4444' : '#22c55e');
      ctx.fillStyle = hpGrad;
      if (isLeft) {
        ctx.fillRect(x + barW * (1 - hpRatio), topY + 2, barW * hpRatio, barH - 4);
      } else {
        ctx.fillRect(x, topY + 2, barW * hpRatio, barH - 4);
      }

      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, topY, barW, barH);

      // Name + Round win pips
      ctx.font = '900 12px "Press Start 2P", Arial, sans-serif';
      ctx.textAlign = isLeft ? 'left' : 'right';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      const nameX = isLeft ? x + 2 : x + barW - 2;
      ctx.strokeText(f.def.name, nameX, topY + barH + 17);
      ctx.fillText(f.def.name, nameX, topY + barH + 17);

      // Round win dots (best of 3 = 2 pips)
      const wins = isLeft ? this.p1Wins : this.p2Wins;
      for (let r = 0; r < 2; r++) {
        const rx = isLeft ? (x + barW - 14 - r * 20) : (x + 14 + r * 20);
        const ry = topY + barH + 13;
        ctx.beginPath();
        ctx.arc(rx, ry, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = r < wins ? '#fbbf24' : '#1e293b';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Combo Counter
      if (f.hitComboCount >= 2 && f.hitComboTimer > 0) {
        ctx.save();
        const cx = isLeft ? 95 : W - 95;
        ctx.font = 'italic 900 22px Impact, Arial Black, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 5;
        const txt = `${f.hitComboCount} HITS!`;
        ctx.strokeText(txt, cx, 128);
        ctx.fillStyle = '#fde047';
        ctx.fillText(txt, cx, 128);
        ctx.restore();
      }

      // Intuitive 5-Move Live Cooldown Chips above SUPER bar (including Dedicated Defense / Parry!)
      const smW = 340;
      const smH = 13;
      const smX = isLeft ? 16 : W - 16 - smW;
      const smY = H - 28;
      const moveKeys = isLeft
        ? ['J', 'K', 'L', 'S/E', 'R']
        : (this.matchType === 'P1_VS_P2' ? ['1/M', '2/,', '3/.', '↓/O', '4/U'] : ['—', '—', '—', '🛡️', '★']);
      const moveDefs = [
        { key: moveKeys[0], label: 'SOCO', cd: Math.max(0, f.lightCd), max: 0.22, col: '#38bdf8' },
        { key: moveKeys[1], label: 'ESP', cd: Math.max(0, f.heavyCd), max: 1.55, col: '#f97316' },
        { key: moveKeys[2], label: 'PROJ', cd: Math.max(0, f.projCd), max: 1.45, col: '#a855f7' },
        { key: moveKeys[3], label: 'DEF', cd: f.guardBrokenTimer > 0 ? f.guardBrokenTimer : 0, max: 0.85, col: f.parryWindow > 0 ? '#fde047' : '#00d9ff', isGuard: true },
        { key: moveKeys[4], label: 'SUP', cd: f.superMeter >= 100 ? 0 : (100 - f.superMeter), max: 100, col: '#fde047', isSuper: true }
      ];
      const chipW = 64;
      const chipH = 20;
      const chipGap = 5;
      const chipY = smY - 25;
      moveDefs.forEach((m, idx) => {
        const cx = smX + idx * (chipW + chipGap);
        const readyNow = m.isGuard ? (f.guardBrokenTimer <= 0 && f.guardHp > 0) : (m.cd <= 0.01);
        const pct = m.isSuper
          ? Math.min(1, f.superMeter / 100)
          : (m.isGuard ? Math.max(0, Math.min(1, f.guardHp / f.guardMax)) : Math.max(0, Math.min(1, 1 - m.cd / Math.max(0.01, m.max))));
        ctx.save();
        ctx.fillStyle = readyNow ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.65)';
        ctx.fillRect(cx, chipY, chipW, chipH);
        ctx.fillStyle = readyNow ? m.col : 'rgba(239, 68, 68, 0.45)';
        ctx.globalAlpha = (m.isGuard && f.isBlocking) ? 0.55 : (readyNow ? 0.28 : 0.35);
        ctx.fillRect(cx + 1, chipY + 1, (chipW - 2) * pct, chipH - 2);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = readyNow ? m.col : '#ef4444';
        ctx.lineWidth = (m.isGuard && f.isBlocking) ? 2.4 : (readyNow ? 1.8 : 1);
        ctx.strokeRect(cx, chipY, chipW, chipH);
        ctx.font = 'bold 8.5px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = readyNow ? '#fff' : '#fca5a5';
        ctx.fillText(`[${m.key}] ${m.label}`, cx + chipW * 0.5, chipY + chipH * 0.52);
        ctx.restore();
      });

      // Bottom SUPER Meter
      const smRatio = Math.min(1, f.superMeter / 100);
      ctx.fillStyle = 'rgba(10, 15, 30, 0.88)';
      ctx.fillRect(smX, smY, smW, smH);
      const ready = f.superMeter >= 100;
      ctx.fillStyle = ready ? (Math.floor(this.matchTime * 10) % 2 === 0 ? '#fde047' : '#f97316') : '#38bdf8';
      if (isLeft) ctx.fillRect(smX + 2, smY + 2, (smW - 4) * smRatio, smH - 4);
      else ctx.fillRect(smX + 2 + (smW - 4) * (1 - smRatio), smY + 2, (smW - 4) * smRatio, smH - 4);
      ctx.strokeStyle = ready ? '#fde047' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(smX, smY, smW, smH);

      ctx.font = 'bold 8px "Press Start 2P", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ready ? '#000' : '#fff';
      const superHint = ready ? '★ SUPER PRONTO! ★' : `SUPER ${Math.floor(f.superMeter)}%`;
      ctx.fillText(superHint, smX + smW * 0.5, smY + 10);
    };

    drawSide(this.f1, true);
    drawSide(this.f2, false);

    // Center Timer Box
    ctx.save();
    ctx.fillStyle = '#090d1a';
    ctx.fillRect(W * 0.5 - 38, topY - 6, 76, 46);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.strokeRect(W * 0.5 - 38, topY - 6, 76, 46);
    ctx.font = '900 28px Impact, "Press Start 2P", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = this.roundTimer <= 15 ? '#ef4444' : '#fde047';
    ctx.fillText(String(Math.ceil(this.roundTimer)).padStart(2, '0'), W * 0.5, topY + 17);
    ctx.restore();

    // Subtle bottom key legend for desktop
    ctx.save();
    ctx.font = 'bold 10px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
    const hint = this.matchType === 'P1_VS_P2'
      ? 'P1: WASD + S/E(Defesa/Parry) J(Soco) K(Esp) L(Proj) R(Super) Shift(Dash) | P2: Setas + ↓/O(Def) M/,/. /U | ESC: Voltar'
      : 'WASD/Setas Mover · W/Espaço Pular/Voar · S/E Defesa & Parry · J Soco · K Esp · L Proj · R Super · Shift Dash';
    ctx.fillText(hint, W * 0.5, H - 8);
    ctx.restore();
  }

  renderPhaseBanners(ctx, W, H) {
    if (this.phase === 'ROUND_BANNER') {
      const isFight = this.phaseTimer >= 1.05;
      const text = isFight ? 'FIGHT!' : (this.roundNum >= 3 ? 'FINAL ROUND' : `ROUND ${this.roundNum}`);
      const col = isFight ? '#ef4444' : '#fde047';
      this._drawBigBanner(ctx, W, H, text, col);
    } else if (this.phase === 'SUPER_FREEZE') {
      this._drawBigBanner(ctx, W, H, `★ ${this.superFreezeName} ★`, '#fde047', 42);
    } else if (this.phase === 'KO_SLOWMO') {
      this._drawBigBanner(ctx, W, H, this.koBannerText, '#ef4444', 66);
    }
  }

  _drawBigBanner(ctx, W, H, text, color, size = 60) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fillRect(0, H * 0.5 - 52, W, 104);
    ctx.font = `italic 900 ${size}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#000';
    ctx.strokeText(text, W * 0.5, H * 0.5);
    ctx.shadowColor = color;
    ctx.shadowBlur = 22;
    ctx.fillStyle = color;
    ctx.fillText(text, W * 0.5, H * 0.5);
    ctx.restore();
  }
}

window.bossVersus = new BossVersusMode();
