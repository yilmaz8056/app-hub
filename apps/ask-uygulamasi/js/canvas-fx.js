/* ============================================================
   ETHEREAL v4.0 — Living Aura Canvas, Visualizer, Wheel,
   Scratch-Off Coupon, Confetti & Shareable Love Card Studio
   ============================================================ */
(function (root) {
    'use strict';

    const Ethereal = (root.Ethereal = root.Ethereal || {});
    const reducedMotion = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function fitCanvas(canvas, cssW, cssH) {
        const dpr = Math.min(root.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(cssW));
        const h = Math.max(1, Math.round(cssH));
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx, w, h, dpr };
    }

    // ---------------------------------------------------------
    // 1. Living Aura Background Particle Canvas
    // ---------------------------------------------------------
    const AuraCanvas = (function () {
        let canvas = null;
        let ctx = null;
        let w = 0, h = 0;
        let aura = 'rose';
        let particles = [];
        let rafId = null;
        let time = 0;

        function seed() {
            particles = [];
            const count = aura === 'paris' ? 68 : aura === 'stars' ? 75 : aura === 'rose' ? 28 : 34;
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 1.5 + Math.random() * 4.5,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: 0.25 + Math.random() * 0.65,
                    phase: Math.random() * Math.PI * 2,
                    rot: Math.random() * Math.PI * 2,
                    vRot: (Math.random() - 0.5) * 0.02,
                    alpha: 0.2 + Math.random() * 0.65,
                    hueShift: Math.random()
                });
            }
        }

        function resize() {
            if (!canvas) return;
            const res = fitCanvas(canvas, root.innerWidth, root.innerHeight);
            ctx = res.ctx; w = res.w; h = res.h;
            seed();
            if (reducedMotion) drawFrame();
        }

        function drawFrame() {
            if (!ctx) return;
            time += 0.014;
            ctx.clearRect(0, 0, w, h);

            if (aura === 'noir') {
                // Brushed champagne-gold embers + velvet rose-gold nebula glows
                const neb = [
                    { bx: w * 0.22, by: h * 0.16, col: 'rgba(226, 180, 120, 0.10)', rad: 220 },
                    { bx: w * 0.80, by: h * 0.34, col: 'rgba(228, 102, 144, 0.08)', rad: 200 },
                    { bx: w * 0.50, by: h * 0.86, col: 'rgba(226, 180, 120, 0.07)', rad: 240 }
                ];
                neb.forEach((n, i) => {
                    const dx = Math.sin(time * 0.22 + i * 2) * 28;
                    const dy = Math.cos(time * 0.18 + i) * 20;
                    const grad = ctx.createRadialGradient(n.bx + dx, n.by + dy, 0, n.bx + dx, n.by + dy, n.rad);
                    grad.addColorStop(0, n.col);
                    grad.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath(); ctx.arc(n.bx + dx, n.by + dy, n.rad, 0, Math.PI * 2); ctx.fill();
                });
                particles.forEach((p, idx) => {
                    p.y -= p.vy * 0.38;
                    p.x += Math.sin(time * 0.7 + p.phase) * 0.26;
                    if (p.y < -18) { p.y = h + 18; p.x = Math.random() * w; }
                    const shimmer = 0.22 + 0.58 * Math.abs(Math.sin(time * 1.1 + p.phase));
                    ctx.globalAlpha = shimmer * p.alpha;
                    ctx.fillStyle = idx % 5 === 0 ? '#f6d5a4' : (idx % 3 === 0 ? '#f3a6c0' : '#e2b478');
                    const rr = idx % 8 === 0 ? p.r * 0.65 : p.r * 0.38;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, Math.max(0.7, rr), 0, Math.PI * 2);
                    ctx.fill();
                    if (idx % 10 === 0 && shimmer > 0.65) {
                        ctx.strokeStyle = 'rgba(255, 238, 204, 0.5)';
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(p.x - 6, p.y); ctx.lineTo(p.x + 6, p.y);
                        ctx.moveTo(p.x, p.y - 6); ctx.lineTo(p.x, p.y + 6);
                        ctx.stroke();
                    }
                });
                ctx.globalAlpha = 1;
            } else if (aura === 'rose') {
                // Soft warm bokeh orbs + fluttering translucent rose petals
                for (let i = 0; i < 6; i++) {
                    const bx = (Math.sin(time * 0.28 + i * 1.9) * 0.35 + 0.5) * w;
                    const by = (Math.cos(time * 0.22 + i * 1.3) * 0.35 + 0.5) * h;
                    const grad = ctx.createRadialGradient(bx, by, 0, bx, by, 130);
                    grad.addColorStop(0, 'rgba(244, 114, 182, 0.13)');
                    grad.addColorStop(1, 'rgba(244, 114, 182, 0)');
                    ctx.fillStyle = grad;
                    ctx.beginPath(); ctx.arc(bx, by, 130, 0, Math.PI * 2); ctx.fill();
                }
                particles.forEach(p => {
                    p.y += p.vy * 0.72;
                    p.x += Math.sin(time + p.phase) * 0.45 + 0.15;
                    p.rot += p.vRot;
                    if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
                    if (p.x > w + 20) p.x = -20;
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rot);
                    ctx.globalAlpha = p.alpha * 0.42;
                    ctx.fillStyle = p.hueShift > 0.45 ? '#f472b6' : '#f8b4cb';
                    ctx.beginPath();
                    ctx.ellipse(0, 0, p.r * 1.7, p.r * 0.9, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                });
            } else if (aura === 'stars') {
                // Deep twinkling starfield + occasional shooting star
                particles.forEach((p, idx) => {
                    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.15 + p.phase));
                    ctx.globalAlpha = tw * p.alpha;
                    ctx.fillStyle = idx % 7 === 0 ? '#ffd8ec' : (idx % 5 === 0 ? '#fde68a' : '#e2e8f0');
                    const sr = Math.max(0.8, p.r * 0.42);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, sr, 0, Math.PI * 2);
                    ctx.fill();
                    if (idx % 12 === 0 && tw > 0.85) {
                        ctx.strokeStyle = 'rgba(255,244,230,0.45)';
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(p.x - sr * 4, p.y); ctx.lineTo(p.x + sr * 4, p.y);
                        ctx.moveTo(p.x, p.y - sr * 4); ctx.lineTo(p.x, p.y + sr * 4);
                        ctx.stroke();
                    }
                });
                // Periodic shooting star
                const cycle = (time * 0.35) % 6;
                if (cycle < 0.7 && !reducedMotion) {
                    const prog = cycle / 0.7;
                    const sx = w * 0.82 - prog * w * 0.65;
                    const sy = h * 0.1 + prog * h * 0.34;
                    const grad = ctx.createLinearGradient(sx, sy, sx + 90, sy - 46);
                    grad.addColorStop(0, 'rgba(255,245,230,0.9)');
                    grad.addColorStop(1, 'rgba(255,245,230,0)');
                    ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.85;
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(sx, sy); ctx.lineTo(sx + 90, sy - 46);
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
            } else if (aura === 'paris') {
                // Warm twilight bokeh + diagonal rain streaks
                for (let i = 0; i < 8; i++) {
                    const bx = (i * 0.15 + 0.08) * w + Math.sin(time * 0.25 + i) * 20;
                    const by = h * 0.25 + (i % 3) * (h * 0.24);
                    const rad = 55 + (i % 3) * 28;
                    const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
                    g.addColorStop(0, i % 2 === 0 ? 'rgba(251, 191, 36, 0.11)' : 'rgba(244, 114, 182, 0.09)');
                    g.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = g;
                    ctx.beginPath(); ctx.arc(bx, by, rad, 0, Math.PI * 2); ctx.fill();
                }
                ctx.strokeStyle = 'rgba(203, 213, 225, 0.22)';
                ctx.lineWidth = 1;
                particles.forEach(p => {
                    p.x -= 1.25;
                    p.y += 4.2 + p.vy * 4.5;
                    if (p.y > h + 20) { p.y = -24; p.x = Math.random() * (w + 140); }
                    if (p.x < -30) { p.x = w + 20; }
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p.x - 4, p.y + 15 + p.r * 2);
                    ctx.stroke();
                });
            } else if (aura === 'beach') {
                // Sunlit warm golden motes rising slowly
                const g = ctx.createRadialGradient(w * 0.78, h * 0.12, 10, w * 0.78, h * 0.12, w * 0.65);
                g.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
                g.addColorStop(0.5, 'rgba(251, 146, 60, 0.08)');
                g.addColorStop(1, 'rgba(255, 255, 255, 0)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);

                particles.forEach(p => {
                    p.y -= p.vy * 0.45;
                    p.x += Math.sin(time * 0.9 + p.phase) * 0.35;
                    if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
                    ctx.globalAlpha = (0.18 + 0.25 * Math.sin(time * 1.4 + p.phase));
                    ctx.fillStyle = p.hueShift > 0.5 ? '#fbbf24' : '#fb923c';
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r * 1.25, 0, Math.PI * 2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            } else if (aura === 'aurora') {
                // Flowing northern light silk ribbons + subtle stars
                const bands = [
                    { y: h * 0.24, c1: 'rgba(16, 185, 129, 0.18)', c2: 'rgba(45, 212, 191, 0)', amp: 38, speed: 0.55 },
                    { y: h * 0.34, c1: 'rgba(139, 92, 246, 0.17)', c2: 'rgba(56, 189, 248, 0)', amp: 46, speed: -0.4 },
                    { y: h * 0.18, c1: 'rgba(52, 211, 153, 0.12)', c2: 'rgba(139, 92, 246, 0)', amp: 28, speed: 0.32 }
                ];
                bands.forEach((b, bi) => {
                    ctx.beginPath();
                    ctx.moveTo(0, b.y);
                    for (let x = 0; x <= w; x += 28) {
                        const y = b.y + Math.sin(x * 0.008 + time * b.speed + bi) * b.amp + Math.cos(x * 0.015 - time * 0.4) * 18;
                        ctx.lineTo(x, y);
                    }
                    ctx.lineTo(w, b.y + 180);
                    ctx.lineTo(0, b.y + 180);
                    ctx.closePath();
                    const grad = ctx.createLinearGradient(0, b.y - b.amp, 0, b.y + 180);
                    grad.addColorStop(0, b.c1);
                    grad.addColorStop(1, b.c2);
                    ctx.fillStyle = grad;
                    ctx.fill();
                });
                particles.forEach(p => {
                    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(time + p.phase));
                    ctx.fillStyle = '#e0f2fe';
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, Math.max(0.7, p.r * 0.34), 0, Math.PI * 2);
                    ctx.fill();
                });
                ctx.globalAlpha = 1;
            }
        }

        function loop() {
            if (document.hidden || reducedMotion) {
                rafId = null;
                return;
            }
            drawFrame();
            rafId = requestAnimationFrame(loop);
        }

        function start() {
            if (!canvas || reducedMotion || document.hidden || rafId) return;
            rafId = requestAnimationFrame(loop);
        }

        function init(canvasEl, initialAura) {
            canvas = canvasEl;
            aura = initialAura || 'rose';
            resize();
            root.addEventListener('resize', resize);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
                } else {
                    start();
                }
            });
            start();
        }

        function setAura(nextAura) {
            aura = nextAura || 'rose';
            seed();
            drawFrame();
            start();
        }

        return { init, setAura };
    })();

    // ---------------------------------------------------------
    // 2. Real-Time Radial Heartbeat Audio Visualizer
    // ---------------------------------------------------------
    const AudioVisualizer = (function () {
        let canvas = null;
        let ctx = null;
        let w = 0, h = 0;
        let rafId = null;
        let active = false;

        function resize() {
            if (!canvas) return;
            const rect = canvas.parentElement.getBoundingClientRect();
            const res = fitCanvas(canvas, Math.max(220, rect.width || 320), 170);
            ctx = res.ctx; w = res.w; h = res.h;
        }

        function draw() {
            if (!ctx) return;
            ctx.clearRect(0, 0, w, h);
            const cx = w / 2, cy = h / 2;
            const data = Ethereal.Audio.getFrequencyData();
            const playing = Ethereal.Audio.getState().playing;
            const bars = data.length;
            const baseR = 46;

            // Concentric ambient glow ring
            let avg = 0;
            for (let i = 0; i < bars; i++) avg += data[i];
            avg = bars ? avg / bars / 255 : 0;

            const halo = ctx.createRadialGradient(cx, cy, baseR * 0.5, cx, cy, baseR + 36 + avg * 34);
            halo.addColorStop(0, playing ? 'rgba(244, 114, 182, 0.38)' : 'rgba(244, 114, 182, 0.12)');
            halo.addColorStop(1, 'rgba(244, 114, 182, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(cx, cy, baseR + 36 + avg * 34, 0, Math.PI * 2);
            ctx.fill();

            // Circular spectrum bars
            for (let i = 0; i < bars; i++) {
                const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
                const amp = playing ? (data[i] / 255) : 0.08 + 0.04 * Math.sin(Date.now() * 0.002 + i);
                const len = 8 + amp * 36;
                const x1 = cx + Math.cos(angle) * baseR;
                const y1 = cy + Math.sin(angle) * baseR;
                const x2 = cx + Math.cos(angle) * (baseR + len);
                const y2 = cy + Math.sin(angle) * (baseR + len);
                ctx.strokeStyle = playing
                    ? `hsla(${330 + (i / bars) * 45}, 88%, 74%, ${0.55 + amp * 0.45})`
                    : 'rgba(255,255,255,0.25)';
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }

            if (active && !document.hidden) {
                rafId = requestAnimationFrame(draw);
            } else {
                rafId = null;
            }
        }

        return {
            init(canvasEl) { canvas = canvasEl; resize(); },
            start() { active = true; resize(); if (!rafId) draw(); },
            stop() { active = false; if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
        };
    })();

    // ---------------------------------------------------------
    // 3. Spin-the-Wheel Date Oracle
    // ---------------------------------------------------------
    const DateWheel = (function () {
        let canvas = null;
        let ctx = null;
        let items = [];
        let angle = 0;
        let spinning = false;
        let size = 280;
        const palette = [
            ['#e05383', '#be3465'],
            ['#8b5cf6', '#6d28d9'],
            ['#f59e0b', '#d97706'],
            ['#ec4899', '#db2777'],
            ['#14b8a6', '#0f766e'],
            ['#f472b6', '#be185d']
        ];

        function draw() {
            if (!canvas || !items.length) return;
            const parentW = canvas.parentElement ? canvas.parentElement.clientWidth : 300;
            size = Math.min(296, Math.max(228, parentW - 12));
            const res = fitCanvas(canvas, size, size);
            ctx = res.ctx;
            const cx = size / 2, cy = size / 2;
            const radius = size / 2 - 12;
            const step = (Math.PI * 2) / items.length;

            ctx.clearRect(0, 0, size, size);

            // Outer rim glow
            ctx.beginPath();
            ctx.arc(cx, cy, radius + 7, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,215,170,0.65)';
            ctx.lineWidth = 2;
            ctx.stroke();

            items.forEach((item, i) => {
                const start = angle + i * step;
                const end = start + step;
                const cols = palette[i % palette.length];
                const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, radius);
                grad.addColorStop(0, cols[0]);
                grad.addColorStop(1, cols[1]);

                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.arc(cx, cy, radius, start, end);
                ctx.closePath();
                ctx.fillStyle = grad;
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.32)';
                ctx.lineWidth = 1.6;
                ctx.stroke();

                // Label + Emoji
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(start + step / 2);
                ctx.textAlign = 'right';
                ctx.fillStyle = '#ffffff';
                ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
                const shortText = item.text.length > 16 ? item.text.slice(0, 15) + '…' : item.text;
                ctx.fillText(shortText, radius - 30, 4);
                ctx.font = '15px sans-serif';
                ctx.fillText(item.emoji || '✨', radius - 9, 5);
                ctx.restore();
            });

            // Center pearl hub
            const hub = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 24);
            hub.addColorStop(0, '#fff7ed');
            hub.addColorStop(1, '#d9467a');
            ctx.beginPath();
            ctx.arc(cx, cy, 22, 0, Math.PI * 2);
            ctx.fillStyle = hub;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.font = '15px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('💕', cx, cy + 1);
        }

        function setItems(nextItems) {
            items = nextItems && nextItems.length ? nextItems.slice(0, 8) : [];
            draw();
        }

        function spin(onDone) {
            if (spinning || !items.length) return;
            spinning = true;
            const step = (Math.PI * 2) / items.length;
            const targetExtra = (Math.PI * 2) * (5 + Math.floor(Math.random() * 3)) + Math.random() * Math.PI * 2;
            const startAngle = angle;
            const duration = 4000;
            const startTs = performance.now();
            let lastSeg = -1;

            function frame(now) {
                const t = Math.min(1, (now - startTs) / duration);
                const ease = 1 - Math.pow(1 - t, 4); // easeOutQuart
                angle = startAngle + targetExtra * ease;

                // Determine current segment under top pointer (-PI/2)
                const norm = (((-Math.PI / 2 - angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
                const idx = Math.floor(norm / step) % items.length;
                if (idx !== lastSeg) {
                    lastSeg = idx;
                    if (t < 0.96) Ethereal.Audio.playTick();
                }

                draw();

                if (t < 1) {
                    requestAnimationFrame(frame);
                } else {
                    spinning = false;
                    Ethereal.Audio.playChime();
                    if (typeof onDone === 'function') onDone(items[idx]);
                }
            }
            requestAnimationFrame(frame);
        }

        return {
            init(canvasEl, initialItems) { canvas = canvasEl; setItems(initialItems); },
            setItems,
            redraw: draw,
            spin,
            isSpinning: () => spinning
        };
    })();

    // ---------------------------------------------------------
    // 4. Interactive Scratch-Off Love Coupon Foil (Pointer Events, leak-free)
    // ---------------------------------------------------------
    function mountScratchCard(canvas, alreadyScratched, onReveal) {
        if (!canvas) return;

        // Clean up any previous listeners cleanly
        if (typeof canvas._scratchCleanup === 'function') {
            canvas._scratchCleanup();
            canvas._scratchCleanup = null;
        }

        const parent = canvas.parentElement;
        const w = Math.max(220, parent ? parent.clientWidth : 300);
        const h = Math.max(150, parent ? parent.clientHeight : 170);
        const res = fitCanvas(canvas, w, h);
        const ctx = res.ctx;

        if (alreadyScratched) {
            ctx.clearRect(0, 0, w, h);
            canvas.style.pointerEvents = 'none';
            return;
        }
        canvas.style.pointerEvents = 'auto';

        // Metallic rose-gold gradient foil
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#c08497');
        grad.addColorStop(0.32, '#f5d0d6');
        grad.addColorStop(0.62, '#c89d66');
        grad.addColorStop(1, '#a9627e');
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Diagonal sparkle sheen stripes
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        for (let x = -h; x < w + h; x += 28) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + 10, 0);
            ctx.lineTo(x + 10 - h * 0.45, h);
            ctx.lineTo(x - h * 0.45, h);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = 'rgba(42, 16, 36, 0.80)';
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✨ Kazımak için parmağını sürükle ✨', w / 2, h / 2);

        let drawing = false;
        let revealed = false;
        let lastPt = null;
        let strokes = 0;

        function getPos(ev) {
            const rect = canvas.getBoundingClientRect();
            return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
        }

        function scratchSegment(a, b) {
            ctx.save();
            ctx.globalCompositeOperation = 'destination-out';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 46;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x + 0.01, b.y + 0.01);
            ctx.stroke();
            ctx.restore();
        }

        function checkCoverage() {
            if (revealed) return;
            try {
                const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                let transparent = 0;
                let total = 0;
                for (let i = 3; i < img.length; i += 64) {
                    total++;
                    if (img[i] < 40) transparent++;
                }
                if (total > 0 && transparent / total >= 0.42) {
                    revealed = true;
                    ctx.clearRect(0, 0, w, h);
                    canvas.style.pointerEvents = 'none';
                    if (typeof onReveal === 'function') onReveal();
                }
            } catch (e) { /* noop */ }
        }

        const onDown = (ev) => {
            if (revealed) return;
            drawing = true;
            lastPt = getPos(ev);
            try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
            scratchSegment(lastPt, lastPt);
            ev.preventDefault();
        };
        const onMove = (ev) => {
            if (!drawing || revealed) return;
            const p = getPos(ev);
            scratchSegment(lastPt || p, p);
            lastPt = p;
            strokes++;
            if (strokes % 8 === 0) checkCoverage();
            ev.preventDefault();
        };
        const onUp = (ev) => {
            if (!drawing) return;
            drawing = false;
            lastPt = null;
            try { canvas.releasePointerCapture(ev.pointerId); } catch (e) { /* noop */ }
            checkCoverage();
        };

        canvas.addEventListener('pointerdown', onDown);
        canvas.addEventListener('pointermove', onMove);
        canvas.addEventListener('pointerup', onUp);
        canvas.addEventListener('pointercancel', onUp);

        canvas._scratchCleanup = () => {
            canvas.removeEventListener('pointerdown', onDown);
            canvas.removeEventListener('pointermove', onMove);
            canvas.removeEventListener('pointerup', onUp);
            canvas.removeEventListener('pointercancel', onUp);
        };
    }

    // ---------------------------------------------------------
    // 5. Shareable Aesthetic Love Card Generator
    // ---------------------------------------------------------
    function wrapText(ctx, text, maxWidth) {
        const words = String(text || '').split(/\s+/);
        const lines = [];
        let line = '';
        words.forEach(word => {
            const test = line ? line + ' ' + word : word;
            if (ctx.measureText(test).width > maxWidth && line) {
                lines.push(line);
                line = word;
            } else {
                line = test;
            }
        });
        if (line) lines.push(line);
        return lines;
    }

    function renderShareCard(canvas, opts) {
        if (!canvas) return;
        const W = 1080, H = 1350;
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        const style = opts.style || 'rose';
        const quote = opts.quote || '';
        const names = opts.names || 'Sen & Ben';
        const days = opts.days || 0;
        const dateStr = opts.dateStr || '';

        if (style === 'rose') {
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, '#fff5f8');
            g.addColorStop(0.55, '#fce1ec');
            g.addColorStop(1, '#f7cadc');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
        } else if (style === 'stars') {
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, '#0b0e24');
            g.addColorStop(0.5, '#1d143b');
            g.addColorStop(1, '#3b1947');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
            for (let i = 0; i < 64; i++) {
                ctx.fillStyle = i % 5 === 0 ? 'rgba(253,230,138,0.65)' : 'rgba(255,255,255,0.45)';
                ctx.beginPath();
                ctx.arc(((i * 197) % W), ((i * 313) % H), (i % 3) + 1.4, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (style === 'gold') {
            const g = ctx.createLinearGradient(0, 0, W, H);
            g.addColorStop(0, '#1e1917');
            g.addColorStop(0.55, '#2b221e');
            g.addColorStop(1, '#181412');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
        } else {
            // polaroid
            ctx.fillStyle = '#faf6f0';
            ctx.fillRect(0, 0, W, H);
            const inner = ctx.createLinearGradient(90, 90, W - 90, H - 300);
            inner.addColorStop(0, '#f4d3df');
            inner.addColorStop(0.5, '#e8d8f8');
            inner.addColorStop(1, '#fde2cc');
            ctx.fillStyle = inner;
            ctx.fillRect(86, 86, W - 172, H - 360);
        }

        const isDark = style === 'stars' || style === 'gold';
        const fg = isDark ? '#fff7f2' : '#2e1c2b';
        const accent = style === 'gold' ? '#e5be73' : (style === 'stars' ? '#f9a8d4' : '#be3465');
        const muted = isDark ? 'rgba(255,245,240,0.62)' : 'rgba(46,28,43,0.58)';

        // Fine editorial border
        if (style !== 'polaroid') {
            ctx.strokeStyle = style === 'gold' ? 'rgba(229,190,115,0.48)' : (isDark ? 'rgba(255,255,255,0.18)' : 'rgba(190,52,101,0.25)');
            ctx.lineWidth = 3;
            ctx.strokeRect(64, 64, W - 128, H - 128);
            ctx.lineWidth = 1;
            ctx.strokeRect(82, 82, W - 164, H - 164);
        }

        // Top monogram badge
        ctx.textAlign = 'center';
        ctx.fillStyle = accent;
        ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('✦  ETHEREAL  ✦', W / 2, 168);

        ctx.fillStyle = muted;
        ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${days}. GÜNÜMÜZ`, W / 2, 224);

        // Decorative opening quote mark
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.28;
        ctx.font = 'italic 700 180px "Cormorant Garamond", Georgia, serif';
        ctx.fillText('“', W / 2, 420);
        ctx.globalAlpha = 1;

        // Main poetic quote
        ctx.fillStyle = fg;
        ctx.font = 'italic 600 58px "Cormorant Garamond", Georgia, serif';
        const lines = wrapText(ctx, quote, W - 240).slice(0, 7);
        const lh = 78;
        const startY = (style === 'polaroid' ? 560 : 620) - ((lines.length - 1) * lh) / 2;
        lines.forEach((ln, i) => ctx.fillText(ln, W / 2, startY + i * lh));

        // Divider + heart
        const divY = style === 'polaroid' ? 910 : 1020;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 140, divY); ctx.lineTo(W / 2 - 36, divY);
        ctx.moveTo(W / 2 + 36, divY); ctx.lineTo(W / 2 + 140, divY);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.font = '32px sans-serif';
        ctx.fillText('♥', W / 2, divY + 12);

        // Couple names & date footer
        ctx.fillStyle = style === 'polaroid' ? '#3a2234' : fg;
        ctx.font = style === 'polaroid' ? '700 58px "Caveat", cursive' : '700 44px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(names, W / 2, style === 'polaroid' ? 1170 : 1126);

        ctx.fillStyle = style === 'polaroid' ? 'rgba(58,34,52,0.55)' : muted;
        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(dateStr, W / 2, style === 'polaroid' ? 1236 : 1190);
    }

    function exportPolaroidPng(mem, coupleNames) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onerror = () => reject(new Error('Fotoğraf işlenemedi.'));
            img.onload = () => {
                const c = document.createElement('canvas');
                c.width = 960;
                c.height = 1160;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#fdfaf6';
                ctx.fillRect(0, 0, c.width, c.height);

                const pad = 54;
                const frameW = c.width - pad * 2;
                const frameH = 850;
                const ir = img.width / img.height;
                const fr = frameW / frameH;
                let sx = 0, sy = 0, sw = img.width, sh = img.height;
                if (ir > fr) { sw = img.height * fr; sx = (img.width - sw) / 2; }
                else { sh = img.width / fr; sy = (img.height - sh) / 2; }
                ctx.drawImage(img, sx, sy, sw, sh, pad, pad, frameW, frameH);

                ctx.textAlign = 'center';
                ctx.fillStyle = '#2e1c2b';
                ctx.font = '700 52px "Caveat", cursive';
                ctx.fillText((mem.note || 'Unutulmaz bir an...').slice(0, 46), c.width / 2, 1002);

                ctx.fillStyle = 'rgba(46,28,43,0.55)';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                const meta = [mem.date, mem.location, coupleNames].filter(Boolean).join('  •  ');
                ctx.fillText(meta, c.width / 2, 1072);

                c.toBlob(blob => {
                    if (!blob) return reject(new Error('PNG oluşturulamadı.'));
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `ethereal-ani-${mem.date || 'polaroid'}.png`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1500);
                    resolve();
                }, 'image/png');
            };
            img.src = mem.img;
        });
    }

    // ---------------------------------------------------------
    // 6. Real Astronomical Star Map & Moon Phase Engine
    // ---------------------------------------------------------
    const Astronomy = (function () {
        const SYNODIC = 29.530588853;
        const REF_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

        function computeMoonPhase(date) {
            const d = date instanceof Date ? date : new Date(date);
            const ms = isNaN(d.getTime()) ? Date.now() : d.getTime();
            const daysSince = (ms - REF_NEW_MOON_MS) / 86400000;
            const age = ((daysSince % SYNODIC) + SYNODIC) % SYNODIC;
            const phase = age / SYNODIC; // 0..1
            const illum = Math.round(((1 - Math.cos(phase * Math.PI * 2)) / 2) * 100);

            let name = 'Yeni Ay', emoji = '🌑';
            if (age < 1.85 || age >= 27.68) { name = 'Yeni Ay'; emoji = '🌑'; }
            else if (age < 5.54) { name = 'Büyüyen Hilal'; emoji = '🌒'; }
            else if (age < 9.23) { name = 'İlk Dördün'; emoji = '🌓'; }
            else if (age < 12.92) { name = 'Şişkin Ay (Büyüyen)'; emoji = '🌔'; }
            else if (age < 16.61) { name = 'Dolunay'; emoji = '🌕'; }
            else if (age < 20.30) { name = 'Şişkin Ay (Küçülen)'; emoji = '🌖'; }
            else if (age < 23.99) { name = 'Son Dördün'; emoji = '🌗'; }
            else { name = 'Küçülen Hilal'; emoji = '🌘'; }

            return {
                ageDays: Number(age.toFixed(1)),
                illuminationPct: illum,
                phaseName: name,
                emoji
            };
        }

        function computeGMST(date) {
            const d = date instanceof Date ? date : new Date(date);
            const jd = (isNaN(d.getTime()) ? Date.now() : d.getTime()) / 86400000 + 2440587.5;
            const t = (jd - 2451545.0) / 36525.0;
            let gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - (t * t * t) / 38710000;
            gmst = ((gmst % 360) + 360) % 360;
            return gmst; // degrees
        }

        function projectStar(raHours, decDeg, lstDeg, latDeg) {
            const toRad = Math.PI / 180;
            const raDeg = raHours * 15;
            const ha = (lstDeg - raDeg) * toRad;
            const dec = decDeg * toRad;
            const lat = latDeg * toRad;

            const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
            const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

            const cosAzDen = Math.cos(alt) * Math.cos(lat);
            let cosAz = cosAzDen !== 0 ? (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / cosAzDen : 0;
            cosAz = Math.max(-1, Math.min(1, cosAz));
            let az = Math.acos(cosAz);
            if (Math.sin(ha) > 0) az = Math.PI * 2 - az;

            // Stereographic radial distance from zenith (0..1)
            const r = Math.cos(alt) / (1 + Math.sin(alt));
            return {
                x: r * Math.sin(az),
                y: -r * Math.cos(az),
                altDeg: alt / toRad,
                visible: alt >= -0.04
            };
        }

        function drawSkyDome(ctx, cx, cy, R, opts) {
            const date = opts.date instanceof Date ? opts.date : new Date();
            const lat = typeof opts.lat === 'number' ? opts.lat : 41.0; // Turkey mid-lat
            const lon = typeof opts.lon === 'number' ? opts.lon : 29.0;
            const extraRot = Number(opts.extraRotDeg) || 0;
            const showLines = opts.showLines !== false;
            const showLabels = opts.showLabels !== false;
            const lstDeg = ((computeGMST(date) + lon + extraRot) % 360 + 360) % 360;

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.clip();

            // Rich midnight sky gradient
            const bg = ctx.createRadialGradient(cx, cy - R * 0.25, R * 0.05, cx, cy, R * 1.15);
            bg.addColorStop(0, '#1e2756');
            bg.addColorStop(0.55, '#0e1431');
            bg.addColorStop(1, '#060918');
            ctx.fillStyle = bg;
            ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

            // Subtle Milky Way dust band
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(((lstDeg * Math.PI) / 180) * 0.35 - 0.65);
            const mw = ctx.createLinearGradient(-R, -R * 0.3, R, R * 0.3);
            mw.addColorStop(0, 'rgba(190, 210, 255, 0)');
            mw.addColorStop(0.45, 'rgba(205, 195, 255, 0.11)');
            mw.addColorStop(0.55, 'rgba(255, 224, 240, 0.09)');
            mw.addColorStop(1, 'rgba(190, 210, 255, 0)');
            ctx.fillStyle = mw;
            ctx.fillRect(-R, -R * 0.28, R * 2, R * 0.56);
            ctx.restore();

            // Fine celestial altitude grid rings
            ctx.strokeStyle = 'rgba(255, 235, 205, 0.08)';
            ctx.lineWidth = 1;
            [0.36, 0.68].forEach(frac => {
                ctx.beginPath();
                ctx.arc(cx, cy, R * frac, 0, Math.PI * 2);
                ctx.stroke();
            });

            // 210 deterministic faint background field stars
            for (let i = 0; i < 210; i++) {
                const s1 = Math.sin(i * 12.9898) * 43758.5453;
                const s2 = Math.sin(i * 78.233) * 19341.1234;
                const f1 = s1 - Math.floor(s1);
                const f2 = s2 - Math.floor(s2);
                const ra = f1 * 24;
                const dec = (f2 * 145) - 55;
                const pt = projectStar(ra, dec, lstDeg, lat);
                if (!pt.visible) continue;
                const px = cx + pt.x * R;
                const py = cy + pt.y * R;
                const mag = (i % 7 === 0) ? 1.7 : (i % 3 === 0 ? 1.1 : 0.7);
                ctx.globalAlpha = 0.28 + (i % 5) * 0.13;
                ctx.fillStyle = i % 11 === 0 ? '#fde68a' : (i % 9 === 0 ? '#ffd6eb' : '#e2e8f0');
                ctx.beginPath();
                ctx.arc(px, py, mag, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Real constellations
            const list = (Ethereal.CONTENT && Ethereal.CONTENT.constellations) || [];
            list.forEach(c => {
                const proj = c.stars.map(st => projectStar(st[0], st[1], lstDeg, lat));
                if (showLines) {
                    ctx.strokeStyle = 'rgba(246, 211, 136, 0.38)';
                    ctx.lineWidth = 1.1;
                    c.edges.forEach(([a, b]) => {
                        if (!proj[a].visible && !proj[b].visible) return;
                        ctx.beginPath();
                        ctx.moveTo(cx + proj[a].x * R, cy + proj[a].y * R);
                        ctx.lineTo(cx + proj[b].x * R, cy + proj[b].y * R);
                        ctx.stroke();
                    });
                }

                let sumX = 0, sumY = 0, visCount = 0;
                c.stars.forEach((st, idx) => {
                    const p = proj[idx];
                    if (!p.visible) return;
                    const px = cx + p.x * R;
                    const py = cy + p.y * R;
                    sumX += px; sumY += py; visCount++;

                    const mag = st[2];
                    const rad = Math.max(1.4, 3.6 - mag * 0.55);
                    if (mag < 2.2) {
                        const glow = ctx.createRadialGradient(px, py, 0, px, py, rad * 3.8);
                        glow.addColorStop(0, 'rgba(255, 244, 214, 0.72)');
                        glow.addColorStop(1, 'rgba(255, 244, 214, 0)');
                        ctx.fillStyle = glow;
                        ctx.beginPath();
                        ctx.arc(px, py, rad * 3.8, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.fillStyle = '#fffaf0';
                    ctx.beginPath();
                    ctx.arc(px, py, rad, 0, Math.PI * 2);
                    ctx.fill();
                });

                if (showLabels && visCount >= 3) {
                    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
                    ctx.fillStyle = 'rgba(246, 211, 136, 0.80)';
                    ctx.textAlign = 'center';
                    ctx.fillText(c.name, sumX / visCount, sumY / visCount - 8);
                }
            });

            ctx.restore();

            // Outer golden ring & cardinal points
            ctx.strokeStyle = 'rgba(246, 211, 136, 0.58)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = 'rgba(246, 211, 136, 0.22)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(cx, cy, R + 6, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = 'rgba(246, 211, 136, 0.85)';
            ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('K', cx, cy - R - 13);
            ctx.fillText('G', cx, cy + R + 13);
            ctx.fillText('D', cx + R + 13, cy);
            ctx.fillText('B', cx - R - 13, cy);
        }

        function renderInteractive(canvas, opts) {
            if (!canvas) return;
            const parentW = canvas.parentElement ? canvas.parentElement.clientWidth : 300;
            const size = Math.min(310, Math.max(236, parentW - 8));
            const res = fitCanvas(canvas, size, size);
            drawSkyDome(res.ctx, size / 2, size / 2, size / 2 - 22, opts || {});
        }

        function exportPoster(opts) {
            return new Promise((resolve, reject) => {
                const c = document.createElement('canvas');
                c.width = 1080; c.height = 1350;
                const ctx = c.getContext('2d');

                const bg = ctx.createLinearGradient(0, 0, 1080, 1350);
                bg.addColorStop(0, '#070a18');
                bg.addColorStop(0.5, '#12132d');
                bg.addColorStop(1, '#1a0f29');
                ctx.fillStyle = bg;
                ctx.fillRect(0, 0, 1080, 1350);

                // Double fine-line gold frame
                ctx.strokeStyle = 'rgba(246, 211, 136, 0.45)';
                ctx.lineWidth = 3;
                ctx.strokeRect(52, 52, 976, 1246);
                ctx.lineWidth = 1;
                ctx.strokeRect(68, 68, 944, 1214);

                ctx.textAlign = 'center';
                ctx.fillStyle = 'rgba(246, 211, 136, 0.85)';
                ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText('✦  ETHEREAL  •  GÖKYÜZÜ HARİTASI  ✦', 540, 132);

                drawSkyDome(ctx, 540, 560, 360, Object.assign({}, opts, { showLines: opts.showLines !== false, showLabels: false }));

                const moon = computeMoonPhase(opts.date);
                ctx.fillStyle = '#fffaf0';
                ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
                ctx.fillText('Yıldızlar O Gece Bizim İçin Böyle Dizilmişti', 540, 1020);

                ctx.fillStyle = '#f6d388';
                ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
                ctx.fillText(opts.names || 'Sen & Ben', 540, 1100);

                ctx.fillStyle = 'rgba(255, 250, 240, 0.72)';
                ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
                ctx.fillText(opts.dateLabel || '', 540, 1158);

                ctx.fillStyle = 'rgba(246, 211, 136, 0.78)';
                ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                ctx.fillText(`${moon.emoji}  ${moon.phaseName}  •  %${moon.illuminationPct} Aydınlık  •  41.0°K 29.0°D`, 540, 1212);

                c.toBlob(blob => {
                    if (!blob) return reject(new Error('Poster oluşturulamadı.'));
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `ethereal-yildiz-haritasi.png`;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1500);
                    resolve();
                }, 'image/png');
            });
        }

        return {
            computeMoonPhase,
            computeGMST,
            projectStar,
            drawSkyDome,
            renderInteractive,
            exportPoster
        };
    })();

    // ---------------------------------------------------------
    // 7. Celebration Confetti & Floating Hearts
    // ---------------------------------------------------------
    function spawnFloatingHearts(count) {
        if (reducedMotion) return;
        const emojis = ['❤️', '💕', '💖', '🌸', '✨'];
        const total = Math.min(20, count || 8);
        for (let i = 0; i < total; i++) {
            const h = document.createElement('div');
            h.className = 'floating-heart';
            h.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            h.style.left = (8 + Math.random() * 84) + 'vw';
            h.style.fontSize = (18 + Math.random() * 18) + 'px';
            h.style.setProperty('--dur', (2.1 + Math.random() * 1.4) + 's');
            document.body.appendChild(h);
            setTimeout(() => h.remove(), 3800);
        }
    }

    function burstConfetti(originX, originY, countOverride) {
        if (reducedMotion) return;
        const cx = typeof originX === 'number' ? originX : root.innerWidth / 2;
        const cy = typeof originY === 'number' ? originY : root.innerHeight / 2;
        const colors = ['#e05383', '#f472b6', '#fbbf24', '#a78bfa', '#34d399', '#fff1f2'];
        const count = Math.min(60, countOverride || 26);
        for (let i = 0; i < count; i++) {
            const el = document.createElement('span');
            el.className = 'confetti-bit';
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
            const dist = 60 + Math.random() * (count > 30 ? 220 : 130);
            el.style.left = cx + 'px';
            el.style.top = cy + 'px';
            el.style.background = colors[i % colors.length];
            el.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
            el.style.setProperty('--dy', Math.sin(angle) * dist - 40 + 'px');
            el.style.setProperty('--rot', (Math.random() * 540 - 270) + 'deg');
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 950);
        }
    }

    Ethereal.Astronomy = Astronomy;
    Ethereal.FX = {
        AuraCanvas,
        AudioVisualizer,
        DateWheel,
        mountScratchCard,
        renderShareCard,
        exportPolaroidPng,
        spawnFloatingHearts,
        burstConfetti
    };
})(window);
