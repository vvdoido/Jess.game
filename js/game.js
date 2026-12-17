


const DEBUG = false;


const debugLog = DEBUG ? console.log.bind(console) : () => {};
const debugWarn = DEBUG ? console.warn.bind(console) : () => {};
const debugError = console.error.bind(console);

class InputManager {
  constructor() {
    this.keys = {};
    this.pressed = {};
    this.gamepadKeys = {};
    this.isSoloMode = true;

    window.addEventListener('keydown', (e) => {

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      const isCedilla = (e.key && (e.key === 'ç' || e.key === 'Ç')) || e.code === 'Semicolon';
      if (isCedilla) {
        if (!this.keys['KeyCedilla']) {
          this.pressed['KeyCedilla'] = true;
        }
        this.keys['KeyCedilla'] = true;
      }
      if (!this.keys[e.code]) {
        this.pressed[e.code] = true;
      }
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      const isCedilla = (e.key && (e.key === 'ç' || e.key === 'Ç')) || e.code === 'Semicolon';
      if (isCedilla) {
        this.keys['KeyCedilla'] = false;
      }
      this.keys[e.code] = false;
    });



    window.addEventListener('blur', () => this.reset());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.reset();
    });




    const preventPageZoom = (e) => e.preventDefault();
    document.addEventListener('gesturestart', preventPageZoom, { passive: false });
    document.addEventListener('gesturechange', preventPageZoom, { passive: false });
    document.addEventListener('gestureend', preventPageZoom, { passive: false });

    const gameWrapper = document.getElementById('game-wrapper');
    if (gameWrapper) {
      gameWrapper.addEventListener('dblclick', preventPageZoom, { passive: false });
    }


    this.initTouchControls();
  }

  isDown(action) {
    const soloArrows = this.isSoloMode;
    switch (action) {

      case 'left': return !!(this.keys['KeyA'] || (soloArrows && this.keys['ArrowLeft']) || this.keys['TouchLeft'] || this.gamepadKeys.left);
      case 'right': return !!(this.keys['KeyD'] || (soloArrows && this.keys['ArrowRight']) || this.keys['TouchRight'] || this.gamepadKeys.right);
      case 'up': return !!(this.keys['KeyW'] || (soloArrows && this.keys['ArrowUp']) || this.keys['TouchUp'] || this.gamepadKeys.up);
      case 'down': return !!(this.keys['KeyS'] || (soloArrows && this.keys['ArrowDown']) || this.keys['TouchDown'] || this.gamepadKeys.down);
      case 'jump': return !!(this.keys['Space'] || this.keys['KeyJ'] || this.keys['TouchJump'] || this.gamepadKeys.jump);
      case 'shoot': return !!(this.keys['KeyK'] || this.keys['KeyZ'] || this.keys['TouchShoot'] || this.gamepadKeys.shoot);
      case 'bomb': return !!(this.keys['KeyL'] || this.keys['KeyX'] || this.keys['TouchBomb'] || this.gamepadKeys.bomb);
      case 'enter': return !!(this.keys['KeyE'] || this.keys['KeyC'] || this.keys['TouchEnter'] || this.gamepadKeys.enter);
      case 'execution': return !!(this.keys['KeyR'] || this.keys['TouchSpecial'] || this.gamepadKeys.execution);
      case 'companion': return !!(this.keys['KeyCedilla'] || this.keys['Semicolon'] || this.keys['TouchCompanion'] || this.gamepadKeys.companion);
      case 'dash': return !!(this.keys['ShiftLeft'] || (soloArrows && this.keys['ShiftRight']) || this.keys['KeyQ'] || this.keys['TouchDash'] || this.gamepadKeys.dash);
      case 'pause': return !!(this.keys['Escape'] || this.keys['KeyP'] || this.gamepadKeys.pause);


      case 'p2_left': return !!this.keys['ArrowLeft'];
      case 'p2_right': return !!this.keys['ArrowRight'];
      case 'p2_up': return !!this.keys['ArrowUp'];
      case 'p2_down': return !!this.keys['ArrowDown'];
      case 'p2_jump': return !!(this.keys['Numpad1'] || this.keys['KeyM']);
      case 'p2_shoot': return !!(this.keys['Numpad2'] || this.keys['Comma']);
      case 'p2_bomb': return !!(this.keys['Numpad3'] || this.keys['Period']);
      case 'p2_execution': return !!(this.keys['Numpad4'] || this.keys['KeyU']);
      case 'p2_companion': return !!(this.keys['Numpad5'] || this.keys['KeyI']);
      case 'p2_dash': return !!(this.keys['Numpad6'] || this.keys['KeyN'] || this.keys['ShiftRight']);
      case 'p2_enter': return !!(this.keys['Numpad0'] || this.keys['KeyO']);
      default: return false;
    }
  }

  isPressed(action) {
    const soloArrows = this.isSoloMode;
    switch (action) {

      case 'jump': return !!(this.pressed['Space'] || this.pressed['KeyJ'] || this.pressed['TouchJump'] || this.pressed['GamepadJump']);
      case 'shoot': return !!(this.pressed['KeyK'] || this.pressed['KeyZ'] || this.pressed['TouchShoot'] || this.pressed['GamepadShoot']);
      case 'bomb': return !!(this.pressed['KeyL'] || this.pressed['KeyX'] || this.pressed['TouchBomb'] || this.pressed['GamepadBomb']);
      case 'enter': return !!(this.pressed['KeyE'] || this.pressed['KeyC'] || this.pressed['TouchEnter'] || this.pressed['GamepadEnter']);
      case 'execution': return !!(this.pressed['KeyR'] || this.pressed['TouchSpecial'] || this.pressed['GamepadExecution']);
      case 'companion': return !!(this.pressed['KeyCedilla'] || this.pressed['Semicolon'] || this.pressed['TouchCompanion'] || this.pressed['GamepadCompanion']);
      case 'dash': return !!(this.pressed['ShiftLeft'] || (soloArrows && this.pressed['ShiftRight']) || this.pressed['KeyQ'] || this.pressed['TouchDash'] || this.pressed['GamepadDash']);
      case 'pause': return !!(this.pressed['Escape'] || this.pressed['KeyP'] || this.pressed['GamepadPause']);


      case 'p2_jump': return !!(this.pressed['Numpad1'] || this.pressed['KeyM']);
      case 'p2_shoot': return !!(this.pressed['Numpad2'] || this.pressed['Comma']);
      case 'p2_bomb': return !!(this.pressed['Numpad3'] || this.pressed['Period']);
      case 'p2_execution': return !!(this.pressed['Numpad4'] || this.pressed['KeyU']);
      case 'p2_companion': return !!(this.pressed['Numpad5'] || this.pressed['KeyI']);
      case 'p2_dash': return !!(this.pressed['Numpad6'] || this.pressed['KeyN'] || this.pressed['ShiftRight']);
      case 'p2_enter': return !!(this.pressed['Numpad0'] || this.pressed['KeyO']);
      default: return false;
    }
  }

  clearPressed() {
    this.pressed = {};
  }

  reset() {
    this.keys = {};
    this.gamepadKeys = {};
    this.clearPressed();
    document.querySelectorAll('#touch-controls .active').forEach(el => el.classList.remove('active'));
  }

  initTouchControls() {
    const bindTouch = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      const press = (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        if (typeof audio !== 'undefined' && audio.unlock) audio.unlock();
        this.keys[key] = true;
        this.pressed[key] = true;
        el.classList.add('active');
        if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
      };
      const release = (e) => {
        e.preventDefault();
        this.keys[key] = false;
        el.classList.remove('active');
      };

      el.addEventListener('pointerdown', press);
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', release);
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    };

    bindTouch('btn-touch-left', 'TouchLeft');
    bindTouch('btn-touch-right', 'TouchRight');
    bindTouch('btn-touch-up', 'TouchUp');
    bindTouch('btn-touch-down', 'TouchDown');
    bindTouch('btn-touch-jump', 'TouchJump');
    bindTouch('btn-touch-shoot', 'TouchShoot');
    bindTouch('btn-touch-bomb', 'TouchBomb');
    bindTouch('btn-touch-special', 'TouchSpecial');
    bindTouch('btn-touch-companion', 'TouchCompanion');
    bindTouch('btn-touch-dash', 'TouchDash');
    bindTouch('btn-touch-enter', 'TouchEnter');
  }

  updateGamepad() {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (!gamepads || !gamepads[0]) {
      this.gamepadKeys = {};
      return;
    }
    const gp = gamepads[0];


    const axX = gp.axes[0] || 0;
    const axY = gp.axes[1] || 0;
    this.gamepadKeys.left = axX < -0.3 || gp.buttons[14]?.pressed;
    this.gamepadKeys.right = axX > 0.3 || gp.buttons[15]?.pressed;
    this.gamepadKeys.up = axY < -0.3 || gp.buttons[12]?.pressed;
    this.gamepadKeys.down = axY > 0.3 || gp.buttons[13]?.pressed;


    const updateGamepadAction = (name, isDown, pressedKey) => {
      if (isDown && !this.gamepadKeys[name]) this.pressed[pressedKey] = true;
      this.gamepadKeys[name] = !!isDown;
    };
    updateGamepadAction('jump', gp.buttons[0]?.pressed, 'GamepadJump');
    updateGamepadAction('shoot', gp.buttons[2]?.pressed, 'GamepadShoot');
    updateGamepadAction('bomb', gp.buttons[1]?.pressed, 'GamepadBomb');
    updateGamepadAction('enter', gp.buttons[3]?.pressed, 'GamepadEnter');
    updateGamepadAction('execution', gp.buttons[4]?.pressed || gp.buttons[6]?.pressed, 'GamepadExecution');
    updateGamepadAction('companion', gp.buttons[5]?.pressed || gp.buttons[7]?.pressed, 'GamepadCompanion');
    updateGamepadAction('dash', gp.buttons[8]?.pressed || gp.buttons[10]?.pressed, 'GamepadDash');
    updateGamepadAction('pause', gp.buttons[9]?.pressed, 'GamepadPause');
  }
}

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.isMobile = (typeof window !== 'undefined') && (
      (window.matchMedia && window.matchMedia('(pointer: coarse), (max-width: 1024px)').matches) ||
      ('ontouchstart' in window)
    );
    this.ctx = this.canvas.getContext('2d', { alpha: false }) || this.canvas.getContext('2d');
    if (this.ctx) {
      // Disable expensive software Gaussian shadowBlur & CSS filter stalls on BOTH PC and Mobile for locked 60 FPS!
      try {
        Object.defineProperty(this.ctx, 'shadowBlur', { get: () => 0, set: () => {}, configurable: true });
        Object.defineProperty(this.ctx, 'filter', { get: () => 'none', set: () => {}, configurable: true });
      } catch (e) {}
    }
    this.input = new InputManager();


    this.canvas.width = 960;
    this.canvas.height = 540;

    this.camera = { x: 0, y: 0 };
    this.prevCamera = { x: 0, y: 0 };
    this.renderCamera = { x: 0, y: 0 };
    this.cameraLookAhead = 0;
    this.shakePower = 0;
    this.shakeDuration = 0;
    this.shakeMaxDuration = 0;

    this.time = 0;
    this.lastTime = 0;
    this.accumulator = 0;
    this.runId = 0;
    this.state = 'START';
    this.activeTimers = [];
    this.scheduledTasks = [];
    this.hitStopTimer = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboMultiplier = 1;
    this.maxCombo = 0;
    this.checkpoint = null;
    this.difficulty = this._loadSavedPref('cyber_classica_diff', 'ARCADE');
    this.reduceMotion = this._loadSavedPref('cyber_classica_reduce_motion', 'false') === 'true';
    this.isPaused = false;
    this.runtimeError = null;


    this.gameMode = '1P';
    this.selectedMap = 1;


    this.map = null;
    this.players = [];
    this.students = [];
    this.orbitalStrikes = [];
    this.windClones = [];
    this.spiritSlashFlashes = [];
    this.enemies = [];
    this.boss = null;


    this.bossStage = 'MECHAGODZILLA';
    this.dragon = null;
    this.lightningEffects = [];
    this.cinematicActive = false;
    this.cinematicFlash = 0;
    this.cinematicFlashColor = '#ffffff';
    this.finaleElapsed = 0;
    this.slugs = [];
    this.pows = [];
    this.projectiles = [];
    this.explosions = [];
    this.particles = [];
    this.executionEffects = [];
    this.pickups = [];
    this.floatingTexts = [];
    

    this.biomeGates = {
      tokyo: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 1250 },
      brazil: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 2450 },
      europe: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 3650 },
      egypt: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 4900 },
      newyork: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 7150 }
    };


    this.p1Character = 'claudio';
    this.p2Character = 'jessica';


    this.hudHpFill = document.getElementById('hud-hp-fill');
    this.hudScore = document.getElementById('hud-score');
    this.hudHighScore = document.getElementById('hud-highscore');
    this.hudCombo = document.getElementById('hud-combo');
    this.hudWeaponName = document.getElementById('hud-weapon-name');
    this.hudWeaponAmmo = document.getElementById('hud-weapon-ammo');
    this.hudWeaponIcon = document.getElementById('hud-weapon-icon');
    this.hudGrenades = document.getElementById('hud-grenades');
    this.hudLivesContainer = document.getElementById('hud-lives-icons');
    this.hudCharImg = document.getElementById('hud-char-img');
    this.hudCharName = document.getElementById('hud-char-name');
    this.hudSkillsBar = document.getElementById('hud-p1-skills');
    this.pauseBtn = document.getElementById('btn-toggle-pause');
    this.touchEnterBtn = document.getElementById('btn-touch-enter');
    

    this.hudP2Group = document.getElementById('hud-p2-group');
    this.hudP2HpFill = document.getElementById('hud-p2-hp-fill');
    this.hudP2WeaponName = document.getElementById('hud-p2-weapon-name');
    this.hudP2WeaponAmmo = document.getElementById('hud-p2-weapon-ammo');
    this.hudP2WeaponIcon = document.getElementById('hud-p2-weapon-icon');
    this.hudP2Grenades = document.getElementById('hud-p2-grenades');
    this.hudP2LivesContainer = document.getElementById('hud-p2-lives-icons');
    this.hudP2CharImg = document.getElementById('hud-p2-char-img');
    this.hudP2CharName = document.getElementById('hud-p2-char-name');
    

    this.bossHud = document.getElementById('boss-hud');
    this.bossTitle = document.getElementById('boss-title') || (this.bossHud ? this.bossHud.querySelector('.boss-title') : null);
    this.bossHpFill = document.getElementById('boss-hp-fill');
    this.bossPhase = document.getElementById('boss-phase');
    this.slugHud = document.getElementById('slug-hud');
    this.slugCannonCount = document.getElementById('slug-cannon-count');

    this.init();
  }

  init() {
    const resetFrameTime = () => {
      this.lastTime = performance.now();
      if (document.hidden) this.input.reset();
    };
    window.addEventListener('resize', resetFrameTime);
    window.addEventListener('orientationchange', resetFrameTime);
    document.addEventListener('visibilitychange', resetFrameTime);


    this.setupModeSelection();
    this.setupDifficultySelection();
    this.setupMapSelection();
    this.setupCharacterSelection();
    this.setupSettingsControls();


    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        const startScreen = document.getElementById('start-screen');
        const mapScreen = document.getElementById('map-select-screen');
        if (mapScreen) {
          if (startScreen) startScreen.style.display = 'none';
          mapScreen.style.display = 'flex';
          this.syncMapSelectorButtons();
          this.renderMapSelectPreviews();
          audio.init();
          audio.resume();
          audio.announce('SELECIONE O MAPA');
        } else {
          this.startGame();
        }
      });
    }

    const backToCharsBtn = document.getElementById('btn-back-to-chars');
    if (backToCharsBtn) {
      backToCharsBtn.addEventListener('click', () => {
        const startScreen = document.getElementById('start-screen');
        const mapScreen = document.getElementById('map-select-screen');
        if (mapScreen) mapScreen.style.display = 'none';
        if (startScreen) startScreen.style.display = 'flex';
      });
    }

    const launchMissionBtn = document.getElementById('btn-launch-mission');
    if (launchMissionBtn) {
      launchMissionBtn.addEventListener('click', () => {
        this.startGame(this.selectedMap);
      });
    }



    const openGameBtn = document.getElementById('btn-open-game');
    if (openGameBtn) {
      openGameBtn.addEventListener('click', () => {
        const homeScreen = document.getElementById('home-screen');
        const startScreen = document.getElementById('start-screen');
        if (homeScreen) homeScreen.style.display = 'none';
        this.releaseHomeCoverMemory();
        if (startScreen) startScreen.style.display = 'flex';
        if (audio && audio.stopHomeAmbient) audio.stopHomeAmbient(500);
        audio.init();
        audio.resume();
        audio.announce('CYBER CLASSICA');
      });
    }

    const homeScreenInit = document.getElementById('home-screen');
    if (homeScreenInit && homeScreenInit.style.display !== 'none' && typeof audio !== 'undefined' && audio.startHomeAmbient) {
      audio.startHomeAmbient();
    }


    const restartBtn = document.getElementById('btn-restart-game');
    if (restartBtn) {
      restartBtn.addEventListener('click', () => {
        this.checkpoint = null;
        if (this.isBossRush) this.startBossRush();
        else this.startGame();
      });
    }

    const continueCheckpointBtn = document.getElementById('btn-continue-checkpoint');
    if (continueCheckpointBtn) {
      continueCheckpointBtn.addEventListener('click', () => {
        this.startGame(this.selectedMap, true);
      });
    }

    const playAgainBtn = document.getElementById('btn-play-again');
    if (playAgainBtn) {
      playAgainBtn.addEventListener('click', () => {
        this.checkpoint = null;
        if (this.isBossRush) this.startBossRush();
        else this.startGame();
      });
    }

    const nextMapBtn = document.getElementById('btn-next-map');
    if (nextMapBtn) {
      nextMapBtn.addEventListener('click', () => {
        this.checkpoint = null;
        this.selectedMap = 2;
        this.syncMapSelectorButtons();
        this.startGame(2);
      });
    }


    const resumeBtn = document.getElementById('btn-resume-game');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        this.togglePause();
      });
    }

    const restartFromPauseBtn = document.getElementById('btn-restart-from-pause');
    if (restartFromPauseBtn) {
      restartFromPauseBtn.addEventListener('click', () => {
        this.isPaused = false;
        const pauseScreen = document.getElementById('pause-screen');
        if (pauseScreen) pauseScreen.style.display = 'none';
        if (this.isBossRush) this.startBossRush();
        else this.startGame();
      });
    }

    const charSelectPauseBtn = document.getElementById('btn-char-select-pause');
    if (charSelectPauseBtn) {
      charSelectPauseBtn.addEventListener('click', () => {
        this.returnToCharacterSelection();
      });
    }

    const charSelectGameoverBtn = document.getElementById('btn-char-select-gameover');
    if (charSelectGameoverBtn) {
      charSelectGameoverBtn.addEventListener('click', () => {
        this.returnToCharacterSelection();
      });
    }

    const charSelectVictoryBtn = document.getElementById('btn-char-select-victory');
    if (charSelectVictoryBtn) {
      charSelectVictoryBtn.addEventListener('click', () => {
        this.returnToCharacterSelection();
      });
    }


    const audioBtn = document.getElementById('btn-toggle-audio');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        audio.init();
        const muted = audio.toggleMute();
        audioBtn.textContent = muted ? '🔇 SOM: OFF' : '🔊 SOM: ON';
      });
    }


    const fullscreenBtn = document.getElementById('btn-toggle-fullscreen');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        this.toggleFullscreen();
      });
    }

    if (this.pauseBtn) {
      this.pauseBtn.addEventListener('click', () => {
        const introActive = this.bossIntro && this.bossIntro.active;
        const coupleActive = typeof coupleVictory !== 'undefined' && coupleVictory.active;
        const cardsActive = typeof arcadeModes !== 'undefined' && arcadeModes.cardModalActive;
        if (this.state === 'PLAYING' && !introActive && !coupleActive && !cardsActive) {
          this.togglePause();
        }
      });
    }


    if (typeof progression !== 'undefined' && progression.bindUI) {
      progression.bindUI();
    }

    const bossRushBtn = document.getElementById('btn-boss-rush');
    if (bossRushBtn) {
      bossRushBtn.addEventListener('click', () => {
        this.startBossRush();
      });
    }
    const modeBossRushBtn = document.getElementById('btn-mode-boss-rush');
    if (modeBossRushBtn) {
      modeBossRushBtn.addEventListener('click', () => {
        this.startBossRush();
      });
    }

    // Modo Arena Street Fighter: Boss vs Boss (P1 vs P2 / P1 vs CPU)
    const openVersus = () => {
      if (typeof bossVersus !== 'undefined') bossVersus.openSelectModal(this);
    };
    const bvOpenBtn1 = document.getElementById('btn-mode-boss-versus');
    if (bvOpenBtn1) bvOpenBtn1.addEventListener('click', openVersus);
    const bvOpenBtn2 = document.getElementById('btn-map-boss-versus');
    if (bvOpenBtn2) bvOpenBtn2.addEventListener('click', openVersus);
    const sfPickP1 = document.getElementById('sf-pick-p1');
    if (sfPickP1) sfPickP1.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') {
        bossVersus.activePickSide = 1;
        bossVersus.renderSelectUI();
      }
    });
    const sfPickP2 = document.getElementById('sf-pick-p2');
    if (sfPickP2) sfPickP2.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') {
        bossVersus.activePickSide = 2;
        bossVersus.renderSelectUI();
      }
    });

    const bvPvpBtn = document.getElementById('bv-mode-pvp');
    if (bvPvpBtn) bvPvpBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') {
        bossVersus.matchType = 'P1_VS_P2';
        bossVersus._modePickedByUser = true;
        bossVersus.renderSelectUI();
      }
    });
    const bvCpuBtn = document.getElementById('bv-mode-cpu');
    if (bvCpuBtn) bvCpuBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') {
        bossVersus.matchType = 'P1_VS_CPU';
        bossVersus._modePickedByUser = true;
        bossVersus.renderSelectUI();
      }
    });
    const bvArenaPrev = document.getElementById('bv-arena-prev');
    if (bvArenaPrev) bvArenaPrev.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') {
        bossVersus.arenaIdx = (bossVersus.arenaIdx + VERSUS_ARENAS.length - 1) % VERSUS_ARENAS.length;
        bossVersus.renderSelectUI();
      }
    });
    const bvArenaNext = document.getElementById('bv-arena-next');
    if (bvArenaNext) bvArenaNext.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') {
        bossVersus.arenaIdx = (bossVersus.arenaIdx + 1) % VERSUS_ARENAS.length;
        bossVersus.renderSelectUI();
      }
    });
    const bvBackBtn = document.getElementById('bv-btn-back');
    if (bvBackBtn) bvBackBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') bossVersus.closeSelectModal();
    });
    const bvFightBtn = document.getElementById('bv-btn-fight');
    if (bvFightBtn) bvFightBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') bossVersus.startMatch(this);
    });
    const bvExitBtn = document.getElementById('bv-exit-btn');
    if (bvExitBtn) bvExitBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') bossVersus.exitToSelect();
    });
    const bvRematchBtn = document.getElementById('bv-btn-rematch');
    if (bvRematchBtn) bvRematchBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') bossVersus.startMatch(this);
    });
    const bvChangeBtn = document.getElementById('bv-btn-change');
    if (bvChangeBtn) bvChangeBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') bossVersus.exitToSelect();
    });
    const bvHomeBtn = document.getElementById('bv-btn-home');
    if (bvHomeBtn) bvHomeBtn.addEventListener('click', () => {
      if (typeof bossVersus !== 'undefined') bossVersus.exitToMainMenu();
    });
    const shareVicBtn = document.getElementById('btn-share-victory');
    if (shareVicBtn) {
      shareVicBtn.addEventListener('click', () => {
        if (typeof arcadeModes !== 'undefined') arcadeModes.shareOrDownloadScorecard(this, true);
      });
    }
    const shareGoBtn = document.getElementById('btn-share-gameover');
    if (shareGoBtn) {
      shareGoBtn.addEventListener('click', () => {
        if (typeof arcadeModes !== 'undefined') arcadeModes.shareOrDownloadScorecard(this, false);
      });
    }

    requestAnimationFrame((t) => this.gameLoop(t));
  }

  _loadSavedPref(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch (_) {
      return fallback;
    }
  }

  getDifficultyModifiers() {
    switch (this.difficulty) {
      case 'NORMAL':
        return { enemyHpMult: 0.85, bossHpMult: 0.85, enemyDmgMult: 0.78, scoreMult: 0.85, label: 'NORMAL' };
      case 'INSANO':
        return { enemyHpMult: 1.25, bossHpMult: 1.30, enemyDmgMult: 1.35, scoreMult: 1.5, label: 'INSANO' };
      default:
        return { enemyHpMult: 1.0, bossHpMult: 1.0, enemyDmgMult: 1.0, scoreMult: 1.0, label: 'ARCADE' };
    }
  }

  setupDifficultySelection() {
    const btns = document.querySelectorAll('.diff-btn[data-diff]');
    const sync = () => {
      btns.forEach(b => b.classList.toggle('active', b.dataset.diff === this.difficulty));
    };
    sync();
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.difficulty = btn.dataset.diff || 'ARCADE';
        try { localStorage.setItem('cyber_classica_diff', this.difficulty); } catch (_) {}
        sync();
      });
    });
  }

  setupSettingsControls() {
    const bgmSlider = document.getElementById('slider-bgm-vol');
    const sfxSlider = document.getElementById('slider-sfx-vol');
    const reduceToggle = document.getElementById('toggle-reduce-motion');

    if (bgmSlider) {
      bgmSlider.value = String(Math.round((audio.bgmVolume ?? 0.35) * 100));
      bgmSlider.addEventListener('input', () => {
        audio.setBgmVolume(parseInt(bgmSlider.value, 10) / 100);
      });
    }
    if (sfxSlider) {
      sfxSlider.value = String(Math.round((audio.sfxVolume ?? 0.8) * 100));
      sfxSlider.addEventListener('input', () => {
        audio.setSfxVolume(parseInt(sfxSlider.value, 10) / 100);
      });
    }
    if (reduceToggle) {
      reduceToggle.checked = !!this.reduceMotion;
      reduceToggle.addEventListener('change', () => {
        this.reduceMotion = !!reduceToggle.checked;
        try { localStorage.setItem('cyber_classica_reduce_motion', String(this.reduceMotion)); } catch (_) {}
      });
    }
  }

  scheduleGameTask(delaySeconds, fn) {
    if (typeof fn !== 'function') return;
    if (!this.scheduledTasks) this.scheduledTasks = [];
    this.scheduledTasks.push({
      remaining: Math.max(0, delaySeconds),
      runId: this.runId,
      fn
    });
  }

  updateScheduledTasks(dt) {
    if (!this.scheduledTasks || this.scheduledTasks.length === 0) return;
    for (let i = this.scheduledTasks.length - 1; i >= 0; i--) {
      if (!this.scheduledTasks || i >= this.scheduledTasks.length) continue;
      const task = this.scheduledTasks[i];
      if (!task || task.runId !== this.runId) {
        this.scheduledTasks.splice(i, 1);
        continue;
      }
      task.remaining -= dt;
      if (task.remaining <= 0) {
        this.scheduledTasks.splice(i, 1);
        task.fn();
        if (!this.scheduledTasks || this.scheduledTasks.length === 0) break;
        if (i > this.scheduledTasks.length) i = this.scheduledTasks.length;
      }
    }
  }

  triggerHitStop(duration = 0.03) {
    if (this.reduceMotion) return;
    this.hitStopTimer = Math.min(0.045, Math.max(this.hitStopTimer || 0, duration));
  }

  registerComboHit() {
    this.comboCount = (this.comboCount || 0) + 1;
    this.comboTimer = 4.0;
    if (this.comboCount > this.maxCombo) this.maxCombo = this.comboCount;
    this.comboMultiplier = this.comboCount >= 40 ? 5
      : (this.comboCount >= 25 ? 4
      : (this.comboCount >= 12 ? 3
      : (this.comboCount >= 5 ? 2 : 1)));
    if (typeof progression !== 'undefined' && progression.recordCombo) {
      progression.recordCombo(this.comboCount);
    }
    if (typeof arcadeModes !== 'undefined' && arcadeModes.onComboProgress) {
      arcadeModes.onComboProgress(this, this.comboCount);
    }
  }

  resetCombo() {
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboMultiplier = 1;
  }

  awardScore(basePoints) {
    const diff = this.getDifficultyModifiers();
    const total = Math.round(basePoints * (this.comboMultiplier || 1) * diff.scoreMult);
    if (this.players && this.players.length > 0 && this.players[0]) {
      this.players[0].score += total;
    }
    return total;
  }

  onBossSpawned(boss) {
    if (!boss) return;
    const diff = this.getDifficultyModifiers();
    if (diff.bossHpMult !== 1.0 && !boss._diffScaled) {
      boss._diffScaled = true;
      boss.maxHp = Math.round(boss.maxHp * diff.bossHpMult);
      boss.hp = boss.maxHp;
    }
    this.bossFightDamaged = false;
    this.bossFightDied = false;
    const isFinalBoss = Boolean(boss.isKingKong || boss.isAnalfabetus);
    if (typeof audio !== 'undefined' && audio.setBossMusic) {
      audio.setBossMusic(true, isFinalBoss);
    }
    const spawnX = Math.max(80, Math.min(this.map.width - 360, boss.x - 420));
    this.checkpoint = {
      mapId: this.selectedMap,
      bossStage: this.bossStage,
      spawnX,
      cameraX: Math.max(0, spawnX - 180)
    };
    this.addFloatingText(this.camera.x + this.canvas.width * 0.5, 110, '🚩 CHECKPOINT DE ARENA SALVO!', '#00ff66', 13);

    // Filminho de apresentação estilo Pokémon (só na primeira vez em cada partida)
    if (typeof coupleVictory !== 'undefined') {
      if (coupleVictory.cancel) coupleVictory.cancel();
      if (this.gameMode === '2P' && coupleVictory.preload) coupleVictory.preload();
    }
    if (typeof arcadeModes !== 'undefined' && arcadeModes.cancelRogueliteModal) {
      arcadeModes.cancelRogueliteModal();
    }
    if (typeof BossIntroCutscene !== 'undefined') {
      if (!this.bossIntro) this.bossIntro = new BossIntroCutscene(this);
      try {
        this.bossIntro.tryStart(boss);
      } catch (e) {
        if (this.bossIntro) this.bossIntro.cancel();
      }
    }
  }

  onBossDefeated(bossKey) {
    if (!bossKey) return;
    const diff = this.getDifficultyModifiers();
    const usedClassic = (this.players || []).some(p => p && p.skin === 'classic');
    if (typeof progression !== 'undefined' && progression.recordBossDefeated) {
      progression.recordBossDefeated({
        bossKey,
        noDamage: !this.bossFightDamaged,
        noDeath: !this.bossFightDied,
        usedClassic,
        diffMult: diff.scoreMult
      });
    }
    if (this.bossIntro && this.bossIntro.showVictoryQuip) {
      this.bossIntro.showVictoryQuip(bossKey);
    }
    if (typeof audio !== 'undefined' && audio.vibrate) {
      audio.vibrate([45, 30, 65]);
    }
  }

  reviveFallenPartner() {
    if (this.gameMode !== '2P') return;
    this.players.forEach(p => {
      if (p && p.isDead && p.lives <= 0) {
        p.lives = 1;
        p.respawn(this);
        p.hp = Math.round((p.maxHp || 100) * 0.65);
        this.addFloatingText(p.x, p.y - 24, '💚 PARCEIRO REVIVIDO!', '#00ff66', 14);
      }
    });
  }

  getHighScore(mapId = this.selectedMap) {
    try {
      const key = mapId === 'boss_rush'
        ? 'cyber_classica_hi_boss_rush'
        : `cyber_classica_hi_map${mapId === 2 ? 2 : 1}`;
      const val = parseInt(localStorage.getItem(key), 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (_) {
      return 0;
    }
  }

  saveHighScore(mapId, score) {
    const cleanScore = Math.max(0, Math.floor(score || 0));
    const prev = this.getHighScore(mapId);
    if (cleanScore > prev) {
      try {
        const key = mapId === 'boss_rush'
          ? 'cyber_classica_hi_boss_rush'
          : `cyber_classica_hi_map${mapId === 2 ? 2 : 1}`;
        localStorage.setItem(key, String(cleanScore));
      } catch (_) {}
      return { best: cleanScore, isNew: true };
    }
    return { best: prev, isNew: false };
  }

  toggleFullscreen() {
    if (this.isFullscreen()) {
      this.exitFullscreen();
      return;
    }
    this.requestFullscreenForGame();
  }

  isMobileDevice() {
    return window.matchMedia('(pointer: coarse)').matches ||
      (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 1024);
  }

  isFullscreen() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      document.webkitIsFullScreen ||
      document.mozFullScreen
    );
  }

  lockLandscape() {
    if (!this.isMobileDevice() || !screen.orientation?.lock) return;
    try {
      const result = screen.orientation.lock('landscape');
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {

    }
  }

  requestFullscreenForGame() {
    const elem = document.getElementById('game-wrapper') || document.documentElement;
    const requestFullscreen =
      elem.requestFullscreen ||
      elem.webkitRequestFullscreen ||
      elem.webkitRequestFullScreen ||
      elem.mozRequestFullScreen ||
      elem.msRequestFullscreen;

    if (!requestFullscreen) return false;

    try {
      const result = requestFullscreen.call(elem);
      if (result && typeof result.then === 'function') {
        result.then(() => this.lockLandscape()).catch(() => {});
      } else {

        this.lockLandscape();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  exitFullscreen() {
    const exitFullscreen =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.webkitCancelFullScreen ||
      document.mozCancelFullScreen ||
      document.msExitFullscreen;

    if (!exitFullscreen) return;
    try {
      const result = exitFullscreen.call(document);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch (_) {

    }
  }

  setupModeSelection() {
    const mode1PBtn = document.getElementById('btn-mode-1p');
    const mode2PBtn = document.getElementById('btn-mode-2p');
    const p2SelectSection = document.getElementById('p2-select-section');

    if (mode1PBtn) {
      mode1PBtn.addEventListener('click', () => {
        this.gameMode = '1P';
        this.input.isSoloMode = true;
        mode1PBtn.classList.add('active');
        mode2PBtn.classList.remove('active');
        if (p2SelectSection) p2SelectSection.style.display = 'none';
      });
    }

    if (mode2PBtn) {
      mode2PBtn.addEventListener('click', () => {
        this.gameMode = '2P';
        this.input.isSoloMode = false;
        mode2PBtn.classList.add('active');
        mode1PBtn.classList.remove('active');
        if (p2SelectSection) p2SelectSection.style.display = 'block';
        audio.init();
        audio.announce('CO-OP MODE');
      });
    }
  }

  setupMapSelection() {
    document.querySelectorAll('.map-card[data-map]').forEach(card => {
      card.addEventListener('click', () => {
        const mapId = parseInt(card.dataset.map, 10) || 1;
        this.selectedMap = mapId;
        this.syncMapSelectorButtons();
        audio.init();
        audio.resume();
        audio.announce(mapId === 2 ? 'MAP TWO CHAOS DOMAIN' : 'MAP ONE NEON FRONT');
      });
      card.addEventListener('dblclick', () => {
        const mapId = parseInt(card.dataset.map, 10) || 1;
        this.selectedMap = mapId;
        this.syncMapSelectorButtons();
        this.startGame(mapId);
      });
    });
  }

  renderMapSelectPreviews() {
    if (typeof renderer === 'undefined' || !renderer.drawMapPreviewCanvas) return;
    if (!this._mapPrevCtx1) {
      const c1 = document.getElementById('map-preview-canvas-1');
      const c2 = document.getElementById('map-preview-canvas-2');
      if (c1) this._mapPrevCtx1 = c1.getContext('2d');
      if (c2) this._mapPrevCtx2 = c2.getContext('2d');
    }
    if (this._mapPrevCtx1) {
      renderer.drawMapPreviewCanvas(this._mapPrevCtx1, 1, 384, 216, this.time);
    }
    if (this._mapPrevCtx2) {
      renderer.drawMapPreviewCanvas(this._mapPrevCtx2, 2, 384, 216, this.time);
    }
  }

  renderHomeAnimatedCover() {
    if (typeof renderer === 'undefined' || !renderer.drawAnimatedHomeCover) return;
    if (!this._homeCanvasEl) {
      this._homeCanvasEl = document.getElementById('home-live-canvas');
    }
    if (this._homeCanvasEl && (this._homeCanvasEl.width !== 1672 || !this._homeCanvasCtx)) {
      if (this._homeCanvasEl.width !== 1672) {
        this._homeCanvasEl.width = 1672;
        this._homeCanvasEl.height = 941;
      }
      this._homeCanvasCtx = this._homeCanvasEl.getContext('2d', { alpha: false }) || this._homeCanvasEl.getContext('2d');
    }
    if (!this._homeImgEl) {
      this._homeImgEl = document.getElementById('home-cover-img') || document.querySelector('#home-screen .home-cover-image');
    }
    if (this._homeCanvasCtx && this._homeImgEl && this._homeImgEl.complete && this._homeImgEl.naturalWidth > 0) {
      renderer.drawAnimatedHomeCover(this._homeCanvasCtx, this._homeImgEl, this.time);
    }
  }

  releaseHomeCoverMemory() {
    const hc = this._homeCanvasEl || document.getElementById('home-live-canvas');
    if (hc && hc.width > 1) {
      hc.width = 1;
      hc.height = 1;
      this._homeCanvasEl = hc;
      this._homeCanvasCtx = null;
    }
  }

  syncMapSelectorButtons() {
    document.querySelectorAll('.map-card[data-map]').forEach(card => {
      const mapId = parseInt(card.dataset.map, 10) || 1;
      card.classList.toggle('active', mapId === this.selectedMap);
    });
  }

  setupCharacterSelection() {

    const cardsP1 = document.querySelectorAll('.char-card[data-player="1"]');
    cardsP1.forEach(card => {
      card.addEventListener('click', () => {
        const charId = card.dataset.char;
        if (!charId) return;

        this.p1Character = charId;
        cardsP1.forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        audio.init();
        audio.resume();
        audio.announce(charId.toUpperCase() + " SELECTED");
      });
    });


    const cardsP2 = document.querySelectorAll('.char-card[data-player="2"]');
    cardsP2.forEach(card => {
      card.addEventListener('click', () => {
        const charId = card.dataset.char;
        if (!charId) return;

        this.p2Character = charId;
        cardsP2.forEach(c => c.classList.remove('active'));
        card.classList.add('active');

        audio.init();
        audio.resume();
        audio.announce(charId.toUpperCase() + " PLAYER 2");
      });
    });
  }

  updateHUDCharacter(charId, name, playerIndex = 0) {
    const imgPath = charId === 'jessica' ? 'assets/jessica_card_v2_sm.png' : 'assets/claudio_card_v2_sm.png';
    if (playerIndex === 0) {
      if (this.hudCharName) this.hudCharName.textContent = name;
      if (this.hudCharImg) {
        this.hudCharImg.src = imgPath;
        this.hudCharImg.style.display = 'block';
      }
    } else if (playerIndex === 1) {
      if (this.hudP2CharName) this.hudP2CharName.textContent = name;
      if (this.hudP2CharImg) {
        this.hudP2CharImg.src = imgPath;
        this.hudP2CharImg.style.display = 'block';
      }
    }
  }

  finishMissionWithCoupleCheck() {
    if (this.gameMode === '2P' && typeof coupleVictory !== 'undefined') {
      coupleVictory.start(this, () => this.missionComplete());
    } else {
      this.missionComplete();
    }
  }

  async startBossRush() {
    this.isBossRush = true;
    this.bossRushIndex = 0;
    this.bossRushDefeated = 0;
    this._bossRushAdvancing = false;
    await this.startGame(1, false, true);
  }

  advanceBossRush(defeatedBoss = null) {
    if (!this.isBossRush || this.state !== 'PLAYING') return;
    if (this._bossRushAdvancing) return;
    if (defeatedBoss && defeatedBoss._rushHandled) return;
    if (defeatedBoss) defeatedBoss._rushHandled = true;
    this._bossRushAdvancing = true;

    this.bossRushDefeated = (this.bossRushDefeated || 0) + 1;
    this.bossRushIndex = (this.bossRushIndex || 0) + 1;
    audio.setBossMusic(false);
    this.reviveFallenPartner();
    this.players.forEach(p => {
      if (p && !p.isDead) {
        p.hp = Math.min(p.maxHp || 120, Math.round(p.hp + (p.maxHp || 120) * 0.45));
      }
    });

    if (this.bossRushIndex >= BOSS_RUSH_ORDER.length) {
      this.bossStage = 'COMPLETE';
      this.scheduleGameTask(2.0, () => {
        if (this.state !== 'PLAYING') return;
        this.finishMissionWithCoupleCheck();
      });
      return;
    }

    const nextEntry = BOSS_RUSH_ORDER[this.bossRushIndex];
    this.scheduleGameTask(1.8, () => {
      if (this.state !== 'PLAYING') return;
      this.boss = null;
      if (this.bossHud) this.bossHud.style.display = 'none';
      const spawnNext = () => {
        if (this.state !== 'PLAYING') return;
        this._bossRushAdvancing = false;
        this.addFloatingText(480, 110, `🔥 ${nextEntry.announce} 🔥`, '#fbbf24', 15);
        arcadeModes.spawnBossByKey(this, nextEntry.key);
      };
      if (typeof arcadeModes !== 'undefined' && arcadeModes.offerRogueliteCards) {
        arcadeModes.offerRogueliteCards(
          this,
          `BOSS ${this.bossRushIndex}/6 DERROTADO! ESCOLHA 1 CARTA ANTES DE ${nextEntry.name}:`,
          spawnNext
        );
      } else {
        spawnNext();
      }
    });
  }

  async startGame(mapOverride = null, useCheckpoint = false, bossRushMode = false) {
    this.isBossRush = Boolean(bossRushMode);
    if (!this.isBossRush) {
      this.bossRushIndex = 0;
      this.bossRushDefeated = 0;
    }
    this.runElapsed = 0;
    this.runDeaths = 0;
    if (mapOverride === 1 || mapOverride === 2) {
      if (this.selectedMap !== mapOverride) this.checkpoint = null;
      this.selectedMap = mapOverride;
    }
    const currentRunId = ++this.runId;
    this.runtimeError = null;
    this._hudState = {};
    this.hitStopTimer = 0;
    this.resetCombo();
    this.maxCombo = 0;
    this.clearAllTimers();

    const activeCheckpoint = (useCheckpoint && this.checkpoint && this.checkpoint.mapId === this.selectedMap)
      ? this.checkpoint
      : null;
    if (!activeCheckpoint) this.checkpoint = null;

    if (typeof coupleVictory !== 'undefined') {
      if (coupleVictory.cancel) coupleVictory.cancel();
      if (this.gameMode === '2P' && coupleVictory.preload) coupleVictory.preload();
    }
    if (typeof arcadeModes !== 'undefined' && arcadeModes.cancelRogueliteModal) {
      arcadeModes.cancelRogueliteModal();
    }
    if (typeof BossIntroCutscene !== 'undefined') {
      if (!this.bossIntro) this.bossIntro = new BossIntroCutscene(this);
      // Nova partida: as cenas voltam a aparecer. Voltando do checkpoint: pula direto pra luta.
      if (activeCheckpoint) this.bossIntro.cancel();
      else this.bossIntro.resetRun();
      this.bossIntro.preloadForMap(this.selectedMap);
      if (this.isBossRush) {
        this.bossIntro.preloadForMap(1);
        this.bossIntro.preloadForMap(2);
      }
    }

    // Free the 1672x941 (~6.3 MB) home canvas backing store before gameplay
    this.releaseHomeCoverMemory();

    if (this.isMobileDevice() && !this.isFullscreen()) {
      this.requestFullscreenForGame();
    }

    if (this.activeTimers && this.activeTimers.length > 0) {
      this.activeTimers.forEach(timerId => clearTimeout(timerId));
      this.activeTimers = [];
    }

    this.isPaused = false;
    const pauseScreen = document.getElementById('pause-screen');
    if (pauseScreen) pauseScreen.style.display = 'none';

    audio.init();
    audio.resume();
    if (audio.setMapTheme) audio.setMapTheme(this.selectedMap);
    if (audio.stopHomeAmbient) audio.stopHomeAmbient(0);
    if (!activeCheckpoint && typeof progression !== 'undefined' && progression.startRun) {
      progression.startRun();
    }

    const charAnnounce1 = this.p1Character.toUpperCase();
    const charAnnounce2 = this.p2Character.toUpperCase();

    document.getElementById('start-screen').style.display = 'none';
    const mapScreen = document.getElementById('map-select-screen');
    if (mapScreen) mapScreen.style.display = 'none';
    document.getElementById('gameover-screen').style.display = 'none';
    document.getElementById('victory-screen').style.display = 'none';

    const startX = activeCheckpoint ? activeCheckpoint.spawnX : 60;
    const startCamX = activeCheckpoint ? activeCheckpoint.cameraX : 0;
    this.camera.x = startCamX;
    this.camera.y = 0;
    this.prevCamera.x = startCamX;
    this.prevCamera.y = 0;
    this.renderCamera.x = startCamX;
    this.renderCamera.y = 0;
    this.cameraLookAhead = 0;
    this.shakePower = 0;
    this.shakeDuration = 0;
    this.shakeMaxDuration = 0;
    this._currentMapHighScore = this.getHighScore(this.isBossRush ? 'boss_rush' : this.selectedMap);
    this.input.isSoloMode = (this.gameMode !== '2P');
    this.map = new LevelMap(this.canvas.width, this.canvas.height, this.selectedMap);

    if (this.gameMode === '2P') {
      this.players = [
        new Player(startX, this.canvas.height - 180, this.p1Character, 0),
        new Player(startX + 70, this.canvas.height - 180, this.p2Character, 1)
      ];
      if (this.hudP2Group) this.hudP2Group.style.display = 'flex';
      this.updateHUDCharacter(this.p2Character, charAnnounce2, 1);
    } else {
      this.players = [
        new Player(startX, this.canvas.height - 180, this.p1Character, 0)
      ];
      if (this.hudP2Group) this.hudP2Group.style.display = 'none';
    }

    this.player = this.players[0];
    this.students = [];
    this.orbitalStrikes = [];
    this.windClones = [];
    this.spiritSlashFlashes = [];

    this.enemies = [];
    this.boss = null;
    this.bossStage = activeCheckpoint
      ? activeCheckpoint.bossStage
      : (this.selectedMap === 2 ? 'VENOM' : 'MECHAGODZILLA');
    this.dragon = null;
    this.lightningEffects = [];
    this.cinematicActive = false;
    this.cinematicFlash = 0;
    this.cinematicFlashColor = '#ffffff';
    this.finaleElapsed = 0;
    this.slugs = [];
    this.pows = [];
    this.projectiles = [];
    this.explosions = [];
    this.particles = [];
    this.executionEffects = [];
    this.pickups = [];
    this.floatingTexts = [];

    if (this.selectedMap === 2) {
      this.biomeGates = {
        symbiote_city: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 2320 },
        latveria: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 4720 },
        ruined_library: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 7150 }
      };
    } else {
      this.biomeGates = {
        tokyo: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 1250 },
        brazil: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 2450 },
        europe: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 3650 },
        egypt: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 4900 },
        newyork: { active: false, cleared: false, enemiesRequired: 0, enemiesKilled: 0, x: 7150 }
      };
    }

    Object.entries(this.biomeGates).forEach(([biome, gate]) => {
      gate.active = false;
      gate.cleared = activeCheckpoint ? (gate.x <= startX + 200) : false;
      gate.enemiesKilled = 0;
      gate.enemiesRequired = this.map.enemySpawners.filter(spawner => spawner.biome === biome).length;
    });

    if (activeCheckpoint) {
      this.map.enemySpawners.forEach(sp => {
        if (sp.triggerX < startX + 180) sp.spawned = true;
      });
    }

    this.map.powSpawns.forEach(p => {
      this.pows.push(new POW(p.x, p.y, p.reward));
    });

    this.map.slugSpawns.forEach(s => {
      this.slugs.push(new SlugVehicle(s.x, s.y));
    });

    this.updateHUDCharacter(this.p1Character, charAnnounce1, 0);

    const compBtn = document.getElementById('btn-touch-companion');
    if (compBtn) {
      compBtn.innerHTML = this.p1Character === 'jessica'
        ? '<span class="touch-btn-icon">🛰️</span><span class="touch-btn-lbl">ORBIT</span>'
        : '<span class="touch-btn-icon">🐾</span><span class="touch-btn-lbl">PETS</span>';
    }

    this.players.forEach(p => {
      const isClassic = (p.skin === 'classic');
      const badge = p.characterId === 'claudio'
        ? (isClassic ? '🪓 CLAUDIO — MACHADO LEVIATÃ 🪓' : '⚔️ CLAUDIO — KATANA DO VENTO ⚔️')
        : (p.characterId === 'jessica'
          ? (isClassic ? '🏹 JESSICA — ARCO CYBER 🏹' : '🎯 JESSICA — HEXTECH SNIPER 🎯')
          : `${p.characterId.toUpperCase()} READY!`);
      this.addFloatingText(p.x + 10, p.y - 35, badge, p.playerIndex === 0 ? '#ffcc00' : '#00d9ff', 13);
    });

    this.announcedRegions = {};
    this.updateHUD();

    // Pre-decode & pre-build all sector canvases for the chosen map BEFORE starting gameplay
    // so walking from one sector to the next or switching maps has ZERO mid-game freezes!
    const loadingScreen = document.getElementById('stage-loading-screen');
    const loadingFill = document.getElementById('stage-loading-fill');
    const loadingLabel = document.getElementById('stage-loading-label');
    const mapAlreadyWarm = (typeof renderer !== 'undefined' && renderer.isMapReady && renderer.isMapReady(this.selectedMap));

    if (!mapAlreadyWarm && typeof renderer !== 'undefined' && renderer.prepareForMap) {
      this.state = 'LOADING';
      if (loadingScreen) {
        if (loadingFill) loadingFill.style.width = '12%';
        if (loadingLabel) {
          loadingLabel.textContent = this.selectedMap === 2
            ? 'PREPARANDO MAPA 02 · DOMÍNIO DO CAOS...'
            : 'PREPARANDO MAPA 01 · FRONTEIRA NEON...';
        }
        loadingScreen.style.display = 'flex';
      }

      try {
        await renderer.prepareForMap(this.selectedMap, (ratio) => {
          if (loadingFill) {
            loadingFill.style.width = `${Math.round(12 + ratio * 88)}%`;
          }
        });
      } catch (_) {}

      if (loadingScreen) loadingScreen.style.display = 'none';
      if (this.runId !== currentRunId) return;
    } else if (typeof renderer !== 'undefined' && renderer.evictUnusedMapCaches) {
      renderer.evictUnusedMapCaches(this.selectedMap);
      renderer.ensureMapBossSprites(this.selectedMap);
      if (loadingScreen) loadingScreen.style.display = 'none';
    }

    if (this.isBossRush) {
      // Modo Boss Rush: arena fixa de 960px limpa com 2 plataformas táticas + os 6 chefões em sequência
      const H = this.canvas.height || 540;
      this.pows = [];
      this.slugs = [];
      if (this.map) {
        this.map.enemySpawners = [];
        this.map.destructibles = [];
        this.map.bossSpawn = null;
        this.map.finalBossSpawn = null;
        this.map.venomSpawn = null;
        this.map.doomSpawn = null;
        this.map.analfabetusSpawn = null;
        this.map.platforms = [
          { x: 0, y: H - 80, width: 1280, height: 80, isGround: true, biome: 'tokyo' },
          { x: 140, y: H - 195, width: 170, height: 18, isGround: false, biome: 'tokyo' },
          { x: 560, y: H - 195, width: 170, height: 18, isGround: false, biome: 'tokyo' }
        ];
      }
      this.camera.x = 0;
      this.camera.y = 0;
      this.prevCamera.x = 0;
      this.prevCamera.y = 0;
      this.renderCamera.x = 0;
      this.renderCamera.y = 0;
      this.players.forEach((pl, idx) => {
        if (!pl) return;
        pl.x = 120 + idx * 65;
        pl.y = H - 80 - pl.height;
        pl.vx = 0;
        pl.vy = 0;
        pl.facing = 1;
      });
      if (typeof renderer !== 'undefined' && renderer.ensureMapBossSprites) {
        renderer.ensureMapBossSprites(1);
        renderer.ensureMapBossSprites(2);
      }
      if (this.biomeGates) {
        Object.values(this.biomeGates).forEach(g => { g.cleared = true; g.active = false; });
      }
      if (this.gameMode === '2P' && typeof coupleVictory !== 'undefined') {
        coupleVictory.preload();
      }
      this.bossStage = 'VENOM';
      audio.startBGM();
      this.input.reset();
      this.state = 'PLAYING';
      if (this.pauseBtn) this.pauseBtn.style.display = 'flex';
      this.accumulator = 0;
      this.lastTime = performance.now();
      this.addFloatingText(480, 110, '🔥 MODO BOSS RUSH · 6 CHEFÕES · +50% DANO! 🔥', '#fbbf24', 16);
      this.scheduleGameTask(0.9, () => {
        if (this.state === 'PLAYING' && this.isBossRush && typeof arcadeModes !== 'undefined') {
          arcadeModes.spawnBossByKey(this, BOSS_RUSH_ORDER[0].key);
        }
      });
      return;
    }

    audio.startBGM();
    if (activeCheckpoint) {
      this.addFloatingText(startX + 40, this.canvas.height - 230, '🚩 CONTINUANDO DO CHECKPOINT!', '#00ff66', 15);
      audio.announce('CONTINUANDO DO CHECKPOINT');
    } else if (this.gameMode === '2P') {
      audio.announce(`MISSÃO COOPERATIVA! ${charAnnounce1} E ${charAnnounce2}!`);
    } else {
      audio.announce(`${charAnnounce1}! MISSÃO ${this.selectedMap} INICIADA`);
    }

    this.input.reset();
    this.state = 'PLAYING';
    if (this.pauseBtn) this.pauseBtn.style.display = 'flex';
    this.accumulator = 0;
    this.lastTime = performance.now();
  }

  clearAllTimers() {
    if (this.activeTimers && this.activeTimers.length > 0) {
      this.activeTimers.forEach(timerId => clearTimeout(timerId));
      this.activeTimers = [];
    }
    this.scheduledTasks = [];
  }

  returnToCharacterSelection() {
    this.state = 'START';
    this.isPaused = false;
    if (this.pauseBtn) this.pauseBtn.style.display = 'none';

    document.getElementById('pause-screen').style.display = 'none';
    document.getElementById('gameover-screen').style.display = 'none';
    document.getElementById('victory-screen').style.display = 'none';
    const mapScreen = document.getElementById('map-select-screen');
    if (mapScreen) mapScreen.style.display = 'none';
    document.getElementById('start-screen').style.display = 'flex';

    this.players = [];
    this.player = null;
    this.students = [];
    this.orbitalStrikes = [];
    this.windClones = [];
    this.spiritSlashFlashes = [];
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.boss = null;

    if (this.bossHud) {
      this.bossHud.style.display = 'none';
    }

    this.clearAllTimers();
    if (this.bossIntro && this.bossIntro.cancel) this.bossIntro.cancel();
    if (typeof coupleVictory !== 'undefined' && coupleVictory.cancel) coupleVictory.cancel();
    if (typeof arcadeModes !== 'undefined' && arcadeModes.cancelRogueliteModal) arcadeModes.cancelRogueliteModal();

    audio.stopAnnounce();
    audio.stopBGM();
  }

  gameLoop(currentTime) {
    if (this.runtimeError) {
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }

    if (!this.lastTime) this.lastTime = currentTime;
    let rawDt = Math.min(Math.max(0, (currentTime - this.lastTime) / 1000), 0.1);
    this.lastTime = currentTime;

    const FIXED_DT = 1 / 60;
    // Snap near-60Hz display jitter (59.94Hz / 60Hz) to exact FIXED_DT so we never skip or double-step frames!
    if (rawDt >= 0.0145 && rawDt <= 0.0185) {
      rawDt = FIXED_DT;
    }
    this.accumulator = (this.accumulator || 0) + rawDt;
    let stepped = false;

    try {
      this.input.updateGamepad();

      const introActive = this.state === 'PLAYING' && this.bossIntro && this.bossIntro.active;
      const coupleActive = this.state === 'PLAYING' && typeof coupleVictory !== 'undefined' && coupleVictory.active;
      const cardsActive = this.state === 'PLAYING' && typeof arcadeModes !== 'undefined' && arcadeModes.cardModalActive;

      if (this.state === 'PLAYING' && !introActive && !coupleActive && !cardsActive && this.input.isPressed('pause')) {
        this.togglePause();
        this.input.clearPressed();
      }

      if (this.state === 'BOSS_VERSUS' && typeof bossVersus !== 'undefined' && bossVersus.active) {
        bossVersus.update(rawDt);
        this.input.clearPressed();
        this.accumulator = 0;
        bossVersus.render(this.ctx, this.canvas.width, this.canvas.height);
      } else if (cardsActive) {
        this.input.clearPressed();
        this.accumulator = 0;
        this.render(1);
      } else if (coupleActive && !this.isPaused) {
        coupleVictory.update(rawDt, this.input);
        this.input.clearPressed();
        this.accumulator = 0;
        coupleVictory.draw(this.ctx);
      } else if (introActive && !this.isPaused) {
        // Cena de apresentação do chefão: gameplay congelada por baixo
        this.bossIntro.update(rawDt, this.input);
        this.input.clearPressed();
        this.accumulator = 0;
        this.render(1);
        this.bossIntro.draw(this.ctx);
      } else if (this.state === 'PLAYING' && !this.isPaused) {
        const maxSteps = this.isMobile ? 2 : 3;
        let steps = 0;
        while (this.accumulator >= FIXED_DT - 0.0001 && steps < maxSteps) {
          this.prevCamera.x = this.camera.x;
          this.prevCamera.y = this.camera.y;
          this.time += FIXED_DT;
          this.update(FIXED_DT);
          this.input.clearPressed();
          this.accumulator = Math.max(0, this.accumulator - FIXED_DT);
          stepped = true;
          steps++;
        }
        if (steps >= maxSteps) this.accumulator = 0;
        // Render every rAF frame with smooth camera interpolation (silky on 60Hz, 120Hz, 144Hz+)
        const alpha = Math.max(0, Math.min(1, this.accumulator / FIXED_DT));
        this.render(alpha);
      } else if (this.state === 'LOADING') {
        this.accumulator = 0;
        this.input.clearPressed();
      } else {
        this.menuAccum = (this.menuAccum || 0) + rawDt;
        this.accumulator = 0;
        this.input.clearPressed();
        const homeScreen = this._homeScreenEl || (this._homeScreenEl = document.getElementById('home-screen'));
        const mapScreen = this._mapScreenEl || (this._mapScreenEl = document.getElementById('map-select-screen'));
        const homeVisible = homeScreen && homeScreen.style.display !== 'none';
        const mapVisible = mapScreen && mapScreen.style.display !== 'none';
        const menuStep = this.isMobile ? (1 / 30) : (1 / 60);
        if (this.menuAccum >= menuStep) {
          renderer.update(this.menuAccum);
          this.time += this.menuAccum;
          this.menuAccum = 0;
          if (mapVisible) {
            this.renderMapSelectPreviews();
          } else if (homeVisible) {
            this.renderHomeAnimatedCover();
          } else {
            this.render(1);
          }
        }
      }
    } catch (error) {
      this.runtimeError = error;
      this.isPaused = true;
      this.input.reset();
      if (this.pauseBtn) this.pauseBtn.style.display = 'none';
      

      debugError('=== ERRO CRÍTICO NO LOOP DO JOGO ===');
      debugError('Mensagem:', error.message);
      debugError('Stack:', error.stack);
      debugError('Estado atual:', this.state);
      debugError('Boss existe?', !!this.boss);
      if (this.boss) {
        debugError('Boss tipo:', this.boss.type || 'MECHAGODZILLA');
        debugError('Boss morto?', this.boss.isDead);
        debugError('Boss isGhidorah?', this.boss.isGhidorah);
        debugError('Boss isKingKong?', this.boss.isKingKong);
      }
      debugError('Cinemática ativa?', this.cinematicActive);
      debugError('Dragão existe?', !!this.dragon);
      debugError('=====================================');
      
      const pauseScreen = document.getElementById('pause-screen');
      if (pauseScreen) {
        pauseScreen.innerHTML = `
          <h1 class="game-title-logo" style="color: #ff3333;">⚠️ ERRO NO JOGO</h1>
          <p id="runtime-error-msg" class="subtitle" style="color: #ffcc00;"></p>
          <div class="menu-card">
            <p style="color: #88a0c7; font-size: 10px;">Aperte F12 e veja o Console para mais detalhes</p>
          </div>
          <button onclick="location.reload()" class="btn-arcade">🔄 RECARREGAR PÁGINA</button>
        `;
        const errMsgEl = document.getElementById('runtime-error-msg');
        if (errMsgEl) errMsgEl.textContent = `Ocorreu um erro: ${error && error.message ? error.message : 'Erro desconhecido'}`;
        pauseScreen.style.display = 'flex';
      }
    } finally {
      if (stepped && this.state !== 'PLAYING') {
        this.input.clearPressed();
      }
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    
    const pauseScreen = document.getElementById('pause-screen');
    if (pauseScreen) {
      pauseScreen.style.display = this.isPaused ? 'flex' : 'none';
    }
    

    if (this.isPaused) {
      audio.pauseBGM();
    } else {
      audio.resumeBGM();
    }
  }

  update(dt) {
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      if (this.shakeDuration > 0) {
        this.shakeDuration = Math.max(0, this.shakeDuration - dt);
      }
      return;
    }

    renderer.update(dt);
    this.updateScheduledTasks(dt);
    this.runElapsed = (this.runElapsed || 0) + dt;
    if (this.bossIntro && this.bossIntro.updateVictoryQuip) {
      this.bossIntro.updateVictoryQuip(dt);
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.resetCombo();
      }
    }



    if (this.cinematicActive) {
      this.updateFinaleCinematic(dt);
      return;
    }


    if (this.map && this.map.update) {
      this.map.update(dt);
    }

    this.players.forEach(p => {
      p.update(dt, this.input, this);
    });

    if (this.students && this.students.length > 0) {
      this.students = this.students.filter(st => st.update(dt, this));
    }
    this.updateOrbitalStrikes(dt);

    if (this.windClones && this.windClones.length > 0) {
      this.windClones = this.windClones.filter(wc => wc.update(dt, this));
    }

    if (this.spiritSlashFlashes && this.spiritSlashFlashes.length > 0) {
      for (let i = this.spiritSlashFlashes.length - 1; i >= 0; i--) {
        this.spiritSlashFlashes[i].life -= dt;
        if (this.spiritSlashFlashes[i].life <= 0) this.spiritSlashFlashes.splice(i, 1);
      }
    }


    this.slugs.forEach(slug => {
      slug.update(dt, this.input, this);
    });


    const leadPlayerX = Math.max(...this.players.map(p => p.x));


    if (this.selectedMap === 2) {
      if (!this.announcedRegions['symbiote_city'] && leadPlayerX > 30) {
        this.announcedRegions['symbiote_city'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '🥥 MAPA 2 · SETOR 1: PRAIA TROPICAL DO COCO RALADO 🥥', '#fde047', 15);
      }
      if (!this.announcedRegions['latveria'] && leadPlayerX > 2420) {
        this.announcedRegions['latveria'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '⚡ SETOR 2: FUTURO VERDE DESTRUÍDO — DOOMSTADT ⚡', '#34d399', 15);
        audio.announce('SECTOR TWO DOOM FUTURE');
      }
      if (!this.announcedRegions['ruined_library'] && leadPlayerX > 4820) {
        this.announcedRegions['ruined_library'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '📚 ARENA FINAL: A GRANDE BIBLIOTECA PROFANADA 📚', '#fb7185', 16);
        audio.announce('FINAL ARENA GRAND LIBRARY');
        this.triggerScreenShake(12, 0.5);
      }
    } else {
      if (!this.announcedRegions['tokyo'] && leadPlayerX > 30) {
        this.announcedRegions['tokyo'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '⛩️ SETOR 1: TÓQUIO, JAPÃO (CYBER NEO-TOKYO) ⛩️', '#00d9ff', 15);
      }
      if (!this.announcedRegions['brazil'] && leadPlayerX > 1300) {
        this.announcedRegions['brazil'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '🌴 SETOR 2: AMAZÔNIA & RUÍNAS TROPICAIS, BRASIL 🌴', '#52b788', 15);
        audio.announce("SECTOR TWO BRAZIL");
      }
      if (!this.announcedRegions['europe'] && leadPlayerX > 2500) {
        this.announcedRegions['europe'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '🏰 SETOR 3: PARIS & CASTELO MEDIEVAL, FRANÇA 🏰', '#ffaa00', 15);
        audio.announce("SECTOR THREE EUROPE");
      }
      if (!this.announcedRegions['egypt'] && leadPlayerX > 3700) {
        this.announcedRegions['egypt'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '🏜️ ARENA FINAL: PIRÂMIDES DE GIZÉ & ESFINGE, EGITO 🏜️', '#ffcc00', 16);
        audio.announce("FINAL ARENA EGYPT DETECTED");
      }
      if (!this.announcedRegions['newyork'] && leadPlayerX > 5150) {
        this.announcedRegions['newyork'] = true;
        this.addFloatingText(this.camera.x + 480, 80, '🗽 APOCALIPSE: MANHATTAN DESTRUÍDA, NOVA YORK 🗽', '#ff3333', 17);
        audio.announce("APOCALYPSE NEW YORK CITY");
        this.triggerScreenShake(15, 0.6);
      }
    }

    this.map.enemySpawners.forEach(spawner => {
      if (!spawner.spawned && leadPlayerX > spawner.triggerX) {
        spawner.spawned = true;
        const b = spawner.biome || this.getBiomeAt(spawner.x);
        const enemy = new Enemy(spawner.x, spawner.y, spawner.type, b);
        const diff = this.getDifficultyModifiers();
        if (diff.enemyHpMult !== 1.0) {
          enemy.hp = Math.round(enemy.hp * diff.enemyHpMult);
          enemy.maxHp = enemy.hp;
        }
        enemy.biome = spawner.biome;
        this.enemies.push(enemy);
        

        if (spawner.biome && this.biomeGates[spawner.biome]) {
          this.biomeGates[spawner.biome].active = true;
        }
      }
    });


    this.enemies = this.enemies.filter(e => {
      if (e.hp <= 0) {
        if (!e.isSummon && typeof progression !== 'undefined' && progression.recordEnemyKill) {
          progression.recordEnemyKill(this.getDifficultyModifiers().scoreMult);
        }

        if (!e.isSummon && e.biome && this.biomeGates[e.biome] && !this.biomeGates[e.biome].cleared) {
          this.biomeGates[e.biome].enemiesKilled++;
          

          const gate = this.biomeGates[e.biome];
          if (gate.enemiesKilled >= gate.enemiesRequired && gate.active) {
            gate.cleared = true;
            gate.active = false;
            audio.announce(`${e.biome.toUpperCase()} CLEARED!`);
            this.addFloatingText(gate.x, 200, `🎯 ${e.biome.toUpperCase()} ZONE CLEARED! 🎯`, '#00ff00', 16);
            this.triggerScreenShake(8, 0.4);
            if (!this.isBossRush && (e.biome === 'brazil' || e.biome === 'europe' || e.biome === 'latveria') && typeof arcadeModes !== 'undefined') {
              this.scheduleGameTask(0.7, () => {
                if (this.state === 'PLAYING' && !this.boss) {
                  arcadeModes.offerRogueliteCards(this, `SETOR ${e.biome.toUpperCase()} LIMPO! ESCOLHA 1 CARTA:`);
                }
              });
            }
          }
        }
        return false;
      }
      return true;
    });
    this.enemies.forEach(e => {

      const targetP = this.getClosestPlayer(e.x, e.y);
      e.update(dt, targetP, this);
    });



    if (this.selectedMap === 2) {
      if (this.bossStage === 'VENOM' && !this.boss && this.map.venomSpawn && leadPlayerX > this.map.venomSpawn.triggerX) {
        this.boss = new VenomBoss(this.map.venomSpawn.x, this.map.venomSpawn.y);
        this.onBossSpawned(this.boss);
        audio.playBossWarning();
        audio.playVenomRoar();
        audio.announce('ALERTA! MONSTRO DO COCO RALADO DETECTADO');
        this.bossHud.style.display = 'flex';
        this.addFloatingText(this.boss.x, this.boss.y - 30, '🥥 ALERTA! MONSTRO DO COCO RALADO! 🥥', '#fbbf24', 16);
      } else if (this.bossStage === 'DOOM' && !this.boss && this.map.doomSpawn && leadPlayerX > this.map.doomSpawn.triggerX) {
        this.boss = new DoctorDoomBoss(this.map.doomSpawn.x, this.map.doomSpawn.y);
        this.onBossSpawned(this.boss);
        audio.playBossWarning();
        audio.playDoomBlast();
        audio.announce('ALERTA! DOUTOR DESTINO DETECTADO');
        this.bossHud.style.display = 'flex';
        this.addFloatingText(this.boss.x, this.boss.y - 35, '⚡ ALERTA! SOBERANO DOCTOR DOOM! ⚡', '#22ff66', 17);
      } else if (this.bossStage === 'ANALFABETUS' && !this.boss && this.map.analfabetusSpawn && leadPlayerX > this.map.analfabetusSpawn.triggerX) {
        this.boss = new AnalfabetusBoss(this.map.analfabetusSpawn.x, this.map.analfabetusSpawn.y);
        this.onBossSpawned(this.boss);
        audio.playBossWarning();
        audio.playAnalfabetusGlitch();
        audio.announce('CHEFE FINAL! ANALFABETUS DETECTADO');
        this.bossHud.style.display = 'flex';
        this.addFloatingText(this.boss.x, this.boss.y - 40, '❌ CHEFE FINAL: ANALFABETUS — A NÃO-ALFABETIZAÇÃO! ❌', '#fb7185', 18);
        this.triggerScreenShake(20, 0.7);
      }
    }

    if (this.bossStage === 'MECHAGODZILLA' && !this.boss && this.map.bossSpawn && leadPlayerX > this.map.bossSpawn.triggerX) {
      this.boss = new Boss(this.map.bossSpawn.x, this.map.bossSpawn.y);
      this.onBossSpawned(this.boss);
      audio.playBossWarning();
      audio.playMechaRoar();
      audio.announce('ALERTA! MECHAGODZILLA DETECTADO');
      this.bossHud.style.display = 'flex';
      this.addFloatingText(this.boss.x, this.boss.y - 30, '⚠️ ALERTA! MECHAGODZILLA TITÃ APEX! ⚠️', '#ff0033', 15);
    }

    if (this.bossStage === 'GHIDORAH' && !this.boss && !this.cinematicActive && this.map.bossSpawn && leadPlayerX > this.map.bossSpawn.triggerX) {
      this.spawnGhidorahBoss();
      audio.playBossWarning();
      audio.playGhidorahRoar();
      audio.announce('ALERTA! KING GHIDORAH DETECTADO');
      this.addFloatingText(this.boss.x, this.boss.y - 30, '👑 ALERTA! KING GHIDORAH ANCESTRAL! 👑', '#ffd700', 16);
    }

    if (this.bossStage === 'KONG' && !this.boss && this.map.finalBossSpawn && leadPlayerX > this.map.finalBossSpawn.triggerX) {

      this.cinematicFlash = 0;
      this.cinematicFlashColor = '#ffffff';
      this.lightningEffects = [];
      
      this.boss = new KingKongBoss(this.map.finalBossSpawn.x, this.map.finalBossSpawn.y);
      this.onBossSpawned(this.boss);
      if (this.biomeGates && this.biomeGates.newyork) {
        this.biomeGates.newyork.cleared = true;
      }
      audio.playBossWarning();
      audio.playKongRoar();
      audio.announce('PERIGO EXTREMO! KING KONG DETECTADO');
      this.bossHud.style.display = 'flex';
      this.addFloatingText(this.boss.x, this.boss.y - 40, '🦍 ALERTA MÁXIMO! KING KONG TITÃ! 🦍', '#ff3300', 18);
      this.triggerScreenShake(24, 0.8);
    }

    if (this.boss) {
      const targetP = this.getClosestPlayer(this.boss.x, this.boss.y);
      

      if (!this.cinematicActive || this.boss.isGhidorah || this.boss.isKingKong || this.boss.isVenom || this.boss.isDoctorDoom || this.boss.isAnalfabetus) {
        this.boss.update(dt, targetP, this);
      }



      if (this.boss && !this.isBossRush && this.selectedMap === 1 && this.boss.isDead && !this.boss.isGhidorah && !this.boss.isKingKong && !this.boss.isVenom && !this.boss.isDoctorDoom && !this.boss.isAnalfabetus && !this.cinematicActive && !this.dragon) {
        this.beginGhidorahTransition(this.boss);
      }
    }


    this.pows.forEach(pow => {
      const targetP = this.getClosestPlayer(pow.x, pow.y);
      pow.update(dt, targetP, this);
    });
    this.pows = this.pows.filter(pow => !pow.done);


    this.updateProjectiles(dt);


    this.explosions.forEach(exp => {
      exp.life -= dt;
    });
    this.explosions = this.explosions.filter(exp => exp.life > 0);


    this.updateParticles(dt);
    if (this.particles.length > 140) this.particles.splice(0, this.particles.length - 140);
    if (this.floatingTexts.length > 24) this.floatingTexts.splice(0, this.floatingTexts.length - 24);
    this.updateExecutionEffects(dt);
    this.updateLightningEffects(dt);


    this.floatingTexts.forEach(t => {
      t.y -= 24 * dt;
      t.alpha -= 1.1 * dt;
    });
    this.floatingTexts = this.floatingTexts.filter(t => t.alpha > 0);


    this.checkPickupCollisions();


    this.updateCamera(dt);


    this.updateHUD();
    

    this.updateBiomeGates();
  }

  getClosestPlayer(x, y) {

    if (!this.players || this.players.length === 0) {
      return this.player || { x: x, y: y, width: 40, height: 40, isDead: true };
    }
    
    const activePlayers = this.players.filter(p => p && !p.isDead);
    if (activePlayers.length === 0) {

      return this.players[0] || this.player || { x: x, y: y, width: 40, height: 40, isDead: true };
    }
    
    let closest = activePlayers[0];
    let minDist = Infinity;
    activePlayers.forEach(p => {
      const d = Math.hypot((p.x + p.width / 2) - x, (p.y + p.height / 2) - y);
      if (d < minDist) {
        minDist = d;
        closest = p;
      }
    });
    return closest;
  }


  updateBiomeGates() {

    Object.keys(this.biomeGates).forEach(biome => {
      const gate = this.biomeGates[biome];
      
      if (gate.active && !gate.cleared) {
        // Auto-clear final arena gates or gates whose enemies/spawners are already exhausted
        if (biome === 'newyork' || biome === 'ruined_library') {
          gate.cleared = true;
          return;
        }
        const remainingSpawners = this.map.enemySpawners.some(sp => !sp.spawned && sp.biome === biome);
        const remainingAlive = this.enemies.some(en => en.biome === biome && !en.isSummon);
        if (!remainingSpawners && !remainingAlive) {
          gate.cleared = true;
          gate.active = false;
          return;
        }

        this.players.forEach(p => {
          if (p && !p.isDead) {
            const mover = (p.inSlug && p.slugRef && !p.slugRef.destroyed) ? p.slugRef : p;
            if (mover.x > gate.x) {
              mover.x = gate.x;
              mover.vx = Math.min(0, mover.vx);
              if (mover !== p) {
                p.x = mover.x + 20;
              }

              if (Math.random() < 0.05) {
                this.addFloatingText(gate.x + 50, 250, `⚠️ CLEAR ALL ENEMIES! ${gate.enemiesKilled}/${gate.enemiesRequired} ⚠️`, '#ff3300', 12);
              }
            }
          }
        });
      }
    });
  }

  getBiomeAt(x) {
    if (this.selectedMap === 2) {
      if (x > 4800) return 'ruined_library';
      if (x > 2400) return 'latveria';
      return 'symbiote_city';
    }
    if (x > 5200) return 'newyork';
    if (x > 3700) return 'egypt';
    if (x > 2500) return 'europe';
    if (x > 1250) return 'brazil';
    return 'tokyo';
  }

  checkAllPlayersDead() {
    const anyAlive = this.players.some(p => p.lives > 0 || !p.isDead);
    if (!anyAlive) {
      this.gameOver();
    }
  }

  updateProjectiles(dt) {
    if (this.projectiles.length > 72) {
      this.projectiles.splice(0, this.projectiles.length - 72);
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      

      if (!p || typeof p.update !== 'function') {
        debugWarn(`Projétil inválido no índice ${i}, removendo`);
        this.projectiles.splice(i, 1);
        continue;
      }
      
      const alive = p.update(dt, this);
      if (!alive) {
        if (p.type === 'grenade' || p.type === 'slug_cannon' || p.type === 'hextech_trap') {
          this.spawnExplosion(p.x, p.y, p.type === 'slug_cannon' ? 65 : 50);
          audio.playExplosion(true);
        }
        this.projectiles.splice(i, 1);
        continue;
      }


      if (p.isPlayer) {
        let hit = false;
        const isTornadoProj = (p.type === 'tornado' || p.type === 'spectral_tornado');
        const pad = isTornadoProj ? 32 : (p.type === 'sniper_headshot' ? 10 : 0);
        const isStudentProj = typeof p.type === 'string' && (p.type.startsWith('student_') || p.type.startsWith('pet_'));


        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (p.hitSet && p.hitSet.has(e)) continue;
          if (p.x + pad > e.x && p.x - pad < e.x + e.width && p.y + pad > e.y && p.y - pad < e.y + e.height) {
            let finalDmg = p.damage;
            if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
              const prk = arcadeModes.applyDamagePerks(this, p.damage, false);
              finalDmg = prk.damage;
              if (prk.isCrit) this.addFloatingText(e.x, e.y - 18, `💥 CRIT ${finalDmg}!`, '#fde047', 11);
            }
            e.takeDamage(finalDmg, Math.atan2(p.vy, p.vx), this);
            if (typeof p.type === 'string' && p.type.startsWith('pet_')) {
              this.spawnSpark(p.x, p.y);
              if (Math.random() < 0.35) {
                this.addFloatingText(e.x, e.y - 16, `🐾 -${finalDmg}`, '#fbbf24', 10);
              }
            }
            if (isTornadoProj) {
              e.vy = -9.5;
              e.vx = Math.sign(p.vx || 1) * 5;
              this.triggerHitStop(0.025);
              this.addFloatingText(e.x, e.y - 14, p.type === 'spectral_tornado' ? '👻 VENTANIA ESPIRITUAL!' : '🌪️ NO AR!', p.type === 'spectral_tornado' ? '#f43f5e' : '#38bdf8', 10);
            } else if (p.type === 'sniper_headshot') {
              this.triggerHitStop(0.025);
            }
            if (p.hitSet) p.hitSet.add(e);
            hit = true;
            if (!isTornadoProj) break;
          }
        }


        if ((!hit || isTornadoProj) && this.boss && !this.boss.isDead) {
          if (!(p.hitSet && p.hitSet.has(this.boss))) {
            if (p.x + pad > this.boss.x && p.x - pad < this.boss.x + this.boss.width && p.y + pad > this.boss.y && p.y - pad < this.boss.y + this.boss.height) {
              const hitBossRef = this.boss;
              let finalBossDmg = p.damage;
              if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
                const prk = arcadeModes.applyDamagePerks(this, p.damage, true);
                finalBossDmg = prk.damage;
                if (prk.isCrit) this.addFloatingText(p.x, p.y - 18, `💥 CRIT ${finalBossDmg}!`, '#fde047', 12);
              }
              if (this.boss.isAnalfabetus && isStudentProj) {
                this.boss.takeDamage(finalBossDmg, this, true);
              } else {
                this.boss.takeDamage(finalBossDmg, this);
              }
              if (typeof p.type === 'string' && p.type.startsWith('pet_')) {
                this.spawnSpark(p.x, p.y);
                if (Math.random() < 0.35) {
                  this.addFloatingText(p.x, p.y - 14, `🐾 -${finalBossDmg}`, '#fbbf24', 11);
                }
              }

              if (this.boss && !this.boss.isDead && (p.fromJessica || p.type === 'sniper_bullet' || p.type === 'sniper_headshot')) {
                const pushDir = Math.sign(p.vx) || ((this.boss.x + this.boss.width * 0.5 >= p.x) ? 1 : -1);
                const pushDist = p.bossKnockback || (p.type === 'sniper_headshot' ? 28 : 15);
                const minBossX = Math.max(this.boss.minArenaX || 40, this.camera.x + 28);
                const maxBossX = Math.min(
                  this.boss.maxArenaX || (this.map.width - this.boss.width - 24),
                  this.camera.x + this.canvas.width - this.boss.width - 22
                );
                if (maxBossX > minBossX) {
                  this.boss.x = Math.max(minBossX, Math.min(maxBossX, this.boss.x + pushDir * pushDist));
                } else {
                  this.boss.x += pushDir * pushDist;
                }
                if (typeof this.boss.recoilX === 'number') {
                  this.boss.recoilX = Math.max(-26, Math.min(26, this.boss.recoilX + pushDir * 6));
                }
                if (this.boss.vx && Math.sign(this.boss.vx) !== pushDir) {
                  this.boss.vx *= 0.35;
                }
              }

              if (p.hitSet && hitBossRef) p.hitSet.add(hitBossRef);
              hit = true;
            }
          }
        }


        if (!hit) {
          for (let k = 0; k < this.map.destructibles.length; k++) {
            const obj = this.map.destructibles[k];
            if (!obj.destroyed && p.x > obj.x && p.x < obj.x + obj.width && p.y > obj.y && p.y < obj.y + obj.height) {
              obj.hp -= p.damage;
              hit = true;
              if (obj.hp <= 0) {
                obj.destroyed = true;
                if (obj.type === 'barrel') {
                  this.spawnExplosion(obj.x + obj.width / 2, obj.y + obj.height / 2, 60);
                  audio.playExplosion(true);

                  this.enemies.forEach(e => {
                    if (Math.hypot((e.x + e.width / 2) - (obj.x + obj.width / 2), (e.y + e.height / 2) - (obj.y + obj.height / 2)) < 110) {
                      e.takeDamage(120, 0, this);
                    }
                  });
                } else {
                  this.spawnExplosion(obj.x + obj.width / 2, obj.y + obj.height / 2, 25);
                  audio.playExplosion(false);

                  this.pickups.push(new Pickup(obj.x, obj.y, 'BOMB'));
                }
              }
              break;
            }
          }
        }

        if (hit && p.type !== 'laser' && p.type !== 'flame' && !isTornadoProj) {
          if (p.pierceLeft && p.pierceLeft > 0) {
            p.pierceLeft--;
            this.spawnSpark(p.x, p.y);
          } else {
            if (p.type === 'rocket' || p.type === 'grenade' || p.type === 'slug_cannon' || p.type === 'hextech_trap') {
              this.spawnExplosion(p.x, p.y, p.type === 'slug_cannon' ? 65 : 50);
              audio.playExplosion(true);
            } else {
              this.spawnSpark(p.x, p.y);
            }
            this.projectiles.splice(i, 1);
          }
        }

      } else {

        let hitAny = false;
        for (let pi = 0; pi < this.players.length; pi++) {
          const pl = this.players[pi];
          if (pl.isDead) continue;
          const target = (pl.inSlug && pl.slugRef) ? pl.slugRef : pl;
          if (p.x > target.x && p.x < target.x + target.width && p.y > target.y && p.y < target.y + target.height) {
            target.takeDamage(p.damage, this);
            if (p.type === 'rocket' || p.type === 'grenade') {
              this.spawnExplosion(p.x, p.y, 40);
              audio.playExplosion(true);
            }
            hitAny = true;
            break;
          }
        }
        if (!hitAny && this.students && this.students.length > 0) {
          for (let si = 0; si < this.students.length; si++) {
            const st = this.students[si];
            if (st.isDead) continue;
            if (p.x > st.x && p.x < st.x + st.width && p.y > st.y && p.y < st.y + st.height) {
              st.takeHit(this);
              hitAny = true;
              break;
            }
          }
        }
        if (!hitAny && this.windClones && this.windClones.length > 0) {
          for (let ci = 0; ci < this.windClones.length; ci++) {
            const wc = this.windClones[ci];
            if (wc.isDead) continue;
            if (p.x > wc.x && p.x < wc.x + wc.width && p.y > wc.y && p.y < wc.y + wc.height) {
              wc.takeHit(this);
              hitAny = true;
              break;
            }
          }
        }
        if (hitAny) {
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  checkPickupCollisions() {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const item = this.pickups[i];
      for (let pIdx = 0; pIdx < this.players.length; pIdx++) {
        const p = this.players[pIdx];
        if (p.isDead) continue;
        const dist = Math.hypot((p.x + p.width / 2) - (item.x + 14), (p.y + p.height / 2) - (item.y + 14));

        if (dist < 36) {
          audio.playItemPickup();

          if (item.type === 'FOOD') {
            p.score += 500;
            p.hp = Math.min(p.maxHp, p.hp + 26);
            this.addFloatingText(item.x, item.y - 15, '+500 FOOD!', '#00ff66');
          } else if (item.type === 'BOMB') {
            p.grenades += 10;
            this.addFloatingText(item.x, item.y - 15, '+10 BOMBS!', '#ff3300');
          } else {
            p.equipWeapon(item.type, item.ammo, this);
          }

          this.pickups.splice(i, 1);
          break;
        }
      }
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.type === 'casing') {
        p.vy += 0.4;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += 0.3;

        if (p.y > this.canvas.height - 80) {
          p.y = this.canvas.height - 80;
          p.vy = -p.vy * 0.4;
          p.vx *= 0.7;
        }
      } else if (p.type === 'smoke') {
        p.x += p.vx;
        p.y += p.vy;
        p.radius += 8 * dt;
        p.alpha = p.life / p.maxLife;
      } else if (p.type === 'spark' || p.type === 'blood') {
        p.vy += 0.3;
        p.x += p.vx;
        p.y += p.vy;
      }
    }
  }

  updateExecutionEffects(dt) {
    for (let i = this.executionEffects.length - 1; i >= 0; i--) {
      const effect = this.executionEffects[i];
      effect.life -= dt;
      effect.split = Math.min(28, effect.split + 64 * dt);
      effect.rise += 36 * dt;
      if (effect.life <= 0) this.executionEffects.splice(i, 1);
    }
  }

  updateFinaleCinematic(dt) {
    this.finaleElapsed += dt;
    

    if (!this.dragon || !this.dragon.update) {
      debugWarn('Dragão não encontrado ou inválido durante cinemática, forçando spawn do Ghidorah');
      this.cinematicActive = false;
      this.dragon = null;
      this.spawnGhidorahBoss();
      return;
    }
    

    if (!this.boss) {
      debugWarn('Boss não encontrado durante cinemática, forçando spawn do Ghidorah');
      this.cinematicActive = false;
      this.dragon = null;
      this.spawnGhidorahBoss();
      return;
    }
    
    try {
      if (this.dragon && this.dragon.state !== 'DONE') {
        this.dragon.update(dt, this);
      }
    } catch (error) {
      debugError('Falha na cinemática do dragão:', error);
      this.cinematicActive = false;
      this.dragon = null;
      this.spawnGhidorahBoss();
      return;
    }

    if (this.state !== 'PLAYING') return;


    if (this.finaleElapsed >= 2.5 && (!this.boss || !this.boss.isGhidorah)) {
      debugLog('Timeout de segurança atingido, spawning Ghidorah');
      this.spawnGhidorahBoss();
      return;
    }


    if (!this.dragon || this.dragon.state === 'DONE') {
      if (this.boss && this.boss.isGhidorah) {
        debugLog('Cinemática completa, King Ghidorah está ativo');
        this.cinematicActive = false;
        return;
      } else {

        debugLog('Dragão terminou mas Ghidorah não foi spawnado, corrigindo...');
        this.spawnGhidorahBoss();
        return;
      }
    }
    this.cinematicFlash = Math.max(0, this.cinematicFlash - dt * 1.8);



    this.players.forEach(player => {
      player.isInvulnerable = true;
      player.vx = 0;
    });
    this.explosions.forEach(explosion => { explosion.life -= dt; });
    this.explosions = this.explosions.filter(explosion => explosion.life > 0);
    this.updateParticles(dt);
    if (this.particles.length > 140) this.particles.splice(0, this.particles.length - 140);
    if (this.floatingTexts.length > 24) this.floatingTexts.splice(0, this.floatingTexts.length - 24);
    this.updateExecutionEffects(dt);
    this.updateLightningEffects(dt);
    this.floatingTexts.forEach(text => {
      text.y -= 24 * dt;
      text.alpha -= 1.1 * dt;
    });
    this.floatingTexts = this.floatingTexts.filter(text => text.alpha > 0);

    if (this.boss) {
      const targetCameraX = Math.max(0, Math.min(
        this.map.width - this.canvas.width,
        this.boss.x + this.boss.width / 2 - this.canvas.width * 0.52
      ));
      this.camera.x += (targetCameraX - this.camera.x) * Math.min(1, dt * 4);
      this.camera.y = 0;
    }
    this.updateHUD();
  }

  updateLightningEffects(dt) {
    for (let i = this.lightningEffects.length - 1; i >= 0; i--) {
      const bolt = this.lightningEffects[i];
      bolt.life -= dt;
      if (bolt.life <= 0) this.lightningEffects.splice(i, 1);
    }
  }

  updateCamera(dt) {
    if (this.isBossRush) {
      this.camera.x = 0;
      this.camera.y = 0;
      if (this.shakeDuration > 0) {
        this.shakeDuration = Math.max(0, this.shakeDuration - dt);
      }
      return;
    }

    const activeTargets = this.players
      .filter(p => !p.isDead)
      .map(p => (p.inSlug && p.slugRef && !p.slugRef.destroyed) ? p.slugRef : p);
    
    let avgX = 0;
    let avgFacing = 1;
    if (activeTargets.length > 0) {
      avgX = activeTargets.reduce((sum, t) => sum + t.x, 0) / activeTargets.length;
      avgFacing = activeTargets.reduce((sum, t) => sum + (t.facing || 1), 0) / activeTargets.length;
    } else if (this.player) {
      avgX = this.player.x;
      avgFacing = this.player.facing || 1;
    }

    // Subtle smooth lookahead in facing direction so upcoming threats are always readable
    const desiredLookAhead = (this.boss && !this.boss.isDead) ? 0 : Math.sign(avgFacing) * 44;
    const lookSmooth = 1 - Math.exp(-3.5 * dt);
    this.cameraLookAhead += (desiredLookAhead - this.cameraLookAhead) * lookSmooth;

    let targetX = avgX + this.cameraLookAhead - this.canvas.width * 0.35;
    const maxCamX = Math.max(0, this.map.width - this.canvas.width);


    if (this.boss && !this.boss.isDead) {
      let arenaMinX = 0;
      if (this.boss.isVenom) arenaMinX = Math.min(maxCamX, 1460);
      else if (this.boss.isDoctorDoom) arenaMinX = Math.min(maxCamX, 3820);
      else if (this.boss.isAnalfabetus) arenaMinX = Math.min(maxCamX, 6220);
      else if (this.boss.isKingKong) arenaMinX = Math.min(maxCamX, (this.map.finalBossSpawn ? this.map.finalBossSpawn.triggerX - 80 : 6400));
      else arenaMinX = Math.min(maxCamX, (this.map.bossSpawn ? this.map.bossSpawn.triggerX - 80 : 3800));
      targetX = Math.max(arenaMinX, Math.min(maxCamX, targetX));
    } else {
      targetX = Math.max(0, Math.min(maxCamX, targetX));
    }

    // Frame-rate independent exponential damping for silky smooth camera tracking
    const camSmooth = 1 - Math.exp(-7.5 * dt);
    this.camera.x += (targetX - this.camera.x) * camSmooth;
    this.camera.y = 0;

    // Decay screen shake without corrupting camera.x
    if (this.shakeDuration > 0) {
      this.shakeDuration = Math.max(0, this.shakeDuration - dt);
    }
  }

  triggerScreenShake(power, duration) {
    if (duration <= 0) return;
    const scaledPower = this.reduceMotion ? power * 0.2 : power;
    const scaledDuration = this.reduceMotion ? duration * 0.5 : duration;
    this.shakePower = Math.max(this.shakePower * (this.shakeDuration > 0 ? 0.7 : 0), scaledPower);
    this.shakeDuration = Math.max(this.shakeDuration, scaledDuration);
    this.shakeMaxDuration = Math.max(this.shakeMaxDuration, this.shakeDuration);
  }


  resolveHorizontalCollision(ent) {
    this.map.platforms.forEach(p => {
      if (ent.x + ent.width > p.x && ent.x < p.x + p.width && ent.y + ent.height > p.y && ent.y < p.y + p.height) {
        if (p.isGround) {
          if (ent.vx > 0) ent.x = p.x - ent.width;
          else if (ent.vx < 0) ent.x = p.x + p.width;
          ent.vx = 0;
        }
      }
    });
  }

  resolveVerticalCollision(ent) {
    this.map.platforms.forEach(p => {
      if (ent.x + ent.width * 0.7 > p.x && ent.x + ent.width * 0.3 < p.x + p.width) {

        if (ent.y + ent.height >= p.y - 4 && ent.y + ent.height <= p.y + 20 && ent.vy >= 0) {
          ent.y = p.y - ent.height;
          ent.vy = 0;
          ent.onGround = true;
          if (p.moving && p.dx) ent.x += p.dx;
        }
      }
    });
  }


  spawnExplosion(x, y, radius = 40) {
    const maxExp = this.isMobile ? 8 : 12;
    if (this.explosions.length >= maxExp) {
      this.explosions.shift();
    }
    const blobs = [];
    const count = 3;
    for (let i = 0; i < count; i++) {
      blobs.push({
        x: (Math.random() - 0.5) * radius * 0.8,
        y: (Math.random() - 0.5) * radius * 0.8,
        r: radius * (0.4 + Math.random() * 0.4)
      });
    }
    this.explosions.push({
      x, y, radius,
      life: 0.45,
      maxLife: 0.45,
      blobs
    });
  }

  _pushParticleCapped(p) {
    const cap = this.isMobile ? 40 : 65;
    if (this.particles.length >= cap) {
      this.particles.shift();
    }
    this.particles.push(p);
  }

  spawnCasing(x, y, dir) {
    if (this.isMobile) return;
    this._pushParticleCapped({
      type: 'casing',
      x, y,
      vx: dir * (2 + Math.random() * 2),
      vy: -3 - Math.random() * 2,
      rotation: Math.random() * Math.PI,
      life: 1.2,
      maxLife: 1.2
    });
  }

  spawnSpark(x, y) {
    const n = this.isMobile ? 2 : 4;
    for (let i = 0; i < n; i++) {
      this._pushParticleCapped({
        type: 'spark',
        x, y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        life: 0.25,
        maxLife: 0.25
      });
    }
  }

  spawnSmoke(x, y, radius = 6) {
    this._pushParticleCapped({
      type: 'smoke',
      x, y,
      vx: (Math.random() - 0.5) * 1.5,
      vy: -1 - Math.random() * 1.5,
      radius,
      alpha: 1,
      life: 0.5,
      maxLife: 0.5
    });
  }

  spawnBlood(x, y) {
    const n = this.isMobile ? 2 : 5;
    for (let i = 0; i < n; i++) {
      this._pushParticleCapped({
        type: 'blood',
        x, y,
        vx: (Math.random() - 0.5) * 4,
        vy: -2 - Math.random() * 3,
        radius: 2 + Math.random() * 2,
        life: 0.4,
        maxLife: 0.4
      });
    }
  }

  spawnDust(x, y) {
    const n = this.isMobile ? 1 : 3;
    for (let i = 0; i < n; i++) {
      this.spawnSmoke(x + (Math.random() - 0.5) * 12, y - 2, 4);
    }
  }

  addExecutionSplit(enemy, direction) {
    this.executionEffects.push({
      x: enemy.x + enemy.width / 2,
      y: enemy.y + enemy.height / 2,
      width: enemy.width,
      height: enemy.height,
      biome: enemy.biome || 'tokyo',
      direction,
      split: 0,
      rise: 0,
      life: 0.6,
      maxLife: 0.6
    });
  }

  startDragonFinale(boss) {
    if (this.isBossRush) {
      if (this.boss === boss && !boss._rushHandled) {
        this.onBossDefeated('MECHAGODZILLA');
        this.advanceBossRush(boss);
      }
      return;
    }
    if (this.dragon || !boss) {
      debugWarn('startDragonFinale: dragão já existe ou boss é nulo');
      return;
    }
    
    debugLog('Iniciando cinemática do dragão...');
    this.bossStage = 'TRANSITION_TO_GHIDORAH';
    this.cinematicActive = true;
    this.finaleElapsed = 0;
    this.projectiles = [];
    this.players.forEach(player => {
      player.isInvulnerable = true;
      player.vx = 0;
    });



    this.scheduleGameTask(1.9, () => {
      if (
        this.state === 'PLAYING' &&
        this.bossStage === 'TRANSITION_TO_GHIDORAH' &&
        (!this.boss || !this.boss.isGhidorah)
      ) {
        this.spawnGhidorahBoss();
      }
    });
    
    try {
      this.dragon = new DragonCinematic(boss, this);
      debugLog('DragonCinematic criado com sucesso');
    } catch (error) {
      debugError('Erro ao criar DragonCinematic:', error);

      this.spawnGhidorahBoss();
    }
  }

  beginGhidorahTransition(defeatedBoss) {
    if (this.isBossRush) {
      if (this.boss === defeatedBoss && !defeatedBoss._rushHandled) {
        this.onBossDefeated('MECHAGODZILLA');
        this.advanceBossRush(defeatedBoss);
      }
      return;
    }
    if (this.bossStage !== 'MECHAGODZILLA' || this.state !== 'PLAYING') return;
    this.onBossDefeated('MECHAGODZILLA');



    this.bossStage = 'TRANSITION_TO_GHIDORAH';
    

    const hasDragonCinematic = this.dragon && this.dragon.state !== 'DONE';
    
    if (!hasDragonCinematic) {

      this.cinematicActive = false;
      this.dragon = null;
      if (this.boss === defeatedBoss) this.boss = null;
    } else {

      debugLog('Mantendo referência do boss para cinemática do dragão');
      if (this.boss === defeatedBoss) {
        this.boss.hiddenByDragon = true;
      }
    }
    
    this.projectiles = [];
    if (this.bossHud) this.bossHud.style.display = 'none';

    const x = defeatedBoss ? defeatedBoss.x + defeatedBoss.width / 2 : this.camera.x + this.canvas.width * 0.7;
    const y = defeatedBoss ? defeatedBoss.y + defeatedBoss.height / 2 : this.canvas.height * 0.45;
    this.triggerScreenShake(18, 0.45);
    this.cinematicFlash = 0.4;
    this.cinematicFlashColor = '#ff5500';
    this.addFloatingText(x, y - 120, '⚡ KING GHIDORAH SE APROXIMA! ⚡', '#ffd700', 17);
    audio.playBossWarning();
    audio.playGhidorahRoar();

    this.scheduleGameTask(0.85, () => {
      if (this.state !== 'PLAYING' || this.bossStage !== 'TRANSITION_TO_GHIDORAH') return;
      this.spawnGhidorahBoss();
    });
  }

  startGhidorahBossTransition() {
    this.cinematicActive = true;
    this.dragon = null;
    this.projectiles = [];
    this.lightningEffects = [];
    

    this.cinematicFlash = 0.6;
    this.cinematicFlashColor = '#ffd700';
    this.triggerScreenShake(20, 0.8);
    audio.playBossWarning();
    audio.playGhidorahRoar();
    audio.announce('ALERTA! KING GHIDORAH DESPERTOU');

    this.addFloatingText(this.camera.x + this.canvas.width / 2, 120, '⚡ ALERTA MÁXIMO! O DRAGÃO DOURADO RETORNA! ⚡', '#ffd700', 18);


    for (let i = 0; i < 6; i++) {
      this.scheduleGameTask(i * 0.18, () => {
        if (this.state !== 'PLAYING') return;
        const lx = this.camera.x + 80 + Math.random() * (this.canvas.width - 160);
        this.addLightningBolt(lx, 0, lx + (Math.random() - 0.5) * 80, 440);
        this.spawnExplosion(lx, 440, 30);
        audio.playExplosion(false);
      });
    }

    this.scheduleGameTask(1.4, () => {
      if (this.state === 'PLAYING') {
        this.spawnGhidorahBoss();
      }
    });
  }

  spawnGhidorahBoss() {

    if (this.boss && this.boss.isGhidorah) {
      debugLog('King Ghidorah já existe, pulando spawn');
      return;
    }

    debugLog('Spawning King Ghidorah Boss...');
    

    this.cinematicActive = false;
    this.dragon = null;
    this.finaleElapsed = 0;
    this.bossStage = 'GHIDORAH';
    

    this.players.forEach(player => {
      player.isInvulnerable = false;
    });


    const spawnX = Math.min(this.map.bossSpawn ? this.map.bossSpawn.x : 4600, this.camera.x + this.canvas.width * 0.72);
    const spawnY = this.map.bossSpawn ? this.map.bossSpawn.y : 220;
    this.boss = new KingGhidorahBoss(spawnX, spawnY);
    this.onBossSpawned(this.boss);
    

    if (this.bossHud) {
      this.bossHud.style.display = 'flex';
    }
    
    debugLog('King Ghidorah Boss spawned successfully at', spawnX, spawnY);
  }

  completeGhidorahBattle(ghidorah) {
    if (this.isBossRush) {
      if (this.boss !== ghidorah || ghidorah._rushHandled) return;
      this.onBossDefeated('GHIDORAH');
      this.advanceBossRush(ghidorah);
      return;
    }
    if (this.bossStage !== 'GHIDORAH') return;
    this.onBossDefeated('GHIDORAH');
    if (this.biomeGates) {
      ['tokyo', 'brazil', 'europe', 'egypt'].forEach(k => {
        if (this.biomeGates[k]) this.biomeGates[k].cleared = true;
      });
    }

    this.bossStage = 'KONG';
    audio.setBossMusic(false);
    this.reviveFallenPartner();
    this.scheduleGameTask(2.2, () => {
      if (this.state !== 'PLAYING') return;
      if (this.boss === ghidorah) this.boss = null;
      if (this.bossHud) this.bossHud.style.display = 'none';
      this.addFloatingText(this.camera.x + 480, 120, '🗽 AVANCE PARA NOVA YORK! A BATALHA FINAL COMEÇA! 🗽', '#00ffcc', 18);
      audio.announce('AVANCE PARA NOVA YORK! MISSÃO FINAL');
      if (typeof arcadeModes !== 'undefined') {
        arcadeModes.offerRogueliteCards(this, 'KING GHIDORAH DERROTADO! ESCOLHA 1 CARTA PARA NOVA YORK:');
      }
    });
  }

  completeKongBattle(kong) {
    if (this.isBossRush) {
      if (this.boss !== kong || kong._rushHandled) return;
      this.onBossDefeated('KONG');
      this.advanceBossRush(kong);
      return;
    }
    if (this.bossStage !== 'KONG') return;
    this.onBossDefeated('KONG');

    this.bossStage = 'COMPLETE';
    audio.setBossMusic(false);
    this.scheduleGameTask(2.8, () => {
      if (this.state === 'PLAYING' && this.boss === kong) {
        this.finishMissionWithCoupleCheck();
      }
    });
  }

  completeVenomBattle(venom) {
    if (this.isBossRush) {
      if (this.boss !== venom || venom._rushHandled) return;
      this.onBossDefeated('COCO');
      this.advanceBossRush(venom);
      return;
    }
    if (this.bossStage !== 'VENOM') return;
    this.onBossDefeated('COCO');
    this.bossStage = 'DOOM';
    audio.setBossMusic(false);
    this.reviveFallenPartner();
    this.scheduleGameTask(2.0, () => {
      if (this.state !== 'PLAYING') return;
      if (this.boss === venom) this.boss = null;
      if (this.bossHud) this.bossHud.style.display = 'none';
      this.addFloatingText(this.camera.x + 480, 120, '⚡ AVANCE PARA LATVÉRIA! DOCTOR DOOM AGUARDA! ⚡', '#34d399', 17);
      audio.announce('AVANCE PARA LATVÉRIA');
      if (typeof arcadeModes !== 'undefined') {
        arcadeModes.offerRogueliteCards(this, 'COCO RALADO DERROTADO! ESCOLHA 1 CARTA PARA LATVÉRIA:');
      }
    });
  }

  completeDoomBattle(doom) {
    if (this.isBossRush) {
      if (this.boss !== doom || doom._rushHandled) return;
      this.onBossDefeated('DOOM');
      this.advanceBossRush(doom);
      return;
    }
    if (this.bossStage !== 'DOOM') return;
    this.onBossDefeated('DOOM');
    this.bossStage = 'ANALFABETUS';
    audio.setBossMusic(false);
    this.reviveFallenPartner();
    this.scheduleGameTask(2.1, () => {
      if (this.state !== 'PLAYING') return;
      if (this.boss === doom) this.boss = null;
      if (this.bossHud) this.bossHud.style.display = 'none';
      this.addFloatingText(this.camera.x + 480, 120, '📚 AVANCE PARA A BIBLIOTECA! DERROTE A NÃO-ALFABETIZAÇÃO! 📚', '#fde047', 17);
      audio.announce('SETOR FINAL: BIBLIOTECA');
      if (typeof arcadeModes !== 'undefined') {
        arcadeModes.offerRogueliteCards(this, 'DOCTOR DOOM DERROTADO! ESCOLHA 1 CARTA PARA A BIBLIOTECA:');
      }
    });
  }

  completeAnalfabetusBattle(boss) {
    if (this.isBossRush) {
      if (this.boss !== boss || boss._rushHandled) return;
      this.onBossDefeated('ANALFABETUS');
      this.advanceBossRush(boss);
      return;
    }
    if (this.bossStage !== 'ANALFABETUS') return;
    this.onBossDefeated('ANALFABETUS');
    this.bossStage = 'COMPLETE';
    audio.setBossMusic(false);
    this.scheduleGameTask(2.6, () => {
      if (this.state === 'PLAYING' && this.boss === boss) {
        this.finishMissionWithCoupleCheck();
      }
    });
  }

  finishDragonFinale() {
    if (this.state === 'VICTORY') return;
    this.cinematicActive = false;
    this.lightningEffects = [];
    this.finishMissionWithCoupleCheck();
  }

  triggerDragonClawStrike(boss) {
    if (!boss) return;
    const x = boss.x + boss.width * 0.62;
    const y = boss.y + boss.height * 0.42;
    this.triggerScreenShake(21, 0.48);
    this.cinematicFlash = Math.max(this.cinematicFlash, 0.42);
    this.cinematicFlashColor = '#fff0a8';
    audio.playExplosion(true);
    audio.playMechaRoar();
    this.addFloatingText(x, y - 110, '💥 RASANTE DAS TRÊS CABEÇAS! 💥', '#ffe066', 15);



    for (let i = 0; i < 7; i++) {
      const angle = -2.7 + i * 0.24;
      const reach = 90 + i * 20;
      const ex = x + Math.cos(angle) * reach;
      const ey = y + Math.sin(angle) * reach * 0.52;
      this.spawnExplosion(ex, ey, 24 + Math.random() * 20);
      this.addLightningBolt(x, y - 28, ex, ey);
    }
    for (let i = 0; i < 32; i++) {
      this.particles.push({
        type: 'spark', x, y,
        vx: (Math.random() - 0.5) * 22,
        vy: -Math.random() * 14 + (Math.random() - 0.5) * 6,
        life: 0.52, maxLife: 0.52
      });
    }
    boss.cinematicTilt = (boss.facing || -1) * 0.3;
    boss.cinematicOpacity = 0.72;
  }

  triggerDragonAftershock(x, y, pulse) {
    const radius = 170 + pulse * 85;
    this.triggerScreenShake(14 + pulse * 3, 0.3);
    this.cinematicFlash = Math.max(this.cinematicFlash, 0.2 + pulse * 0.035);
    this.cinematicFlashColor = '#9ef4ff';
    audio.playExplosion(false);

    for (let i = 0; i < 5 + pulse; i++) {
      const angle = (Math.PI * 2 * i) / (5 + pulse) + pulse * 0.38;
      const ex = x + Math.cos(angle) * radius;
      const ey = y + Math.sin(angle) * radius * 0.46;
      this.spawnExplosion(ex, ey, 22 + pulse * 7);
      this.addLightningBolt(x, y - 38, ex, ey);
    }
  }

  triggerDragonImpact(x, y, radius) {
    this.triggerScreenShake(30, 0.9);
    this.cinematicFlash = 0.72;
    this.cinematicFlashColor = '#d7fbff';
    audio.playExplosion(true);
    audio.playMechaRoar();
    this.addFloatingText(this.camera.x + this.canvas.width / 2, 105, '⚡ DRAGON STORM — APOCALYPSE AOE! ⚡', '#f8e16c', 16);



    this.enemies.forEach(enemy => {
      if (Math.hypot((enemy.x + enemy.width / 2) - x, (enemy.y + enemy.height / 2) - y) <= radius) {
        enemy.takeDamage(9999, 0, this);
      }
    });
    this.projectiles = this.projectiles.filter(projectile => projectile.isPlayer);

    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const distance = 90 + Math.random() * radius * 0.6;
      const ex = x + Math.cos(angle) * distance;
      const ey = y + Math.sin(angle) * distance * 0.42;
      this.spawnExplosion(ex, ey, 35 + Math.random() * 35);
      this.addLightningBolt(x, y - 45, ex, ey);
    }
    for (let i = 0; i < 38; i++) {
      this.particles.push({
        type: 'spark', x, y,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 20,
        life: 0.65, maxLife: 0.65
      });
    }
  }

  addLightningBolt(startX, startY, endX, endY) {
    const points = [{ x: startX, y: startY }];
    const segments = 7;
    for (let i = 1; i < segments; i++) {
      const progress = i / segments;
      points.push({
        x: startX + (endX - startX) * progress + (Math.random() - 0.5) * 55,
        y: startY + (endY - startY) * progress + (Math.random() - 0.5) * 38
      });
    }
    points.push({ x: endX, y: endY });
    this.lightningEffects.push({ points, life: 0.48, maxLife: 0.48 });
  }

  addFloatingText(x, y, text, color = '#ffee00', size = 11) {
    if (this.floatingTexts.length >= 10) {
      this.floatingTexts.shift();
    }
    this.floatingTexts.push({ x, y, text, color, size, alpha: 1.0 });
  }

  updateOrbitalStrikes(dt) {
    if (!this.orbitalStrikes || this.orbitalStrikes.length === 0) return;
    const groundY = this.canvas.height - 80;

    for (let s = this.orbitalStrikes.length - 1; s >= 0; s--) {
      const strike = this.orbitalStrikes[s];
      let anyAlive = false;

      for (let b = 0; b < strike.beams.length; b++) {
        const beam = strike.beams[b];
        if (beam.delay > 0) {
          beam.delay -= dt;
          anyAlive = true;
          continue;
        }
        beam.activeTime += dt;
        if (beam.activeTime <= beam.duration) {
          anyAlive = true;
          if (!beam.hitApplied) {
            beam.hitApplied = true;
            this.triggerScreenShake(7, 0.14);
            this.spawnSpark(beam.x, groundY - 8);

            // Vaporize enemy projectiles inside beam column
            for (let pi = this.projectiles.length - 1; pi >= 0; pi--) {
              const pr = this.projectiles[pi];
              if (!pr.isPlayer && Math.abs(pr.x - beam.x) < 52) {
                this.projectiles.splice(pi, 1);
              }
            }

            // Heavy AOE damage to all enemies in column
            for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
              const en = this.enemies[ei];
              const ecx = en.x + en.width * 0.5;
              if (Math.abs(ecx - beam.x) <= 56 + en.width * 0.5) {
                let orbDmg = 520;
                if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
                  const prk = arcadeModes.applyDamagePerks(this, orbDmg, false);
                  orbDmg = prk.damage;
                } else if (this.isBossRush) {
                  orbDmg = Math.round(orbDmg * 1.5);
                }
                en.takeDamage(orbDmg, 0, this);
              }
            }

            // Heavy damage to active Boss
            if (this.boss && !this.boss.isDead) {
              if (beam.x >= this.boss.x - 44 && beam.x <= this.boss.x + this.boss.width + 44) {
                let orbBossDmg = this.boss.isAnalfabetus ? 340 : 380;
                if (typeof arcadeModes !== 'undefined' && arcadeModes.applyDamagePerks) {
                  const prk = arcadeModes.applyDamagePerks(this, orbBossDmg, true);
                  orbBossDmg = prk.damage;
                  if (prk.isCrit) this.addFloatingText(beam.x, this.boss.y - 14, `💥 CRIT ${orbBossDmg}!`, '#fde047', 12);
                } else if (this.isBossRush) {
                  orbBossDmg = Math.round(orbBossDmg * 1.5);
                }
                if (this.boss.isAnalfabetus) {
                  this.boss.takeDamage(orbBossDmg, this, true);
                } else {
                  this.boss.takeDamage(orbBossDmg, this);
                }
              }
            }
          }
        }
      }

      if (!anyAlive) {
        this.orbitalStrikes.splice(s, 1);
      }
    }
  }

  getClosestEnemy(x, y) {
    let closest = null;
    let minDist = 600;
    this.enemies.forEach(e => {
      const d = Math.hypot((e.x + e.width / 2) - x, (e.y + e.height / 2) - y);
      if (d < minDist) {
        minDist = d;
        closest = e;
      }
    });
    if (!closest && this.boss && !this.boss.isDead) {
      closest = this.boss;
    }
    return closest;
  }


  updateHUD() {
    const hs = this._hudState || (this._hudState = {});
    const setText = (el, key, val) => {
      if (el && hs[key] !== val) {
        hs[key] = val;
        el.textContent = val;
      }
    };
    const setStyle = (el, prop, key, val) => {
      if (el && hs[key] !== val) {
        hs[key] = val;
        el.style[prop] = val;
      }
    };
    const weaponIconFor = (w) => w === 'SWORD' ? '⚔️' : (w === 'SNIPER' ? '🎯' : (w === 'AXE' ? '🪓' : (w === 'BOW' ? '🏹' : w[0])));

    const p1 = this.players[0] || this.player;
    const totalScore = this.players.reduce((sum, pl) => sum + (pl.score || 0), 0);
    const liveBest = Math.max(this._currentMapHighScore || 0, totalScore);
    setText(this.hudScore, 'totalScore', String(totalScore).padStart(6, '0'));
    setText(this.hudHighScore, 'hiScore', `REC ${String(liveBest).padStart(6, '0')}`);
    const timerEl = this._hudTimerEl || (this._hudTimerEl = document.getElementById('hud-run-timer'));
    if (timerEl && typeof arcadeModes !== 'undefined') {
      const tStr = arcadeModes.formatTime(this.runElapsed || 0);
      const label = this.isBossRush
        ? `🔥 BOSS ${Math.min(6, (this.bossRushIndex || 0) + 1)}/6 · ⏱️ ${tStr}`
        : `⏱️ ${tStr}`;
      setText(timerEl, 'runTimer', label);
    }
    if (this.hudCombo) {
      const showCombo = this.comboCount >= 3;
      setStyle(this.hudCombo, 'display', 'comboDisp', showCombo ? 'inline-block' : 'none');
      if (showCombo) {
        setText(this.hudCombo, 'comboTxt', `🔥 ${this.comboCount} HIT · x${this.comboMultiplier}`);
      }
    }

    const weaponPt = (w) => ({
      SWORD: 'ESPADA', AXE: 'MACHADO', SNIPER: 'RIFLE', BOW: 'ARCO',
      HMG: 'METRALH.', SHOTGUN: 'ESCOPETA', ROCKET: 'BAZUCA',
      FLAME: 'CHAMAS', LASER: 'LASER', PISTOL: 'PISTOLA'
    }[w] || w);

    if (p1) {
      const hpPct1 = `${Math.round(Math.max(0, Math.min(100, (p1.hp / p1.maxHp) * 100)) * 10) / 10}%`;
      setStyle(this.hudHpFill, 'width', 'p1Hp', hpPct1);
      setText(this.hudWeaponName, 'p1Wep', weaponPt(p1.weapon));
      setText(this.hudWeaponAmmo, 'p1Ammo', p1.ammo === Infinity ? '∞' : String(p1.ammo));
      setText(this.hudWeaponIcon, 'p1Icon', weaponIconFor(p1.weapon));
      setText(this.hudGrenades, 'p1Gren', `x${p1.grenades}`);
      const curLives1 = Math.max(0, p1.lives);
      if (this._lastP1Lives !== curLives1) {
        this._lastP1Lives = curLives1;
        this.hudLivesContainer.innerHTML = '';
        for (let i = 0; i < curLives1; i++) {
          const lifeIcon = document.createElement('span');
          lifeIcon.className = 'life-icon';
          this.hudLivesContainer.appendChild(lifeIcon);
        }
      }

      if (this.hudSkillsBar) {
        const isClaudio = p1.characterId === 'claudio';
        const isClassic = p1.skin === 'classic';
        const s1Cd = isClaudio ? (p1.grenades > 0 ? 0 : 99) : Math.ceil(p1.studentCooldown || 0);
        const s2Cd = isClaudio
          ? (isClassic ? Math.ceil(p1.meleeTimer || 0) : Math.ceil(p1.cloneCooldown || 0))
          : Math.ceil(p1.shootCooldown || 0);
        const s3Cd = isClaudio ? Math.ceil(p1.petCooldown || 0) : Math.ceil(p1.orbitalCooldown || 0);
        const sDashCd = Math.ceil(p1.dashCooldown || 0);
        const keySig = `${p1.characterId}|${p1.skin || 'default'}|${s1Cd}|${s2Cd}|${s3Cd}|${sDashCd}`;
        if (hs.skillsSig !== keySig) {
          hs.skillsSig = keySig;
          const chips = isClaudio
            ? (isClassic
              ? [
                  { k: 'L', ico: '🔥', cd: s1Cd, lbl: s1Cd === 0 ? 'OK' : '0' },
                  { k: 'R', ico: '⚡', cd: s2Cd, lbl: s2Cd > 0 ? `${s2Cd}s` : 'OK' },
                  { k: 'Ç', ico: '🐾', cd: s3Cd, lbl: s3Cd > 0 ? `${s3Cd}s` : 'OK' }
                ]
              : [
                  { k: 'L', ico: '🌀', cd: s1Cd, lbl: s1Cd === 0 ? 'OK' : '0' },
                  { k: 'R', ico: '👻', cd: s2Cd, lbl: s2Cd > 0 ? `${s2Cd}s` : 'OK' },
                  { k: 'Ç', ico: '🐾', cd: s3Cd, lbl: s3Cd > 0 ? `${s3Cd}s` : 'OK' }
                ])
            : (isClassic
              ? [
                  { k: 'L', ico: '🎓', cd: s1Cd, lbl: s1Cd > 0 ? `${s1Cd}s` : 'OK' },
                  { k: 'R', ico: '🏹', cd: s2Cd, lbl: s2Cd > 0 ? `${s2Cd}s` : 'OK' },
                  { k: 'Ç', ico: '🛰️', cd: s3Cd, lbl: s3Cd > 0 ? `${s3Cd}s` : 'OK' }
                ]
              : [
                  { k: 'L', ico: '🎓', cd: s1Cd, lbl: s1Cd > 0 ? `${s1Cd}s` : 'OK' },
                  { k: 'R', ico: '🎯', cd: s2Cd, lbl: s2Cd > 0 ? `${s2Cd}s` : 'OK' },
                  { k: 'Ç', ico: '🛰️', cd: s3Cd, lbl: s3Cd > 0 ? `${s3Cd}s` : 'OK' }
                ]);
          chips.push({ k: '⇧', ico: '💨', cd: sDashCd, lbl: sDashCd > 0 ? `${sDashCd}s` : 'OK' });
          this.hudSkillsBar.innerHTML = chips.map(c =>
            `<span class="skill-chip ${c.cd > 0 ? 'on-cd' : 'ready'}"><b>${c.k}</b> ${c.ico} <em>${c.lbl}</em></span>`
          ).join('');
        }
      }

      if (this.touchEnterBtn) {
        const nearSlug = !p1.isDead && (p1.inSlug || this.slugs.some(s =>
          s && !s.destroyed && !s.isOccupied &&
          Math.hypot((s.x + s.width / 2) - (p1.x + p1.width / 2), (s.y + s.height / 2) - (p1.y + p1.height / 2)) < 95
        ));
        if (hs.nearSlug !== nearSlug) {
          hs.nearSlug = nearSlug;
          this.touchEnterBtn.classList.toggle('slug-ready', nearSlug);
        }
      }
    }

    if (this.gameMode === '2P' && this.players[1]) {
      const p2 = this.players[1];
      const hpPct2 = `${Math.round(Math.max(0, Math.min(100, (p2.hp / p2.maxHp) * 100)) * 10) / 10}%`;
      setStyle(this.hudP2HpFill, 'width', 'p2Hp', hpPct2);
      setText(this.hudP2WeaponName, 'p2Wep', weaponPt(p2.weapon));
      setText(this.hudP2WeaponAmmo, 'p2Ammo', p2.ammo === Infinity ? '∞' : String(p2.ammo));
      setText(this.hudP2WeaponIcon, 'p2Icon', weaponIconFor(p2.weapon));
      setText(this.hudP2Grenades, 'p2Gren', `x${p2.grenades}`);
      if (this.hudP2LivesContainer) {
        const curLives2 = Math.max(0, p2.lives);
        if (this._lastP2Lives !== curLives2) {
          this._lastP2Lives = curLives2;
          this.hudP2LivesContainer.innerHTML = '';
          for (let i = 0; i < curLives2; i++) {
            const lifeIcon = document.createElement('span');
            lifeIcon.className = 'life-icon';
            this.hudP2LivesContainer.appendChild(lifeIcon);
          }
        }
      }
    }

    const pInSlug = this.players.find(p => p.inSlug && p.slugRef);
    if (pInSlug && pInSlug.slugRef) {
      setStyle(this.slugHud, 'display', 'slugDisp', 'flex');
      setText(this.slugCannonCount, 'slugTxt', `HP: ${pInSlug.slugRef.hp} | CANNON: x${pInSlug.slugRef.cannons}`);
    } else {
      setStyle(this.slugHud, 'display', 'slugDisp', 'none');
    }

    if (this.boss && !this.boss.isDead) {
      setStyle(this.bossHud, 'display', 'bossDisp', 'flex');
      const bossHpPct = `${Math.round(Math.max(0, Math.min(100, (this.boss.hp / this.boss.maxHp) * 100)) * 10) / 10}%`;
      setStyle(this.bossHpFill, 'width', 'bossHp', bossHpPct);

      let bTitle = '⚠️ APEX TITAN: MECHAGODZILLA ⚠️';
      let bBg = 'linear-gradient(90deg, #ff0033, #ff6600, #ffee00)';
      let bShadow = '0 0 12px #ff0033';
      let bLabels = ['SISTEMAS ONLINE', 'PROTOCOLO DE CAÇA', 'NÚCLEO EM FUSÃO'];

      if (this.boss.isVenom) {
        bTitle = '🥥 FERA TROPICAL: COCO RALADO 🥥';
        bBg = 'linear-gradient(90deg, #78350f, #d97706, #fef3c7)';
        bShadow = '0 0 15px #f59e0b';
        bLabels = this.boss.phaseLabels || ['COCO FRESCO FEROZ', 'CHUVA DE COCO RALADO', 'COCO PODRE DECOMPOSTO'];
      } else if (this.boss.isDoctorDoom) {
        bTitle = '⚡ SOBERANO DE LATVÉRIA: DOCTOR DOOM ⚡';
        bBg = 'linear-gradient(90deg, #065f46, #10b981, #22ff66)';
        bShadow = '0 0 16px #22ff66';
        bLabels = this.boss.phaseLabels || ['SOBERANO DE LATVÉRIA', 'FÚRIA ARCANA', 'PODER ABSOLUTO DE DOOM'];
      } else if (this.boss.isAnalfabetus) {
        bTitle = '❌ BOSS FINAL: ANALFABETUS (NÃO-ALFABETIZAÇÃO) ❌';
        bBg = 'linear-gradient(90deg, #9f1239, #f43f5e, #fde047)';
        bShadow = '0 0 18px #f43f5e';
        bLabels = this.boss.phaseLabels || ['BORRÃO DE TINTA', 'CHUVA DE RASURAS', 'APAGÃO DO CONHECIMENTO'];
      } else if (this.boss.isKingKong) {
        bTitle = '👑 TITÃ SUPREMO: KING KONG 👑';
        bBg = 'linear-gradient(90deg, #ff2200, #ff7700, #ffcc00)';
        bShadow = '0 0 16px #ff4400';
        bLabels = this.boss.phaseLabels || ['FÚRIA URBANA', 'DESTRUIÇÃO TOTAL', 'APOCALIPSE PRIMORDIAL'];
      } else if (this.boss.isGhidorah) {
        bTitle = '👑 TITÃ ANCESTRAL: KING GHIDORAH 👑';
        bBg = 'linear-gradient(90deg, #ffd700, #ff9900, #fff580)';
        bShadow = '0 0 15px #ffd700';
        bLabels = this.boss.phaseLabels || ['TEMPESTADE DOURADA', 'SOBRECARGA GRAVITACIONAL', 'APOCALIPSE ANCESTRAL'];
      }

      setText(this.bossTitle, 'bossTitle', bTitle);
      setStyle(this.bossHpFill, 'background', 'bossBg', bBg);
      setStyle(this.bossHpFill, 'boxShadow', 'bossShadow', bShadow);
      setText(this.bossPhase, 'bossPhase', `FASE ${this.boss.phase} · ${bLabels[this.boss.phase - 1] || 'BATALHA FINAL'}`);
    } else {
      setStyle(this.bossHud, 'display', 'bossDisp', 'none');
    }
  }


  gameOver() {
    this.state = 'GAMEOVER';
    this.isPaused = false;
    if (this.pauseBtn) this.pauseBtn.style.display = 'none';
    this.clearAllTimers();
    audio.stopBGM();
    audio.announce('FIM DE JOGO');
    const totalScore = this.players.reduce((sum, p) => sum + (p.score || 0), 0);
    const { best, isNew } = this.saveHighScore(this.isBossRush ? 'boss_rush' : this.selectedMap, totalScore);
    this._currentMapHighScore = best;
    document.getElementById('final-score-gameover').textContent = String(totalScore).padStart(6, '0');
    const hiEl = document.getElementById('highscore-gameover');
    const earnedCoins = (typeof progression !== 'undefined') ? progression.runCoins : 0;
    const totalCoins = (typeof progression !== 'undefined') ? progression.getCoins() : 0;
    const rankGoEl = document.getElementById('rank-badge-gameover');
    if (rankGoEl && typeof arcadeModes !== 'undefined') {
      const rk = arcadeModes.computeRank({
        deaths: this.runDeaths || 1,
        maxCombo: this.maxCombo || 0,
        timeSec: this.runElapsed || 0,
        difficulty: this.difficulty,
        isBossRush: Boolean(this.isBossRush),
        isVictory: false
      });
      rankGoEl.textContent = `NOTA ${rk.grade} · ${rk.label} · ⏱️ ${arcadeModes.formatTime(this.runElapsed || 0)}`;
      rankGoEl.style.color = rk.color;
    }
    if (hiEl) {
      hiEl.textContent = (isNew
        ? `🏆 NOVO RECORDE: ${String(best).padStart(6, '0')}! · COMBO ${this.maxCombo}`
        : `RECORDE: ${String(best).padStart(6, '0')} · COMBO ${this.maxCombo}`) + ` · +${earnedCoins} 🪙 (TOTAL: ${totalCoins})`;
    }
    const cpBtn = document.getElementById('btn-continue-checkpoint');
    if (cpBtn) {
      cpBtn.style.display = (!this.isBossRush && this.checkpoint && this.checkpoint.mapId === this.selectedMap) ? 'inline-block' : 'none';
    }
    document.getElementById('gameover-screen').style.display = 'flex';
  }

  missionComplete() {
    this.state = 'VICTORY';
    this.isPaused = false;
    this.checkpoint = null;
    if (this.pauseBtn) this.pauseBtn.style.display = 'none';
    this.clearAllTimers();
    audio.stopBGM();
    audio.playMissionComplete();
    audio.announce('MISSÃO CONCLUÍDA');
    const totalScore = this.players.reduce((sum, p) => sum + (p.score || 0), 0);
    const { best, isNew } = this.saveHighScore(this.isBossRush ? 'boss_rush' : this.selectedMap, totalScore);
    this._currentMapHighScore = best;
    document.getElementById('final-score-victory').textContent = String(totalScore).padStart(6, '0');
    if (typeof progression !== 'undefined') {
      const mult = this.getDifficultyModifiers().scoreMult;
      if (this.isBossRush) {
        if (progression.addCoins) progression.addCoins(Math.round(100 * mult));
      } else if (progression.recordMapCleared) {
        progression.recordMapCleared(this.selectedMap, mult);
      }
    }
    const rankVicEl = document.getElementById('rank-badge-victory');
    if (rankVicEl && typeof arcadeModes !== 'undefined') {
      const rk = arcadeModes.computeRank({
        deaths: this.runDeaths || 0,
        maxCombo: this.maxCombo || 0,
        timeSec: this.runElapsed || 0,
        difficulty: this.difficulty,
        isBossRush: Boolean(this.isBossRush),
        isVictory: true
      });
      rankVicEl.textContent = `🏆 NOTA ${rk.grade} — ${rk.label} · ⏱️ ${arcadeModes.formatTime(this.runElapsed || 0)}`;
      rankVicEl.style.color = rk.color;
    }
    const hiEl = document.getElementById('highscore-victory');
    const earnedCoins = (typeof progression !== 'undefined') ? progression.runCoins : 0;
    const totalCoins = (typeof progression !== 'undefined') ? progression.getCoins() : 0;
    if (hiEl) {
      hiEl.textContent = (isNew
        ? `🏆 NOVO RECORDE: ${String(best).padStart(6, '0')}! · COMBO ${this.maxCombo}`
        : `RECORDE: ${String(best).padStart(6, '0')} · COMBO ${this.maxCombo}`) + ` · +${earnedCoins} 🪙 (TOTAL: ${totalCoins})`;
    }
    const sub = document.getElementById('victory-subtitle');
    const nextMapBtn = document.getElementById('btn-next-map');
    if (this.isBossRush) {
      if (sub) sub.textContent = 'TODOS OS 6 CHEFÕES DO BOSS RUSH FORAM DESTRUÍDOS EM SEQUÊNCIA! LENDA ABSOLUTA!';
      if (nextMapBtn) nextMapBtn.style.display = 'none';
    } else if (this.selectedMap === 2) {
      if (sub) sub.textContent = 'COCO RALADO, DOCTOR DOOM E A NÃO-ALFABETIZAÇÃO FORAM DERROTADOS! O CONHECIMENTO VENCEU!';
      if (nextMapBtn) nextMapBtn.style.display = 'none';
    } else {
      if (sub) sub.textContent = 'MECHAGODZILLA, KING GHIDORAH E KING KONG FORAM DERROTADOS! PRONTO PARA O MAPA 2?';
      if (nextMapBtn) nextMapBtn.style.display = 'inline-block';
    }
    document.getElementById('victory-screen').style.display = 'flex';
  }


  render(alpha = 1) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.state === 'START' || this.state === 'LOADING' || !this.map) {

      renderer.drawParallaxBackground(this.ctx, { x: (this.time * 20) % 900, y: 0 }, this.canvas.width, this.canvas.height, 4000, this.selectedMap);
      renderer.drawMenuEasterEggs(this.ctx, this.canvas.width, this.canvas.height, this.time);
      return;
    }

    // Smooth camera interpolation between simulation ticks + decoupled eased screen shake
    const interpX = this.prevCamera.x + (this.camera.x - this.prevCamera.x) * alpha;
    const interpY = this.prevCamera.y + (this.camera.y - this.prevCamera.y) * alpha;
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeDuration > 0 && this.shakeMaxDuration > 0) {
      const decay = Math.min(1, this.shakeDuration / this.shakeMaxDuration);
      const amp = this.shakePower * decay * decay;
      shakeX = (Math.random() - 0.5) * amp * 2;
      shakeY = (Math.random() - 0.5) * amp * 2;
    }
    this.renderCamera.x = interpX + shakeX;
    this.renderCamera.y = interpY + shakeY;
    const cam = this.renderCamera;

    renderer.drawParallaxBackground(this.ctx, cam, this.canvas.width, this.canvas.height, this.map.width, this.map.mapId || this.selectedMap);


    renderer.drawMapElements(this.ctx, cam, this.map);


    this.slugs.forEach(s => {
      if (!s.destroyed) renderer.drawSlug(this.ctx, cam, s, (s.driverCharacterId || 'claudio'));
    });


    this.pows.forEach(pow => {
      renderer.drawPOW(this.ctx, cam, pow);
    });


    this.enemies.forEach(e => {
      renderer.drawEnemy(this.ctx, cam, e);
    });



    renderer.drawExecutionEffects(this.ctx, cam, this.executionEffects);


    if (this.boss && !this.boss.hiddenByDragon) {
      renderer.drawBoss(this.ctx, cam, this.boss);
      if (!this.boss.isVenom && !this.boss.isDoctorDoom && !this.boss.isAnalfabetus && !this.boss.isGhidorah && !this.boss.isKingKong && renderer.drawBossTelegraphAlert) {
        renderer.drawBossTelegraphAlert(this.ctx, cam, this.boss);
      }
    }

    if (this.dragon && this.dragon.state !== 'DONE') {
      renderer.drawDragon(this.ctx, cam, this.dragon);
    }

    if (this.students && this.students.length > 0) {
      this.students.forEach(st => {
        if (!st.isDead) renderer.drawStudent(this.ctx, cam, st);
      });
    }

    if (this.windClones && this.windClones.length > 0) {
      this.windClones.forEach(wc => {
        if (!wc.isDead) {
          const owner = this.players[wc.ownerIndex] || this.player;
          renderer.drawWindClone(this.ctx, cam, wc, owner);
        }
      });
    }

    if (this.spiritSlashFlashes && this.spiritSlashFlashes.length > 0) {
      renderer.drawSpiritSlashFlashes(this.ctx, cam, this.spiritSlashFlashes);
    }

    this.players.forEach(p => {
      if (!p.inSlug && !p.isDead) {
        renderer.drawPlayer(this.ctx, cam, p);
      }
    });

    renderer.drawPickups(this.ctx, cam, this.pickups);


    renderer.drawProjectiles(this.ctx, cam, this.projectiles);

    if (this.orbitalStrikes && this.orbitalStrikes.length > 0) {
      renderer.drawOrbitalStrikes(this.ctx, cam, this.orbitalStrikes, this.canvas.height);
    }


    renderer.drawParticles(this.ctx, cam, this.particles);

    renderer.drawLightningEffects(this.ctx, cam, this.lightningEffects);


    renderer.drawExplosions(this.ctx, cam, this.explosions);

    if (!this.reduceMotion) {
      renderer.drawCinematicFlash(this.ctx, this.cinematicFlash, this.cinematicFlashColor);
    }


    renderer.drawFloatingTexts(this.ctx, cam, this.floatingTexts);
    if (this.bossIntro && this.bossIntro.drawVictoryQuip) {
      this.bossIntro.drawVictoryQuip(this.ctx);
    }
  }
}


window.addEventListener('DOMContentLoaded', () => {
  window.gameEngine = new Game();
  window.game = window.gameEngine;
});

