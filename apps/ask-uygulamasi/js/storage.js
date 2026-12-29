/* ============================================================
   ETHEREAL v4.0 — Storage, IndexedDB, Compression & Migration
   ============================================================ */
(function (root) {
    'use strict';

    const Ethereal = (root.Ethereal = root.Ethereal || {});

    const STATE_KEY = 'ethereal_v4_state';
    const MEM_FALLBACK_KEY = 'ethereal_v4_mem_fallback';
    const VOICE_FALLBACK_KEY = 'ethereal_v7_voice_fallback';
    const DB_NAME = 'EtherealMemoriesDB';
    const DB_VERSION = 2;
    const STORE_NAME = 'memories';
    const VOICE_STORE = 'voices';

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function genId(prefix) {
        return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }

    function safeJsonParse(raw, fallback) {
        try {
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function mapLegacyAura(a) {
        if (!a || a === 'default') return 'rose';
        const valid = ['noir', 'rose', 'stars', 'paris', 'beach', 'aurora'];
        return valid.indexOf(a) >= 0 ? a : 'noir';
    }

    function getDefaultState() {
        const C = Ethereal.CONTENT;
        const nextYear = new Date().getFullYear() + 1;
        const defaultMixer = {};
        (C.mixerChannels || []).forEach(ch => { defaultMixer[ch.id] = ch.defaultLevel; });
        return {
            version: 7,
            profile: {
                partner1: 'Sen',
                partner2: 'Ben',
                avatar1: null,
                avatar2: null,
                startDate: '2023-10-15',
                secretWord: 'Sonsuzluk',
                secretHint: 'İkimizin zamanı aşan kelimesi...',
                secretMessage: 'Kalbimin en derin, en huzurlu yerindesin. Her geçen gün sana yeniden âşık oluyorum...'
            },
            aura: 'noir',
            countdown: {
                title: 'Kavuşmamıza',
                date: `${nextYear}-02-14T20:00`,
                createdAt: new Date().toISOString()
            },
            milestones: C.defaultMilestones.map(m => Object.assign({}, m)),
            letters: [],
            receivedGifts: [],
            wishes: [
                {
                    id: genId('w'),
                    text: 'İlk buluştuğumuz yere yeniden gitmek',
                    category: 'romantik',
                    done: false,
                    createdAt: new Date().toISOString(),
                    doneAt: null
                }
            ],
            moods: {},
            coupons: C.defaultCoupons.map(c => Object.assign({}, c)),
            promises: C.defaultPromises.map(p => Object.assign({}, p)),
            stamps: (C.defaultStamps || []).map(s => Object.assign({}, s)),
            garden: { streak: 0, lastWatered: null, waterCount: 0 },
            melody: { hex: '0104102008024001', tempo: 380 },
            customReasons: [],
            favoriteQuotes: [],
            awards: {},
            mixer: defaultMixer,
            stats: {
                heartbeats: 0,
                supernovas: 0,
                syncRituals: 0,
                giftsSent: 0,
                ritualsDone: 0,
                voicesRecorded: 0,
                fortunesCracked: 0,
                wheelSpins: 0,
                quizzesPlayed: 0,
                bestQuizScore: 0
            },
            audioPrefs: {
                volume: 0.7,
                autoAuraAudio: false
            }
        };
    }

    function normalizeState(raw) {
        const def = getDefaultState();
        if (!raw || typeof raw !== 'object') return def;

        const merged = Object.assign({}, def, raw);
        merged.version = 7;
        merged.profile = Object.assign({}, def.profile, raw.profile || {});
        merged.aura = mapLegacyAura(raw.aura);
        merged.countdown = Object.assign({}, def.countdown, raw.countdown || {});
        merged.milestones = Array.isArray(raw.milestones) && raw.milestones.length ? raw.milestones : def.milestones;
        merged.letters = Array.isArray(raw.letters) ? raw.letters : [];
        merged.receivedGifts = Array.isArray(raw.receivedGifts) ? raw.receivedGifts : [];
        merged.wishes = Array.isArray(raw.wishes) ? raw.wishes : def.wishes;
        merged.moods = raw.moods && typeof raw.moods === 'object' ? raw.moods : {};
        merged.coupons = Array.isArray(raw.coupons) && raw.coupons.length ? raw.coupons : def.coupons;
        merged.promises = Array.isArray(raw.promises) ? raw.promises : def.promises;
        merged.stamps = Array.isArray(raw.stamps) ? raw.stamps : def.stamps;
        merged.garden = Object.assign({}, def.garden, raw.garden || {});
        merged.melody = Object.assign({}, def.melody, raw.melody || {});
        merged.customReasons = Array.isArray(raw.customReasons) ? raw.customReasons : [];
        merged.favoriteQuotes = Array.isArray(raw.favoriteQuotes) ? raw.favoriteQuotes : [];
        merged.awards = raw.awards && typeof raw.awards === 'object' && !Array.isArray(raw.awards) ? raw.awards : {};
        merged.mixer = Object.assign({}, def.mixer, raw.mixer || {});
        merged.stats = Object.assign({}, def.stats, raw.stats || {});
        merged.audioPrefs = Object.assign({}, def.audioPrefs, raw.audioPrefs || {});
        return merged;
    }

    function readLegacyMigration() {
        const legacyCd = safeJsonParse(localStorage.getItem('ethereal_cd'), null);
        const legacyMem = safeJsonParse(localStorage.getItem('ethereal_mem'), null);
        const legacyLet = safeJsonParse(localStorage.getItem('ethereal_let'), null);
        const legacyWish = safeJsonParse(localStorage.getItem('ethereal_wish'), null);
        const legacyAwd = safeJsonParse(localStorage.getItem('ethereal_awd'), null);
        const legacyAura = localStorage.getItem('ethereal_aura');

        const hasLegacy = !!(legacyCd || legacyMem || legacyLet || legacyWish || legacyAwd || legacyAura);
        if (!hasLegacy) return { state: getDefaultState(), legacyMemories: [] };

        const st = getDefaultState();
        if (legacyAura) st.aura = mapLegacyAura(legacyAura);
        if (legacyCd && legacyCd.date) {
            st.countdown = {
                title: legacyCd.title || 'Kavuşmamıza',
                date: legacyCd.date,
                createdAt: new Date().toISOString()
            };
        }
        if (Array.isArray(legacyLet)) {
            st.letters = legacyLet.map(l => ({
                id: genId('let'),
                title: l.title || 'Zaman Mektubu',
                content: l.content || '',
                date: l.date || new Date().toISOString().slice(0, 16),
                seal: 'rose',
                createdAt: new Date().toISOString(),
                opened: false
            }));
        }
        if (Array.isArray(legacyWish) && legacyWish.length) {
            st.wishes = legacyWish.map(w => ({
                id: genId('w'),
                text: w.t || w.text || '',
                category: w.category || 'romantik',
                done: Boolean(w.c || w.done),
                createdAt: new Date().toISOString(),
                doneAt: (w.c || w.done) ? new Date().toISOString() : null
            })).filter(w => w.text);
        }
        if (Array.isArray(legacyAwd)) {
            const nowIso = new Date().toISOString();
            legacyAwd.forEach(id => {
                if (typeof id === 'string') st.awards[id] = nowIso;
            });
        }

        const legacyMemories = [];
        if (Array.isArray(legacyMem)) {
            legacyMem.forEach(m => {
                if (m && m.img) {
                    legacyMemories.push({
                        id: genId('mem'),
                        img: m.img,
                        note: m.note || '',
                        location: '',
                        tag: 'gunluk',
                        date: m.date || new Date().toISOString().slice(0, 10),
                        createdAt: new Date().toISOString()
                    });
                }
            });
        }
        return { state: st, legacyMemories };
    }

    // ---- IndexedDB Wrapper with localStorage fallback ----
    let dbPromise = null;
    let useFallback = false;

    function openDB() {
        if (useFallback) return Promise.resolve(null);
        if (dbPromise) return dbPromise;
        if (!root.indexedDB) {
            useFallback = true;
            return Promise.resolve(null);
        }
        dbPromise = new Promise(resolve => {
            try {
                const req = root.indexedDB.open(DB_NAME, DB_VERSION);
                req.onupgradeneeded = function (ev) {
                    const db = ev.target.result;
                    if (!db.objectStoreNames.contains(STORE_NAME)) {
                        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    }
                    if (!db.objectStoreNames.contains(VOICE_STORE)) {
                        db.createObjectStore(VOICE_STORE, { keyPath: 'id' });
                    }
                };
                req.onsuccess = function (ev) { resolve(ev.target.result); };
                req.onerror = function () { useFallback = true; resolve(null); };
                req.onblocked = function () { useFallback = true; resolve(null); };
            } catch (e) {
                useFallback = true;
                resolve(null);
            }
        });
        return dbPromise;
    }

    function readFallbackMemories() {
        return safeJsonParse(localStorage.getItem(MEM_FALLBACK_KEY), []) || [];
    }

    function writeFallbackMemories(list) {
        try {
            localStorage.setItem(MEM_FALLBACK_KEY, JSON.stringify(list));
            return true;
        } catch (e) {
            return false;
        }
    }

    async function getAllMemories() {
        const db = await openDB();
        if (!db) return readFallbackMemories();
        return new Promise(resolve => {
            try {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const req = tx.objectStore(STORE_NAME).getAll();
                req.onsuccess = () => {
                    const rows = Array.isArray(req.result) ? req.result : [];
                    rows.sort((a, b) => (b.createdAt || b.date || '').localeCompare(a.createdAt || a.date || ''));
                    resolve(rows);
                };
                req.onerror = () => resolve(readFallbackMemories());
            } catch (e) {
                resolve(readFallbackMemories());
            }
        });
    }

    async function putMemory(mem) {
        const item = Object.assign({ id: genId('mem'), createdAt: new Date().toISOString() }, mem);
        const db = await openDB();
        if (!db) {
            const list = readFallbackMemories().filter(x => x.id !== item.id);
            list.unshift(item);
            if (!writeFallbackMemories(list)) {
                throw new Error('Depolama alanı doldu.');
            }
            return item;
        }
        return new Promise((resolve, reject) => {
            try {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                tx.objectStore(STORE_NAME).put(item);
                tx.oncomplete = () => resolve(item);
                tx.onerror = () => reject(tx.error || new Error('Anı kaydedilemedi.'));
            } catch (e) {
                reject(e);
            }
        });
    }

    async function deleteMemory(id) {
        const db = await openDB();
        if (!db) {
            const list = readFallbackMemories().filter(x => x.id !== id);
            writeFallbackMemories(list);
            return;
        }
        return new Promise((resolve, reject) => {
            try {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                tx.objectStore(STORE_NAME).delete(id);
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error || new Error('Anı silinemedi.'));
            } catch (e) {
                reject(e);
            }
        });
    }

    async function clearMemories() {
        const db = await openDB();
        if (!db) {
            localStorage.removeItem(MEM_FALLBACK_KEY);
            return;
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                tx.objectStore(STORE_NAME).clear();
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch (e) {
                resolve();
            }
        });
    }

    function compressImage(file, maxDim, quality) {
        maxDim = maxDim || 960;
        quality = quality || 0.80;
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Görsel okunamadı.'));
            reader.onload = ev => {
                const img = new Image();
                img.onerror = () => reject(new Error('Geçersiz görsel formatı.'));
                img.onload = () => {
                    let w = img.naturalWidth || img.width;
                    let h = img.naturalHeight || img.height;
                    if (w > maxDim || h > maxDim) {
                        const scale = Math.min(maxDim / w, maxDim / h);
                        w = Math.round(w * scale);
                        h = Math.round(h * scale);
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    try {
                        resolve(canvas.toDataURL('image/jpeg', quality));
                    } catch (e) {
                        reject(new Error('Görsel sıkıştırılamadı.'));
                    }
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function saveState(state) {
        try {
            localStorage.setItem(STATE_KEY, JSON.stringify(state));
            return true;
        } catch (e) {
            return false;
        }
    }

    function readFallbackVoices() {
        return safeJsonParse(localStorage.getItem(VOICE_FALLBACK_KEY), []) || [];
    }

    function writeFallbackVoices(list) {
        try {
            localStorage.setItem(VOICE_FALLBACK_KEY, JSON.stringify(list));
            return true;
        } catch (e) {
            return false;
        }
    }

    async function getAllVoices() {
        const db = await openDB();
        if (!db || !db.objectStoreNames.contains(VOICE_STORE)) return readFallbackVoices();
        return new Promise(resolve => {
            try {
                const tx = db.transaction(VOICE_STORE, 'readonly');
                const req = tx.objectStore(VOICE_STORE).getAll();
                req.onsuccess = () => {
                    const rows = Array.isArray(req.result) ? req.result : [];
                    rows.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
                    resolve(rows);
                };
                req.onerror = () => resolve(readFallbackVoices());
            } catch (e) { resolve(readFallbackVoices()); }
        });
    }

    async function putVoice(v) {
        const item = Object.assign({ id: genId('vc'), createdAt: new Date().toISOString() }, v);
        const db = await openDB();
        if (!db || !db.objectStoreNames.contains(VOICE_STORE)) {
            const list = readFallbackVoices().filter(x => x.id !== item.id);
            list.unshift(item);
            if (!writeFallbackVoices(list)) throw new Error('Ses kaydı için depolama alanı doldu.');
            return item;
        }
        return new Promise((resolve, reject) => {
            try {
                const tx = db.transaction(VOICE_STORE, 'readwrite');
                tx.objectStore(VOICE_STORE).put(item);
                tx.oncomplete = () => resolve(item);
                tx.onerror = () => reject(tx.error || new Error('Ses kaydedilemedi.'));
            } catch (e) { reject(e); }
        });
    }

    async function deleteVoice(id) {
        const db = await openDB();
        if (!db || !db.objectStoreNames.contains(VOICE_STORE)) {
            writeFallbackVoices(readFallbackVoices().filter(x => x.id !== id));
            return;
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction(VOICE_STORE, 'readwrite');
                tx.objectStore(VOICE_STORE).delete(id);
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch (e) { resolve(); }
        });
    }

    async function clearVoices() {
        const db = await openDB();
        if (!db || !db.objectStoreNames.contains(VOICE_STORE)) {
            localStorage.removeItem(VOICE_FALLBACK_KEY);
            return;
        }
        return new Promise(resolve => {
            try {
                const tx = db.transaction(VOICE_STORE, 'readwrite');
                tx.objectStore(VOICE_STORE).clear();
                tx.oncomplete = () => resolve();
                tx.onerror = () => resolve();
            } catch (e) { resolve(); }
        });
    }

    async function init() {
        await openDB();
        const existingRaw = localStorage.getItem(STATE_KEY);
        if (existingRaw) {
            const state = normalizeState(safeJsonParse(existingRaw, null));
            const memories = await getAllMemories();
            const voices = await getAllVoices();
            return { state, memories, voices, migrated: false };
        }

        const { state, legacyMemories } = readLegacyMigration();
        const migrated = legacyMemories.length > 0 || Boolean(
            localStorage.getItem('ethereal_cd') ||
            localStorage.getItem('ethereal_let') ||
            localStorage.getItem('ethereal_wish') ||
            localStorage.getItem('ethereal_aura')
        );
        saveState(state);

        if (legacyMemories.length) {
            for (let i = 0; i < legacyMemories.length; i++) {
                try {
                    await putMemory(legacyMemories[i]);
                } catch (e) {
                    break;
                }
            }
        }
        const memories = await getAllMemories();
        const voices = await getAllVoices();
        return { state, memories, voices, migrated };
    }

    async function exportAll(state) {
        const memories = await getAllMemories();
        const voices = await getAllVoices();
        const payload = {
            app: 'Ethereal',
            version: 7,
            exportedAt: new Date().toISOString(),
            state,
            memories,
            voices
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ethereal-yedek-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        return payload;
    }

    async function importAll(jsonString) {
        const parsed = safeJsonParse(jsonString, null);
        if (!parsed || typeof parsed !== 'object' || !parsed.state) {
            return { ok: false, error: 'Geçersiz yedek dosyası. Lütfen Ethereal yedek (.json) dosyası seç.' };
        }
        const nextState = normalizeState(parsed.state);
        if (!saveState(nextState)) {
            return { ok: false, error: 'Tarayıcı depolama alanı dolu olduğu için kaydedilemedi.' };
        }
        let memoryCount = 0;
        if (Array.isArray(parsed.memories)) {
            await clearMemories();
            for (let i = 0; i < parsed.memories.length; i++) {
                const m = parsed.memories[i];
                if (m && m.img) {
                    try {
                        await putMemory(m);
                        memoryCount++;
                    } catch (e) { /* skip */ }
                }
            }
        }
        if (Array.isArray(parsed.voices)) {
            await clearVoices();
            for (let i = 0; i < parsed.voices.length; i++) {
                const v = parsed.voices[i];
                if (v && v.dataUrl) {
                    try { await putVoice(v); } catch (e) { /* skip */ }
                }
            }
        }
        const memories = await getAllMemories();
        const voices = await getAllVoices();
        return { ok: true, state: nextState, memories, voices, memoryCount };
    }

    async function resetAll() {
        localStorage.removeItem(STATE_KEY);
        localStorage.removeItem(MEM_FALLBACK_KEY);
        localStorage.removeItem(VOICE_FALLBACK_KEY);
        localStorage.removeItem('ethereal_cd');
        localStorage.removeItem('ethereal_mem');
        localStorage.removeItem('ethereal_let');
        localStorage.removeItem('ethereal_wish');
        localStorage.removeItem('ethereal_awd');
        localStorage.removeItem('ethereal_aura');
        await clearMemories();
        await clearVoices();
        const state = getDefaultState();
        saveState(state);
        return { state, memories: [], voices: [] };
    }

    Ethereal.escapeHtml = escapeHtml;
    Ethereal.genId = genId;
    Ethereal.Storage = {
        STATE_KEY,
        getDefaultState,
        normalizeState,
        migrateLegacy: readLegacyMigration,
        init,
        saveState,
        getAllMemories,
        addMemory: putMemory,
        updateMemory: putMemory,
        deleteMemory,
        clearMemories,
        getAllVoices,
        addVoice: putVoice,
        deleteVoice,
        clearVoices,
        compressImage,
        exportAll,
        importAll,
        resetAll
    };
})(window);
