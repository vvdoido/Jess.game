

class LevelMap {
  constructor(canvasWidth, canvasHeight, mapId = 1) {
    this.mapId = mapId;
    this.width = 7200;
    this.height = canvasHeight || 600;
    this.time = 0;

    this.platforms = [];
    this.destructibles = [];
    this.enemySpawners = [];
    this.powSpawns = [];
    this.slugSpawns = [];
    this.bossSpawn = null;
    this.finalBossSpawn = null;
    this.venomSpawn = null;
    this.doomSpawn = null;
    this.analfabetusSpawn = null;

    if (this.mapId === 2) {
      this.initLevel2();
    } else {
      this.initLevel();
    }
  }

  update(dt) {
    this.time += dt;
    this.platforms.forEach(plat => {
      if (!plat.moving) {
        plat.dx = 0;
        plat.dy = 0;
        return;
      }
      const prevX = plat.x;
      const prevY = plat.y;
      const phase = this.time * (plat.moveSpeed || 1.5) + (plat.movePhase || 0);
      if (plat.moveAxis === 'x') {
        plat.x = plat.baseX + Math.sin(phase) * (plat.moveRange || 90);
      } else if (plat.moveAxis === 'y') {
        plat.y = plat.baseY + Math.sin(phase) * (plat.moveRange || 55);
      } else if (plat.moveAxis === 'orbit') {
        plat.x = plat.baseX + Math.cos(phase) * (plat.moveRange || 75);
        plat.y = plat.baseY + Math.sin(phase) * ((plat.moveRangeY || 32));
      }
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    });
  }

  initLevel() {
    const H = this.height;





    this.platforms.push({ x: 0, y: H - 80, width: 1280, height: 80, isGround: true, biome: 'tokyo' });


    this.platforms.push({ x: 1280, y: H - 80, width: 1250, height: 80, isGround: true, biome: 'brazil' });


    this.platforms.push({ x: 2530, y: H - 80, width: 1220, height: 80, isGround: true, biome: 'europe' });


    this.platforms.push({ x: 3750, y: H - 80, width: 1450, height: 80, isGround: true, biome: 'egypt' });


    this.platforms.push({ x: 5200, y: H - 80, width: 2000, height: 80, isGround: true, biome: 'newyork' });



    this.platforms.push({ x: 250, y: H - 180, width: 220, height: 18, isGround: false, biome: 'tokyo' });
    this.platforms.push({ x: 550, y: H - 240, width: 260, height: 18, isGround: false, biome: 'tokyo' });
    this.platforms.push({ x: 880, y: H - 190, width: 240, height: 18, isGround: false, biome: 'tokyo' });
    this.platforms.push({ x: 1080, y: H - 280, width: 140, height: 18, isGround: false, biome: 'tokyo' });


    this.platforms.push({ x: 1400, y: H - 180, width: 240, height: 18, isGround: false, biome: 'brazil' });
    this.platforms.push({ x: 1700, y: H - 240, width: 280, height: 18, isGround: false, biome: 'brazil' });
    this.platforms.push({ x: 2050, y: H - 180, width: 260, height: 18, isGround: false, biome: 'brazil' });
    this.platforms.push({ x: 2240, y: H - 275, width: 150, height: 18, isGround: false, biome: 'brazil' });


    this.platforms.push({ x: 2650, y: H - 190, width: 240, height: 18, isGround: false, biome: 'europe' });
    this.platforms.push({ x: 2950, y: H - 260, width: 300, height: 18, isGround: false, biome: 'europe' });
    this.platforms.push({ x: 3320, y: H - 190, width: 240, height: 18, isGround: false, biome: 'europe' });
    this.platforms.push({ x: 3500, y: H - 275, width: 150, height: 18, isGround: false, biome: 'europe' });


    this.platforms.push({ x: 3850, y: H - 210, width: 260, height: 20, isGround: false, biome: 'egypt' });
    this.platforms.push({ x: 4180, y: H - 260, width: 210, height: 20, isGround: false, biome: 'egypt' });
    this.platforms.push({ x: 4480, y: H - 190, width: 180, height: 20, isGround: false, biome: 'egypt' });



    this.platforms.push({ x: 5300, y: H - 170, width: 200, height: 20, isGround: false, biome: 'newyork' });
    this.platforms.push({ x: 5550, y: H - 250, width: 240, height: 20, isGround: false, biome: 'newyork' });
    this.platforms.push({ x: 5850, y: H - 200, width: 180, height: 20, isGround: false, biome: 'newyork' });
    this.platforms.push({ x: 6100, y: H - 290, width: 220, height: 20, isGround: false, biome: 'newyork' });
    this.platforms.push({ x: 6380, y: H - 210, width: 200, height: 20, isGround: false, biome: 'newyork' });
    this.platforms.push({ x: 6650, y: H - 260, width: 250, height: 20, isGround: false, biome: 'newyork' });
    this.platforms.push({ x: 6950, y: H - 190, width: 180, height: 20, isGround: false, biome: 'newyork' });


    this.destructibles = [

      { id: 1, x: 420, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'tokyo', hp: 20, destroyed: false },
      { id: 2, x: 740, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'tokyo', hp: 20, destroyed: false },
      { id: 3, x: 300, y: H - 112, width: 32, height: 32, type: 'crate', biome: 'tokyo', hp: 30, destroyed: false },
      { id: 4, x: 620, y: H - 272, width: 32, height: 32, type: 'crate', biome: 'tokyo', hp: 30, destroyed: false },


      { id: 5, x: 1550, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'brazil', hp: 20, destroyed: false },
      { id: 6, x: 1850, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'brazil', hp: 20, destroyed: false },
      { id: 7, x: 1480, y: H - 212, width: 32, height: 32, type: 'crate', biome: 'brazil', hp: 30, destroyed: false },


      { id: 8, x: 2750, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'europe', hp: 20, destroyed: false },
      { id: 9, x: 3100, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'europe', hp: 20, destroyed: false },
      { id: 10, x: 3450, y: H - 112, width: 32, height: 32, type: 'crate', biome: 'europe', hp: 30, destroyed: false },


      { id: 11, x: 4020, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'egypt', hp: 20, destroyed: false },
      { id: 12, x: 4330, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'egypt', hp: 20, destroyed: false },
      { id: 13, x: 4210, y: H - 292, width: 32, height: 32, type: 'crate', biome: 'egypt', hp: 30, destroyed: false },


      { id: 14, x: 5350, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'newyork', hp: 20, destroyed: false },
      { id: 15, x: 5620, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'newyork', hp: 20, destroyed: false },
      { id: 16, x: 5760, y: H - 112, width: 32, height: 32, type: 'crate', biome: 'newyork', hp: 30, destroyed: false },
      { id: 17, x: 6000, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'newyork', hp: 20, destroyed: false },
      { id: 18, x: 6280, y: H - 282, width: 32, height: 32, type: 'crate', biome: 'newyork', hp: 30, destroyed: false },
      { id: 19, x: 6500, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'newyork', hp: 20, destroyed: false },
      { id: 20, x: 6800, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'newyork', hp: 20, destroyed: false }
    ];


    this.powSpawns = [
      { x: 340, y: H - 222, reward: 'HMG' },
      { x: 1050, y: H - 122, reward: 'SHOTGUN' },
      { x: 1750, y: H - 282, reward: 'ROCKET' },
      { x: 2850, y: H - 122, reward: 'FLAME' },
      { x: 3500, y: H - 122, reward: 'LASER' },
      { x: 5600, y: H - 292, reward: 'HMG' },
      { x: 6150, y: H - 332, reward: 'ROCKET' }
    ];


    this.slugSpawns = [
      { x: 1600, y: H - 140 },
      { x: 3350, y: H - 140 },
      { x: 5900, y: H - 140 }
    ];


    this.enemySpawners = [

      { x: 420, y: H - 130, type: 'soldier', biome: 'tokyo', triggerX: 80 },
      { x: 530, y: H - 125, type: 'beast', biome: 'tokyo', triggerX: 130 },
      { x: 640, y: H - 130, type: 'soldier', biome: 'tokyo', triggerX: 200 },
      { x: 720, y: H - 286, type: 'rocket_trooper', biome: 'tokyo', triggerX: 270 },
      { x: 830, y: H - 130, type: 'shield', biome: 'tokyo', triggerX: 360 },
      { x: 920, y: H - 125, type: 'beast', biome: 'tokyo', triggerX: 430 },
      { x: 980, y: 120, type: 'drone', biome: 'tokyo', triggerX: 500 },
      { x: 1120, y: H - 130, type: 'soldier', biome: 'tokyo', triggerX: 640 },
      { x: 1190, y: 135, type: 'drone', biome: 'tokyo', triggerX: 720 },


      { x: 1420, y: H - 125, type: 'beast', biome: 'brazil', triggerX: 1080 },
      { x: 1520, y: H - 130, type: 'soldier', biome: 'brazil', triggerX: 1150 },
      { x: 1640, y: H - 130, type: 'rocket_trooper', biome: 'brazil', triggerX: 1260 },
      { x: 1780, y: H - 286, type: 'soldier', biome: 'brazil', triggerX: 1420 },
      { x: 1860, y: H - 125, type: 'beast', biome: 'brazil', triggerX: 1500 },
      { x: 1980, y: H - 130, type: 'shield', biome: 'brazil', triggerX: 1600 },
      { x: 2120, y: 125, type: 'drone', biome: 'brazil', triggerX: 1750 },
      { x: 2240, y: H - 125, type: 'beast', biome: 'brazil', triggerX: 1880 },
      { x: 2360, y: H - 130, type: 'rocket_trooper', biome: 'brazil', triggerX: 2000 },
      { x: 2430, y: 115, type: 'drone', biome: 'brazil', triggerX: 2080 },


      { x: 2660, y: H - 130, type: 'soldier', biome: 'europe', triggerX: 2320 },
      { x: 2760, y: H - 125, type: 'beast', biome: 'europe', triggerX: 2420 },
      { x: 2880, y: H - 130, type: 'shield', biome: 'europe', triggerX: 2520 },
      { x: 3040, y: H - 306, type: 'rocket_trooper', biome: 'europe', triggerX: 2680 },
      { x: 3140, y: 120, type: 'drone', biome: 'europe', triggerX: 2780 },
      { x: 3250, y: H - 125, type: 'beast', biome: 'europe', triggerX: 2880 },
      { x: 3360, y: H - 130, type: 'rocket_trooper', biome: 'europe', triggerX: 2980 },
      { x: 3460, y: 130, type: 'drone', biome: 'europe', triggerX: 3080 },
      { x: 3560, y: H - 130, type: 'shield', biome: 'europe', triggerX: 3180 },
      { x: 3630, y: H - 125, type: 'beast', biome: 'europe', triggerX: 3260 },


      { x: 3850, y: H - 130, type: 'soldier', biome: 'egypt', triggerX: 3450 },
      { x: 3910, y: H - 125, type: 'beast', biome: 'egypt', triggerX: 3500 },
      { x: 3960, y: H - 130, type: 'shield', biome: 'egypt', triggerX: 3540 },
      { x: 4030, y: H - 286, type: 'soldier', biome: 'egypt', triggerX: 3600 },
      { x: 4100, y: H - 125, type: 'beast', biome: 'egypt', triggerX: 3660 },
      { x: 4170, y: H - 130, type: 'shield', biome: 'egypt', triggerX: 3720 },
      { x: 4220, y: 120, type: 'drone', biome: 'egypt', triggerX: 3760 },
      { x: 4300, y: H - 130, type: 'rocket_trooper', biome: 'egypt', triggerX: 3820 },
      { x: 4380, y: H - 286, type: 'soldier', biome: 'egypt', triggerX: 3860 },
      { x: 4460, y: H - 130, type: 'shield', biome: 'egypt', triggerX: 3900 },
      { x: 4560, y: 120, type: 'drone', biome: 'egypt', triggerX: 3950 },
      { x: 4650, y: H - 130, type: 'rocket_trooper', biome: 'egypt', triggerX: 4000 },
      { x: 4740, y: H - 125, type: 'beast', biome: 'egypt', triggerX: 4050 },


      { x: 5280, y: H - 130, type: 'soldier', biome: 'newyork', triggerX: 5000 },
      { x: 5340, y: H - 125, type: 'beast', biome: 'newyork', triggerX: 5040 },
      { x: 5390, y: H - 130, type: 'shield', biome: 'newyork', triggerX: 5080 },
      { x: 5450, y: H - 202, type: 'soldier', biome: 'newyork', triggerX: 5120 },
      { x: 5520, y: H - 130, type: 'rocket_trooper', biome: 'newyork', triggerX: 5160 },
      { x: 5600, y: 100, type: 'drone', biome: 'newyork', triggerX: 5210 },
      { x: 5680, y: H - 125, type: 'beast', biome: 'newyork', triggerX: 5260 },
      { x: 5740, y: H - 282, type: 'soldier', biome: 'newyork', triggerX: 5310 },
      { x: 5810, y: H - 130, type: 'shield', biome: 'newyork', triggerX: 5370 },
      { x: 5900, y: H - 232, type: 'rocket_trooper', biome: 'newyork', triggerX: 5450 },
      { x: 5990, y: H - 125, type: 'beast', biome: 'newyork', triggerX: 5530 },
      { x: 6080, y: H - 130, type: 'shield', biome: 'newyork', triggerX: 5620 },
      { x: 6170, y: 110, type: 'drone', biome: 'newyork', triggerX: 5720 },
      { x: 6250, y: H - 322, type: 'soldier', biome: 'newyork', triggerX: 5820 },
      { x: 6340, y: H - 130, type: 'rocket_trooper', biome: 'newyork', triggerX: 5920 },
      { x: 6430, y: H - 125, type: 'beast', biome: 'newyork', triggerX: 6010 },
      { x: 6520, y: H - 242, type: 'shield', biome: 'newyork', triggerX: 6100 },
      { x: 6630, y: 100, type: 'drone', biome: 'newyork', triggerX: 6220 },
      { x: 6730, y: H - 292, type: 'rocket_trooper', biome: 'newyork', triggerX: 6320 }
    ];


    this.bossSpawn = { x: 4600, y: H - 320, triggerX: 3950 };





    this.finalBossSpawn = { x: 6800, y: H - 360, triggerX: 6500 };
  }

  initLevel2() {
    const H = this.height;

    // Ground segments across 3 epic Map 2 sectors:
    // Sector 1 (0 - 2400): Symbiote City / Oscorp Lab (Boss 1: VENOM)
    // Sector 2 (2400 - 4800): Citadel of Latveria (Boss 2: DOCTOR DOOM)
    // Sector 3 (4800 - 7200): Ruined Library of Illiteracy (Final Boss: ANALFABETUS)
    this.platforms.push({ x: 0, y: H - 80, width: 2400, height: 80, isGround: true, biome: 'symbiote_city' });
    this.platforms.push({ x: 2400, y: H - 80, width: 2400, height: 80, isGround: true, biome: 'latveria' });
    this.platforms.push({ x: 4800, y: H - 80, width: 2400, height: 80, isGround: true, biome: 'ruined_library' });

    const addMovingPlat = (x, y, width, height, biome, moveAxis, moveRange, moveSpeed, movePhase = 0, moveRangeY = 28) => {
      this.platforms.push({
        x, y, baseX: x, baseY: y, dx: 0, dy: 0,
        width, height, isGround: false, biome,
        moving: true, moveAxis, moveRange, moveRangeY, moveSpeed, movePhase
      });
    };

    // Sector 1: Symbiote City (static catwalks + moving Oscorp hover-lifts)
    this.platforms.push({ x: 240, y: H - 175, width: 210, height: 18, isGround: false, biome: 'symbiote_city' });
    addMovingPlat(560, H - 220, 175, 18, 'symbiote_city', 'y', 48, 1.8, 0);
    this.platforms.push({ x: 860, y: H - 195, width: 230, height: 18, isGround: false, biome: 'symbiote_city' });
    addMovingPlat(1220, H - 240, 180, 18, 'symbiote_city', 'x', 95, 1.5, 1.2);
    this.platforms.push({ x: 1580, y: H - 185, width: 220, height: 18, isGround: false, biome: 'symbiote_city' });
    addMovingPlat(1920, H - 235, 170, 18, 'symbiote_city', 'y', 42, 2.0, 2.4);

    // Sector 2: Citadel of Latveria (gothic grates + moving emerald arcane pads)
    this.platforms.push({ x: 2560, y: H - 185, width: 220, height: 20, isGround: false, biome: 'latveria' });
    addMovingPlat(2900, H - 245, 170, 18, 'latveria', 'orbit', 65, 1.6, 0.5, 30);
    this.platforms.push({ x: 3250, y: H - 195, width: 240, height: 20, isGround: false, biome: 'latveria' });
    addMovingPlat(3620, H - 255, 180, 18, 'latveria', 'x', 105, 1.7, 2.0);
    this.platforms.push({ x: 4000, y: H - 190, width: 220, height: 20, isGround: false, biome: 'latveria' });
    addMovingPlat(4330, H - 245, 165, 18, 'latveria', 'y', 48, 2.1, 1.0);

    // Sector 3: Ruined Library of Illiteracy (levitating giant spellbooks & floating desks!)
    this.platforms.push({ x: 4960, y: H - 180, width: 220, height: 20, isGround: false, biome: 'ruined_library' });
    addMovingPlat(5300, H - 235, 175, 20, 'ruined_library', 'y', 52, 1.9, 0.3);
    addMovingPlat(5640, H - 210, 190, 20, 'ruined_library', 'x', 95, 1.6, 1.8);
    this.platforms.push({ x: 6000, y: H - 250, width: 210, height: 20, isGround: false, biome: 'ruined_library' });
    addMovingPlat(6340, H - 215, 170, 20, 'ruined_library', 'orbit', 58, 1.8, 0.9, 26);
    addMovingPlat(6700, H - 245, 185, 20, 'ruined_library', 'y', 44, 1.7, 2.5);

    this.destructibles = [
      { id: 101, x: 390, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'symbiote_city', hp: 20, destroyed: false },
      { id: 102, x: 760, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'symbiote_city', hp: 20, destroyed: false },
      { id: 103, x: 960, y: H - 227, width: 32, height: 32, type: 'crate', biome: 'symbiote_city', hp: 30, destroyed: false },
      { id: 104, x: 1460, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'symbiote_city', hp: 20, destroyed: false },

      { id: 105, x: 2720, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'latveria', hp: 20, destroyed: false },
      { id: 106, x: 3340, y: H - 227, width: 32, height: 32, type: 'crate', biome: 'latveria', hp: 30, destroyed: false },
      { id: 107, x: 3820, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'latveria', hp: 20, destroyed: false },
      { id: 108, x: 4200, y: H - 112, width: 32, height: 32, type: 'crate', biome: 'latveria', hp: 30, destroyed: false },

      { id: 109, x: 5100, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'ruined_library', hp: 20, destroyed: false },
      { id: 110, x: 5520, y: H - 112, width: 32, height: 32, type: 'crate', biome: 'ruined_library', hp: 30, destroyed: false },
      { id: 111, x: 6080, y: H - 282, width: 32, height: 32, type: 'crate', biome: 'ruined_library', hp: 30, destroyed: false },
      { id: 112, x: 6520, y: H - 116, width: 24, height: 36, type: 'barrel', biome: 'ruined_library', hp: 20, destroyed: false }
    ];

    this.powSpawns = [
      { x: 320, y: H - 218, reward: 'HMG' },
      { x: 1020, y: H - 122, reward: 'SHOTGUN' },
      { x: 2680, y: H - 228, reward: 'ROCKET' },
      { x: 3420, y: H - 122, reward: 'LASER' },
      { x: 5060, y: H - 222, reward: 'FLAME' },
      { x: 6060, y: H - 292, reward: 'HMG' }
    ];

    this.slugSpawns = [
      { x: 1120, y: H - 140 },
      { x: 3520, y: H - 140 },
      { x: 5820, y: H - 140 }
    ];

    this.enemySpawners = [
      // Sector 1: Symbiote City (Mutant Symbiote Beasts + Oscorp Squads)
      { x: 430, y: H - 125, type: 'beast', biome: 'symbiote_city', triggerX: 80 },
      { x: 560, y: H - 130, type: 'soldier', biome: 'symbiote_city', triggerX: 180 },
      { x: 700, y: H - 130, type: 'shield', biome: 'symbiote_city', triggerX: 280 },
      { x: 840, y: H - 125, type: 'beast', biome: 'symbiote_city', triggerX: 410 },
      { x: 960, y: H - 240, type: 'soldier', biome: 'symbiote_city', triggerX: 520 },
      { x: 1100, y: 115, type: 'drone', biome: 'symbiote_city', triggerX: 660 },
      { x: 1240, y: H - 125, type: 'beast', biome: 'symbiote_city', triggerX: 800 },
      { x: 1380, y: H - 130, type: 'rocket_trooper', biome: 'symbiote_city', triggerX: 920 },
      { x: 1520, y: 120, type: 'drone', biome: 'symbiote_city', triggerX: 1060 },
      { x: 1640, y: H - 130, type: 'shield', biome: 'symbiote_city', triggerX: 1180 },
      { x: 1750, y: H - 125, type: 'beast', biome: 'symbiote_city', triggerX: 1300 },
      { x: 1840, y: 110, type: 'drone', biome: 'symbiote_city', triggerX: 1380 },

      // Sector 2: Latveria (Doombots, Heavy Shield Guards, Mech-Wasps & Cyber-Hounds)
      { x: 2560, y: H - 130, type: 'soldier', biome: 'latveria', triggerX: 2220 },
      { x: 2680, y: H - 125, type: 'beast', biome: 'latveria', triggerX: 2320 },
      { x: 2820, y: H - 130, type: 'shield', biome: 'latveria', triggerX: 2450 },
      { x: 2980, y: 115, type: 'drone', biome: 'latveria', triggerX: 2600 },
      { x: 3140, y: H - 125, type: 'beast', biome: 'latveria', triggerX: 2740 },
      { x: 3320, y: H - 245, type: 'rocket_trooper', biome: 'latveria', triggerX: 2920 },
      { x: 3480, y: H - 130, type: 'soldier', biome: 'latveria', triggerX: 3080 },
      { x: 3650, y: H - 130, type: 'shield', biome: 'latveria', triggerX: 3250 },
      { x: 3800, y: H - 125, type: 'beast', biome: 'latveria', triggerX: 3400 },
      { x: 3920, y: 110, type: 'drone', biome: 'latveria', triggerX: 3520 },
      { x: 4060, y: H - 130, type: 'rocket_trooper', biome: 'latveria', triggerX: 3660 },
      { x: 4160, y: 125, type: 'drone', biome: 'latveria', triggerX: 3760 },

      // Sector 3: Ruined Library (Final Gauntlet!)
      { x: 4980, y: H - 125, type: 'beast', biome: 'ruined_library', triggerX: 4620 },
      { x: 5100, y: H - 130, type: 'soldier', biome: 'ruined_library', triggerX: 4740 },
      { x: 5250, y: H - 130, type: 'shield', biome: 'ruined_library', triggerX: 4880 },
      { x: 5400, y: 115, type: 'drone', biome: 'ruined_library', triggerX: 5020 },
      { x: 5560, y: H - 125, type: 'beast', biome: 'ruined_library', triggerX: 5180 },
      { x: 5720, y: H - 130, type: 'rocket_trooper', biome: 'ruined_library', triggerX: 5340 },
      { x: 5880, y: 110, type: 'drone', biome: 'ruined_library', triggerX: 5500 },
      { x: 6040, y: H - 295, type: 'soldier', biome: 'ruined_library', triggerX: 5650 },
      { x: 6160, y: H - 125, type: 'beast', biome: 'ruined_library', triggerX: 5770 },
      { x: 6280, y: H - 130, type: 'shield', biome: 'ruined_library', triggerX: 5890 },
      { x: 6380, y: H - 130, type: 'rocket_trooper', biome: 'ruined_library', triggerX: 5980 },
      { x: 6450, y: 110, type: 'drone', biome: 'ruined_library', triggerX: 6060 }
    ];

    // Boss Order: 1. VENOM -> 2. DOCTOR DOOM -> 3. ANALFABETUS (FINAL BOSS)
    this.venomSpawn = { x: 2140, y: H - 230, triggerX: 1780 };
    this.doomSpawn = { x: 4520, y: H - 140, triggerX: 4120 };
    this.analfabetusSpawn = { x: 6780, y: H - 310, triggerX: 6420 };
  }
}
