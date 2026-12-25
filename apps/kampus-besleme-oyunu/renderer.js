'use strict';

// Kampüs Patileri • Pati Şef — Pro 2D Canvas Çizim Motoru

class PatiRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 960;
    this.height = 560;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.clouds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 0.24 + Math.random() * 0.1,
      y: 0.08 + Math.random() * 0.14,
      scale: 0.7 + Math.random() * 0.65,
      speed: 0.004 + Math.random() * 0.004
    }));
    this.stars = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.36,
      r: 0.8 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2
    }));
    this.grassTufts = Array.from({ length: 55 }, () => ({
      x: Math.random(),
      y: 0.44 + Math.random() * 0.52,
      h: 7 + Math.random() * 9,
      phase: Math.random() * Math.PI * 2
    }));
    this.rainDrops = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 12 + Math.random() * 12,
      speed: 0.75 + Math.random() * 0.45
    }));
    this.leaves = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.8,
      vx: 0.015 + Math.random() * 0.02,
      vy: 0.02 + Math.random() * 0.02,
      rot: Math.random() * Math.PI * 2,
      color: ['#f97316', '#f59e0b', '#84cc16', '#fb7185'][Math.floor(Math.random() * 4)]
    }));
    this.ferryX = 0.15;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  render(state, timeSec) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const loc = state.location;

    ctx.save();

    // Mikro ekran sarsıntısı (kombo & süper karışım anlarında)
    if (state.shake > 0.01) {
      const sx = (Math.random() - 0.5) * state.shake * 7;
      const sy = (Math.random() - 0.5) * state.shake * 5;
      ctx.translate(sx, sy);
    }

    // 1. Gökyüzü & Atmosfer
    this.drawSky(ctx, w, h, loc, state.timeOfDay, state.weather, timeSec);

    // 2. Mekan Arka Planı (Mimari & Manzara)
    this.drawBackdrop(ctx, w, h, loc, state.timeOfDay, timeSec);

    // 3. Zemin, Çimler ve Yürüyüş Yolu
    this.drawGround(ctx, w, h, loc, state.timeOfDay, timeSec);

    // 4. BUHAY Sundurma, Mama & Su İstasyonu
    this.drawStation(ctx, w, h, loc, state, timeSec);

    // 5. "Pisi Pisi" Ses Dalgaları
    this.drawRipples(ctx, w, h, state.ripples);

    // 6. Yerdeki Mamalar (Kuru, Yaş, Somon)
    this.drawFoods(ctx, w, h, state.foods, timeSec);

    // 7. Derinliğe Göre Sıralanmış Canlılar (Kediler + Köpek Badem)
    const entities = [];
    for (const cat of state.cats) {
      entities.push({ type: 'cat', y: cat.y, ref: cat });
    }
    if (state.dog && state.dog.active) {
      entities.push({ type: 'dog', y: state.dog.y, ref: state.dog });
    }
    entities.sort((a, b) => a.y - b.y);

    for (const ent of entities) {
      if (ent.type === 'cat') {
        this.drawCat(ctx, w, h, ent.ref, state, timeSec);
      } else {
        this.drawDog(ctx, w, h, ent.ref, timeSec);
      }
    }

    // 8. Lazer Noktası & İzi
    if (state.laser.active) {
      this.drawLaser(ctx, w, h, state.laser, timeSec);
    }

    // 9. Dökülen Mama / Su İmleç Efekti
    if (state.pointer.down && state.pointer.inCanvas) {
      this.drawToolCursorEffect(ctx, w, h, state, timeSec);
    }

    // 10. Parçacıklar & Uçan Puanlar
    this.drawParticles(ctx, w, h, state.particles);
    this.drawPopups(ctx, w, h, state.popups);

    // 11. Hava Durumu (Yağmur, Yapraklar, Gün Işığı Işınları)
    this.drawWeatherOverlay(ctx, w, h, state, timeSec);

    // 12. BUHAY Kırmızı Fincan Süper Karışım Altın Çerçeve
    if (state.superMixTimer > 0) {
      this.drawSuperMixAura(ctx, w, h, state.superMixTimer, timeSec);
    }

    ctx.restore();
  }

  drawSky(ctx, w, h, loc, timeOfDay, weather, t) {
    const horizon = h * 0.42;
    const p = loc.palette;
    let top = p.daySkyTop;
    let bot = p.daySkyBot;
    if (timeOfDay === 'sunset') {
      top = p.sunsetSkyTop;
      bot = p.sunsetSkyBot;
    } else if (timeOfDay === 'night') {
      top = p.nightSkyTop;
      bot = p.nightSkyBot;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, horizon);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, horizon + 6);

    if (weather === 'rain') {
      ctx.fillStyle = timeOfDay === 'night' ? 'rgba(15, 23, 42, 0.45)' : 'rgba(71, 85, 105, 0.42)';
      ctx.fillRect(0, 0, w, horizon + 6);
    }

    // Gece yıldızları ve ay
    if (timeOfDay === 'night') {
      for (const s of this.stars) {
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + s.phase));
        ctx.fillStyle = `rgba(255, 250, 235, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Hilal ay
      const mx = w * 0.84;
      const my = h * 0.14;
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.arc(mx + 8, my - 4, 17, 0, Math.PI * 2);
      ctx.fill();
    } else if (weather !== 'rain') {
      // Güneş & sıcak hale
      const sx = timeOfDay === 'sunset' ? w * 0.78 : w * 0.82;
      const sy = timeOfDay === 'sunset' ? h * 0.31 : h * 0.15;
      const sunR = timeOfDay === 'sunset' ? 32 : 24;
      const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, sunR * 3.8);
      glow.addColorStop(0, timeOfDay === 'sunset' ? 'rgba(253, 186, 116, 0.85)' : 'rgba(254, 249, 195, 0.8)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, sunR * 3.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = timeOfDay === 'sunset' ? '#fde047' : '#fef9c3';
      ctx.beginPath();
      ctx.arc(sx, sy, sunR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yumuşak bulutlar
    for (const c of this.clouds) {
      const cx = ((c.x + t * c.speed) % 1.25 - 0.12) * w;
      const cy = c.y * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(c.scale, c.scale);
      ctx.fillStyle =
        weather === 'rain'
          ? 'rgba(148, 163, 184, 0.72)'
          : timeOfDay === 'night'
            ? 'rgba(148, 163, 184, 0.14)'
            : timeOfDay === 'sunset'
              ? 'rgba(255, 237, 213, 0.65)'
              : 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.arc(20, -6, 26, 0, Math.PI * 2);
      ctx.arc(44, 0, 20, 0, Math.PI * 2);
      ctx.arc(22, 8, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawBackdrop(ctx, w, h, loc, timeOfDay, t) {
    const horizon = h * 0.42;
    const isNight = timeOfDay === 'night';
    const isSunset = timeOfDay === 'sunset';

    if (loc.id === 'manzara') {
      // Boğaz Suyu
      const waterH = h * 0.13;
      const wGrad = ctx.createLinearGradient(0, horizon - waterH, 0, horizon + 6);
      if (isNight) {
        wGrad.addColorStop(0, '#0f172a');
        wGrad.addColorStop(1, '#1e3a8a');
      } else if (isSunset) {
        wGrad.addColorStop(0, '#c2410c');
        wGrad.addColorStop(1, '#fb923c');
      } else {
        wGrad.addColorStop(0, '#0284c7');
        wGrad.addColorStop(1, '#38bdf8');
      }
      ctx.fillStyle = wGrad;
      ctx.fillRect(0, horizon - waterH, w, waterH + 6);

      // Karşı kıyı silueti
      ctx.fillStyle = isNight ? '#1e293b' : isSunset ? '#7c2d12' : '#64748b';
      ctx.beginPath();
      ctx.moveTo(0, horizon - waterH + 4);
      ctx.quadraticCurveTo(w * 0.25, horizon - waterH - 22, w * 0.5, horizon - waterH - 8);
      ctx.quadraticCurveTo(w * 0.78, horizon - waterH - 28, w, horizon - waterH - 4);
      ctx.lineTo(w, horizon - waterH + 6);
      ctx.lineTo(0, horizon - waterH + 6);
      ctx.fill();

      // Boğaziçi Köprüsü
      const bx1 = w * 0.36;
      const bx2 = w * 0.72;
      const deckY = horizon - waterH * 0.55;
      const topY = horizon - waterH - 58;
      ctx.strokeStyle = isNight ? '#94a3b8' : '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx1, horizon - waterH + 8);
      ctx.lineTo(bx1, topY);
      ctx.moveTo(bx2, horizon - waterH + 8);
      ctx.lineTo(bx2, topY);
      ctx.moveTo(bx1 - 95, deckY);
      ctx.lineTo(bx2 + 95, deckY);
      ctx.stroke();

      // Asma kablolar
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx1 - 90, deckY);
      ctx.quadraticCurveTo(bx1 - 45, topY + 28, bx1, topY);
      ctx.quadraticCurveTo((bx1 + bx2) / 2, deckY - 6, bx2, topY);
      ctx.quadraticCurveTo(bx2 + 45, topY + 28, bx2 + 90, deckY);
      ctx.stroke();

      // Gece köprü ışıkları
      if (isNight || isSunset) {
        for (let i = 0; i < 12; i++) {
          const lx = bx1 + (bx2 - bx1) * (i / 11);
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.5 + i);
          ctx.fillStyle = `rgba(251, 191, 36, ${(0.45 + pulse * 0.5).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(lx, deckY - 2, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Hareketli Vapur
      const fx = ((this.ferryX + t * 0.014) % 1.15 - 0.08) * w;
      const fy = horizon - waterH * 0.25;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(fx - 26, fy);
      ctx.lineTo(fx + 26, fy);
      ctx.lineTo(fx + 20, fy + 8);
      ctx.lineTo(fx - 20, fy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(fx - 4, fy - 11, 7, 11);
      // Vapur dumanı
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(fx - 8, fy - 15 - (t * 8) % 6, 4, 0, Math.PI * 2);
      ctx.arc(fx - 15, fy - 18 - (t * 8) % 6, 5.5, 0, Math.PI * 2);
      ctx.fill();

      // Su parıltıları
      ctx.fillStyle = isSunset ? 'rgba(254, 240, 138, 0.55)' : 'rgba(255, 255, 255, 0.45)';
      for (let i = 0; i < 14; i++) {
        const rx = ((i * 79 + t * 18) % w);
        const ry = horizon - waterH + 14 + (i % 4) * 12;
        ctx.fillRect(rx, ry, 14 + Math.sin(t * 3 + i) * 5, 2);
      }

      // Tarihi Taş Duvar
      ctx.fillStyle = isNight ? '#334155' : '#94a3b8';
      ctx.fillRect(0, horizon - 10, w, 16);
      ctx.fillStyle = isNight ? '#475569' : '#cbd5e1';
      ctx.fillRect(0, horizon - 12, w, 4);
    } else if (loc.id === 'guney_cimler') {
      // Albert Long Hall Silueti & Saat Kulesi
      const cx = w * 0.5;
      const baseColor = isNight ? '#1e293b' : isSunset ? '#7c2d12' : '#d6ccc2';
      const roofColor = isNight ? '#0f172a' : isSunset ? '#431407' : '#8d6e63';

      ctx.fillStyle = baseColor;
      ctx.fillRect(cx - 170, horizon - 82, 340, 86);
      // Kule
      ctx.fillRect(cx - 28, horizon - 134, 56, 56);
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(cx - 34, horizon - 134);
      ctx.lineTo(cx, horizon - 160);
      ctx.lineTo(cx + 34, horizon - 134);
      ctx.closePath();
      ctx.fill();

      // Saat yüzü
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(cx, horizon - 108, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, horizon - 108);
      ctx.lineTo(cx, horizon - 116);
      ctx.moveTo(cx, horizon - 108);
      ctx.lineTo(cx + 6, horizon - 105);
      ctx.stroke();

      // Pencereler
      const winColor = isNight ? '#fbbf24' : isSunset ? '#fed7aa' : '#64748b';
      ctx.fillStyle = winColor;
      for (let i = -5; i <= 5; i++) {
        if (i === 0) continue;
        ctx.fillRect(cx + i * 28 - 6, horizon - 62, 12, 22);
        ctx.fillRect(cx + i * 28 - 6, horizon - 32, 12, 20);
      }
    } else if (loc.id === 'kutuphane') {
      // Aptullah Kuran Kütüphanesi Cephesi
      const bColor = isNight ? '#1e293b' : isSunset ? '#78350f' : '#cbd5e1';
      ctx.fillStyle = bColor;
      ctx.fillRect(w * 0.14, horizon - 96, w * 0.72, 100);
      ctx.fillStyle = isNight ? '#0f172a' : '#64748b';
      ctx.fillRect(w * 0.12, horizon - 104, w * 0.76, 10);

      // Sıcak çalışma pencereleri
      const cols = 7;
      for (let i = 0; i < cols; i++) {
        const wx = w * 0.18 + i * (w * 0.64 / cols);
        ctx.fillStyle = isNight ? 'rgba(251, 191, 36, 0.78)' : isSunset ? 'rgba(253, 186, 116, 0.75)' : 'rgba(148, 163, 184, 0.65)';
        ctx.fillRect(wx, horizon - 78, w * 0.065, 52);
      }
    } else {
      // Kuzey Çitler — KB Binası & İkonik Yeşil Çit
      ctx.fillStyle = isNight ? '#1e293b' : isSunset ? '#9a3412' : '#cbd5e1';
      ctx.fillRect(w * 0.56, horizon - 88, w * 0.36, 92);
      ctx.fillStyle = isNight ? '#fbbf24' : '#94a3b8';
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 5; col++) {
          ctx.fillRect(w * 0.59 + col * (w * 0.064), horizon - 74 + row * 30, w * 0.04, 16);
        }
      }
      // Yeşil Çit
      ctx.strokeStyle = isNight ? '#14532d' : '#15803d';
      ctx.lineWidth = 3;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, horizon - 30);
        ctx.lineTo(x, horizon + 4);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, horizon - 22);
      ctx.lineTo(w, horizon - 22);
      ctx.moveTo(0, horizon - 8);
      ctx.lineTo(w, horizon - 8);
      ctx.stroke();
    }

    // Sallanan Kampüs Ağaçları (Sol ve Sağ)
    this.drawTree(ctx, w * 0.07, horizon + 4, 1.15, isNight, isSunset, t);
    this.drawTree(ctx, w * 0.93, horizon + 6, 1.05, isNight, isSunset, t + 1.2);
    if (loc.id !== 'manzara') {
      this.drawTree(ctx, w * 0.44, horizon + 2, 0.78, isNight, isSunset, t + 2.4);
    }
  }

  drawTree(ctx, x, y, scale, isNight, isSunset, t) {
    const sway = Math.sin(t * 1.3 + x * 0.02) * 3.5 * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Gövde
    ctx.fillStyle = isNight ? '#3f2e21' : '#785032';
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-5, -58);
    ctx.lineTo(5, -58);
    ctx.lineTo(9, 0);
    ctx.closePath();
    ctx.fill();

    // Yaprak kümeleri
    const leafDark = isNight ? '#064e3b' : isSunset ? '#3f6212' : '#2e7d32';
    const leafLight = isNight ? '#065f46' : isSunset ? '#65a30d' : '#4caf50';

    ctx.fillStyle = leafDark;
    ctx.beginPath();
    ctx.arc(-22 + sway * 0.6, -66, 26, 0, Math.PI * 2);
    ctx.arc(22 + sway * 0.6, -64, 24, 0, Math.PI * 2);
    ctx.arc(sway, -88, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = leafLight;
    ctx.beginPath();
    ctx.arc(-10 + sway * 0.8, -78, 22, 0, Math.PI * 2);
    ctx.arc(14 + sway * 0.8, -74, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawGround(ctx, w, h, loc, timeOfDay, t) {
    const horizon = h * 0.42;
    const p = loc.palette;
    const isNight = timeOfDay === 'night';

    const gGrad = ctx.createLinearGradient(0, horizon, 0, h);
    if (isNight) {
      gGrad.addColorStop(0, '#163024');
      gGrad.addColorStop(1, '#0d1f18');
    } else if (timeOfDay === 'sunset') {
      gGrad.addColorStop(0, '#5a8f3d');
      gGrad.addColorStop(1, '#3b6628');
    } else {
      gGrad.addColorStop(0, p.grassTop);
      gGrad.addColorStop(1, p.grassBot);
    }
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, horizon, w, h - horizon);

    // Yumuşak kıvrımlı kampüs yürüyüş yolu
    ctx.save();
    ctx.fillStyle = isNight ? '#27303f' : p.pathColor;
    ctx.strokeStyle = isNight ? '#1e2532' : p.pathEdge;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.68);
    ctx.bezierCurveTo(w * 0.3, h * 0.60, w * 0.65, h * 0.78, w, h * 0.66);
    ctx.lineTo(w, h * 0.82);
    ctx.bezierCurveTo(w * 0.65, h * 0.94, w * 0.3, h * 0.76, 0, h * 0.84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rüzgarda sallanan çim tutamları
    ctx.strokeStyle = isNight ? 'rgba(74, 222, 128, 0.18)' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (const g of this.grassTufts) {
      const gx = g.x * w;
      const gy = g.y * h;
      const bend = Math.sin(t * 2.2 + g.phase) * 3.5;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + bend * 0.5, gy - g.h * 0.5, gx + bend, gy - g.h);
      ctx.stroke();
    }
  }

  drawStation(ctx, w, h, loc, state, t) {
    const shelterBonus = state.upgrades.shelter_pro ? 0.08 : 0;
    const sw = (loc.shelterW + shelterBonus) * w;
    const sx = loc.shelterX * w - sw / 2;
    const sy = h * 0.56;
    const isNight = state.timeOfDay === 'night';

    // Sundurma gölgesi
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(loc.shelterX * w, sy + 18, sw * 0.56, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ahşap direkler
    ctx.fillStyle = isNight ? '#5c3d2e' : '#8d5b3e';
    ctx.fillRect(sx + 10, sy - 64, 9, 80);
    ctx.fillRect(sx + sw - 19, sy - 64, 9, 80);

    // Sundurma çatısı (Kampüs Patileri turuncu detaylı!)
    ctx.fillStyle = isNight ? '#9a3412' : '#ea580c';
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy - 60);
    ctx.lineTo(loc.shelterX * w, sy - 92);
    ctx.lineTo(sx + sw + 10, sy - 60);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff8c42';
    ctx.fillRect(sx - 6, sy - 64, sw + 12, 7);

    // BUHAY Tabelası
    ctx.fillStyle = '#fffbeb';
    this.roundRect(ctx, loc.shelterX * w - 34, sy - 80, 68, 16, 6);
    ctx.fill();
    ctx.fillStyle = '#c2410c';
    ctx.font = '700 9.5px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUHAY • PATİ', loc.shelterX * w, sy - 69);

    // Yağmurda kuru bölge göstergesi
    if (state.weather === 'rain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 140, 66, 0.55)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(loc.shelterX * w, sy + 16, sw * 0.52, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Mama Kabı
    const bx = loc.bowlX * w;
    const by = sy + 16;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(bx, by + 6, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath();
    ctx.ellipse(bx, by, 21, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.ellipse(bx, by - 2, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Su Kabı (Seviyesi canlı değişir!)
    const wx = loc.waterX * w;
    const wy = sy + 18;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(wx, wy + 6, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(wx, wy, 21, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.ellipse(wx, wy - 2, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Su doluluğu
    const wLevel = Math.max(0, Math.min(1, state.waterLevel / 100));
    if (wLevel > 0.04) {
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.55 + wLevel * 0.4).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(wx, wy - 1.5, 15 * (0.45 + 0.55 * wLevel), 5.2 * (0.45 + 0.55 * wLevel), 0, 0, Math.PI * 2);
      ctx.fill();
      // Su parıltısı
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(wx - 4, wy - 2, 3 + Math.sin(t * 4) * 1.2, 0.2, 1.8);
      ctx.stroke();
    }

    // Otomatik Su Sebili eklentisi
    if (state.upgrades.water_fountain) {
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx - 12, wy - 10);
      ctx.quadraticCurveTo(wx - 4, wy - 22 + Math.sin(t * 8) * 1.5, wx, wy - 3);
      ctx.stroke();
    }

    // Su azsa nazik uyarı damlası
    if (state.waterLevel < 28) {
      const bob = Math.sin(t * 5) * 3;
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(wx, wy - 34 + bob);
      ctx.quadraticCurveTo(wx + 7, wy - 24 + bob, wx, wy - 20 + bob);
      ctx.quadraticCurveTo(wx - 7, wy - 24 + bob, wx, wy - 34 + bob);
      ctx.fill();
    }
  }

  drawRipples(ctx, w, h, ripples) {
    for (const r of ripples) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 140, 66, ${r.alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.x * w, r.y * h, r.radius, r.radius * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawFoods(ctx, w, h, foods, t) {
    for (const f of foods) {
      const fx = f.x * w;
      const fy = (f.y - f.z) * h;
      const shadowY = f.y * h;

      // Gölge
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.ellipse(fx, shadowY + 3, f.type === 'dry' ? 6 : 11, f.type === 'dry' ? 2.5 : 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (f.type === 'dry') {
        ctx.fillStyle = f.soggy ? '#78716c' : '#b45309';
        ctx.beginPath();
        ctx.arc(fx, fy, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = f.soggy ? '#a8a29e' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(fx - 1, fy - 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.type === 'wet') {
        // Yaş mama öbeği
        ctx.fillStyle = f.soggy ? '#78716c' : '#c2410c';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 11, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = f.soggy ? '#a8a29e' : '#fb923c';
        ctx.beginPath();
        ctx.ellipse(fx - 2, fy - 2, 7, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Mis gibi buhar
        if (!f.soggy) {
          this.drawAroma(ctx, fx, fy - 8, t + f.id);
        }
      } else if (f.type === 'gourmet') {
        // Somon Gurme
        ctx.fillStyle = '#be185d';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 12, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.ellipse(fx - 1, fy - 2, 9, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(fx + Math.sin(t * 6 + f.id) * 6, fy - 9, 2.2, 0, Math.PI * 2);
        ctx.fill();
        this.drawAroma(ctx, fx, fy - 10, t + f.id, '#fbcfe8');
      }
    }
  }

  drawAroma(ctx, x, y, t, color = 'rgba(255, 247, 237, 0.72)') {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 2) {
      const phase = (t * 1.8 + i) % 1;
      const ay = y - phase * 18;
      const ax = x + i * 4 + Math.sin(t * 5 + i) * 2.5;
      ctx.globalAlpha = 1 - phase;
      ctx.beginPath();
      ctx.moveTo(ax, ay + 6);
      ctx.quadraticCurveTo(ax + 3, ay + 2, ax - 1, ay - 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCat(ctx, w, h, cat, state, t) {
    const cfg = cat.cfg;
    const x = cat.x * w;
    const y = cat.y * h;
    const s = cfg.scale * (w < 600 ? 0.86 : 1.0);
    const dir = cat.facing;
    const isWalking = cat.state === 'walking' || cat.state === 'chasing';
    const isEating = cat.state === 'eating';
    const isSleeping = cat.state === 'sleeping';
    const isPurring = cat.purrTimer > 0;
    const bounce = isWalking ? Math.abs(Math.sin(t * 11 * cfg.speed + cat.phase)) * 4.5 : 0;
    const breathe = Math.sin(t * 2.8 + cat.phase) * 1.4;

    ctx.save();
    ctx.translate(x, y);

    // Gölge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 27 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mırlama / Süper Karışım sıcak ışıltısı
    if (isPurring || state.superMixTimer > 0) {
      const aura = ctx.createRadialGradient(0, -14 * s, 4, 0, -14 * s, 42 * s);
      aura.addColorStop(0, isPurring ? 'rgba(244, 114, 182, 0.32)' : 'rgba(251, 191, 36, 0.26)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -14 * s, 42 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.scale(dir * s, s);
    ctx.translate(0, -bounce);

    // KUYRUK (Fiziksel salınımlı)
    const tailSpeed = cat.state === 'chasing' ? 9 : isPurring ? 5 : 2.6;
    const tailWag = Math.sin(t * tailSpeed + cat.phase) * (isSleeping ? 4 : 13);
    ctx.strokeStyle = cfg.pattern === 'van' ? cfg.furDark : cfg.fur;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -10);
    if (isSleeping) {
      ctx.quadraticCurveTo(-32, -2, -22, 6);
    } else {
      ctx.quadraticCurveTo(-35, -24 + tailWag * 0.4, -28 + tailWag * 0.5, -42 + tailWag * 0.2);
    }
    ctx.stroke();

    // ARKA BACAKLAR
    const stride = isWalking ? Math.sin(t * 11 * cfg.speed + cat.phase) * 7 : 0;
    ctx.fillStyle = cfg.furDark;
    this.drawPaw(ctx, -14 - stride * 0.6, -2, cfg.pattern === 'tuxedo' ? '#f8fafc' : cfg.fur);
    this.drawPaw(ctx, 10 + stride * 0.6, -2, cfg.pattern === 'tuxedo' ? '#f8fafc' : cfg.fur);

    // GÖVDE
    ctx.fillStyle = cfg.fur;
    ctx.beginPath();
    if (isSleeping) {
      ctx.ellipse(0, -10, 26, 16 + breathe * 0.4, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(-2, -16, 24, 16 + breathe * 0.4, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Göbek / Smokin önlük
    ctx.fillStyle = cfg.belly;
    ctx.beginPath();
    ctx.ellipse(4, -12, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Desenler (Tekir / Calico)
    if (cfg.pattern === 'tabby') {
      ctx.strokeStyle = cfg.furDark;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-6 + i * 7, -30);
        ctx.lineTo(-4 + i * 7, -21);
        ctx.stroke();
      }
    } else if (cfg.pattern === 'calico') {
      ctx.fillStyle = cfg.furDark;
      ctx.beginPath();
      ctx.ellipse(-10, -21, 9, 7, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cfg.patchDark || '#292524';
      ctx.beginPath();
      ctx.ellipse(3, -24, 7, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // ÖN BACAKLAR
    this.drawPaw(ctx, -8 + stride, 0, cfg.pattern === 'tuxedo' ? '#f8fafc' : cfg.fur);
    this.drawPaw(ctx, 14 - stride, 0, cfg.pattern === 'tuxedo' ? '#f8fafc' : cfg.fur);

    // BOĞAZİÇİ ATKISI (Yüksek mutlulukta veya Süper Karışımda)
    if (cat.happiness >= 82 || state.superMixTimer > 0) {
      ctx.fillStyle = '#1d4ed8';
      this.roundRect(ctx, 5, -24, 15, 6, 3);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(10, -24, 3, 6);
      ctx.fillStyle = '#1d4ed8';
      this.roundRect(ctx, 13, -19, 5, 11, 2);
      ctx.fill();
    }

    // KAFA
    const headBob = isEating ? Math.sin(t * 14) * 3.5 + 8 : isPurring ? Math.sin(t * 7) * 1.5 : 0;
    const hx = isSleeping ? 14 : 16;
    const hy = (isSleeping ? -14 : -29) + headBob;

    ctx.save();
    ctx.translate(hx, hy);
    if (isEating) ctx.rotate(0.28);
    if (isPurring) ctx.rotate(Math.sin(t * 5) * 0.08);

    // Kulaklar (Sol kulakta otantik BUHAY kısırlaştırma çentiği!)
    this.drawEar(ctx, -10, -11, -0.35, cfg.pattern === 'van' ? cfg.furDark : cfg.fur, true);
    this.drawEar(ctx, 9, -11, 0.35, cfg.fur, false);

    // Kafa yuvarlağı
    ctx.fillStyle = cfg.fur;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tekir alın çizgisi
    if (cfg.pattern === 'tabby') {
      ctx.strokeStyle = cfg.furDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -10);
      ctx.lineTo(-2, -6);
      ctx.moveTo(0, -11);
      ctx.lineTo(0, -6);
      ctx.moveTo(4, -10);
      ctx.lineTo(2, -6);
      ctx.stroke();
    } else if (cfg.pattern === 'tuxedo') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(2, 6, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gözler (İmleci / lazeri takip eden gözbebekleri!)
    const blinking = Math.sin(t * 0.9 + cat.phase * 3) > 0.965;
    if (isSleeping) {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-4, 0, 3.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, 0, 3.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else if (isPurring || isEating || blinking) {
      // Mutlu ^ ^ gözler
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4, 1, 3.4, Math.PI + 0.25, -0.25);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, 1, 3.4, Math.PI + 0.25, -0.25);
      ctx.stroke();
    } else {
      // Gözbebeği hedefi (lazer veya imleç)
      let lookX = 1.2;
      let lookY = 0;
      const targetX = state.laser.active ? state.laser.x * w : state.pointer.inCanvas ? state.pointer.x * w : x + dir * 60;
      const targetY = state.laser.active ? state.laser.y * h : state.pointer.inCanvas ? state.pointer.y * h : y - 24;
      const dx = (targetX - x) * dir;
      const dy = targetY - (y + hy * s);
      const dist = Math.hypot(dx, dy) || 1;
      lookX = (dx / dist) * 1.7;
      lookY = (dy / dist) * 1.3;

      this.drawEye(ctx, -4, -1, cfg.eyeColor, lookX, lookY);
      this.drawEye(ctx, 7, -1, cfg.eyeColorRight || cfg.eyeColor, lookX, lookY);
    }

    // Pembe yanaklar (okşanırken)
    if (isPurring) {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-9, 4, 3.5, 2, 0, 0, Math.PI * 2);
      ctx.ellipse(11, 4, 3.5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Burun & Ağız
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.lineTo(3.5, 3);
    ctx.lineTo(1.75, 5.5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(1.75, 5.5);
    ctx.quadraticCurveTo(0, 8, -2, 6.8);
    ctx.moveTo(1.75, 5.5);
    ctx.quadraticCurveTo(3.5, 8, 5.5, 6.8);
    ctx.stroke();

    // Bıyıklar
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-8, 3); ctx.lineTo(-18, 1);
    ctx.moveTo(-8, 5); ctx.lineTo(-18, 6);
    ctx.moveTo(10, 3); ctx.lineTo(20, 1);
    ctx.moveTo(10, 5); ctx.lineTo(20, 6);
    ctx.stroke();

    ctx.restore(); // head
    ctx.restore(); // cat transform

    // Uyku Zzz efekti
    if (isSleeping) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.font = '700 11px Outfit, sans-serif';
      const zOff = (t * 14) % 14;
      ctx.fillText('z', x + dir * 18, y - 34 - zOff);
      ctx.font = '700 14px Outfit, sans-serif';
      ctx.fillText('Z', x + dir * 26, y - 44 - zOff * 0.8);
    }

    // İstek Balonu (Acıktığında veya özel isteği olduğunda)
    if (cat.craving && !isEating && !isSleeping) {
      const bob = Math.sin(t * 4.2 + cat.phase) * 3;
      const bx = x + dir * 12;
      const by = y - 68 * s + bob;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = cat.craving === 'gourmet' ? '#ec4899' : cat.craving === 'water' ? '#0ea5e9' : '#ff8c42';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const iconMap = {
        dry: '🥣',
        wet: '🥫',
        gourmet: '🍤',
        water: '💧',
        pet: '💚',
        laser: '🔴'
      };
      ctx.fillText(iconMap[cat.craving] || '🥣', bx, by + 1);
    }

    // İsim & Tokluk Mini Barı
    const barW = 46;
    const barY = y + 14 * s;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    this.roundRect(ctx, x - barW / 2 - 4, barY, barW + 8, 17, 8);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 9.5px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(cfg.name, x, barY + 9.5);

    // Tokluk doluluğu
    const hRatio = Math.max(0, Math.min(1, cat.hunger / 100));
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    this.roundRect(ctx, x - barW / 2, barY + 12, barW, 3.2, 2);
    ctx.fill();
    ctx.fillStyle = hRatio > 0.6 ? '#10b981' : hRatio > 0.3 ? '#f59e0b' : '#ef4444';
    this.roundRect(ctx, x - barW / 2, barY + 12, barW * hRatio, 3.2, 2);
    ctx.fill();

    ctx.restore();
  }

  drawPaw(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEar(ctx, x, y, rot, color, notched) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    if (notched) {
      ctx.lineTo(-1, -8);
      ctx.lineTo(3, -8);
    } else {
      ctx.lineTo(0, -10);
    }
    ctx.lineTo(6, 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.moveTo(-3.2, 3);
    ctx.lineTo(0, -5);
    ctx.lineTo(3.2, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawEye(ctx, x, y, irisColor, lx, ly) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = irisColor;
    ctx.beginPath();
    ctx.arc(x + lx * 0.5, y + ly * 0.5, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x + lx, y + ly, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + lx - 0.8, y + ly - 0.9, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  drawDog(ctx, w, h, dog, t) {
    const x = dog.x * w;
    const y = dog.y * h;
    const dir = dog.facing;
    const bounce = Math.abs(Math.sin(t * 9)) * 4;

    ctx.save();
    ctx.translate(x, y);

    // Gölge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(dir, 1);
    ctx.translate(0, -bounce);

    // Sallanan kuyruk
    const wag = Math.sin(t * 14) * 14;
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -16);
    ctx.quadraticCurveTo(-42, -30 + wag * 0.5, -34 + wag * 0.4, -44);
    ctx.stroke();

    // Bacaklar
    const stride = Math.sin(t * 9) * 8;
    ctx.fillStyle = '#b45309';
    this.roundRect(ctx, -20 - stride, -12, 8, 18, 4); ctx.fill();
    this.roundRect(ctx, 14 + stride, -12, 8, 18, 4); ctx.fill();

    // Gövde
    ctx.fillStyle = '#e5a95c';
    ctx.beginPath();
    ctx.ellipse(0, -20, 32, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Kafa
    ctx.fillStyle = '#f3be72';
    ctx.beginPath();
    ctx.ellipse(24, -34, 17, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Uzun sevimli kulak
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(15, -30, 6, 12, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Göz & Burun & Dil
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(30, -37, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(40, -32, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.ellipse(35, -23, 3.5, 5.5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // BUHAY Uyarı Etiketi
    ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
    this.roundRect(ctx, -56, -74, 112, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '700 10px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🐶 Badem! Pisi Pisi yapma', 0, -61);

    ctx.restore();
  }

  drawLaser(ctx, w, h, laser, t) {
    // Kırmızı iz
    if (laser.trail.length > 1) {
      ctx.save();
      for (let i = 1; i < laser.trail.length; i++) {
        const p0 = laser.trail[i - 1];
        const p1 = laser.trail[i];
        const a = (i / laser.trail.length) * 0.45;
        ctx.strokeStyle = `rgba(239, 68, 68, ${a.toFixed(2)})`;
        ctx.lineWidth = (i / laser.trail.length) * 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x * w, p0.y * h);
        ctx.lineTo(p1.x * w, p1.y * h);
        ctx.stroke();
      }
      ctx.restore();
    }

    const lx = laser.x * w;
    const ly = laser.y * h;
    const pulse = 1 + Math.sin(t * 22) * 0.22;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18 * pulse);
    glow.addColorStop(0, 'rgba(255, 255, 255, 1)');
    glow.addColorStop(0.3, 'rgba(239, 68, 68, 0.95)');
    glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 18 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  drawToolCursorEffect(ctx, w, h, state, t) {
    const px = state.pointer.x * w;
    const py = state.pointer.y * h;
    if (state.tool === 'pet') {
      ctx.save();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 16 + Math.sin(t * 10) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (state.tool === 'water') {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py - 18);
      ctx.lineTo(px + Math.sin(t * 16) * 2, py + 12);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawParticles(ctx, w, h, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      const px = p.x * w;
      const py = p.y * h;
      if (p.kind === 'heart') {
        ctx.fillStyle = p.color || '#f43f5e';
        ctx.font = `${Math.round(p.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('❤', px, py);
      } else if (p.kind === 'sparkle') {
        ctx.fillStyle = p.color || '#fbbf24';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color || '#f59e0b';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawPopups(ctx, w, h, popups) {
    for (const pop of popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.font = `800 ${pop.size || 15}px Outfit, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.strokeText(pop.text, pop.x * w, pop.y * h);
      ctx.fillStyle = pop.color || '#fef08a';
      ctx.fillText(pop.text, pop.x * w, pop.y * h);
      ctx.restore();
    }
  }

  drawWeatherOverlay(ctx, w, h, state, t) {
    if (state.weather === 'rain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const r of this.rainDrops) {
        const rx = ((r.x - t * 0.16) % 1 + 1) % 1 * w;
        const ry = ((r.y + t * r.speed) % 1) * h;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + r.len);
      }
      ctx.stroke();
      ctx.restore();
    } else if (state.timeOfDay !== 'night') {
      // Hafif süzülen kampüs yaprakları
      for (const lf of this.leaves) {
        const lx = ((lf.x + t * lf.vx + Math.sin(t + lf.rot) * 0.02) % 1) * w;
        const ly = ((lf.y + t * lf.vy) % 1) * h;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(t * 1.4 + lf.rot);
        ctx.fillStyle = lf.color;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  drawSuperMixAura(ctx, w, h, timer, t) {
    const pulse = 0.22 + 0.14 * Math.sin(t * 8);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${(pulse + 0.45).toFixed(2)})`;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

window.PatiRenderer = PatiRenderer;
