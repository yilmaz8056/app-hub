/* ============================================================
   ETHEREAL v6.0 — Signature Couture Interactive Engines
   1. LivingOrb      (Interactive hero constellation canvas)
   2. DualTouchSync  (Two-finger / hold fusion heartbeat ritual)
   3. GiftLinkCodec  (Zero-backend #gift= UTF-8 URL codec)
   4. EnvelopeTheater (3D wax-sealed linen envelope opener)
   5. NightRitualMode (Guided 4-4-6 breathing sanctuary)
   ============================================================ */
(function (root) {
    'use strict';

    const Ethereal = (root.Ethereal = root.Ethereal || {});
    const reducedMotion = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const esc = () => Ethereal.escapeHtml || ((s) => String(s || ''));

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
        return { ctx, w, h };
    }

    // ---------------------------------------------------------
    // 1. LivingOrb — Interactive Hero Constellation Sanctuary
    // ---------------------------------------------------------
    const LivingOrb = (function () {
        let canvas = null, ctx = null, w = 320, h = 166;
        let rafId = null, paused = false, time = 0;
        let stats = { memories: 0, wishesDone: 0, letters: 0 };
        let ribbon = [];
        let ripples = [];
        let dragActive = false;
        let lastHarpTs = 0;
        let harpIdx = 0;

        function resize() {
            if (!canvas) return;
            const pw = canvas.parentElement ? canvas.parentElement.clientWidth : 340;
            const res = fitCanvas(canvas, Math.max(240, pw - 2), 162);
            ctx = res.ctx; w = res.w; h = res.h;
            if (reducedMotion) drawFrame();
        }

        function paletteForAura() {
            const a = (document.body && document.body.getAttribute('data-aura')) || 'noir';
            if (a === 'rose') return { p1: '#b83b64', p2: '#b88b4a', core: '#e46690', ring: 'rgba(184, 139, 74, 0.28)', line: 'rgba(184, 59, 100, 0.22)' };
            if (a === 'beach') return { p1: '#e06d44', p2: '#0ea5e9', core: '#f59e0b', ring: 'rgba(224, 109, 68, 0.26)', line: 'rgba(224, 109, 68, 0.20)' };
            if (a === 'aurora') return { p1: '#34d399', p2: '#a78bfa', core: '#6ee7b7', ring: 'rgba(52, 211, 153, 0.28)', line: 'rgba(167, 139, 250, 0.25)' };
            if (a === 'paris') return { p1: '#fbbf24', p2: '#f472b6', core: '#fde68a', ring: 'rgba(251, 191, 36, 0.26)', line: 'rgba(244, 114, 182, 0.22)' };
            if (a === 'stars') return { p1: '#f472b6', p2: '#fde68a', core: '#fbcfe8', ring: 'rgba(244, 114, 182, 0.28)', line: 'rgba(253, 230, 138, 0.22)' };
            return { p1: '#e2b478', p2: '#e46690', core: '#f7d9aa', ring: 'rgba(226, 180, 120, 0.30)', line: 'rgba(228, 102, 144, 0.25)' }; // noir
        }

        function drawFrame() {
            if (!ctx) return;
            time += 0.016;
            const pal = paletteForAura();
            const cx = w / 2, cy = h / 2;
            ctx.clearRect(0, 0, w, h);

            // Soft central aura glow
            const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 92);
            glow.addColorStop(0, pal.ring);
            glow.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = glow;
            ctx.beginPath(); ctx.arc(cx, cy, 92, 0, Math.PI * 2); ctx.fill();

            // Fine inclined double orbital ellipses
            ctx.strokeStyle = pal.ring;
            ctx.lineWidth = 1;
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.16);
            ctx.beginPath(); ctx.ellipse(0, 0, 112, 42, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();

            ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.22);
            ctx.setLineDash([4, 7]);
            ctx.beginPath(); ctx.ellipse(0, 0, 88, 30, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();

            // Dynamic relationship satellite blooms (memories, realized wishes, letters)
            const totalSats = Math.min(20, Math.max(5, 4 + stats.memories + stats.wishesDone + stats.letters));
            for (let i = 0; i < totalSats; i++) {
                const ang = time * (0.22 + (i % 3) * 0.06) + (i / totalSats) * Math.PI * 2;
                const rx = 64 + (i % 4) * 18;
                const ry = 24 + (i % 3) * 12;
                const sx = cx + Math.cos(ang) * rx;
                const sy = cy + Math.sin(ang) * ry;
                ctx.globalAlpha = 0.38 + 0.35 * Math.sin(time * 2 + i);
                ctx.fillStyle = i < stats.memories ? '#fff5f7' : (i < stats.memories + stats.wishesDone ? '#fde68a' : '#d8b4fe');
                ctx.beginPath();
                ctx.arc(sx, sy, (i % 3 === 0 ? 2.4 : 1.5), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Twin intertwined partner orbs
            const a1 = time * 0.78;
            const a2 = a1 + Math.PI;
            const o1x = cx + Math.cos(a1) * 76;
            const o1y = cy + Math.sin(a1) * 29;
            const o2x = cx + Math.cos(a2) * 76;
            const o2y = cy + Math.sin(a2) * 29;

            // Connecting silky arc
            ctx.strokeStyle = pal.line;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(o1x, o1y);
            ctx.quadraticCurveTo(cx, cy + Math.sin(time * 1.4) * 18, o2x, o2y);
            ctx.stroke();

            // Partner stars
            [[o1x, o1y, pal.p1], [o2x, o2y, pal.p2]].forEach(([ox, oy, col]) => {
                const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, 20);
                og.addColorStop(0, col);
                og.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = og;
                ctx.beginPath(); ctx.arc(ox, oy, 20, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fffaf0';
                ctx.beginPath(); ctx.arc(ox, oy, 4.2, 0, Math.PI * 2); ctx.fill();
            });

            // Central breathing luminous heart-star core
            const beat = 1 + Math.sin(time * 2.5) * 0.10;
            const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24 * beat);
            cg.addColorStop(0, '#fffaf2');
            cg.addColorStop(0.42, pal.core);
            cg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = cg;
            ctx.beginPath(); ctx.arc(cx, cy, 24 * beat, 0, Math.PI * 2); ctx.fill();

            // Crisp 4-point celestial star spark inside core
            ctx.fillStyle = '#fffdf8';
            ctx.save(); ctx.translate(cx, cy); ctx.scale(beat, beat);
            ctx.beginPath();
            ctx.moveTo(0, -10); ctx.lineTo(2.4, -2.4); ctx.lineTo(10, 0);
            ctx.lineTo(2.4, 2.4); ctx.lineTo(0, 10); ctx.lineTo(-2.4, 2.4);
            ctx.lineTo(-10, 0); ctx.lineTo(-2.4, -2.4);
            ctx.closePath(); ctx.fill();
            ctx.restore();

            // Interactive stardust ripples
            ripples = ripples.filter(r => r.life > 0);
            ripples.forEach(r => {
                r.radius += 2.2;
                r.life -= 0.025;
                ctx.strokeStyle = pal.core;
                ctx.globalAlpha = Math.max(0, r.life * 0.65);
                ctx.lineWidth = 1.6;
                ctx.beginPath(); ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2); ctx.stroke();
            });
            ctx.globalAlpha = 1;

            // Interactive drag stardust ribbon
            ribbon = ribbon.filter(p => p.life > 0);
            for (let i = 0; i < ribbon.length; i++) {
                const p = ribbon[i];
                p.life -= 0.026;
                p.y -= 0.25;
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = i % 2 === 0 ? pal.p1 : pal.p2;
                ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.6, p.r * p.life), 0, Math.PI * 2); ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        function loop() {
            if (paused || document.hidden || reducedMotion) { rafId = null; return; }
            drawFrame();
            rafId = requestAnimationFrame(loop);
        }

        function start() {
            if (!canvas || paused || document.hidden || reducedMotion || rafId) return;
            rafId = requestAnimationFrame(loop);
        }

        function init(canvasEl, initialStats) {
            canvas = canvasEl;
            if (!canvas) return;
            stats = Object.assign(stats, initialStats || {});
            resize();

            const spawnAt = (ev, playSound) => {
                const rect = canvas.getBoundingClientRect();
                const x = ev.clientX - rect.left;
                const y = ev.clientY - rect.top;
                for (let i = 0; i < 3; i++) {
                    ribbon.push({
                        x: x + (Math.random() - 0.5) * 10,
                        y: y + (Math.random() - 0.5) * 10,
                        r: 2 + Math.random() * 2.5,
                        life: 0.95
                    });
                }
                if (playSound && Ethereal.Audio && Date.now() - lastHarpTs > 220) {
                    lastHarpTs = Date.now();
                    Ethereal.Audio.playHarpNote(harpIdx++);
                }
            };

            canvas.addEventListener('pointerdown', (e) => {
                dragActive = true;
                const rect = canvas.getBoundingClientRect();
                ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, radius: 8, life: 1 });
                spawnAt(e, true);
            });
            canvas.addEventListener('pointermove', (e) => {
                if (!dragActive && e.pointerType === 'touch') return;
                spawnAt(e, dragActive);
            });
            const end = () => { dragActive = false; };
            canvas.addEventListener('pointerup', end);
            canvas.addEventListener('pointercancel', end);
            canvas.addEventListener('pointerleave', end);

            root.addEventListener('resize', resize);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
                else start();
            });
            start();
        }

        return {
            init,
            setStats(next) { stats = Object.assign(stats, next || {}); },
            setPaused(isPaused) {
                paused = Boolean(isPaused);
                if (paused && rafId) { cancelAnimationFrame(rafId); rafId = null; }
                else if (!paused) start();
            },
            redraw: resize
        };
    })();

    // ---------------------------------------------------------
    // 2. DualTouchSync — Multi-Touch Energy Bond & Heartbeat
    // ---------------------------------------------------------
    const DualTouchSync = (function () {
        let canvas = null, ctx = null, w = 320, h = 166;
        let rafId = null;
        let pointers = new Map();
        let sparks = [];
        let pulseWave = 0;
        let charge = 0;
        let downTs = 0;
        let holdStart = 0;
        let beatTimer = null;
        let fired = false;
        let partnerPos = null;
        let callbacks = {};

        function resize() {
            if (!canvas) return;
            const pw = canvas.parentElement ? canvas.parentElement.clientWidth : 320;
            const res = fitCanvas(canvas, Math.max(240, pw), 168);
            ctx = res.ctx; w = res.w; h = res.h;
            draw();
        }

        function spawnSparks(x, y, count, color) {
            for (let i = 0; i < count; i++) {
                const a = Math.random() * Math.PI * 2;
                const sp = 0.8 + Math.random() * 2.4;
                sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, col: color });
            }
        }

        function draw() {
            if (!ctx) return;
            ctx.clearRect(0, 0, w, h);
            const cx = w / 2, cy = h / 2;

            // Background velvet ring grid
            ctx.strokeStyle = 'rgba(226, 180, 120, 0.14)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.stroke();

            // Active pulse ripple
            if (pulseWave > 0.01) {
                pulseWave *= 0.94;
                ctx.strokeStyle = `rgba(228, 102, 144, ${pulseWave * 0.7})`;
                ctx.lineWidth = 2.4;
                ctx.beginPath(); ctx.arc(cx, cy, 32 + (1 - pulseWave) * 72, 0, Math.PI * 2); ctx.stroke();
            }

            const pts = Array.from(pointers.values());
            const active = pts.length > 0;

            if (active && !fired) {
                charge = Math.min(1, (performance.now() - holdStart) / 2200);
                // Determine point A & point B (real 2-finger OR virtual gliding partner orb)
                const a = pts[0];
                let b;
                if (pts.length >= 2) {
                    b = pts[1];
                } else {
                    const targetX = cx + (cx - a.x) * 0.45;
                    const targetY = cy + (cy - a.y) * 0.45;
                    if (!partnerPos) partnerPos = { x: w - a.x, y: h - a.y };
                    partnerPos.x += (targetX - partnerPos.x) * 0.08;
                    partnerPos.y += (targetY - partnerPos.y) * 0.08;
                    b = partnerPos;
                }

                // Glowing plasma bond connecting the two fingertips
                const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                grad.addColorStop(0, '#f472b6');
                grad.addColorStop(0.5, '#fde68a');
                grad.addColorStop(1, '#e2b478');
                ctx.strokeStyle = grad;
                ctx.lineWidth = 2 + charge * 4;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.quadraticCurveTo(cx, cy + Math.sin(performance.now() * 0.015) * (10 - charge * 7), b.x, b.y);
                ctx.stroke();

                // Two glowing fingertip orbs
                [[a.x, a.y, '#f472b6'], [b.x, b.y, '#e2b478']].forEach(([px, py, col]) => {
                    const og = ctx.createRadialGradient(px, py, 0, px, py, 26 + charge * 18);
                    og.addColorStop(0, '#fffaf2');
                    og.addColorStop(0.35, col);
                    og.addColorStop(1, 'rgba(0,0,0,0)');
                    ctx.fillStyle = og;
                    ctx.beginPath(); ctx.arc(px, py, 26 + charge * 18, 0, Math.PI * 2); ctx.fill();
                });

                if (Math.random() > 0.35) {
                    const mx = (a.x + b.x) / 2;
                    const my = (a.y + b.y) / 2;
                    spawnSparks(mx, my, 1, Math.random() > 0.5 ? '#fde68a' : '#f9a8d4');
                }

                // Outer charge arc around center
                ctx.strokeStyle = '#fde68a';
                ctx.lineWidth = 3.5;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(cx, cy, 48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
                ctx.stroke();

                if (charge >= 1) {
                    fired = true;
                    const isTwoFinger = pts.length >= 2;
                    const rect = canvas.getBoundingClientRect();
                    spawnSparks(cx, cy, 28, '#fde68a');
                    if (typeof callbacks.onFusion === 'function') {
                        callbacks.onFusion({
                            twoFinger: isTwoFinger,
                            screenX: rect.left + cx,
                            screenY: rect.top + cy
                        });
                    }
                    pointers.clear();
                    clearInterval(beatTimer); beatTimer = null;
                    partnerPos = null;
                }
            } else {
                // Idle gentle breathing heart core
                const s = 1 + Math.sin(performance.now() * 0.0032) * 0.08;
                const hg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 42 * s);
                hg.addColorStop(0, 'rgba(244, 114, 182, 0.55)');
                hg.addColorStop(0.6, 'rgba(226, 180, 120, 0.16)');
                hg.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = hg;
                ctx.beginPath(); ctx.arc(cx, cy, 42 * s, 0, Math.PI * 2); ctx.fill();

                ctx.font = `${Math.round(30 * s)}px sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('❤️', cx, cy + 1);
            }

            // Update sparks
            sparks = sparks.filter(s => s.life > 0);
            sparks.forEach(s => {
                s.x += s.vx; s.y += s.vy; s.life -= 0.03;
                ctx.globalAlpha = Math.max(0, s.life);
                ctx.fillStyle = s.col;
                ctx.beginPath(); ctx.arc(s.x, s.y, 2.2 * s.life, 0, Math.PI * 2); ctx.fill();
            });
            ctx.globalAlpha = 1;

            if (active || sparks.length > 0 || pulseWave > 0.02) {
                rafId = requestAnimationFrame(draw);
            } else {
                rafId = null;
            }
        }

        let paused = false;

        function ensureLoop() {
            if (!rafId && !paused && !document.hidden) rafId = requestAnimationFrame(draw);
        }

        function init(canvasEl, cbs) {
            canvas = canvasEl;
            callbacks = cbs || {};
            if (!canvas) return;
            resize();

            const getPt = (e) => {
                const r = canvas.getBoundingClientRect();
                return { x: e.clientX - r.left, y: e.clientY - r.top };
            };

            canvas.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
                const wasEmpty = pointers.size === 0;
                pointers.set(e.pointerId, getPt(e));
                if (wasEmpty) {
                    fired = false;
                    charge = 0;
                    downTs = performance.now();
                    holdStart = downTs;
                    pulseWave = 1;
                    if (typeof callbacks.onTapBeat === 'function') callbacks.onTapBeat();
                    clearInterval(beatTimer);
                    beatTimer = setInterval(() => {
                        if (pointers.size > 0 && !fired && Ethereal.Audio) {
                            Ethereal.Audio.playHeartbeat(0.35 + charge * 0.4);
                        }
                    }, 620);
                }
                ensureLoop();
            });
            canvas.addEventListener('pointermove', (e) => {
                if (pointers.has(e.pointerId)) {
                    pointers.set(e.pointerId, getPt(e));
                    ensureLoop();
                }
            });
            const release = (e) => {
                pointers.delete(e.pointerId);
                if (pointers.size === 0) {
                    clearInterval(beatTimer); beatTimer = null;
                    partnerPos = null;
                    charge = 0;
                    ensureLoop();
                }
            };
            canvas.addEventListener('pointerup', release);
            canvas.addEventListener('pointercancel', release);
            canvas.addEventListener('lostpointercapture', release);
            root.addEventListener('resize', resize);
        }

        return {
            init,
            redraw: resize,
            setPaused(isPaused) {
                paused = Boolean(isPaused);
                if (paused && rafId) { cancelAnimationFrame(rafId); rafId = null; }
                else if (!paused) draw();
            }
        };
    })();

    // ---------------------------------------------------------
    // 3. GiftLinkCodec — Zero-Backend #gift= URL Encoder/Decoder
    // ---------------------------------------------------------
    const GiftLinkCodec = (function () {
        function bytesToBase64Url(bytes) {
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
        function base64UrlToBytes(str) {
            let b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
            while (b64.length % 4) b64 += '=';
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return bytes;
        }
        function strToUtf8(str) {
            if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
            const encoded = unescape(encodeURIComponent(str));
            const arr = new Uint8Array(encoded.length);
            for (let i = 0; i < encoded.length; i++) arr[i] = encoded.charCodeAt(i);
            return arr;
        }
        function utf8ToStr(bytes) {
            if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
            let bin = '';
            for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
            return decodeURIComponent(escape(bin));
        }

        function encodeGift(raw) {
            const mel = typeof raw.melody === 'string' && /^[0-9a-f]{16}$/i.test(raw.melody.trim())
                ? raw.melody.trim().toLowerCase()
                : '';
            const safe = {
                v: 1,
                from: String(raw.from || '').trim().slice(0, 32),
                title: String(raw.title || 'Sana Özel Bir Mektup').trim().slice(0, 80),
                msg: String(raw.msg || '').trim().slice(0, 1200),
                seal: String(raw.seal || 'rose').slice(0, 16),
                aura: String(raw.aura || 'noir').slice(0, 16),
                couponTitle: String(raw.couponTitle || '').trim().slice(0, 50)
            };
            if (mel) safe.melody = mel;
            const json = JSON.stringify(safe);
            return bytesToBase64Url(strToUtf8(json));
        }

        function decodeGift(hashOrToken) {
            try {
                const raw = String(hashOrToken || '').trim();
                const token = raw.startsWith('#gift=') ? raw.slice(6) : raw.replace(/^gift=/, '');
                if (!token || token.length > 4000) return null;
                const json = utf8ToStr(base64UrlToBytes(token));
                const obj = JSON.parse(json);
                if (!obj || typeof obj !== 'object' || !obj.msg) return null;
                const mel = typeof obj.melody === 'string' && /^[0-9a-f]{16}$/i.test(obj.melody.trim())
                    ? obj.melody.trim().toLowerCase()
                    : '';
                return {
                    v: 1,
                    from: String(obj.from || 'Aşkın').slice(0, 32),
                    title: String(obj.title || 'Sana Özel Bir Mektup').slice(0, 80),
                    msg: String(obj.msg || '').slice(0, 1200),
                    seal: String(obj.seal || 'rose').slice(0, 16),
                    aura: String(obj.aura || 'noir').slice(0, 16),
                    couponTitle: String(obj.couponTitle || '').slice(0, 50),
                    melody: mel
                };
            } catch (e) {
                return null;
            }
        }

        function buildShareUrl(payload) {
            const token = encodeGift(payload);
            if (typeof location !== 'undefined' && location.href) {
                const base = location.href.split('#')[0];
                return `${base}#gift=${token}`;
            }
            return `#gift=${token}`;
        }

        return { encodeGift, decodeGift, buildShareUrl };
    })();

    // ---------------------------------------------------------
    // 4. EnvelopeTheater — 3D Wax-Sealed Linen Envelope Opener
    // ---------------------------------------------------------
    const EnvelopeTheater = (function () {
        let currentOpts = null;

        function close() {
            const ov = document.getElementById('envelope-overlay');
            if (ov) ov.classList.add('hidden');
            if (Ethereal.Studio && Ethereal.Studio.MelodyBox) {
                Ethereal.Studio.MelodyBox.stop();
            }
            currentOpts = null;
        }

        function exportLetterPng(opts) {
            const c = document.createElement('canvas');
            c.width = 1080; c.height = 1350;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#faf5ec';
            ctx.fillRect(0, 0, 1080, 1350);

            ctx.strokeStyle = 'rgba(184, 139, 74, 0.45)';
            ctx.lineWidth = 3;
            ctx.strokeRect(56, 56, 968, 1238);
            ctx.lineWidth = 1;
            ctx.strokeRect(72, 72, 936, 1206);

            ctx.textAlign = 'center';
            ctx.fillStyle = '#b88b4a';
            ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
            ctx.fillText('✦  ETHEREAL  •  ÖZEL MEKTUP  ✦', 540, 152);

            ctx.fillStyle = '#2b1b24';
            ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
            ctx.fillText((opts.title || 'Sana Özel').slice(0, 36), 540, 260);

            ctx.fillStyle = 'rgba(43, 27, 36, 0.56)';
            ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(opts.dateLabel || '', 540, 314);

            // Wrap letter paragraphs cleanly preserving explicit newlines
            ctx.fillStyle = '#2b1b24';
            ctx.font = 'italic 500 40px "Cormorant Garamond", Georgia, serif';
            const paragraphs = String(opts.content || '').split(/\r?\n/);
            const lines = [];
            paragraphs.forEach(p => {
                const trimmed = p.trim();
                if (!trimmed) { lines.push(''); return; }
                const words = trimmed.split(/\s+/);
                let line = '';
                words.forEach(w => {
                    const test = line ? line + ' ' + w : w;
                    if (ctx.measureText(test).width > 820 && line) { lines.push(line); line = w; }
                    else line = test;
                });
                if (line) lines.push(line);
            });
            const drawLines = lines.slice(0, 13);
            let y = 430;
            drawLines.forEach(ln => {
                if (ln) ctx.fillText(ln, 540, y);
                y += ln ? 54 : 30;
            });

            if (opts.from) {
                ctx.fillStyle = '#b83b64';
                ctx.font = '700 56px "Caveat", cursive';
                ctx.fillText(`— ${opts.from}`, 540, 1185);
            }

            c.toBlob(blob => {
                if (!blob) return;
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'ethereal-ozel-mektup.png';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1500);
            }, 'image/png');
        }

        function open(opts) {
            currentOpts = opts || {};
            const ov = document.getElementById('envelope-overlay');
            const stage = document.getElementById('envelope-stage');
            if (!ov || !stage) return;

            const sealEmoji = opts.sealEmoji || '💌';
            const couponHtml = opts.couponTitle
                ? `<div class="env-coupon-pill">🎁 Sürpriz Kupon: ${esc()(opts.couponTitle)}</div>`
                : '';
            const saveBtnHtml = typeof opts.onSave === 'function'
                ? `<button type="button" class="liquid-btn flex-1" id="env-save-gift-btn"><i class="fa-solid fa-bookmark"></i> Kaydet</button>`
                : '';

            stage.innerHTML = `
                <div class="env-wrap" id="env-wrap">
                    <div class="env-back"></div>
                    <div class="env-letter-sheet" id="env-letter-sheet">
                        <span class="env-l-kicker">${esc()(opts.dateLabel || 'Özel Mektup')}</span>
                        <h3 class="env-l-title">${esc()(opts.title || 'Sana Özel')}</h3>
                        <div class="env-l-body">${esc()(opts.content || '')}</div>
                        ${couponHtml}
                        ${opts.from ? `<p class="env-l-sign">— ${esc()(opts.from)}</p>` : ''}
                        <div class="env-l-actions">
                            ${saveBtnHtml}
                            <button type="button" class="liquid-btn soft flex-1" id="env-dl-png-btn"><i class="fa-solid fa-download"></i> PNG İndir</button>
                        </div>
                    </div>
                    <div class="env-front-pocket"></div>
                    <div class="env-flap"></div>
                    <button type="button" class="env-seal-btn" id="env-seal-btn" aria-label="Mührü kır ve mektubu aç">
                        <span>${sealEmoji}</span>
                    </button>
                    <p class="env-tap-hint" id="env-tap-hint">Mührü kırmak için dokun ✨</p>
                </div>
            `;

            ov.classList.remove('hidden');

            const sealBtn = document.getElementById('env-seal-btn');
            const wrap = document.getElementById('env-wrap');
            const hint = document.getElementById('env-tap-hint');
            let opened = false;

            sealBtn.onclick = () => {
                if (opened) return;
                opened = true;
                if (Ethereal.Audio) Ethereal.Audio.playWaxBreak();
                sealBtn.classList.add('cracked');
                hint.style.opacity = '0';
                setTimeout(() => {
                    wrap.classList.add('flap-open');
                    if (Ethereal.Audio) Ethereal.Audio.playPaperSlide();
                }, 260);
                setTimeout(() => {
                    wrap.classList.add('letter-out');
                    if (Ethereal.FX) Ethereal.FX.burstConfetti();
                    if (opts.melody && Ethereal.Studio && Ethereal.Studio.MelodyBox) {
                        Ethereal.Studio.MelodyBox.playHex(opts.melody, 400);
                    }
                    if (typeof opts.onOpened === 'function') opts.onOpened();
                }, 620);
            };

            const dlBtn = document.getElementById('env-dl-png-btn');
            if (dlBtn) dlBtn.onclick = () => exportLetterPng(currentOpts);

            const saveBtn = document.getElementById('env-save-gift-btn');
            if (saveBtn && typeof opts.onSave === 'function') {
                saveBtn.onclick = () => {
                    opts.onSave();
                    saveBtn.disabled = true;
                    saveBtn.innerHTML = '<i class="fa-solid fa-check"></i> Kaydedildi';
                };
            }
        }

        return { open, close };
    })();

    // ---------------------------------------------------------
    // 5. NightRitualMode — Guided 4-4-6 Breathing Sanctuary
    // ---------------------------------------------------------
    const NightRitualMode = (function () {
        let canvas = null, ctx = null, w = 360, h = 640;
        let rafId = null, phaseTimer = null, whisperIdx = 0;
        let active = false, startTs = 0, ripples = [];
        let lastPhase = '';

        function resize() {
            if (!canvas) return;
            const res = fitCanvas(canvas, root.innerWidth, root.innerHeight);
            ctx = res.ctx; w = res.w; h = res.h;
        }

        function draw() {
            if (!active || !ctx) return;
            const elapsed = (performance.now() - startTs) / 1000;
            const cycle = elapsed % 14; // 4s inhale, 4s hold, 6s exhale
            let phase = 'inhale', label = 'Nefes Al', scale = 1;
            if (cycle < 4) {
                phase = 'inhale'; label = 'Derin Nefes Al';
                scale = 0.72 + (cycle / 4) * 0.56;
            } else if (cycle < 8) {
                phase = 'hold'; label = 'Sakince Tut';
                scale = 1.28;
            } else {
                phase = 'exhale'; label = 'Yavaşça Bırak';
                scale = 1.28 - ((cycle - 8) / 6) * 0.56;
            }

            if (phase !== lastPhase) {
                lastPhase = phase;
                const phaseEl = document.getElementById('ritual-phase-label');
                if (phaseEl) phaseEl.textContent = label;
                if (phase === 'inhale') {
                    const whispers = (Ethereal.CONTENT && Ethereal.CONTENT.ritualWhispers) || [];
                    const wEl = document.getElementById('ritual-whisper-text');
                    if (wEl && whispers.length) {
                        wEl.textContent = whispers[whisperIdx % whispers.length];
                        whisperIdx++;
                    }
                    if (Ethereal.Audio) Ethereal.Audio.playBreathCue('inhale');
                } else if (phase === 'exhale') {
                    if (Ethereal.Audio) Ethereal.Audio.playBreathCue('exhale');
                }
            }

            ctx.clearRect(0, 0, w, h);
            const cx = w / 2, cy = h * 0.44;
            const r = 90 * scale;

            const outer = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.1);
            outer.addColorStop(0, 'rgba(246, 211, 136, 0.34)');
            outer.addColorStop(0.45, 'rgba(228, 102, 144, 0.22)');
            outer.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = outer;
            ctx.beginPath(); ctx.arc(cx, cy, r * 2.1, 0, Math.PI * 2); ctx.fill();

            ctx.strokeStyle = 'rgba(255, 240, 215, 0.42)';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

            const core = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 0.72);
            core.addColorStop(0, 'rgba(255, 250, 242, 0.75)');
            core.addColorStop(0.6, 'rgba(228, 102, 144, 0.35)');
            core.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = core;
            ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2); ctx.fill();

            // Gentle touch starlight ripples
            ripples = ripples.filter(rp => rp.life > 0);
            ripples.forEach(rp => {
                rp.rad += 2.6; rp.life -= 0.018;
                ctx.strokeStyle = 'rgba(246, 211, 136, 0.7)';
                ctx.globalAlpha = Math.max(0, rp.life);
                ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2); ctx.stroke();
            });
            ctx.globalAlpha = 1;

            rafId = requestAnimationFrame(draw);
        }

        function open(onOpenDone) {
            const ov = document.getElementById('ritual-overlay');
            canvas = document.getElementById('ritual-canvas');
            if (!ov || !canvas) return;
            ov.classList.remove('hidden');
            active = true;
            lastPhase = '';
            startTs = performance.now();
            resize();

            canvas.onclick = (e) => {
                ripples.push({ x: e.clientX, y: e.clientY, rad: 8, life: 0.9 });
                if (Ethereal.Audio) Ethereal.Audio.playHarpNote(Math.floor(Math.random() * 8));
            };

            root.addEventListener('resize', resize);
            if (typeof onOpenDone === 'function') onOpenDone();
            if (!rafId) draw();
        }

        function close() {
            active = false;
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            clearInterval(phaseTimer); phaseTimer = null;
            root.removeEventListener('resize', resize);
            const ov = document.getElementById('ritual-overlay');
            if (ov) ov.classList.add('hidden');
        }

        return { open, close };
    })();

    Ethereal.Magic = {
        LivingOrb,
        DualTouchSync,
        GiftLinkCodec,
        EnvelopeTheater,
        NightRitualMode
    };
})(window);
