/* =====================================================================
 * META-PROGRESSÃO, FICHAS CYBER, SKINS CLÁSSICAS & CONQUISTAS
 * Salva automaticamente no localStorage — recompensa até quando morre.
 * ===================================================================== */

const PROGRESSION_STORAGE_KEY = 'cyber_classica_meta_v1';

const SKIN_CATALOG = {
  claudio: {
    default: {
      id: 'default',
      name: 'KATANA DO VENTO',
      shortLabel: '⚔️ KATANA',
      cost: 0,
      desc: 'Estilo atual · Katana + Espírito Gêmeo'
    },
    classic: {
      id: 'classic',
      name: 'CLÁSSICO (MACHADO)',
      shortLabel: '🪓 CLÁSSICO',
      cost: 200,
      desc: 'Estilo clássico · Machado Leviatã + Spin 360° + Degolar!'
    }
  },
  jessica: {
    default: {
      id: 'default',
      name: 'SNIPER HEXTECH',
      shortLabel: '🎯 SNIPER',
      cost: 0,
      desc: 'Estilo atual · Rifle Sniper + 3 Estudantes'
    },
    classic: {
      id: 'classic',
      name: 'CLÁSSICA (ARCO CYBER)',
      shortLabel: '🏹 CLÁSSICA',
      cost: 200,
      desc: 'Estilo clássico · Arco Cyber (Triple + Bomb Arrow) + 3 Estudantes + Chuva de Flechas!'
    }
  }
};

const ACHIEVEMENTS_LIST = [
  { id: 'first_blood', icon: '🩸', name: 'PRIMEIRO SANGUE', desc: 'Derrote 25 inimigos no total.', reward: 30 },
  { id: 'combo_master', icon: '🔥', name: 'COMBO DEUS', desc: 'Alcance 40 hits de combo em uma partida.', reward: 60 },
  { id: 'titan_slayer', icon: '🦖', name: 'CAÇADOR DE TITÃS', desc: 'Derrote seu primeiro chefão.', reward: 50 },
  { id: 'untouchable', icon: '🛡️', name: 'INTOCÁVEL', desc: 'Vença um chefão sem tomar dano durante a luta.', reward: 100 },
  { id: 'pasquale', icon: '📚', name: 'PROFESSOR PASQUALE', desc: 'Derrote o Analfabetus sem perder nenhuma vida.', reward: 80 },
  { id: 'map1_clear', icon: '🗽', name: 'HERÓI DE FRONT NEON', desc: 'Complete o Mapa 1.', reward: 80 },
  { id: 'map2_clear', icon: '👑', name: 'SALVADOR DA BIBLIOTECA', desc: 'Complete o Mapa 2.', reward: 80 },
  { id: 'nostalgia', icon: '🕹️', name: 'NOSTALGIA CLÁSSICA', desc: 'Derrote um chefão usando uma skin Clássica.', reward: 60 }
];

class ProgressionManager {
  constructor() {
    this.data = this._load();
    this.runCoins = 0;
    this._toastQueue = [];
    this._toastBusy = false;
  }

  _defaultData() {
    return {
      coins: 0,
      unlockedSkins: { claudio: ['default'], jessica: ['default'] },
      selectedSkins: { claudio: 'default', jessica: 'default' },
      achievements: {},
      stats: { totalKills: 0, bossesDefeated: 0, totalRuns: 0, highestCombo: 0 }
    };
  }

  _load() {
    try {
      const raw = localStorage.getItem(PROGRESSION_STORAGE_KEY);
      if (!raw) return this._defaultData();
      const parsed = JSON.parse(raw);
      const base = this._defaultData();
      return {
        coins: Math.max(0, Number(parsed.coins) || 0),
        unlockedSkins: {
          claudio: Array.isArray(parsed.unlockedSkins?.claudio) ? parsed.unlockedSkins.claudio : ['default'],
          jessica: Array.isArray(parsed.unlockedSkins?.jessica) ? parsed.unlockedSkins.jessica : ['default']
        },
        selectedSkins: {
          claudio: parsed.selectedSkins?.claudio || 'default',
          jessica: parsed.selectedSkins?.jessica || 'default'
        },
        achievements: (parsed.achievements && typeof parsed.achievements === 'object') ? parsed.achievements : {},
        stats: Object.assign(base.stats, parsed.stats || {})
      };
    } catch (_) {
      return this._defaultData();
    }
  }

  _save() {
    try {
      localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(this.data));
    } catch (_) {}
  }

  getCoins() {
    return this.data.coins;
  }

  addCoins(amount, trackInRun = true) {
    const val = Math.max(0, Math.floor(amount || 0));
    if (val <= 0) return 0;
    this.data.coins += val;
    if (trackInRun) this.runCoins += val;
    this._save();
    this.syncUI();
    return val;
  }

  startRun() {
    this.runCoins = 0;
    this.data.stats.totalRuns = (this.data.stats.totalRuns || 0) + 1;
    this._save();
  }

  getSelectedSkin(charId) {
    const c = charId === 'jessica' ? 'jessica' : 'claudio';
    const sel = this.data.selectedSkins[c] || 'default';
    return this.isSkinUnlocked(c, sel) ? sel : 'default';
  }

  isSkinUnlocked(charId, skinId) {
    const c = charId === 'jessica' ? 'jessica' : 'claudio';
    const list = this.data.unlockedSkins[c] || ['default'];
    return list.includes(skinId);
  }

  selectOrUnlockSkin(charId, skinId) {
    const c = charId === 'jessica' ? 'jessica' : 'claudio';
    const skin = SKIN_CATALOG[c] && SKIN_CATALOG[c][skinId];
    if (!skin) return { ok: false, reason: 'invalid' };

    if (this.isSkinUnlocked(c, skinId)) {
      this.data.selectedSkins[c] = skinId;
      this._save();
      this.syncUI();
      if (typeof audio !== 'undefined' && audio.playItemPickup) audio.playItemPickup();
      return { ok: true, unlockedNow: false, skin };
    }

    if (this.data.coins < skin.cost) {
      return { ok: false, reason: 'coins', missing: skin.cost - this.data.coins, skin };
    }

    this.data.coins -= skin.cost;
    this.data.unlockedSkins[c].push(skinId);
    this.data.selectedSkins[c] = skinId;
    this._save();
    this.syncUI();
    if (typeof audio !== 'undefined' && audio.playMissionComplete) audio.playMissionComplete();
    if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([30, 20, 45]);
    this._queueToast('✨', `SKIN LIBERADA: ${skin.name}`, skin.desc, 0);
    return { ok: true, unlockedNow: true, skin };
  }

  recordEnemyKill(diffMult = 1) {
    this.data.stats.totalKills = (this.data.stats.totalKills || 0) + 1;
    this.addCoins(Math.max(1, Math.round(2 * diffMult)));
    if (this.data.stats.totalKills >= 25) {
      this.unlockAchievement('first_blood');
    }
  }

  recordCombo(count) {
    if (count > (this.data.stats.highestCombo || 0)) {
      this.data.stats.highestCombo = count;
      this._save();
    }
    if (count >= 40) {
      this.unlockAchievement('combo_master');
    }
  }

  recordBossDefeated({ bossKey, noDamage, noDeath, usedClassic, diffMult = 1 }) {
    this.data.stats.bossesDefeated = (this.data.stats.bossesDefeated || 0) + 1;
    this.addCoins(Math.round(35 * diffMult));
    this.unlockAchievement('titan_slayer');
    if (noDamage) this.unlockAchievement('untouchable');
    if (bossKey === 'ANALFABETUS' && noDeath) this.unlockAchievement('pasquale');
    if (usedClassic) this.unlockAchievement('nostalgia');
    this._save();
  }

  recordMapCleared(mapId, diffMult = 1) {
    this.addCoins(Math.round(60 * diffMult));
    if (mapId === 2) this.unlockAchievement('map2_clear');
    else this.unlockAchievement('map1_clear');
  }

  unlockAchievement(id) {
    if (this.data.achievements[id]) return false;
    const def = ACHIEVEMENTS_LIST.find(a => a.id === id);
    if (!def) return false;
    this.data.achievements[id] = Date.now();
    this._save();
    if (def.reward > 0) this.addCoins(def.reward, true);
    if (typeof audio !== 'undefined' && audio.playItemPickup) audio.playItemPickup();
    if (typeof audio !== 'undefined' && audio.vibrate) audio.vibrate([25, 25, 45]);
    this._queueToast(def.icon, `CONQUISTA: ${def.name}`, def.desc, def.reward);
    this.syncUI();
    return true;
  }

  getUnlockedCount() {
    return Object.keys(this.data.achievements || {}).length;
  }

  _queueToast(icon, title, desc, reward) {
    this._toastQueue.push({ icon, title, desc, reward });
    if (!this._toastBusy) this._showNextToast();
  }

  _showNextToast() {
    const el = document.getElementById('achievement-toast');
    if (!el || this._toastQueue.length === 0) {
      this._toastBusy = false;
      return;
    }
    this._toastBusy = true;
    const item = this._toastQueue.shift();
    el.innerHTML = `
      <span class="ach-toast-icon">${item.icon}</span>
      <div class="ach-toast-body">
        <div class="ach-toast-title">${item.title}</div>
        <div class="ach-toast-desc">${item.desc}${item.reward ? ` · <strong>+${item.reward} 🪙</strong>` : ''}</div>
      </div>
    `;
    el.classList.add('show');
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => this._showNextToast(), 320);
    }, 3400);
  }

  syncUI() {
    const coinEl = document.getElementById('meta-coins-value');
    if (coinEl) coinEl.textContent = String(this.data.coins);

    const achBtn = document.getElementById('btn-open-achievements');
    if (achBtn) achBtn.textContent = `🏆 CONQUISTAS (${this.getUnlockedCount()}/${ACHIEVEMENTS_LIST.length})`;

    ['claudio', 'jessica'].forEach(charId => {
      const skin = this.getSelectedSkin(charId);
      const classicUnlocked = this.isSkinUnlocked(charId, 'classic');
      const classicDef = SKIN_CATALOG[charId].classic;
      document.querySelectorAll(`.skin-toggle-btn[data-char="${charId}"]`).forEach(btn => {
        if (!classicUnlocked) {
          btn.textContent = `🔒 ${classicDef.shortLabel} · 🪙 ${classicDef.cost}`;
          btn.classList.remove('is-classic');
          btn.classList.toggle('can-buy', this.data.coins >= classicDef.cost);
        } else if (skin === 'classic') {
          btn.textContent = `★ ${classicDef.shortLabel} ATIVO`;
          btn.classList.add('is-classic');
          btn.classList.remove('can-buy');
        } else {
          btn.textContent = `🔄 TROCAR P/ ${classicDef.shortLabel}`;
          btn.classList.remove('is-classic', 'can-buy');
        }
      });
    });

    const listEl = document.getElementById('achievements-list');
    if (listEl) {
      listEl.innerHTML = ACHIEVEMENTS_LIST.map(a => {
        const done = Boolean(this.data.achievements[a.id]);
        return `
          <div class="ach-item ${done ? 'unlocked' : 'locked'}">
            <span class="ach-item-icon">${done ? a.icon : '🔒'}</span>
            <div class="ach-item-info">
              <div class="ach-item-name">${a.name}</div>
              <div class="ach-item-desc">${a.desc}</div>
            </div>
            <span class="ach-item-reward">${done ? '✅' : `+${a.reward} 🪙`}</span>
          </div>
        `;
      }).join('');
    }
  }

  bindUI() {
    this.syncUI();
    document.querySelectorAll('.skin-toggle-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const charId = btn.dataset.char;
        const current = this.getSelectedSkin(charId);
        const classicUnlocked = this.isSkinUnlocked(charId, 'classic');
        const target = classicUnlocked ? (current === 'classic' ? 'default' : 'classic') : 'classic';
        const res = this.selectOrUnlockSkin(charId, target);
        if (!res.ok && res.reason === 'coins') {
          btn.classList.add('shake-deny');
          setTimeout(() => btn.classList.remove('shake-deny'), 400);
          this._queueToast('🪙', `FALTAM ${res.missing} FICHAS`, 'Jogue partidas e complete conquistas para liberar!', 0);
        }
      });
    });

    const modal = document.getElementById('achievements-modal');
    const openBtn = document.getElementById('btn-open-achievements');
    const closeBtn = document.getElementById('btn-close-achievements');
    if (openBtn && modal) {
      openBtn.addEventListener('click', () => {
        this.syncUI();
        modal.style.display = 'flex';
      });
    }
    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
      });
    }
  }
}

window.SKIN_CATALOG = SKIN_CATALOG;
window.ACHIEVEMENTS_LIST = ACHIEVEMENTS_LIST;
window.progression = new ProgressionManager();
