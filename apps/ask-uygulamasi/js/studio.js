/* ============================================================
   ETHEREAL v7.0 — Living Sanctuary Studio Module
   1. LivingGarden  (Interactive procedural watercolor garden)
   2. VoiceRecorder (Client-side MediaRecorder + live waveform)
   3. MelodyBox     (8x8 pentatonic celestial music box + codec)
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
        return { ctx, w, h };
    }

    // ---------------------------------------------------------
    // 1. LivingGarden — Procedural Watercolor Botanical Garden
    // ---------------------------------------------------------
    const LivingGarden = (function () {
        let canvas = null, ctx = null, w = 340, h = 230;
        let items = []; // { type: 'rose'|'lotus'|'lavender'|'blossom'|'rare', label, sub }
        let flowers = [];
        let drops = [];
        let fireflies = [];
        let streak = 0;
        let rafId = null;
        let paused = false;
        let time = 0;
        let swell = 0;
        let onSelect = null;

        const bloomColors = {
            rose:     ['#e46690', '#f9a8c9', '#be3465'],
            lotus:    ['#f0cf99', '#ffe8bd', '#c89452'],
            lavender: ['#a78bfa', '#ddd6fe', '#6d28d9'],
            blossom:  ['#fbcfe8', '#fff1f2', '#f472b6'],
            rare:     ['#6ee7b7', '#fde68a', '#e46690']
        };

        function seeded(i) {
            const x = Math.sin((i + 1) * 91.345) * 47453.5453;
            return x - Math.floor(x);
        }

        function layoutFlowers() {
            flowers = [];
            const max = Math.min(28, items.length);
            for (let i = 0; i < max; i++) {
                const it = items[i];
                const slotX = max === 1 ? 0.5 : 0.08 + ((i + 0.5) / max) * 0.84;
                const jitterX = (seeded(i * 3) - 0.5) * 0.05;
                const x = Math.max(0.06, Math.min(0.94, slotX + jitterX)) * w;
                const stemH = 54 + seeded(i * 7 + 1) * 76 + (it.type === 'rare' ? 18 : 0);
                flowers.push({
                    x,
                    baseY: h - 22 - seeded(i * 5) * 14,
                    stemH,
                    size: 10 + seeded(i * 11) * 6 + (it.type === 'rare' ? 4 : 0),
                    phase: seeded(i * 13) * Math.PI * 2,
                    type: it.type || 'blossom',
                    label: it.label || '',
                    sub: it.sub || '',
                    headX: x,
                    headY: h - 22 - stemH
                });
            }
            fireflies = [];
            const fCount = Math.min(18, 6 + streak);
            for (let i = 0; i < fCount; i++) {
                fireflies.push({
                    x: Math.random() * w,
                    y: 24 + Math.random() * (h - 68),
                    phase: Math.random() * Math.PI * 2,
                    vx: (Math.random() - 0.5) * 0.28,
                    vy: (Math.random() - 0.5) * 0.18
                });
            }
        }

        function resize() {
            if (!canvas) return;
            const pw = canvas.parentElement ? canvas.parentElement.clientWidth : 340;
            const res = fitCanvas(canvas, Math.max(240, pw), 230);
            ctx = res.ctx; w = res.w; h = res.h;
            layoutFlowers();
            drawScene(ctx, w, h, true);
        }

        function drawBloom(targetCtx, f, cx, cy, sz) {
            const cols = bloomColors[f.type] || bloomColors.blossom;
            const glow = targetCtx.createRadialGradient(cx, cy, 0, cx, cy, sz * 2.1);
            glow.addColorStop(0, cols[1] + '66');
            glow.addColorStop(1, 'rgba(0,0,0,0)');
            targetCtx.fillStyle = glow;
            targetCtx.beginPath(); targetCtx.arc(cx, cy, sz * 2.1, 0, Math.PI * 2); targetCtx.fill();

            const petals = f.type === 'lotus' ? 7 : (f.type === 'lavender' ? 6 : 5);
            for (let p = 0; p < petals; p++) {
                const a = (p / petals) * Math.PI * 2 + (f.phase * 0.2);
                targetCtx.save();
                targetCtx.translate(cx, cy);
                targetCtx.rotate(a);
                targetCtx.fillStyle = p % 2 === 0 ? cols[0] : cols[1];
                targetCtx.globalAlpha = 0.88;
                targetCtx.beginPath();
                targetCtx.ellipse(0, -sz * 0.55, sz * 0.42, sz * 0.65, 0, 0, Math.PI * 2);
                targetCtx.fill();
                targetCtx.restore();
            }
            targetCtx.globalAlpha = 1;
            targetCtx.fillStyle = '#fff9e6';
            targetCtx.beginPath();
            targetCtx.arc(cx, cy, sz * 0.30, 0, Math.PI * 2);
            targetCtx.fill();
        }

        function drawScene(targetCtx, W, H, isLive) {
            const isLight = (document.body && (document.body.getAttribute('data-aura') === 'rose' || document.body.getAttribute('data-aura') === 'beach'));
            // Watercolor sky backdrop
            const sky = targetCtx.createLinearGradient(0, 0, 0, H);
            if (isLight && isLive) {
                sky.addColorStop(0, '#f5e8ef');
                sky.addColorStop(0.65, '#f2edf5');
                sky.addColorStop(1, '#dce8dc');
            } else {
                sky.addColorStop(0, '#100d21');
                sky.addColorStop(0.65, '#1d1634');
                sky.addColorStop(1, '#182b2d');
            }
            targetCtx.fillStyle = sky;
            targetCtx.fillRect(0, 0, W, H);

            // Soft moon glow
            const moon = targetCtx.createRadialGradient(W * 0.82, H * 0.22, 4, W * 0.82, H * 0.22, W * 0.22);
            moon.addColorStop(0, isLight && isLive ? 'rgba(255, 240, 210, 0.9)' : 'rgba(255, 242, 210, 0.85)');
            moon.addColorStop(0.4, isLight && isLive ? 'rgba(240, 195, 160, 0.22)' : 'rgba(226, 180, 120, 0.16)');
            moon.addColorStop(1, 'rgba(0,0,0,0)');
            targetCtx.fillStyle = moon;
            targetCtx.fillRect(0, 0, W, H);

            // Rolling moss ground
            const gnd = targetCtx.createLinearGradient(0, H - 56, 0, H);
            if (isLight && isLive) {
                gnd.addColorStop(0, '#b9d4bd');
                gnd.addColorStop(1, '#84a98c');
            } else {
                gnd.addColorStop(0, '#1f3a37');
                gnd.addColorStop(1, '#0f2021');
            }
            targetCtx.fillStyle = gnd;
            targetCtx.beginPath();
            targetCtx.moveTo(0, H - 30);
            targetCtx.quadraticCurveTo(W * 0.28, H - 48, W * 0.56, H - 28);
            targetCtx.quadraticCurveTo(W * 0.82, H - 14, W, H - 32);
            targetCtx.lineTo(W, H);
            targetCtx.lineTo(0, H);
            targetCtx.closePath();
            targetCtx.fill();

            // Swaying watercolor flowers
            if (swell > 0.005) swell *= 0.96;
            const scaleBoost = 1 + swell * 0.28;
            flowers.forEach(f => {
                const sway = Math.sin(time * 1.15 + f.phase) * 6;
                const hx = f.x + sway;
                const hy = f.baseY - f.stemH * (1 + swell * 0.06);
                f.headX = hx;
                f.headY = hy;

                targetCtx.strokeStyle = isLight && isLive ? '#52796f' : '#4a8d7e';
                targetCtx.lineWidth = 2;
                targetCtx.beginPath();
                targetCtx.moveTo(f.x, f.baseY);
                targetCtx.quadraticCurveTo(f.x + sway * 0.45, f.baseY - f.stemH * 0.55, hx, hy);
                targetCtx.stroke();

                // Tiny leaf pair
                targetCtx.fillStyle = isLight && isLive ? '#6fa188' : '#3a7a6f';
                targetCtx.beginPath();
                targetCtx.ellipse(f.x - 5 + sway * 0.3, f.baseY - f.stemH * 0.42, 7, 3, -0.5, 0, Math.PI * 2);
                targetCtx.fill();

                drawBloom(targetCtx, f, hx, hy, f.size * scaleBoost);
            });

            // Drifting fireflies
            fireflies.forEach(fl => {
                fl.x += fl.vx; fl.y += fl.vy;
                if (fl.x < 10 || fl.x > W - 10) fl.vx *= -1;
                if (fl.y < 14 || fl.y > H - 54) fl.vy *= -1;
                const alpha = 0.3 + 0.65 * Math.abs(Math.sin(time * 2.1 + fl.phase));
                targetCtx.globalAlpha = alpha;
                targetCtx.fillStyle = '#fde68a';
                targetCtx.beginPath();
                targetCtx.arc(fl.x, fl.y, 2, 0, Math.PI * 2);
                targetCtx.fill();
            });
            targetCtx.globalAlpha = 1;

            // Watering droplets animation
            drops = drops.filter(d => d.y < H - 10);
            targetCtx.fillStyle = 'rgba(186, 230, 253, 0.85)';
            drops.forEach(d => {
                d.y += d.vy;
                d.vy += 0.14;
                targetCtx.beginPath();
                targetCtx.ellipse(d.x, d.y, 2, 4.8, 0, 0, Math.PI * 2);
                targetCtx.fill();
            });
        }

        function loop() {
            if (paused || document.hidden || reducedMotion) { rafId = null; return; }
            time += 0.018;
            if (ctx) drawScene(ctx, w, h, true);
            rafId = requestAnimationFrame(loop);
        }

        function start() {
            if (!canvas || paused || document.hidden || reducedMotion || rafId) return;
            rafId = requestAnimationFrame(loop);
        }

        function init(canvasEl, onFlowerSelect) {
            canvas = canvasEl;
            onSelect = onFlowerSelect;
            if (!canvas) return;
            resize();

            canvas.addEventListener('pointerdown', (e) => {
                const r = canvas.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                let best = null, bestD = 32;
                flowers.forEach(f => {
                    const d = Math.hypot(f.headX - px, f.headY - py);
                    if (d < bestD) { bestD = d; best = f; }
                });
                if (best && typeof onSelect === 'function') {
                    onSelect(best);
                    if (Ethereal.Audio) Ethereal.Audio.playHarpNote(Math.floor(Math.random() * 8));
                }
            });
            root.addEventListener('resize', resize);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
                else start();
            });
            start();
        }

        function setData(nextItems, nextStreak) {
            items = Array.isArray(nextItems) ? nextItems : [];
            streak = Number(nextStreak) || 0;
            layoutFlowers();
            if (ctx) drawScene(ctx, w, h, true);
        }

        function waterAnimation() {
            swell = 1.0;
            for (let i = 0; i < 28; i++) {
                drops.push({ x: Math.random() * w, y: -Math.random() * 80, vy: 2.2 + Math.random() * 2.5 });
            }
            if (Ethereal.Audio) Ethereal.Audio.playWaterDrop();
            start();
        }

        function exportPoster(coupleNames) {
            return new Promise((resolve, reject) => {
                const c = document.createElement('canvas');
                c.width = 1080; c.height = 1080;
                const octx = c.getContext('2d');
                octx.fillStyle = '#0d0b1a';
                octx.fillRect(0, 0, 1080, 1080);

                // Framed botanical painting area
                octx.save();
                octx.translate(90, 130);
                const gw = 900, gh = 680;
                const saved = { w, h, flowers: flowers.map(f => Object.assign({}, f)) };
                flowers = flowers.map(f => Object.assign({}, f, {
                    x: (f.x / w) * gw,
                    baseY: gh - 50 - ((h - f.baseY) / h) * 80,
                    stemH: (f.stemH / h) * gh * 0.92,
                    size: f.size * 2.1
                }));
                drawScene(octx, gw, gh, false);
                flowers = saved.flowers;
                octx.restore();

                octx.strokeStyle = 'rgba(226, 180, 120, 0.5)';
                octx.lineWidth = 3;
                octx.strokeRect(52, 52, 976, 976);
                octx.strokeRect(90, 130, 900, 680);

                octx.textAlign = 'center';
                octx.fillStyle = '#f0cf99';
                octx.font = '700 22px "Plus Jakarta Sans", sans-serif';
                octx.fillText('✦  ETHEREAL  •  YAŞAYAN BAHÇEMİZ  ✦', 540, 100);
                octx.fillStyle = '#fffaf2';
                octx.font = 'italic 600 46px "Cormorant Garamond", Georgia, serif';
                octx.fillText(coupleNames || 'Sen & Ben', 540, 888);
                octx.fillStyle = 'rgba(240, 207, 153, 0.80)';
                octx.font = '600 22px "Plus Jakarta Sans", sans-serif';
                octx.fillText(`${items.length} çiçek büyüdü  •  ${streak} günlük sulama serisi`, 540, 944);

                c.toBlob(blob => {
                    if (!blob) return reject(new Error('Görsel oluşturulamadı.'));
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'ethereal-yasayan-bahce.png';
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1500);
                    resolve();
                }, 'image/png');
            });
        }

        return {
            init,
            setData,
            waterAnimation,
            exportPoster,
            redraw: resize,
            setPaused(isPaused) {
                paused = Boolean(isPaused);
                if (paused && rafId) { cancelAnimationFrame(rafId); rafId = null; }
                else if (!paused) start();
            }
        };
    })();

    // ---------------------------------------------------------
    // 2. VoiceRecorder — Client-Side MediaRecorder + Live Wave
    // ---------------------------------------------------------
    const VoiceRecorder = (function () {
        let mediaRecorder = null;
        let stream = null;
        let audioCtx = null;
        let analyser = null;
        let rafId = null;
        let tickTimer = null;
        let chunks = [];
        let startTs = 0;
        let activeMime = '';
        let waveCanvas = null;

        function isSupported() {
            return Boolean(
                root.navigator &&
                root.navigator.mediaDevices &&
                typeof root.navigator.mediaDevices.getUserMedia === 'function' &&
                typeof root.MediaRecorder !== 'undefined'
            );
        }

        function chooseMime() {
            if (typeof root.MediaRecorder === 'undefined' || typeof root.MediaRecorder.isTypeSupported !== 'function') return '';
            const prefs = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
            for (let i = 0; i < prefs.length; i++) {
                if (root.MediaRecorder.isTypeSupported(prefs[i])) return prefs[i];
            }
            return '';
        }

        function releaseHardware() {
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            clearInterval(tickTimer); tickTimer = null;
            if (stream) {
                stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { /* noop */ } });
                stream = null;
            }
            if (audioCtx) {
                try { audioCtx.close(); } catch (e) { /* noop */ }
                audioCtx = null; analyser = null;
            }
        }

        function drawWave() {
            if (!waveCanvas || !analyser) return;
            const rect = waveCanvas.parentElement ? waveCanvas.parentElement.getBoundingClientRect() : { width: 260 };
            const res = fitCanvas(waveCanvas, Math.max(180, rect.width - 12), 48);
            const c = res.ctx;
            const data = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(data);
            c.clearRect(0, 0, res.w, res.h);
            const bars = 28;
            const step = res.w / bars;
            for (let i = 0; i < bars; i++) {
                const v = (data[Math.floor((i / bars) * data.length * 0.7)] || 0) / 255;
                const bh = Math.max(4, v * (res.h - 6));
                c.fillStyle = i % 2 === 0 ? '#e46690' : '#e2b478';
                c.beginPath();
                c.roundRect(i * step + 2, (res.h - bh) / 2, Math.max(2, step - 4), bh, 3);
                c.fill();
            }
            rafId = requestAnimationFrame(drawWave);
        }

        async function start(canvasEl, onTick, onAutoStop) {
            if (!isSupported()) throw new Error('Tarayıcın mikrofon kaydını desteklemiyor.');
            waveCanvas = canvasEl;
            stream = await root.navigator.mediaDevices.getUserMedia({ audio: true });
            chunks = [];
            activeMime = chooseMime();
            mediaRecorder = activeMime ? new root.MediaRecorder(stream, { mimeType: activeMime }) : new root.MediaRecorder(stream);
            mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

            const AudioCtx = root.AudioContext || root.webkitAudioContext;
            if (AudioCtx && waveCanvas) {
                audioCtx = new AudioCtx();
                const src = audioCtx.createMediaStreamSource(stream);
                analyser = audioCtx.createAnalyser();
                analyser.fftSize = 128;
                src.connect(analyser);
                drawWave();
            }

            startTs = Date.now();
            mediaRecorder.start();
            tickTimer = setInterval(() => {
                const sec = Math.floor((Date.now() - startTs) / 1000);
                if (typeof onTick === 'function') onTick(sec);
                if (sec >= 60 && typeof onAutoStop === 'function') onAutoStop();
            }, 250);
        }

        function stop() {
            return new Promise((resolve, reject) => {
                if (!mediaRecorder || mediaRecorder.state === 'inactive') {
                    releaseHardware();
                    return reject(new Error('Aktif kayıt bulunamadı.'));
                }
                const dur = Math.max(1, Math.round((Date.now() - startTs) / 1000));
                mediaRecorder.onstop = () => {
                    const mime = activeMime || (chunks[0] && chunks[0].type) || 'audio/webm';
                    const blob = new Blob(chunks, { type: mime });
                    releaseHardware();
                    const reader = new FileReader();
                    reader.onload = () => resolve({ dataUrl: reader.result, mimeType: mime, durationSec: dur });
                    reader.onerror = () => reject(new Error('Kayıt okunamadı.'));
                    reader.readAsDataURL(blob);
                };
                mediaRecorder.stop();
            });
        }

        function cancel() {
            if (mediaRecorder && mediaRecorder.state !== 'inactive') {
                mediaRecorder.onstop = () => releaseHardware();
                mediaRecorder.stop();
            } else {
                releaseHardware();
            }
            chunks = [];
        }

        return { isSupported, start, stop, cancel };
    })();

    // ---------------------------------------------------------
    // 3. MelodyBox — 8x8 Pentatonic Music Box & 16-Hex Codec
    // ---------------------------------------------------------
    const MelodyBox = (function () {
        let timer = null;
        let playing = false;
        let step = 0;

        function emptyGrid() {
            return Array.from({ length: 8 }, () => Array(8).fill(false));
        }

        function encodeMelody(grid) {
            if (!Array.isArray(grid) || grid.length !== 8) return '0000000000000000';
            let hex = '';
            for (let c = 0; c < 8; c++) {
                let byte = 0;
                for (let r = 0; r < 8; r++) {
                    if (grid[r] && grid[r][c]) byte |= (1 << r);
                }
                hex += byte.toString(16).padStart(2, '0');
            }
            return hex;
        }

        function decodeMelody(hex) {
            const g = emptyGrid();
            if (typeof hex !== 'string' || !/^[0-9a-f]{16}$/i.test(hex.trim())) return g;
            const s = hex.trim().toLowerCase();
            for (let c = 0; c < 8; c++) {
                const byte = parseInt(s.slice(c * 2, c * 2 + 2), 16);
                for (let r = 0; r < 8; r++) {
                    g[r][c] = Boolean(byte & (1 << r));
                }
            }
            return g;
        }

        function stop() {
            if (timer) { clearInterval(timer); timer = null; }
            playing = false;
            step = 0;
        }

        function playHex(hex, tempoMs, onStep) {
            stop();
            const grid = decodeMelody(hex);
            const interval = Math.max(180, Math.min(700, Number(tempoMs) || 380));
            playing = true;
            step = 0;

            const tick = () => {
                if (!playing) return;
                const col = step % 8;
                for (let r = 0; r < 8; r++) {
                    if (grid[r][col] && Ethereal.Audio && Ethereal.Audio.playMusicBoxNote) {
                        Ethereal.Audio.playMusicBoxNote(r);
                    }
                }
                if (typeof onStep === 'function') onStep(col);
                step++;
            };
            tick();
            timer = setInterval(tick, interval);
        }

        return {
            emptyGrid,
            encodeMelody,
            decodeMelody,
            playHex,
            stop,
            isPlaying: () => playing
        };
    })();

    Ethereal.Studio = {
        LivingGarden,
        VoiceRecorder,
        MelodyBox
    };
})(window);
