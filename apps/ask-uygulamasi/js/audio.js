/* ============================================================
   ETHEREAL v4.0 — Procedural Web Audio & Live Radio Engine
   ============================================================ */
(function (root) {
    'use strict';

    const Ethereal = (root.Ethereal = root.Ethereal || {});

    let ctx = null;
    let masterGain = null;
    let analyser = null;
    let fftData = null;
    let radioEl = null;
    let radioTimer = null;

    let activeNodes = [];
    let activeIntervals = [];
    let volume = 0.7;

    let currentMode = null; // null | 'soundscape' | 'radio'
    let currentId = null;
    let currentLabel = '';
    let isPlaying = false;

    let sleepEndTime = null;
    let sleepTickTimer = null;
    let fadeTimer = null;

    let mixerLevels = { rain: 0.45, piano: 0.5, hearth: 0, waves: 0, chimes: 0.25 };
    let mixerGains = {};

    let statusListeners = [];

    function emitStatus(patch, listDirty) {
        const snapshot = getState();
        Object.assign(snapshot, patch || {});
        snapshot.listDirty = Boolean(listDirty);
        statusListeners.forEach(fn => {
            try { fn(snapshot); } catch (e) { /* noop */ }
        });
    }

    function onStatusChange(fn) {
        if (typeof fn === 'function') statusListeners.push(fn);
    }

    function getState() {
        let sleepRemainingSec = 0;
        if (sleepEndTime) {
            sleepRemainingSec = Math.max(0, Math.round((sleepEndTime - Date.now()) / 1000));
        }
        return {
            mode: currentMode,
            id: currentId,
            label: currentLabel,
            playing: isPlaying,
            volume,
            sleepRemainingSec
        };
    }

    function ensureContext() {
        const AudioCtx = root.AudioContext || root.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!ctx) {
            ctx = new AudioCtx();
            masterGain = ctx.createGain();
            masterGain.gain.value = volume;
            analyser = ctx.createAnalyser();
            analyser.fftSize = 128;
            analyser.smoothingTimeConstant = 0.82;
            fftData = new Uint8Array(analyser.frequencyBinCount);
            masterGain.connect(analyser);
            analyser.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function createPinkNoiseBuffer(audioCtx, seconds) {
        const len = Math.floor(audioCtx.sampleRate * (seconds || 4));
        const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
            b6 = white * 0.115926;
        }
        return buffer;
    }

    function trackNode(node) {
        activeNodes.push(node);
        return node;
    }

    function trackInterval(fn, ms) {
        const id = setInterval(fn, ms);
        activeIntervals.push(id);
        return id;
    }

    function cleanupSoundscape() {
        activeIntervals.forEach(id => clearInterval(id));
        activeIntervals = [];
        activeNodes.forEach(node => {
            try { if (typeof node.stop === 'function') node.stop(); } catch (e) { /* noop */ }
            try { if (typeof node.disconnect === 'function') node.disconnect(); } catch (e) { /* noop */ }
        });
        activeNodes = [];
        mixerGains = {};
    }

    function cleanupRadio() {
        if (radioTimer) { clearTimeout(radioTimer); radioTimer = null; }
        if (radioEl) {
            try {
                // Detach handlers BEFORE removing src/load so teardown never fires fake errors
                radioEl.onplaying = null;
                radioEl.onerror = null;
                radioEl.pause();
                radioEl.removeAttribute('src');
                radioEl.load();
            } catch (e) { /* noop */ }
        }
    }

    function playSoftTone(audioCtx, dest, freq, duration, peak, type) {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + duration + 0.08);
    }

    function buildRainPiano(audioCtx, out) {
        // Gentle warm rain bed
        const noise = trackNode(audioCtx.createBufferSource());
        noise.buffer = createPinkNoiseBuffer(audioCtx, 5);
        noise.loop = true;

        const lp = trackNode(audioCtx.createBiquadFilter());
        lp.type = 'lowpass';
        lp.frequency.value = 1350;

        const hp = trackNode(audioCtx.createBiquadFilter());
        hp.type = 'highpass';
        hp.frequency.value = 180;

        const g = trackNode(audioCtx.createGain());
        g.gain.value = 0.55;

        noise.connect(lp); lp.connect(hp); hp.connect(g); g.connect(out);
        noise.start();

        // Warm Rhodes-like major 7th arpeggio chords
        const chords = [
            [261.63, 329.63, 392.00, 493.88], // Cmaj7
            [220.00, 261.63, 329.63, 392.00], // Am7
            [174.61, 220.00, 261.63, 329.63], // Fmaj7
            [196.00, 246.94, 293.66, 392.00]  // G6
        ];
        let step = 0;
        const playChord = () => {
            if (!isPlaying || currentMode !== 'soundscape' || currentId !== 'rain-piano') return;
            const ch = chords[step % chords.length];
            step++;
            ch.forEach((f, i) => {
                setTimeout(() => {
                    if (!isPlaying || currentId !== 'rain-piano') return;
                    playSoftTone(audioCtx, out, f, 3.2, 0.065, 'triangle');
                    playSoftTone(audioCtx, out, f * 2, 2.4, 0.015, 'sine');
                }, i * 240);
            });
        };
        playChord();
        trackInterval(playChord, 3400);
    }

    function buildStarlight(audioCtx, out) {
        // Warm celestial drone pad
        const droneFreqs = [130.81, 196.00, 261.63];
        droneFreqs.forEach((f, idx) => {
            const osc = trackNode(audioCtx.createOscillator());
            const g = trackNode(audioCtx.createGain());
            const lp = trackNode(audioCtx.createBiquadFilter());
            osc.type = 'sine';
            osc.frequency.value = f;
            osc.detune.value = (idx - 1) * 4;
            lp.type = 'lowpass';
            lp.frequency.value = 600;
            g.gain.value = 0.045;
            osc.connect(lp); lp.connect(g); g.connect(out);
            osc.start();
        });

        // Twinkling pentatonic celesta notes
        const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 987.77, 1046.50];
        const chime = () => {
            if (!isPlaying || currentId !== 'starlight') return;
            const f = scale[Math.floor(Math.random() * scale.length)];
            playSoftTone(audioCtx, out, f, 3.0, 0.048, 'sine');
            if (Math.random() > 0.55) {
                setTimeout(() => {
                    if (!isPlaying || currentId !== 'starlight') return;
                    const f2 = scale[Math.floor(Math.random() * scale.length)];
                    playSoftTone(audioCtx, out, f2, 2.6, 0.032, 'sine');
                }, 420);
            }
        };
        chime();
        trackInterval(chime, 2100);
    }

    function buildOceanWaves(audioCtx, out) {
        const noise = trackNode(audioCtx.createBufferSource());
        noise.buffer = createPinkNoiseBuffer(audioCtx, 6);
        noise.loop = true;

        const lp = trackNode(audioCtx.createBiquadFilter());
        lp.type = 'lowpass';
        lp.frequency.value = 420;

        const swellGain = trackNode(audioCtx.createGain());
        swellGain.gain.value = 0.48;

        const lfo = trackNode(audioCtx.createOscillator());
        lfo.type = 'sine';
        lfo.frequency.value = 0.11; // calm ~9s ocean wave cycle

        const lfoGain = trackNode(audioCtx.createGain());
        lfoGain.gain.value = 0.32;

        const lfoFilter = trackNode(audioCtx.createGain());
        lfoFilter.gain.value = 340;

        lfo.connect(lfoGain); lfoGain.connect(swellGain.gain);
        lfo.connect(lfoFilter); lfoFilter.connect(lp.frequency);

        noise.connect(lp); lp.connect(swellGain); swellGain.connect(out);
        noise.start();
        lfo.start();

        // Subtle warm fifth drone underneath
        [98.0, 146.83].forEach(f => {
            const osc = trackNode(audioCtx.createOscillator());
            const g = trackNode(audioCtx.createGain());
            osc.type = 'sine';
            osc.frequency.value = f;
            g.gain.value = 0.028;
            osc.connect(g); g.connect(out);
            osc.start();
        });
    }

    function buildHearthLofi(audioCtx, out) {
        // Warm low fireplace rumble
        const noise = trackNode(audioCtx.createBufferSource());
        noise.buffer = createPinkNoiseBuffer(audioCtx, 5);
        noise.loop = true;

        const lp = trackNode(audioCtx.createBiquadFilter());
        lp.type = 'lowpass';
        lp.frequency.value = 260;

        const g = trackNode(audioCtx.createGain());
        g.gain.value = 0.72;
        noise.connect(lp); lp.connect(g); g.connect(out);
        noise.start();

        // Cozy crackle bursts
        trackInterval(() => {
            if (!isPlaying || currentId !== 'hearth-lofi') return;
            if (Math.random() > 0.45) {
                const dur = 0.025;
                const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
                const d = buf.getChannelData(0);
                for (let i = 0; i < d.length; i++) {
                    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.25));
                }
                const s = audioCtx.createBufferSource();
                s.buffer = buf;
                const bp = audioCtx.createBiquadFilter();
                bp.type = 'bandpass';
                bp.frequency.value = 1800 + Math.random() * 2200;
                const cg = audioCtx.createGain();
                cg.gain.value = 0.045 + Math.random() * 0.05;
                s.connect(bp); bp.connect(cg); cg.connect(out);
                s.start();
            }
        }, 280);

        // Warm jazz lofi chords
        const jazz = [
            [196.00, 246.94, 293.66, 369.99],
            [164.81, 196.00, 246.94, 293.66],
            [146.83, 185.00, 220.00, 261.63],
            [130.81, 164.81, 196.00, 246.94]
        ];
        let step = 0;
        const playPad = () => {
            if (!isPlaying || currentId !== 'hearth-lofi') return;
            const ch = jazz[step % jazz.length];
            step++;
            ch.forEach(f => playSoftTone(audioCtx, out, f, 4.4, 0.042, 'triangle'));
        };
        playPad();
        trackInterval(playPad, 4600);
    }

    function buildHeartbeatCalm(audioCtx, out) {
        // Ultra-soft warm pad
        [110.0, 164.81, 220.0].forEach(f => {
            const osc = trackNode(audioCtx.createOscillator());
            const g = trackNode(audioCtx.createGain());
            osc.type = 'sine';
            osc.frequency.value = f;
            g.gain.value = 0.032;
            osc.connect(g); g.connect(out);
            osc.start();
        });

        const pulse = () => {
            if (!isPlaying || currentId !== 'heartbeat-calm') return;
            triggerLubDub(audioCtx, out, 0.22);
        };
        pulse();
        trackInterval(pulse, 1050);
    }

    function triggerLubDub(audioCtx, dest, gainScale) {
        const now = audioCtx.currentTime;
        const sc = gainScale || 0.28;
        const thump = (offset, startFreq, endFreq, peak) => {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(startFreq, now + offset);
            osc.frequency.exponentialRampToValueAtTime(endFreq, now + offset + 0.14);
            g.gain.setValueAtTime(0.0001, now + offset);
            g.gain.exponentialRampToValueAtTime(peak * sc, now + offset + 0.018);
            g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
            osc.connect(g);
            g.connect(dest);
            osc.start(now + offset);
            osc.stop(now + offset + 0.25);
        };
        thump(0, 86, 40, 1.0);
        thump(0.16, 70, 34, 0.72);
    }

    function playSoundscape(id) {
        const info = (Ethereal.CONTENT.soundscapes || []).find(s => s.id === id);
        if (!info) return;

        const audioCtx = ensureContext();
        if (!audioCtx) {
            emitStatus({ error: 'Tarayıcın Web Audio özelliğini desteklemiyor.' });
            return;
        }

        cleanupRadio();
        cleanupSoundscape();

        if (masterGain) {
            masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
            masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            masterGain.gain.setTargetAtTime(volume, audioCtx.currentTime, 0.25);
        }

        currentMode = 'soundscape';
        currentId = info.id;
        currentLabel = info.name;
        isPlaying = true;

        const sub = trackNode(audioCtx.createGain());
        sub.gain.value = 1.0;
        sub.connect(masterGain);

        switch (info.id) {
            case 'rain-piano': buildRainPiano(audioCtx, sub); break;
            case 'starlight': buildStarlight(audioCtx, sub); break;
            case 'ocean-waves': buildOceanWaves(audioCtx, sub); break;
            case 'hearth-lofi': buildHearthLofi(audioCtx, sub); break;
            case 'heartbeat-calm': buildHeartbeatCalm(audioCtx, sub); break;
            default: buildRainPiano(audioCtx, sub); break;
        }

        emitStatus({ statusText: `${info.icon} ${info.name} çalıyor`, error: null }, true);
    }

    // ---- 5-Layer Multi-Channel Ambient Mixer ----
    function startMixer(initialLevels) {
        if (initialLevels && typeof initialLevels === 'object') {
            Object.keys(mixerLevels).forEach(k => {
                if (typeof initialLevels[k] === 'number') {
                    mixerLevels[k] = Math.max(0, Math.min(1, initialLevels[k]));
                }
            });
        }
        const audioCtx = ensureContext();
        if (!audioCtx) {
            emitStatus({ error: 'Tarayıcın Web Audio özelliğini desteklemiyor.' }, false);
            return;
        }
        cleanupRadio();
        cleanupSoundscape();

        if (masterGain) {
            masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
            masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            masterGain.gain.setTargetAtTime(volume, audioCtx.currentTime, 0.2);
        }

        currentMode = 'mixer';
        currentId = 'mixer';
        currentLabel = 'Özel Atmosfer Karışımı';
        isPlaying = true;

        const makeBus = (id) => {
            const g = trackNode(audioCtx.createGain());
            g.gain.value = mixerLevels[id] || 0;
            g.connect(masterGain);
            mixerGains[id] = g;
            return g;
        };

        // Rain layer
        const rainBus = makeBus('rain');
        const rainNoise = trackNode(audioCtx.createBufferSource());
        rainNoise.buffer = createPinkNoiseBuffer(audioCtx, 5);
        rainNoise.loop = true;
        const rainLp = trackNode(audioCtx.createBiquadFilter());
        rainLp.type = 'lowpass'; rainLp.frequency.value = 1400;
        const rainHp = trackNode(audioCtx.createBiquadFilter());
        rainHp.type = 'highpass'; rainHp.frequency.value = 200;
        const rainScale = trackNode(audioCtx.createGain());
        rainScale.gain.value = 0.65;
        rainNoise.connect(rainLp); rainLp.connect(rainHp); rainHp.connect(rainScale); rainScale.connect(rainBus);
        rainNoise.start();

        // Piano layer
        const pianoBus = makeBus('piano');
        const chords = [
            [261.63, 329.63, 392.00, 493.88],
            [220.00, 261.63, 329.63, 392.00],
            [174.61, 220.00, 261.63, 329.63],
            [196.00, 246.94, 293.66, 392.00]
        ];
        let pStep = 0;
        const playMixChord = () => {
            if (!isPlaying || currentMode !== 'mixer') return;
            if ((mixerLevels.piano || 0) <= 0.01) return;
            const ch = chords[pStep % chords.length]; pStep++;
            ch.forEach((f, i) => {
                setTimeout(() => {
                    if (!isPlaying || currentMode !== 'mixer') return;
                    playSoftTone(audioCtx, pianoBus, f, 3.2, 0.09, 'triangle');
                    playSoftTone(audioCtx, pianoBus, f * 2, 2.2, 0.02, 'sine');
                }, i * 240);
            });
        };
        playMixChord();
        trackInterval(playMixChord, 3500);

        // Hearth layer
        const hearthBus = makeBus('hearth');
        const hNoise = trackNode(audioCtx.createBufferSource());
        hNoise.buffer = createPinkNoiseBuffer(audioCtx, 5);
        hNoise.loop = true;
        const hLp = trackNode(audioCtx.createBiquadFilter());
        hLp.type = 'lowpass'; hLp.frequency.value = 260;
        const hScale = trackNode(audioCtx.createGain());
        hScale.gain.value = 0.78;
        hNoise.connect(hLp); hLp.connect(hScale); hScale.connect(hearthBus);
        hNoise.start();
        trackInterval(() => {
            if (!isPlaying || currentMode !== 'mixer' || (mixerLevels.hearth || 0) <= 0.01) return;
            if (Math.random() > 0.45) {
                const dur = 0.025;
                const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
                const d = buf.getChannelData(0);
                for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.25));
                const s = audioCtx.createBufferSource(); s.buffer = buf;
                const bp = audioCtx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 2000;
                const cg = audioCtx.createGain(); cg.gain.value = 0.08 + Math.random() * 0.07;
                s.connect(bp); bp.connect(cg); cg.connect(hearthBus);
                s.start();
            }
        }, 290);

        // Ocean waves layer
        const waveBus = makeBus('waves');
        const wNoise = trackNode(audioCtx.createBufferSource());
        wNoise.buffer = createPinkNoiseBuffer(audioCtx, 6);
        wNoise.loop = true;
        const wLp = trackNode(audioCtx.createBiquadFilter());
        wLp.type = 'lowpass'; wLp.frequency.value = 420;
        const wSwell = trackNode(audioCtx.createGain());
        wSwell.gain.value = 0.55;
        const wLfo = trackNode(audioCtx.createOscillator());
        wLfo.type = 'sine'; wLfo.frequency.value = 0.11;
        const wLfoG = trackNode(audioCtx.createGain()); wLfoG.gain.value = 0.34;
        const wLfoF = trackNode(audioCtx.createGain()); wLfoF.gain.value = 320;
        wLfo.connect(wLfoG); wLfoG.connect(wSwell.gain);
        wLfo.connect(wLfoF); wLfoF.connect(wLp.frequency);
        wNoise.connect(wLp); wLp.connect(wSwell); wSwell.connect(waveBus);
        wNoise.start(); wLfo.start();

        // Starlight chimes layer
        const chimeBus = makeBus('chimes');
        const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 987.77, 1046.50];
        trackInterval(() => {
            if (!isPlaying || currentMode !== 'mixer' || (mixerLevels.chimes || 0) <= 0.01) return;
            const f = scale[Math.floor(Math.random() * scale.length)];
            playSoftTone(audioCtx, chimeBus, f, 2.8, 0.075, 'sine');
        }, 2200);

        emitStatus({ statusText: '🎚️ Özel Atmosfer Karışımı çalıyor', error: null }, true);
    }

    function setMixerChannel(id, level) {
        const clamped = Math.max(0, Math.min(1, Number(level)));
        mixerLevels[id] = clamped;
        if (ctx && mixerGains[id]) {
            mixerGains[id].gain.setTargetAtTime(clamped, ctx.currentTime, 0.06);
        }
    }

    function getMixerLevels() {
        return Object.assign({}, mixerLevels);
    }

    function playRadio(stationId) {
        const station = (Ethereal.CONTENT.radioStations || []).find(s => s.id === stationId);
        if (!station) return;

        if (!radioEl) radioEl = document.getElementById('radio-audio-engine');
        if (!radioEl) return;

        cleanupSoundscape();
        cleanupRadio();

        currentMode = 'radio';
        currentId = station.id;
        currentLabel = station.name;
        isPlaying = false;
        emitStatus({ statusText: `${station.name} bağlanıyor...`, error: null }, true);

        radioEl.volume = volume;
        radioEl.src = station.url;

        let settled = false;
        const fail = (msg) => {
            if (settled) return;
            settled = true;
            cleanupRadio();
            isPlaying = false;
            currentMode = null;
            currentId = null;
            currentLabel = '';
            emitStatus({
                statusText: msg || 'Canlı yayına ulaşılamadı.',
                error: 'radio-unavailable'
            }, true);
        };

        radioTimer = setTimeout(() => fail('Yayın yanıt vermedi. Yerleşik atmosfer seslerini açabilirsin.'), 8000);

        radioEl.onplaying = () => {
            if (settled) return;
            settled = true;
            if (radioTimer) { clearTimeout(radioTimer); radioTimer = null; }
            isPlaying = true;
            emitStatus({ statusText: `🔴 Canlı: ${station.name}`, error: null }, true);
        };
        radioEl.onerror = () => fail('Bu radyo akışına şu an bağlanılamadı.');

        const p = radioEl.play();
        if (p && typeof p.catch === 'function') {
            p.catch(() => fail('Tarayıcı otomatik oynatmayı engelledi veya yayın erişilemez.'));
        }
    }

    function stop() {
        cleanupSoundscape();
        cleanupRadio();
        clearSleepTimer(true);
        isPlaying = false;
        currentMode = null;
        currentId = null;
        currentLabel = '';
        emitStatus({ statusText: 'Ses hazır • Dokun ve başla', error: null }, true);
    }

    function setVolume(val) {
        volume = Math.max(0, Math.min(1, Number(val)));
        if (ctx && masterGain) {
            masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.05);
        }
        if (radioEl) radioEl.volume = volume;
        emitStatus(null, false);
    }

    function clearSleepTimer(silent) {
        sleepEndTime = null;
        if (sleepTickTimer) { clearInterval(sleepTickTimer); sleepTickTimer = null; }
        if (fadeTimer) { clearTimeout(fadeTimer); fadeTimer = null; }
        if (!silent) emitStatus(null, false);
    }

    function setSleepTimer(minutes) {
        clearSleepTimer(true);
        const mins = Number(minutes) || 0;
        if (mins <= 0) {
            emitStatus(null, false);
            return;
        }
        sleepEndTime = Date.now() + mins * 60 * 1000;
        sleepTickTimer = setInterval(() => {
            if (!sleepEndTime) return;
            const remain = sleepEndTime - Date.now();
            if (remain <= 3000 && !fadeTimer) {
                if (ctx && masterGain) {
                    masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.8);
                }
                if (radioEl) radioEl.volume = Math.max(0, radioEl.volume * 0.4);
                fadeTimer = setTimeout(() => {
                    stop();
                    emitStatus({ statusText: 'Uyku zamanlayıcısı sesi kapattı. İyi uykular 🌙' }, true);
                }, Math.max(200, remain));
            }
            emitStatus(null, false);
        }, 1000);
        emitStatus(null, false);
    }

    // ---- Tactile UI Sound Effects (volume-aware) ----
    function sfxScale() {
        return Math.max(0.15, Math.min(1, volume));
    }

    function playHeartbeat(intensity) {
        const audioCtx = ensureContext();
        if (!audioCtx || !masterGain) return;
        const scale = Math.min(0.55, (0.28 + (intensity || 0) * 0.22) * sfxScale());
        triggerLubDub(audioCtx, audioCtx.destination, scale);
    }

    function playChime() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const sc = sfxScale();
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
            setTimeout(() => playSoftTone(audioCtx, audioCtx.destination, f, 0.9, 0.048 * sc, 'sine'), i * 65);
        });
    }

    function playSupernova() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const sc = sfxScale();
        const chord = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
        chord.forEach((f, i) => {
            setTimeout(() => playSoftTone(audioCtx, audioCtx.destination, f, 2.2, 0.065 * sc, i < 3 ? 'triangle' : 'sine'), i * 55);
        });
    }

    function playSlideSoft() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        playSoftTone(audioCtx, audioCtx.destination, 659.25, 0.55, 0.025 * sfxScale(), 'sine');
    }

    function playHarpNote(idx) {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const pent = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
        const f = pent[Math.abs(Number(idx) || 0) % pent.length];
        playSoftTone(audioCtx, audioCtx.destination, f, 1.35, 0.032 * sfxScale(), 'sine');
        playSoftTone(audioCtx, audioCtx.destination, f * 2, 0.85, 0.01 * sfxScale(), 'triangle');
    }

    function playPaperSlide() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const dur = 0.24;
        const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) {
            const env = Math.sin((i / d.length) * Math.PI);
            d[i] = (Math.random() * 2 - 1) * env * 0.22;
        }
        const src = audioCtx.createBufferSource();
        src.buffer = buf;
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1100, audioCtx.currentTime);
        bp.frequency.exponentialRampToValueAtTime(2400, audioCtx.currentTime + dur);
        bp.Q.value = 1.1;
        const g = audioCtx.createGain();
        g.gain.value = 0.14 * sfxScale();
        src.connect(bp); bp.connect(g); g.connect(audioCtx.destination);
        src.start();
    }

    function playBreathCue(phase) {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const sc = sfxScale();
        if (phase === 'inhale') {
            playSoftTone(audioCtx, audioCtx.destination, 261.63, 3.6, 0.032 * sc, 'sine');
            playSoftTone(audioCtx, audioCtx.destination, 392.00, 3.6, 0.020 * sc, 'sine');
        } else if (phase === 'exhale') {
            playSoftTone(audioCtx, audioCtx.destination, 196.00, 5.2, 0.030 * sc, 'sine');
            playSoftTone(audioCtx, audioCtx.destination, 293.66, 5.2, 0.018 * sc, 'sine');
        }
    }

    function playMusicBoxNote(rowIdx) {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        // High-to-low visual rows mapped to crystalline pentatonic C5..E6
        const notes = [1318.51, 1174.66, 1046.50, 880.00, 783.99, 659.25, 587.33, 523.25];
        const freq = notes[Math.max(0, Math.min(7, Number(rowIdx) || 0))];
        const sc = sfxScale();
        playSoftTone(audioCtx, audioCtx.destination, freq, 1.45, 0.055 * sc, 'sine');
        playSoftTone(audioCtx, audioCtx.destination, freq * 2, 0.65, 0.016 * sc, 'triangle');
    }

    function playWaterDrop() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const sc = sfxScale();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.07 * sc, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + 0.25);
        setTimeout(() => playSoftTone(audioCtx, audioCtx.destination, 880, 0.7, 0.028 * sc, 'sine'), 90);
    }

    function playTick() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(760, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.032);
        g.gain.setValueAtTime(0.065 * sfxScale(), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(now); osc.stop(now + 0.045);
    }

    function playWaxBreak() {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        const sc = sfxScale();
        playSoftTone(audioCtx, audioCtx.destination, 220, 0.14, 0.08 * sc, 'triangle');
        setTimeout(() => playSoftTone(audioCtx, audioCtx.destination, 587.33, 0.85, 0.048 * sc, 'sine'), 60);
        setTimeout(() => playSoftTone(audioCtx, audioCtx.destination, 880.0, 1.1, 0.035 * sc, 'sine'), 130);
    }

    function getFrequencyData() {
        const len = 36;
        const out = new Uint8Array(len);
        if (!isPlaying) return out;
        if ((currentMode === 'soundscape' || currentMode === 'mixer') && analyser && fftData) {
            analyser.getByteFrequencyData(fftData);
            for (let i = 0; i < len; i++) {
                const idx = Math.floor((i / len) * (fftData.length * 0.72));
                out[i] = fftData[idx] || 0;
            }
            return out;
        }
        // Smooth organic simulated pulse for live radio streams
        const t = Date.now() * 0.004;
        for (let i = 0; i < len; i++) {
            const wave = Math.sin(t + i * 0.45) * 0.5 + 0.5;
            const wave2 = Math.cos(t * 1.7 - i * 0.3) * 0.5 + 0.5;
            out[i] = Math.round(65 + wave * 95 + wave2 * 60);
        }
        return out;
    }

    Ethereal.Audio = {
        init: () => { radioEl = document.getElementById('radio-audio-engine'); },
        playSoundscape,
        startMixer,
        setMixerChannel,
        getMixerLevels,
        playRadio,
        stop,
        setVolume,
        setSleepTimer,
        playHeartbeat,
        playChime,
        playSupernova,
        playSlideSoft,
        playHarpNote,
        playPaperSlide,
        playBreathCue,
        playMusicBoxNote,
        playWaterDrop,
        playTick,
        playWaxBreak,
        getFrequencyData,
        getState,
        onStatusChange
    };
})(window);
