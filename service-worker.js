const APP_CACHE = 'cyber-classica-app-v53';
const ASSET_CACHE = 'cyber-classica-assets-v2';

// Core app shell (refreshed cleanly on every deploy)
const urlsToCache = [
  './',
  './index.html',
  './css/style.css',
  './js/game.js',
  './js/entities.js',
  './js/renderer.js',
  './js/audio.js',
  './js/map.js',
  './js/boss_intro.js',
  './js/boss_versus.js',
  './js/progression.js',
  './js/arcade_modes.js',
  './manifest.webmanifest'
];

// Essential gameplay assets pre-cached on install (~1.5 MB: heroes, enemies, pets, students, UI & 3D arenas)
const CORE_ASSET_URLS = [
  './assets/favicon.svg',
  './assets/icon-180x180.png',
  './assets/icon-192x192.png',
  './assets/icon-512x512.png',
  './assets/claudio_card_v2_sm.png',
  './assets/jessica_card_v2_sm.png',
  './assets/cyber-classica-home.jpg',
  './assets/arenas/manhattan_3d.jpg?v=3.7.0',
  './assets/arenas/volcano_3d.jpg?v=3.7.0',
  './assets/arenas/temple_3d.jpg?v=3.7.0',
  './assets/claudio_sprites/idle.png',
  './assets/claudio_sprites/run1.png',
  './assets/claudio_sprites/run2.png',
  './assets/claudio_sprites/jump.png',
  './assets/claudio_sprites/slash1.png',
  './assets/claudio_sprites/slash2.png',
  './assets/claudio_sprites/tornado.png',
  './assets/claudio_sprites/crouch.png',
  './assets/jessica_sprites/idle.png',
  './assets/jessica_sprites/run1.png',
  './assets/jessica_sprites/run2.png',
  './assets/jessica_sprites/jump.png',
  './assets/jessica_sprites/shoot.png',
  './assets/jessica_sprites/snipe.png',
  './assets/jessica_sprites/aim_up.png',
  './assets/jessica_sprites/aim_up_shoot.png',
  './assets/enemies/soldier_1.png',
  './assets/enemies/soldier_2.png',
  './assets/enemies/shield_1.png',
  './assets/enemies/shield_2.png',
  './assets/enemies/rocket_1.png',
  './assets/enemies/rocket_2.png',
  './assets/enemies/drone_1.png',
  './assets/enemies/drone_2.png',
  './assets/enemies/beast_1.png',
  './assets/enemies/beast_2.png',
  './assets/pets/persa_1.png',
  './assets/pets/persa_2.png',
  './assets/pets/poodle_1.png',
  './assets/pets/poodle_2.png',
  './assets/pets/laranja_1.png',
  './assets/pets/laranja_2.png',
  './assets/students/leo_1.png',
  './assets/students/leo_2.png',
  './assets/students/bia_1.png',
  './assets/students/bia_2.png',
  './assets/students/gabi_1.png',
  './assets/students/gabi_2.png',
  './assets/kong/boulder.png'
];

// Full offline warm-cache (bosses, portraits, classic skins, couple victory & stage backgrounds)
// Cached politely in small batches of 4 in the background so offline play NEVER shows blocky fallbacks!
const OFFLINE_WARM_ASSETS = [
  // Portraits (TITAN SELECT + VS intros)
  './assets/portraits/kong.jpg',
  './assets/portraits/mechagodzilla.jpg',
  './assets/portraits/ghidorah.jpg',
  './assets/portraits/coco.jpg',
  './assets/portraits/doom.jpg',
  './assets/portraits/analfabetus.jpg',
  './assets/portraits/thor.jpg?v=3.8.1',
  './assets/portraits/billy.jpg?v=3.9.0',
  './assets/portraits/claudio.jpg',
  './assets/portraits/jessica.jpg',
  './assets/portraits/claudio_classic.jpg?v=3.6.1',
  './assets/portraits/jessica_classic.jpg?v=3.6.1',
  // Stage backgrounds
  './assets/backgrounds/map1_preview.jpg',
  './assets/backgrounds/map1_tokyo.jpg',
  './assets/backgrounds/map1_brazil.jpg',
  './assets/backgrounds/map1_europe.jpg',
  './assets/backgrounds/map1_egypt.jpg',
  './assets/backgrounds/map1_newyork.jpg',
  './assets/backgrounds/map2_beach.jpg',
  './assets/backgrounds/map2_doom_future.jpg',
  './assets/backgrounds/map2_library_hall.jpg',
  // Classic Hero Skins
  './assets/claudio_classic_sprites/idle.png?v=3.6.1',
  './assets/claudio_classic_sprites/run1.png?v=3.6.1',
  './assets/claudio_classic_sprites/run2.png?v=3.6.1',
  './assets/claudio_classic_sprites/jump.png?v=3.6.1',
  './assets/claudio_classic_sprites/slash1.png?v=3.6.1',
  './assets/claudio_classic_sprites/slash2.png?v=3.6.1',
  './assets/claudio_classic_sprites/tornado.png?v=3.6.1',
  './assets/claudio_classic_sprites/crouch.png?v=3.6.1',
  './assets/jessica_classic_sprites/idle.png?v=3.6.1',
  './assets/jessica_classic_sprites/run1.png?v=3.6.1',
  './assets/jessica_classic_sprites/run2.png?v=3.6.1',
  './assets/jessica_classic_sprites/jump.png?v=3.6.1',
  './assets/jessica_classic_sprites/shoot.png?v=3.6.1',
  './assets/jessica_classic_sprites/snipe.png?v=3.6.1',
  './assets/jessica_classic_sprites/aim_up.png?v=3.6.1',
  './assets/jessica_classic_sprites/aim_up_shoot.png?v=3.6.1',
  // Couple Victory
  './assets/couple_victory/normal_dance1.png?v=3.6.2',
  './assets/couple_victory/normal_dance2.png?v=3.6.2',
  './assets/couple_victory/normal_hug.png?v=3.6.2',
  './assets/couple_victory/normal_kiss.png?v=3.6.2',
  './assets/couple_victory/classic_dance1.png?v=3.6.2',
  './assets/couple_victory/classic_dance2.png?v=3.6.2',
  './assets/couple_victory/classic_hug.png?v=3.6.2',
  './assets/couple_victory/classic_kiss.png?v=3.6.2',
  // Boss 1: Mechagodzilla HD
  './assets/mecha_hd/idle.png?v=3.7.0',
  './assets/mecha_hd/walk1.png?v=3.7.0',
  './assets/mecha_hd/walk2.png?v=3.7.0',
  './assets/mecha_hd/punch1.png?v=3.7.0',
  './assets/mecha_hd/punch2.png?v=3.7.0',
  './assets/mecha_hd/hurt.png?v=3.7.0',
  './assets/mecha_hd/jet_charge.png?v=3.7.0',
  './assets/mecha_hd/missiles.png?v=3.7.0',
  './assets/mecha_hd/proton_scream.png?v=3.7.0',
  './assets/mecha_hd/jump.png?v=3.7.0',
  './assets/mecha_hd/block.png?v=3.7.0',
  './assets/mecha_hd/death.png?v=3.7.0',
  // Boss 2: Thor HD
  './assets/thor_hd/idle.png?v=3.8.0',
  './assets/thor_hd/walk.png?v=3.8.0',
  './assets/thor_hd/attack_1.png?v=3.8.0',
  './assets/thor_hd/attack_2.png?v=3.8.0',
  './assets/thor_hd/throw.png?v=3.8.0',
  './assets/thor_hd/jump.png?v=3.8.0',
  './assets/thor_hd/block.png?v=3.8.0',
  './assets/thor_hd/super.png?v=3.8.0',
  './assets/thor_hd/mjolnir.png?v=3.8.0',
  // Boss 8: Billy (Jacaré Rambo do Pântano) HD
  './assets/billy_hd/idle.png?v=3.9.0',
  './assets/billy_hd/walk_1.png?v=3.9.0',
  './assets/billy_hd/walk_2.png?v=3.9.0',
  './assets/billy_hd/attack_1.png?v=3.9.0',
  './assets/billy_hd/kick.png?v=3.9.0',
  './assets/billy_hd/shoot_ak.png?v=3.9.0',
  './assets/billy_hd/bazooka.png?v=3.9.0',
  './assets/billy_hd/block.png?v=3.9.0',
  './assets/billy_hd/hurt.png?v=3.9.0',
  './assets/billy_hd/jump.png?v=3.9.0',
  './assets/billy_hd/victory.png?v=3.9.0',
  // Boss 3: King Kong HD
  './assets/kong_hd/idle_1.png',
  './assets/kong_hd/idle_2.png',
  './assets/kong_hd/walk_1.png',
  './assets/kong_hd/walk_2.png',
  './assets/kong_hd/punch_1.png',
  './assets/kong_hd/punch_2.png',
  './assets/kong_hd/slam_1.png',
  './assets/kong_hd/slam_2.png',
  './assets/kong_hd/throw_1.png',
  './assets/kong_hd/throw_2.png',
  './assets/kong_hd/roar_1.png',
  './assets/kong_hd/roar_2.png',
  './assets/kong_hd/hurt_1.png',
  './assets/kong_hd/death_1.png',
  './assets/kong_hd/jump_1.png',
  './assets/kong_hd/hang_1.png',
  './assets/kong_hd/climb_1.png',
  './assets/kong_hd/climb_2.png',
  './assets/kong_hd/victory_1.png',
  './assets/kong_hd/block_1.png',
  // Boss 4: Dr. Doom
  './assets/doom/idle.png',
  './assets/doom/walk1.png',
  './assets/doom/walk2.png',
  './assets/doom/walk3.png',
  './assets/doom/hover.png',
  './assets/doom/fly_dash.png',
  './assets/doom/dive.png',
  './assets/doom/beam_charge.png',
  './assets/doom/beam_fire.png',
  './assets/doom/beam.png',
  './assets/doom/lightning1.png',
  './assets/doom/lightning2.png',
  './assets/doom/shield1.png',
  './assets/doom/shield.png',
  './assets/doom/hurt.png',
  './assets/doom/kneel.png',
  './assets/doom/dead.png',
  // Boss 5: Analfabetus
  './assets/analfabetus/idle.png',
  './assets/analfabetus/idle2.png',
  './assets/analfabetus/attack.png',
  './assets/analfabetus/storm.png',
  './assets/analfabetus/hurt.png',
  './assets/analfabetus/dead.png',
  // Boss 6: King Ghidorah
  './assets/ghidorah/roaring_stand.png',
  './assets/ghidorah/fly_1.png',
  './assets/ghidorah/fly_2.png',
  './assets/ghidorah/fly_3.png',
  './assets/ghidorah/front_glide.png',
  './assets/ghidorah/walk_1.png',
  './assets/ghidorah/walk_2.png',
  './assets/ghidorah/gravity_beam.png',
  './assets/ghidorah/swoop_1.png',
  './assets/ghidorah/swoop_2.png',
  './assets/ghidorah/battle_pose.png',
  './assets/ghidorah/ground_beam_1.png',
  './assets/ghidorah/ground_beam_2.png',
  './assets/ghidorah/ground_beam_3.png',
  './assets/ghidorah/hit_flip.png',
  './assets/ghidorah/energy_burst.png',
  './assets/ghidorah/tornado.png',
  './assets/ghidorah/crouch_hurt.png',
  './assets/ghidorah/dead.png',
  './assets/ghidorah/ascend_blast.png',
  // Boss 7: Coco Ralado
  './assets/coco/idle_1.png', './assets/coco/idle_2.png', './assets/coco/idle_3.png', './assets/coco/idle_4.png',
  './assets/coco/walk_1.png', './assets/coco/walk_2.png', './assets/coco/walk_3.png', './assets/coco/walk_4.png',
  './assets/coco/walk_5.png', './assets/coco/walk_6.png', './assets/coco/walk_7.png',
  './assets/coco/run_1.png', './assets/coco/run_2.png', './assets/coco/run_3.png', './assets/coco/run_4.png', './assets/coco/run_5.png',
  './assets/coco/jump_1.png', './assets/coco/jump_2.png', './assets/coco/jump_3.png', './assets/coco/jump_4.png',
  './assets/coco/bite_1.png', './assets/coco/bite_2.png', './assets/coco/bite_3.png', './assets/coco/bite_4.png',
  './assets/coco/smash_1.png', './assets/coco/smash_2.png', './assets/coco/smash_3.png', './assets/coco/smash_4.png',
  './assets/coco/fall_1.png', './assets/coco/fall_2.png', './assets/coco/fall_3.png', './assets/coco/fall_4.png',
  './assets/coco/death_1.png', './assets/coco/death_2.png', './assets/coco/death_3.png', './assets/coco/death_4.png', './assets/coco/death_5.png',
  './assets/coco/rotten_1.png', './assets/coco/rotten_2.png', './assets/coco/rotten_3.png', './assets/coco/rotten_4.png', './assets/coco/rotten_5.png', './assets/coco/rotten_6.png'
];

// Politely cache a list of URLs in small batches without failing on individual 4G hiccups
async function cacheBatchResilient(cacheName, urls, batchSize = 4) {
  const cache = await caches.open(cacheName);
  for (let i = 0; i < urls.length; i += batchSize) {
    const slice = urls.slice(i, i + batchSize);
    await Promise.all(slice.map(async (url) => {
      try {
        const hit = await cache.match(url);
        if (hit) return;
        const resp = await fetch(url);
        if (resp && resp.status === 200 && resp.type === 'basic') {
          await cache.put(url, resp.clone());
        }
      } catch (_) {
        // Ignore individual offline/4G errors; will retry next warm pass or on demand
      }
    }));
  }
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll(urlsToCache))
      .then(() => cacheBatchResilient(ASSET_CACHE, CORE_ASSET_URLS, 6))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          // Keep APP_CACHE and persistent ASSET_CACHE so JS/CSS deploys NEVER wipe cached offline sprites!
          if (cacheName !== APP_CACHE && cacheName !== ASSET_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
      .then(() => {
        // Keep SW alive until background warm-cache completes for full offline support
        return cacheBatchResilient(ASSET_CACHE, OFFLINE_WARM_ASSETS, 4);
      })
  );
});

self.addEventListener('message', event => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'WARM_OFFLINE_ASSETS') {
    event.waitUntil(
      cacheBatchResilient(ASSET_CACHE, CORE_ASSET_URLS, 4)
        .then(() => cacheBatchResilient(ASSET_CACHE, OFFLINE_WARM_ASSETS, 4))
    );
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isStaticAsset = /\/assets\/|\.(png|jpg|jpeg|webp|svg|gif|ico)$/i.test(url.pathname);

  if (isStaticAsset) {
    // Cache-First from persistent ASSET_CACHE respecting ?v= query strings;
    // falls back to ignoreSearch ONLY when offline so cached sprites always render!
    event.respondWith(
      caches.open(ASSET_CACHE).then(assetCache =>
        assetCache.match(req).then(cached => {
          if (cached) return cached;
          return fetch(req).then(response => {
            if (response && response.status === 200 && response.type === 'basic') {
              assetCache.put(req, response.clone());
            }
            return response;
          }).catch(() => caches.match(req, { ignoreSearch: true }));
        })
      )
    );
    return;
  }

  // Network-First for HTML/CSS/JS so game updates deploy immediately, with offline fallback
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(response => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(APP_CACHE).then(cache => cache.put(req, responseToCache));
        }
        return response;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
