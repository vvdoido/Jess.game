/* =====================================================================
 * ARCADE MODES (v3.1.0):
 * 1) Cartas Roguelite entre chefões e setores
 * 2) Modo BOSS RUSH (6 chefões em sequência com cronômetro)
 * 3) Nota S / A / B / C + Gerador de Placar 1080x1080 para WhatsApp
 * ===================================================================== */

const ROGUELITE_CARDS = [
  {
    id: 'electric_dmg',
    icon: '⚡',
    rarity: 'RARO',
    color: '#38bdf8',
    name: 'SOBRECARGA ELÉTRICA',
    desc: '+22% de dano em todos os seus ataques e projéteis.',
    apply: (p) => { p.perkDmgMult = (p.perkDmgMult || 1) * 1.22; }
  },
  {
    id: 'turbo_cd',
    icon: '⏱️',
    rarity: 'RARO',
    color: '#a855f7',
    name: 'RECARGA TURBO',
    desc: 'Cooldown das skills e do Dash reduzido em 25%.',
    apply: (p) => { p.perkCooldownMult = Math.max(0.4, (p.perkCooldownMult || 1) * 0.75); }
  },
  {
    id: 'cyber_shield',
    icon: '🛡️',
    rarity: 'ÉPICO',
    color: '#22d3ee',
    name: 'ESCUDO CYBER',
    desc: 'Ganha uma barreira que absorve 1 golpe a cada 18 segundos.',
    apply: (p) => { p.perkShieldEnabled = true; p.perkShieldReady = true; p.perkShieldTimer = 0; }
  },
  {
    id: 'turbo_boots',
    icon: '💨',
    rarity: 'COMUM',
    color: '#4ade80',
    name: 'BOTAS TURBO',
    desc: '+18% velocidade de corrida e mobilidade na arena.',
    apply: (p) => { p.perkSpeedMult = Math.min(1.65, (p.perkSpeedMult || 1) * 1.18); }
  },
  {
    id: 'combo_vamp',
    icon: '🩸',
    rarity: 'ÉPICO',
    color: '#fb7185',
    name: 'VAMPIRISMO DE COMBO',
    desc: 'Recupera +10 HP automaticamente a cada 10 hits de combo.',
    apply: (p) => { p.perkVampEnabled = true; }
  },
  {
    id: 'lethal_crit',
    icon: '💥',
    rarity: 'ÉPICO',
    color: '#fbbf24',
    name: 'CRÍTICO LETAL',
    desc: '+25% de chance de acerto crítico causando 1.8x de dano!',
    apply: (p) => { p.perkCritChance = Math.min(0.75, (p.perkCritChance || 0) + 0.25); }
  },
  {
    id: 'full_arsenal',
    icon: '🎒',
    rarity: 'COMUM',
    color: '#f97316',
    name: 'ARSENAL CHEIO',
    desc: '+8 Granadas/Especiais e cura +45 HP na hora.',
    apply: (p) => {
      p.grenades = (p.grenades || 0) + 8;
      p.hp = Math.min(p.maxHp || 120, (p.hp || 0) + 45);
    }
  },
  {
    id: 'titan_fury',
    icon: '🔥',
    rarity: 'ÉPICO',
    color: '#ef4444',
    name: 'FÚRIA CAÇA-TITÃS',
    desc: '+30% de dano extra direto contra Chefões.',
    apply: (p) => { p.perkBossDmgMult = (p.perkBossDmgMult || 1) * 1.30; }
  },
  {
    id: 'extra_life',
    icon: '💚',
    rarity: 'LENDÁRIO',
    color: '#10b981',
    name: 'SEGUNDA CHANCE',
    desc: '+1 Vida extra e restaura 100% do HP agora!',
    apply: (p) => {
      p.lives = Math.min(6, (p.lives || 1) + 1);
      p.hp = p.maxHp || 120;
    }
  }
];

const BOSS_RUSH_ORDER = [
  { key: 'COCO', name: 'MONSTRO DO COCO RALADO', announce: 'BOSS RUSH 1 DE 6: COCO RALADO' },
  { key: 'MECHAGODZILLA', name: 'MECHAGODZILLA', announce: 'BOSS RUSH 2 DE 6: MECHAGODZILLA' },
  { key: 'DOOM', name: 'DOCTOR DOOM', announce: 'BOSS RUSH 3 DE 6: DOCTOR DOOM' },
  { key: 'GHIDORAH', name: 'KING GHIDORAH', announce: 'BOSS RUSH 4 DE 6: KING GHIDORAH' },
  { key: 'KONG', name: 'KING KONG', announce: 'BOSS RUSH 5 DE 6: KING KONG' },
  { key: 'ANALFABETUS', name: 'ANALFABETUS', announce: 'CHEFE FINAL DO BOSS RUSH: ANALFABETUS' }
];

class ArcadeModesManager {
  constructor() {
    this.cardModalActive = false;
    this._onPickedCb = null;
    this._currentChoices = [];
    this._keyHandler = (e) => {
      if (!this.cardModalActive) return;
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = parseInt(e.key, 10) - 1;
        if (this._currentChoices[idx]) this._pickCard(idx);
      }
    };
    window.addEventListener('keydown', this._keyHandler);
  }

  // =========================================================================
  // 1) CARTAS ROGUELITE
  // =========================================================================
  offerRogueliteCards(game, subtitle, onDone) {
    const modal = document.getElementById('roguelite-modal');
    const grid = document.getElementById('roguelite-cards-grid');
    const subEl = document.getElementById('roguelite-subtitle');
    if (!modal || !grid) {
      if (onDone) onDone();
      return;
    }

    // Embaralha e escolhe 3 cartas distintas (filtrando perks únicos já obtidos ou no limite)
    const activePlayers = (game && game.players) ? game.players.filter(Boolean) : [];
    const eligible = ROGUELITE_CARDS.filter(card => {
      if (activePlayers.length === 0) return true;
      if (card.id === 'cyber_shield') return activePlayers.some(p => !p.perkShieldEnabled);
      if (card.id === 'combo_vamp') return activePlayers.some(p => !p.perkVampEnabled);
      if (card.id === 'turbo_boots') return activePlayers.some(p => (p.perkSpeedMult || 1) < 1.65);
      if (card.id === 'turbo_cd') return activePlayers.some(p => (p.perkCooldownMult || 1) > 0.4);
      if (card.id === 'lethal_crit') return activePlayers.some(p => (p.perkCritChance || 0) < 0.75);
      if (card.id === 'extra_life') return activePlayers.some(p => (p.lives || 1) < 6);
      return true;
    });
    const pool = eligible.length >= 3 ? [...eligible] : [...ROGUELITE_CARDS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this._currentChoices = pool.slice(0, 3);
    this._gameRef = game;
    this._onPickedCb = onDone || null;
    this.cardModalActive = true;

    if (subEl) subEl.textContent = subtitle || 'ESCOLHA 1 MELHORIA PARA ESTA PARTIDA (OU TECLAS 1, 2, 3)';

    grid.innerHTML = this._currentChoices.map((card, i) => `
      <button type="button" class="rogue-card" data-idx="${i}" style="--card-accent: ${card.color}">
        <span class="rogue-key">${i + 1}</span>
        <span class="rogue-rarity">${card.rarity}</span>
        <span class="rogue-icon">${card.icon}</span>
        <strong class="rogue-name">${card.name}</strong>
        <span class="rogue-desc">${card.desc}</span>
      </button>
    `).join('');

    grid.querySelectorAll('.rogue-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        this._pickCard(idx);
      });
    });

    modal.style.display = 'flex';
    if (game && game.input) game.input.reset();
    if (typeof audio !== 'undefined' && audio.playAnnounceJingle) audio.playAnnounceJingle();
  }

  cancelRogueliteModal() {
    this.cardModalActive = false;
    this._onPickedCb = null;
    this._currentChoices = [];
    const modal = document.getElementById('roguelite-modal');
    if (modal) modal.style.display = 'none';
  }

  _pickCard(idx) {
    if (!this.cardModalActive) return;
    const card = this._currentChoices[idx];
    const game = this._gameRef;
    const cb = this._onPickedCb;
    this.cardModalActive = false;
    this._onPickedCb = null;

    const modal = document.getElementById('roguelite-modal');
    if (modal) modal.style.display = 'none';

    if (card && game && game.players) {
      game.players.forEach(p => {
        if (!p) return;
        card.apply(p);
        if (!p.activePerks) p.activePerks = [];
        p.activePerks.push({ id: card.id, icon: card.icon, name: card.name });
      });
      if (game.player) {
        game.addFloatingText(
          game.player.x + 20,
          game.player.y - 36,
          `${card.icon} ${card.name} ATIVADO!`,
          card.color,
          14
        );
      }
      if (typeof audio !== 'undefined' && audio.playItemPickup) audio.playItemPickup();
      if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([25, 20, 35]);
      if (game.updateHUD) game.updateHUD();
    }
    if (cb) cb();
  }

  applyDamagePerks(game, baseDamage, isBossTarget = false) {
    const p = game && game.players && game.players[0];
    let dmg = baseDamage * (p ? (p.perkDmgMult || 1) : 1);
    if (isBossTarget) dmg *= (p ? (p.perkBossDmgMult || 1) : 1);
    else if (game && game.isBossRush) dmg *= 1.5;
    let isCrit = false;
    if (p && (p.perkCritChance || 0) > 0 && Math.random() < p.perkCritChance) {
      dmg *= 1.8;
      isCrit = true;
    }
    if (game) game._lastHitCrit = isCrit;
    return { damage: Math.round(dmg), isCrit };
  }

  onComboProgress(game, comboCount) {
    if (!game || !game.players || comboCount <= 0 || comboCount % 10 !== 0) return;
    game.players.forEach(p => {
      if (p && !p.isDead && p.perkVampEnabled) {
        p.hp = Math.min(p.maxHp || 120, p.hp + 10);
        game.addFloatingText(p.x + p.width / 2, p.y - 22, '🩸 +10 HP', '#fb7185', 11);
      }
    });
  }

  // =========================================================================
  // 2) CRONÔMETRO & BOSS RUSH
  // =========================================================================
  formatTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const mins = Math.floor(s / 60);
    const rem = s - mins * 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${tenths}`;
  }

  spawnBossByKey(game, key) {
    const W = (game.canvas && game.canvas.width) ? game.canvas.width : 960;
    const H = (game.canvas && game.canvas.height) ? game.canvas.height : 540;
    const groundFloor = H - 80;
    const spawnX = 640;
    let boss = null;
    if (key === 'COCO') {
      game.bossStage = 'VENOM';
      boss = new VenomBoss(spawnX, groundFloor - 140);
      audio.playVenomRoar();
    } else if (key === 'MECHAGODZILLA') {
      game.bossStage = 'MECHAGODZILLA';
      boss = new Boss(spawnX, groundFloor - 210);
      audio.playMechaRoar();
    } else if (key === 'DOOM') {
      game.bossStage = 'DOOM';
      boss = new DoctorDoomBoss(spawnX, groundFloor - 150);
      audio.playDoomBlast();
    } else if (key === 'GHIDORAH') {
      game.bossStage = 'GHIDORAH';
      boss = new KingGhidorahBoss(spawnX, groundFloor - 230);
      audio.playGhidorahRoar();
    } else if (key === 'KONG') {
      game.bossStage = 'KONG';
      boss = new KingKongBoss(spawnX, groundFloor - 205);
      boss.climbPending = true;
      boss.buildingClimbCooldown = 8.5;
      audio.playKongRoar();
    } else if (key === 'ANALFABETUS') {
      game.bossStage = 'ANALFABETUS';
      boss = new AnalfabetusBoss(spawnX, groundFloor - 170);
      audio.playAnalfabetusGlitch();
    }
    if (boss) {
      boss.facing = -1;
      boss.x = Math.min(W - (boss.width || 120) - 36, spawnX);
      boss.minArenaX = 36;
      boss.maxArenaX = Math.max(420, W - (boss.width || 120) - 24);
      if (typeof boss.groundY === 'number') {
        boss.groundY = Math.max(80, groundFloor - (boss.height || 180));
        boss.y = boss.groundY;
      }
      game.boss = boss;
      game.onBossSpawned(boss);
      audio.playBossWarning();
      if (game.bossHud) game.bossHud.style.display = 'flex';
    }
    return boss;
  }

  // =========================================================================
  // 3) NOTA S / A / B / C & CARD COMPARTILHÁVEL PARA WHATSAPP (1080x1080)
  // =========================================================================
  computeRank({ deaths = 0, maxCombo = 0, timeSec = 0, difficulty = 'ARCADE', isBossRush = false, isVictory = true }) {
    if (!isVictory) {
      const pts = (maxCombo >= 25 ? 25 : 0) + (difficulty === 'INSANO' ? 15 : 0);
      return pts >= 25
        ? { grade: 'B', color: '#38bdf8', label: 'GUERREIRO VALENTE' }
        : { grade: 'C', color: '#fb923c', label: 'NÃO DESISTA!' };
    }
    let pts = 60;
    if (deaths === 0) pts += 30;
    else if (deaths === 1) pts += 15;
    else pts -= Math.min(20, deaths * 6);

    if (maxCombo >= 35) pts += 20;
    else if (maxCombo >= 18) pts += 12;
    else if (maxCombo >= 8) pts += 6;

    if (difficulty === 'INSANO') pts += 15;
    else if (difficulty === 'ARCADE') pts += 6;

    const parTime = isBossRush ? 240 : 300;
    if (timeSec > 0 && timeSec <= parTime) pts += 12;

    if (pts >= 100) return { grade: 'S', color: '#fde047', label: 'LENDA CYBER!' };
    if (pts >= 82)  return { grade: 'A', color: '#4ade80', label: 'ELITE ARCADE' };
    if (pts >= 65)  return { grade: 'B', color: '#38bdf8', label: 'SOLDADO FIRME' };
    return { grade: 'C', color: '#fb923c', label: 'SOBREVIVENTE' };
  }

  async shareOrDownloadScorecard(game, isVictory) {
    const W = 1080, H = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const p1 = (game.players && game.players[0]) || { characterId: game.p1Character || 'claudio', skin: 'default', activePerks: [] };
    const charId = p1.characterId === 'jessica' ? 'jessica' : 'claudio';
    const isClassic = p1.skin === 'classic';
    const portraitPath = isClassic ? `assets/portraits/${charId}_classic.jpg` : `assets/portraits/${charId}.jpg`;

    const totalScore = (game.players || []).reduce((sum, p) => sum + (p.score || 0), 0);
    const timeSec = game.runElapsed || 0;
    const rank = this.computeRank({
      deaths: game.runDeaths || 0,
      maxCombo: game.maxCombo || 0,
      timeSec,
      difficulty: game.difficulty || 'ARCADE',
      isBossRush: Boolean(game.isBossRush),
      isVictory
    });

    const modeLabel = game.isBossRush
      ? `BOSS RUSH (${Math.min(6, game.bossRushDefeated || 0)}/6)`
      : (game.selectedMap === 2 ? 'MAPA 2 · DOMÍNIO DO CAOS' : 'MAPA 1 · FRONT NEON');
    const heroName = charId === 'jessica'
      ? (isClassic ? 'JESSICA CLÁSSICA · ARCO CYBER' : 'JESSICA · HEXTECH SNIPER')
      : (isClassic ? 'CLAUDIO CLÁSSICO · MACHADO LEVIATÃ' : 'CLAUDIO · KATANA DO VENTO');
    const accent = isVictory ? rank.color : '#f43f5e';

    // Fundo neon escuro
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070b18');
    bg.addColorStop(0.55, '#11182c');
    bg.addColorStop(1, '#1c0b22');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Linhas diagonais sutis
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 3;
    for (let x = -H; x < W + H; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + H, H);
      ctx.stroke();
    }

    // Moldura neon
    ctx.strokeStyle = accent;
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Cabeçalho
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CYBER CLÁSSICA', W / 2, 108);

    ctx.fillStyle = accent;
    ctx.font = 'bold 42px "Press Start 2P", monospace';
    ctx.fillText(isVictory ? 'MISSÃO CONCLUÍDA!' : 'FIM DE JOGO', W / 2, 174);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 20px "Press Start 2P", monospace';
    ctx.fillText(`${modeLabel} · ${game.difficulty || 'ARCADE'}`, W / 2, 224);

    // Retrato do herói à esquerda
    const px = 76, py = 270, pw = 420, ph = 520;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(px, py, pw, ph, 22) : ctx.rect(px, py, pw, ph);
    ctx.clip();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py, pw, ph);
    try {
      const img = await new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = portraitPath;
      });
      if (img && img.naturalWidth > 0) {
        const sc = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
        const dw = img.naturalWidth * sc;
        const dh = img.naturalHeight * sc;
        ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) * 0.14, dw, dh);
      }
    } catch (_) {}
    ctx.restore();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.strokeRect(px, py, pw, ph);

    // Emblema gigante de NOTA à direita
    const rx = 770, ry = 400;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 12, 24, 0.9)';
    ctx.beginPath();
    ctx.arc(rx, ry, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = rank.color;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 22px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NOTA', rx, ry - 72);

    ctx.fillStyle = rank.color;
    ctx.font = 'bold 124px "Press Start 2P", monospace';
    ctx.fillText(rank.grade, rx, ry + 48);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 16px "Press Start 2P", monospace';
    ctx.fillText(rank.label, rx, ry + 165);
    ctx.restore();

    // Estatísticas à direita (abaixo da nota)
    const stats = [
      ['PONTOS', String(totalScore).padStart(6, '0'), '#fde047'],
      ['TEMPO', this.formatTime(timeSec), '#38bdf8'],
      ['COMBO MÁX', `${game.maxCombo || 0} HITS`, '#fb923c'],
      ['FICHAS', `+${(typeof progression !== 'undefined' ? progression.runCoins : 0)}`, '#4ade80']
    ];
    stats.forEach(([lbl, val, col], idx) => {
      const sy = 622 + idx * 54;
      ctx.textAlign = 'left';
      ctx.font = 'bold 18px "Press Start 2P", monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(lbl, 540, sy);
      ctx.textAlign = 'right';
      ctx.fillStyle = col;
      ctx.fillText(val, W - 76, sy);
    });

    // Barra inferior: herói + cartas coletadas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(76, 840, W - 152, 146);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(76, 840, W - 152, 146);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px "Press Start 2P", monospace';
    ctx.fillText(heroName, W / 2, 888);

    const perks = (p1.activePerks || []).map(pk => `${pk.icon} ${pk.name}`).slice(0, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(
      perks.length > 0 ? `CARTAS: ${perks.join('  ·  ')}` : 'DESAFIE SEUS AMIGOS NO CYBER CLÁSSICA!',
      W / 2,
      934
    );

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.fillText('JOGUE AGORA · CYBER CLÁSSICA ARCADE', W / 2, 1026);

    const fileName = `CyberClassica_Rank${rank.grade}_${totalScore}.png`;
    try {
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      if (blob && navigator.share && navigator.canShare) {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Cyber Clássica — Nota ${rank.grade}!`,
            text: `Fiz ${totalScore} pontos (Nota ${rank.grade} · ${this.formatTime(timeSec)}) no Cyber Clássica!`,
            files: [file]
          });
          return;
        }
      }
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (_) {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = fileName;
      a.click();
    }
  }
}

const COUPLE_SPRITE_CACHE = {};

function getCoupleSprite(variant, pose) {
  const key = `${variant}_${pose}`;
  if (!COUPLE_SPRITE_CACHE[key]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = `assets/couple_victory/${key}.png?v=3.6.2`;
    COUPLE_SPRITE_CACHE[key] = img;
  }
  return COUPLE_SPRITE_CACHE[key];
}

class CoupleVictoryCutscene {
  constructor() {
    this.active = false;
    this.timer = 0;
    this.phase = 'RUN';      // RUN -> DANCE -> HUG -> KISS -> FADE
    this.phaseTimer = 0;
    this.camX = 0;
    this.meetX = 480;
    this.variant = 'normal';
    this.hearts = [];
    this.fireworks = [];
    this._fwTimer = 0;
    this._heartTimer = 0;
    this._dustTimer = 0;
    this._kissTriggered = false;
    this._onComplete = null;
    this._game = null;
    this._onPointer = () => {
      if (this.active && this.timer >= 1.8) this.finish();
    };
  }

  preload() {
    ['normal', 'classic'].forEach(v => {
      ['dance1', 'dance2', 'hug', 'kiss'].forEach(p => getCoupleSprite(v, p));
    });
  }

  start(game, onComplete) {
    this.preload();
    const W = (game.canvas && game.canvas.width) ? game.canvas.width : 960;
    const H = (game.canvas && game.canvas.height) ? game.canvas.height : 540;
    const groundY = H - 80;
    const camX = (game.camera && typeof game.camera.x === 'number') ? game.camera.x : 0;
    this.camX = camX;
    const players = (game.players || []).filter(Boolean);
    const anyClassic = players.some(p => p.skin === 'classic');
    this.variant = anyClassic ? 'classic' : 'normal';
    this._game = game;
    this._onComplete = onComplete || null;
    this.active = true;
    this.timer = 0;
    this.phase = 'RUN';
    this.phaseTimer = 0;
    this.hearts = [];
    this.fireworks = [];
    this._fwTimer = 0;
    this._heartTimer = 0;
    this._dustTimer = 0;
    this._kissTriggered = false;

    // Limpa tela de combate e garante os dois jogadores vivos nas posições reais onde terminaram
    game.boss = null;
    game.projectiles = [];
    game.enemies = [];
    if (game.bossHud) game.bossHud.style.display = 'none';
    if (game.reviveFallenPartner) game.reviveFallenPartner();

    const aliveRef = players.find(p => !p.isDead);
    players.forEach((p) => {
      const wasDead = p.isDead;
      p.isDead = false;
      p.inSlug = false;
      p.isAttacking = false;
      p.isSpinning = false;
      p.isExecuting = false;
      p.isCrouching = false;
      p.dashTimer = 0;
      p.aimY = 0;
      p.vx = 0;
      p.vy = 0;
      if (wasDead) {
        // Parceiro revivido entra correndo do outro lado da tela atual para encontrar o par!
        const refLocalX = aliveRef ? (aliveRef.x - camX) : W * 0.5;
        p.x = camX + (refLocalX < W * 0.5 ? W - 90 : 60);
        p.y = groundY - p.height;
        p.onGround = true;
      } else {
        // Mantém a posição real onde o jogador terminou a luta (dentro da viewport atual)
        p.x = Math.max(camX + 24, Math.min(camX + W - p.width - 24, p.x));
        if (p.y >= groundY - p.height) {
          p.y = groundY - p.height;
          p.onGround = true;
        }
      }
    });

    // Calcula ponto de encontro natural entre os dois (em coordenadas de mundo, enquadrado na tela!)
    if (players.length >= 2) {
      const midX = ((players[0].x + players[0].width / 2) + (players[1].x + players[1].width / 2)) * 0.5;
      this.meetX = Math.max(camX + 210, Math.min(camX + W - 210, Math.round(midX)));
    } else {
      this.meetX = Math.round(camX + W * 0.5);
    }

    // Define quem fica na esquerda (Claudio) e na direita (Jessica) no encontro
    let leftP = players.find(p => p.characterId === 'claudio') || players[0];
    let rightP = players.find(p => p !== leftP) || players[1];
    this._leftPlayer = leftP || null;
    this._rightPlayer = rightP || null;

    document.body.classList.add('boss-intro-active');
    if (game.canvas) game.canvas.addEventListener('pointerdown', this._onPointer);
    if (typeof audio !== 'undefined' && audio.stopBGM) audio.stopBGM();
  }

  cancel() {
    if (!this.active) return;
    this.active = false;
    document.body.classList.remove('boss-intro-active');
    if (this._game && this._game.canvas) {
      this._game.canvas.removeEventListener('pointerdown', this._onPointer);
    }
  }

  finish() {
    if (!this.active) return;
    const cb = this._onComplete;
    this.cancel();
    if (cb) cb();
  }

  _setPhase(next) {
    this.phase = next;
    this.phaseTimer = 0;
    if (next === 'DANCE') {
      if (typeof audio !== 'undefined' && audio.playVictoryRomance) audio.playVictoryRomance();
    } else if (next === 'KISS' && !this._kissTriggered) {
      this._kissTriggered = true;
      for (let k = 0; k < 10; k++) this._spawnHeart(false);
      if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([25, 40, 25]);
    }
  }

  _spawnFirework() {
    const colors = ['#fde047', '#38bdf8', '#fb7185', '#c084fc', '#4ade80'];
    const cx = 120 + Math.random() * 720;
    const cy = 95 + Math.random() * 145;
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.15;
      const spd = 45 + Math.random() * 80;
      this.fireworks.push({
        x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        color: col, life: 0.9 + Math.random() * 0.4, maxLife: 1.2, size: 3 + Math.random() * 2
      });
    }
  }

  _spawnHeart(isNote = false) {
    const screenMx = this.meetX - (this.camX || 0);
    const cx = screenMx + (Math.random() - 0.5) * 130;
    const cy = 355 + (Math.random() - 0.5) * 40;
    const glyphs = isNote ? ['♪', '♫', '✨'] : ['❤️', '💖', '💕', '✨'];
    this.hearts.push({
      x: cx, y: cy,
      vx: (Math.random() - 0.5) * 28,
      vy: -(40 + Math.random() * 48),
      glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
      size: isNote ? 18 : (18 + Math.random() * 10),
      life: 1.5, maxLife: 1.5
    });
  }

  update(dt, input) {
    if (!this.active) return;
    dt = Math.min(dt, 0.05);
    this.timer += dt;
    this.phaseTimer += dt;
    if (typeof renderer !== 'undefined' && renderer.update) renderer.update(dt);

    if (input && input.isPressed('pause') && this.timer >= 1.4) {
      this.finish();
      return;
    }

    const g = this._game;
    const H = (g && g.canvas && g.canvas.height) ? g.canvas.height : 540;
    const groundY = H - 80;

    // FASE 1 (RUN): correm um em direção ao outro até se encontrarem de verdade!
    if (this.phase === 'RUN') {
      let bothReady = true;
      const runSpeed = 5.4;
      const pairs = [
        [this._leftPlayer, this.meetX - 24, 1],
        [this._rightPlayer, this.meetX + 24, -1]
      ];
      this._dustTimer -= dt;
      pairs.forEach(([p, targetCenterX, finalFacing]) => {
        if (!p) return;
        const floorTop = groundY - p.height;
        if (p.y < floorTop) {
          p.vy = Math.min(12, (p.vy || 0) + 0.65);
          p.y = Math.min(floorTop, p.y + p.vy);
          p.onGround = (p.y >= floorTop);
          if (p.onGround) p.vy = 0;
          else bothReady = false;
        } else {
          p.y = floorTop;
          p.onGround = true;
        }

        const targetX = targetCenterX - p.width / 2;
        const diff = targetX - p.x;
        if (Math.abs(diff) > 6) {
          bothReady = false;
          const step = Math.sign(diff) * Math.min(Math.abs(diff), runSpeed * (dt * 60));
          p.vx = Math.sign(diff) * runSpeed;
          p.x += step;
          p.facing = Math.sign(diff);
          if (this._dustTimer <= 0 && p.onGround && g && g.spawnDust) {
            g.spawnDust(p.x + p.width / 2, groundY);
          }
        } else {
          p.x = targetX;
          p.vx = 0;
          p.facing = finalFacing;
        }
      });
      if (this._dustTimer <= 0) this._dustTimer = 0.14;

      if (bothReady || this.phaseTimer >= 3.2) {
        this._setPhase('DANCE');
      }
    } else if (this.phase === 'DANCE') {
      if (this.phaseTimer >= 3.1) this._setPhase('HUG');
    } else if (this.phase === 'HUG') {
      if (this.phaseTimer >= 0.85) this._setPhase('KISS');
    } else if (this.phase === 'KISS') {
      if (this.phaseTimer >= 1.85) this._setPhase('FADE');
    } else if (this.phase === 'FADE') {
      if (this.phaseTimer >= 0.65) {
        this.finish();
        return;
      }
    }

    // Fogos de artifício no céu
    this._fwTimer -= dt;
    if (this._fwTimer <= 0 && this.phase !== 'FADE') {
      this._spawnFirework();
      this._fwTimer = 0.55 + Math.random() * 0.35;
    }
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const f = this.fireworks[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 65 * dt;
      f.life -= dt;
      if (f.life <= 0) this.fireworks.splice(i, 1);
    }

    // Notas musicais durante a dança + chuva de corações no abraço e beijo
    this._heartTimer -= dt;
    if (this.phase === 'DANCE' && this._heartTimer <= 0) {
      this._spawnHeart(true);
      this._heartTimer = 0.26;
    } else if ((this.phase === 'HUG' || this.phase === 'KISS') && this._heartTimer <= 0) {
      this._spawnHeart(false);
      this._heartTimer = this.phase === 'KISS' ? 0.11 : 0.22;
    }

    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const h = this.hearts[i];
      h.x += h.vx * dt + Math.sin(this.timer * 5 + i) * 14 * dt;
      h.y += h.vy * dt;
      h.life -= dt;
      if (h.life <= 0) this.hearts.splice(i, 1);
    }

    // Atualiza poeirinha dos passos enquanto correm
    if (g && g.updateParticles) g.updateParticles(dt);
  }

  draw(ctx) {
    if (!this.active) return;
    const W = 960, H = 540;
    const g = this._game;
    const groundY = H - 80;
    const t = this.timer;
    const camObj = { x: this.camX || 0, y: 0 };
    const mx = this.meetX - camObj.x;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // 1) Fundo real da fase onde venceram (Mapa 1, Mapa 2 ou Boss Rush) + chão
    if (typeof renderer !== 'undefined' && g && g.map) {
      renderer.drawParallaxBackground(ctx, camObj, W, H, g.map.width, g.selectedMap || 1);
      renderer.drawMapElements(ctx, camObj, g.map);
    } else {
      ctx.fillStyle = '#090d1c';
      ctx.fillRect(0, 0, W, H);
    }

    // 2) Fogos de artifício no céu
    this.fireworks.forEach(f => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 3) Holofote romântico no ponto exato do encontro
    if (this.phase !== 'RUN') {
      const spotA = (this.phase === 'DANCE') ? Math.min(1, this.phaseTimer / 0.5) : 1;
      const grad = ctx.createRadialGradient(mx, groundY - 60, 20, mx, groundY - 60, 220);
      const isWarm = (this.phase === 'KISS' || this.phase === 'FADE');
      grad.addColorStop(0, isWarm ? `rgba(251, 113, 133, ${0.34 * spotA})` : `rgba(253, 224, 71, ${0.26 * spotA})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // 4) Correndo um em direção ao outro (RUN) OU Sprite do Casal (DANCE / HUG / KISS / FADE)
    if (this.phase === 'RUN') {
      if (g && g.particles && typeof renderer !== 'undefined') {
        renderer.drawParticles(ctx, camObj, g.particles);
      }
      if (g && g.players && typeof renderer !== 'undefined') {
        g.players.forEach(p => {
          if (p && !p.isDead) renderer.drawPlayer(ctx, camObj, p);
        });
      }
    } else {
      let pose = 'dance1';
      if (this.phase === 'DANCE') {
        pose = (Math.floor(this.phaseTimer / 0.42) % 2 === 0) ? 'dance1' : 'dance2';
      } else if (this.phase === 'HUG') {
        pose = 'hug';
      } else {
        pose = 'kiss';
      }

      const img = getCoupleSprite(this.variant, pose);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(mx, groundY - 2, 54, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      if (img && img.complete && img.naturalWidth > 0) {
        const targetH = 114;
        const sc = targetH / img.naturalHeight;
        const dw = img.naturalWidth * sc;
        const dh = targetH;
        const bounce = (this.phase === 'DANCE') ? -Math.abs(Math.sin(this.phaseTimer * 7.5)) * 7 : 0;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, mx - dw / 2, groundY - dh + 3 + bounce, dw, dh);
      }
    }

    // 5) Flash suave dourado/rosa no momento do beijo
    if (this.phase === 'KISS' && this.phaseTimer <= 0.35) {
      const fa = 1 - this.phaseTimer / 0.35;
      ctx.fillStyle = `rgba(255, 228, 240, ${0.42 * fa})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 6) Notas musicais e corações subindo
    this.hearts.forEach(h => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, h.life / h.maxLife));
      ctx.font = `${Math.round(h.size)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde047';
      ctx.fillText(h.glyph, h.x, h.y);
      ctx.restore();
    });

    // 7) Barras de cinema (letterbox) + legenda
    const barH = Math.min(54, t * 95);
    ctx.fillStyle = '#05070e';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);

    if (barH >= 48) {
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (this.phase === 'KISS' || this.phase === 'FADE') {
        ctx.fillStyle = '#fb7185';
        ctx.fillText('💖 CLAUDIO & JESSICA — VITÓRIA DO CASAL! 💖', W / 2, H - barH / 2);
      } else {
        ctx.fillStyle = '#fde047';
        const winLine = (g && g.isBossRush)
          ? '✨ TODOS OS 6 CHEFÕES DERROTADOS! ✨'
          : (g && g.selectedMap === 2
              ? '✨ ANALFABETUS DERROTADO! VITÓRIA DO CASAL! ✨'
              : '✨ KING KONG DERROTADO! A TERRA ESTÁ SALVA! ✨');
        ctx.fillText(winLine, W / 2, H - barH / 2);
      }
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      const topLine = (g && g.isBossRush)
        ? 'BOSS RUSH 2P · FINAL ESPECIAL'
        : (g && g.selectedMap === 2 ? 'DOMÍNIO DO CAOS 2P · FINAL ESPECIAL' : 'FRONT NEON 2P · FINAL ESPECIAL');
      ctx.fillText(topLine, W / 2, barH / 2);
    }

    // 8) Fade suave para a tela de vitória
    if (this.phase === 'FADE') {
      const fade = Math.min(1, this.phaseTimer / 0.65);
      ctx.fillStyle = `rgba(6, 9, 18, ${fade})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }
}

window.ROGUELITE_CARDS = ROGUELITE_CARDS;
window.BOSS_RUSH_ORDER = BOSS_RUSH_ORDER;
window.CoupleVictoryCutscene = CoupleVictoryCutscene;
window.coupleVictory = new CoupleVictoryCutscene();
window.arcadeModes = new ArcadeModesManager();
