'use strict';

// Kampüs Patileri • Pati Şef — 60 FPS Etkileşimli Simülasyon & Oyun Motoru

(function () {
  const DATA = window.PATI_DATA;
  const AUDIO = window.patiAudio;
  const SAVE_KEY = 'pati_sef_save_v1';

  const canvas = document.getElementById('game-canvas');
  const renderer = new window.PatiRenderer(canvas);

  // DOM Elemanları
  const dom = {
    coins: document.getElementById('hud-coins'),
    buhay: document.getElementById('hud-buhay'),
    timerWrap: document.getElementById('hud-timer-wrap'),
    timer: document.getElementById('hud-timer'),
    fed: document.getElementById('hud-fed'),
    comboWrap: document.getElementById('hud-combo-wrap'),
    combo: document.getElementById('hud-combo'),
    superMixBtn: document.getElementById('btn-super-mix'),
    superMixFill: document.getElementById('super-mix-fill'),
    superMixText: document.getElementById('super-mix-text'),
    tipText: document.getElementById('stage-tip-text'),
    locTabs: document.getElementById('location-tabs'),
    toolDock: document.getElementById('tool-dock-list'),
    btnMode: document.getElementById('btn-mode'),
    modeLabel: document.getElementById('mode-label'),
    btnTime: document.getElementById('btn-time'),
    timeLabel: document.getElementById('time-label'),
    btnWeather: document.getElementById('btn-weather'),
    weatherLabel: document.getElementById('weather-label'),
    btnPisi: document.getElementById('btn-pisi'),
    btnShop: document.getElementById('btn-shop'),
    btnCats: document.getElementById('btn-cats'),
    btnBgm: document.getElementById('btn-bgm'),
    btnMute: document.getElementById('btn-mute'),
    btnTheme: document.getElementById('btn-theme'),
    modalShop: document.getElementById('modal-shop'),
    shopList: document.getElementById('shop-list'),
    modalCats: document.getElementById('modal-cats'),
    catsGuideList: document.getElementById('cats-guide-list'),
    modalSummary: document.getElementById('modal-summary'),
    summaryStars: document.getElementById('summary-stars'),
    summarySub: document.getElementById('summary-sub'),
    sumFed: document.getElementById('sum-fed'),
    sumCombo: document.getElementById('sum-combo'),
    sumScore: document.getElementById('sum-score'),
    btnReplayShift: document.getElementById('btn-replay-shift'),
    btnSwitchCozy: document.getElementById('btn-switch-cozy')
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          coins: Math.max(0, Number(parsed.coins) || 120),
          gourmetStock: Math.max(0, Number(parsed.gourmetStock ?? 4)),
          unlockedLocs: Array.isArray(parsed.unlockedLocs) ? parsed.unlockedLocs : ['kuzey_citler', 'guney_cimler'],
          upgrades: parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {},
          fedCounts: parsed.fedCounts && typeof parsed.fedCounts === 'object' ? parsed.fedCounts : {}
        };
      }
    } catch (e) {}
    return {
      coins: 120,
      gourmetStock: 4,
      unlockedLocs: ['kuzey_citler', 'guney_cimler'],
      upgrades: {},
      fedCounts: {}
    };
  }

  function getBuhayScore() {
    try {
      return Math.max(0, parseInt(localStorage.getItem('kampus_score') || '0', 10) || 0);
    } catch (e) {
      return 0;
    }
  }

  function addBuhayScore(amount) {
    try {
      const next = getBuhayScore() + amount;
      localStorage.setItem('kampus_score', String(next));
      dom.buhay.textContent = `BUHAY: ${next}`;
    } catch (e) {}
  }

  const save = loadSave();

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (e) {}
  }

  // Oyun Durumu
  const state = {
    mode: 'shift', // 'shift' | 'cozy'
    shiftTime: 150, // 2:30
    shiftEnded: false,
    shiftScore: 0,
    shiftFed: 0,
    maxCombo: 1,
    locationIndex: 0,
    location: DATA.locations[0],
    timeOfDay: 'day', // 'day' | 'sunset' | 'night'
    weather: 'clear', // 'clear' | 'rain'
    tool: 'dry',
    combo: 1,
    comboTimer: 0,
    superMix: 0, // 0..100
    superMixTimer: 0,
    waterLevel: 72,
    shake: 0,
    upgrades: save.upgrades,
    cats: [],
    foods: [],
    particles: [],
    popups: [],
    ripples: [],
    dog: { active: false, x: -0.1, y: 0.74, facing: 1, speed: 0.085, alerted: false, cooldown: 22 },
    laser: { active: false, x: 0.5, y: 0.7, trail: [] },
    pointer: { x: 0.5, y: 0.7, down: false, inCanvas: false, pourAccum: 0, petAccum: 0 },
    nextFoodId: 1,
    tipIndex: 0,
    tipTimer: 0
  };

  function spawnCatsForLocation(loc) {
    state.cats = loc.cats.map((catId, idx) => {
      const cfg = DATA.cats[catId];
      return {
        id: catId,
        cfg,
        x: 0.16 + idx * 0.22 + (Math.random() - 0.5) * 0.06,
        y: 0.58 + (idx % 2) * 0.17 + Math.random() * 0.08,
        tx: 0.5,
        ty: 0.7,
        facing: idx % 2 === 0 ? 1 : -1,
        hunger: 32 + Math.random() * 28,
        happiness: 45 + Math.random() * 20,
        thirst: 25 + Math.random() * 30,
        state: cfg.sleepy > 0.7 ? 'sleeping' : 'idle',
        stateTimer: 1.5 + Math.random() * 2.5,
        eatTimer: 0,
        purrTimer: 0,
        targetFood: null,
        craving: pickCraving(cfg),
        phase: Math.random() * Math.PI * 2
      };
    });
  }

  function pickCraving(cfg) {
    if (cfg.sensitiveTeeth && Math.random() < 0.65) return 'wet';
    const r = Math.random();
    if (r < 0.35) return cfg.favFood;
    if (r < 0.58) return 'dry';
    if (r < 0.78) return 'wet';
    if (r < 0.88) return 'water';
    return Math.random() < 0.5 ? 'pet' : 'laser';
  }

  function addCoins(amount, popupX, popupY, label) {
    const mult = state.combo * (state.superMixTimer > 0 ? 2 : 1);
    const total = Math.max(1, Math.round(amount * mult));
    save.coins += total;
    state.shiftScore += total;
    dom.coins.textContent = String(save.coins);
    if (total >= 8) {
      addBuhayScore(Math.max(1, Math.round(total / 6)));
    }
    persistSave();
    if (popupX != null && popupY != null) {
      spawnPopup(popupX, popupY, label || `+${total}`, state.superMixTimer > 0 ? '#fde047' : '#fef08a', mult >= 3 ? 17 : 14);
    }
    return total;
  }

  function bumpCombo(amount = 1) {
    const bonus = state.upgrades.catnip_charm ? 1.4 : 1;
    state.combo = Math.min(8, state.combo + amount);
    state.comboTimer = 5.5 * bonus;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;
    dom.combo.textContent = `x${state.combo}`;
    dom.comboWrap.classList.remove('pop');
    void dom.comboWrap.offsetWidth;
    dom.comboWrap.classList.add('pop');
    AUDIO.playComboChime(state.combo);
  }

  function addSuperMix(val) {
    if (state.superMixTimer > 0) return;
    const mult = state.upgrades.red_cup ? 1.35 : 1;
    state.superMix = Math.min(100, state.superMix + val * mult);
    updateSuperMixUI();
  }

  function activateSuperMix() {
    if (state.superMix < 100 || state.superMixTimer > 0) return;
    state.superMix = 0;
    state.superMixTimer = 12;
    state.shake = 0.8;
    AUDIO.playFanfare();
    spawnPopup(0.5, 0.42, '☕ BUHAY KIRMIZI FİNCAN • 2X PUAN!', '#fde047', 20);
    for (let i = 0; i < 28; i++) {
      spawnParticle(Math.random(), 0.4 + Math.random() * 0.4, 'sparkle', '#fbbf24', 3.5);
    }
    for (const c of state.cats) {
      if (c.state === 'sleeping') c.state = 'idle';
      c.happiness = Math.min(100, c.happiness + 20);
    }
    updateSuperMixUI();
  }

  function updateSuperMixUI() {
    if (state.superMixTimer > 0) {
      const pct = Math.round((state.superMixTimer / 12) * 100);
      dom.superMixFill.style.width = `${pct}%`;
      dom.superMixText.textContent = `Süper Karışım ${Math.ceil(state.superMixTimer)}s`;
      dom.superMixBtn.disabled = true;
      dom.superMixBtn.classList.add('ready');
    } else {
      const pct = Math.round(state.superMix);
      dom.superMixFill.style.width = `${pct}%`;
      if (pct >= 100) {
        dom.superMixText.textContent = 'Kırmızı Fincan HAZIR! (E)';
        dom.superMixBtn.disabled = false;
        dom.superMixBtn.classList.add('ready');
      } else {
        dom.superMixText.textContent = `Kırmızı Fincan %${pct}`;
        dom.superMixBtn.disabled = true;
        dom.superMixBtn.classList.remove('ready');
      }
    }
  }

  function spawnParticle(x, y, kind, color, size = 3.5) {
    state.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 0.08,
      vy: -0.04 - Math.random() * 0.07,
      kind,
      color,
      size,
      alpha: 1,
      life: 0.7 + Math.random() * 0.55
    });
  }

  function spawnPopup(x, y, text, color = '#fef08a', size = 15) {
    state.popups.push({
      x,
      y,
      text,
      color,
      size,
      alpha: 1,
      life: 1.15
    });
  }

  function isUnderShelter(nx, ny) {
    const loc = state.location;
    const halfW = (loc.shelterW + (state.upgrades.shelter_pro ? 0.08 : 0)) * 0.55;
    return Math.abs(nx - loc.shelterX) <= halfW && ny >= 0.48 && ny <= 0.68;
  }

  function dropFood(type, nx, ny) {
    const clampedY = Math.max(0.47, Math.min(0.92, ny));
    const clampedX = Math.max(0.05, Math.min(0.95, nx));

    if (type === 'gourmet') {
      if (save.gourmetStock <= 0) {
        spawnPopup(clampedX, clampedY - 0.04, 'Somon bitti! Pati Dükkanından al', '#fda4af', 14);
        setTip('Somonlu Gurme stoğun bitti! Üstteki Pati Dükkanı simgesinden yeni paket alabilirsin.');
        return;
      }
      save.gourmetStock--;
      persistSave();
      renderToolDock();
    }

    const maxFoods = 28;
    if (state.foods.length >= maxFoods) {
      state.foods.shift();
    }

    const dryArea = isUnderShelter(clampedX, clampedY);
    state.foods.push({
      id: state.nextFoodId++,
      type,
      x: clampedX + (Math.random() - 0.5) * (type === 'dry' ? 0.035 : 0.015),
      y: clampedY + (Math.random() - 0.5) * (type === 'dry' ? 0.02 : 0.01),
      z: 0.09 + Math.random() * 0.04,
      vz: 0.06,
      soggy: false,
      wetTimer: 0,
      dryBonus: state.weather === 'rain' && dryArea
    });

    if (type === 'dry') {
      AUDIO.playKibble();
    } else {
      AUDIO.playWetPlop();
      for (let i = 0; i < 6; i++) {
        spawnParticle(clampedX, clampedY, 'sparkle', type === 'gourmet' ? '#f472b6' : '#fb923c', 2.8);
      }
    }

    if (state.weather === 'rain' && !dryArea) {
      setTip('Yağmur yağıyor! Mamayı turuncu BUHAY sundurmasının altına koy ki ıslanmasın.');
    }
  }

  function triggerPisiPisi() {
    AUDIO.playPisiPisi();
    const cx = state.pointer.inCanvas ? state.pointer.x : 0.5;
    const cy = state.pointer.inCanvas ? Math.max(0.5, state.pointer.y) : 0.7;
    state.ripples.push({ x: cx, y: cy, radius: 12, alpha: 0.9 });

    // Eğer Badem (kampüs köpeği) sahnedeyse, BUHAY kuralı devreye girer!
    if (state.dog.active && !state.dog.alerted) {
      state.dog.alerted = true;
      AUDIO.playBark();
      spawnPopup(state.dog.x, state.dog.y - 0.14, 'Hav! Badem mamaya koşuyor!', '#fca5a5', 16);
      setTip('BUHAY Kuralı: Etrafta köpek varken Pisi Pisi yapma, onlar da gelip mamaları yiyor!');
      return;
    }

    let wokeCount = 0;
    for (const c of state.cats) {
      if (c.state === 'sleeping') {
        c.state = 'walking';
        wokeCount++;
      }
      if (c.state !== 'eating') {
        c.tx = Math.max(0.08, Math.min(0.92, cx + (Math.random() - 0.5) * 0.16));
        c.ty = Math.max(0.52, Math.min(0.90, cy + (Math.random() - 0.5) * 0.10));
        c.state = 'walking';
      }
    }
    if (wokeCount > 0) {
      AUDIO.playMeow(1.1);
      spawnPopup(cx, cy - 0.06, 'Pisi pisi! Kediler geldi 🐾', '#fed7aa', 14);
    }
  }

  function setTip(text) {
    dom.tipText.textContent = text;
    state.tipTimer = 0;
  }

  // ---------- Pointer / Touch Etkileşimi ----------
  function getNormPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (evt.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (evt.clientY - rect.top) / rect.height))
    };
  }

  canvas.addEventListener('pointerdown', (evt) => {
    if (state.shiftEnded) return;
    canvas.setPointerCapture(evt.pointerId);
    const pos = getNormPos(evt);
    state.pointer.x = pos.x;
    state.pointer.y = pos.y;
    state.pointer.down = true;
    state.pointer.inCanvas = true;
    state.pointer.pourAccum = 0;

    if (state.tool === 'dry') {
      dropFood('dry', pos.x, pos.y);
    } else if (state.tool === 'wet') {
      dropFood('wet', pos.x, pos.y);
    } else if (state.tool === 'gourmet') {
      dropFood('gourmet', pos.x, pos.y);
    } else if (state.tool === 'laser') {
      state.laser.active = true;
      state.laser.x = pos.x;
      state.laser.y = Math.max(0.46, pos.y);
    } else if (state.tool === 'pet') {
      tryPetAt(pos.x, pos.y, true);
    } else if (state.tool === 'water') {
      tryPourWater(pos.x, pos.y);
    }
  });

  canvas.addEventListener('pointermove', (evt) => {
    const pos = getNormPos(evt);
    state.pointer.x = pos.x;
    state.pointer.y = pos.y;
    state.pointer.inCanvas = true;

    if (state.tool === 'laser' && (state.pointer.down || evt.pointerType === 'mouse')) {
      state.laser.active = true;
      state.laser.x = pos.x;
      state.laser.y = Math.max(0.46, Math.min(0.94, pos.y));
    }
  });

  function endPointer() {
    state.pointer.down = false;
    AUDIO.stopPurr();
    if (state.tool === 'laser') {
      state.laser.active = false;
      state.laser.trail.length = 0;
    }
  }

  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => {
    state.pointer.inCanvas = false;
    endPointer();
  });

  function tryPetAt(nx, ny, immediate) {
    let pettedAny = false;
    for (const c of state.cats) {
      const dist = Math.hypot(c.x - nx, (c.y - 0.04) - ny);
      if (dist < 0.085) {
        pettedAny = true;
        c.purrTimer = 0.45;
        if (c.state === 'sleeping') c.state = 'idle';
        AUDIO.pulsePurr();
        if (immediate || Math.random() < 0.35) {
          c.happiness = Math.min(100, c.happiness + 4.5);
          spawnParticle(c.x + (Math.random() - 0.5) * 0.04, c.y - 0.08, 'heart', '#f43f5e', 13);
          if (c.craving === 'pet') {
            c.craving = pickCraving(c.cfg);
            bumpCombo(1);
            addCoins(16, c.x, c.y - 0.12, 'Mırrr! +Sevgi ❤');
            AUDIO.playMeow(c.cfg.pitch);
          } else if (Math.random() < 0.25) {
            addCoins(4, c.x, c.y - 0.11);
          }
        }
      }
    }
    if (!pettedAny) {
      AUDIO.stopPurr();
    }
  }

  function tryPourWater(nx, ny) {
    const loc = state.location;
    const dist = Math.hypot(nx - loc.waterX, ny - 0.59);
    if (dist < 0.14) {
      if (state.waterLevel < 100) {
        state.waterLevel = Math.min(100, state.waterLevel + 12);
        AUDIO.playWater();
        for (let i = 0; i < 3; i++) {
          spawnParticle(loc.waterX + (Math.random() - 0.5) * 0.03, 0.58, 'sparkle', '#38bdf8', 2.8);
        }
        if (state.waterLevel >= 98) {
          addCoins(14, loc.waterX, 0.52, 'Taze Su Doldu! 💧');
        }
      }
    } else {
      spawnParticle(nx, ny, 'sparkle', '#7dd3fc', 2.2);
    }
  }

  // ---------- 60 FPS Güncelleme Döngüsü ----------
  function update(dt) {
    if (state.shake > 0) {
      state.shake = Math.max(0, state.shake - dt * 2.6);
    }

    // Süre & Mod
    if (state.mode === 'shift' && !state.shiftEnded) {
      state.shiftTime -= dt;
      if (state.shiftTime <= 0) {
        state.shiftTime = 0;
        finishShift();
      }
      const mins = Math.floor(state.shiftTime / 60);
      const secs = Math.floor(state.shiftTime % 60);
      dom.timer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    // Kombo zamanlayıcı
    if (state.combo > 1) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 1;
        dom.combo.textContent = 'x1';
      }
    }

    // Süper Karışım
    if (state.superMixTimer > 0) {
      state.superMixTimer = Math.max(0, state.superMixTimer - dt);
      updateSuperMixUI();
    }

    // Su kabı yavaşça azalır
    const drainRate = state.upgrades.water_fountain ? 0.55 : 1.2;
    state.waterLevel = Math.max(0, state.waterLevel - dt * drainRate);

    // Basılı tutarken sürekli dökme / okşama / su doldurma
    if (state.pointer.down && state.pointer.inCanvas && !state.shiftEnded) {
      state.pointer.pourAccum += dt;
      if (state.tool === 'dry' && state.pointer.pourAccum >= 0.14) {
        state.pointer.pourAccum = 0;
        dropFood('dry', state.pointer.x, state.pointer.y);
      } else if (state.tool === 'water' && state.pointer.pourAccum >= 0.12) {
        state.pointer.pourAccum = 0;
        tryPourWater(state.pointer.x, state.pointer.y);
      } else if (state.tool === 'pet' && state.pointer.pourAccum >= 0.14) {
        state.pointer.pourAccum = 0;
        tryPetAt(state.pointer.x, state.pointer.y, false);
      }
    }

    // Lazer izi
    if (state.laser.active) {
      state.laser.trail.push({ x: state.laser.x, y: state.laser.y });
      if (state.laser.trail.length > 14) state.laser.trail.shift();
    }

    // Mamalar (fizik + yağmurda ıslanma)
    for (let i = state.foods.length - 1; i >= 0; i--) {
      const f = state.foods[i];
      if (f.z > 0) {
        f.vz -= dt * 0.85;
        f.z += f.vz * dt * 2.8;
        if (f.z <= 0) {
          f.z = 0;
          if (Math.abs(f.vz) > 0.12) {
            f.vz = -f.vz * 0.35;
          } else {
            f.vz = 0;
          }
        }
      }
      if (state.weather === 'rain' && !isUnderShelter(f.x, f.y) && !f.soggy) {
        f.wetTimer += dt;
        if (f.wetTimer > 4.2) {
          f.soggy = true;
        }
      }
    }

    // Kampüs Köpeği Badem (Ara sıra geçer!)
    updateDog(dt);

    // Kediler Yapay Zeka
    updateCats(dt);

    // Ses dalgaları
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.radius += dt * 240;
      r.alpha -= dt * 1.1;
      if (r.alpha <= 0) state.ripples.splice(i, 1);
    }

    // Parçacıklar
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life);
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Uçan puanlar
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y -= dt * 0.06;
      pop.life -= dt;
      pop.alpha = Math.min(1, pop.life * 1.4);
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    // Periyodik BUHAY ipuçları
    state.tipTimer += dt;
    if (state.tipTimer > 11) {
      state.tipTimer = 0;
      state.tipIndex = (state.tipIndex + 1) % DATA.buhayTips.length;
      dom.tipText.textContent = DATA.buhayTips[state.tipIndex];
    }
  }

  function updateDog(dt) {
    const dog = state.dog;
    if (!dog.active) {
      dog.cooldown -= dt;
      if (dog.cooldown <= 0 && !state.shiftEnded) {
        dog.active = true;
        dog.alerted = false;
        dog.facing = Math.random() < 0.5 ? 1 : -1;
        dog.x = dog.facing === 1 ? -0.08 : 1.08;
        dog.y = 0.72 + Math.random() * 0.12;
      }
      return;
    }

    if (dog.alerted && state.foods.length > 0) {
      const target = state.foods[0];
      const dx = target.x - dog.x;
      const dy = target.y - dog.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.04) {
        state.foods.shift();
        AUDIO.playCrunch();
        spawnPopup(dog.x, dog.y - 0.1, 'Badem mamayı kaptı! 🐶', '#fca5a5', 14);
        dog.alerted = false;
      } else {
        dog.facing = dx >= 0 ? 1 : -1;
        dog.x += (dx / dist) * 0.18 * dt;
        dog.y += (dy / dist) * 0.14 * dt;
      }
    } else {
      dog.x += dog.facing * dog.speed * dt;
      if ((dog.facing === 1 && dog.x > 1.12) || (dog.facing === -1 && dog.x < -0.12)) {
        dog.active = false;
        dog.cooldown = 26 + Math.random() * 18;
      }
    }
  }

  function updateCats(dt) {
    const aromaRadius = state.upgrades.aroma_boost ? 0.65 : 0.42;

    for (const c of state.cats) {
      // Acıkma & susama
      c.hunger = Math.max(0, c.hunger - dt * 1.45);
      c.thirst = Math.min(100, c.thirst + dt * 1.1);
      if (c.purrTimer > 0) c.purrTimer = Math.max(0, c.purrTimer - dt);

      // Lazer kovalamaca!
      if (state.laser.active && c.state !== 'eating' && c.state !== 'sleeping') {
        const dx = state.laser.x - c.x;
        const dy = state.laser.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.48 * c.cfg.playful + 0.15) {
          c.state = 'chasing';
          c.facing = dx >= 0 ? 1 : -1;
          if (dist > 0.04) {
            const spd = 0.22 * c.cfg.speed;
            c.x += (dx / dist) * spd * dt;
            c.y += (dy / dist) * spd * dt;
          } else {
            // Lazeri yakaladı!
            c.happiness = Math.min(100, c.happiness + 12);
            spawnParticle(c.x, c.y - 0.04, 'sparkle', '#ef4444', 3.5);
            if (c.craving === 'laser' || Math.random() < 0.12) {
              c.craving = pickCraving(c.cfg);
              bumpCombo(1);
              addCoins(16, c.x, c.y - 0.11, 'Pati Yakaladı! 🔴');
              AUDIO.playMeow(c.cfg.pitch);
            }
          }
          continue;
        }
      } else if (c.state === 'chasing') {
        c.state = 'idle';
      }

      // Yemek yeme anı
      if (c.state === 'eating') {
        c.eatTimer -= dt;
        if (c.eatTimer <= 0) {
          c.state = 'idle';
          c.stateTimer = 1.6 + Math.random() * 2;
        }
        continue;
      }

      // En yakın uygun mamayı ara (uyuyan kediler çok yakındaki yaş/somon kokusuna uyanır!)
      let bestFood = null;
      let bestDist = Infinity;
      for (const f of state.foods) {
        if (f.z > 0.02) continue;
        const d = Math.hypot(f.x - c.x, f.y - c.y);
        const reach = f.type === 'dry' ? 0.34 : aromaRadius;
        if (d < reach && d < bestDist) {
          if (c.state === 'sleeping' && f.type === 'dry') continue;
          bestDist = d;
          bestFood = f;
        }
      }

      if (bestFood && c.hunger < 96) {
        if (c.state === 'sleeping') c.state = 'walking';
        const dx = bestFood.x - c.x;
        const dy = bestFood.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.042) {
          consumeFood(c, bestFood);
        } else {
          c.state = 'walking';
          c.facing = dx >= 0 ? 1 : -1;
          const spd = 0.15 * c.cfg.speed * (state.superMixTimer > 0 ? 1.35 : 1);
          c.x += (dx / dist) * spd * dt;
          c.y += (dy / dist) * spd * dt;
        }
        continue;
      }

      // Susadıysa ve su kabında su varsa su içmeye gider
      if (c.thirst > 68 && state.waterLevel > 12 && c.state !== 'sleeping') {
        const wx = state.location.waterX;
        const wy = 0.61;
        const dx = wx - c.x;
        const dy = wy - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.05) {
          c.thirst = 0;
          state.waterLevel = Math.max(0, state.waterLevel - 10);
          c.state = 'eating';
          c.eatTimer = 1.1;
          AUDIO.playWater();
          const pts = state.upgrades.water_fountain ? 22 : 14;
          if (c.craving === 'water') c.craving = pickCraving(c.cfg);
          addCoins(pts, c.x, c.y - 0.11, 'Su İçti 💧');
        } else {
          c.state = 'walking';
          c.facing = dx >= 0 ? 1 : -1;
          c.x += (dx / dist) * 0.11 * c.cfg.speed * dt;
          c.y += (dy / dist) * 0.11 * c.cfg.speed * dt;
        }
        continue;
      }

      // Normal dolaşma / uyuma / yağmurda sundurmaya sığınma
      c.stateTimer -= dt;
      if (c.state === 'walking') {
        const dx = c.tx - c.x;
        const dy = c.ty - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.025) {
          c.state = 'idle';
          c.stateTimer = 2 + Math.random() * 3;
        } else {
          c.facing = dx >= 0 ? 1 : -1;
          c.x += (dx / dist) * 0.08 * c.cfg.speed * dt;
          c.y += (dy / dist) * 0.08 * c.cfg.speed * dt;
        }
      } else if (c.stateTimer <= 0) {
        if (state.weather === 'rain' && !isUnderShelter(c.x, c.y)) {
          c.tx = state.location.shelterX + (Math.random() - 0.5) * 0.12;
          c.ty = 0.59 + (Math.random() - 0.5) * 0.05;
          c.state = 'walking';
        } else if (Math.random() < c.cfg.sleepy * 0.35 && c.hunger > 45) {
          c.state = 'sleeping';
          c.stateTimer = 6 + Math.random() * 5;
        } else {
          c.tx = 0.12 + Math.random() * 0.76;
          c.ty = 0.54 + Math.random() * 0.34;
          c.state = 'walking';
        }
      }
    }
  }

  function consumeFood(cat, food) {
    const idx = state.foods.indexOf(food);
    if (idx !== -1) state.foods.splice(idx, 1);

    const toolCfg = DATA.tools.find((t) => t.id === food.type);
    const cupBoost = state.upgrades.red_cup ? 1.35 : 1;
    const soggyPenalty = food.soggy ? 0.5 : 1;

    let nutrition = toolCfg.nutrition * cupBoost * soggyPenalty;
    let pts = toolCfg.points * soggyPenalty;
    let label = null;

    if (food.dryBonus) {
      pts += 6;
      label = `+${Math.round(pts * state.combo)} Kuru Alan!`;
    }

    // İstek veya favori mama bonusu
    const matchedCraving = cat.craving === food.type;
    const matchedFav = cat.cfg.favFood === food.type;
    if (matchedCraving || matchedFav) {
      pts += matchedCraving ? 14 : 8;
      cat.happiness = Math.min(100, cat.happiness + 18);
      bumpCombo(1);
      AUDIO.playMeow(cat.cfg.pitch);
      label = matchedCraving ? `Tam İstediği! +${Math.round(pts * state.combo)}` : `Favori! +${Math.round(pts * state.combo)}`;
      cat.craving = pickCraving(cat.cfg);
    }

    // Dişi hassas kediye yaş/somon verme bonusu
    if (cat.cfg.sensitiveTeeth && (food.type === 'wet' || food.type === 'gourmet')) {
      pts += 10;
      spawnParticle(cat.x, cat.y - 0.08, 'heart', '#fb7185', 14);
    }

    const wasHungry = cat.hunger < 85;
    cat.hunger = Math.min(100, cat.hunger + nutrition);
    cat.happiness = Math.min(100, cat.happiness + toolCfg.happiness * 0.5);
    cat.state = 'eating';
    cat.eatTimer = 1.15;

    AUDIO.playCrunch();
    for (let i = 0; i < 6; i++) {
      spawnParticle(food.x, food.y, 'crumb', food.type === 'gourmet' ? '#f472b6' : '#f59e0b', 2.4);
    }

    addSuperMix(food.type === 'dry' ? 10 : food.type === 'wet' ? 18 : 26);
    addCoins(pts, cat.x, cat.y - 0.12, label);

    if (wasHungry && cat.hunger >= 85) {
      state.shiftFed++;
      dom.fed.textContent = String(state.shiftFed);
      save.fedCounts[cat.id] = (save.fedCounts[cat.id] || 0) + 1;
      persistSave();
      state.shake = 0.35;
      spawnPopup(cat.x, cat.y - 0.18, `${cat.cfg.name} Doydu! 🐾`, '#6ee7b7', 16);
      for (let i = 0; i < 8; i++) {
        spawnParticle(cat.x, cat.y - 0.06, 'heart', '#10b981', 12);
      }
    }
  }

  function finishShift() {
    state.shiftEnded = true;
    AUDIO.playFanfare();
    const stars = state.shiftFed >= 8 || state.shiftScore >= 450 ? 3 : state.shiftFed >= 4 || state.shiftScore >= 200 ? 2 : 1;
    dom.summaryStars.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const icon = document.createElement('i');
      icon.className = i < stars ? 'fa-solid fa-star' : 'fa-regular fa-star';
      dom.summaryStars.appendChild(icon);
    }
    dom.sumFed.textContent = String(state.shiftFed);
    dom.sumCombo.textContent = `x${state.maxCombo}`;
    dom.sumScore.textContent = `+${state.shiftScore}`;
    dom.summarySub.textContent =
      stars === 3
        ? 'Efsanevi BUHAY Gönüllüsü! Kampüs patileri sana minnettar.'
        : stars === 2
          ? 'Harika besleme turu! Kırmızı Fincan ile rekor kırabilirsin.'
          : 'Güzel başlangıç! Yaş mama ve okşamayla kombo yapmayı dene.';
    dom.modalSummary.hidden = false;
  }

  function startShift() {
    state.mode = 'shift';
    state.shiftTime = 150;
    state.shiftEnded = false;
    state.shiftScore = 0;
    state.shiftFed = 0;
    state.maxCombo = 1;
    state.combo = 1;
    state.foods = [];
    dom.fed.textContent = '0';
    dom.combo.textContent = 'x1';
    dom.timerWrap.hidden = false;
    dom.modeLabel.textContent = 'Besleme Turu';
    dom.modalSummary.hidden = true;
    spawnCatsForLocation(state.location);
  }

  // ---------- Arayüz Oluşturucular ----------
  function renderLocationTabs() {
    dom.locTabs.innerHTML = '';
    DATA.locations.forEach((loc, idx) => {
      const unlocked = save.unlockedLocs.includes(loc.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `loc-tab${idx === state.locationIndex ? ' active' : ''}${unlocked ? '' : ' locked'}`;
      btn.innerHTML = `<i class="${loc.icon}" aria-hidden="true"></i><span>${loc.name}</span>${unlocked ? '' : ` <small>(${loc.unlockCost})</small>`}`;
      btn.addEventListener('click', () => {
        if (!unlocked) {
          if (save.coins >= loc.unlockCost) {
            save.coins -= loc.unlockCost;
            save.unlockedLocs.push(loc.id);
            persistSave();
            dom.coins.textContent = String(save.coins);
            AUDIO.playFanfare();
            selectLocation(idx);
          } else {
            setTip(`${loc.name} rotasını açmak için ${loc.unlockCost} Pati Puanı gerekiyor!`);
          }
          return;
        }
        selectLocation(idx);
      });
      dom.locTabs.appendChild(btn);
    });
  }

  function selectLocation(idx) {
    state.locationIndex = idx;
    state.location = DATA.locations[idx];
    state.foods = [];
    state.waterLevel = 75;
    spawnCatsForLocation(state.location);
    renderLocationTabs();
    setTip(`${state.location.name} (${state.location.sub}) — Kediler seni bekliyor!`);
  }

  function renderToolDock() {
    dom.toolDock.innerHTML = '';
    DATA.tools.forEach((tool) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tool-btn${state.tool === tool.id ? ' active' : ''}`;
      btn.style.setProperty('--tool-color', tool.color);
      btn.title = `${tool.name} (${tool.key}) — ${tool.hint}`;
      const stockBadge = tool.usesStock ? `<span class="tool-stock">x${save.gourmetStock}</span>` : '';
      btn.innerHTML = `
        <span class="tool-key">${tool.key}</span>
        ${stockBadge}
        <span class="tool-icon"><i class="${tool.icon}" aria-hidden="true"></i></span>
        <span class="tool-name">${tool.short}</span>
      `;
      btn.addEventListener('click', () => selectTool(tool.id));
      dom.toolDock.appendChild(btn);
    });
  }

  function selectTool(id) {
    state.tool = id;
    if (id !== 'laser') {
      state.laser.active = false;
      state.laser.trail.length = 0;
    }
    const cfg = DATA.tools.find((t) => t.id === id);
    if (cfg) setTip(`${cfg.name}: ${cfg.hint}`);
    renderToolDock();
  }

  function renderShop() {
    dom.shopList.innerHTML = '';
    DATA.upgrades.forEach((up) => {
      const owned = !up.repeatable && !!save.upgrades[up.id];
      const canAfford = save.coins >= up.cost;
      const item = document.createElement('div');
      item.className = 'shop-item';
      item.innerHTML = `
        <div class="shop-left">
          <div class="shop-icon"><i class="${up.icon}" aria-hidden="true"></i></div>
          <div class="shop-info">
            <h3>${up.name}</h3>
            <p>${up.desc}</p>
          </div>
        </div>
        <button type="button" class="buy-btn${owned ? ' owned' : ''}" ${owned || !canAfford ? 'disabled' : ''}>
          ${owned ? 'Alındı ✓' : `${up.cost} Puan`}
        </button>
      `;
      const btn = item.querySelector('.buy-btn');
      btn.addEventListener('click', () => {
        if (owned || save.coins < up.cost) return;
        save.coins -= up.cost;
        if (up.id === 'gourmet_pack') {
          save.gourmetStock += 5;
        } else {
          save.upgrades[up.id] = true;
          state.upgrades = save.upgrades;
        }
        persistSave();
        dom.coins.textContent = String(save.coins);
        AUDIO.playFanfare();
        renderToolDock();
        renderShop();
      });
      dom.shopList.appendChild(item);
    });
  }

  function renderCatsGuide() {
    dom.catsGuideList.innerHTML = '';
    Object.values(DATA.cats).forEach((cat) => {
      const count = save.fedCounts[cat.id] || 0;
      const card = document.createElement('div');
      card.className = 'cat-card';
      card.innerHTML = `
        <div class="cat-card-top">
          <h3><span class="cat-swatch"></span>${cat.name}</h3>
          <span class="cat-badge">${count}x Doydu</span>
        </div>
        <div class="cat-meta"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${cat.campusLoc} • ${cat.breed}</div>
        <div class="cat-meta"><i class="${cat.traitIcon}" aria-hidden="true"></i> ${cat.trait}</div>
        <div class="cat-buhay">${cat.buhayNote}</div>
      `;
      const swatch = card.querySelector('.cat-swatch');
      if (swatch) swatch.style.backgroundColor = cat.fur;
      dom.catsGuideList.appendChild(card);
    });
  }

  // ---------- Kontroller & Kısayollar ----------
  dom.btnPisi.addEventListener('click', triggerPisiPisi);
  dom.superMixBtn.addEventListener('click', activateSuperMix);

  dom.btnMode.addEventListener('click', () => {
    if (state.mode === 'shift') {
      state.mode = 'cozy';
      state.shiftEnded = false;
      dom.timerWrap.hidden = true;
      dom.modeLabel.textContent = 'Huzurlu Kampüs';
      setTip('Huzurlu Kampüs modu: Süre yok, rahatça kedileri besle, okşa ve lazerle oynat!');
    } else {
      startShift();
      setTip('Besleme Turu başladı! 2:30 içinde olabildiğince çok kampüs kedisini doyur!');
    }
  });

  dom.btnTime.addEventListener('click', () => {
    const order = ['day', 'sunset', 'night'];
    const labels = { day: 'Gündüz', sunset: 'Gün Batımı', night: 'Gece' };
    state.timeOfDay = order[(order.indexOf(state.timeOfDay) + 1) % order.length];
    dom.timeLabel.textContent = labels[state.timeOfDay];
  });

  dom.btnWeather.addEventListener('click', () => {
    state.weather = state.weather === 'clear' ? 'rain' : 'clear';
    dom.weatherLabel.textContent = state.weather === 'rain' ? 'Yağmurlu' : 'Açık';
    if (state.weather === 'rain') {
      setTip('Yağmur başladı! Mamaları turuncu BUHAY sundurmasının altına bırak.');
    }
  });

  dom.btnShop.addEventListener('click', () => {
    renderShop();
    dom.modalShop.hidden = false;
  });

  dom.btnCats.addEventListener('click', () => {
    renderCatsGuide();
    dom.modalCats.hidden = false;
  });

  dom.btnBgm.addEventListener('click', () => {
    const on = AUDIO.toggleBgm();
    dom.btnBgm.classList.toggle('active', on);
  });

  dom.btnMute.addEventListener('click', () => {
    AUDIO.setMuted(!AUDIO.muted);
    dom.btnMute.innerHTML = AUDIO.muted
      ? '<i class="fa-solid fa-volume-xmark" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-volume-high" aria-hidden="true"></i>';
    if (AUDIO.muted) dom.btnBgm.classList.remove('active');
  });

  dom.btnTheme.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('kampus-theme', next);
    } catch (e) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#090e1a' : '#faf7f2');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-close-modal');
      const el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  });

  [dom.modalShop, dom.modalCats].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.hidden = true;
    });
  });

  dom.btnReplayShift.addEventListener('click', startShift);
  dom.btnSwitchCozy.addEventListener('click', () => {
    dom.modalSummary.hidden = true;
    state.mode = 'cozy';
    state.shiftEnded = false;
    dom.timerWrap.hidden = true;
    dom.modeLabel.textContent = 'Huzurlu Kampüs';
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const keyTool = DATA.tools.find((t) => t.key === e.key);
    if (keyTool) {
      selectTool(keyTool.id);
    } else if (e.code === 'Space') {
      e.preventDefault();
      triggerPisiPisi();
    } else if (e.key === 'e' || e.key === 'E') {
      activateSuperMix();
    } else if (e.key === 'Escape') {
      dom.modalShop.hidden = true;
      dom.modalCats.hidden = true;
    }
  });

  // ---------- Başlatma ----------
  function init() {
    dom.coins.textContent = String(save.coins);
    dom.buhay.textContent = `BUHAY: ${getBuhayScore()}`;
    renderLocationTabs();
    renderToolDock();
    spawnCatsForLocation(state.location);
    updateSuperMixUI();
    renderer.resize();
    window.addEventListener('resize', () => renderer.resize());

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      renderer.render(state, now / 1000);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  init();
})();
