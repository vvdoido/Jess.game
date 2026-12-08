


class GameRenderer {
  constructor() {
    this.smokeParticles = [];
    this.time = 0;
    this.isMobile = (typeof window !== 'undefined') && (
      (window.matchMedia && window.matchMedia('(pointer: coarse), (max-width: 1024px)').matches) ||
      ('ontouchstart' in window)
    );
    this._bgCacheOrder = [];
    this._map1BossesRequested = false;
    this._map2BossesRequested = false;

    this.mapSectorKeys = {
      1: ['tokyo', 'brazil', 'europe', 'egypt', 'newyork'],
      2: ['symbiote_city', 'latveria', 'ruined_library']
    };

    const createLazySpriteSet = (basePath, keys) => {
      const set = { loaded: false, _requested: false, _images: [] };
      keys.forEach(k => {
        const img = new Image();
        img.decoding = 'async';
        set[k] = img;
        set._images.push({ key: k, img, src: `${basePath}/${k}.png` });
      });
      set._load = () => {
        if (set._requested) return;
        set._requested = true;
        let count = 0;
        const total = set._images.length;
        if (total === 0) {
          set.loaded = true;
          return;
        }
        const onDone = () => {
          count++;
          if (count >= total) set.loaded = true;
        };
        set._images.forEach(entry => {
          entry.img.onload = onDone;
          entry.img.onerror = onDone;
          entry.img.src = entry.src;
        });
      };
      return set;
    };

    this.mechaSprites = {
      idle: new Image(),
      walk1: new Image(),
      walk2: new Image(),
      stance: new Image(),
      aim: new Image(),
      laser: new Image(),
      loaded: false,
      _requested: false
    };

    this.ghidorahSprites = {
      roaring_stand: new Image(),
      fly_1: new Image(),
      fly_2: new Image(),
      fly_3: new Image(),
      front_glide: new Image(),
      walk_1: new Image(),
      walk_2: new Image(),
      gravity_beam: new Image(),
      swoop_1: new Image(),
      battle_pose: new Image(),
      ground_beam_1: new Image(),
      ground_beam_2: new Image(),
      ground_beam_3: new Image(),
      swoop_2: new Image(),
      hit_flip: new Image(),
      energy_burst: new Image(),
      tornado: new Image(),
      crouch_hurt: new Image(),
      dead: new Image(),
      ascend_blast: new Image(),
      loaded: false,
      _requested: false
    };

    this.kongSprites = {
      idle: [],
      walk: [],
      run: [],
      punch: [],
      slam: [],
      throw: [],
      roar: [],
      hurt: [],
      death: [],
      jump: [],
      grab: [],
      hang: [],
      climb: [],
      fall: [],
      boulder: new Image(),
      loaded: false,
      _requested: false
    };
    this._kongAnimations = {
      idle: 4,
      walk: 6,
      run: 3,
      punch: 4,
      slam: 3,
      throw: 3,
      roar: 4,
      hurt: 3,
      death: 3,
      jump: 4,
      grab: 3,
      hang: 3,
      climb: 3,
      fall: 4
    };
    Object.keys(this._kongAnimations).forEach(animName => {
      const frameCount = this._kongAnimations[animName];
      for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        img.decoding = 'async';
        this.kongSprites[animName].push(img);
      }
    });

    this.ambientParticles = [];
    for (let i = 0; i < 40; i++) {
      this.ambientParticles.push({
        x: Math.random() * 1000,
        y: Math.random() * 500,
        vx: 0.5 + Math.random() * 1.5,
        vy: 0.2 + Math.random() * 0.8,
        size: 2 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2
      });
    }

    // Core gameplay sprites (small footprint, needed immediately across both maps)
    this.claudioSprites = createLazySpriteSet('assets/claudio_sprites', ['idle', 'run1', 'run2', 'jump', 'slash1', 'slash2', 'tornado', 'crouch']);
    this.jessicaSprites = createLazySpriteSet('assets/jessica_sprites', ['idle', 'run1', 'run2', 'jump', 'shoot', 'snipe', 'aim_up', 'aim_up_shoot']);
    this.studentSprites = createLazySpriteSet('assets/students', ['leo_1', 'leo_2', 'bia_1', 'bia_2', 'gabi_1', 'gabi_2']);
    this.petSprites = createLazySpriteSet('assets/pets', ['persa_1', 'persa_2', 'poodle_1', 'poodle_2', 'laranja_1', 'laranja_2']);
    this.enemySprites = createLazySpriteSet('assets/enemies', [
      'soldier_1', 'soldier_2',
      'shield_1', 'shield_2',
      'rocket_1', 'rocket_2',
      'drone_1', 'drone_2',
      'beast_1', 'beast_2'
    ]);
    this.claudioSprites._load();
    this.jessicaSprites._load();
    this.studentSprites._load();
    this.petSprites._load();
    this.enemySprites._load();

    // Map 2 bosses (loaded on demand when Map 2 is selected/prepared)
    const cocoCounts = { idle: 4, walk: 7, run: 5, jump: 4, bite: 4, smash: 4, fall: 4, death: 5, rotten: 6 };
    const cocoKeys = [];
    Object.entries(cocoCounts).forEach(([k, n]) => {
      for (let i = 1; i <= n; i++) cocoKeys.push(`${k}_${i}`);
    });
    this.cocoSprites = createLazySpriteSet('assets/coco', cocoKeys);
    this.cocoCounts = cocoCounts;
    this.doomSprites = createLazySpriteSet('assets/doom', [
      'idle', 'walk1', 'walk2', 'walk3',
      'hover', 'fly_dash', 'dive',
      'beam_charge', 'beam_fire', 'beam',
      'lightning1', 'lightning2',
      'shield1', 'shield',
      'hurt', 'kneel', 'dead'
    ]);
    this.analfabetusSprites = createLazySpriteSet('assets/analfabetus', ['idle', 'idle2', 'attack', 'storm', 'hurt', 'dead']);

    this.stageBackgrounds = {};
    this._seamlessBgCache = {};
    this._seamlessRoadCache = {};
    this._bgSources = {
      map1_preview: 'assets/backgrounds/map1_preview.jpg',
      tokyo: 'assets/backgrounds/map1_tokyo.jpg',
      brazil: 'assets/backgrounds/map1_brazil.jpg',
      europe: 'assets/backgrounds/map1_europe.jpg',
      egypt: 'assets/backgrounds/map1_egypt.jpg',
      newyork: 'assets/backgrounds/map1_newyork.jpg',
      symbiote_city: 'assets/backgrounds/map2_beach.jpg',
      latveria: 'assets/backgrounds/map2_doom_future.jpg',
      ruined_library: 'assets/backgrounds/map2_library_hall.jpg'
    };
    Object.keys(this._bgSources).forEach(key => {
      const img = new Image();
      img.decoding = 'async';
      this.stageBackgrounds[key] = img;
    });
    // Load initial visible menu sectors first so startup doesn't choke mobile bandwidth
    ['tokyo', 'symbiote_city'].forEach(k => this.ensureSectorBackgroundImage(k));

    if (typeof window !== 'undefined') {
      if (!this.isMobile) {
        // Desktop has plenty of RAM/bandwidth: gently warm all backgrounds & bosses after first paint
        setTimeout(() => {
          Object.keys(this._bgSources).forEach(k => this.ensureSectorBackgroundImage(k));
          this.ensureMapBossSprites(1);
          this.ensureMapBossSprites(2);
        }, 900);
      }
    }

    this.stageVideos = {};
    window.setStageVideo = (sectorKey, videoUrl) => this.registerStageVideo(sectorKey, videoUrl);

    this.warzoneSmoke = [];
    for (let i = 0; i < 34; i++) {
      this.warzoneSmoke.push({
        slot: i % 3,
        seed: i * 1.37,
        phase: (i / 34)
      });
    }
    this.warzoneEmbers = [];
    for (let i = 0; i < 36; i++) {
      this.warzoneEmbers.push({
        xFrac: ((i * 73) % 100) / 100,
        yFrac: ((i * 41) % 100) / 100,
        speed: 0.14 + (i % 5) * 0.05,
        sway: 0.8 + (i % 4) * 0.45,
        size: (i % 3 === 0) ? 3 : 2
      });
    }
  }

  registerStageVideo(sectorKey, videoUrl) {
    if (!sectorKey || !videoUrl) return null;
    const vid = document.createElement('video');
    vid.src = videoUrl;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.play().catch(() => {});
    this.stageVideos[sectorKey] = vid;
    return vid;
  }

  ensureSectorBackgroundImage(key) {
    const img = this.stageBackgrounds && this.stageBackgrounds[key];
    if (!img) return null;
    if (!img.getAttribute('src') && this._bgSources && this._bgSources[key]) {
      img.src = this._bgSources[key];
    }
    return img;
  }

  ensureMapBossSprites(mapId) {
    if (mapId === 2) {
      if (this._map2BossesRequested) return;
      this._map2BossesRequested = true;
      if (this.cocoSprites && this.cocoSprites._load) this.cocoSprites._load();
      if (this.doomSprites && this.doomSprites._load) this.doomSprites._load();
      if (this.analfabetusSprites && this.analfabetusSprites._load) this.analfabetusSprites._load();
      return;
    }

    if (this._map1BossesRequested) return;
    this._map1BossesRequested = true;

    if (this.mechaSprites && !this.mechaSprites._requested) {
      this.mechaSprites._requested = true;
      const mechaFiles = {
        idle: 'assets/mecha_idle.png',
        walk1: 'assets/mecha_walk1.png',
        walk2: 'assets/mecha_walk2.png',
        stance: 'assets/mecha_stance.png',
        aim: 'assets/mecha_aim.png',
        laser: 'assets/mecha_laser.png'
      };
      let mCount = 0;
      const mKeys = Object.keys(mechaFiles);
      const onMechaDone = () => {
        mCount++;
        if (mCount >= mKeys.length) this.mechaSprites.loaded = true;
      };
      mKeys.forEach(k => {
        const img = this.mechaSprites[k];
        img.decoding = 'async';
        img.onload = onMechaDone;
        img.onerror = onMechaDone;
        img.src = mechaFiles[k];
      });
    }

    if (this.ghidorahSprites && !this.ghidorahSprites._requested) {
      this.ghidorahSprites._requested = true;
      const ghidorahKeys = Object.keys(this.ghidorahSprites).filter(k => k !== 'loaded' && k !== '_requested');
      let gCount = 0;
      const onGhidorahDone = () => {
        gCount++;
        if (gCount >= ghidorahKeys.length) this.ghidorahSprites.loaded = true;
      };
      ghidorahKeys.forEach(k => {
        const img = this.ghidorahSprites[k];
        img.decoding = 'async';
        img.onload = onGhidorahDone;
        img.onerror = onGhidorahDone;
        img.src = `assets/ghidorah/${k}.png`;
      });
    }

    if (this.kongSprites && !this.kongSprites._requested) {
      this.kongSprites._requested = true;
      const anims = this._kongAnimations || {};
      const totalKongFrames = Object.values(anims).reduce((a, b) => a + b, 0) + 1;
      let kCount = 0;
      const onKongDone = () => {
        kCount++;
        if (kCount >= totalKongFrames) this.kongSprites.loaded = true;
      };
      const bImg = this.kongSprites.boulder;
      if (bImg) {
        bImg.decoding = 'async';
        bImg.onload = onKongDone;
        bImg.onerror = onKongDone;
        bImg.src = 'assets/kong/boulder.png';
      } else {
        onKongDone();
      }
      Object.keys(anims).forEach(animName => {
        const arr = this.kongSprites[animName] || [];
        for (let i = 0; i < arr.length; i++) {
          const img = arr[i];
          img.onload = onKongDone;
          img.onerror = onKongDone;
          img.src = `assets/kong/${animName}_${i + 1}.png`;
        }
      });
    }
  }

  _internalBgHeight(targetH = 540) {
    return (this.isMobile && targetH >= 480) ? 360 : targetH;
  }

  isMapReady(mapId) {
    const sectors = this.mapSectorKeys[mapId === 2 ? 2 : 1] || [];
    const internalH = this._internalBgHeight(540);
    return sectors.every(k => Boolean(this._seamlessBgCache[`${k}_${internalH}`]));
  }

  evictUnusedMapCaches(activeMapId) {
    const keepSectors = new Set(this.mapSectorKeys[activeMapId === 2 ? 2 : 1] || []);
    Object.keys(this._seamlessBgCache).forEach(cacheKey => {
      const sepIdx = cacheKey.lastIndexOf('_');
      const sectorKey = sepIdx > 0 ? cacheKey.slice(0, sepIdx) : cacheKey;
      if (!keepSectors.has(sectorKey)) {
        const c = this._seamlessBgCache[cacheKey];
        if (c) {
          c.width = 1;
          c.height = 1;
        }
        delete this._seamlessBgCache[cacheKey];
      }
    });
    this._bgCacheOrder = this._bgCacheOrder.filter(k => Boolean(this._seamlessBgCache[k]));
  }

  async prepareForMap(mapId, onProgress = null) {
    const targetMap = mapId === 2 ? 2 : 1;
    const sectors = this.mapSectorKeys[targetMap] || [];
    this.evictUnusedMapCaches(targetMap);
    this.ensureMapBossSprites(targetMap);

    // Kick off downloads for all sectors of the selected map in parallel
    sectors.forEach(k => this.ensureSectorBackgroundImage(k));

    const nextFrame = () => new Promise(resolve => {
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => resolve());
      } else {
        setTimeout(resolve, 16);
      }
    });

    const waitImageReady = (img, timeoutMs = 2400) => new Promise(resolve => {
      if (!img) return resolve();
      if (img.complete && img.naturalWidth > 0) return resolve();
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, timeoutMs);
      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', finish, { once: true });
    });

    const internalH = this._internalBgHeight(540);
    for (let i = 0; i < sectors.length; i++) {
      const key = sectors[i];
      const cacheKey = `${key}_${internalH}`;
      if (!this._seamlessBgCache[cacheKey]) {
        const img = this.ensureSectorBackgroundImage(key);
        await waitImageReady(img);
        if (img && img.complete && img.naturalWidth > 0 && typeof img.decode === 'function') {
          try { await img.decode(); } catch (_) {}
        }
        await nextFrame();
        this._getSeamlessBgCanvas(key, 540);
      }
      if (typeof onProgress === 'function') {
        onProgress((i + 1) / sectors.length, key);
      }
    }

    // Warm decode on already-fetched hero sprites off the main thread
    const warmDecodeSet = (set) => {
      if (!set || !set._images) return;
      set._images.forEach(entry => {
        if (entry.img && entry.img.complete && entry.img.naturalWidth > 0 && typeof entry.img.decode === 'function') {
          entry.img.decode().catch(() => {});
        }
      });
    };
    warmDecodeSet(this.claudioSprites);
    warmDecodeSet(this.jessicaSprites);
    warmDecodeSet(this.enemySprites);
  }

  _getSeamlessBgCanvas(key, targetH = 540) {
    const internalH = this._internalBgHeight(targetH);
    const cacheKey = `${key}_${internalH}`;
    const cached = this._seamlessBgCache[cacheKey];
    if (cached) return cached;
    const img = this.ensureSectorBackgroundImage(key);
    if (!img || !img.complete || !img.naturalWidth) return null;

    const tileW = Math.round((img.naturalWidth / img.naturalHeight) * internalH);
    const off = document.createElement('canvas');
    off.width = tileW * 2;
    off.height = internalH;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;

    octx.drawImage(img, 0, 0, tileW, internalH);
    octx.save();
    octx.translate(tileW * 2, 0);
    octx.scale(-1, 1);
    octx.drawImage(img, 0, 0, tileW, internalH);
    octx.restore();

    const existingIdx = this._bgCacheOrder.indexOf(cacheKey);
    if (existingIdx !== -1) this._bgCacheOrder.splice(existingIdx, 1);
    this._bgCacheOrder.push(cacheKey);

    // Map 1 has 5 sectors and Map 2 has 3 sectors: cap >= 6 holds an entire map without mid-stage eviction!
    const maxCached = this.isMobile ? 6 : 12;
    while (this._bgCacheOrder.length > maxCached) {
      const evict = this._bgCacheOrder.shift();
      if (evict && evict !== cacheKey) {
        const oldCanvas = this._seamlessBgCache[evict];
        if (oldCanvas) {
          oldCanvas.width = 1;
          oldCanvas.height = 1;
        }
        delete this._seamlessBgCache[evict];
      }
    }
    this._seamlessBgCache[cacheKey] = off;
    return off;
  }

  update(dt) {
    this.time += dt;


    this.ambientParticles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += 0.05;
      if (p.x > 1000) p.x = -20;
      if (p.y > 540) p.y = -10;
    });
  }


  drawOdysseusCover(ctx, canvasWidth, canvasHeight, time) {
    const coverX = canvasWidth * 0.77;
    const coverY = canvasHeight * 0.57 + Math.sin(time * 1.3) * 4;
    const drawTrooper = (x, y, scale, color, pose) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#101827';
      ctx.lineWidth = 3;
      ctx.fillRect(-10, -5, 20, 31);
      ctx.beginPath();
      ctx.arc(0, -16, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2b38d';
      ctx.fillRect(-6, -21, 12, 8);
      ctx.strokeStyle = '#c7efff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, 25);
      ctx.lineTo(-14 - pose, 46);
      ctx.moveTo(8, 25);
      ctx.lineTo(15 + pose, 46);
      ctx.moveTo(-9, 2);
      ctx.lineTo(-21, 14 + pose);
      ctx.moveTo(9, 2);
      ctx.lineTo(24, -7 + pose);
      ctx.stroke();
      ctx.restore();
    };

    ctx.save();
    ctx.globalAlpha = 0.96;
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(coverX, coverY, 12, coverX, coverY, 260);
    glow.addColorStop(0, 'rgba(255, 175, 65, 0.42)');
    glow.addColorStop(0.54, 'rgba(63, 173, 255, 0.16)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(coverX - 270, coverY - 245, 540, 490);
    ctx.globalCompositeOperation = 'source-over';



    drawTrooper(coverX - 150, coverY + 53, 0.8, '#24567a', Math.sin(time * 2.1) * 3);
    drawTrooper(coverX - 80, coverY + 26, 0.98, '#61417c', Math.sin(time * 2.1 + 1) * 3);
    drawTrooper(coverX + 100, coverY + 35, 0.92, '#2d6a62', Math.sin(time * 2.1 + 2) * 3);
    drawTrooper(coverX + 160, coverY + 64, 0.76, '#7b3b35', Math.sin(time * 2.1 + 3) * 3);



    ctx.save();
    ctx.translate(coverX, coverY);
    const shieldPulse = Math.sin(time * 3) * 0.08;
    ctx.strokeStyle = '#e7c158';
    ctx.lineWidth = 8;
    ctx.shadowColor = '#ffba43';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(42, -122);
    ctx.lineTo(42, 128);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#9e332f';
    ctx.strokeStyle = '#ffd36f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-35, 27, 42 + shieldPulse * 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffe9a5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-35, 27, 21, 0, Math.PI * 2);
    ctx.moveTo(-56, 27);
    ctx.lineTo(-14, 27);
    ctx.moveTo(-35, 6);
    ctx.lineTo(-35, 48);
    ctx.stroke();
    ctx.fillStyle = '#26466f';
    ctx.strokeStyle = '#101827';
    ctx.lineWidth = 4;
    ctx.fillRect(-18, -13, 38, 66);
    ctx.strokeRect(-18, -13, 38, 66);
    ctx.fillStyle = '#e7b78e';
    ctx.beginPath();
    ctx.arc(1, -43, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bc9b4f';
    ctx.beginPath();
    ctx.moveTo(-25, -49);
    ctx.lineTo(-13, -78);
    ctx.lineTo(12, -85);
    ctx.lineTo(29, -51);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff0a4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.quadraticCurveTo(7, -108, 21, -116);
    ctx.stroke();
    ctx.strokeStyle = '#c9efff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-9, 52);
    ctx.lineTo(-25, 96);
    ctx.moveTo(12, 52);
    ctx.lineTo(29, 96);
    ctx.stroke();
    ctx.restore();

    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe68a';
    ctx.shadowColor = '#ff8426';
    ctx.shadowBlur = 11;
    ctx.fillText('ODYSSEUS // TROJAN SQUAD', coverX, coverY + 132);
    ctx.restore();
  }




  drawMenuEasterEggs(ctx, canvasWidth, canvasHeight, time) {
    this.drawOdysseusCover(ctx, canvasWidth, canvasHeight, time);
    const drawLabel = (text, x, y, color) => {
      ctx.save();
      ctx.font = '9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    ctx.save();
    ctx.globalAlpha = 0.98;



    const britX = 142 + Math.sin(time * 0.8) * 50;
    const britY = 118 + Math.sin(time * 1.6) * 13;
    ctx.save();
    ctx.translate(britX, britY);
    ctx.rotate(Math.sin(time * 1.6) * 0.04);
    ctx.fillStyle = 'rgba(13, 24, 46, 0.92)';
    ctx.strokeStyle = '#61d8ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 24, 74, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    [-24, 24].forEach((offset, index) => {
      const bob = Math.sin(time * 2.1 + index * 1.6) * 3;
      ctx.fillStyle = index === 0 ? '#1d2740' : '#41233d';
      ctx.fillRect(offset - 9, -2 + bob, 18, 29);
      ctx.fillStyle = '#f0be9b';
      ctx.beginPath();
      ctx.arc(offset, -11 + bob, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = index === 0 ? '#27242a' : '#6f432d';
      ctx.beginPath();
      ctx.arc(offset - 1, -17 + bob, 11, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d5f9ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(offset - 5, 27);
      ctx.lineTo(offset - 10, 42);
      ctx.moveTo(offset + 5, 27);
      ctx.lineTo(offset + 10, 42);
      ctx.stroke();
    });
    ctx.restore();
    drawLabel('BRITPOP BROS', britX, britY + 57, '#8defff');



    const crestX = canvasWidth - 118 + Math.sin(time * 0.92 + 1) * 34;
    const crestY = 160 + Math.cos(time * 1.35) * 22;
    ctx.save();
    ctx.translate(crestX, crestY);
    ctx.rotate(Math.sin(time * 1.35) * 0.12);
    ctx.fillStyle = '#e9f5ff';
    ctx.strokeStyle = '#163f77';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.lineTo(27, -25);
    ctx.lineTo(22, 27);
    ctx.lineTo(0, 43);
    ctx.lineTo(-22, 27);
    ctx.lineTo(-27, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#173f78';
    ctx.beginPath();
    ctx.arc(0, -7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3, 1, 6, 20);
    ctx.fillRect(-14, 17, 28, 4);
    ctx.beginPath();
    ctx.moveTo(5, -11);
    ctx.lineTo(15, -17);
    ctx.lineTo(9, -3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawLabel('N17 SKY CREST', crestX, crestY + 58, '#b9e7ff');


    const runnerX = 120 + Math.sin(time * 1.1 + 2) * 46;
    const runnerY = canvasHeight - 112 + Math.sin(time * 1.9 + 1) * 14;
    ctx.save();
    ctx.translate(runnerX, runnerY);
    ctx.rotate(Math.sin(time * 1.9 + 1) * 0.045);
    ctx.strokeStyle = '#ffd77a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-48, 20);
    ctx.lineTo(50, 20);
    ctx.moveTo(-40, 20);
    ctx.lineTo(-48, 36);
    ctx.moveTo(40, 20);
    ctx.lineTo(48, 36);
    ctx.stroke();
    const stride = Math.sin(time * 6) * 10;
    ctx.fillStyle = '#dceaff';
    ctx.fillRect(-6, -14, 13, 25);
    ctx.fillStyle = '#f2c39e';
    ctx.beginPath();
    ctx.arc(1, -25, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e7f4ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 10);
    ctx.lineTo(-16, 27 + stride * 0.35);
    ctx.moveTo(4, 10);
    ctx.lineTo(18, 27 - stride * 0.35);
    ctx.moveTo(-5, -5);
    ctx.lineTo(-19, 5 - stride * 0.2);
    ctx.moveTo(7, -5);
    ctx.lineTo(22, 4 + stride * 0.2);
    ctx.stroke();
    ctx.restore();
    drawLabel('RUN, LEGEND, RUN', runnerX, runnerY + 56, '#ffe8a6');

    ctx.restore();
  }



  draw3DBox(ctx, x, y, w, h, depth, vpX, vpY, colors) {
    const bxL = x + (vpX - x) * depth;
    const bxR = (x + w) + (vpX - (x + w)) * depth;
    const byT = y + (vpY - y) * depth;
    const byB = (y + h) + (vpY - (y + h)) * depth;

    if (y > vpY && colors.top) {
      ctx.fillStyle = colors.top;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(bxR, byT);
      ctx.lineTo(bxL, byT);
      ctx.closePath();
      ctx.fill();
    } else if (y + h < vpY && colors.bottom) {
      ctx.fillStyle = colors.bottom;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(bxR, byB);
      ctx.lineTo(bxL, byB);
      ctx.closePath();
      ctx.fill();
    }

    const cx = x + w * 0.5;
    if (cx < vpX && x + w < vpX) {
      ctx.fillStyle = colors.sideRight || colors.sideLeft || '#0a0e1a';
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(bxR, byT);
      ctx.lineTo(bxR, byB);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fill();

      if (colors.edge) {
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x + w, y);
        ctx.lineTo(bxR, byT);
        ctx.lineTo(bxR, byB);
        ctx.stroke();
      }

      if (colors.windowColor && Math.abs(bxR - (x + w)) > 7) {
        ctx.fillStyle = colors.windowColor;
        ctx.globalAlpha = 0.55;
        for (let f = 0.16; f < 0.88; f += 0.18) {
          const fy0 = y + h * f;
          const by0 = byT + (byB - byT) * f;
          ctx.beginPath();
          ctx.moveTo(x + w + (bxR - (x + w)) * 0.25, fy0 + (by0 - fy0) * 0.25);
          ctx.lineTo(x + w + (bxR - (x + w)) * 0.78, fy0 + (by0 - fy0) * 0.78);
          ctx.lineTo(x + w + (bxR - (x + w)) * 0.78, fy0 + (by0 - fy0) * 0.78 + 5);
          ctx.lineTo(x + w + (bxR - (x + w)) * 0.25, fy0 + (by0 - fy0) * 0.25 + 6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    } else if (cx > vpX && x > vpX) {
      ctx.fillStyle = colors.sideLeft || colors.sideRight || '#070a14';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(bxL, byT);
      ctx.lineTo(bxL, byB);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();

      if (colors.edge) {
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(bxL, byT);
        ctx.lineTo(bxL, byB);
        ctx.stroke();
      }

      if (colors.windowColor && Math.abs(x - bxL) > 7) {
        ctx.fillStyle = colors.windowColor;
        ctx.globalAlpha = 0.45;
        for (let f = 0.16; f < 0.88; f += 0.18) {
          const fy0 = y + h * f;
          const by0 = byT + (byB - byT) * f;
          ctx.beginPath();
          ctx.moveTo(x + (bxL - x) * 0.25, fy0 + (by0 - fy0) * 0.25);
          ctx.lineTo(x + (bxL - x) * 0.78, fy0 + (by0 - fy0) * 0.78);
          ctx.lineTo(x + (bxL - x) * 0.78, fy0 + (by0 - fy0) * 0.78 + 5);
          ctx.lineTo(x + (bxL - x) * 0.25, fy0 + (by0 - fy0) * 0.25 + 6);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    ctx.fillStyle = colors.front;
    ctx.fillRect(x, y, w, h);

    if (colors.edge) {
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, y, w, h);
    }
  }

  draw3DPerspectiveFloor(ctx, camX, canvasWidth, groundY, horizonY, vpX, palette) {
    const floorGrad = ctx.createLinearGradient(0, horizonY, 0, groundY);
    floorGrad.addColorStop(0, palette.far);
    floorGrad.addColorStop(0.45, palette.mid);
    floorGrad.addColorStop(1, palette.near);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizonY, canvasWidth, groundY - horizonY);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, canvasWidth, groundY - horizonY);
    ctx.clip();

    const spacing = 88;
    const scrollOffset = ((camX * 0.88) % spacing + spacing) % spacing;
    ctx.lineWidth = 1.3;
    for (let i = -14; i <= 26; i++) {
      const xBottom = i * spacing - scrollOffset;
      const xHorizon = vpX + (xBottom - vpX) * 0.11;
      ctx.strokeStyle = (Math.abs(i) % 3 === 0) ? palette.lineSecondary : palette.linePrimary;
      ctx.beginPath();
      ctx.moveTo(xHorizon, horizonY);
      ctx.lineTo(xBottom, groundY);
      ctx.stroke();
    }

    const spanY = groundY - horizonY;
    const zScroll = (this.time * 0.65) % 1;
    for (let k = 0; k < 11; k++) {
      const z = 1.0 + (k + zScroll) * 0.58;
      const py = horizonY + spanY / z;
      const alpha = Math.max(0.08, Math.min(0.65, 1.15 / z));
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = (k % 2 === 0) ? palette.linePrimary : palette.lineSecondary;
      ctx.lineWidth = Math.max(0.8, 2.2 / z);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(canvasWidth, py);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const laneY = horizonY + spanY * 0.52;
    ctx.strokeStyle = palette.glow;
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2;
    ctx.setLineDash([28, 22]);
    ctx.lineDashOffset = camX * 0.65;
    ctx.beginPath();
    ctx.moveTo(0, laneY);
    ctx.lineTo(canvasWidth, laneY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    const hGlow = ctx.createLinearGradient(0, horizonY - 26, 0, horizonY + 34);
    hGlow.addColorStop(0, 'rgba(0,0,0,0)');
    hGlow.addColorStop(0.5, palette.glow);
    hGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = hGlow;
    ctx.fillRect(0, horizonY - 26, canvasWidth, 60);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  draw3DHoloGyro(ctx, cx, cy, baseRadius, color1, color2) {
    ctx.save();
    ctx.translate(cx, cy);
    for (let r = 0; r < 3; r++) {
      const rad = baseRadius + r * 22;
      const tilt = 0.28 + 0.18 * Math.sin(this.time * (0.9 + r * 0.35) + r);
      const rot = this.time * (0.55 + r * 0.25) * (r % 2 === 0 ? 1 : -1);
      ctx.save();
      ctx.rotate(rot);
      ctx.strokeStyle = r % 2 === 0 ? color1 : color2;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.2 - r * 0.4;
      ctx.setLineDash(r === 1 ? [14, 10] : []);
      ctx.beginPath();
      ctx.ellipse(0, 0, rad, Math.max(8, rad * tilt), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawParallaxBackground(ctx, camera, canvasWidth, canvasHeight, mapWidth, mapId = 1) {
    if (mapId === 2) {
      this.drawMap2ParallaxBackground(ctx, camera, canvasWidth, canvasHeight);
      return;
    }
    this.drawMap1ParallaxBackground(ctx, camera, canvasWidth, canvasHeight);
  }

  _legacyMap1ProceduralUnused(ctx, camera, canvasWidth, canvasHeight) {
    ctx.save();
    const camX = camera.x;
    const regions = [
      { key: 'tokyo', start: 0, end: 1100 },
      { key: 'brazil', start: 1100, end: 2300 },
      { key: 'europe', start: 2300, end: 3500 },
      { key: 'egypt', start: 3500, end: 4800 },
      { key: 'newyork', start: 4800, end: 99999 }
    ];
    let idx = regions.findIndex(r => camX < r.end);
    if (idx < 0) idx = regions.length - 1;
    const cur = regions[idx];
    const fadeZone = 320;

    this._drawMap1Sector(ctx, camX, canvasWidth, canvasHeight, cur.key, 1);

    if (idx < regions.length - 1 && camX > cur.end - fadeZone) {
      const blend = Math.max(0, Math.min(1, (camX - (cur.end - fadeZone)) / fadeZone));
      this._drawMap1Sector(ctx, camX, canvasWidth, canvasHeight, regions[idx + 1].key, blend);
    }
    ctx.restore();
  }

  _drawMap1Sector(ctx, camX, canvasWidth, canvasHeight, region, alpha = 1) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const groundY = canvasHeight - 80;
    const horizonY = canvasHeight - 196;
    const vpX = canvasWidth * 0.5;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 20);
    if (region === 'tokyo') {
      skyGrad.addColorStop(0, '#04030d');
      skyGrad.addColorStop(0.38, '#120a2a');
      skyGrad.addColorStop(0.74, '#32124a');
      skyGrad.addColorStop(1, '#ff2a75');
    } else if (region === 'brazil') {
      skyGrad.addColorStop(0, '#06131c');
      skyGrad.addColorStop(0.38, '#123538');
      skyGrad.addColorStop(0.75, '#7c4716');
      skyGrad.addColorStop(1, '#ff9914');
    } else if (region === 'europe') {
      skyGrad.addColorStop(0, '#030711');
      skyGrad.addColorStop(0.45, '#0b172a');
      skyGrad.addColorStop(0.8, '#1a3254');
      skyGrad.addColorStop(1, '#38bdf8');
    } else if (region === 'egypt') {
      skyGrad.addColorStop(0, '#1e1028');
      skyGrad.addColorStop(0.32, '#7c2d12');
      skyGrad.addColorStop(0.68, '#ea580c');
      skyGrad.addColorStop(1, '#fde047');
    } else {
      skyGrad.addColorStop(0, '#070106');
      skyGrad.addColorStop(0.35, '#260510');
      skyGrad.addColorStop(0.72, '#6e0f18');
      skyGrad.addColorStop(1, '#ff4500');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Blend painted cyber-city panorama subtly into urban sectors for Map 2-grade depth
    if (region === 'tokyo' || region === 'newyork' || region === 'europe') {
      const strip = this._getSeamlessBgCanvas('map1_preview', canvasHeight);
      if (strip) {
        ctx.save();
        ctx.globalAlpha = alpha * (region === 'tokyo' ? 0.34 : (region === 'newyork' ? 0.28 : 0.20));
        const spanW = strip.width;
        const offset = (((camX * 0.16) % spanW) + spanW) % spanW;
        ctx.drawImage(strip, -offset, 0);
        if (spanW - offset < canvasWidth) {
          ctx.drawImage(strip, spanW - offset, 0);
        }
        ctx.restore();
      }
    }

    for (let s = 0; s < 38; s++) {
      const z = 1 + (s % 4) * 0.8;
      const sx = (((s * 97) - camX * (0.04 / z)) % canvasWidth + canvasWidth) % canvasWidth;
      const sy = (s * 41) % (horizonY - 35);
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 2.5 + s));
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * (region === 'egypt' ? 0.35 : 0.75)})`;
      ctx.fillRect(sx, sy, 2.2 / z + 0.6, 2.2 / z + 0.6);
    }

    const celX = canvasWidth * 0.68 - (camX % 1400) * 0.04;
    const celY = 92;

    if (region === 'tokyo') {
      const sunG = ctx.createRadialGradient(celX, celY, 8, celX, celY, 82);
      sunG.addColorStop(0, '#ffffff');
      sunG.addColorStop(0.3, '#ff2a85');
      sunG.addColorStop(0.65, '#7e22ce');
      sunG.addColorStop(1, 'rgba(126, 34, 206, 0)');
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(celX, celY, 82, 0, Math.PI * 2);
      ctx.fill();
      this.draw3DHoloGyro(ctx, celX, celY, 52, 'rgba(0, 217, 255, 0.55)', 'rgba(255, 0, 128, 0.5)');

      ctx.fillStyle = '#120c29';
      ctx.beginPath();
      ctx.moveTo(celX - 210, horizonY);
      ctx.lineTo(celX - 22, celY + 38);
      ctx.lineTo(celX + 4, horizonY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#241545';
      ctx.beginPath();
      ctx.moveTo(celX + 4, horizonY);
      ctx.lineTo(celX - 22, celY + 38);
      ctx.lineTo(celX + 24, celY + 38);
      ctx.lineTo(celX + 215, horizonY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.moveTo(celX - 42, celY + 66);
      ctx.lineTo(celX - 22, celY + 38);
      ctx.lineTo(celX + 24, celY + 38);
      ctx.lineTo(celX + 46, celY + 68);
      ctx.lineTo(celX + 12, celY + 58);
      ctx.lineTo(celX - 10, celY + 70);
      ctx.closePath();
      ctx.fill();

    } else if (region === 'brazil') {
      const sunG = ctx.createRadialGradient(celX, celY, 12, celX, celY, 90);
      sunG.addColorStop(0, '#fef9c3');
      sunG.addColorStop(0.35, '#f59e0b');
      sunG.addColorStop(0.75, '#ea580c');
      sunG.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(celX, celY, 90, 0, Math.PI * 2);
      ctx.fill();

      const tempX = 360 - (camX - 1200) * 0.08;
      for (let step = 0; step < 4; step++) {
        const sw = 180 - step * 36;
        const sh = 24;
        const sy = horizonY - (step + 1) * sh;
        this.draw3DBox(ctx, tempX - sw / 2, sy, sw, sh, 0.16, vpX, horizonY - 40, {
          front: step % 2 === 0 ? '#3f2e18' : '#523b1e',
          sideLeft: '#261b0d',
          sideRight: '#78562a',
          top: '#a17438',
          edge: 'rgba(251, 191, 36, 0.35)'
        });
      }

    } else if (region === 'europe') {
      const moonG = ctx.createRadialGradient(celX, celY, 8, celX, celY, 68);
      moonG.addColorStop(0, '#ffffff');
      moonG.addColorStop(0.45, '#bae6fd');
      moonG.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = moonG;
      ctx.beginPath();
      ctx.arc(celX, celY, 68, 0, Math.PI * 2);
      ctx.fill();

      const eifX = celX - 90;
      ctx.strokeStyle = '#1e3a5f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(eifX - 48, horizonY);
      ctx.quadraticCurveTo(eifX - 14, horizonY - 110, eifX, celY + 12);
      ctx.quadraticCurveTo(eifX + 14, horizonY - 110, eifX + 48, horizonY);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(eifX - 28, horizonY - 78, 56, 7);
      ctx.strokeRect(eifX - 16, horizonY - 145, 32, 6);

    } else if (region === 'egypt') {
      const sunG = ctx.createRadialGradient(celX, celY, 16, celX, celY, 95);
      sunG.addColorStop(0, '#ffffff');
      sunG.addColorStop(0.35, '#fde047');
      sunG.addColorStop(0.7, '#f97316');
      sunG.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(celX, celY, 95, 0, Math.PI * 2);
      ctx.fill();

      const pyrP = (camX - 3500) * 0.11;
      [[250 - pyrP, 230, 195], [610 - pyrP, 185, 160]].forEach(([px, halfW, ph]) => {
        const apexShift = (vpX - px) * 0.08;
        ctx.fillStyle = '#452713';
        ctx.beginPath();
        ctx.moveTo(px - halfW, horizonY);
        ctx.lineTo(px + apexShift, horizonY - ph);
        ctx.lineTo(px, horizonY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#d99b52';
        ctx.beginPath();
        ctx.moveTo(px, horizonY);
        ctx.lineTo(px + apexShift, horizonY - ph);
        ctx.lineTo(px + halfW, horizonY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(px + apexShift - 14, horizonY - ph + 24);
        ctx.lineTo(px + apexShift, horizonY - ph);
        ctx.lineTo(px + apexShift + 14, horizonY - ph + 24);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
      });

    } else {
      const moonG = ctx.createRadialGradient(celX, celY, 12, celX, celY, 90);
      moonG.addColorStop(0, '#fef2f2');
      moonG.addColorStop(0.35, '#ef4444');
      moonG.addColorStop(0.75, '#7f1d1d');
      moonG.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.fillStyle = moonG;
      ctx.beginPath();
      ctx.arc(celX, celY, 90, 0, Math.PI * 2);
      ctx.fill();

      const nyP = (camX - 5000) * 0.1;
      for (let s = 0; s < 3; s++) {
        const ang = Math.sin(this.time * 1.5 + s * 1.9) * 0.36;
        const bx = 200 + s * 290 - nyP;
        ctx.save();
        ctx.translate(bx, horizonY + 20);
        ctx.rotate(ang);
        const bg = ctx.createLinearGradient(0, 0, 0, -420);
        bg.addColorStop(0, 'rgba(255, 210, 120, 0.28)');
        bg.addColorStop(1, 'rgba(255, 80, 0, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-10, 0); ctx.lineTo(-65, -420); ctx.lineTo(65, -420); ctx.lineTo(10, 0);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    const floorThemes = {
      tokyo:   { far: '#140826', mid: '#1b1038', near: '#0f172a', linePrimary: 'rgba(0, 217, 255, 0.35)', lineSecondary: 'rgba(255, 0, 119, 0.45)', glow: '#00d9ff' },
      brazil:  { far: '#0c291e', mid: '#143828', near: '#1e2918', linePrimary: 'rgba(82, 183, 136, 0.30)', lineSecondary: 'rgba(251, 191, 36, 0.35)', glow: '#52b788' },
      europe:  { far: '#0a1628', mid: '#16253d', near: '#1e293b', linePrimary: 'rgba(148, 163, 184, 0.28)', lineSecondary: 'rgba(56, 189, 248, 0.38)', glow: '#38bdf8' },
      egypt:   { far: '#5c2d16', mid: '#854d27', near: '#a16232', linePrimary: 'rgba(253, 224, 71, 0.28)', lineSecondary: 'rgba(120, 53, 15, 0.42)', glow: '#fbbf24' },
      newyork: { far: '#1f070c', mid: '#2d0c14', near: '#18181b', linePrimary: 'rgba(239, 68, 68, 0.35)', lineSecondary: 'rgba(251, 146, 60, 0.42)', glow: '#ff3300' }
    };
    this.draw3DPerspectiveFloor(ctx, camX, canvasWidth, groundY, horizonY, vpX, floorThemes[region] || floorThemes.tokyo);

    const farP = camX * 0.22;
    const midP = camX * 0.44;
    const wrapSpan = canvasWidth + 360;

    for (let i = 0; i < 9; i++) {
      const rawX = i * 160 - farP;
      const bx = ((rawX % wrapSpan) + wrapSpan) % wrapSpan - 180;
      const bh = 95 + ((i * 53) % 95);
      const baseLine = horizonY + 18;
      if (region === 'tokyo' || region === 'newyork' || region === 'europe') {
        this.draw3DBox(ctx, bx, baseLine - bh, 68, bh, 0.14, vpX, horizonY - 20, {
          front: region === 'tokyo' ? '#140e2e' : (region === 'europe' ? '#111c30' : '#1b0910'),
          sideLeft: '#090617',
          sideRight: region === 'tokyo' ? '#2a1650' : (region === 'europe' ? '#1e3252' : '#3b101c'),
          top: '#2dd4bf',
          edge: region === 'tokyo' ? 'rgba(0, 217, 255, 0.25)' : 'rgba(255, 120, 80, 0.2)'
        });
      }
    }

    const midBaseY = groundY - 30;
    for (let i = 0; i < 8; i++) {
      const rawX = i * 185 - midP;
      const bx = ((rawX % wrapSpan) + wrapSpan) % wrapSpan - 180;

      if (region === 'tokyo') {
        const bh = 155 + ((i * 67) % 105);
        const bw = 82;
        const winCol = (i % 2 === 0) ? '#00d9ff' : '#ff2a85';
        this.draw3DBox(ctx, bx, midBaseY - bh, bw, bh, 0.20, vpX, horizonY - 10, {
          front: '#121026',
          sideLeft: '#090817',
          sideRight: '#241b46',
          top: '#1e1b4b',
          edge: i % 2 === 0 ? 'rgba(0, 217, 255, 0.5)' : 'rgba(255, 42, 133, 0.5)',
          windowColor: winCol
        });
        for (let r = 18; r < bh - 22; r += 22) {
          for (let c = 10; c < bw - 14; c += 16) {
            if (((i + r + c) % 3) !== 0) {
              ctx.fillStyle = ((c + i) % 2 === 0) ? '#00d9ff' : '#fde047';
              ctx.fillRect(bx + c, midBaseY - bh + r, 8, 10);
            }
          }
        }
        ctx.save();
        ctx.fillStyle = winCol;
        ctx.shadowColor = winCol;
        ctx.shadowBlur = 10;
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.fillText(i % 2 === 0 ? 'NEO-3D' : 'CYBER', bx + 10, midBaseY - bh - 8);
        ctx.restore();

      } else if (region === 'brazil') {
        const th = 130 + ((i * 47) % 65);
        this.draw3DBox(ctx, bx + 20, midBaseY - th, 36, th, 0.18, vpX, horizonY, {
          front: '#3a2614',
          sideLeft: '#24160a',
          sideRight: '#5c3d22',
          top: '#2d6a4f',
          edge: 'rgba(82, 183, 136, 0.35)'
        });
        const crownGrad = ctx.createRadialGradient(bx + 38, midBaseY - th - 12, 8, bx + 38, midBaseY - th - 6, 52);
        crownGrad.addColorStop(0, '#52b788');
        crownGrad.addColorStop(0.55, '#1b4332');
        crownGrad.addColorStop(1, '#081c15');
        ctx.fillStyle = crownGrad;
        ctx.beginPath();
        ctx.arc(bx + 38, midBaseY - th - 6, 48, 0, Math.PI * 2);
        ctx.fill();

      } else if (region === 'europe') {
        const ch = 150 + ((i * 59) % 80);
        const bw = 88;
        this.draw3DBox(ctx, bx, midBaseY - ch, bw, ch, 0.20, vpX, horizonY, {
          front: '#172033',
          sideLeft: '#0d1321',
          sideRight: '#293856',
          top: '#334155',
          edge: 'rgba(148, 163, 184, 0.4)',
          windowColor: '#fbbf24'
        });
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(bx - 4, midBaseY - ch);
        ctx.lineTo(bx + bw / 2, midBaseY - ch - 48);
        ctx.lineTo(bx + bw + 4, midBaseY - ch);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(bx + bw / 2, midBaseY - ch + 34, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (region === 'egypt') {
        const oh = 135 + ((i * 43) % 70);
        this.draw3DBox(ctx, bx + 18, midBaseY - oh, 44, oh, 0.20, vpX, horizonY, {
          front: '#9a5b25',
          sideLeft: '#5c3412',
          sideRight: '#d4944e',
          top: '#fde047',
          edge: 'rgba(253, 224, 71, 0.45)',
          windowColor: '#fde047'
        });
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(bx + 18, midBaseY - oh);
        ctx.lineTo(bx + 40, midBaseY - oh - 28);
        ctx.lineTo(bx + 62, midBaseY - oh);
        ctx.closePath();
        ctx.fill();

      } else {
        const nh = 165 + ((i * 71) % 95);
        const bw = 90;
        this.draw3DBox(ctx, bx, midBaseY - nh, bw, nh, 0.21, vpX, horizonY - 10, {
          front: '#1c0b12',
          sideLeft: '#0f0509',
          sideRight: '#38131e',
          top: '#450a0a',
          edge: 'rgba(255, 68, 0, 0.45)',
          windowColor: '#fb923c'
        });
        for (let r = 18; r < nh - 24; r += 24) {
          for (let c = 10; c < bw - 14; c += 18) {
            if (((i * 3 + r + c) % 4) === 0) {
              ctx.fillStyle = (r % 48 === 18) ? '#ff2200' : '#fbbf24';
              ctx.fillRect(bx + c, midBaseY - nh + r, 9, 11);
            }
          }
        }
      }
    }

    if (region === 'tokyo' || region === 'newyork') {
      for (let v = 0; v < 4; v++) {
        const dir = v % 2 === 0 ? 1 : -1;
        const speed = 130 + v * 45;
        const vx = (((this.time * speed * dir + v * 260 - camX * 0.3) % (canvasWidth + 160)) + (canvasWidth + 160)) % (canvasWidth + 160) - 80;
        const vy = 135 + v * 42;
        ctx.save();
        ctx.fillStyle = dir === 1 ? '#00d9ff' : '#ff2a85';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.fillRect(vx, vy, 22, 4);
        ctx.globalAlpha = 0.45;
        ctx.fillRect(vx - dir * 28, vy + 1, 28, 2);
        ctx.restore();
      }
    }

    this.ambientParticles.forEach((p, idx) => {
      const zScale = 0.7 + (idx % 3) * 0.45;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(zScale, zScale);
      if (region === 'tokyo') {
        ctx.fillStyle = 'rgba(255, 160, 220, 0.8)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (region === 'brazil') {
        ctx.fillStyle = 'rgba(160, 255, 60, 0.88)';
        ctx.shadowColor = '#a0ff3c';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (region === 'europe') {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (region === 'egypt') {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
        ctx.fillRect(0, 0, p.size * 1.2, p.size * 0.8);
      } else {
        ctx.fillStyle = (idx % 2 === 0) ? '#ff4400' : 'rgba(220, 180, 180, 0.65)';
        ctx.fillRect(0, 0, p.size * 1.1, p.size * 0.9);
      }
      ctx.restore();
    });

    ctx.restore();
  }


  drawSectorLivingBackdrop(ctx, sectorKey, scrollX, canvasWidth, canvasHeight, alpha = 1, timeOverride = null) {
    if (alpha <= 0.01) return;
    const t = timeOverride !== null ? timeOverride : this.time;
    ctx.save();
    ctx.globalAlpha = alpha;

    const vid = this.stageVideos && this.stageVideos[sectorKey];
    if (vid && vid.readyState >= 2 && vid.videoWidth > 0) {
      if (vid.paused) vid.play().catch(() => {});
      const vw = Math.max(canvasWidth, Math.round((vid.videoWidth / vid.videoHeight) * canvasHeight));
      const drift = ((scrollX * 0.16) % vw + vw) % vw;
      ctx.drawImage(vid, -drift, 0, vw, canvasHeight);
      if (vw - drift < canvasWidth) {
        ctx.save();
        ctx.translate((vw - drift) + vw, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(vid, 0, 0, vw, canvasHeight);
        ctx.restore();
      }
      this.drawLivingWarzoneFX(ctx, sectorKey, scrollX, canvasWidth, canvasHeight, t, false);
      ctx.restore();
      return;
    }

    // Lightweight direct draw for small preview monitors (#map-select-screen 384x216):
    // avoids creating/evicting 120 offscreen canvases/sec during dual-map crossfades!
    if (canvasHeight <= 260) {
      const img = this.ensureSectorBackgroundImage(sectorKey);
      if (img && img.complete && img.naturalWidth > 0) {
        const tileW = Math.max(1, Math.round((img.naturalWidth / img.naturalHeight) * canvasHeight));
        const spanW = tileW * 2;
        const breathX = Math.sin(t * 0.55) * 3;
        const offset = (((scrollX * 0.22 + breathX) % spanW) + spanW) % spanW;
        ctx.imageSmoothingEnabled = false;
        const drawPairAt = (baseX) => {
          if (baseX + tileW > 0 && baseX < canvasWidth) {
            ctx.drawImage(img, baseX, 0, tileW, canvasHeight);
          }
          const mX = baseX + tileW;
          if (mX + tileW > 0 && mX < canvasWidth) {
            ctx.save();
            ctx.translate(mX + tileW, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(img, 0, 0, tileW, canvasHeight);
            ctx.restore();
          }
        };
        drawPairAt(-offset);
        if (spanW - offset < canvasWidth) {
          drawPairAt(spanW - offset);
        }
        this.drawLivingWarzoneFX(ctx, sectorKey, scrollX, canvasWidth, canvasHeight, t, true);
        ctx.restore();
        return;
      }
    }

    const strip = this._getSeamlessBgCanvas(sectorKey, canvasHeight);
    if (strip) {
      const scale = canvasHeight / strip.height;
      const spanW = Math.round(strip.width * scale);
      const breathX = Math.sin(t * 0.55) * 6;
      const offset = Math.round((((scrollX * 0.22 + breathX) % spanW) + spanW) % spanW);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(strip, -offset, 0, spanW, canvasHeight);
      if (spanW - offset < canvasWidth) {
        ctx.drawImage(strip, spanW - offset, 0, spanW, canvasHeight);
      }
      this.drawLivingWarzoneFX(ctx, sectorKey, scrollX, canvasWidth, canvasHeight, t, true);
    } else {
      const fallback = ctx.createLinearGradient(0, 0, 0, canvasHeight);
      fallback.addColorStop(0, '#120c18');
      fallback.addColorStop(0.65, '#4a2518');
      fallback.addColorStop(1, '#1c1613');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    ctx.restore();
  }

  drawLivingWarzoneFX(ctx, sectorKey, scrollX, canvasWidth, canvasHeight, t, includeParallaxProps = true) {
    if (this.isMobile) {
      const groundY = Math.round(canvasHeight * (460 / 540));
      for (let i = 0; i < 8; i++) {
        const e = this.warzoneEmbers[i * 4];
        if (!e) continue;
        const ex = Math.round((((e.xFrac * canvasWidth + t * 28 * e.sway - scrollX * 0.25) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = Math.round(groundY - ((t * e.speed + e.yFrac) % 1) * (canvasHeight * 0.65));
        ctx.fillStyle = sectorKey === 'tokyo' ? '#00d9ff' : (sectorKey === 'latveria' ? '#22ff66' : '#fbbf24');
        ctx.fillRect(ex, ey, 2, 2);
      }
      return;
    }
    const snap = (v) => Math.round(v / 2) * 2;
    const groundY = Math.round(canvasHeight * (460 / 540));
    const stepT = Math.floor(t * 10) / 10;

    if (sectorKey === 'symbiote_city') {
      const sunPulse = 0.85 + Math.sin(t * 1.8) * 0.15;
      const sunX = canvasWidth * 0.56 - ((scrollX * 0.04) % 140);
      const sunY = canvasHeight * 0.36;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, canvasHeight * 0.34 * sunPulse);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
      sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, canvasWidth, groundY);

      const waterTop = Math.round(canvasHeight * 0.44);
      const waterBot = Math.round(canvasHeight * 0.59);
      for (let w = 0; w < 14; w++) {
        const waveCycle = (t * 0.55 + w * 0.21) % 1;
        const wy = snap(waterTop + waveCycle * (waterBot - waterTop));
        const ww = 34 + (w % 4) * 18;
        const wx = snap((((w * 92 - scrollX * 0.22 + Math.sin(t * 1.6 + w) * 14) % (canvasWidth + ww)) + (canvasWidth + ww)) % (canvasWidth + ww) - ww * 0.5);
        const alpha = Math.sin(waveCycle * Math.PI) * 0.55;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(wx, wy, ww, 2);
        if (waveCycle > 0.65) {
          ctx.fillRect(wx + 6, wy + 2, ww - 12, 2);
        }
      }

      ctx.fillStyle = 'rgba(254, 249, 195, 0.72)';
      for (let g = 0; g < 16; g++) {
        if ((Math.floor(t * 8 + g * 3) % 3) !== 0) continue;
        const gx = snap((sunX - 90 + ((g * 29) % 180) + Math.sin(t * 5 + g) * 8 + canvasWidth) % canvasWidth);
        const gy = snap(waterTop + 4 + ((g * 17) % Math.max(12, waterBot - waterTop - 10)));
        ctx.fillRect(gx, gy, 4, 2);
      }

      ctx.fillStyle = '#451a03';
      for (let b = 0; b < 5; b++) {
        const bx = snap((((b * 210 + t * (22 + b * 4) - scrollX * 0.08) % (canvasWidth + 80)) + (canvasWidth + 80)) % (canvasWidth + 80) - 40);
        const by = snap(36 + (b * 26) % Math.round(canvasHeight * 0.24) + Math.sin(t * 2.5 + b) * 6);
        const flapUp = (Math.floor(t * 6 + b * 2) % 2 === 0);
        ctx.fillRect(bx, by, 4, 2);
        ctx.fillRect(bx - 4, flapUp ? by - 2 : by + 2, 4, 2);
        ctx.fillRect(bx + 4, flapUp ? by - 2 : by + 2, 4, 2);
      }

      this.warzoneEmbers.forEach((e, idx) => {
        if (idx % 2 !== 0) return;
        const ex = snap((((e.xFrac * canvasWidth + t * 44 * e.sway - scrollX * 0.28) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(waterTop + ((e.yFrac * (groundY - waterTop) + Math.sin(t * 3 + idx) * 10) % Math.max(20, groundY - waterTop)));
        ctx.fillStyle = (idx % 4 === 0) ? 'rgba(255, 255, 255, 0.65)' : 'rgba(253, 224, 71, 0.55)';
        ctx.fillRect(ex, ey, 2, 2);
      });
      return;
    }

    if (sectorKey === 'latveria') {
      const riftPulse = 0.8 + Math.sin(t * 2.6) * 0.2;
      const riftX = canvasWidth * 0.64 - ((scrollX * 0.05) % 160);
      const riftY = canvasHeight * 0.18;
      const vGlow = ctx.createRadialGradient(riftX, riftY, 8, riftX, riftY, canvasHeight * 0.42 * riftPulse);
      vGlow.addColorStop(0, 'rgba(34, 255, 102, 0.22)');
      vGlow.addColorStop(0.55, 'rgba(16, 185, 129, 0.08)');
      vGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = vGlow;
      ctx.fillRect(0, 0, canvasWidth, groundY);

      const flashCycle = (t * 0.55) % 3.6;
      if (flashCycle < 0.09 || (flashCycle > 0.15 && flashCycle < 0.20)) {
        ctx.fillStyle = 'rgba(74, 222, 128, 0.11)';
        ctx.fillRect(0, 0, canvasWidth, groundY);
      }

      const emitterOffsets = [0.18, 0.48, 0.82];
      this.warzoneSmoke.forEach(s => {
        const life = (t * 0.20 + s.phase) % 1;
        const baseEx = emitterOffsets[s.slot] * canvasWidth - ((scrollX * 0.22) % (canvasWidth * 0.45));
        const wrapX = ((baseEx % canvasWidth) + canvasWidth) % canvasWidth;
        const sx = snap(wrapX + life * 48 + Math.sin(stepT * 2.2 + s.seed) * 7);
        const sy = snap((groundY - 110) - life * (canvasHeight * 0.46));
        const sz = snap(10 + life * 24);
        const fade = life < 0.15 ? life / 0.15 : (1 - life) * 0.75;
        if (fade <= 0.04) return;

        ctx.save();
        ctx.globalAlpha *= fade;
        ctx.fillStyle = life < 0.4 ? 'rgba(6, 28, 18, 0.52)' : 'rgba(16, 72, 44, 0.32)';
        ctx.fillRect(sx - sz * 0.5, sy - sz * 0.35, sz, sz * 0.7);
        ctx.restore();
      });

      if (includeParallaxProps) {
        const propSpan = 440;
        const midShift = ((scrollX * 0.40) % propSpan + propSpan) % propSpan;
        const sparkStep = Math.floor(t * 14);

        for (let k = -1; k <= Math.ceil(canvasWidth / propSpan) + 1; k++) {
          const px = snap(k * propSpan - midShift + 160);
          const py = groundY - 2;

          ctx.fillStyle = 'rgba(34, 255, 102, 0.16)';
          ctx.fillRect(px - 20, py - 4, 40, 6);
          ctx.fillStyle = '#111827';
          ctx.fillRect(px - 8, py - 18, 16, 18);
          ctx.fillStyle = '#22ff66';
          ctx.fillRect(px - 4, py - 15, 8, 11);

          if ((sparkStep + k * 3) % 3 !== 0) {
            const jx = ((sparkStep + k) % 3 - 1) * 5;
            ctx.fillStyle = '#bbf7d0';
            ctx.fillRect(px + jx - 2, py - 24, 4, 6);
            ctx.fillStyle = '#22ff66';
            ctx.fillRect(px - jx * 1.5, py - 30, 3, 5);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px + jx * 2, py - 21, 2, 2);
          }
        }
      }

      this.warzoneEmbers.forEach((e, idx) => {
        const life = (t * e.speed + e.yFrac) % 1;
        const ex = snap((((e.xFrac * canvasWidth + t * 30 * e.sway - scrollX * 0.28) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(groundY - life * (canvasHeight * 0.78));
        ctx.fillStyle = (idx % 3 === 0) ? '#bbf7d0' : '#22ff66';
        ctx.fillRect(ex, ey, e.size, e.size);
      });
      return;
    }

    if (sectorKey === 'ruined_library') {
      const beamAlpha = 0.06 + Math.sin(t * 1.5) * 0.025;
      for (let b = 0; b < 3; b++) {
        const bx = (((b * 340 + 260 - scrollX * 0.22) % (canvasWidth + 240)) + (canvasWidth + 240)) % (canvasWidth + 240) - 120;
        ctx.fillStyle = `rgba(253, 186, 116, ${beamAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(bx - 24, Math.round(canvasHeight * 0.16));
        ctx.lineTo(bx + 26, Math.round(canvasHeight * 0.16));
        ctx.lineTo(bx + 115, groundY);
        ctx.lineTo(bx + 15, groundY);
        ctx.closePath();
        ctx.fill();
      }

      const flicker = 0.82 + Math.sin(t * 13) * 0.12 + Math.cos(t * 21) * 0.06;
      for (let ch = 0; ch < 3; ch++) {
        const cx = (((ch * 320 + 180 - scrollX * 0.22) % (canvasWidth + 160)) + (canvasWidth + 160)) % (canvasWidth + 160) - 80;
        const cy = Math.round(canvasHeight * 0.15);
        const cGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56 * flicker);
        cGlow.addColorStop(0, 'rgba(254, 240, 138, 0.18)');
        cGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = cGlow;
        ctx.fillRect(cx - 60, cy - 60, 120, 120);
      }

      for (let pg = 0; pg < 16; pg++) {
        const px = snap((((pg * 79 + Math.sin(t * 1.8 + pg) * 26 + t * 18 - scrollX * 0.30) % (canvasWidth + 60)) + (canvasWidth + 60)) % (canvasWidth + 60) - 30);
        const py = snap(36 + ((pg * 47 + t * (22 + (pg % 3) * 8)) % (groundY - 46)));
        const flip = Math.floor(t * 5 + pg) % 2 === 0;
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(px, py, flip ? 6 : 4, flip ? 4 : 6);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(px + 1, py + 1, 2, 2);
      }

      this.warzoneEmbers.forEach((e, idx) => {
        if (idx % 2 !== 0) return;
        const ex = snap((((e.xFrac * canvasWidth + Math.sin(t * 1.2 + idx) * 18 - scrollX * 0.25) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(40 + ((e.yFrac * (groundY - 60) - t * 10) % (groundY - 60) + (groundY - 60)) % (groundY - 60));
        ctx.fillStyle = (idx % 4 === 0) ? 'rgba(254, 240, 138, 0.7)' : 'rgba(251, 191, 36, 0.45)';
        ctx.fillRect(ex, ey, 2, 2);
      });
      return;
    }

    if (sectorKey === 'tokyo') {
      const neonPulse = 0.8 + Math.sin(t * 4.5) * 0.2;
      const glow = ctx.createRadialGradient(canvasWidth * 0.3, groundY - 120, 10, canvasWidth * 0.3, groundY - 120, 220 * neonPulse);
      glow.addColorStop(0, 'rgba(255, 0, 128, 0.14)');
      glow.addColorStop(0.6, 'rgba(0, 217, 255, 0.08)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvasWidth, groundY);

      for (let r = 0; r < 26; r++) {
        const rx = snap((((r * 61 + t * 90 - scrollX * 0.26) % canvasWidth) + canvasWidth) % canvasWidth);
        const ry = snap(((r * 47 + t * 390) % groundY));
        ctx.fillStyle = (r % 3 === 0) ? 'rgba(255, 42, 133, 0.48)' : 'rgba(0, 217, 255, 0.45)';
        ctx.fillRect(rx, ry, 2, 10);
      }
      this.warzoneEmbers.forEach((e, idx) => {
        if (idx % 2 !== 0) return;
        const ex = snap((((e.xFrac * canvasWidth + t * 24 * e.sway - scrollX * 0.24) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(groundY - ((t * e.speed + e.yFrac) % 1) * (canvasHeight * 0.65));
        ctx.fillStyle = (idx % 4 === 0) ? '#ff2a85' : '#00d9ff';
        ctx.fillRect(ex, ey, 2, 2);
      });
      return;
    }

    if (sectorKey === 'brazil') {
      const sunX = canvasWidth * 0.58 - ((scrollX * 0.04) % 140);
      const sunY = canvasHeight * 0.24;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, canvasHeight * 0.42);
      sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.18)');
      sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, canvasWidth, groundY);

      ctx.fillStyle = '#291709';
      for (let b = 0; b < 5; b++) {
        const bx = snap((((b * 195 + t * (24 + b * 4) - scrollX * 0.10) % (canvasWidth + 80)) + (canvasWidth + 80)) % (canvasWidth + 80) - 40);
        const by = snap(42 + (b * 28) % Math.round(canvasHeight * 0.25) + Math.sin(t * 2.8 + b) * 6);
        const flapUp = (Math.floor(t * 6 + b * 2) % 2 === 0);
        ctx.fillRect(bx, by, 4, 2);
        ctx.fillRect(bx - 4, flapUp ? by - 2 : by + 2, 4, 2);
        ctx.fillRect(bx + 4, flapUp ? by - 2 : by + 2, 4, 2);
      }

      this.warzoneEmbers.forEach((e, idx) => {
        if (idx % 2 !== 0) return;
        const ex = snap((((e.xFrac * canvasWidth + Math.sin(t * 2 + idx) * 20 - scrollX * 0.25) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(80 + ((e.yFrac * (groundY - 90) + Math.cos(t * 1.6 + idx) * 14) % Math.max(40, groundY - 90)));
        ctx.fillStyle = (idx % 4 === 0) ? '#fde047' : '#a3e635';
        ctx.fillRect(ex, ey, 2, 2);
      });
      return;
    }

    if (sectorKey === 'europe') {
      for (let s = 0; s < 2; s++) {
        const ang = Math.sin(t * (0.75 + s * 0.35) + s * 1.9) * 0.30;
        const bx = canvasWidth * (0.36 + s * 0.28);
        ctx.save();
        ctx.translate(bx, groundY - 60);
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.08)';
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-46, -canvasHeight);
        ctx.lineTo(46, -canvasHeight);
        ctx.lineTo(8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (let r = 0; r < 24; r++) {
        const rx = snap((((r * 67 - t * 65 - scrollX * 0.26) % canvasWidth) + canvasWidth) % canvasWidth);
        const ry = snap(((r * 53 + t * 360) % groundY));
        ctx.fillStyle = 'rgba(186, 230, 253, 0.38)';
        ctx.fillRect(rx, ry, 2, 8);
      }
      return;
    }

    if (sectorKey === 'egypt') {
      const flicker = 0.85 + Math.sin(t * 12) * 0.15;
      const sunGlow = ctx.createRadialGradient(canvasWidth * 0.62, canvasHeight * 0.28, 8, canvasWidth * 0.62, canvasHeight * 0.28, canvasHeight * 0.38 * flicker);
      sunGlow.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
      sunGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, canvasWidth, groundY);

      this.warzoneEmbers.forEach((e, idx) => {
        const ex = snap((((e.xFrac * canvasWidth + t * 55 * e.sway - scrollX * 0.32) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(groundY - ((t * e.speed * 0.8 + e.yFrac) % 1) * (canvasHeight * 0.68));
        ctx.fillStyle = (idx % 3 === 0) ? '#fef08a' : '#f97316';
        ctx.fillRect(ex, ey, e.size, 2);
      });
      return;
    }

    if (sectorKey === 'newyork') {
      const firePulse = 0.82 + Math.sin(t * 6.5) * 0.18;
      const fireGlow = ctx.createRadialGradient(canvasWidth * 0.5, canvasHeight * 0.35, 12, canvasWidth * 0.5, canvasHeight * 0.35, canvasHeight * 0.48 * firePulse);
      fireGlow.addColorStop(0, 'rgba(255, 68, 0, 0.18)');
      fireGlow.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.fillStyle = fireGlow;
      ctx.fillRect(0, 0, canvasWidth, groundY);

      const nyOffsets = [0.22, 0.52, 0.80];
      this.warzoneSmoke.forEach(s => {
        const life = (t * 0.22 + s.phase) % 1;
        const baseEx = nyOffsets[s.slot] * canvasWidth - ((scrollX * 0.22) % (canvasWidth * 0.45));
        const wrapX = ((baseEx % canvasWidth) + canvasWidth) % canvasWidth;
        const sx = snap(wrapX + life * 44 + Math.sin(stepT * 2.2 + s.seed) * 6);
        const sy = snap((groundY - 120) - life * (canvasHeight * 0.48));
        const sz = snap(12 + life * 26);
        const fade = life < 0.15 ? life / 0.15 : (1 - life) * 0.72;
        if (fade <= 0.04) return;
        ctx.save();
        ctx.globalAlpha *= fade;
        ctx.fillStyle = 'rgba(20, 12, 12, 0.55)';
        ctx.fillRect(sx - sz * 0.5, sy - sz * 0.35, sz, sz * 0.7);
        ctx.restore();
      });

      this.warzoneEmbers.forEach((e, idx) => {
        const life = (t * e.speed * 1.2 + e.yFrac) % 1;
        const ex = snap((((e.xFrac * canvasWidth + t * 34 * e.sway - scrollX * 0.28) % canvasWidth) + canvasWidth) % canvasWidth);
        const ey = snap(groundY - life * (canvasHeight * 0.82));
        ctx.fillStyle = (idx % 3 === 0) ? '#fde047' : '#ff4500';
        ctx.fillRect(ex, ey, e.size, e.size);
      });
      return;
    }

    const emitterOffsets = [0.24, 0.58];
    this.warzoneSmoke.forEach((s, idx) => {
      if (idx % 2 !== 0) return;
      const life = (t * 0.22 + s.phase) % 1;
      const baseEx = emitterOffsets[s.slot % 2] * canvasWidth - ((scrollX * 0.22) % (canvasWidth * 0.45));
      const wrapX = ((baseEx % canvasWidth) + canvasWidth) % canvasWidth;
      const sx = snap(wrapX + life * 52);
      const sy = snap((groundY - 110) - life * (canvasHeight * 0.45));
      const sz = snap(10 + life * 22);
      ctx.save();
      ctx.globalAlpha *= (1 - life) * 0.65;
      ctx.fillStyle = 'rgba(22, 16, 18, 0.5)';
      ctx.fillRect(sx - sz * 0.5, sy - sz * 0.35, sz, sz * 0.7);
      ctx.restore();
    });
    for (let s = 0; s < 2; s++) {
      const ang = Math.sin(t * (0.9 + s * 0.4) + s * 2.1) * 0.34;
      const bx = canvasWidth * (0.32 + s * 0.42);
      ctx.save();
      ctx.translate(bx, groundY - 40);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-42, -canvasHeight);
      ctx.lineTo(42, -canvasHeight);
      ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  drawMapPreviewCanvas(ctx, mapId, canvasWidth, canvasHeight, t) {
    ctx.save();
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.imageSmoothingEnabled = false;
    this.time = t || this.time || 0;

    let sectorLabel = '';

    if (mapId === 2) {
      const sectors = [
        { key: 'symbiote_city', label: '01 // PRAIA TROPICAL' },
        { key: 'latveria', label: '02 // FUTURO VERDE' },
        { key: 'ruined_library', label: '03 // BIBLIOTECA' }
      ];
      const segDur = 4.5;
      const fadeDur = 0.9;
      const cycle = (t % (segDur * sectors.length));
      const idx = Math.floor(cycle / segDur);
      const localT = cycle - idx * segDur;
      const cur = sectors[idx];
      const next = sectors[(idx + 1) % sectors.length];
      const panX = t * 55;
      sectorLabel = cur.label;

      this.drawSectorLivingBackdrop(ctx, cur.key, panX, canvasWidth, canvasHeight, 1, t);
      if (localT > segDur - fadeDur - 1.2) {
        this.ensureSectorBackgroundImage(next.key);
      }
      if (localT > segDur - fadeDur) {
        const blend = (localT - (segDur - fadeDur)) / fadeDur;
        this.drawSectorLivingBackdrop(ctx, next.key, panX, canvasWidth, canvasHeight, blend, t);
      }
    } else {
      const sectors = [
        { key: 'tokyo', label: '01 // TÓQUIO NEON' },
        { key: 'brazil', label: '02 // AMAZÔNIA' },
        { key: 'europe', label: '03 // PARIS' },
        { key: 'egypt', label: '04 // EGITO' },
        { key: 'newyork', label: '05 // NEW YORK' }
      ];
      const segDur = 3.8;
      const fadeDur = 0.85;
      const cycle = (t % (segDur * sectors.length));
      const idx = Math.floor(cycle / segDur);
      const localT = cycle - idx * segDur;
      const cur = sectors[idx];
      const next = sectors[(idx + 1) % sectors.length];
      const panX = t * 55;
      sectorLabel = cur.label;

      this.drawSectorLivingBackdrop(ctx, cur.key, panX, canvasWidth, canvasHeight, 1, t);
      if (localT > segDur - fadeDur - 1.2) {
        this.ensureSectorBackgroundImage(next.key);
      }
      if (localT > segDur - fadeDur) {
        const blend = (localT - (segDur - fadeDur)) / fadeDur;
        this.drawSectorLivingBackdrop(ctx, next.key, panX, canvasWidth, canvasHeight, blend, t);
      }
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let y = 0; y < canvasHeight; y += 3) {
      ctx.fillRect(0, y, canvasWidth, 1);
    }

    if (sectorLabel) {
      ctx.fillStyle = 'rgba(9, 10, 14, 0.82)';
      ctx.fillRect(8, canvasHeight - 26, 178, 18);
      ctx.strokeStyle = mapId === 2 ? '#22ff66' : '#00d9ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(8.5, canvasHeight - 25.5, 177, 17);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(sectorLabel, 14, canvasHeight - 16.5);
    }
    ctx.restore();
  }

  drawAnimatedHomeCover(ctx, img, t) {
    const W = 1672;
    const H = 941;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, W, H);

    // Helper: Seamless strip-puppet animation anchored at the character's feet/base
    const warpCharacter = (bx, by, bw, bh, swayX, bobY, strips = 10) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx + 2, by + 2, bw - 4, bh - 2);
      ctx.clip();
      const sh = bh / strips;
      for (let i = 0; i < strips; i++) {
        // weight = 0 at bottom (feet stay planted!), rising smoothly to 1 at top (head/shoulders)
        const u = 1 - (i / strips);
        const weight = Math.sin(u * Math.PI * 0.5);
        const sy = by + i * sh;
        const dx = swayX * weight;
        const dy = bobY * weight;
        ctx.drawImage(img, bx, sy, bw, sh + 1.2, bx + dx, sy + dy, bw, sh + 1.2);
      }
      ctx.restore();
    };

    const beat = t * (124 / 60) * Math.PI;

    // 1. Wet Neon Street Water Ripples (bottom pavement reflections)
    const rippleBands = this.isMobile ? 12 : 22;
    const rStart = 826;
    const rH = (H - rStart) / rippleBands;
    for (let i = 0; i < rippleBands; i++) {
      const sy = rStart + i * rH;
      const shift = Math.sin(t * 3.4 + i * 0.65) * (1.2 + (i / rippleBands) * 2.4);
      // Left-center wet neon street
      ctx.drawImage(img, 0, sy, 845, rH + 1, shift, sy, 845, rH + 1);
      // Right foreground below Abbey Road crosswalk
      if (sy >= 896) {
        ctx.drawImage(img, 845, sy, W - 845, rH + 1, -shift * 0.8, sy, W - 845, rH + 1);
      }
    }

    // 2. Tottenham Rooster proudly bobbing & swaying on the blue ball + Crest gleam
    warpCharacter(284, 242, 192, 248, Math.sin(t * 2.7) * 5.2, -Math.abs(Math.sin(t * 2.7)) * 4.5, 10);
    warpCharacter(558, 294, 228, 302, Math.cos(t * 1.5) * 2.4, Math.sin(t * 2.0) * 4.2, 8);

    // Diagonal metallic light sheen sweeping across Tottenham shield
    const sheenCycle = (t * 0.35) % 1;
    if (sheenCycle < 0.45) {
      const sp = sheenCycle / 0.45;
      const sx = 550 + sp * 250;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(672, 446, 102, 138, 0, 0, Math.PI * 2);
      ctx.clip();
      const sGrad = ctx.createLinearGradient(sx - 35, 310, sx + 35, 370);
      sGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.24)');
      sGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sGrad;
      ctx.fillRect(558, 294, 228, 302);
      ctx.restore();
    }

    // 3. Forrest Gump breathing & nodding gently on the bench + Floating White Feather
    warpCharacter(204, 606, 118, 158, Math.sin(t * 1.4) * 1.8, Math.sin(t * 2.1) * -2.6, 8);
    warpCharacter(234, 605, 54, 65, Math.sin(t * 1.4 + 0.5) * 3.0, Math.sin(t * 2.1) * -3.2, 6);

    // Floating Forrest Gump white feather drifting in the breeze
    const fCycle = (t * 0.11) % 1;
    const fx = 115 + Math.sin(t * 1.35) * 46 + Math.cos(t * 0.7) * 18;
    const fy = 225 + fCycle * 365 + Math.sin(t * 2.7) * 8;
    const fRot = Math.sin(t * 1.35) * 0.48;
    const fAlpha = fCycle < 0.12 ? (fCycle / 0.12) : (fCycle > 0.88 ? (1 - fCycle) / 0.12 : 1);
    ctx.save();
    ctx.globalAlpha = fAlpha * 0.92;
    ctx.translate(fx, fy);
    ctx.rotate(fRot);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 4.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-14, 3);
    ctx.lineTo(13, -3);
    ctx.stroke();
    ctx.restore();

    // 4. OASIS Band Live Concert on Stage (Liam, Noel, Drummer, Bassist)
    warpCharacter(874, 354, 116, 234, Math.sin(beat * 0.5) * 5.2, -Math.abs(Math.sin(beat)) * 4.4, 10);
    warpCharacter(1002, 382, 124, 206, Math.sin(beat * 0.5 + 1.1) * 5.8, -Math.abs(Math.sin(beat + 0.5)) * 4.8, 10);
    warpCharacter(1148, 426, 64, 78, Math.sin(beat) * 3.6, -Math.abs(Math.sin(beat * 2)) * 4.6, 6);
    warpCharacter(1258, 392, 112, 196, Math.sin(beat * 0.5 + 2.2) * 5.4, -Math.abs(Math.sin(beat + 1.0)) * 4.8, 10);

    // Sweeping concert stage spotlights behind Oasis
    for (let s = 0; s < 2; s++) {
      const ang = Math.sin(t * (1.1 + s * 0.35) + s * 2.0) * 0.28;
      ctx.save();
      ctx.translate(980 + s * 280, 588);
      ctx.rotate(ang);
      ctx.fillStyle = s === 0 ? 'rgba(0, 217, 255, 0.06)' : 'rgba(236, 72, 153, 0.06)';
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(-75, -340);
      ctx.lineTo(75, -340);
      ctx.lineTo(12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Drummer cymbal crash flashes & Oasis kick-drum thump ring
    const kickPulse = Math.pow(Math.max(0, Math.sin(beat)), 4);
    if (kickPulse > 0.25) {
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${(kickPulse * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(1188, 552, 34 + kickPulse * 7, 0, Math.PI * 2);
      ctx.stroke();
      [[1131, 456], [1237, 456]].forEach(([cx, cy], idx) => {
        if ((Math.floor(beat / Math.PI) + idx) % 2 === 0) {
          ctx.fillStyle = `rgba(254, 240, 138, ${(kickPulse * 0.75).toFixed(2)})`;
          ctx.fillRect(cx - 10, cy - 2, 20, 4);
          ctx.fillRect(cx - 2, cy - 8, 4, 16);
        }
      });
      ctx.restore();
    }

    // Guitar strumming sparks + floating pixel musical notes
    [[1060, 506], [1308, 508]].forEach(([gx, gy], idx) => {
      const strum = Math.sin(beat * 2 + idx * 1.5);
      if (strum > 0.65) {
        ctx.fillStyle = idx === 0 ? '#fde047' : '#38bdf8';
        ctx.fillRect(gx + Math.sin(t * 20) * 6, gy + Math.cos(t * 17) * 6, 4, 4);
      }
    });
    const notes = ['♪', '♫', '♪'];
    ctx.font = 'bold 16px monospace';
    for (let n = 0; n < 3; n++) {
      const nc = (t * 0.38 + n * 0.33) % 1;
      const nx = 955 + n * 165 + Math.sin(t * 2.4 + n) * 14;
      const ny = 420 - nc * 95;
      ctx.fillStyle = `rgba(56, 189, 248, ${((1 - nc) * 0.72).toFixed(2)})`;
      ctx.fillText(notes[n], nx, ny);
    }

    // 5. THE BEATLES Walking in Staggered Stride on Abbey Road
    const beatles = [
      [874, 650, 120, 174],
      [1002, 666, 108, 158],
      [1118, 682, 102, 142],
      [1320, 663, 118, 161]
    ];
    beatles.forEach(([bx, by, bw, bh], idx) => {
      const wp = t * 4.8 + idx * 1.35;
      const strideX = Math.sin(wp) * 4.5;
      const strideBob = -Math.abs(Math.sin(wp)) * 4.2;
      warpCharacter(bx, by, bw, bh, strideX, strideBob, 9);
    });

    // 6. Spinning Neon Ferris Wheel (cx=1502, cy=336, r=135, clipped above skyline y < 462)
    ctx.save();
    ctx.beginPath();
    ctx.rect(1355, 190, 300, 272);
    ctx.clip();
    const fcx = 1502;
    const fcy = 336;
    const fr = 134;
    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * Math.PI * 2 + t * 0.38;
      const gx = fcx + Math.cos(ang) * fr;
      const gy = fcy + Math.sin(ang) * fr;
      const pulse = 0.55 + 0.45 * Math.sin(t * 4 + k);
      ctx.strokeStyle = k % 2 === 0
        ? `rgba(236, 72, 153, ${(0.36 * pulse).toFixed(2)})`
        : `rgba(56, 189, 248, ${(0.32 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fcx, fcy);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      ctx.fillStyle = k % 2 === 0 ? '#f472b6' : '#38bdf8';
      ctx.fillRect(gx - 4, gy - 4, 8, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx - 2, gy - 2, 4, 4);
    }
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(fcx, fcy, 8 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 7. Car Headlights (VW Fusca & London Taxi), Neon Signs & Twinkling Night Sky Stars
    const hlPulse = 0.65 + 0.35 * Math.sin(t * 5.2);
    [[1504, 814, 15], [1621, 814, 15], [690, 756, 8], [741, 756, 8]].forEach(([hx, hy, hr]) => {
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.34 * hlPulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.65 * hlPulse).toFixed(2)})`;
      ctx.fillRect(hx - 2, hy - 2, 4, 4);
    });

    // Twinkling pixel stars & occasional shooting star in the sky
    const starCoords = [[88, 64], [154, 112], [248, 48], [312, 28], [392, 86], [1265, 58], [1362, 118], [1426, 72], [1612, 138]];
    starCoords.forEach(([sx, sy], idx) => {
      const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.6 + idx * 1.7));
      ctx.fillStyle = `rgba(255, 255, 255, ${tw.toFixed(2)})`;
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
      if (tw > 0.82) {
        ctx.fillRect(sx - 5, sy - 1, 10, 2);
        ctx.fillRect(sx - 1, sy - 5, 2, 10);
      }
    });

    const shootCycle = (t * 0.22) % 1;
    if (shootCycle < 0.18) {
      const sp = shootCycle / 0.18;
      const stX = 1480 - sp * 420;
      const stY = 34 + sp * 115;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - sp).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(stX, stY);
      ctx.lineTo(stX + 42, stY - 12);
      ctx.stroke();
    }

    // Subtle neon sign pulse on 'oasis', 'RUN FORREST RUN', '東京', and gamepad icon
    const neonFlicker = (Math.floor(t * 11) % 17 === 0) ? 0.04 : (0.10 + Math.sin(t * 3.8) * 0.05);
    ctx.fillStyle = `rgba(236, 72, 153, ${neonFlicker.toFixed(3)})`;
    ctx.fillRect(18, 215, 118, 255);
    ctx.fillRect(1586, 468, 62, 175);
    ctx.fillStyle = `rgba(0, 217, 255, ${neonFlicker.toFixed(3)})`;
    ctx.fillRect(1022, 282, 300, 116);
    ctx.fillRect(1398, 522, 84, 78);

    ctx.restore();
  }

  drawMap1ParallaxBackground(ctx, camera, canvasWidth, canvasHeight) {
    ctx.save();
    const camX = camera.x;

    if (camX < 1080) {
      this.drawSectorLivingBackdrop(ctx, 'tokyo', camX, canvasWidth, canvasHeight, 1);
    } else if (camX < 1440) {
      const blend = (camX - 1080) / 360;
      this.drawSectorLivingBackdrop(ctx, 'tokyo', camX, canvasWidth, canvasHeight, 1);
      this.drawSectorLivingBackdrop(ctx, 'brazil', camX - 1280, canvasWidth, canvasHeight, blend);
    } else if (camX < 2330) {
      this.drawSectorLivingBackdrop(ctx, 'brazil', camX - 1280, canvasWidth, canvasHeight, 1);
    } else if (camX < 2690) {
      const blend = (camX - 2330) / 360;
      this.drawSectorLivingBackdrop(ctx, 'brazil', camX - 1280, canvasWidth, canvasHeight, 1);
      this.drawSectorLivingBackdrop(ctx, 'europe', camX - 2530, canvasWidth, canvasHeight, blend);
    } else if (camX < 3550) {
      this.drawSectorLivingBackdrop(ctx, 'europe', camX - 2530, canvasWidth, canvasHeight, 1);
    } else if (camX < 3910) {
      const blend = (camX - 3550) / 360;
      this.drawSectorLivingBackdrop(ctx, 'europe', camX - 2530, canvasWidth, canvasHeight, 1);
      this.drawSectorLivingBackdrop(ctx, 'egypt', camX - 3750, canvasWidth, canvasHeight, blend);
    } else if (camX < 5000) {
      this.drawSectorLivingBackdrop(ctx, 'egypt', camX - 3750, canvasWidth, canvasHeight, 1);
    } else if (camX < 5360) {
      const blend = (camX - 5000) / 360;
      this.drawSectorLivingBackdrop(ctx, 'egypt', camX - 3750, canvasWidth, canvasHeight, 1);
      this.drawSectorLivingBackdrop(ctx, 'newyork', camX - 5200, canvasWidth, canvasHeight, blend);
    } else {
      this.drawSectorLivingBackdrop(ctx, 'newyork', camX - 5200, canvasWidth, canvasHeight, 1);
    }

    ctx.restore();
  }

  drawMap2ParallaxBackground(ctx, camera, canvasWidth, canvasHeight) {
    ctx.save();
    const camX = camera.x;

    if (camX < 2160) {
      this.drawSectorLivingBackdrop(ctx, 'symbiote_city', camX, canvasWidth, canvasHeight, 1);
    } else if (camX < 2520) {
      const blend = (camX - 2160) / 360;
      this.drawSectorLivingBackdrop(ctx, 'symbiote_city', camX, canvasWidth, canvasHeight, 1);
      this.drawSectorLivingBackdrop(ctx, 'latveria', camX - 2400, canvasWidth, canvasHeight, blend);
    } else if (camX < 4560) {
      this.drawSectorLivingBackdrop(ctx, 'latveria', camX - 2400, canvasWidth, canvasHeight, 1);
    } else if (camX < 4920) {
      const blend = (camX - 4560) / 360;
      this.drawSectorLivingBackdrop(ctx, 'latveria', camX - 2400, canvasWidth, canvasHeight, 1);
      this.drawSectorLivingBackdrop(ctx, 'ruined_library', camX - 4800, canvasWidth, canvasHeight, blend);
    } else {
      this.drawSectorLivingBackdrop(ctx, 'ruined_library', camX - 4800, canvasWidth, canvasHeight, 1);
    }

    ctx.restore();
  }


  drawMapElements(ctx, camera, map) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    const vpWorldX = camera.x + 480;
    const vpWorldY = 344;

    map.platforms.forEach(plat => {
      const biome = plat.biome || 'tokyo';
      const isMap2Biome = true;

      if (plat.x + plat.width < camera.x - 80 || plat.x > camera.x + 1040) return;

      if (plat.isGround) {
        if (!isMap2Biome) {
          const deckDepth = 14;
          const deckPalettes = {
            tokyo:   ['#1e293b', '#334155', '#00d9ff'],
            brazil:  ['#1b4332', '#2d6a4f', '#52b788'],
            europe:  ['#334155', '#475569', '#38bdf8'],
            egypt:   ['#b47b44', '#d4a373', '#fde047'],
            newyork: ['#27272a', '#3f3f46', '#ff4400']
          };
          const dp = deckPalettes[biome] || deckPalettes.tokyo;
          const deckGrad = ctx.createLinearGradient(0, plat.y - deckDepth, 0, plat.y);
          deckGrad.addColorStop(0, dp[0]);
          deckGrad.addColorStop(1, dp[1]);
          ctx.fillStyle = deckGrad;
          ctx.fillRect(plat.x, plat.y - deckDepth, plat.width, deckDepth);

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
          ctx.lineWidth = 1.2;
          for (let jx = plat.x; jx < plat.x + plat.width; jx += 72) {
            const backJx = jx + (vpWorldX - jx) * 0.04;
            ctx.beginPath();
            ctx.moveTo(backJx, plat.y - deckDepth);
            ctx.lineTo(jx, plat.y);
            ctx.stroke();
          }
        }
      } else if (!isMap2Biome) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(plat.x + 6, plat.y + 8, plat.width, plat.height);
        this.draw3DBox(ctx, plat.x, plat.y, plat.width, plat.height, 0.055, vpWorldX, vpWorldY, {
          front: '#1e293b',
          sideLeft: '#0f172a',
          sideRight: '#475569',
          top: plat.moving ? '#38bdf8' : '#64748b',
          bottom: '#090d16',
          edge: plat.moving ? 'rgba(56, 189, 248, 0.65)' : 'rgba(255, 255, 255, 0.22)'
        });
      }

      if (plat.isGround) {
        if (isMap2Biome) {
          const bgStrip = this._getSeamlessBgCanvas(biome, 540);
          const visStart = Math.max(plat.x, Math.floor(camera.x - 40));
          const visEnd = Math.min(plat.x + plat.width, Math.ceil(camera.x + 1000));

          if (bgStrip) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(visStart, plat.y - 2, visEnd - visStart, plat.height + 4);
            ctx.clip();
            ctx.imageSmoothingEnabled = false;
            const scale = 540 / bgStrip.height;
            const rw = Math.max(1, Math.round(bgStrip.width * scale));
            const srcY = Math.max(0, Math.round(bgStrip.height * ((540 - 82) / 540)));
            const srcH = Math.max(1, bgStrip.height - srcY);
            const firstTile = Math.floor(visStart / rw) * rw;
            for (let tx = firstTile; tx < visEnd; tx += rw) {
              ctx.drawImage(bgStrip, 0, srcY, bgStrip.width, srcH, tx, plat.y - 2, rw, plat.height + 2);
            }
            ctx.restore();
          } else {
            ctx.fillStyle = '#29221e';
            ctx.fillRect(visStart, plat.y, visEnd - visStart, plat.height);
          }

          if (biome === 'symbiote_city') {
            ctx.fillStyle = 'rgba(180, 115, 40, 0.35)';
            ctx.fillRect(visStart, plat.y - 2, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(254, 243, 199, 0.55)';
            ctx.fillRect(visStart, plat.y, visEnd - visStart, 2);
          } else if (biome === 'latveria') {
            ctx.fillStyle = '#09140e';
            ctx.fillRect(visStart, plat.y - 3, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(34, 255, 102, 0.65)';
            ctx.fillRect(visStart, plat.y - 1, visEnd - visStart, 2);
          } else if (biome === 'tokyo') {
            ctx.fillStyle = '#090d16';
            ctx.fillRect(visStart, plat.y - 3, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(0, 217, 255, 0.65)';
            ctx.fillRect(visStart, plat.y - 1, visEnd - visStart, 2);
          } else if (biome === 'brazil') {
            ctx.fillStyle = '#142416';
            ctx.fillRect(visStart, plat.y - 3, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(132, 204, 22, 0.55)';
            ctx.fillRect(visStart, plat.y - 1, visEnd - visStart, 2);
          } else if (biome === 'europe') {
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(visStart, plat.y - 3, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
            ctx.fillRect(visStart, plat.y - 1, visEnd - visStart, 2);
          } else if (biome === 'egypt') {
            ctx.fillStyle = '#451a03';
            ctx.fillRect(visStart, plat.y - 3, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(251, 191, 36, 0.58)';
            ctx.fillRect(visStart, plat.y - 1, visEnd - visStart, 2);
          } else {
            ctx.fillStyle = '#1c100b';
            ctx.fillRect(visStart, plat.y - 3, visEnd - visStart, 2);
            ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
            ctx.fillRect(visStart, plat.y - 1, visEnd - visStart, 2);
          }
        } else if (biome === 'tokyo') {

          const gGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          gGrad.addColorStop(0, '#222538');
          gGrad.addColorStop(0.2, '#161928');
          gGrad.addColorStop(1, '#0d0f1a');
          ctx.fillStyle = gGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);


          ctx.fillStyle = '#00d9ff';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
          ctx.fillStyle = '#ff0055';
          for (let x = plat.x; x < plat.x + plat.width; x += 100) {
            ctx.fillRect(x + 20, plat.y + 12, 35, 3);
          }

        } else if (biome === 'brazil') {

          const gGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          gGrad.addColorStop(0, '#382212');
          gGrad.addColorStop(0.2, '#241408');
          gGrad.addColorStop(1, '#120903');
          ctx.fillStyle = gGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);


          ctx.fillStyle = '#2d6a4f';
          ctx.fillRect(plat.x, plat.y, plat.width, 6);
          ctx.fillStyle = '#52b788';
          for (let x = plat.x; x < plat.x + plat.width; x += 12) {
            ctx.fillRect(x, plat.y - 2, 4, 4);
          }

        } else if (biome === 'europe') {

          const gGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          gGrad.addColorStop(0, '#3a4454');
          gGrad.addColorStop(0.2, '#272e3b');
          gGrad.addColorStop(1, '#151921');
          ctx.fillStyle = gGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);


          ctx.strokeStyle = '#1b2029';
          ctx.lineWidth = 2;
          for (let x = plat.x; x < plat.x + plat.width; x += 30) {
            ctx.strokeRect(x, plat.y, 30, 20);
            ctx.strokeRect(x + 15, plat.y + 20, 30, 20);
          }

        } else if (biome === 'egypt') {

          const gGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          gGrad.addColorStop(0, '#d4a373');
          gGrad.addColorStop(0.15, '#b07d50');
          gGrad.addColorStop(1, '#4a2f16');
          ctx.fillStyle = gGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);


          ctx.fillStyle = '#faedcd';
          ctx.fillRect(plat.x, plat.y, plat.width, 5);


          ctx.strokeStyle = '#5e3c1e';
          ctx.lineWidth = 3;
          for (let x = plat.x; x < plat.x + plat.width; x += 85) {
            ctx.strokeRect(x, plat.y, 85, 40);
            ctx.fillStyle = '#ffdf7a';
            ctx.font = '10px sans-serif';
            ctx.fillText('𓀀 𓃠 𓆃', x + 15, plat.y + 26);
          }


          for (let tx = plat.x + 80; tx < plat.x + plat.width; tx += 360) {
            ctx.fillStyle = '#8f5c38';
            ctx.fillRect(tx - 6, plat.y - 45, 12, 45);
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.arc(tx, plat.y - 45, 14, 0, Math.PI);
            ctx.fill();

            const flameH = 18 + Math.sin(this.time * 12 + tx) * 5;
            ctx.fillStyle = '#ff3300';
            ctx.beginPath();
            ctx.moveTo(tx - 12, plat.y - 48);
            ctx.lineTo(tx, plat.y - 48 - flameH);
            ctx.lineTo(tx + 12, plat.y - 48);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.moveTo(tx - 6, plat.y - 48);
            ctx.lineTo(tx, plat.y - 52 - flameH * 0.6);
            ctx.lineTo(tx + 6, plat.y - 48);
            ctx.closePath();
            ctx.fill();
          }

        } else {

          const gGrad = ctx.createLinearGradient(0, plat.y, 0, plat.y + plat.height);
          gGrad.addColorStop(0, '#2a2d35');
          gGrad.addColorStop(0.3, '#1a1c22');
          gGrad.addColorStop(1, '#0d0e12');
          ctx.fillStyle = gGrad;
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);


          ctx.strokeStyle = '#0a0b0f';
          ctx.lineWidth = 3;
          for (let x = plat.x; x < plat.x + plat.width; x += 120) {
            ctx.beginPath();
            ctx.moveTo(x, plat.y);
            ctx.lineTo(x + 40, plat.y + 20);
            ctx.lineTo(x + 50, plat.y + 40);
            ctx.stroke();
          }


          ctx.fillStyle = 'rgba(255, 204, 0, 0.4)';
          for (let x = plat.x; x < plat.x + plat.width; x += 60) {
            ctx.fillRect(x, plat.y + 10, 30, 4);
          }


          ctx.fillStyle = 'rgba(50, 20, 20, 0.6)';
          for (let x = plat.x + 40; x < plat.x + plat.width; x += 180) {
            ctx.beginPath();
            ctx.arc(x, plat.y + 25, 8, 0, Math.PI * 2);
            ctx.fill();
          }


          ctx.fillStyle = '#3d4149';
          for (let x = plat.x + 100; x < plat.x + plat.width; x += 250) {
            ctx.fillRect(x, plat.y, 15, 8);
            ctx.fillRect(x + 20, plat.y, 8, 6);
          }
        }

      } else {

        if (biome === 'symbiote_city') {
          ctx.fillStyle = 'rgba(120, 75, 25, 0.35)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#451a03';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#fcd34d';
          ctx.fillRect(plat.x, plat.y, plat.width, 4);
          for (let rx = plat.x + 14; rx < plat.x + plat.width - 10; rx += 26) {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(rx, plat.y, 3, plat.height);
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(rx - 1, plat.y + 4, 5, 3);
          }
          if (plat.moving) {
            const sprayW = 10 + (Math.floor(this.time * 12) % 3) * 3;
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(plat.x + 12, plat.y + plat.height + 2, sprayW, 4);
            ctx.fillRect(plat.x + plat.width - 12 - sprayW, plat.y + plat.height + 2, sprayW, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(plat.x + 14, plat.y + plat.height + 2, 6, 2);
          }
        } else if (biome === 'latveria') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#09140e';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#22ff66';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
          ctx.fillStyle = '#065f46';
          for (let sx = plat.x + 16; sx < plat.x + plat.width - 12; sx += 24) {
            ctx.fillRect(sx, plat.y + 6, 12, 4);
          }
          if (plat.moving) {
            const pulseH = 6 + (Math.floor(this.time * 14) % 3) * 3;
            ctx.fillStyle = '#10b981';
            ctx.fillRect(plat.x + 14, plat.y + plat.height + 2, 14, pulseH);
            ctx.fillRect(plat.x + plat.width - 28, plat.y + plat.height + 2, 14, pulseH);
            ctx.fillStyle = '#bbf7d0';
            ctx.fillRect(plat.x + 18, plat.y + plat.height + 2, 6, 4);
            ctx.fillRect(plat.x + plat.width - 24, plat.y + plat.height + 2, 6, 4);
          }
        } else if (biome === 'ruined_library') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#1c100b';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#5c2d16';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(plat.x, plat.y, plat.width, 4);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(plat.x + 2, plat.y + 2, 5, plat.height - 4);
          ctx.fillRect(plat.x + plat.width - 7, plat.y + 2, 5, plat.height - 4);
          for (let bx = plat.x + 12; bx < plat.x + plat.width - 14; bx += 8) {
            ctx.fillStyle = (bx % 24 === 0) ? '#991b1b' : ((bx % 16 === 0) ? '#1e40af' : '#166534');
            ctx.fillRect(bx, plat.y + 6, 6, plat.height - 8);
          }
          if (plat.moving) {
            const glowH = 4 + (Math.floor(this.time * 12) % 3) * 2;
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(plat.x + 16, plat.y + plat.height + 2, 12, glowH);
            ctx.fillRect(plat.x + plat.width - 28, plat.y + plat.height + 2, 12, glowH);
          }
        } else if (biome === 'tokyo') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#090d16';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#00d9ff';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
          ctx.fillStyle = '#ff2a85';
          for (let sx = plat.x + 14; sx < plat.x + plat.width - 12; sx += 24) {
            ctx.fillRect(sx, plat.y + 7, 12, 4);
          }
        } else if (biome === 'brazil') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#1c1208';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#65a30d';
          ctx.fillRect(plat.x, plat.y, plat.width, 4);
          for (let rx = plat.x + 14; rx < plat.x + plat.width - 10; rx += 22) {
            ctx.fillStyle = '#3f2613';
            ctx.fillRect(rx, plat.y + 4, 4, plat.height - 4);
          }
        } else if (biome === 'europe') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#334155';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
          ctx.fillStyle = '#1e293b';
          for (let rx = plat.x + 12; rx < plat.x + plat.width - 10; rx += 20) {
            ctx.fillRect(rx, plat.y + 6, 10, 6);
          }
        } else if (biome === 'egypt') {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#451a03';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(plat.x, plat.y, plat.width, 4);
          for (let rx = plat.x + 16; rx < plat.x + plat.width - 12; rx += 24) {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(rx, plat.y + 4, 3, plat.height - 4);
          }
        } else {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.fillRect(plat.x + 4, plat.y + 5, plat.width, plat.height);
          ctx.fillStyle = '#18181b';
          ctx.fillRect(plat.x - 2, plat.y - 2, plat.width + 4, plat.height + 4);
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(plat.x, plat.y, plat.width, 3);
          ctx.fillStyle = '#27272a';
          for (let rx = plat.x + 12; rx < plat.x + plat.width - 8; rx += 22) {
            ctx.fillRect(rx, plat.y + 7, 6, 6);
          }
        }

        if (plat.moving && biome !== 'symbiote_city' && biome !== 'latveria' && biome !== 'ruined_library') {
          const thrusters = 6 + (Math.floor(this.time * 14) % 3) * 3;
          const thrusterColor = biome === 'brazil' ? '#52b788' : (biome === 'egypt' ? '#fbbf24' : (biome === 'newyork' ? '#ff5500' : '#00d9ff'));
          ctx.fillStyle = thrusterColor;
          ctx.fillRect(plat.x + 14, plat.y + plat.height + 1, 12, thrusters);
          ctx.fillRect(plat.x + plat.width - 26, plat.y + plat.height + 1, 12, thrusters);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(plat.x + 17, plat.y + plat.height + 1, 6, 3);
          ctx.fillRect(plat.x + plat.width - 23, plat.y + plat.height + 1, 6, 3);
        }
      }
    });


    if (map.destructibles) {
      map.destructibles.forEach(obj => {
        if (obj.destroyed) return;
        ctx.save();
        ctx.translate(obj.x, obj.y);

        const objectBiome = obj.biome || 'tokyo';
        if (obj.type === 'barrel') {
          const barrelColors = {
            tokyo: ['#4f107a', '#c026d3', '#240044'],
            brazil: ['#31572c', '#76a743', '#18351a'],
            europe: ['#475569', '#94a3b8', '#1e293b'],
            egypt: ['#8f5c38', '#f6bd60', '#4a2f16'],
            newyork: ['#4b5563', '#9ca3af', '#1f2937'],
            symbiote_city: ['#451a03', '#9a3412', '#1c1917'],
            latveria: ['#14532d', '#3f6212', '#141815'],
            ruined_library: ['#4c1d24', '#92400e', '#1c100d']
          }[objectBiome] || ['#4b5563', '#9ca3af', '#1f2937'];
          const bGrad = ctx.createLinearGradient(0, 0, obj.width, 0);
          bGrad.addColorStop(0, barrelColors[0]);
          bGrad.addColorStop(0.5, barrelColors[1]);
          bGrad.addColorStop(1, barrelColors[2]);
          ctx.fillStyle = bGrad;
          ctx.fillRect(0, 0, obj.width, obj.height);
          ctx.strokeStyle = '#14110f';
          ctx.lineWidth = 2;
          ctx.strokeRect(0, 0, obj.width, obj.height);
          ctx.fillStyle = '#1c1917';
          ctx.fillRect(0, 6, obj.width, 4);
          ctx.fillRect(0, obj.height - 10, obj.width, 4);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(obj.width / 2 - 4, obj.height / 2 - 4, 8, 8);
        } else {
          const crateColors = {
            tokyo: '#1e3a5f', brazil: '#61482b', europe: '#4a5568', egypt: '#a66a3f', newyork: '#3f4650',
            symbiote_city: '#573b26', latveria: '#4a3b2c', ruined_library: '#6b3e26'
          };
          ctx.fillStyle = crateColors[objectBiome] || crateColors.newyork;
          ctx.fillRect(0, 0, obj.width, obj.height);
          ctx.strokeStyle = objectBiome === 'egypt' ? '#ffdf7a' : '#1c130d';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(0, 0, obj.width, obj.height);
          ctx.beginPath();
          ctx.moveTo(2, 2);
          ctx.lineTo(obj.width - 2, obj.height - 2);
          ctx.stroke();
        }
        ctx.restore();
      });
    }

    if (camera.x < 120) {
      ctx.save();
      const barGrad = ctx.createLinearGradient(0, 0, 22, 0);
      barGrad.addColorStop(0, 'rgba(0, 217, 255, 0.55)');
      barGrad.addColorStop(1, 'rgba(0, 217, 255, 0)');
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, 0, 22, 460);
      ctx.strokeStyle = '#00d9ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(4, 460);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }


  drawPlayer(ctx, camera, p) {
    if (p.isInvulnerable && Math.floor(this.time * 20) % 2 === 0) {
      return;
    }

    const charId = p.characterId || 'claudio';
    const isRunning = Math.abs(p.vx) > 0.1 && p.onGround;
    const isCrouching = p.isCrouching && p.onGround;

    if ((charId === 'claudio' && this.claudioSprites && this.claudioSprites.loaded) ||
        (charId === 'jessica' && this.jessicaSprites && this.jessicaSprites.loaded)) {
      ctx.save();
      const px = p.x - camera.x + p.width / 2;
      const py = p.y - camera.y + p.height;
      ctx.translate(px, py);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(0, -1, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      if (charId === 'claudio' && (p.swordStacks || 0) >= 2) {
        ctx.save();
        const auraRx = 26 + Math.sin(this.time * 16) * 4;
        const auraTilt = Math.sin(this.time * 10) * 0.25;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(0, -30, auraRx, 10, auraTilt, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, -30, auraRx, 10, auraTilt, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      let img = null;
      let frameKey = 'idle';
      let targetH = 70;
      if (charId === 'claudio') {
        const s = this.claudioSprites;
        if (p.isSpinning) { img = s.tornado; frameKey = 'tornado'; }
        else if (p.isAttacking) {
          const isFirst = (p.swordComboStep % 2 === 0);
          img = isFirst ? s.slash1 : s.slash2;
          frameKey = isFirst ? 'slash1' : 'slash2';
        }
        else if (!p.onGround) { img = s.jump; frameKey = 'jump'; }
        else if (isCrouching) { img = s.crouch; frameKey = 'crouch'; targetH = 58; }
        else if (isRunning) {
          const r1 = (Math.floor(this.time * 10) % 2 === 0);
          img = r1 ? s.run1 : s.run2;
          frameKey = r1 ? 'run1' : 'run2';
        }
        else { img = s.idle; frameKey = 'idle'; }
      } else {
        const s = this.jessicaSprites;
        if (p.aimY < 0 && !isCrouching) {
          if (p.shootFlashTimer > 0 || p.shootRecoil) { img = s.aim_up_shoot; frameKey = 'aim_up_shoot'; }
          else { img = s.aim_up; frameKey = 'aim_up'; }
        } else if (p.shootFlashTimer > 0 || p.shootRecoil) { img = s.shoot; frameKey = 'shoot'; }
        else if (isCrouching) { img = s.snipe; frameKey = 'snipe'; targetH = 58; }
        else if (!p.onGround) { img = s.jump; frameKey = 'jump'; }
        else if (isRunning) { img = (Math.floor(this.time * 10) % 2 === 0) ? s.run1 : s.run2; frameKey = 'run'; }
        else { img = s.idle; frameKey = 'idle'; }
      }

      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        let scaleX = p.facing || 1;
        if (p.isSpinning && charId === 'claudio') {
          scaleX = (Math.cos(p.spinAngle) >= 0 ? 1 : -1);
        }
        const bob = isRunning ? Math.abs(Math.sin(this.time * 16)) * -3 : Math.sin(this.time * 4) * -1;
        ctx.scale(scaleX, 1);

        let drawW = 0;
        let drawH = targetH;
        if (charId === 'claudio') {
          const claudioAnchors = {
            idle:    { ax: 0.24, baseH: 140 },
            crouch:  { ax: 0.40, baseH: 140 },
            run1:    { ax: 0.57, baseH: 140 },
            run2:    { ax: 0.57, baseH: 140 },
            jump:    { ax: 0.47, baseH: 140 },
            slash1:  { ax: 0.20, baseH: 140 },
            slash2:  { ax: 0.29, baseH: 140 },
            tornado: { ax: 0.50, baseH: 140 }
          };
          const anc = claudioAnchors[frameKey] || { ax: 0.45, baseH: 140 };
          const pxScale = targetH / anc.baseH;
          drawW = img.naturalWidth * pxScale;
          drawH = img.naturalHeight * pxScale;
          ctx.drawImage(img, -drawW * anc.ax, -drawH + 2 + bob, drawW, drawH);
        } else if (frameKey === 'aim_up' || frameKey === 'aim_up_shoot') {
          const pxScale = targetH / 140;
          drawW = img.naturalWidth * pxScale;
          drawH = img.naturalHeight * pxScale;
          const ax = frameKey === 'aim_up_shoot' ? 0.33 : 0.41;
          ctx.drawImage(img, -drawW * ax, -drawH + 2 + bob, drawW, drawH);
        } else {
          const aspect = img.naturalWidth / img.naturalHeight;
          drawH = targetH;
          drawW = drawH * aspect;
          ctx.drawImage(img, -drawW * 0.45, -drawH + 2 + bob, drawW, drawH);
        }

        if (charId === 'claudio' && p.isAttacking) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.arc(26, -34, 68, -0.95, 0.92);
          ctx.stroke();

          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(30, -34, 72, -0.82, 0.80);
          ctx.stroke();

          if (p.swordComboStep % 2 === 0) {
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(18, -36);
            ctx.lineTo(118, -36);
            ctx.stroke();
          }
          ctx.restore();
        }

        if (charId === 'jessica' && ((p.headshotCount || 0) % 4 === 3)) {
          ctx.fillStyle = '#fde047';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          const gx = (frameKey === 'aim_up' || frameKey === 'aim_up_shoot') ? 22 : drawW * 0.45;
          const gy = (frameKey === 'aim_up' || frameKey === 'aim_up_shoot') ? -90 : -drawH * 0.56;
          ctx.arc(gx, gy, 4.5 + Math.sin(this.time * 18) * 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }

      if (charId === 'claudio' && (p.swordStacks || 0) > 0) {
        for (let st = 0; st < 3; st++) {
          ctx.fillStyle = st < p.swordStacks ? '#38bdf8' : 'rgba(148, 163, 184, 0.35)';
          ctx.beginPath();
          ctx.arc(-10 + st * 10, -76, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (p.playerIndex !== undefined) {
        const tagTxt = p.playerIndex === 0 ? '1P' : '2P';
        ctx.font = 'bold 7px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeText(tagTxt, 0, -84);
        ctx.fillStyle = p.playerIndex === 0 ? '#00d9ff' : '#ffaa00';
        ctx.fillText(tagTxt, 0, -84);
      }
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(p.x - camera.x + p.width / 2, p.y - camera.y + p.height / 2);


    let spinScaleX = 1;
    if (p.isSpinning && p.weapon === 'AXE') {


      spinScaleX = Math.cos(p.spinAngle) * p.facing;
      

      if (Math.abs(Math.cos(p.spinAngle)) < 0.1) {
        spinScaleX = 0.1 * p.facing;
      }
    }




    const displayDirection = (p.isSpinning && p.weapon === 'AXE') ? spinScaleX : p.facing;
    const characterScale = 1.14;
    ctx.translate(0, -3);
    ctx.scale((displayDirection || p.facing) * characterScale, characterScale);


    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(0, p.height / 2 - 1, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const runCycle = isRunning ? Math.sin(this.time * (p.characterId === 'claudio' ? 20 : 16)) : 0;
    const breathe = Math.sin(this.time * 4) * 1.5;


    if (isRunning && !p.isAttacking) {
      ctx.rotate(runCycle * 0.08);
    }


    if (p.isAttacking && charId === 'claudio') {
      ctx.rotate(p.facing * 0.15);
      ctx.translate(p.facing * 8, -3);
    }


    if (p.weapon === 'BOW' && charId === 'jessica' && isRunning) {
      ctx.rotate(p.facing * 0.06);
    }


    let skinColor = '#e8b896';
    let pantsColor = '#0f172a';
    let bootsColor = '#05070a';
    
    if (charId === 'jessica') {
      skinColor = '#fcd5be';
      pantsColor = '#64748b';
      bootsColor = '#0f172a';
    } else if (charId === 'marco') {
      skinColor = '#f0be8b';
      pantsColor = '#4a5b3a';
      bootsColor = '#1c1f24';
    } else if (charId === 'tarma') {
      skinColor = '#e6b280';
      pantsColor = '#78654b';
      bootsColor = '#2b1d0c';
    } else if (charId === 'fio') {
      skinColor = '#f5c6a5';
      pantsColor = '#5c4838';
      bootsColor = '#2d241e';
    }


    const hipY = isCrouching ? 8 : 4;
    const torsoY = isCrouching ? 0 : -8 + breathe;


    ctx.fillStyle = pantsColor;
    if (isCrouching) {

      ctx.fillRect(-10, 8, 12, 10);
      ctx.fillRect(2, 10, 10, 8);

      ctx.fillStyle = bootsColor;
      ctx.fillRect(-12, 16, 14, 6);
      ctx.fillRect(2, 16, 14, 6);
      if (charId === 'jessica') {

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-12, 18, 5, 4);
        ctx.fillRect(11, 18, 5, 4);
        ctx.fillRect(-12, 21, 14, 2);
        ctx.fillRect(2, 21, 14, 2);
      }
    } else if (p.onGround) {

      const leg1Angle = runCycle * 0.6;
      const leg2Angle = -runCycle * 0.6;


      ctx.save();
      ctx.translate(-4, hipY);
      ctx.rotate(leg2Angle);
      ctx.fillRect(-3, 0, 7, 14);
      if (charId === 'jessica') {

        ctx.fillStyle = '#475569';
        ctx.fillRect(-4, 4, 2, 6);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, 12, 10, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-4, 14, 3, 4);
        ctx.fillRect(-4, 17, 10, 2);
      } else {
        ctx.fillStyle = bootsColor;
        ctx.fillRect(-4, 12, 10, 6);
      }
      ctx.restore();


      ctx.save();
      ctx.translate(4, hipY);
      ctx.rotate(leg1Angle);
      ctx.fillStyle = pantsColor;
      ctx.fillRect(-3, 0, 7, 14);
      if (charId === 'jessica') {

        ctx.fillStyle = '#475569';
        ctx.fillRect(5, 4, 2, 6);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, 12, 10, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(3, 14, 3, 4);
        ctx.fillRect(-4, 17, 10, 2);
      } else {
        ctx.fillStyle = bootsColor;
        ctx.fillRect(-4, 12, 10, 6);
      }
      ctx.restore();
    } else {

      ctx.fillRect(-8, hipY, 7, 10);
      ctx.fillRect(2, hipY - 2, 7, 8);
      ctx.fillStyle = bootsColor;
      ctx.fillRect(-9, hipY + 8, 9, 6);
      ctx.fillRect(2, hipY + 5, 9, 6);
      if (charId === 'jessica') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-9, hipY + 12, 9, 2);
        ctx.fillRect(2, hipY + 9, 9, 2);
      }
    }


    ctx.save();
    ctx.translate(0, torsoY);

    if (charId === 'claudio') {


      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-15, -9, 8, 14);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-14, -7, 6, 5);
      

      const shirtGrad = ctx.createLinearGradient(-8, -12, 10, 4);
      shirtGrad.addColorStop(0, '#ffffff');
      shirtGrad.addColorStop(0.7, '#f8fafc');
      shirtGrad.addColorStop(1, '#e2e8f0');
      ctx.fillStyle = shirtGrad;
      ctx.fillRect(-8, -12, 18, 16);


      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(-1, -12);
      ctx.lineTo(4, -5);
      ctx.lineTo(8, -12);
      ctx.closePath();
      ctx.fill();


      ctx.fillStyle = skinColor;
      ctx.beginPath();
      ctx.moveTo(1, -12);
      ctx.lineTo(4, -6);
      ctx.lineTo(7, -12);
      ctx.closePath();
      ctx.fill();


      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.lineTo(-2, -6);
      ctx.lineTo(2, -12);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(9, -12);
      ctx.lineTo(6, -6);
      ctx.lineTo(3, -12);
      ctx.closePath();
      ctx.fill();


      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(3, -2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(3, 2, 1.5, 0, Math.PI * 2);
      ctx.fill();


      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, 2, 18, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-1, 2, 6, 5);

    } else if (charId === 'jessica') {


      ctx.fillStyle = '#1e1b18';
      ctx.fillRect(-14, -14, 7, 18);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-14, -10, 7, 2);
      ctx.fillRect(-14, -2, 7, 2);

      ctx.fillStyle = '#00d9ff';
      ctx.fillRect(-13, -18, 2, 5);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(-10, -19, 2, 6);
      ctx.fillStyle = '#00d9ff';
      ctx.fillRect(-7, -17, 2, 4);


      const topGrad = ctx.createLinearGradient(-8, -12, 10, 4);
      topGrad.addColorStop(0, '#18181b');
      topGrad.addColorStop(0.5, '#09090b');
      topGrad.addColorStop(1, '#000000');
      ctx.fillStyle = topGrad;
      ctx.fillRect(-8, -12, 18, 16);


      ctx.fillStyle = '#27272a';
      ctx.fillRect(-3, -14, 10, 4);


      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.lineTo(8, 2);
      ctx.lineTo(6, 4);
      ctx.lineTo(-8, -10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(-1, -5, 3, 3);


      ctx.fillStyle = '#334155';
      ctx.fillRect(-8, 2, 18, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-1, 2, 5, 4);

    } else if (charId === 'marco') {

      ctx.fillStyle = '#303b26';
      ctx.fillRect(-15, -10, 8, 14);
      ctx.fillStyle = '#445336';
      ctx.fillRect(-14, -8, 6, 4);

      ctx.fillStyle = '#d92626';
      ctx.fillRect(-8, -12, 18, 16);
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(-2, -12, 8, 5);
      ctx.fillStyle = '#222';
      ctx.fillRect(-8, 2, 18, 4);
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(-1, 2, 5, 4);

    } else if (charId === 'tarma') {

      ctx.fillStyle = '#4a2f16';
      ctx.fillRect(-14, -10, 7, 14);
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(-8, -12, 18, 16);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-2, -12, 6, 6);
      ctx.fillStyle = '#1e1b18';
      ctx.fillRect(-8, 2, 18, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-1, 2, 5, 4);

    } else if (charId === 'fio') {

      ctx.fillStyle = '#3a2818';
      ctx.fillRect(-13, -9, 6, 12);
      ctx.fillStyle = '#d7c4a8';
      ctx.fillRect(-8, -12, 18, 16);
      ctx.fillStyle = '#2b2319';
      ctx.fillRect(-5, -12, 3, 14);
      ctx.fillRect(4, -12, 3, 14);
      ctx.fillRect(-8, 2, 18, 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-1, 2, 4, 4);
    }


    ctx.fillStyle = skinColor;
    ctx.fillRect(-4, -22, 12, 10);

    if (charId === 'claudio') {


      ctx.fillStyle = '#171412';
      ctx.fillRect(-5, -25, 14, 5);
      ctx.fillRect(-6, -23, 3, 4);


      ctx.fillStyle = '#261f1a';
      ctx.fillRect(-3, -24, 11, 2);


      ctx.fillStyle = '#14100e';
      ctx.fillRect(3, -19, 3, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -19, 1, 1);


      ctx.fillStyle = '#181412';
      ctx.fillRect(2, -21, 5, 1.5);


      ctx.fillStyle = '#181412';
      ctx.fillRect(3, -15, 6, 1.5);


      ctx.fillStyle = '#181412';
      ctx.fillRect(3, -13, 4, 2.5);


      if (p.hasWarPaint || p.weapon === 'AXE' || charId === 'claudio') {
        ctx.save();
        ctx.fillStyle = '#dc2626';
        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = 4;
        ctx.fillRect(4, -24, 2.5, 12);
        ctx.fillStyle = '#ff4466';
        ctx.fillRect(4, -19, 2, 2);
        ctx.restore();
      }


      ctx.fillStyle = skinColor;
      ctx.fillRect(-6, -19, 3, 4);


      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(-6, -17, 2, 2);


      const glint = Math.abs(Math.sin(this.time * 8));
      if (glint > 0.4) {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 10;
        ctx.fillRect(-7, -18, 3, 3);
        ctx.shadowBlur = 0;
      }

    } else if (charId === 'jessica') {


      ctx.fillStyle = '#1e1510';

      ctx.fillRect(-7, -25, 16, 26);
      ctx.fillRect(-8, -18, 6, 20);
      ctx.fillRect(5, -18, 6, 20);


      ctx.fillStyle = '#2d1e17';
      ctx.fillRect(-5, -26, 14, 6);

      ctx.fillStyle = '#3a271e';
      ctx.fillRect(-4, -24, 5, 4);
      ctx.fillRect(2, -24, 6, 4);


      ctx.fillStyle = '#1c130d';
      ctx.fillRect(3, -19, 3, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -19, 1, 1);


      ctx.fillStyle = '#261811';
      ctx.fillRect(2, -21, 5, 1.2);


      ctx.fillStyle = '#e07a7a';
      ctx.fillRect(3, -14, 4, 1.5);


      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-5, -17, 1.5, 1.5);

    } else if (charId === 'marco') {

      ctx.fillStyle = '#111';
      ctx.fillRect(4, -19, 3, 2);
      ctx.fillStyle = '#d9aa38';
      ctx.fillRect(-6, -24, 14, 4);
      ctx.fillStyle = '#ff1a1a';
      ctx.fillRect(-6, -22, 15, 4);

      const bandanaWave1 = Math.sin(this.time * 22) * 5;
      const bandanaWave2 = Math.cos(this.time * 18) * 6;
      ctx.beginPath();
      ctx.moveTo(-6, -20);
      ctx.quadraticCurveTo(-14, -20 + bandanaWave1, -22, -18 + bandanaWave2);
      ctx.lineTo(-20, -15 + bandanaWave2);
      ctx.quadraticCurveTo(-12, -17 + bandanaWave1, -6, -17);
      ctx.fill();

    } else if (charId === 'tarma') {

      ctx.fillStyle = '#18181b';
      ctx.fillRect(-6, -26, 14, 6);
      ctx.beginPath();
      ctx.moveTo(-3, -26);
      ctx.lineTo(0, -29);
      ctx.lineTo(3, -26);
      ctx.fill();


      ctx.fillStyle = '#09090b';
      ctx.fillRect(1, -19, 8, 4);
      ctx.fillStyle = '#00d9ff';
      ctx.fillRect(2, -18, 3, 1.5);

    } else if (charId === 'fio') {

      ctx.fillStyle = '#452b1b';
      ctx.fillRect(-5, -23, 12, 5);


      ctx.fillStyle = '#3f5734';
      ctx.beginPath();
      ctx.ellipse(0, -23, 10, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(2, -25, 2, 2);


      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(3, -19, 5, 4);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillRect(4, -18, 3, 2);
    }


    let aimAngle = 0;
    if (p.aimY < 0) {
      aimAngle = p.aimX !== 0 ? -Math.PI / 4 : -Math.PI / 2;
    } else if (p.aimY > 0 && !p.onGround) {
      aimAngle = Math.PI / 2;
    }


    let axeSwingAngle = 0;
    
    if (p.isSpinning && p.weapon === 'AXE') {

      axeSwingAngle = p.spinAngle;
      aimAngle = axeSwingAngle;
      

      ctx.globalAlpha = 0.7 + Math.sin(p.spinAngle * 4) * 0.3;
    } else if (p.isAttacking && p.weapon === 'AXE') {

      const attackProgress = 1 - (p.meleeAttackTime / 0.4);
      

      axeSwingAngle = -Math.PI / 2 + (attackProgress * Math.PI);
      aimAngle = axeSwingAngle;
    }

    ctx.save();
    ctx.translate(4, -3);
    ctx.rotate(aimAngle);


    const recoil = p.shootRecoil ? -5 : 0;
    ctx.translate(recoil, 0);


    this.drawWeaponSprite(ctx, p.weapon, p.isAttacking || p.isSpinning, p.meleeAttackTime, p.isSpinning);

    ctx.globalAlpha = 1.0;


    if (charId === 'claudio') {

      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = 2;
      ctx.fillRect(-6, -5, 7, 7);
      ctx.shadowBlur = 0;
      

      ctx.fillStyle = skinColor;
      ctx.fillRect(-1, -4, 7, 6);
      

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(2, -5, 3, 7);
      ctx.fillStyle = '#00d9ff';
      ctx.fillRect(2.5, -4, 2, 2);
      

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(4, -2, 5, 5);
      ctx.fillStyle = skinColor;
      ctx.fillRect(5, -1, 3, 2);
    } else {
      ctx.fillStyle = skinColor;
      ctx.fillRect(-4, -3, 8, 5);
      ctx.fillStyle = '#222';
      ctx.fillRect(2, -2, 5, 5);
    }


    if (p.shootFlashTimer > 0) {
      this.drawMuzzleFlash(ctx, 22, -2, p.weapon);
    }

    ctx.restore();


    if (p.meleeTimer > 0) {
      this.drawMeleeSlash(ctx, p.meleeTimer, charId, p.weapon === 'AXE');
    }

    ctx.restore();


    if (p.playerIndex !== undefined) {
      ctx.fillStyle = p.playerIndex === 0 ? '#00d9ff' : '#ffaa00';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 4;
      ctx.fillText(p.playerIndex === 0 ? '1P' : '2P', 0, -32);
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }


  _getSpectralClaudioSprite(frameKey) {
    if (!this._spectralClaudioCache) this._spectralClaudioCache = {};
    if (this._spectralClaudioCache[frameKey]) return this._spectralClaudioCache[frameKey];

    const s = this.claudioSprites;
    const src = s && s[frameKey];
    if (!src || !src.complete || !src.naturalWidth) return null;

    const off = document.createElement('canvas');
    off.width = src.naturalWidth;
    off.height = src.naturalHeight;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;

    octx.drawImage(src, 0, 0);
    octx.globalCompositeOperation = 'source-atop';
    const grad = octx.createLinearGradient(0, 0, off.width, off.height);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.68)');
    grad.addColorStop(0.65, 'rgba(14, 165, 233, 0.62)');
    grad.addColorStop(1, 'rgba(244, 63, 94, 0.62)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, off.width, off.height);
    octx.globalCompositeOperation = 'source-over';

    this._spectralClaudioCache[frameKey] = off;
    return off;
  }

  drawWindClone(ctx, camera, wc, owner) {
    if (!wc || wc.isDead) return;

    const cx = wc.x - camera.x + wc.width / 2;
    const cy = wc.y - camera.y + wc.height;

    if (owner && !owner.isDead && !owner.inSlug) {
      const ox = owner.x - camera.x + owner.width / 2;
      const oy = owner.y - camera.y + owner.height * 0.52;
      const tx = cx;
      const ty = cy - 26;
      const midX = (ox + tx) * 0.5;
      const midY = (oy + ty) * 0.5 - 16 + Math.sin(this.time * 8) * 5;

      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(midX, midY, tx, ty);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -this.time * 75;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(midX, midY, tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    const claudioAnchors = {
      idle:    { ax: 0.24, baseH: 140 },
      run1:    { ax: 0.57, baseH: 140 },
      run2:    { ax: 0.57, baseH: 140 },
      jump:    { ax: 0.47, baseH: 140 },
      slash1:  { ax: 0.20, baseH: 140 },
      slash2:  { ax: 0.29, baseH: 140 },
      tornado: { ax: 0.50, baseH: 140 }
    };

    const isRunning = Math.abs(wc.vx) > 0.2 && wc.onGround;
    let frameKey = 'idle';
    if (wc.isSpinning) frameKey = 'tornado';
    else if (wc.isAttacking) frameKey = (wc.swordComboStep % 2 === 0) ? 'slash1' : 'slash2';
    else if (!wc.onGround) frameKey = 'jump';
    else if (isRunning) frameKey = (Math.floor(this.time * 12) % 2 === 0) ? 'run1' : 'run2';

    const specImg = this._getSpectralClaudioSprite(frameKey);
    const anc = claudioAnchors[frameKey] || { ax: 0.45, baseH: 140 };
    const pxScale = 70 / anc.baseH;

    if (specImg && wc.afterimages && wc.afterimages.length > 0) {
      const dw = specImg.width * pxScale;
      const dh = specImg.height * pxScale;
      wc.afterimages.forEach(ghost => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, (ghost.life / 0.18) * 0.34);
        ctx.translate(ghost.x - camera.x + wc.width / 2, ghost.y - camera.y + wc.height);
        ctx.scale(ghost.facing || 1, 1);
        ctx.drawImage(specImg, -dw * anc.ax, -dh + 2, dw, dh);
        ctx.restore();
      });
    }

    ctx.save();
    ctx.translate(cx, cy);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -2, 22 + Math.sin(this.time * 14) * 3, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    const hoverBob = Math.sin(this.time * 9) * -2.5;
    let scaleX = wc.facing || 1;
    if (wc.isSpinning) scaleX = (Math.cos(wc.spinAngle) >= 0 ? 1 : -1);

    ctx.save();
    ctx.globalAlpha = 0.84 + Math.sin(this.time * 16) * 0.10;
    ctx.scale(scaleX, 1);

    if (specImg) {
      const dw = specImg.width * pxScale;
      const dh = specImg.height * pxScale;
      ctx.drawImage(specImg, -dw * anc.ax, -dh + 2 + hoverBob, dw, dh);
    } else {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
      ctx.fillRect(-12, -52 + hoverBob, 24, 50);
    }

    if (wc.isAttacking || wc.isSpinning) {
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(26, -34, 66, -0.95, 0.92);
      ctx.stroke();

      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(30, -34, 70, -0.82, 0.80);
      ctx.stroke();
    }
    ctx.restore();

    const pct = Math.max(0, wc.life / wc.maxLife);
    ctx.fillStyle = 'rgba(9, 12, 18, 0.75)';
    ctx.fillRect(-18, -80, 36, 3.5);
    ctx.fillStyle = pct < 0.25 ? '#f43f5e' : '#38bdf8';
    ctx.fillRect(-18, -80, 36 * pct, 3.5);

    ctx.font = 'bold 6px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2.5;
    ctx.strokeText('GÊMEO', 0, -85);
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('GÊMEO', 0, -85);

    ctx.restore();
  }

  drawSpiritSlashFlashes(ctx, camera, flashes) {
    if (!flashes || flashes.length === 0) return;
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    flashes.forEach(f => {
      const a = Math.max(0, f.life / f.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 10 * a;
      ctx.beginPath();
      ctx.moveTo(f.x1, f.y1);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 3.5 * a;
      ctx.beginPath();
      ctx.moveTo(f.x1, f.y1);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  drawStudent(ctx, camera, s) {
    if (!s || s.isDead) return;
    if (s.invulnTimer > 0 && Math.floor(this.time * 24) % 2 === 0) return;

    ctx.save();
    const sx = s.x - camera.x + s.width / 2;
    const sy = s.y - camera.y + s.height;
    ctx.translate(sx, sy);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, -1, s.isPet ? 15 : 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (s.isPet) {
      const bob = s.onGround ? Math.abs(Math.sin(s.animTime * 13)) * -3.0 : -2.0;
      const pSprites = this.petSprites;
      const isPouncing = !s.onGround || (s.pounceTimer && s.pounceTimer > 0);
      const isMoving = Math.abs(s.vx || 0) > 0.35;
      const frameNum = isPouncing ? 2 : (isMoving && Math.floor(s.animTime * 10) % 2 === 1 ? 2 : 1);
      const petImg = pSprites ? pSprites[`${s.petType}_${frameNum}`] : null;

      if (petImg && petImg.complete && petImg.naturalWidth > 0) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.scale(s.facing || 1, 1);
        const targetH = 40;
        const drawW = targetH * (petImg.naturalWidth / petImg.naturalHeight);
        ctx.drawImage(petImg, -drawW / 2, -targetH + 2 + bob, drawW, targetH);
        ctx.restore();
      } else {
        ctx.fillStyle = s.petType === 'persa' ? '#fef3c7' : (s.petType === 'poodle' ? '#a89078' : '#fb923c');
        ctx.fillRect(-10, -24 + bob, 20, 18);
      }

      for (let h = 0; h < s.maxHits; h++) {
        ctx.fillStyle = h < s.hitsLeft ? '#fbbf24' : 'rgba(255,255,255,0.2)';
        ctx.fillRect(-12 + h * 5, -44, 4, 3);
      }
      const timePct = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(-12, -40, 24, 2.5);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-12, -40, 24 * timePct, 2.5);
      ctx.restore();
      return;
    }

    const bob = Math.abs(Math.sin(s.animTime * 11)) * -2.5;
    const stSprites = this.studentSprites;
    const prefix = s.role === 'book' ? 'leo' : (s.role === 'pencil' ? 'bia' : 'gabi');
    const frameKey = Math.floor(s.animTime * 8) % 2 === 0 ? `${prefix}_1` : `${prefix}_2`;
    const stImg = stSprites ? stSprites[frameKey] : null;

    if (stImg && stImg.complete && stImg.naturalWidth > 0) {
      ctx.save();
      ctx.scale(s.facing || 1, 1);
      const targetH = 44;
      const drawW = targetH * (stImg.naturalWidth / stImg.naturalHeight);
      ctx.drawImage(stImg, -drawW / 2, -targetH + 2 + bob, drawW, targetH);
      ctx.restore();
    } else {
      const shirt = s.role === 'book' ? '#2563eb' : (s.role === 'pencil' ? '#dc2626' : '#7c3aed');
      ctx.save();
      ctx.scale(s.facing || 1, 1);
      ctx.translate(0, bob);
      ctx.fillStyle = shirt;
      ctx.fillRect(-6, -24, 13, 14);
      ctx.fillStyle = '#f5c6a5';
      ctx.beginPath();
      ctx.arc(1, -30, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let h = 0; h < s.maxHits; h++) {
      ctx.fillStyle = h < s.hitsLeft ? '#22ff66' : 'rgba(255,255,255,0.2)';
      ctx.fillRect(-12 + h * 5, -45, 4, 3);
    }
    const timePct = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-12, -41, 24, 2.5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-12, -41, 24 * timePct, 2.5);

    ctx.restore();
  }


  drawWeaponSprite(ctx, weapon, isAttacking = false, attackTime = 0, isSpinning = false) {
    switch (weapon) {
      case 'AXE':

        ctx.save();
        

        if (isAttacking || isSpinning) {
          ctx.shadowColor = isSpinning ? '#ff3300' : '#ffd700';
          ctx.shadowBlur = isSpinning ? 25 : 15 + Math.sin(this.time * 40) * 5;
        }

        ctx.translate(6, -8);
        

        const handleGrad = ctx.createLinearGradient(0, 8, 0, 12);
        handleGrad.addColorStop(0, '#2d1f0c');
        handleGrad.addColorStop(0.5, '#3d2f1f');
        handleGrad.addColorStop(1, '#1a1816');
        ctx.fillStyle = handleGrad;
        ctx.fillRect(-10, 8, 24, 5);
        

        ctx.strokeStyle = '#4a3625';
        ctx.lineWidth = 1;
        for (let x = -8; x < 14; x += 4) {
          ctx.beginPath();
          ctx.moveTo(x, 8);
          ctx.lineTo(x, 13);
          ctx.stroke();
        }
        

        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-7, 9, 5, 3);
        ctx.fillRect(0, 9, 5, 3);
        ctx.fillRect(7, 9, 5, 3);
        

        ctx.fillStyle = '#ffd700';
        for (let x = -5; x <= 9; x += 7) {
          ctx.beginPath();
          ctx.arc(x, 10.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }


        ctx.fillStyle = '#ffd700';
        ctx.fillRect(12, 6, 6, 9);
        ctx.fillStyle = '#b8860b';
        ctx.fillRect(13, 7, 4, 1);
        ctx.fillRect(13, 13, 4, 1);


        ctx.fillStyle = '#0d1117';
        ctx.beginPath();
        ctx.moveTo(15, 7);
        ctx.lineTo(30, -8);
        ctx.quadraticCurveTo(36, 11, 30, 26);
        ctx.lineTo(15, 13);
        ctx.closePath();
        ctx.fill();


        ctx.strokeStyle = '#f0f0f0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(30, -8);
        ctx.quadraticCurveTo(36, 11, 30, 26);
        ctx.stroke();


        ctx.fillStyle = '#ffee00';
        ctx.shadowColor = '#ffcc00';
        ctx.shadowBlur = 8;
        

        ctx.fillRect(19, 5, 8, 2);
        ctx.fillRect(21, 9, 5, 2);
        ctx.fillRect(20, 13, 6, 2);
        

        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, 6);
        ctx.lineTo(24, 6);
        ctx.lineTo(22, 4);
        ctx.stroke();

        ctx.shadowBlur = 0;


        ctx.fillStyle = '#d4af37';
        ctx.beginPath();
        ctx.moveTo(10, 4);
        ctx.lineTo(12, 6);
        ctx.lineTo(12, 14);
        ctx.lineTo(10, 16);
        ctx.fill();


        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.moveTo(27, -9);
        ctx.lineTo(30, -8);
        ctx.lineTo(29, -6);
        ctx.fill();


        if (isAttacking || isSpinning) {
          const trailCount = isSpinning ? 12 : 5;
          for (let i = 0; i < trailCount; i++) {
            ctx.fillStyle = isSpinning ? 
              `rgba(255, 100, 0, ${0.9 - i * 0.06})` :
              `rgba(255, 215, 0, ${0.6 - i * 0.1})`;
            ctx.fillRect(25 + i * 3, 6 - i * 1.5, 4, 10 + i * 0.5);
          }
          

          if (isSpinning) {
            ctx.strokeStyle = `rgba(255, 215, 0, ${0.8 - Math.sin(this.time * 30) * 0.3})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(30, 10, 15 + Math.sin(this.time * 20) * 5, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        ctx.restore();
        break;

      case 'BOW':

        ctx.save();
        ctx.translate(6, -2);
        

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, -6, 5, 12);
        ctx.fillStyle = '#00d9ff';
        ctx.fillRect(1, -3, 3, 6);


        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3.5;
        ctx.beginPath();

        ctx.moveTo(2, -5);
        ctx.quadraticCurveTo(8, -16, 2, -24);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(2, 5);
        ctx.quadraticCurveTo(8, 16, 2, 24);
        ctx.stroke();


        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.moveTo(3, -6);
        ctx.quadraticCurveTo(7, -15, 3, -22);
        ctx.moveTo(3, 6);
        ctx.quadraticCurveTo(7, 15, 3, 22);
        ctx.stroke();


        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(2, -24);
        ctx.lineTo(-4, 0);
        ctx.lineTo(2, 24);
        ctx.stroke();


        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-6, -1, 24, 2);
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.moveTo(18, -3);
        ctx.lineTo(24, 0);
        ctx.lineTo(18, 3);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#c084fc';
        ctx.fillRect(-6, -3, 3, 2);
        ctx.fillRect(-6, 1, 3, 2);

        ctx.shadowBlur = 0;
        ctx.restore();
        break;

      case 'HMG':

        ctx.fillStyle = '#2d3748';
        ctx.fillRect(0, -5, 18, 7);
        ctx.fillStyle = '#1a202c';
        ctx.fillRect(4, 2, 8, 7);
        ctx.fillStyle = '#718096';
        ctx.fillRect(18, -4, 6, 4);
        ctx.fillStyle = '#ff9900';
        ctx.fillRect(6, -7, 4, 2);
        break;

      case 'SHOTGUN':

        ctx.fillStyle = '#61482b';
        ctx.fillRect(-2, -3, 8, 6);
        ctx.fillStyle = '#2d3748';
        ctx.fillRect(6, -5, 16, 7);
        ctx.fillStyle = '#111';
        ctx.fillRect(20, -5, 4, 3);
        ctx.fillRect(20, -1, 4, 3);
        break;

      case 'ROCKET':

        ctx.fillStyle = '#3b4a2c';
        ctx.fillRect(-6, -7, 26, 9);
        ctx.fillStyle = '#ff3300';
        ctx.fillRect(20, -6, 5, 7);
        ctx.fillStyle = '#111';
        ctx.fillRect(2, -10, 4, 3);
        break;

      case 'FLAME':

        ctx.fillStyle = '#c53030';
        ctx.fillRect(0, -6, 16, 8);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(16, -4, 6, 4);
        ctx.fillStyle = '#00d9ff';
        ctx.fillRect(22, -3, 2, 2);
        break;

      case 'LASER':

        ctx.fillStyle = '#edf2f7';
        ctx.fillRect(0, -5, 18, 7);
        ctx.fillStyle = '#00d9ff';
        ctx.fillRect(4, -3, 10, 3);
        ctx.fillStyle = '#4a5568';
        ctx.fillRect(18, -4, 5, 5);
        break;

      default:

        ctx.fillStyle = '#4a5568';
        ctx.fillRect(0, -4, 12, 5);
        ctx.fillStyle = '#1a202c';
        ctx.fillRect(-2, 0, 5, 6);
        break;
    }
  }


  drawMuzzleFlash(ctx, x, y, weapon) {
    ctx.save();
    ctx.translate(x, y);

    const size = weapon === 'SHOTGUN' ? 24 : (weapon === 'HMG' ? 16 : 10);
    const colorCore = weapon === 'LASER' ? '#00ffff' : (weapon === 'FLAME' ? '#ff3300' : '#ffffff');
    const colorOuter = weapon === 'LASER' ? '#0088ff' : (weapon === 'FLAME' ? '#ffaa00' : '#ff9900');


    ctx.fillStyle = colorOuter;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, -size * 0.6);
    ctx.lineTo(size * 0.7, 0);
    ctx.lineTo(size * 1.3, 0);
    ctx.lineTo(size * 0.7, 0);
    ctx.lineTo(size, size * 0.6);
    ctx.closePath();
    ctx.fill();


    ctx.fillStyle = colorCore;
    ctx.beginPath();
    ctx.arc(4, 0, size * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }


  drawMeleeSlash(ctx, timer, charId = 'claudio', isAxe = false) {
    ctx.save();
    
    if (isAxe || charId === 'claudio') {

      const progress = 1 - (timer / 0.4);
      const startAngle = -Math.PI * 0.7 + progress * 1.2;
      const endAngle = Math.PI * 0.7 + progress * 1.2;


      ctx.strokeStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 20;
      ctx.lineWidth = 8;

      ctx.beginPath();
      ctx.arc(18, 0, 50, startAngle, endAngle);
      ctx.stroke();


      ctx.strokeStyle = '#ffffff';
      ctx.shadowBlur = 15;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(18, 0, 48, startAngle, endAngle);
      ctx.stroke();


      ctx.strokeStyle = '#ffee00';
      ctx.shadowBlur = 10;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(18, 0, 45, startAngle, endAngle);
      ctx.stroke();


      const midAngle = (startAngle + endAngle) / 2;
      const axeX = 18 + Math.cos(midAngle) * 45;
      const axeY = Math.sin(midAngle) * 45;

      ctx.save();
      ctx.translate(axeX, axeY);
      ctx.rotate(midAngle + Math.PI / 2);


      ctx.fillStyle = '#11161d';
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.lineTo(8, -12);
      ctx.lineTo(12, 0);
      ctx.lineTo(8, 12);
      ctx.lineTo(-8, 6);
      ctx.closePath();
      ctx.fill();


      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-4, -8, 10, 3);
      ctx.fillRect(-4, 5, 10, 3);


      ctx.fillStyle = '#3d2f1f';
      ctx.fillRect(-12, -2, 8, 4);

      ctx.restore();


      for (let a = startAngle; a < endAngle; a += 0.3) {
        const px = 18 + Math.cos(a) * (45 + Math.random() * 8);
        const py = Math.sin(a) * (45 + Math.random() * 8);
        ctx.fillStyle = Math.random() > 0.5 ? '#ffcc00' : '#ffffff';
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }

    } else {

      const slashColor = '#00d9ff';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.shadowColor = slashColor;
      ctx.shadowBlur = 10;
      ctx.lineWidth = 4;

      const progress = 1 - timer;
      const startAngle = -Math.PI / 3 + progress * 0.5;
      const endAngle = Math.PI / 3 + progress * 0.5;

      ctx.beginPath();
      ctx.arc(10, 0, 30, startAngle, endAngle);
      ctx.stroke();


      ctx.fillStyle = '#cbd5e0';
      ctx.fillRect(14, -2, 16, 4);
      ctx.fillStyle = '#ff0055';
      ctx.fillRect(10, -3, 4, 6);
    }

    ctx.restore();
  }


  drawSlug(ctx, camera, slug, driverChar = 'claudio') {
    ctx.save();
    ctx.translate(slug.x - camera.x + slug.width / 2, slug.y - camera.y + slug.height / 2);
    ctx.scale(slug.facing, 1);

    const bounce = Math.sin(this.time * 12) * (Math.abs(slug.vx) > 0.1 ? 2 : 0.5);


    ctx.fillStyle = '#1a202c';
    ctx.beginPath();
    ctx.roundRect(-30, 10, 60, 16, 8);
    ctx.fill();


    ctx.fillStyle = '#4a5568';
    for (let wx = -20; wx <= 20; wx += 13) {
      ctx.beginPath();
      ctx.arc(wx, 18, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffcc00';
      ctx.beginPath();
      ctx.arc(wx, 18, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a5568';
    }


    ctx.save();
    ctx.translate(0, bounce);

    const chassisGrad = ctx.createLinearGradient(0, -18, 0, 10);
    if (slug.tarmaBuffed) {
      chassisGrad.addColorStop(0, '#785b2e');
      chassisGrad.addColorStop(0.6, '#4f3b1b');
      chassisGrad.addColorStop(1, '#2d1f0c');
    } else {
      chassisGrad.addColorStop(0, '#4a658a');
      chassisGrad.addColorStop(0.6, '#2e4361');
      chassisGrad.addColorStop(1, '#1b2a3f');
    }
    ctx.fillStyle = chassisGrad;


    ctx.beginPath();
    ctx.moveTo(-26, 10);
    ctx.lineTo(26, 10);
    ctx.lineTo(22, -10);
    ctx.lineTo(-20, -10);
    ctx.closePath();
    ctx.fill();


    ctx.fillStyle = slug.tarmaBuffed ? '#ffcc00' : '#fff';
    ctx.font = '10px sans-serif';
    ctx.fillText('★', -4, 4);


    ctx.fillStyle = '#718096';
    ctx.fillRect(-28, -6, 6, 6);
    if (Math.random() < 0.3) {
      ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
      ctx.beginPath();
      ctx.arc(-32 - Math.random() * 6, -6 - Math.random() * 4, 4 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }


    ctx.fillStyle = slug.tarmaBuffed ? '#5c4520' : '#3b5373';
    ctx.beginPath();
    ctx.arc(0, -12, 14, Math.PI, 0);
    ctx.fill();


    ctx.fillStyle = '#1a202c';
    ctx.fillRect(-8, -16, 16, 4);


    if (slug.isOccupied) {
      const dChar = slug.driverCharacterId || driverChar;
      if (dChar === 'claudio') {

        ctx.fillStyle = '#dfad88';
        ctx.fillRect(-4, -24, 8, 8);
        ctx.fillStyle = '#171412';
        ctx.fillRect(-5, -26, 10, 4);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(0, -25, 2, 8);
        ctx.fillStyle = '#181412';
        ctx.fillRect(0, -18, 4, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-5, -20, 2, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-6, -16, 12, 4);
      } else if (dChar === 'tarma') {
        ctx.fillStyle = '#e6b280';
        ctx.fillRect(-4, -24, 8, 8);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-5, -26, 10, 4);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(-1, -21, 6, 3);
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(-6, -16, 12, 4);
      } else if (dChar === 'fio') {
        ctx.fillStyle = '#f5c6a5';
        ctx.fillRect(-4, -24, 8, 8);
        ctx.fillStyle = '#3f5734';
        ctx.fillRect(-5, -26, 10, 4);
        ctx.fillStyle = '#222';
        ctx.strokeRect(0, -21, 4, 3);
        ctx.fillStyle = '#d7c4a8';
        ctx.fillRect(-6, -16, 12, 4);
      } else {
        ctx.fillStyle = '#f0be8b';
        ctx.fillRect(-4, -24, 8, 8);
        ctx.fillStyle = '#ff1a1a';
        ctx.fillRect(-5, -24, 10, 3);
        ctx.fillStyle = '#d92626';
        ctx.fillRect(-6, -16, 12, 4);
      }
    }


    ctx.save();
    ctx.translate(4, -10);
    ctx.rotate(slug.cannonAngle || 0);
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(0, -4, 26, 8);
    ctx.fillStyle = '#1a202c';
    ctx.fillRect(22, -5, 6, 10);
    ctx.restore();


    ctx.fillStyle = '#1a202c';
    ctx.fillRect(12, 0, 14, 4);
    ctx.fillRect(14, 4, 12, 4);

    ctx.restore();
    ctx.restore();
  }


  drawExecutionEffects(ctx, camera, effects) {
    if (!effects || effects.length === 0) return;

    const palette = {
      tokyo: ['#1e293b', '#00d9ff'],
      brazil: ['#355e3b', '#a0ff3c'],
      europe: ['#475569', '#ffcc00'],
      egypt: ['#8f5c38', '#ffd700']
    };

    ctx.save();
    effects.forEach(effect => {
      const [armor, accent] = palette[effect.biome] || palette.tokyo;
      const progress = Math.max(0, effect.life / effect.maxLife);
      const split = effect.split * (effect.direction || 1);

      ctx.save();
      ctx.translate(effect.x - camera.x, effect.y - camera.y - effect.rise);
      ctx.globalAlpha = progress;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14 * progress;


      ctx.save();
      ctx.translate(-split, -effect.split * 0.22);
      ctx.rotate(-0.18 * (effect.direction || 1));
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(-1, -18);
      ctx.lineTo(-2, 19);
      ctx.lineTo(-15, 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(-12, -8, 9, 3);
      ctx.restore();


      ctx.save();
      ctx.translate(split, effect.split * 0.22);
      ctx.rotate(0.18 * (effect.direction || 1));
      ctx.fillStyle = armor;
      ctx.beginPath();
      ctx.moveTo(14, -22);
      ctx.lineTo(1, -18);
      ctx.lineTo(2, 19);
      ctx.lineTo(15, 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(3, -8, 9, 3);
      ctx.restore();


      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, -30);
      ctx.lineTo(4, 27);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.globalAlpha = progress * 0.45;
      ctx.beginPath();
      ctx.moveTo(-3, -30);
      ctx.lineTo(4, 27);
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }


  drawEnemy(ctx, camera, e) {
    const s = this.enemySprites;
    if (s && s.loaded) {
      ctx.save();
      const ex = e.x - camera.x + e.width / 2;
      const ey = e.y - camera.y + e.height;
      ctx.translate(ex, ey);

      if (e.type === 'drone') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 32, 16, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.beginPath();
        ctx.ellipse(0, -1, e.type === 'beast' ? 22 : 17, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      let img = null;
      let targetH = 62;
      const isFiring = (e.attackFlashTimer && e.attackFlashTimer > 0) || (e.shootTimer !== undefined && e.shootTimer < 0.22);
      const animStep = Math.floor((this.time * (e.type === 'beast' ? 11 : 8)) + (e.id || 0) * 10) % 2;

      if (e.type === 'beast') {
        img = (!e.onGround || isFiring || animStep === 1) ? s.beast_2 : s.beast_1;
        targetH = 56;
      } else if (e.type === 'drone') {
        img = (isFiring || animStep === 1) ? s.drone_2 : s.drone_1;
        targetH = 58;
      } else if (e.type === 'shield') {
        img = (isFiring || animStep === 1) ? s.shield_2 : s.shield_1;
        targetH = 68;
      } else if (e.type === 'rocket_trooper') {
        img = isFiring ? s.rocket_2 : (animStep === 0 ? s.rocket_1 : s.rocket_2);
        targetH = 64;
      } else {
        img = isFiring ? s.soldier_2 : (Math.abs(e.vx) > 0.2 && animStep === 1 ? s.soldier_2 : s.soldier_1);
        targetH = 62;
      }

      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        if (e.flashTimer > 0) {
          ctx.globalAlpha = 0.6;
        }

        const hoverY = e.type === 'drone' ? Math.sin(this.time * 9 + e.id) * 4 - 8 : (Math.abs(e.vx) > 0.3 ? Math.abs(Math.sin(this.time * 14 + e.id)) * -2.5 : 0);
        ctx.scale(e.facing || -1, 1);
        const drawW = targetH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -drawW * 0.48, -targetH + 2 + hoverY, drawW, targetH);

        if (e.type === 'rocket_trooper' && e.shootTimer > 0 && e.shootTimer < 0.45) {
          ctx.filter = 'none';
          ctx.strokeStyle = 'rgba(255, 36, 68, 0.72)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(drawW * 0.35, -targetH * 0.68);
          ctx.lineTo(drawW * 0.35 + 160, -targetH * 0.68);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        if (e.type === 'beast' && (!e.onGround || e.pounceTimer > 0)) {
          ctx.filter = 'none';
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(16, -24, 22, -0.8, 0.7);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (e.hp < e.maxHp && e.hp > 0) {
        const bw = 30;
        const pct = Math.max(0, Math.min(1, e.hp / e.maxHp));
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(-bw / 2 - 1, -targetH - 9, bw + 2, 5);
        ctx.fillStyle = pct > 0.45 ? '#ef4444' : '#fbbf24';
        ctx.fillRect(-bw / 2, -targetH - 8, bw * pct, 3);
      }

      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(e.x - camera.x + e.width / 2, e.y - camera.y + e.height / 2);


    ctx.translate(0, -2);
    ctx.scale(e.facing * 1.1, 1.1);

    if (e.flashTimer > 0) {
      ctx.globalAlpha = 0.6;
    }

    const biome = e.biome || 'tokyo';


    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, e.height / 2 - 1, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.type === 'soldier') {
      const walk = Math.sin(this.time * 12 + e.id) * 0.4;

      if (biome === 'tokyo') {

        ctx.fillStyle = '#111424';
        ctx.fillRect(-6 + walk * 4, 4, 5, 12);
        ctx.fillRect(2 - walk * 4, 4, 5, 12);
        ctx.fillStyle = '#00d9ff';
        ctx.fillRect(-6 + walk * 4, 8, 5, 2);
        ctx.fillRect(2 - walk * 4, 8, 5, 2);

        ctx.fillStyle = '#1e243b';
        ctx.fillRect(-7, -8, 14, 14);
        ctx.fillStyle = '#ff0055';
        ctx.fillRect(-7, -2, 14, 2);


        ctx.fillStyle = '#0a0d18';
        ctx.fillRect(-4, -18, 10, 10);
        ctx.fillStyle = '#00d9ff';
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 6;
        ctx.fillRect(0, -15, 6, 3);
        ctx.shadowBlur = 0;


        ctx.fillStyle = '#2d3748';
        ctx.fillRect(2, -5, 18, 5);
        ctx.fillStyle = '#00d9ff';
        ctx.fillRect(8, -4, 6, 2);

      } else if (biome === 'brazil') {

        ctx.fillStyle = '#2d3b24';
        ctx.fillRect(-6 + walk * 4, 4, 5, 12);
        ctx.fillRect(2 - walk * 4, 4, 5, 12);

        ctx.fillStyle = '#415233';
        ctx.fillRect(-7, -8, 14, 14);
        ctx.fillStyle = '#61472a';
        ctx.fillRect(-7, -1, 14, 3);


        ctx.fillStyle = '#e8a974';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#d91414';
        ctx.fillRect(-5, -17, 11, 4);
        ctx.fillRect(-7, -15, 3, 6);


        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(-2, -3, 6, 4);
        ctx.fillStyle = '#1a202c';
        ctx.fillRect(2, -4, 16, 4);

      } else if (biome === 'europe') {

        ctx.fillStyle = '#1c2233';
        ctx.fillRect(-6 + walk * 4, 4, 5, 12);
        ctx.fillRect(2 - walk * 4, 4, 5, 12);
        ctx.fillStyle = '#000';
        ctx.fillRect(-7 + walk * 4, 12, 7, 5);
        ctx.fillRect(1 - walk * 4, 12, 7, 5);

        ctx.fillStyle = '#203254';
        ctx.fillRect(-7, -8, 14, 14);
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(-1, -6, 2, 2);
        ctx.fillRect(-1, -2, 2, 2);


        ctx.fillStyle = '#f0be8b';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#152238';
        ctx.fillRect(-6, -19, 13, 5);
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(0, -18, 3, 2);


        ctx.fillStyle = '#4a2f1b';
        ctx.fillRect(-2, -4, 18, 4);
        ctx.fillStyle = '#8a99ad';
        ctx.fillRect(12, -4, 6, 3);

      } else {

        ctx.fillStyle = '#2c1e13';
        ctx.fillRect(-6 + walk * 4, 4, 5, 12);
        ctx.fillRect(2 - walk * 4, 4, 5, 12);

        ctx.fillStyle = '#b07d50';
        ctx.fillRect(-7, -8, 14, 14);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-6, -8, 12, 6);
        ctx.fillStyle = '#0066cc';
        ctx.fillRect(-3, -6, 6, 3);


        ctx.fillStyle = '#e8a974';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-5, -20, 11, 6);
        ctx.fillStyle = '#0066cc';
        ctx.fillRect(-5, -17, 11, 2);


        ctx.fillStyle = '#ffd700';
        ctx.fillRect(2, -4, 18, 4);
        ctx.fillStyle = '#ff3300';
        ctx.fillRect(16, -5, 4, 6);
      }

    } else if (e.type === 'shield') {
      if (biome === 'tokyo') {

        ctx.fillStyle = '#111424';
        ctx.fillRect(-6, 2, 12, 14);
        ctx.fillStyle = '#1a2238';
        ctx.fillRect(-8, -10, 14, 14);

        ctx.fillStyle = '#0a0d18';
        ctx.fillRect(-4, -18, 10, 9);
        ctx.fillStyle = '#ff0055';
        ctx.fillRect(1, -15, 5, 2);


        ctx.fillStyle = 'rgba(0, 217, 255, 0.45)';
        ctx.fillRect(6, -20, 10, 36);
        ctx.strokeStyle = '#00d9ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(6, -20, 10, 36);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(9, -10, 4, 14);

      } else if (biome === 'brazil') {

        ctx.fillStyle = '#3d2514';
        ctx.fillRect(-6, 2, 12, 14);
        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(-8, -10, 14, 14);

        ctx.fillStyle = '#e8a974';
        ctx.fillRect(-4, -18, 10, 9);
        ctx.fillStyle = '#2b7a4b';
        ctx.fillRect(1, -15, 5, 3);


        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(6, -22, 12, 38);
        ctx.strokeStyle = '#a0ff3c';
        ctx.lineWidth = 2;
        ctx.strokeRect(6, -22, 12, 38);
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(9, -15, 6, 4);
        ctx.fillStyle = '#ff3300';
        ctx.fillRect(9, -2, 6, 6);

      } else if (biome === 'europe') {

        ctx.fillStyle = '#334155';
        ctx.fillRect(-6, 2, 12, 14);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-8, -10, 14, 14);


        ctx.fillStyle = '#475569';
        ctx.fillRect(-4, -19, 11, 10);
        ctx.fillStyle = '#000';
        ctx.fillRect(1, -15, 5, 2);


        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(6, -22, 11, 38);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(6, -22, 11, 38);

        ctx.fillStyle = '#d91414';
        ctx.fillRect(7, -6, 9, 4);
        ctx.fillRect(10, -16, 3, 24);

      } else {

        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-6, 2, 12, 14);
        ctx.fillStyle = '#292524';
        ctx.fillRect(-8, -10, 14, 14);


        ctx.fillStyle = '#1c1917';
        ctx.fillRect(-4, -20, 11, 11);
        ctx.beginPath();
        ctx.moveTo(-3, -20);
        ctx.lineTo(-1, -26);
        ctx.lineTo(2, -20);
        ctx.moveTo(3, -20);
        ctx.lineTo(5, -26);
        ctx.lineTo(8, -20);
        ctx.fill();
        ctx.fillStyle = '#ff0033';
        ctx.fillRect(2, -16, 4, 2);


        ctx.fillStyle = '#ffd700';
        ctx.fillRect(6, -22, 12, 38);
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.strokeRect(6, -22, 12, 38);
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(12, -3, 4, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (e.type === 'rocket_trooper') {
      if (biome === 'tokyo') {
        ctx.fillStyle = '#111424';
        ctx.fillRect(-6, 4, 12, 12);
        ctx.fillRect(-8, -8, 14, 14);
        ctx.fillStyle = '#0a0d18';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(1, -15, 4, 3);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-8, -14, 28, 7);
        ctx.fillStyle = '#00d9ff';
        ctx.fillRect(18, -13, 4, 5);

      } else if (biome === 'brazil') {
        ctx.fillStyle = '#2d3b24';
        ctx.fillRect(-6, 4, 12, 12);
        ctx.fillRect(-8, -8, 14, 14);
        ctx.fillStyle = '#e8a974';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#ff4400';
        ctx.fillRect(-5, -18, 12, 5);

        ctx.fillStyle = '#1e381f';
        ctx.fillRect(-8, -14, 28, 7);
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(18, -13, 4, 5);

      } else if (biome === 'europe') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(-6, 4, 12, 12);
        ctx.fillRect(-8, -8, 14, 14);
        ctx.fillStyle = '#f0be8b';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#854d0e';
        ctx.fillRect(-4, -16, 10, 4);

        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(-8, -14, 28, 8);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(18, -14, 4, 8);

      } else {
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-6, 4, 12, 12);
        ctx.fillRect(-8, -8, 14, 14);
        ctx.fillStyle = '#e8a974';
        ctx.fillRect(-3, -16, 8, 8);
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-4, -18, 10, 6);

        ctx.fillStyle = '#ffd700';
        ctx.fillRect(-8, -14, 28, 7);
        ctx.fillStyle = '#ff0033';
        ctx.fillRect(18, -14, 5, 7);
      }

    } else if (e.type === 'drone') {
      const hover = Math.sin(this.time * 8 + e.id) * 3;
      ctx.translate(0, hover);

      if (biome === 'tokyo') {

        ctx.fillStyle = 'rgba(0, 217, 255, 0.7)';
        const propW = Math.abs(Math.sin(this.time * 30)) * 36;
        ctx.fillRect(-propW / 2, -16, propW, 3);

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.ellipse(0, -6, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#00d9ff';
        ctx.shadowColor = '#00d9ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(6, -6, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (biome === 'brazil') {

        ctx.fillStyle = 'rgba(160, 255, 60, 0.7)';
        const propW = Math.abs(Math.sin(this.time * 30)) * 36;
        ctx.fillRect(-propW / 2, -16, propW, 3);

        ctx.fillStyle = '#1e381f';
        ctx.beginPath();
        ctx.ellipse(0, -6, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(6, -6, 4, 0, Math.PI * 2);
        ctx.fill();

      } else if (biome === 'europe') {

        ctx.fillStyle = '#ca8a04';
        const propW = Math.abs(Math.sin(this.time * 25)) * 34;
        ctx.fillRect(-propW / 2, -16, propW, 4);

        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(0, -6, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(5, -6, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else {

        ctx.fillStyle = '#ffd700';
        const wingFlap = Math.sin(this.time * 35) * 12;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(-18, -16 + wingFlap);
        ctx.lineTo(-6, -6);
        ctx.moveTo(0, -6);
        ctx.lineTo(18, -16 + wingFlap);
        ctx.lineTo(6, -6);
        ctx.fill();

        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.ellipse(0, -6, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff0033';
        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(4, -6, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    ctx.restore();
  }


  drawPOW(ctx, camera, pow) {
    ctx.save();
    ctx.translate(pow.x - camera.x + pow.width / 2, pow.y - camera.y + pow.height / 2);
    ctx.scale(pow.facing, 1);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, pow.height / 2 - 1, 10, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!pow.rescued) {
      ctx.fillStyle = '#ffe600';
      ctx.fillRect(-5, 4, 10, 8);
      ctx.fillStyle = '#f0be8b';
      ctx.fillRect(-6, -6, 12, 10);
      ctx.strokeStyle = '#8c6239';
      ctx.lineWidth = 2;
      ctx.strokeRect(-7, -4, 14, 6);

      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.lineTo(5, -12);
      ctx.lineTo(3, 2);
      ctx.lineTo(-3, 2);
      ctx.fill();

      ctx.fillStyle = '#f0be8b';
      ctx.fillRect(-3, -16, 7, 6);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-6, -20, 13, 5);

    } else {
      const salute = pow.saluteTimer > 0;
      ctx.fillStyle = '#ffe600';
      ctx.fillRect(-5, 4, 10, 8);
      ctx.fillStyle = '#f0be8b';
      ctx.fillRect(-6, -8, 12, 12);

      ctx.fillStyle = '#f0be8b';
      ctx.fillRect(-3, -18, 7, 7);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-6, -22, 13, 6);
      ctx.fillRect(-4, -14, 8, 8);

      if (salute) {
        ctx.fillStyle = '#f0be8b';
        ctx.beginPath();
        ctx.moveTo(2, -4);
        ctx.lineTo(8, -16);
        ctx.lineTo(5, -18);
        ctx.lineTo(0, -6);
        ctx.fill();

        ctx.fillStyle = '#ffee00';
        ctx.font = 'bold 9px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('THANK YOU!', 0, -28);
      }
    }

    ctx.restore();
  }


  drawVenomBoss(ctx, camera, boss) {
    ctx.save();
    const posX = boss.x - camera.x + boss.width / 2;
    const posY = boss.y - camera.y + boss.height;
    ctx.translate(posX, posY);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, -2, 62, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.flashTimer > 0) ctx.globalAlpha = 0.65;

    const s = this.cocoSprites;
    let anim = 'idle';
    let speed = 7;
    if (boss.isDead) {
      anim = 'death';
      speed = 5;
    } else if (boss.flashTimer > 0.06) {
      anim = 'fall';
      speed = 10;
    } else if (boss.state === 'SLASH_DASH') {
      anim = 'run';
      speed = 14;
    } else if (boss.state === 'TENDRIL_BARRAGE') {
      anim = boss.phase >= 2 ? 'smash' : 'bite';
      speed = 10;
    } else if (boss.state === 'LEAP') {
      anim = 'jump';
      speed = 8;
    } else if (boss.phase === 3) {
      anim = 'rotten';
      speed = 8;
    } else if (boss.state === 'WALK') {
      anim = 'walk';
      speed = 10;
    }

    const total = (this.cocoCounts && this.cocoCounts[anim]) || 4;
    let frameIdx = (Math.floor(boss.animTime * speed) % total) + 1;
    if (boss.isDead) {
      const elapsed = 2.0 - (boss.deathTimer || 0);
      frameIdx = Math.min(total, Math.max(1, Math.floor(elapsed * 3.0) + 1));
    }
    const img = s ? s[`${anim}_${frameIdx}`] : null;

    if (!boss.isDead && boss.phase >= 2) {
      ctx.save();
      ctx.strokeStyle = boss.phase === 3 ? 'rgba(132, 204, 22, 0.72)' : 'rgba(245, 158, 11, 0.65)';
      ctx.shadowColor = boss.phase === 3 ? '#84cc16' : '#f59e0b';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, -72, 68 + Math.sin(boss.animTime * 8) * 6, 74, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.scale(boss.facing === -1 ? -1 : 1, 1);
    if (img && img.complete && img.naturalWidth > 0) {
      const targetH = boss.isDead ? 105 : 156;
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.drawImage(img, -drawW / 2, -targetH + 4, drawW, targetH);
    }
    ctx.restore();
    ctx.restore();
  }

  drawDoctorDoomBoss(ctx, camera, boss) {
    ctx.save();
    const posX = boss.x - camera.x + boss.width / 2;
    const posY = boss.y - camera.y + boss.height;
    ctx.translate(posX, posY);

    const groundDist = Math.max(0, 460 - (boss.y + boss.height));
    const shadowScale = Math.max(0.45, 1 - groundDist / 220);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 2 + groundDist, 24 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (!boss.isDead) {
      ctx.save();
      const auraGrad = ctx.createRadialGradient(0, -38, 4, 0, -38, 44);
      auraGrad.addColorStop(0, boss.phase >= 2 ? 'rgba(34, 255, 102, 0.34)' : 'rgba(16, 185, 129, 0.22)');
      auraGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, -38, 44, 0, Math.PI * 2);
      ctx.fill();

      if (boss.state === 'HOVER' || boss.state === 'DIVE') {
        const jetLen = 10 + Math.sin(this.time * 32) * 4;
        ctx.fillStyle = '#22ff66';
        ctx.shadowColor = '#22ff66';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(-10, -4); ctx.lineTo(-6, jetLen); ctx.lineTo(-2, -4);
        ctx.moveTo(4, -4); ctx.lineTo(8, jetLen); ctx.lineTo(12, -4);
        ctx.fill();
      }
      ctx.restore();
    }

    if (boss.flashTimer > 0) ctx.globalAlpha = 0.65;

    const s = this.doomSprites;
    let img = s ? s.idle : null;
    let targetH = 78;
    if (s) {
      if (boss.isDead) {
        img = (boss.deathElapsed || 0) < 0.85 ? s.kneel : s.dead;
        targetH = (boss.deathElapsed || 0) < 0.85 ? 62 : 38;
      } else if (boss.hurtTimer > 0) {
        img = s.hurt;
      } else if (boss.state === 'BEAM_CHARGE') {
        img = s.beam_charge;
      } else if (boss.state === 'BEAM') {
        img = (Math.floor(boss.animTime * 12) % 2 === 0) ? s.beam : s.beam_fire;
      } else if (boss.state === 'LIGHTNING') {
        img = (Math.floor(boss.animTime * 8) % 2 === 0) ? s.lightning1 : s.lightning2;
        targetH = 85;
      } else if (boss.state === 'SHIELD') {
        img = boss.stateTimer > 0.4 ? s.shield1 : s.shield;
        targetH = 84;
      } else if (boss.state === 'DIVE') {
        img = boss.stateTimer > 0.65 ? s.fly_dash : s.dive;
      } else if (boss.state === 'HOVER') {
        img = Math.abs(boss.vx) > 2.2 ? s.fly_dash : s.hover;
      } else if (boss.state === 'WALK') {
        const walkFrames = [s.walk1, s.walk2, s.walk3, s.walk2];
        img = walkFrames[Math.floor(boss.animTime * 7) % 4];
      } else {
        img = s.idle;
      }
    }

    ctx.save();
    ctx.scale(boss.facing === -1 ? -1 : 1, 1);
    if (img && img.complete && img.naturalWidth > 0) {
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.drawImage(img, -drawW / 2, -targetH + 2, drawW, targetH);
    }
    ctx.restore();

    if (!boss.isDead && boss.shieldTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#22ff66';
      ctx.fillStyle = 'rgba(34, 255, 102, 0.16)';
      ctx.shadowColor = '#22ff66';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let h = 0; h < 6; h++) {
        const ha = (Math.PI / 3) * h + this.time * 1.8;
        const hx = Math.cos(ha) * 46;
        const hy = -38 + Math.sin(ha) * 46;
        if (h === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (!boss.isDead) {
      ctx.save();
      ctx.fillStyle = '#22ff66';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = 4;
      ctx.fillText('👑 DR. DOOM', 0, -88);
      ctx.restore();
    }

    ctx.restore();
  }

  drawAnalfabetusBoss(ctx, camera, boss) {
    ctx.save();
    const posX = boss.x - camera.x + boss.width / 2;
    const posY = boss.y - camera.y + boss.height;
    ctx.translate(posX, posY);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 10, 68, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    if (boss.flashTimer > 0) ctx.globalAlpha = 0.65;

    const s = this.analfabetusSprites;
    let img = s ? s.idle : null;
    if (s) {
      if (boss.isDead) img = s.dead;
      else if (boss.hurtTimer > 0) img = s.hurt;
      else if (boss.state === 'ATTACK') img = s.attack;
      else if (boss.state === 'STORM') img = s.storm;
      else img = (Math.floor(boss.animTime * 4) % 2 === 0) ? s.idle : s.idle2;
    }

    if (!boss.isDead) {
      const glyphs = ['Я', 'Ǝ', '✗', '?', 'A', 'B'];
      ctx.save();
      ctx.font = 'bold 14px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i < 6; i++) {
        const ang = boss.animTime * 2.2 + (Math.PI * 2 * i) / 6;
        const ox = Math.cos(ang) * 96;
        const oy = -88 + Math.sin(ang) * 48;
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fde047';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.fillText(glyphs[i], ox, oy);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.scale(boss.facing === -1 ? -1 : 1, 1);
    if (img && img.complete && img.naturalWidth > 0) {
      const targetH = boss.isDead ? 105 : 185;
      const drawW = targetH * (img.naturalWidth / img.naturalHeight);
      ctx.drawImage(img, -drawW / 2, -targetH, drawW, targetH);
    }
    ctx.restore();

    ctx.restore();
  }

  drawBoss(ctx, camera, boss) {
    if (boss.hiddenByDragon) return;
    if (boss.isVenom) {
      this.drawVenomBoss(ctx, camera, boss);
      return;
    }
    if (boss.isDoctorDoom) {
      this.drawDoctorDoomBoss(ctx, camera, boss);
      return;
    }
    if (boss.isAnalfabetus) {
      this.drawAnalfabetusBoss(ctx, camera, boss);
      return;
    }
    if (boss.isGhidorah) {
      this.drawKingGhidorah(ctx, camera, boss);
      return;
    }
    if (boss.isKingKong) {
      this.drawKingKong(ctx, camera, boss);
      return;
    }
    ctx.save();
    const renderX = boss.cinematicX ?? boss.x;
    const renderY = boss.cinematicY ?? boss.y;
    const posX = renderX - camera.x + boss.width / 2 + (boss.recoilX || 0);
    const posY = renderY - camera.y + boss.height / 2;
    ctx.translate(posX, posY);
    ctx.rotate(boss.cinematicTilt || 0);
    ctx.scale(boss.cinematicScale || 1, boss.cinematicScale || 1);
    ctx.globalAlpha = boss.cinematicOpacity ?? 1;

    if (boss.flashTimer > 0) {
      ctx.globalAlpha *= 0.68;
    }

    const hpRatio = boss.hp / boss.maxHp;
    const isCharging = boss.state === 'PREPARE_LASER';
    const isFiring = boss.laserActive || boss.state === 'FIRE_LASER';
    const isWalking = boss.state === 'WALK' || boss.state === 'RUSH';
    const isStomping = boss.state === 'TITAN_STOMP';
    const isMissile = boss.state === 'MISSILE_SALVO';
    const isRecoil = boss.state === 'RECOIL_LASER';


    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.ellipse(0, boss.height / 2 - 6, boss.width / 2 + 35, 24, 0, 0, Math.PI * 2);
    ctx.fill();


    if (boss.state === 'RUSH') {
      ctx.save();
      const trailDirection = -(boss.facing || -1);
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = 'rgba(255, 45, 45, 0.78)';
      ctx.shadowColor = '#ff3b18';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 9;
      for (let trail = 0; trail < 5; trail++) {
        const y = -72 + trail * 30 + Math.sin(boss.animTime * 24 + trail) * 8;
        ctx.beginPath();
        ctx.moveTo(trailDirection * 24, y);
        ctx.lineTo(trailDirection * (150 + trail * 28), y + Math.sin(boss.animTime * 18 + trail) * 9);
        ctx.stroke();
      }
      ctx.restore();
    }


    if (this.mechaSprites && this.mechaSprites.loaded) {
      ctx.save();


      ctx.scale(boss.facing || -1, 1);



      const gaitSway = Math.sin(boss.animTime * (isWalking ? 7.2 : 3.4)) * (isWalking ? 2.4 : 0.9);
      const impactJitter = (boss.impactWobble || 0) * Math.sin(boss.animTime * 42) * 3;
      ctx.translate(gaitSway + impactJitter, (boss.bodyBob || 0) + (boss.impactOffsetY || 0));
      const totalLean = (boss.bodyLean || 0) + (boss.impactTilt || 0);
      if (totalLean) {
        ctx.rotate(totalLean * (boss.facing || -1));
      }


      let currentSprite = this.mechaSprites.idle;

      if (isFiring) {
        currentSprite = this.mechaSprites.laser;
      } else if (isCharging || isStomping || isRecoil) {
        currentSprite = this.mechaSprites.stance;
      } else if (isWalking) {

        const walkCycle = [
          this.mechaSprites.walk1,
          this.mechaSprites.stance,
          this.mechaSprites.walk2,
          this.mechaSprites.idle
        ];
        currentSprite = walkCycle[Math.floor(boss.animTime * 6) % 4] || this.mechaSprites.walk1;
      } else if (isMissile || Math.abs(boss.cannonAngle || 0) > 0.08) {


        currentSprite = this.mechaSprites.aim;
      } else {
        currentSprite = this.mechaSprites.idle;
      }


      const spineGlowIntensity = Math.min(45, (boss.spineGlow || 0.4) * 30);
      if (spineGlowIntensity > 5) {
        ctx.shadowColor = '#ff0033';
        ctx.shadowBlur = spineGlowIntensity;
      }


      ctx.imageSmoothingEnabled = false;
      const spriteH = 264;
      const aspect = (currentSprite.naturalWidth && currentSprite.naturalHeight)
        ? (currentSprite.naturalWidth / currentSprite.naturalHeight)
        : 0.85;
      const spriteW = Math.round(spriteH * aspect);
      ctx.drawImage(currentSprite, -Math.round(spriteW * 0.56), boss.height / 2 - spriteH, spriteW, spriteH);
      ctx.shadowBlur = 0;


      const eyeX = 25;
      const eyeY = -72;
      const eyeGlow = ctx.createRadialGradient(eyeX, eyeY, 1, eyeX, eyeY, isCharging ? 22 : 12);
      eyeGlow.addColorStop(0, '#ffffff');
      eyeGlow.addColorStop(0.35, '#ff0033');
      eyeGlow.addColorStop(1, 'rgba(255, 0, 50, 0)');
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, isCharging ? 22 : 12, 0, Math.PI * 2);
      ctx.fill();


      if (isCharging) {
        ctx.strokeStyle = 'rgba(255, 0, 50, 0.8)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(eyeX + 6, eyeY);
        ctx.lineTo(eyeX + 500, eyeY + (boss.headAngle || 0) * 200);
        ctx.stroke();
        ctx.setLineDash([]);
      }


      if (hpRatio < 0.5) {
        ctx.strokeStyle = '#ff0033';
        ctx.lineWidth = 2;
        for (let arc = 0; arc < 4; arc++) {
          const ax = (Math.random() - 0.5) * 160;
          const ay = (Math.random() - 0.5) * 160;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + (Math.random() - 0.5) * 25, ay + (Math.random() - 0.5) * 25);
          ctx.lineTo(ax + (Math.random() - 0.5) * 40, ay + (Math.random() - 0.5) * 40);
          ctx.stroke();
        }
      }

      ctx.restore();

    } else {

      ctx.fillStyle = '#334155';
      ctx.fillRect(-boss.width / 2, -boss.height / 2, boss.width, boss.height);
    }


    if (isCharging && boss.chargeParticles) {
      ctx.save();
      const mouthX = (boss.facing === 1 ? 80 : -80);
      const mouthY = -42 + (boss.bodyBob || 0);


      ctx.fillStyle = '#ff0033';
      ctx.shadowColor = '#ff0033';
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 16 + Math.sin(this.time * 25) * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 8, 0, Math.PI * 2);
      ctx.fill();


      boss.chargeParticles.forEach(p => {
        const px = (p.curX || p.x) - (boss.x + boss.width / 2);
        const py = (p.curY || p.y) - (boss.y + boss.height / 2);
        ctx.fillStyle = '#ff3366';
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      ctx.restore();
    }


    if (isFiring) {
      ctx.save();
      const mouthX = (boss.facing === 1 ? 80 : -80);
      const mouthY = -42 + (boss.bodyBob || 0);


      ctx.fillStyle = '#ff0033';
      ctx.shadowColor = '#ff0033';
      ctx.shadowBlur = 40;
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 16, 0, Math.PI * 2);
      ctx.fill();


      const beamLength = 1050;
      const beamHeight = 42 + Math.sin(this.time * 40) * 10;
      const startX = mouthX;
      const endX = mouthX + (boss.facing * beamLength);
      const drawStartX = Math.min(startX, endX);


      ctx.fillStyle = 'rgba(255, 0, 50, 0.75)';
      ctx.fillRect(drawStartX, mouthY - beamHeight / 2, beamLength, beamHeight);


      ctx.fillStyle = 'rgba(255, 120, 0, 0.9)';
      ctx.fillRect(drawStartX, mouthY - beamHeight / 3, beamLength, beamHeight * 0.66);


      ctx.fillStyle = '#ffcc00';
      ctx.fillRect(drawStartX, mouthY - 8, beamLength, 16);


      ctx.fillStyle = '#ffffff';
      ctx.fillRect(drawStartX, mouthY - 4, beamLength, 8);


      for (let r = 0; r < 8; r++) {
        const ringOffset = (r * 125 + ((this.time * 800) % 125));
        const ringX = startX + (boss.facing * ringOffset);
        ctx.strokeStyle = '#ff0033';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(ringX, mouthY, 16, beamHeight * 0.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }


      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let l = 0; l < 4; l++) {
        const lx = startX + (boss.facing * (l * 240 + Math.random() * 80));
        ctx.beginPath();
        ctx.moveTo(lx, mouthY - 10);
        ctx.lineTo(lx + boss.facing * 30, mouthY + (Math.random() - 0.5) * 20);
        ctx.lineTo(lx + boss.facing * 60, mouthY + 10);
        ctx.stroke();
      }

      ctx.shadowBlur = 0;
      ctx.restore();
    }

    ctx.restore();
  }


  drawKingGhidorah(ctx, camera, boss) {
    if (!boss) return;
    const isFlying = boss.isFlying || ['ASCEND', 'AERIAL_HOVER', 'AERIAL_BOMBARD', 'AERIAL_SWOOP'].includes(boss.state);
    const groundLevelY = (boss.groundY || 440) - camera.y;
    const renderX = (boss.cinematicX ?? boss.x) + boss.width / 2 + (boss.recoilX || 0);
    const renderY = (boss.cinematicY ?? boss.y) + boss.height / 2 + (boss.bodyBob || 0);
    const screenX = renderX - camera.x;
    const screenY = renderY - camera.y;


    ctx.save();
    const altitude = Math.max(0, (groundLevelY - screenY));
    const shadowScale = Math.max(0.35, 1 - altitude / 450);
    const shadowAlpha = Math.max(0.15, 0.55 - altitude / 600);
    ctx.fillStyle = `rgba(15, 10, 2, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(screenX, groundLevelY - 8, (boss.width / 2 + 30) * shadowScale, 18 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();


    if (boss.state === 'AERIAL_SWOOP') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.6)';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 24;
      ctx.lineWidth = 14;
      const trailDir = -(boss.facing || -1);
      for (let t = 0; t < 6; t++) {
        const ty = screenY - 50 + t * 20 + Math.sin(boss.animTime * 20 + t) * 10;
        ctx.beginPath();
        ctx.moveTo(screenX + trailDir * 40, ty);
        ctx.lineTo(screenX + trailDir * (220 + t * 45), ty + Math.sin(boss.animTime * 15 + t) * 12);
        ctx.stroke();
      }
      ctx.restore();
    }


    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.rotate(boss.cinematicTilt || boss.impactTilt || 0);
    const baseScale = boss.spriteScale || 1.65;
    ctx.scale((boss.facing || -1) * (boss.cinematicScale || 1) * baseScale, (boss.cinematicScale || 1) * baseScale);
    ctx.globalAlpha = boss.cinematicOpacity ?? 1;

    if (boss.flashTimer > 0) {
      ctx.globalAlpha *= 0.68;
    }

    let currentSprite = null;
    const s = this.ghidorahSprites;

    if (s && s.loaded) {
      switch (boss.state) {
        case 'DYING':
          currentSprite = s.dead;
          break;
        case 'HURT_STAGGER':
          currentSprite = isFlying ? s.hit_flip : s.crouch_hurt;
          break;
        case 'GRAVITY_BEAMS':
          currentSprite = s.gravity_beam;
          break;
        case 'GROUND_SWEEP_BEAMS':
          if (boss.sweepStage === 1) currentSprite = s.ground_beam_1;
          else if (boss.sweepStage === 2) currentSprite = s.ground_beam_2;
          else currentSprite = s.ground_beam_3;
          break;
        case 'GOLDEN_TORNADO':
          currentSprite = s.tornado;
          break;
        case 'ENERGY_BURST':
          currentSprite = s.energy_burst;
          break;
        case 'ASCEND':
          currentSprite = s.ascend_blast;
          break;
        case 'AERIAL_SWOOP':
          currentSprite = (Math.floor(boss.animTime * 8) % 2 === 0) ? s.swoop_1 : s.swoop_2;
          break;
        case 'AERIAL_HOVER':
        case 'AERIAL_BOMBARD':
          if (boss.isBombarding) {
            currentSprite = s.front_glide;
          } else {
            const flyFrames = [s.fly_1, s.fly_2, s.fly_3, s.fly_2];
            currentSprite = flyFrames[Math.floor(boss.animTime * 6) % 4] || s.fly_1;
          }
          break;
        case 'WALK':
          currentSprite = (Math.floor(boss.animTime * 5) % 2 === 0) ? s.walk_1 : s.walk_2;
          break;
        case 'ROAR':
        case 'INTRO_LANDING':
          currentSprite = (boss.stateTimer < 0.6) ? s.roaring_stand : (boss.isLanding ? s.front_glide : s.battle_pose);
          break;
        case 'IDLE':
        case 'BATTLE_STANCE':
        default:
          currentSprite = (Math.sin(boss.animTime * 2.5) > 0.7) ? s.roaring_stand : s.battle_pose;
          break;
      }
    }

    if (currentSprite && currentSprite.width > 0) {
      ctx.imageSmoothingEnabled = false;
      const auraIntensity = (boss.phase === 3 ? 38 : (boss.phase === 2 ? 22 : 12)) + Math.sin(boss.animTime * 8) * 6;
      ctx.shadowColor = (boss.phase === 3) ? '#ffcc00' : '#ffd700';
      ctx.shadowBlur = auraIntensity;

      const sw = currentSprite.width;
      const sh = currentSprite.height;
      const drawY = isFlying ? (-sh / 2) : ((boss.height / 2) / baseScale - sh + 6);
      ctx.drawImage(currentSprite, -sw / 2, drawY, sw, sh);
      ctx.shadowBlur = 0;


      if (boss.phase >= 2 || boss.state === 'ROAR' || boss.state === 'GRAVITY_BEAMS') {
        ctx.strokeStyle = '#fff5a0';
        ctx.lineWidth = 2.5;
        for (let arc = 0; arc < (boss.phase === 3 ? 5 : 3); arc++) {
          const ax = 15 + (Math.random() - 0.5) * 50;
          const ay = -40 + (Math.random() - 0.5) * 45;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + (Math.random() - 0.5) * 22, ay + (Math.random() - 0.5) * 22);
          ctx.lineTo(ax + (Math.random() - 0.5) * 35, ay + (Math.random() - 0.5) * 35);
          ctx.stroke();
        }
      }
    } else {

      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-80, -80, 160, 160);
    }

    ctx.restore();


    if (boss.state === 'GRAVITY_BEAMS' && boss.stateTimer > 0.1) {
      ctx.save();
      const mouthX = screenX + (boss.facing === 1 ? 85 : -85);
      const beamDir = boss.facing || -1;
      const beamLength = 1100;
      const headOffsets = [
        { yOff: -48, angle: -0.06 },
        { yOff: -20, angle: 0.02 },
        { yOff: 8, angle: 0.1 }
      ];

      ctx.globalCompositeOperation = 'screen';
      headOffsets.forEach((h, idx) => {
        const startY = screenY + h.yOff;
        const endX = mouthX + beamDir * beamLength;
        const endY = startY + Math.tan(h.angle) * beamLength;


        ctx.strokeStyle = 'rgba(255, 170, 0, 0.7)';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 28;
        ctx.lineWidth = 24 + Math.sin(boss.animTime * 30 + idx) * 4;
        ctx.beginPath();
        ctx.moveTo(mouthX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();


        ctx.strokeStyle = '#ffee33';
        ctx.lineWidth = 12 + Math.sin(boss.animTime * 40 + idx) * 3;
        ctx.beginPath();
        ctx.moveTo(mouthX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();


        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(mouthX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();


        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        let curX = mouthX;
        let curY = startY;
        for (let seg = 0; seg < 12; seg++) {
          const nextX = mouthX + (beamDir * (seg + 1) * (beamLength / 12));
          const nextY = startY + (endY - startY) * ((seg + 1) / 12) + (Math.random() - 0.5) * 26;
          ctx.lineTo(nextX, nextY);
          curX = nextX;
          curY = nextY;
        }
        ctx.stroke();


        for (let r = 0; r < 5; r++) {
          const ringDist = ((r * 220 + boss.animTime * 900) % beamLength);
          const rx = mouthX + beamDir * ringDist;
          const ry = startY + (endY - startY) * (ringDist / beamLength);
          ctx.strokeStyle = 'rgba(255, 230, 80, 0.85)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 10, 22, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      ctx.shadowBlur = 0;
      ctx.restore();
    }


    if (boss.state === 'GROUND_SWEEP_BEAMS') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const mouthX = screenX + (boss.facing === 1 ? 70 : -70);
      const startY = screenY - 20;
      const sweepProgress = 1 - Math.max(0, boss.stateTimer / (boss.maxSweepTime || 1.8));
      const groundImpactX = mouthX + (boss.facing || -1) * (150 + sweepProgress * 700);


      [-25, 0, 25].forEach((yOff, i) => {
        ctx.strokeStyle = 'rgba(255, 190, 0, 0.8)';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 20;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(mouthX, startY + yOff);
        ctx.lineTo(groundImpactX + (i - 1) * 35, groundLevelY - 10);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(mouthX, startY + yOff);
        ctx.lineTo(groundImpactX + (i - 1) * 35, groundLevelY - 10);
        ctx.stroke();
      });


      ctx.fillStyle = 'rgba(255, 220, 50, 0.9)';
      ctx.shadowColor = '#ff6600';
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.ellipse(groundImpactX, groundLevelY - 8, 70, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }


    if (boss.state === 'GOLDEN_TORNADO') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 32;

      for (let ring = 0; ring < 7; ring++) {
        const ringY = screenY - 120 + ring * 35;
        const ringRadiusX = 40 + ring * 22 + Math.sin(boss.animTime * 18 + ring) * 12;
        const ringRadiusY = 12 + ring * 3.5;
        const rot = (boss.animTime * 14 + ring * 0.8);

        ctx.strokeStyle = `rgba(255, ${200 + ring * 7}, ${ring * 20}, 0.85)`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(screenX + Math.sin(rot) * 15, ringY, ringRadiusX, ringRadiusY, Math.sin(rot) * 0.2, 0, Math.PI * 2);
        ctx.stroke();


        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(screenX - ringRadiusX * 0.8, ringY);
        ctx.quadraticCurveTo(screenX, ringY - 25, screenX + ringRadiusX * 0.8, ringY + 25);
        ctx.stroke();
      }
      ctx.restore();
    }


    if (boss.state === 'ENERGY_BURST') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const burstProgress = 1 - Math.max(0, boss.stateTimer / (boss.maxBurstTime || 1.2));
      const maxRadius = 380;
      const curRadius = burstProgress * maxRadius;


      ctx.strokeStyle = `rgba(255, 230, 80, ${1 - burstProgress * 0.8})`;
      ctx.shadowColor = '#ffcc00';
      ctx.shadowBlur = 35;
      ctx.lineWidth = 14 * (1 - burstProgress * 0.6);
      ctx.beginPath();
      ctx.arc(screenX, screenY, curRadius, 0, Math.PI * 2);
      ctx.stroke();


      if (curRadius > 40) {
        ctx.strokeStyle = `rgba(255, 120, 0, ${1 - burstProgress})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(screenX, screenY, curRadius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }


      const rayCount = 18;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + boss.animTime * 5;
        const rLen = curRadius * (0.85 + Math.sin(boss.animTime * 25 + i) * 0.25);
        ctx.beginPath();
        ctx.moveTo(screenX + Math.cos(ang) * (rLen * 0.3), screenY + Math.sin(ang) * (rLen * 0.3));
        ctx.lineTo(screenX + Math.cos(ang) * rLen, screenY + Math.sin(ang) * rLen);
        ctx.stroke();
      }
      ctx.restore();
    }


    if (boss.state === 'ASCEND') {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 30;


      [-28, 28].forEach(xOffset => {
        const bx = screenX + xOffset;
        const by = screenY + 40;
        const bottomY = groundLevelY;

        ctx.strokeStyle = 'rgba(255, 190, 30, 0.85)';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + (Math.random() - 0.5) * 12, bottomY);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, bottomY);
        ctx.stroke();


        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.ellipse(bx, bottomY - 5, 35, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }


  drawKingKong(ctx, camera, boss) {
    if (!boss) return;
    
    const renderX = (boss.cinematicX ?? boss.x) + (boss.recoilX || 0);
    const renderY = (boss.cinematicY ?? boss.y) + (boss.bodyBob || 0);
    const screenX = renderX - camera.x;
    const screenY = renderY - camera.y;
    const groundScreenY = (boss.groundY !== undefined ? boss.groundY : boss.y) - camera.y + boss.height;
    const airHeight = Math.max(0, (boss.groundY !== undefined ? boss.groundY : boss.y) - boss.y);
    const shadowScale = Math.max(0.45, 1 - airHeight / 320);

    const isClimbingScene = boss.state === 'CLIMB_UP' || boss.state === 'CLIMB_HANG' || boss.state === 'BUILDING_DIVE';
    if (isClimbingScene && boss.buildingX !== undefined) {
      const bScreenX = Math.round(boss.buildingX - camera.x);
      const bW = boss.buildingW || 190;
      const bH = boss.buildingH || 420;
      const bTopY = Math.round(groundScreenY - bH);

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#140c0a';
      ctx.fillRect(bScreenX - 4, bTopY - 4, bW + 24, bH + 4);
      ctx.fillStyle = '#241410';
      ctx.fillRect(bScreenX + bW, bTopY + 8, 18, bH - 8);
      ctx.fillStyle = '#43251d';
      ctx.fillRect(bScreenX, bTopY, bW, bH);
      ctx.fillStyle = '#5c3428';
      ctx.fillRect(bScreenX + 6, bTopY, 10, bH);
      ctx.fillRect(bScreenX + bW - 16, bTopY, 10, bH);

      ctx.fillStyle = '#784737';
      ctx.fillRect(bScreenX - 8, bTopY - 10, bW + 16, 12);
      ctx.fillStyle = '#57362b';
      ctx.fillRect(bScreenX + 24, bTopY - 30, bW - 48, 20);
      ctx.fillStyle = '#3f2720';
      ctx.fillRect(bScreenX + 52, bTopY - 48, bW - 104, 18);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(bScreenX + Math.floor(bW / 2) - 4, bTopY - 96, 8, 48);
      ctx.fillStyle = (Math.floor((boss.animTimer || 0) * 6) % 2 === 0) ? '#ff2200' : '#fde047';
      ctx.fillRect(bScreenX + Math.floor(bW / 2) - 4, bTopY - 102, 8, 6);

      for (let wy = bTopY + 18; wy < groundScreenY - 22; wy += 28) {
        ctx.fillStyle = '#2b1712';
        ctx.fillRect(bScreenX + 18, wy + 18, bW - 36, 4);
        for (let wx = bScreenX + 24; wx < bScreenX + bW - 30; wx += 28) {
          const seed = (wx * 7 + wy * 13) % 7;
          ctx.fillStyle = '#090707';
          ctx.fillRect(wx - 2, wy - 2, 18, 20);
          if (seed === 0 || seed === 3) {
            ctx.fillStyle = (Math.floor((boss.animTimer || 0) * 8 + seed) % 2 === 0) ? '#ff5500' : '#f59e0b';
            ctx.fillRect(wx, wy + 4, 14, 12);
          } else if (seed === 1 || seed === 5) {
            ctx.fillStyle = '#fde047';
            ctx.fillRect(wx, wy, 14, 16);
          } else {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(wx, wy, 14, 16);
          }
        }
      }
      ctx.restore();
    }

    if (boss.shockwaves && boss.shockwaves.length > 0) {
      boss.shockwaves.forEach(sw => {
        const swAlpha = Math.max(0, sw.life / sw.maxLife);
        const swScreenX = sw.x - camera.x;
        const swScreenY = sw.y - camera.y - 6;
        ctx.save();
        ctx.strokeStyle = sw.color || '#ff5500';
        ctx.globalAlpha = swAlpha * 0.85;
        ctx.lineWidth = 5 * swAlpha + 2;
        ctx.beginPath();
        ctx.ellipse(swScreenX, swScreenY, sw.radius, Math.max(10, sw.radius * 0.16), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    if ((boss.state === 'CLIMB_HANG' || (boss.state === 'BUILDING_DIVE' && !boss.onGround)) && boss.diveTargetX !== undefined) {
      const targetScreenX = boss.diveTargetX - camera.x;
      const pulse = 0.55 + Math.sin((boss.animTimer || 0) * 18) * 0.35;
      ctx.save();
      ctx.fillStyle = `rgba(255, 30, 0, ${(0.28 * pulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(targetScreenX, groundScreenY - 4, 150, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 80, 0, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ff3300';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ IMPACTO! ⚠', targetScreenX, groundScreenY - 24);
      ctx.restore();
    }

    ctx.fillStyle = `rgba(0, 0, 0, ${(0.48 * shadowScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(screenX + boss.width / 2, groundScreenY - 2, boss.width * 0.45 * shadowScale, 16 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(screenX, screenY);

    if (boss.flashTimer > 0) {
      ctx.globalAlpha = 0.75 + Math.sin(boss.flashTimer * 35) * 0.25;
      ctx.filter = 'brightness(2.2) saturate(0.35)';
    }

    let spriteArray = this.kongSprites.idle;
    let frameIndex = 0;
    
    if (this.kongSprites.loaded) {
      const duration = Math.max(0.05, boss.getStateDuration(boss.state));
      const progress = Math.max(0, Math.min(1, 1 - (boss.stateTimer || 0) / duration));
      
      switch (boss.state) {
        case 'WALK':
          spriteArray = this.kongSprites.walk;
          frameIndex = Math.floor((boss.animTimer || 0) * 8) % spriteArray.length;
          break;
        
        case 'PUNCH_COMBO':
        case 'PUNCH_LEFT':
        case 'PUNCH_RIGHT': {
          spriteArray = this.kongSprites.punch;
          const comboCycles = boss.maxCombo || 3;
          const subProgress = (progress * comboCycles) % 1;
          frameIndex = Math.floor(subProgress * spriteArray.length);
          frameIndex = Math.max(0, Math.min(spriteArray.length - 1, frameIndex));
          break;
        }
        
        case 'GROUND_SLAM':
        case 'BERSERKER_SLAM':
          if (progress < 0.32 && this.kongSprites.jump.length > 0) {
            spriteArray = this.kongSprites.jump;
            frameIndex = Math.floor((progress / 0.32) * spriteArray.length);
          } else {
            spriteArray = this.kongSprites.slam;
            frameIndex = Math.floor(((progress - 0.32) / 0.68) * spriteArray.length);
          }
          frameIndex = Math.max(0, Math.min(spriteArray.length - 1, frameIndex));
          break;

        case 'SEISMIC_LEAP':
        case 'BUILDING_DIVE':
          if (!boss.onGround && boss.vy < 0) {
            spriteArray = this.kongSprites.jump;
            frameIndex = Math.floor((boss.animTimer || 0) * 10) % spriteArray.length;
          } else if (!boss.onGround && boss.vy >= 0) {
            spriteArray = this.kongSprites.fall;
            frameIndex = Math.floor((boss.animTimer || 0) * 10) % spriteArray.length;
          } else {
            spriteArray = this.kongSprites.slam;
            frameIndex = spriteArray.length - 1;
          }
          break;

        case 'CLIMB_UP':
          spriteArray = this.kongSprites.climb;
          frameIndex = Math.floor((boss.animTimer || 0) * 9) % spriteArray.length;
          break;

        case 'CLIMB_HANG':
          spriteArray = this.kongSprites.hang;
          frameIndex = Math.floor((boss.animTimer || 0) * 6) % spriteArray.length;
          break;
        
        case 'THROW_BOULDER':
        case 'THROW_CAR':
          spriteArray = this.kongSprites.throw;
          frameIndex = Math.floor(progress * spriteArray.length);
          frameIndex = Math.max(0, Math.min(spriteArray.length - 1, frameIndex));
          break;
        
        case 'CHEST_POUND':
        case 'BERSERKER_ROAR':
        case 'INTRO_ROAR':
        case 'ROAR_TAUNT':
          spriteArray = this.kongSprites.roar;
          frameIndex = Math.floor((boss.animTimer || 0) * 8) % spriteArray.length;
          break;
        
        case 'HURT':
          spriteArray = this.kongSprites.hurt;
          frameIndex = Math.floor(progress * spriteArray.length);
          frameIndex = Math.max(0, Math.min(spriteArray.length - 1, frameIndex));
          break;
        
        case 'DYING':
          spriteArray = this.kongSprites.death;
          frameIndex = Math.floor(Math.min(1, boss.deathAnimProgress || progress) * spriteArray.length);
          frameIndex = Math.max(0, Math.min(spriteArray.length - 1, frameIndex));
          break;
        
        case 'RUN':
          spriteArray = this.kongSprites.run;
          frameIndex = Math.floor((boss.animTimer || 0) * 12) % spriteArray.length;
          break;
        
        default:
          spriteArray = this.kongSprites.idle;
          frameIndex = Math.floor((boss.animTimer || 0) * 5.5) % spriteArray.length;
          break;
      }

      if (!spriteArray || spriteArray.length === 0) {
        spriteArray = this.kongSprites.idle;
        frameIndex = 0;
      }

      frameIndex = Math.max(0, Math.min(spriteArray.length - 1, frameIndex));

      const sprite = spriteArray[frameIndex];
      if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        const spriteScale = boss.spriteScale || 3.0;
        const w = sprite.width * spriteScale;
        const h = sprite.height * spriteScale;
        
        ctx.save();
        // Anchor Kong at bottom-center so feet stay planted on the ground across all sprite sizes
        ctx.translate(boss.width / 2, boss.height);
        ctx.scale(boss.facing, 1);

        if (boss.phase >= 2 && !boss.isDead) {
          ctx.shadowColor = boss.phase === 3 ? '#ff1e00' : '#ff7700';
          ctx.shadowBlur = boss.phase === 3 ? 22 : 12;
        }

        const breathe = boss.state === 'IDLE' ? Math.sin((boss.animTimer || 0) * 3.5) * 1.5 : 0;
        ctx.translate(0, breathe);
        ctx.rotate(boss.impactTilt || 0);
        ctx.imageSmoothingEnabled = false;
        
        ctx.drawImage(sprite, -w / 2, -h, w, h);
        ctx.shadowBlur = 0;
        ctx.restore();
      } else {
        this.drawKongFallback(ctx, boss);
      }
    } else {
      this.drawKongFallback(ctx, boss);
    }

    ctx.restore();

    ctx.fillStyle = boss.phase === 3 ? '#ff3300' : '#f59e0b';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    const title = boss.phase === 3 ? 'KING KONG [BERSERK]' : 'KING KONG';
    ctx.strokeText(title, screenX + boss.width / 2, screenY + boss.height - 228);
    ctx.fillText(title, screenX + boss.width / 2, screenY + boss.height - 228);
  }
  

  drawKongFallback(ctx, boss) {
    ctx.fillStyle = '#3d2817';
    ctx.fillRect(boss.width * 0.2, boss.height * 0.1, boss.width * 0.6, boss.height * 0.8);
    

    ctx.fillStyle = '#2d1d0f';
    ctx.beginPath();
    ctx.arc(boss.width / 2, boss.height * 0.15, boss.width * 0.25, 0, Math.PI * 2);
    ctx.fill();
    

    ctx.fillStyle = boss.isBerserker ? '#ff0000' : '#ffcc00';
    ctx.beginPath();
    ctx.arc(boss.width * 0.4, boss.height * 0.12, 6, 0, Math.PI * 2);
    ctx.arc(boss.width * 0.6, boss.height * 0.12, 6, 0, Math.PI * 2);
    ctx.fill();
  }


  drawDragon(ctx, camera, dragon) {
    if (!dragon) return;
    const s = this.ghidorahSprites;
    const isLoaded = s && s.fly_1 && (s.loaded || (s.fly_1.complete && s.fly_1.naturalWidth > 0));

    ctx.save();
    ctx.translate(dragon.x - camera.x, dragon.y - camera.y);
    ctx.rotate(dragon.bank || 0);
    const sprScale = 1.7 * (dragon.scale || 1);
    ctx.scale((dragon.facing || -1) * sprScale, sprScale);


    ctx.fillStyle = 'rgba(12, 7, 2, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 70, 110, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isLoaded) {
      let sprite = s.fly_1;
      if (dragon.state === 'SWEEP' || dragon.state === 'APPROACH') {
        sprite = s.swoop_1 || s.fly_1;
      } else if (dragon.state === 'GRAB' || dragon.state === 'CARRY') {
        sprite = s.fly_2 || s.fly_1;
      } else {
        const flyCycle = [s.fly_1, s.fly_2, s.fly_3, s.fly_2];
        sprite = flyCycle[Math.floor((dragon.wingPhase || 0) * 0.8) % 4] || s.fly_1;
      }

      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 25;
      const sw = sprite.width || 160;
      const sh = sprite.height || 160;
      ctx.drawImage(sprite, -sw / 2, -sh / 2, sw, sh);
      ctx.shadowBlur = 0;
    } else {

      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-80, -80, 160, 160);
    }
    ctx.restore();
  }

  drawLightningEffects(ctx, camera, bolts) {
    if (!bolts || bolts.length === 0) return;
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    bolts.forEach(bolt => {
      const alpha = Math.max(0, bolt.life / bolt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#4de8ff';
      ctx.shadowColor = '#baf7ff';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
      for (let i = 1; i < bolt.points.length; i++) ctx.lineTo(bolt.points[i].x, bolt.points[i].y);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  drawCinematicFlash(ctx, intensity, color = '#ffffff') {
    if (!intensity) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = Math.min(0.78, intensity);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }


  drawProjectiles(ctx, camera, projectiles) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    const minVisX = camera.x - 90;
    const maxVisX = camera.x + 1050;

    projectiles.forEach(p => {
      if (p.x < minVisX || p.x > maxVisX) return;
      ctx.save();
      ctx.translate(p.x, p.y);

      if (p.type === 'tornado' || p.type === 'spectral_tornado') {
        const isSpec = p.type === 'spectral_tornado';
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const yOff = -44 + i * 16;
          const radX = 12 + (5 - i) * 5 + Math.sin(this.time * 24 + i) * 4;
          const xWobble = Math.sin(this.time * 18 + i) * 5;
          ctx.strokeStyle = isSpec ? 'rgba(244, 63, 94, 0.34)' : 'rgba(56, 189, 248, 0.28)';
          ctx.lineWidth = (4 - i * 0.35) + 4.5;
          ctx.beginPath();
          ctx.ellipse(xWobble, yOff, radX, 6, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = isSpec
            ? (i % 2 === 0 ? '#ffe4e6' : '#38bdf8')
            : (i % 2 === 0 ? '#e0f2fe' : '#38bdf8');
          ctx.lineWidth = 3.6 - i * 0.35;
          ctx.beginPath();
          ctx.ellipse(xWobble, yOff, radX, 6, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

      } else if (p.type === 'sniper_bullet' || p.type === 'sniper_headshot') {
        const isHead = p.type === 'sniper_headshot';
        const angle = Math.atan2(p.vy, p.vx);
        ctx.rotate(angle);
        ctx.shadowColor = isHead ? '#fbbf24' : '#38bdf8';
        ctx.shadowBlur = isHead ? 18 : 12;
        ctx.fillStyle = isHead ? '#fde047' : '#38bdf8';
        ctx.fillRect(isHead ? -28 : -18, isHead ? -3.5 : -2, isHead ? 44 : 28, isHead ? 7 : 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(isHead ? -22 : -14, isHead ? -1.5 : -1, isHead ? 36 : 22, isHead ? 3 : 2);
        ctx.shadowBlur = 0;

      } else if (p.type === 'hextech_trap') {
        ctx.rotate(p.rotation || this.time * 8);
        ctx.fillStyle = '#0284c7';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.strokeRect(-6, -6, 12, 12);
        ctx.shadowBlur = 0;

      } else if (p.type === 'student_book') {
        ctx.rotate(this.time * 12);
        ctx.fillStyle = '#2563eb';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.fillRect(-8, -6, 16, 12);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-6, -4, 12, 8);
        ctx.shadowBlur = 0;

      } else if (p.type === 'student_pencil') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#facc15';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 8;
        ctx.fillRect(-10, -2.5, 18, 5);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-13, -2.5, 4, 5);
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(8, -2.5); ctx.lineTo(14, 0); ctx.lineTo(8, 2.5);
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;

      } else if (p.type === 'student_letter') {
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#c084fc';
        ctx.shadowBlur = 12;
        ctx.fillText(p.glyph || 'A', 0, 5);
        ctx.shadowBlur = 0;

      } else if (p.type === 'pet_claw_ice' || p.type === 'pet_claw_fire') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        const isIce = p.type === 'pet_claw_ice';
        ctx.strokeStyle = isIce ? '#38bdf8' : '#fb923c';
        ctx.shadowColor = isIce ? '#00d9ff' : '#ff4500';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.5;
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.arc(-2, k * 4.5, 9, -0.65, 0.65);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;

      } else if (p.type === 'pet_bark') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.strokeStyle = '#fde047';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(-4, 0, 7, -0.8, 0.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-1, 0, 12, -0.75, 0.75);
        ctx.stroke();
        ctx.shadowBlur = 0;

      } else if (p.type === 'venom_tendril') {
        ctx.rotate(this.time * 14);
        ctx.fillStyle = '#78350f';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(-5, -4, 4, 2);
        ctx.fillRect(2, 1, 5, 2);
        ctx.fillRect(-3, 3, 4, 2);
        ctx.shadowBlur = 0;

      } else if (p.type === 'doom_plasma') {
        ctx.fillStyle = '#22ff66';
        ctx.shadowColor = '#22ff66';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius || 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dcfce7';
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (p.type === 'letter_chaos') {
        ctx.rotate(Math.sin(this.time * 14) * 0.4);
        ctx.font = 'bold 16px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fb7185';
        ctx.shadowColor = '#ff0044';
        ctx.shadowBlur = 12;
        ctx.fillText(p.glyph || 'Я', 0, 6);
        ctx.shadowBlur = 0;

      } else if (p.type === 'ink_blob') {
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius || 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

      } else if (p.type === 'erasure_beam') {
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillStyle = '#ff0044';
        ctx.shadowColor = '#ff0044';
        ctx.shadowBlur = 18;
        ctx.fillRect(-20, -6, 40, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-16, -2, 32, 4);
        ctx.shadowBlur = 0;

      } else if (p.type === 'arrow') {

        const angle = Math.atan2(p.vy, p.vx);
        ctx.rotate(angle);


        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-12, -1, 24, 2);


        ctx.fillStyle = '#00ffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(12, -4);
        ctx.lineTo(20, 0);
        ctx.lineTo(12, 4);
        ctx.closePath();
        ctx.fill();


        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-16, -3);
        ctx.lineTo(-10, -1);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-16, 3);
        ctx.lineTo(-10, 1);
        ctx.closePath();
        ctx.fill();


        ctx.strokeStyle = 'rgba(0, 217, 255, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(-28 - Math.random() * 8, 0);
        ctx.stroke();
        ctx.shadowBlur = 0;

      } else if (p.type === 'bomb_arrow') {

        const angle = Math.atan2(p.vy, p.vx);
        ctx.rotate(angle);

        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-12, -1.5, 24, 3);


        ctx.fillStyle = '#ff0033';
        ctx.shadowColor = '#ff3300';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(14, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(14, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

      } else if (p.type === 'bullet') {

        ctx.fillStyle = '#ffe600';
        ctx.shadowColor = '#ff7700';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.radius || 4, (p.radius || 4) * 0.6, Math.atan2(p.vy, p.vx), 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'shotgun') {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius || 5, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'rocket') {
        const angle = Math.atan2(p.vy, p.vx);
        ctx.rotate(angle);

        ctx.fillStyle = '#374151';
        ctx.fillRect(-10, -4, 20, 8);
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(10, -4);
        ctx.lineTo(16, 0);
        ctx.lineTo(10, 4);
        ctx.fill();

        ctx.fillStyle = '#ff9900';
        ctx.beginPath();
        ctx.moveTo(-10, -3);
        ctx.lineTo(-18 - Math.random() * 6, 0);
        ctx.lineTo(-10, 3);
        ctx.fill();

      } else if (p.type === 'laser') {
        ctx.fillStyle = '#00ffff';
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 14;
        ctx.fillRect(-12, -3, 24, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -1.5, 20, 3);

      } else if (p.type === 'flame') {
        const flameGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, p.radius);
        flameGrad.addColorStop(0, '#ffffff');
        flameGrad.addColorStop(0.3, '#ffcc00');
        flameGrad.addColorStop(0.7, '#ff3300');
        flameGrad.addColorStop(1, 'rgba(255, 0, 0, 0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'grenade') {
        ctx.rotate(p.rotation || 0);
        ctx.fillStyle = '#3f4f2c';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#222';
        ctx.fillRect(-2, -6, 4, 3);

        if (Math.floor(this.time * 25) % 2 === 0) {
          ctx.fillStyle = '#ff0033';
          ctx.shadowColor = '#ff0033';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(0, 0, 2, 0, Math.PI * 2);
          ctx.fill();
        }

      } else if (p.type === 'slug_cannon') {
        ctx.fillStyle = '#ffaa00';
        ctx.shadowColor = '#ff3300';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        ctx.fill();

      } else if (p.type === 'boulder') {

        ctx.rotate(p.rotation || (this.time * 7));
        const s = this.kongSprites;
        if (s && s.boulder && s.boulder.complete && s.boulder.naturalWidth > 0) {
          const bw = 46, bh = 46;
          ctx.drawImage(s.boulder, -bw / 2, -bh / 2, bw, bh);
        } else {
          ctx.fillStyle = '#6b4c35';
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
        }

      } else if (p.type === 'car') {

        ctx.rotate(p.rotation || (this.time * 5));
        ctx.fillStyle = '#eab308';
        ctx.fillRect(-22, -11, 44, 22);
        ctx.fillStyle = '#111827';
        ctx.fillRect(-16, -13, 9, 3);
        ctx.fillRect(7, -13, 9, 3);
        ctx.fillRect(-16, 10, 9, 3);
        ctx.fillRect(7, 10, 9, 3);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-12, -7, 24, 14);
        ctx.fillStyle = '#000';
        for (let tx = -18; tx < 18; tx += 8) {
          ctx.fillRect(tx, -2, 4, 4);
        }

        ctx.fillStyle = 'rgba(255, 68, 0, 0.75)';
        ctx.beginPath();
        ctx.arc(-18, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    ctx.restore();
  }


  drawExplosions(ctx, camera, explosions) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    explosions.forEach(exp => {
      ctx.save();
      ctx.translate(exp.x, exp.y);

      const progress = Math.max(0.001, Math.min(1, exp.life / (exp.maxLife || 0.45)));
      const currentRadius = Math.max(0.5, exp.radius * (1 - progress * 0.3));


      ctx.strokeStyle = `rgba(255, 200, 100, ${progress * 0.7})`;
      ctx.lineWidth = Math.max(0.5, 4 * progress);
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.1, currentRadius * 1.3 * (1 - progress)), 0, Math.PI * 2);
      ctx.stroke();


      exp.blobs.forEach(b => {
        const bx = b.x * (1 - progress);
        const by = b.y * (1 - progress);
        const br = Math.max(0.5, b.r * progress);

        const fireGrad = ctx.createRadialGradient(bx, by, br * 0.1, bx, by, br);
        if (progress > 0.5) {
          fireGrad.addColorStop(0, '#ffffff');
          fireGrad.addColorStop(0.3, '#ffee00');
          fireGrad.addColorStop(0.7, '#ff3b00');
          fireGrad.addColorStop(1, 'rgba(100, 20, 0, 0)');
        } else {
          fireGrad.addColorStop(0, '#ff4400');
          fireGrad.addColorStop(0.5, '#4a4a4a');
          fireGrad.addColorStop(1, 'rgba(20, 20, 20, 0)');
        }

        ctx.fillStyle = fireGrad;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      });


      if (progress > 0.6) {
        ctx.fillStyle = `rgba(255, 255, 255, ${progress})`;
        ctx.beginPath();
        ctx.arc(0, 0, currentRadius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    ctx.restore();
  }


  drawOrbitalStrikes(ctx, camera, strikes, canvasHeight = 540) {
    if (!strikes || strikes.length === 0) return;
    const groundY = canvasHeight - 80;
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    for (let s = 0; s < strikes.length; s++) {
      const beams = strikes[s].beams;
      for (let b = 0; b < beams.length; b++) {
        const beam = beams[b];
        if (beam.delay > 0) {
          // Hextech lock-on laser sightline & ground reticle
          ctx.fillStyle = 'rgba(0, 217, 255, 0.55)';
          ctx.fillRect(beam.x - 1, 0, 2, groundY);
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2;
          ctx.strokeRect(beam.x - 24, groundY - 8, 48, 12);
          continue;
        }
        if (beam.activeTime <= beam.duration) {
          const fade = Math.max(0, 1 - beam.activeTime / beam.duration);
          const halfW = Math.round(28 * fade + 6);
          ctx.globalAlpha = fade;
          // Outer violet Hextech plasma sheath
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(beam.x - halfW, 0, halfW * 2, groundY + 4);
          // Mid cyan Hextech ion beam
          ctx.fillStyle = '#00d9ff';
          ctx.fillRect(beam.x - Math.round(halfW * 0.62), 0, Math.round(halfW * 1.24), groundY + 4);
          // Pure white hyper-core
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(beam.x - Math.round(halfW * 0.28), 0, Math.round(halfW * 0.56), groundY + 4);
          // Ground shockwave bar
          ctx.fillStyle = '#fde047';
          ctx.fillRect(beam.x - halfW - 18, groundY - 4, (halfW + 18) * 2, 8);
          ctx.globalAlpha = 1;
        }
      }
    }
    ctx.restore();
  }

  drawParticles(ctx, camera, particles) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    const minX = camera.x - 40;
    const maxX = camera.x + 1000;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.x < minX || p.x > maxX) continue;

      if (p.type === 'spark') {
        ctx.fillStyle = '#ffea00';
        ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
      } else if (p.type === 'smoke') {
        const r = Math.max(1, p.radius || 2);
        ctx.fillStyle = `rgba(180, 190, 200, ${(p.alpha * 0.36).toFixed(2)})`;
        ctx.fillRect(p.x - r * 0.8, p.y - r * 0.8, r * 1.6, r * 1.6);
      } else if (p.type === 'blood') {
        const r = p.radius || 2.5;
        ctx.fillStyle = p.color || '#b91c1c';
        ctx.fillRect(p.x - r * 0.7, p.y - r * 0.7, r * 1.4, r * 1.4);
      } else if (p.type === 'casing') {
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(p.x - 2, p.y - 1, 4, 2);
      }
    }

    ctx.restore();
  }


  drawPickups(ctx, camera, pickups) {
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    pickups.forEach(item => {
      ctx.save();
      const bob = Math.sin(this.time * 6 + item.x) * 4;
      ctx.translate(item.x, item.y + bob);


      ctx.fillStyle = 'rgba(255, 200, 0, 0.25)';
      ctx.beginPath();
      ctx.arc(14, 14, 18, 0, Math.PI * 2);
      ctx.fill();


      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 28, 28);
      ctx.strokeStyle = item.color || '#ffaa00';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(0, 0, 28, 28);


      ctx.fillStyle = item.color || '#ffea00';
      ctx.font = 'bold 13px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.icon, 14, 15);

      ctx.restore();
    });

    ctx.restore();
  }


  drawFloatingTexts(ctx, camera, texts) {
    if (!texts || texts.length === 0) return;
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    ctx.textAlign = 'center';

    for (let i = 0; i < texts.length; i++) {
      const t = texts[i];
      if (t.alpha <= 0.02) continue;
      ctx.globalAlpha = Math.min(1, Math.max(0, t.alpha));
      ctx.font = `${t.size || 11}px "Press Start 2P", monospace`;
      ctx.fillStyle = '#000000';
      ctx.fillText(t.text, t.x + 1.5, t.y + 1.5);
      ctx.fillStyle = t.color || '#ffee00';
      ctx.fillText(t.text, t.x, t.y);
    }

    ctx.restore();
  }
}


const renderer = new GameRenderer();
