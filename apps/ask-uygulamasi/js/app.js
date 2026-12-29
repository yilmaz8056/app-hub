/* ============================================================
   ETHEREAL v4.0 — Main Application Controller
   ============================================================ */
(function (root) {
    'use strict';

    const Ethereal = (root.Ethereal = root.Ethereal || {});
    const $ = (id) => document.getElementById(id);
    const esc = () => Ethereal.escapeHtml;
    const vibrate = (pattern) => {
        try { if (navigator.vibrate) navigator.vibrate(pattern || 35); } catch (e) { /* noop */ }
    };

    // ---------------------------------------------------------
    // Pure Local-Timezone Date Engine (exposed for unit tests)
    // ---------------------------------------------------------
    function parseLocalDate(str) {
        if (!str) return new Date(NaN);
        const s = String(str).trim();
        const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
        if (dateOnly) {
            return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]), 0, 0, 0, 0);
        }
        const dateTime = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(s);
        if (dateTime) {
            return new Date(
                Number(dateTime[1]), Number(dateTime[2]) - 1, Number(dateTime[3]),
                Number(dateTime[4]), Number(dateTime[5]), Number(dateTime[6] || 0), 0
            );
        }
        return new Date(s);
    }

    function startOfDay(d) {
        return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
    }

    function isLeapYear(y) {
        return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
    }

    function makeSafeAnnualDate(year, month, day) {
        // Handles Feb 29 gracefully on non-leap years (uses Feb 28)
        if (month === 1 && day === 29 && !isLeapYear(year)) {
            return new Date(year, 1, 28, 0, 0, 0, 0);
        }
        return new Date(year, month, day, 0, 0, 0, 0);
    }

    function formatDateKey(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function formatTurkishDate(str) {
        const d = parseLocalDate(str);
        if (isNaN(d.getTime())) return str || '';
        const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }

    function computeTogetherDuration(startDateStr, now) {
        const current = now instanceof Date ? now : new Date();
        const start = parseLocalDate(startDateStr);
        if (isNaN(start.getTime()) || current < start) {
            return { years: 0, months: 0, days: 0, totalDays: 0, hours: 0, minutes: 0, seconds: 0 };
        }

        const totalDays = Math.floor((startOfDay(current) - startOfDay(start)) / 86400000);
        let years = current.getFullYear() - start.getFullYear();
        let months = current.getMonth() - start.getMonth();
        let days = current.getDate() - start.getDate();

        if (days < 0) {
            months -= 1;
            const prevMonthDays = new Date(current.getFullYear(), current.getMonth(), 0).getDate();
            days += prevMonthDays;
        }
        if (months < 0) {
            years -= 1;
            months += 12;
        }
        return {
            years: Math.max(0, years),
            months: Math.max(0, months),
            days: Math.max(0, days),
            totalDays: Math.max(0, totalDays),
            hours: current.getHours(),
            minutes: current.getMinutes(),
            seconds: current.getSeconds()
        };
    }

    function computeMilestoneStatus(milestone, now) {
        const current = startOfDay(now instanceof Date ? now : new Date());
        const base = parseLocalDate(milestone.date);
        if (isNaN(base.getTime())) {
            return { days: 0, label: 'GEÇERSİZ', isToday: false, isPast: false, targetDate: null, count: null, progress: 0 };
        }

        if (milestone.recurring) {
            let year = current.getFullYear();
            let target = makeSafeAnnualDate(year, base.getMonth(), base.getDate());
            if (target < current) {
                year += 1;
                target = makeSafeAnnualDate(year, base.getMonth(), base.getDate());
            }
            const days = Math.round((target - current) / 86400000);
            const prevYearTarget = makeSafeAnnualDate(target.getFullYear() - 1, base.getMonth(), base.getDate());
            const yearSpan = Math.max(1, Math.round((target - prevYearTarget) / 86400000));
            const progress = Math.min(100, Math.max(0, ((yearSpan - days) / yearSpan) * 100));
            const count = Math.max(1, target.getFullYear() - base.getFullYear());
            return {
                days,
                label: days === 0 ? 'BUGÜN!' : 'GÜN KALDI',
                isToday: days === 0,
                isPast: false,
                targetDate: target,
                count,
                progress
            };
        }

        const diffDays = Math.round((startOfDay(base) - current) / 86400000);
        if (diffDays === 0) {
            return { days: 0, label: 'BUGÜN!', isToday: true, isPast: false, targetDate: base, count: null, progress: 100 };
        }
        if (diffDays > 0) {
            return { days: diffDays, label: 'GÜN KALDI', isToday: false, isPast: false, targetDate: base, count: null, progress: Math.max(4, Math.min(96, 100 - (diffDays / 365) * 100)) };
        }
        return { days: Math.abs(diffDays), label: 'GÜN OLDU', isToday: false, isPast: true, targetDate: base, count: null, progress: 100 };
    }

    function computeNextSpotlightMilestone(startDateStr, milestones, now) {
        const current = startOfDay(now instanceof Date ? now : new Date());
        const candidates = [];

        // Upcoming custom milestones
        (milestones || []).forEach(m => {
            const st = computeMilestoneStatus(m, current);
            if (!st.isPast && st.targetDate) {
                candidates.push({
                    name: m.name + (m.recurring && st.count ? ` (${st.count}.)` : ''),
                    icon: m.icon || '✨',
                    days: st.days,
                    dateStr: formatTurkishDate(formatDateKey(st.targetDate)),
                    progress: st.progress
                });
            }
        });

        // Next round day milestone (100, 200, ... 500, 1000, 1500, 2000...)
        const start = parseLocalDate(startDateStr);
        if (!isNaN(start.getTime())) {
            const totalDays = Math.max(0, Math.floor((current - startOfDay(start)) / 86400000));
            const step = totalDays < 1000 ? 100 : 500;
            const nextRound = (Math.floor(totalDays / step) + 1) * step;
            const prevRound = nextRound - step;
            const remain = nextRound - totalDays;
            const target = new Date(startOfDay(start).getTime() + nextRound * 86400000);
            candidates.push({
                name: `${nextRound}. Günümüz`,
                icon: '💫',
                days: remain,
                dateStr: formatTurkishDate(formatDateKey(target)),
                progress: Math.min(100, Math.max(0, ((totalDays - prevRound) / step) * 100))
            });
        }

        if (!candidates.length) {
            return { name: 'Birlikte Her Gün', icon: '💕', days: 0, dateStr: formatTurkishDate(formatDateKey(current)), progress: 100 };
        }
        candidates.sort((a, b) => a.days - b.days);
        return candidates[0];
    }

    Ethereal.DateEngine = {
        parseLocalDate,
        computeTogetherDuration,
        computeMilestoneStatus,
        computeNextSpotlightMilestone,
        formatTurkishDate,
        formatDateKey
    };

    // If running inside Node for unit tests (no document), stop here cleanly
    if (typeof document === 'undefined') return;

    // ---------------------------------------------------------
    // Live App State & UI References
    // ---------------------------------------------------------
    let state = null;
    let memories = [];
    let voices = [];
    let activeVoiceAudio = null;
    let activeVoiceId = null;
    let activeTab = 'home';
    let dailyOffset = 0;
    let currentQuoteText = '';
    let gardenUnlocked = false;

    let memFilter = 'all';
    let wishFilter = 'all';
    let wheelCategory = 'all';
    let lastWheelPick = null;
    let selectedCouponId = null;
    let questionTier = 'tatli';
    let questionIndex = 0;
    let cardStyle = 'rose';
    let lightboxIndex = -1;
    let holdTimer = null;
    let chargeRaf = null;
    let chargeStartTs = 0;
    let volSaveTimer = null;

    // v5.0 feature state
    let lastReasonText = '';
    let starMapDateMode = 'meet';
    let starMapCustomDate = null;
    let starMapShowLines = true;
    let starMapRotDeg = 0;
    let starMapDragX = null;

    let storyTimer = null;
    let storyIdx = 0;
    let storyProgress = 0;
    let storyPaused = false;
    let storySlides = [];

    let quizState = { phase: 'intro', questions: [], p1: [], p2: [], idx: 0 };
    let memViewMode = 'grid'; // 'grid' | 'deck'
    let memDeckIdx = 0;

    // ---- Toast Notifications (supports interactive Undo action) ----
    function toast(msg, opts) {
        const container = $('toast-container');
        if (!container) return;
        const el = document.createElement('div');
        el.className = 'toast';
        const span = document.createElement('span');
        span.textContent = msg;
        el.appendChild(span);

        const duration = (opts && opts.duration) || (opts && opts.onUndo ? 4500 : 2800);
        let undone = false;
        if (opts && typeof opts.onUndo === 'function') {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'toast-undo-btn';
            btn.textContent = opts.undoLabel || 'Geri Al';
            btn.onclick = () => {
                if (undone) return;
                undone = true;
                opts.onUndo();
                el.remove();
            };
            el.appendChild(btn);
        }
        container.appendChild(el);
        setTimeout(() => {
            if (undone) return;
            el.classList.add('out');
            setTimeout(() => el.remove(), 260);
        }, duration);
    }

    function save() {
        const ok = Ethereal.Storage.saveState(state);
        if (!ok) toast('Depolama alanı dolu — lütfen yedek al.');
    }

    function coupleLabel() {
        const p1 = (state.profile.partner1 || 'Sen').trim();
        const p2 = (state.profile.partner2 || 'Ben').trim();
        return `${p1} & ${p2}`;
    }

    function initialsLabel() {
        const p1 = (state.profile.partner1 || 'S').trim()[0] || 'S';
        const p2 = (state.profile.partner2 || 'B').trim()[0] || 'B';
        return `${p1}&${p2}`.toUpperCase();
    }

    function unlockAward(id) {
        if (!state.awards || state.awards[id]) return;
        const meta = Ethereal.CONTENT.awards.find(a => a.id === id);
        if (!meta) return;
        state.awards[id] = new Date().toISOString();
        save();
        renderAwards();
        Ethereal.Audio.playChime();
        Ethereal.FX.burstConfetti();
        vibrate([60, 40, 80]);
        toast(`🏆 Rozet kazanıldı: ${meta.icon} ${meta.name}!`);
    }

    // ---- Modal & Lightbox Helpers ----
    function openModal(html) {
        const base = $('modal-base');
        const surface = $('modal-surface');
        if (!base || !surface) return;
        surface.innerHTML = html + `<button type="button" class="modal-close-link" id="close-modal-btn">Kapat</button>`;
        base.classList.add('active');
        $('close-modal-btn').onclick = closeModal;
    }

    function closeModal() {
        const base = $('modal-base');
        if (base) base.classList.remove('active');
    }

    function openConfirm(title, message, confirmLabel, onConfirm, isDanger) {
        openModal(`
            <h3>${esc()(title)}</h3>
            <p style="font-size:13.5px; color:var(--c-muted); line-height:1.5;">${esc()(message)}</p>
            <div class="modal-btn-row">
                <button type="button" class="liquid-btn soft flex-1" id="cfm-cancel">Vazgeç</button>
                <button type="button" class="liquid-btn ${isDanger ? 'danger' : ''} flex-1" id="cfm-ok">${esc()(confirmLabel || 'Onayla')}</button>
            </div>
        `);
        $('cfm-cancel').onclick = closeModal;
        $('cfm-ok').onclick = () => {
            closeModal();
            if (typeof onConfirm === 'function') onConfirm();
        };
    }

    function closeLightbox() {
        const base = $('lightbox-base');
        if (base) base.classList.remove('active');
    }

    // ---- Tab Navigation ----
    function switchTab(tabId) {
        activeTab = tabId;
        document.querySelectorAll('.tab-view').forEach(v => {
            v.classList.toggle('active', v.getAttribute('data-view') === tabId);
        });
        document.querySelectorAll('.nav-tab').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
        });
        root.scrollTo({ top: 0, behavior: 'smooth' });

        if (Ethereal.Magic && Ethereal.Magic.LivingOrb) {
            Ethereal.Magic.LivingOrb.setPaused(tabId !== 'home');
            Ethereal.Magic.DualTouchSync.setPaused(tabId !== 'home');
        }
        if (Ethereal.Studio && Ethereal.Studio.LivingGarden) {
            Ethereal.Studio.LivingGarden.setPaused(tabId !== 'vault');
        }
        if (tabId === 'home' && Ethereal.Magic) {
            setTimeout(() => {
                Ethereal.Magic.LivingOrb.redraw();
                Ethereal.Magic.DualTouchSync.redraw();
            }, 60);
        } else if (tabId === 'play') {
            setTimeout(() => {
                Ethereal.FX.DateWheel.redraw();
                mountActiveCouponScratch();
                refreshShareCard();
            }, 60);
        } else if (tabId === 'timeline') {
            setTimeout(() => renderStarMap(), 60);
        } else if (tabId === 'vault') {
            setTimeout(() => {
                if (Ethereal.Studio && Ethereal.Studio.LivingGarden) {
                    Ethereal.Studio.LivingGarden.redraw();
                }
            }, 60);
        }
    }

    // ---- Aura System ----
    function renderAuraPopover() {
        const pop = $('aura-popover');
        if (!pop) return;
        pop.innerHTML = Ethereal.CONTENT.auras.map(a => `
            <button type="button" class="aura-option ${state.aura === a.id ? 'active' : ''}" data-aura-pick="${a.id}" role="menuitem">
                <span class="ao-icon">${a.icon}</span>
                <span class="ao-text">
                    <strong>${esc()(a.name)}</strong>
                    <small>${esc()(a.subtitle)}</small>
                </span>
            </button>
        `).join('');
        pop.querySelectorAll('[data-aura-pick]').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                applyAura(btn.getAttribute('data-aura-pick'), true);
                pop.classList.add('hidden');
            };
        });
    }

    function applyAura(auraId, userTriggered) {
        const meta = Ethereal.CONTENT.auras.find(a => a.id === auraId) || Ethereal.CONTENT.auras[0];
        state.aura = meta.id;
        document.body.setAttribute('data-aura', meta.id);
        const themeMeta = $('meta-theme-color');
        if (themeMeta) themeMeta.setAttribute('content', meta.themeColor);
        const iconEl = $('aura-active-icon');
        if (iconEl) iconEl.textContent = meta.icon;
        Ethereal.FX.AuraCanvas.setAura(meta.id);
        renderAuraPopover();
        if (userTriggered) {
            save();
            toast(`${meta.icon} ${meta.name} atmosferi açıldı`);
            if (state.audioPrefs.autoAuraAudio && meta.soundscapeId) {
                Ethereal.Audio.playSoundscape(meta.soundscapeId);
                unlockAward('a_1');
            }
        }
    }

    // ---- Home Renders ----
    function renderHeaderAndHero() {
        const p1Raw = (state.profile.partner1 || 'Sen').trim();
        const p2Raw = (state.profile.partner2 || 'Ben').trim();
        const p1 = esc()(p1Raw);
        const p2 = esc()(p2Raw);
        $('brand-monogram').textContent = initialsLabel();
        $('topbar-couple-names').textContent = coupleLabel();
        $('hero-couple-names').innerHTML = `${p1} <span class="amp">&amp;</span> ${p2}`;

        const av1 = $('hero-avatar-1');
        const av2 = $('hero-avatar-2');
        if (av1) {
            av1.innerHTML = state.profile.avatar1
                ? `<img src="${esc()(state.profile.avatar1)}" alt="${p1}">`
                : esc()((p1Raw[0] || 'S').toUpperCase());
        }
        if (av2) {
            av2.innerHTML = state.profile.avatar2
                ? `<img src="${esc()(state.profile.avatar2)}" alt="${p2}">`
                : esc()((p2Raw[0] || 'B').toUpperCase());
        }
        const curtainMono = $('curtain-monogram');
        if (curtainMono) curtainMono.textContent = initialsLabel();
        if (Ethereal.Magic && Ethereal.Magic.LivingOrb) {
            Ethereal.Magic.LivingOrb.setStats({
                memories: memories.length,
                wishesDone: state.wishes.filter(w => w.done).length,
                letters: state.letters.length
            });
        }

        const hr = new Date().getHours();
        let greet = 'İyi ki varsın...';
        if (hr >= 5 && hr < 12) greet = 'Günaydın sevgilim...';
        else if (hr >= 12 && hr < 18) greet = 'Güzel bir gün olsun...';
        else if (hr >= 18 && hr < 23) greet = 'İyi akşamlar birtanem...';
        else greet = 'Yıldızların altında...';
        $('hero-greeting').textContent = greet;
        tickLiveClocks();
    }

    function tickLiveClocks() {
        const now = new Date();
        const dur = computeTogetherDuration(state.profile.startDate, now);
        $('hero-total-days').textContent = dur.totalDays;
        $('hero-years').textContent = dur.years;
        $('hero-months').textContent = dur.months;
        $('hero-days').textContent = dur.days;
        $('hero-live-hms').textContent =
            `${String(dur.hours).padStart(2, '0')}:${String(dur.minutes).padStart(2, '0')}:${String(dur.seconds).padStart(2, '0')}`;

        // Countdown
        const cd = state.countdown || {};
        $('cd-title-label').textContent = cd.title || 'Beklenen An';
        const target = parseLocalDate(cd.date);
        const diff = target.getTime() - now.getTime();
        const grid = $('countdown-display');
        const celeb = $('cd-celebrate');
        const meta = $('cd-target-meta');
        const fill = $('cd-progress-fill');

        if (isNaN(target.getTime())) {
            meta.textContent = 'Bir tarih belirlemek için kalem simgesine dokun';
            fill.style.width = '0%';
            return;
        }

        meta.textContent = `Hedef: ${formatTurkishDate(cd.date)}`;

        if (diff <= 0) {
            grid.classList.add('hidden');
            celeb.classList.remove('hidden');
            fill.style.width = '100%';
        } else {
            grid.classList.remove('hidden');
            celeb.classList.add('hidden');
            const d = Math.floor(diff / 86400000);
            const h = Math.floor((diff % 86400000) / 3600000);
            const m = Math.floor((diff % 3600000) / 60000);
            const s = Math.floor((diff % 60000) / 1000);
            $('cd-days').textContent = d;
            $('cd-hours').textContent = String(h).padStart(2, '0');
            $('cd-mins').textContent = String(m).padStart(2, '0');
            $('cd-secs').textContent = String(s).padStart(2, '0');

            const created = cd.createdAt ? new Date(cd.createdAt).getTime() : (now.getTime() - 30 * 86400000);
            const totalSpan = Math.max(86400000, target.getTime() - created);
            const pct = Math.max(2, Math.min(100, ((totalSpan - diff) / totalSpan) * 100));
            fill.style.width = pct.toFixed(1) + '%';
        }
    }

    function getCurrentAffirmation() {
        const list = Ethereal.CONTENT.affirmations;
        const now = new Date();
        const doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
        return list[(doy + dailyOffset) % list.length];
    }

    function renderDailyNote() {
        const note = getCurrentAffirmation();
        $('daily-affirmation-text').textContent = note;
        const isFav = state.favoriteQuotes.includes(note);
        const favBtn = $('daily-fav-btn');
        favBtn.classList.toggle('active', isFav);
        favBtn.innerHTML = isFav ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
        const favCountEl = $('vault-favs-count');
        if (favCountEl) favCountEl.textContent = `${state.favoriteQuotes.length} kayıtlı sevgi notu`;
    }

    function openFavoritesModal() {
        const renderList = () => {
            if (!state.favoriteQuotes.length) {
                openModal(`<h3>Favori Sözlerimiz</h3><div class="empty-state"><span class="es-emoji">🔖</span>Henüz kayıtlı not yok. Günün Notu veya Sevgi Notu’ndan kalp simgesine dokun!</div>`);
                return;
            }
            openModal(`
                <h3>Favori Sözlerimiz (${state.favoriteQuotes.length})</h3>
                <div class="fav-list">
                    ${state.favoriteQuotes.map((q, idx) => `
                        <div class="fav-item">
                            <p>${esc()(q)}</p>
                            <div class="fav-item-actions">
                                <button type="button" class="chip-btn" data-fav-copy="${idx}"><i class="fa-regular fa-copy"></i> Kopyala</button>
                                <button type="button" class="chip-btn accent" data-fav-card="${idx}"><i class="fa-solid fa-palette"></i> Kart Yap</button>
                                <button type="button" class="chip-btn" data-fav-del="${idx}"><i class="fa-regular fa-trash-can"></i></button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `);
            $('modal-surface').querySelectorAll('[data-fav-copy]').forEach(btn => {
                btn.onclick = () => {
                    const txt = state.favoriteQuotes[Number(btn.getAttribute('data-fav-copy'))];
                    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
                    toast('📋 Kopyalandı');
                };
            });
            $('modal-surface').querySelectorAll('[data-fav-card]').forEach(btn => {
                btn.onclick = () => {
                    const txt = state.favoriteQuotes[Number(btn.getAttribute('data-fav-card'))];
                    closeModal();
                    $('card-custom-text').value = txt;
                    switchTab('play');
                    setTimeout(() => {
                        refreshShareCard();
                        $('share-card-canvas').scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 120);
                };
            });
            $('modal-surface').querySelectorAll('[data-fav-del]').forEach(btn => {
                btn.onclick = () => {
                    const idx = Number(btn.getAttribute('data-fav-del'));
                    const removed = state.favoriteQuotes.splice(idx, 1)[0];
                    save(); renderDailyNote(); renderList();
                    toast('Favorilerden çıkarıldı', {
                        onUndo: () => {
                            state.favoriteQuotes.splice(idx, 0, removed);
                            save(); renderDailyNote();
                        }
                    });
                };
            });
        };
        renderList();
    }

    function openAddReasonModal() {
        openModal(`
            <h3>Kendi Sebebini Ekle</h3>
            <div class="field-group">
                <label>Onu Sevmenin Bir Sebebi</label>
                <textarea id="rsn-in-text" class="ethereal-textarea" rows="3" maxlength="140" placeholder="Örn: Sabahları uykulu sesinle günaydın demen..."></textarea>
            </div>
            <button type="button" class="liquid-btn full" id="rsn-save-btn">Kavanoza Bırak</button>
        `);
        $('rsn-save-btn').onclick = () => {
            const text = $('rsn-in-text').value.trim();
            if (!text) return toast('Lütfen bir sebep yaz.');
            state.customReasons.unshift(text);
            save(); closeModal();
            toast('🫙 Sebebin kavanoza eklendi!');
        };
    }

    function drawReasonFromJar() {
        const pool = (state.customReasons || []).concat(Ethereal.CONTENT.loveReasons || []);
        if (!pool.length) return;
        const idx = Math.floor(Math.random() * pool.length);
        const pick = pool[idx];
        lastReasonText = pick;
        const box = $('reason-slip-box');
        box.classList.remove('hidden');
        $('reason-num-lbl').textContent = idx < (state.customReasons || []).length
            ? `Senin Notun #${idx + 1}`
            : `Sebep #${idx + 1}`;
        $('reason-slip-text').textContent = pick;
        Ethereal.Audio.playChime();
        Ethereal.FX.spawnFloatingHearts(4);
        vibrate(25);
    }

    function renderHeartbeatStats() {
        const sup = state.stats.supernovas || 0;
        $('heartbeat-count-badge').textContent = sup > 0
            ? `${state.stats.heartbeats || 0} atış • ${sup} ✨`
            : `${state.stats.heartbeats || 0} atış`;
    }

    function renderMoods() {
        const container = $('mood-selector');
        const todayKey = formatDateKey(new Date());
        const todayEntry = state.moods[todayKey];
        const C = Ethereal.CONTENT;

        container.innerHTML = C.moods.map(m => `
            <button type="button" class="mood-tile ${todayEntry && todayEntry.mood === m.id ? 'active' : ''}" data-mood-id="${m.id}">
                <span class="me">${m.emoji}</span>
                <span class="ml">${esc()(m.label)}</span>
            </button>
        `).join('');

        container.querySelectorAll('[data-mood-id]').forEach(btn => {
            btn.onclick = () => {
                const moodId = btn.getAttribute('data-mood-id');
                const existingNote = (state.moods[todayKey] && state.moods[todayKey].note) || '';
                state.moods[todayKey] = { mood: moodId, note: existingNote, updatedAt: new Date().toISOString() };
                save();
                renderMoods();
                vibrate(30);
                Ethereal.Audio.playChime();
                unlockAward('f_1');
            };
        });

        const badge = $('mood-today-badge');
        const replyBox = $('mood-reply-box');
        const noteInp = $('mood-note-input');
        if (todayEntry) {
            const info = C.moods.find(x => x.id === todayEntry.mood);
            if (info) {
                badge.textContent = `${info.emoji} ${info.label}`;
                replyBox.classList.remove('hidden');
                $('mood-feedback').textContent = info.message;
                $('mood-action-hint').textContent = `Küçük öneri: ${info.action}`;
                if (noteInp) noteInp.value = todayEntry.note || '';
            }
        } else {
            badge.textContent = 'Seçilmedi';
            replyBox.classList.add('hidden');
        }

        // Last 7 days strip (tappable to view past mood + note)
        const strip = $('mood-week-strip');
        const dayNames = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
        const cells = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const k = formatDateKey(d);
            const ent = state.moods[k];
            const info = ent ? C.moods.find(x => x.id === ent.mood) : null;
            cells.push(`
                <button type="button" class="mood-day-dot" data-mood-day="${k}" title="${formatTurkishDate(k)}">
                    <span class="md-e">${info ? info.emoji : '·'}</span>
                    <span class="md-l">${dayNames[d.getDay()]}</span>
                </button>
            `);
        }
        strip.innerHTML = cells.join('');
        strip.querySelectorAll('[data-mood-day]').forEach(btn => {
            btn.onclick = () => {
                const k = btn.getAttribute('data-mood-day');
                const ent = state.moods[k];
                if (!ent) return toast(`${formatTurkishDate(k)}: Kayıt yok`);
                const info = C.moods.find(x => x.id === ent.mood);
                const msg = `${formatTurkishDate(k)} • ${info ? info.emoji + ' ' + info.label : ''}${ent.note ? ' — “' + ent.note + '”' : ''}`;
                toast(msg, { duration: 3800 });
            };
        });
    }

    // ---- Timeline & Capsule Renders ----
    function renderMilestones() {
        const spot = computeNextSpotlightMilestone(state.profile.startDate, state.milestones, new Date());
        $('spotlight-icon').textContent = spot.icon;
        $('spotlight-name').textContent = spot.name;
        $('spotlight-meta').textContent = spot.dateStr;
        $('spotlight-days-num').textContent = spot.days === 0 ? '🎉' : spot.days;
        $('spotlight-days-lbl').textContent = spot.days === 0 ? 'bugün!' : 'gün kaldı';
        const circ = 219.91;
        $('spotlight-ring-fg').setAttribute('stroke-dashoffset', (circ - (circ * spot.progress) / 100).toFixed(2));

        const list = $('milestones-list');
        if (!state.milestones.length) {
            list.innerHTML = `<div class="empty-state"><span class="es-emoji">📅</span>Henüz önemli gün eklenmemiş.</div>`;
            return;
        }
        const now = new Date();
        // Sort upcoming soonest first, then past milestones
        const enriched = state.milestones.map(m => ({ m, st: computeMilestoneStatus(m, now) }));
        enriched.sort((a, b) => {
            if (a.st.isPast !== b.st.isPast) return a.st.isPast ? 1 : -1;
            return a.st.days - b.st.days;
        });

        const monthsShort = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
        list.innerHTML = enriched.map(({ m, st }) => {
            const base = parseLocalDate(m.date);
            const dayMonth = !isNaN(base.getTime()) ? `${base.getDate()} ${monthsShort[base.getMonth()]}` : m.date;
            const subtitle = m.recurring
                ? `${dayMonth} <span class="ms-tag">Her yıl${st.count ? ` • ${st.count}.` : ''}</span>`
                : formatTurkishDate(m.date);
            return `
                <div class="milestone-row">
                    <div class="ms-icon">${esc()(m.icon || '✨')}</div>
                    <div class="ms-body">
                        <strong>${esc()(m.name)}</strong>
                        <small>${subtitle}</small>
                    </div>
                    <div class="ms-right ${st.isToday ? 'today' : ''}">
                        <strong class="tabular">${st.isToday ? 'BUGÜN!' : st.days}</strong>
                        <small>${st.isToday ? 'KUTLA 🎉' : st.label}</small>
                    </div>
                    <button type="button" class="micro-icon-btn" data-edit-ms="${m.id}" aria-label="Düzenle" title="Düzenle">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                </div>
            `;
        }).join('');

        list.querySelectorAll('[data-edit-ms]').forEach(btn => {
            btn.onclick = () => openMilestoneModal(btn.getAttribute('data-edit-ms'));
        });
    }

    function openMilestoneModal(editId) {
        const existing = editId ? state.milestones.find(m => m.id === editId) : null;
        const icons = Ethereal.CONTENT.milestoneIcons;
        let pickedIcon = existing ? (existing.icon || '✨') : '✨';

        openModal(`
            <h3>${existing ? 'Önemli Günü Düzenle' : 'Yeni Önemli Gün'}</h3>
            <div class="field-group">
                <label>Başlık</label>
                <input type="text" id="ms-in-name" class="ethereal-input" maxlength="60" placeholder="Örn: İlk Tatilimiz" value="${esc()(existing ? existing.name : '')}">
            </div>
            <div class="field-group">
                <label>Tarih</label>
                <input type="date" id="ms-in-date" class="ethereal-input" value="${esc()(existing ? existing.date : formatDateKey(new Date()))}">
            </div>
            <div class="field-group">
                <label>Simge</label>
                <div class="emoji-picker-row" id="ms-icon-picker">
                    ${icons.map(ic => `<button type="button" class="emoji-choice ${ic === pickedIcon ? 'active' : ''}" data-ic="${ic}">${ic}</button>`).join('')}
                </div>
            </div>
            <label class="toggle-line">
                <input type="checkbox" id="ms-in-rec" ${existing && existing.recurring ? 'checked' : ''}>
                <span>Her yıl tekrarla (doğum günü, yıl dönümü)</span>
            </label>
            <div class="modal-btn-row">
                ${existing ? `<button type="button" class="liquid-btn danger" id="ms-del-btn"><i class="fa-regular fa-trash-can"></i></button>` : ''}
                <button type="button" class="liquid-btn flex-1" id="ms-save-btn">Kaydet</button>
            </div>
        `);

        document.querySelectorAll('#ms-icon-picker .emoji-choice').forEach(btn => {
            btn.onclick = () => {
                pickedIcon = btn.getAttribute('data-ic');
                document.querySelectorAll('#ms-icon-picker .emoji-choice').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        $('ms-save-btn').onclick = () => {
            const name = $('ms-in-name').value.trim();
            const date = $('ms-in-date').value;
            const recurring = $('ms-in-rec').checked;
            if (!name || !date) return toast('Lütfen başlık ve tarih gir.');
            if (existing) {
                existing.name = name; existing.date = date; existing.icon = pickedIcon; existing.recurring = recurring;
                toast('Önemli gün güncellendi ✨');
            } else {
                state.milestones.push({ id: Ethereal.genId('ms'), name, date, icon: pickedIcon, recurring });
                toast('Önemli gün eklendi ✨');
            }
            save(); closeModal(); renderMilestones();
        };

        if (existing && $('ms-del-btn')) {
            $('ms-del-btn').onclick = () => {
                openConfirm('Önemli Günü Sil', `"${existing.name}" listeden kaldırılsın mı?`, 'Sil', () => {
                    state.milestones = state.milestones.filter(m => m.id !== existing.id);
                    save(); renderMilestones(); toast('Silindi');
                }, true);
            };
        }
    }

    function renderLetters() {
        const list = $('vault-list');
        if (!state.letters.length) {
            list.innerHTML = `<div class="empty-state"><span class="es-emoji">✉️</span>Henüz mühürlü mektup yok. Geleceğe ilk notunu bırak!</div>`;
            return;
        }
        const now = Date.now();
        const sorted = state.letters.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
        const formatLockRemain = (ms) => {
            const diffMin = Math.max(1, Math.ceil(ms / 60000));
            if (diffMin < 60) return `${diffMin} dk sonra açılacak`;
            const diffHrs = Math.floor(diffMin / 60);
            if (diffHrs < 24) {
                const remM = diffMin % 60;
                return remM > 0 ? `${diffHrs} sa ${remM} dk sonra açılacak` : `${diffHrs} saat sonra açılacak`;
            }
            return `${Math.ceil(ms / 86400000)} gün sonra açılacak`;
        };
        list.innerHTML = sorted.map(l => {
            const targetMs = parseLocalDate(l.date).getTime();
            const locked = !isNaN(targetMs) && now < targetMs;
            const remainText = locked ? formatLockRemain(targetMs - now) : '';
            const sealObj = Ethereal.CONTENT.waxSeals.find(s => s.id === l.seal) || Ethereal.CONTENT.waxSeals[0];
            return `
                <div class="letter-row" data-letter-id="${l.id}">
                    <div class="wax-seal ${locked ? '' : 'open'}">${locked ? '🔒' : sealObj.emoji}</div>
                    <div class="letter-meta">
                        <strong>${esc()(l.title)}</strong>
                        <small>${locked ? `${remainText} • ${formatTurkishDate(l.date)}` : (l.opened ? 'Okundu • ' : 'Açılmaya hazır! • ') + formatTurkishDate(l.date)}</small>
                    </div>
                    <button type="button" class="micro-icon-btn danger" data-del-letter="${l.id}" aria-label="Sil" title="Sil">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            `;
        }).join('');

        list.querySelectorAll('[data-letter-id]').forEach(row => {
            row.onclick = (e) => {
                if (e.target.closest('[data-del-letter]')) return;
                const l = state.letters.find(x => x.id === row.getAttribute('data-letter-id'));
                if (!l) return;
                const targetMs = parseLocalDate(l.date).getTime();
                if (!isNaN(targetMs) && Date.now() < targetMs) {
                    row.classList.remove('shake');
                    void row.offsetWidth;
                    row.classList.add('shake');
                    vibrate([40, 30, 40]);
                    toast(`🔒 ${formatLockRemain(targetMs - Date.now())}`);
                    return;
                }
                const sealObj = Ethereal.CONTENT.waxSeals.find(s => s.id === l.seal) || Ethereal.CONTENT.waxSeals[0];
                if (Ethereal.Magic && Ethereal.Magic.EnvelopeTheater) {
                    Ethereal.Magic.EnvelopeTheater.open({
                        title: l.title,
                        content: l.content,
                        dateLabel: `Açılış: ${formatTurkishDate(l.date)}`,
                        from: coupleLabel(),
                        sealEmoji: sealObj.emoji,
                        onOpened: () => {
                            if (!l.opened) {
                                l.opened = true;
                                save();
                                renderLetters();
                            }
                        }
                    });
                } else {
                    openModal(`
                        <h3>${esc()(l.title)}</h3>
                        <small style="color:var(--c-muted);">Açılış Tarihi: ${esc()(formatTurkishDate(l.date))}</small>
                        <div class="letter-parchment">${esc()(l.content)}</div>
                    `);
                }
            };
        });

        list.querySelectorAll('[data-del-letter]').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-del-letter');
                const l = state.letters.find(x => x.id === id);
                if (!l) return;
                openConfirm('Mektubu Sil', `"${l.title}" kalıcı olarak silinsin mi?`, 'Sil', () => {
                    state.letters = state.letters.filter(x => x.id !== id);
                    save(); renderLetters(); syncOrbAndGarden(); toast('Mektup silindi');
                }, true);
            };
        });
    }

    function openAddLetterModal() {
        const defaultDate = new Date(Date.now() + 7 * 86400000);
        const dtVal = `${formatDateKey(defaultDate)}T12:00`;
        let pickedSeal = 'rose';
        openModal(`
            <h3>Zaman Mektubu Mühürle</h3>
            <div class="field-group">
                <label>Mektup Başlığı</label>
                <input type="text" id="let-in-title" class="ethereal-input" maxlength="80" placeholder="Örn: 1 Yıl Sonraki Biz'e">
            </div>
            <div class="field-group">
                <label>Ne Zaman Açılsın?</label>
                <input type="datetime-local" id="let-in-date" class="ethereal-input" value="${dtVal}">
            </div>
            <div class="field-group">
                <label>Mühür Seç</label>
                <div class="emoji-picker-row" id="let-seal-picker">
                    ${Ethereal.CONTENT.waxSeals.map(s => `<button type="button" class="emoji-choice ${s.id === pickedSeal ? 'active' : ''}" data-seal="${s.id}" title="${s.label}">${s.emoji}</button>`).join('')}
                </div>
            </div>
            <div class="field-group">
                <label>Kalbinden Geçenler</label>
                <textarea id="let-in-body" class="ethereal-textarea" rows="5" placeholder="Gelecekte açıldığında gülümseyeceğin sözleri yaz..."></textarea>
            </div>
            <button type="button" class="liquid-btn full" id="let-save-btn"><i class="fa-solid fa-stamp"></i> Mühürle &amp; Sakla</button>
        `);

        document.querySelectorAll('#let-seal-picker .emoji-choice').forEach(btn => {
            btn.onclick = () => {
                pickedSeal = btn.getAttribute('data-seal');
                document.querySelectorAll('#let-seal-picker .emoji-choice').forEach(b => b.classList.toggle('active', b === btn));
            };
        });

        $('let-save-btn').onclick = () => {
            const title = $('let-in-title').value.trim();
            const content = $('let-in-body').value.trim();
            const date = $('let-in-date').value;
            if (!title || !content || !date) return toast('Lütfen başlık, tarih ve mektup metnini doldur.');
            state.letters.push({
                id: Ethereal.genId('let'),
                title, content, date, seal: pickedSeal,
                createdAt: new Date().toISOString(),
                opened: false
            });
            save(); closeModal(); renderLetters(); syncOrbAndGarden();
            Ethereal.Audio.playChime();
            toast('💌 Mektubun güvenle mühürlendi!');
            unlockAward('l_1');
        };
    }

    // ---- Memories & Wishes Renders ----
    function renderMemoryFilters() {
        const bar = $('memory-filter-bar');
        const tags = [{ id: 'all', label: 'Tümü', icon: '✨' }].concat(Ethereal.CONTENT.memoryTags);
        bar.innerHTML = tags.map(t => `
            <button type="button" class="filter-pill ${memFilter === t.id ? 'active' : ''}" data-mf="${t.id}">${t.icon} ${t.label}</button>
        `).join('');
        bar.querySelectorAll('[data-mf]').forEach(btn => {
            btn.onclick = () => { memFilter = btn.getAttribute('data-mf'); renderMemories(); };
        });
    }

    function getFilteredMemories() {
        if (memFilter === 'all') return memories;
        return memories.filter(m => (m.tag || 'gunluk') === memFilter);
    }

    function renderMemories() {
        renderMemoryFilters();
        const grid = $('memory-list');
        const deck = $('memory-deck-stage');
        const gridBtn = $('mem-view-grid-btn');
        const deckBtn = $('mem-view-deck-btn');
        if (gridBtn) gridBtn.classList.toggle('active', memViewMode === 'grid');
        if (deckBtn) deckBtn.classList.toggle('active', memViewMode === 'deck');

        const list = getFilteredMemories();
        if (Ethereal.Magic && Ethereal.Magic.LivingOrb) {
            Ethereal.Magic.LivingOrb.setStats({ memories: memories.length });
        }

        if (memViewMode === 'deck' && deck) {
            grid.classList.add('hidden');
            deck.classList.remove('hidden');
            if (!list.length) {
                deck.innerHTML = `<div class="empty-state"><span class="es-emoji">📷</span>Bu kategoride henüz anı yok. İlk fotoğrafınızı ekleyin!</div>`;
                return;
            }
            memDeckIdx = ((memDeckIdx % list.length) + list.length) % list.length;
            const visibleCount = Math.min(3, list.length);
            const cardsHtml = [];
            for (let offset = visibleCount - 1; offset >= 0; offset--) {
                const idx = (memDeckIdx + offset) % list.length;
                const m = list[idx];
                const rot = offset === 0 ? 0 : (offset === 1 ? 3.5 : -4);
                const scale = 1 - offset * 0.05;
                const ty = offset * 10;
                cardsHtml.push(`
                    <figure class="deck-card" data-deck-offset="${offset}" data-deck-idx="${idx}"
                        style="transform: translateY(${ty}px) scale(${scale}) rotate(${rot}deg); opacity:${1 - offset * 0.16}; z-index:${10 - offset};">
                        <img src="${esc()(m.img)}" alt="${esc()(m.note || 'Anı')}">
                        <figcaption class="dc-cap">${esc()(m.note || 'Güzel bir anımız 💕')}</figcaption>
                        <div class="dc-date">${esc()(formatTurkishDate(m.date))}</div>
                    </figure>
                `);
            }
            deck.innerHTML = cardsHtml.join('') + `<span class="deck-nav-hint">${memDeckIdx + 1} / ${list.length} • Kaydırarak değiştir ✨</span>`;

            const topCard = deck.querySelector('[data-deck-offset="0"]');
            if (topCard) {
                let startX = null, dx = 0;
                topCard.addEventListener('pointerdown', (e) => {
                    startX = e.clientX; dx = 0;
                    topCard.style.transition = 'none';
                    try { topCard.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
                });
                topCard.addEventListener('pointermove', (e) => {
                    if (startX === null) return;
                    dx = e.clientX - startX;
                    topCard.style.transform = `translateX(${dx}px) rotate(${dx * 0.06}deg)`;
                });
                const finish = () => {
                    if (startX === null) return;
                    topCard.style.transition = '';
                    if (Math.abs(dx) > 75 && list.length > 1) {
                        const dir = dx > 0 ? 1 : -1;
                        topCard.style.transform = `translateX(${dir * 420}px) rotate(${dir * 18}deg)`;
                        topCard.style.opacity = '0';
                        Ethereal.Audio.playPaperSlide();
                        setTimeout(() => {
                            memDeckIdx = (memDeckIdx + (dx < 0 ? 1 : -1) + list.length) % list.length;
                            renderMemories();
                        }, 210);
                    } else if (Math.abs(dx) < 8) {
                        openLightbox(Number(topCard.getAttribute('data-deck-idx')));
                    } else {
                        topCard.style.transform = 'translateY(0) scale(1) rotate(0deg)';
                    }
                    startX = null; dx = 0;
                };
                topCard.addEventListener('pointerup', finish);
                topCard.addEventListener('pointercancel', finish);
            }
            return;
        }

        if (deck) deck.classList.add('hidden');
        grid.classList.remove('hidden');
        if (!list.length) {
            grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><span class="es-emoji">📷</span>Bu kategoride henüz anı yok. İlk fotoğrafınızı ekleyin!</div>`;
            return;
        }
        const tilts = [-1.8, 1.4, -1.0, 1.9, -1.5, 1.1];
        grid.innerHTML = list.map((m, i) => `
            <figure class="polaroid-card" style="--tilt:${tilts[i % tilts.length]}deg;" data-mem-idx="${i}">
                <img src="${esc()(m.img)}" alt="${esc()(m.note || 'Anı')}" loading="lazy">
                <figcaption class="polaroid-caption">${esc()(m.note || 'Güzel bir anımız 💕')}</figcaption>
                <div class="polaroid-date">${esc()(formatTurkishDate(m.date))}</div>
            </figure>
        `).join('');

        grid.querySelectorAll('[data-mem-idx]').forEach(card => {
            card.onclick = () => openLightbox(Number(card.getAttribute('data-mem-idx')));
        });
    }

    function openMemoryFormModal(dataUrl, existing) {
        const isEdit = Boolean(existing);
        const tag = existing ? (existing.tag || 'gunluk') : 'bulusma';
        const tags = Ethereal.CONTENT.memoryTags;

        openModal(`
            <h3>${isEdit ? 'Anıyı Düzenle' : 'Yeni Anı Ekle'}</h3>
            <img src="${esc()(dataUrl)}" class="modal-preview-img" alt="Önizleme">
            <div class="field-group">
                <label>Polaroid Notu</label>
                <input type="text" id="mem-in-note" class="ethereal-input" maxlength="80" placeholder="Bu anıyı nasıl hatırlayacaksınız?" value="${esc()(existing ? existing.note : '')}">
            </div>
            <div class="feature-grid">
                <div class="field-group">
                    <label>Tarih</label>
                    <input type="date" id="mem-in-date" class="ethereal-input" value="${esc()(existing ? existing.date : formatDateKey(new Date()))}">
                </div>
                <div class="field-group">
                    <label>Kategori</label>
                    <select id="mem-in-tag" class="ethereal-select">
                        ${tags.map(t => `<option value="${t.id}" ${t.id === tag ? 'selected' : ''}>${t.icon} ${t.label}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="field-group">
                <label>Konum (isteğe bağlı)</label>
                <input type="text" id="mem-in-loc" class="ethereal-input" maxlength="40" placeholder="Örn: Moda Sahili" value="${esc()(existing ? (existing.location || '') : '')}">
            </div>
            <button type="button" class="liquid-btn full" id="mem-save-btn">Albüme Kaydet</button>
        `);

        $('mem-save-btn').onclick = async () => {
            const payload = {
                id: existing ? existing.id : Ethereal.genId('mem'),
                img: dataUrl,
                note: $('mem-in-note').value.trim(),
                date: $('mem-in-date').value || formatDateKey(new Date()),
                tag: $('mem-in-tag').value,
                location: $('mem-in-loc').value.trim(),
                createdAt: existing ? existing.createdAt : new Date().toISOString()
            };
            try {
                await Ethereal.Storage.addMemory(payload);
                memories = await Ethereal.Storage.getAllMemories();
                closeModal();
                renderMemories();
                if (isEdit) {
                    closeLightbox();
                    toast('Anı güncellendi ✨');
                } else {
                    toast('📸 Anınız Polaroid albümüne eklendi!');
                    unlockAward('m_1');
                }
            } catch (e) {
                toast(e.message || 'Anı kaydedilemedi.');
            }
        };
    }

    function openLightbox(idx) {
        const list = getFilteredMemories();
        if (!list.length) return;
        lightboxIndex = (idx + list.length) % list.length;
        const m = list[lightboxIndex];
        const surface = $('lightbox-surface');
        surface.innerHTML = `
            <div class="lightbox-img-wrap">
                <img src="${esc()(m.img)}" alt="${esc()(m.note || 'Anı')}">
                ${list.length > 1 ? `
                    <button type="button" class="lb-nav-btn prev" id="lb-prev" aria-label="Önceki"><i class="fa-solid fa-chevron-left"></i></button>
                    <button type="button" class="lb-nav-btn next" id="lb-next" aria-label="Sonraki"><i class="fa-solid fa-chevron-right"></i></button>
                ` : ''}
            </div>
            <p class="lb-caption">${esc()(m.note || 'Unutulmaz bir an 💕')}</p>
            <p class="lb-meta">${esc()([formatTurkishDate(m.date), m.location].filter(Boolean).join(' • '))}</p>
            <div class="lb-actions">
                <button type="button" class="chip-btn" id="lb-edit"><i class="fa-solid fa-pen"></i> Düzenle</button>
                <button type="button" class="chip-btn" id="lb-dl"><i class="fa-solid fa-download"></i> Polaroid İndir</button>
                <button type="button" class="chip-btn" id="lb-del"><i class="fa-regular fa-trash-can"></i> Sil</button>
                <button type="button" class="chip-btn" id="lb-close"><i class="fa-solid fa-xmark"></i> Kapat</button>
            </div>
        `;
        $('lightbox-base').classList.add('active');
        if ($('lb-prev')) $('lb-prev').onclick = () => openLightbox(lightboxIndex - 1);
        if ($('lb-next')) $('lb-next').onclick = () => openLightbox(lightboxIndex + 1);
        $('lb-close').onclick = closeLightbox;
        $('lb-edit').onclick = () => openMemoryFormModal(m.img, m);
        $('lb-dl').onclick = async () => {
            try {
                await Ethereal.FX.exportPolaroidPng(m, coupleLabel());
                toast('Polaroid kart indirildi 📸');
            } catch (e) { toast('Görsel indirilemedi.'); }
        };
        $('lb-del').onclick = () => {
            openConfirm('Anıyı Sil', 'Bu fotoğraf anısını albümden silmek istediğine emin misin?', 'Sil', async () => {
                await Ethereal.Storage.deleteMemory(m.id);
                memories = await Ethereal.Storage.getAllMemories();
                closeLightbox();
                renderMemories();
                toast('Anı silindi');
            }, true);
        };
    }

    function renderWishes() {
        const total = state.wishes.length;
        const doneCount = state.wishes.filter(w => w.done).length;
        const pct = total ? Math.round((doneCount / total) * 100) : 0;
        const circ = 150.8;
        $('wish-ring-fg').setAttribute('stroke-dashoffset', (circ - (circ * pct) / 100).toFixed(2));
        $('wish-ring-pct').textContent = `${pct}%`;
        $('wish-summary-sub').textContent = `${doneCount} / ${total} gerçekleştirildi`;

        const list = $('wish-list');
        const filtered = state.wishes.filter(w => {
            if (wishFilter === 'pending') return !w.done;
            if (wishFilter === 'done') return w.done;
            return true;
        });

        if (!filtered.length) {
            list.innerHTML = `<div class="empty-state"><span class="es-emoji">💭</span>Bu görünümde hayal yok. Yeni bir hayal ekle!</div>`;
            return;
        }
        const cats = Ethereal.CONTENT.wishCategories;
        list.innerHTML = filtered.map(w => {
            const cat = cats.find(c => c.id === w.category) || cats[1];
            return `
                <div class="wish-row ${w.done ? 'done' : ''}">
                    <button type="button" class="wish-check" data-toggle-wish="${w.id}" aria-label="Tamamlandı">${w.done ? '✓' : ''}</button>
                    <div class="wish-body" data-toggle-wish="${w.id}">
                        <p>${esc()(w.text)}</p>
                        <small>${cat.icon} ${esc()(cat.label)}</small>
                    </div>
                    <button type="button" class="micro-icon-btn danger" data-del-wish="${w.id}" aria-label="Sil" title="Sil">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            `;
        }).join('');

        list.querySelectorAll('[data-toggle-wish]').forEach(el => {
            el.onclick = (e) => {
                const w = state.wishes.find(x => x.id === el.getAttribute('data-toggle-wish'));
                if (!w) return;
                w.done = !w.done;
                w.doneAt = w.done ? new Date().toISOString() : null;
                save(); renderWishes(); syncOrbAndGarden();
                if (w.done) {
                    const r = e.target.getBoundingClientRect();
                    Ethereal.FX.burstConfetti(r.left + r.width / 2, r.top + r.height / 2);
                    Ethereal.Audio.playChime();
                    vibrate([40, 25, 60]);
                    unlockAward('w_1');
                }
            };
        });

        list.querySelectorAll('[data-del-wish]').forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-del-wish');
                const idx = state.wishes.findIndex(x => x.id === id);
                if (idx < 0) return;
                const removed = state.wishes.splice(idx, 1)[0];
                save(); renderWishes();
                toast('Hayal kaldırıldı', {
                    onUndo: () => {
                        state.wishes.splice(idx, 0, removed);
                        save(); renderWishes();
                    }
                });
            };
        });
    }

    function openAddWishModal() {
        const cats = Ethereal.CONTENT.wishCategories;
        openModal(`
            <h3>Yeni Hayal Ekle</h3>
            <div class="field-group">
                <label>Birlikte Ne Yapalım?</label>
                <input type="text" id="wish-in-text" class="ethereal-input" maxlength="90" placeholder="Örn: Kapadokya'da balon izlemek">
            </div>
            <div class="field-group">
                <label>Kategori</label>
                <select id="wish-in-cat" class="ethereal-select">
                    ${cats.map(c => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('')}
                </select>
            </div>
            <button type="button" class="liquid-btn full" id="wish-save-btn">Kumbaraya At</button>
        `);
        $('wish-save-btn').onclick = () => {
            const text = $('wish-in-text').value.trim();
            if (!text) return toast('Lütfen bir hayal yaz.');
            state.wishes.unshift({
                id: Ethereal.genId('w'),
                text,
                category: $('wish-in-cat').value,
                done: false,
                createdAt: new Date().toISOString(),
                doneAt: null
            });
            save(); closeModal(); renderWishes();
            toast('✨ Hayal kumbaraya eklendi!');
        };
    }

    // ---- Play & Studio Renders ----
    function getWheelItems() {
        const all = Ethereal.CONTENT.dates;
        const pool = wheelCategory === 'all' ? all : all.filter(d => d.category === wheelCategory);
        // Pick up to 8 evenly spread items so wheel labels stay crisp
        if (pool.length <= 8) return pool;
        const step = pool.length / 8;
        return Array.from({ length: 8 }, (_, i) => pool[Math.floor(i * step)]);
    }

    function setupWheel() {
        Ethereal.FX.DateWheel.init($('date-wheel-canvas'), getWheelItems());
    }

    function renderCoupons() {
        const bar = $('coupon-selector-bar');
        if (!state.coupons.length) {
            bar.innerHTML = '';
            $('coupon-active-icon').textContent = '🎟️';
            $('coupon-active-tag').textContent = 'Boş';
            $('coupon-active-title').textContent = 'Özel Kupon Ekle';
            $('coupon-active-desc').textContent = 'Partnerine özel ilk kuponunu oluştur.';
            $('coupon-redeem-btn').disabled = true;
            return;
        }
        if (!selectedCouponId || !state.coupons.some(c => c.id === selectedCouponId)) {
            selectedCouponId = state.coupons[0].id;
        }
        bar.innerHTML = state.coupons.map(c => `
            <button type="button" class="filter-pill ${c.id === selectedCouponId ? 'active' : ''}" data-cpn-id="${c.id}">
                ${c.redeemed ? '✅' : (c.scratched ? c.icon : '🎁')} ${esc()(c.title.split(' ').slice(0, 2).join(' '))}
            </button>
        `).join('');

        bar.querySelectorAll('[data-cpn-id]').forEach(btn => {
            btn.onclick = () => {
                selectedCouponId = btn.getAttribute('data-cpn-id');
                renderCoupons();
            };
        });

        const active = state.coupons.find(c => c.id === selectedCouponId);
        $('coupon-active-icon').textContent = active.icon || '🎟️';
        $('coupon-active-tag').textContent = active.redeemed ? 'KULLANILDI ✓' : (active.tag || 'Sürpriz');
        $('coupon-active-title').textContent = active.title;
        $('coupon-active-desc').textContent = active.desc;

        const redeemBtn = $('coupon-redeem-btn');
        redeemBtn.disabled = !active.scratched;
        redeemBtn.innerHTML = active.redeemed
            ? '<i class="fa-solid fa-rotate-left"></i> Geri Al'
            : '<i class="fa-solid fa-check"></i> Kullanıldı İşaretle';

        mountActiveCouponScratch();
    }

    function mountActiveCouponScratch() {
        const active = state.coupons.find(c => c.id === selectedCouponId);
        const canvas = $('scratch-coupon-canvas');
        if (!active || !canvas) return;
        Ethereal.FX.mountScratchCard(canvas, active.scratched, () => {
            active.scratched = true;
            save();
            Ethereal.Audio.playChime();
            const r = canvas.getBoundingClientRect();
            Ethereal.FX.burstConfetti(r.left + r.width / 2, r.top + r.height / 2);
            toast(`🎟️ "${active.title}" açıldı!`);
            unlockAward('c_1');
            renderCoupons();
        });
    }

    function openAddCouponModal() {
        openModal(`
            <h3>Özel Aşk Kuponu</h3>
            <div class="field-group">
                <label>Kupon Başlığı</label>
                <input type="text" id="cpn-in-t" class="ethereal-input" maxlength="40" placeholder="Örn: Kahve Benden">
            </div>
            <div class="field-group">
                <label>Açıklama</label>
                <textarea id="cpn-in-d" class="ethereal-textarea" rows="3" placeholder="Bu kupon neler içeriyor?"></textarea>
            </div>
            <div class="feature-grid">
                <div class="field-group">
                    <label>Simge</label>
                    <input type="text" id="cpn-in-ic" class="ethereal-input" maxlength="4" value="🎁">
                </div>
                <div class="field-group">
                    <label>Etiket</label>
                    <input type="text" id="cpn-in-tag" class="ethereal-input" maxlength="16" value="Sürpriz">
                </div>
            </div>
            <button type="button" class="liquid-btn full" id="cpn-save-btn">Kuponu Ekle</button>
        `);
        $('cpn-save-btn').onclick = () => {
            const title = $('cpn-in-t').value.trim();
            const desc = $('cpn-in-d').value.trim();
            if (!title) return toast('Lütfen kupon başlığı gir.');
            const id = Ethereal.genId('cpn');
            state.coupons.unshift({
                id,
                title,
                desc: desc || 'İstediğin zaman kullanabileceğin özel bir sürpriz.',
                icon: $('cpn-in-ic').value.trim() || '🎁',
                tag: $('cpn-in-tag').value.trim() || 'Sürpriz',
                scratched: false,
                redeemed: false
            });
            selectedCouponId = id;
            save(); closeModal(); renderCoupons();
            toast('🎟️ Yeni kazı-kazan kupon eklendi!');
        };
    }

    function renderQuestionDeck() {
        const list = Ethereal.CONTENT.deepQuestions.filter(q => q.tier === questionTier);
        if (!list.length) return;
        const item = list[questionIndex % list.length];
        const names = { tatli: 'Tatlı 🌸', derin: 'Derin 🌙', gelecek: 'Gelecek ✨' };
        $('flip-tier-label').textContent = names[questionTier] || 'Tatlı';
        $('flip-question-text').textContent = item.question;
    }

    function renderFortuneCount() {
        $('fortune-count-badge').textContent = `${state.stats.fortunesCracked || 0} açıldı`;
    }

    function refreshShareCard() {
        const canvas = $('share-card-canvas');
        if (!canvas) return;
        const txtEl = $('card-custom-text');
        const quote = txtEl.value.trim() || getCurrentAffirmation();
        const dur = computeTogetherDuration(state.profile.startDate, new Date());
        Ethereal.FX.renderShareCard(canvas, {
            style: cardStyle,
            quote,
            names: coupleLabel(),
            days: dur.totalDays,
            dateStr: formatTurkishDate(formatDateKey(new Date()))
        });
    }

    // ---- Vault, Awards & Settings Renders ----
    function renderGarden() {
        $('garden-hint-text').textContent = `İpucu: ${state.profile.secretHint || 'Özel bir kelime...'}`;
        $('garden-lock').classList.toggle('hidden', gardenUnlocked);
        $('secret-content').classList.toggle('hidden', !gardenUnlocked);
        $('secret-msg-dynamic').textContent = state.profile.secretMessage || '';

        const pList = $('promises-list');
        if (!state.promises.length) {
            pList.innerHTML = `<div class="empty-state">Henüz söz eklenmedi.</div>`;
            return;
        }
        pList.innerHTML = state.promises.map(p => `
            <div class="wish-row ${p.kept ? 'done' : ''}">
                <button type="button" class="wish-check" data-pr-toggle="${p.id}">${p.kept ? '✓' : ''}</button>
                <div class="wish-body" data-pr-toggle="${p.id}"><p>${esc()(p.text)}</p></div>
                <button type="button" class="micro-icon-btn danger" data-pr-del="${p.id}"><i class="fa-regular fa-trash-can"></i></button>
            </div>
        `).join('');

        pList.querySelectorAll('[data-pr-toggle]').forEach(el => {
            el.onclick = () => {
                const pr = state.promises.find(x => x.id === el.getAttribute('data-pr-toggle'));
                if (!pr) return;
                pr.kept = !pr.kept;
                save(); renderGarden(); vibrate(25);
            };
        });
        pList.querySelectorAll('[data-pr-del]').forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-pr-del');
                const idx = state.promises.findIndex(x => x.id === id);
                if (idx < 0) return;
                const removed = state.promises.splice(idx, 1)[0];
                save(); renderGarden();
                toast('Söz silindi', {
                    onUndo: () => {
                        state.promises.splice(idx, 0, removed);
                        save(); renderGarden();
                    }
                });
            };
        });
    }

    function renderAwards() {
        const all = Ethereal.CONTENT.awards;
        const unlockedCount = all.filter(a => Boolean(state.awards[a.id])).length;
        $('awards-progress-badge').textContent = `${unlockedCount} / ${all.length}`;
        $('awards-progress-fill').style.width = `${Math.round((unlockedCount / all.length) * 100)}%`;

        let rank = Ethereal.CONTENT.ranks[0];
        Ethereal.CONTENT.ranks.forEach(r => { if (unlockedCount >= r.min) rank = r; });
        $('rank-icon').textContent = rank.icon;
        $('rank-title').textContent = rank.title;

        $('award-shelf').innerHTML = all.map(a => {
            const iso = state.awards[a.id];
            const unlocked = Boolean(iso);
            const dateNote = unlocked ? `<small style="opacity:0.7; margin-top:3px;">${esc()(formatTurkishDate(String(iso).slice(0, 10)))}</small>` : '';
            return `
                <div class="award-card ${unlocked ? 'unlocked' : 'locked'}" title="${esc()(a.desc)}">
                    <span class="aw-icon">${a.icon}</span>
                    <strong>${esc()(a.name)}</strong>
                    <small>${esc()(unlocked ? a.desc : a.hint)}</small>
                    ${dateNote}
                </div>
            `;
        }).join('');
    }

    // ---- Astronomical Star Map ----
    function getStarMapDate() {
        if (starMapDateMode === 'custom' && starMapCustomDate) return parseLocalDate(starMapCustomDate + 'T22:00');
        if (starMapDateMode === 'today') {
            const d = new Date(); d.setHours(22, 0, 0, 0); return d;
        }
        if (starMapDateMode === 'anniv') {
            const base = parseLocalDate(state.profile.startDate);
            if (!isNaN(base.getTime())) {
                const now = new Date();
                const d = makeSafeAnnualDate(now.getFullYear(), base.getMonth(), base.getDate());
                d.setHours(22, 0, 0, 0);
                return d;
            }
        }
        const meet = parseLocalDate((state.profile.startDate || '2023-10-15') + 'T22:00');
        return isNaN(meet.getTime()) ? new Date() : meet;
    }

    function renderStarMap() {
        const canvas = $('starmap-canvas');
        if (!canvas || !Ethereal.Astronomy) return;
        const dt = getStarMapDate();
        const moon = Ethereal.Astronomy.computeMoonPhase(dt);
        const inp = $('starmap-custom-date');
        if (inp) inp.value = formatDateKey(dt);
        $('starmap-moon-info').textContent = `O gece gökyüzünde: ${moon.emoji} ${moon.phaseName} • %${moon.illuminationPct} aydınlık`;
        Ethereal.Astronomy.renderInteractive(canvas, {
            date: dt,
            extraRotDeg: starMapRotDeg,
            showLines: starMapShowLines,
            showLabels: true
        });
    }

    // ---- Two-Player Couple Quiz ----
    function startCoupleQuiz() {
        const pool = Ethereal.CONTENT.coupleQuiz.slice();
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        quizState = { phase: 'p1', questions: pool.slice(0, 5), p1: [], p2: [], idx: 0 };
        renderCoupleQuiz();
    }

    function renderCoupleQuiz() {
        const box = $('quiz-container');
        if (!box) return;
        const best = state.stats.bestQuizScore || 0;
        $('quiz-best-badge').textContent = `En İyi: %${best}`;
        const p1Name = esc()(state.profile.partner1 || 'Sen');
        const p2Name = esc()(state.profile.partner2 || 'Ben');

        if (quizState.phase === 'intro') {
            box.innerHTML = `
                <p style="font-size:13px; color:var(--c-muted); margin-bottom:12px;">
                    Telefonu sırayla paylaşarak 5 soruyu cevaplayın ve birbirinizi ne kadar tanıdığınızı görün!
                </p>
                <button type="button" class="liquid-btn full" id="quiz-start-btn">
                    <i class="fa-solid fa-play"></i> Oyunu Başlat
                </button>
            `;
            $('quiz-start-btn').onclick = startCoupleQuiz;
            return;
        }

        if (quizState.phase === 'handoff') {
            box.innerHTML = `
                <div class="quiz-handoff">
                    <span class="qh-emoji">🤫</span>
                    <h3 style="font-family:var(--font-serif); font-size:26px;">Şimdi telefonu ${p2Name}'ye ver!</h3>
                    <p style="font-size:13px; color:var(--c-muted); margin:8px 0 16px;">${p1Name} cevaplarını gizledi. Bakalım ${p2Name} kaç tanesini doğru tahmin edecek?</p>
                    <button type="button" class="liquid-btn full" id="quiz-p2-go-btn">Hazırım, Başla!</button>
                </div>
            `;
            $('quiz-p2-go-btn').onclick = () => {
                quizState.phase = 'p2';
                quizState.idx = 0;
                renderCoupleQuiz();
            };
            return;
        }

        if (quizState.phase === 'p1' || quizState.phase === 'p2') {
            const q = quizState.questions[quizState.idx];
            const actor = quizState.phase === 'p1' ? p1Name : p2Name;
            const roleNote = quizState.phase === 'p1'
                ? `${actor} cevaplıyor • Soru ${quizState.idx + 1}/5`
                : `${actor} tahmin ediyor • Soru ${quizState.idx + 1}/5`;
            box.innerHTML = `
                <div class="quiz-q-meta">${roleNote}</div>
                <div class="quiz-q-title">${esc()(q.q)}</div>
                <div class="quiz-options">
                    ${q.opts.map((opt, oi) => `<button type="button" class="quiz-opt-btn" data-qopt="${oi}">${esc()(opt)}</button>`).join('')}
                </div>
            `;
            box.querySelectorAll('[data-qopt]').forEach(btn => {
                btn.onclick = () => {
                    const pick = Number(btn.getAttribute('data-qopt'));
                    vibrate(20);
                    if (quizState.phase === 'p1') {
                        quizState.p1.push(pick);
                        if (quizState.idx < 4) { quizState.idx++; renderCoupleQuiz(); }
                        else { quizState.phase = 'handoff'; renderCoupleQuiz(); }
                    } else {
                        quizState.p2.push(pick);
                        if (quizState.idx < 4) { quizState.idx++; renderCoupleQuiz(); }
                        else {
                            quizState.phase = 'result';
                            const matches = quizState.questions.filter((_, i) => quizState.p1[i] === quizState.p2[i]).length;
                            const pct = matches * 20;
                            state.stats.quizzesPlayed = (state.stats.quizzesPlayed || 0) + 1;
                            if (pct > (state.stats.bestQuizScore || 0)) state.stats.bestQuizScore = pct;
                            save();
                            if (pct >= 60) { Ethereal.FX.burstConfetti(); Ethereal.Audio.playSupernova(); }
                            else Ethereal.Audio.playChime();
                            unlockAward('q_1');
                            renderCoupleQuiz();
                        }
                    }
                };
            });
            return;
        }

        // Result screen
        const matches = quizState.questions.filter((_, i) => quizState.p1[i] === quizState.p2[i]).length;
        const pct = matches * 20;
        const rankMsg = pct === 100 ? 'Telepati Seviyesi 🔮' : pct >= 80 ? 'Ruh İkizleri 💞' : pct >= 60 ? 'Harika Uyum ✨' : 'Keşfedecek Çok Şey Var 🌸';
        const circ = 150.8;
        box.innerHTML = `
            <div class="quiz-score-head">
                <div class="mini-ring-wrap">
                    <svg class="ring-svg sm" viewBox="0 0 60 60"><circle class="ring-bg" cx="30" cy="30" r="24"></circle><circle class="ring-fg" cx="30" cy="30" r="24" stroke-dasharray="150.8" stroke-dashoffset="${(circ - (circ * pct) / 100).toFixed(2)}"></circle></svg>
                    <span class="mini-ring-pct tabular">%${pct}</span>
                </div>
                <div>
                    <strong style="font-family:var(--font-serif); font-size:24px; display:block;">${rankMsg}</strong>
                    <small style="color:var(--c-muted);">5 sorudan ${matches} tanesi birebir aynı!</small>
                </div>
            </div>
            <div class="quiz-comp-list">
                ${quizState.questions.map((q, i) => {
                    const ok = quizState.p1[i] === quizState.p2[i];
                    return `
                        <div class="quiz-comp-row ${ok ? 'match' : ''}">
                            <strong>${ok ? '✅' : '💫'} ${esc()(q.q)}</strong>
                            <small>${p1Name}: ${esc()(q.opts[quizState.p1[i]])} • ${p2Name}: ${esc()(q.opts[quizState.p2[i]])}</small>
                        </div>
                    `;
                }).join('')}
            </div>
            <button type="button" class="liquid-btn full" id="quiz-replay-btn"><i class="fa-solid fa-rotate"></i> Yeniden Oyna</button>
        `;
        $('quiz-replay-btn').onclick = startCoupleQuiz;
    }

    // ---- Ambient Sound Mixer UI ----
    function renderMixerUI() {
        const list = $('mixer-channel-list');
        if (!list) return;
        const channels = Ethereal.CONTENT.mixerChannels || [];
        list.innerHTML = channels.map(ch => {
            const val = typeof state.mixer[ch.id] === 'number' ? state.mixer[ch.id] : ch.defaultLevel;
            return `
                <div class="mixer-row">
                    <span class="mr-lbl">${ch.icon} ${esc()(ch.name)}</span>
                    <input type="range" min="0" max="1" step="0.02" value="${val}" data-mix-ch="${ch.id}" aria-label="${esc()(ch.name)}">
                    <span class="mr-pct tabular" id="mix-pct-${ch.id}">${Math.round(val * 100)}%</span>
                </div>
            `;
        }).join('');
        list.querySelectorAll('[data-mix-ch]').forEach(inp => {
            inp.oninput = () => {
                const ch = inp.getAttribute('data-mix-ch');
                const v = Number(inp.value);
                state.mixer[ch] = v;
                $('mix-pct-' + ch).textContent = `${Math.round(v * 100)}%`;
                Ethereal.Audio.setMixerChannel(ch, v);
                clearTimeout(volSaveTimer);
                volSaveTimer = setTimeout(save, 300);
            };
        });
    }

    // ---- Fullscreen Love Story Cinema Slideshow ----
    function buildStorySlides() {
        const dur = computeTogetherDuration(state.profile.startDate, new Date());
        const dt = getStarMapDate();
        const moon = Ethereal.Astronomy.computeMoonPhase(dt);
        const doneWishes = state.wishes.filter(w => w.done).length;
        const slides = [];

        slides.push({
            html: `
                <span class="story-kicker">Bizim Hikâyemiz</span>
                <h2 class="story-title">${esc()(coupleLabel())}</h2>
                <div class="story-big-num tabular">${dur.totalDays}</div>
                <p class="story-sub">${dur.years} yıl, ${dur.months} ay, ${dur.days} gündür aynı gökyüzünün altındayız.</p>
            `
        });

        slides.push({
            html: `
                <span class="story-kicker">O Gecenin Gökyüzü</span>
                <div class="story-starmap-wrap"><canvas id="story-star-canvas" width="260" height="260"></canvas></div>
                <p class="story-sub">${moon.emoji} ${moon.phaseName} (%${moon.illuminationPct})<br>${esc()(formatTurkishDate(state.profile.startDate))}</p>
            `,
            onMount: () => {
                const sc = $('story-star-canvas');
                if (sc) Ethereal.Astronomy.renderInteractive(sc, { date: parseLocalDate((state.profile.startDate || '2023-10-15') + 'T22:00'), showLines: true, showLabels: false });
            }
        });

        if (state.milestones.length) {
            const topMs = state.milestones.slice(0, 4).map(m => {
                const st = computeMilestoneStatus(m, new Date());
                return `<div class="story-ms-pill"><span>${esc()(m.icon || '✨')} ${esc()(m.name)}</span><span class="tabular">${st.isToday ? 'BUGÜN' : `${st.days} gün`}</span></div>`;
            }).join('');
            slides.push({
                html: `
                    <span class="story-kicker">Unutulmaz Dönüm Noktaları</span>
                    <h2 class="story-title" style="font-size:34px;">Zaman İzlerimiz</h2>
                    <div class="story-ms-list">${topMs}</div>
                `
            });
        }

        memories.slice(0, 4).forEach(m => {
            slides.push({
                html: `
                    <span class="story-kicker">${esc()(formatTurkishDate(m.date))}</span>
                    <div class="story-photo-frame">
                        <img src="${esc()(m.img)}" alt="${esc()(m.note || 'Anı')}">
                        <p>${esc()(m.note || 'Güzel bir anımız 💕')}</p>
                    </div>
                `
            });
        });

        const favQuote = state.favoriteQuotes[0] || getCurrentAffirmation();
        slides.push({
            html: `
                <span class="story-kicker">Ve Hikâyemiz Devam Ediyor</span>
                <p class="story-title" style="font-style:italic; font-size:30px;">“${esc()(favQuote)}”</p>
                <p class="story-sub">✨ ${doneWishes} hayal gerçekleşti • ${memories.length} anı birikti<br><br>İyi ki varsın, sonsuza dek...</p>
            `
        });

        return slides;
    }

    function openStoryCinema() {
        storySlides = buildStorySlides();
        storyIdx = 0;
        storyProgress = 0;
        storyPaused = false;
        $('story-overlay').classList.remove('hidden');
        $('story-progress-bars').innerHTML = storySlides.map((_, i) => `<div class="story-bar"><div class="story-bar-fill" id="sb-fill-${i}"></div></div>`).join('');
        renderStorySlide();
        clearInterval(storyTimer);
        storyTimer = setInterval(() => {
            if (storyPaused) return;
            storyProgress += 2;
            const fill = $('sb-fill-' + storyIdx);
            if (fill) fill.style.width = Math.min(100, storyProgress) + '%';
            if (storyProgress >= 100) {
                if (storyIdx < storySlides.length - 1) {
                    storyIdx++; storyProgress = 0; renderStorySlide();
                } else {
                    closeStoryCinema();
                }
            }
        }, 110);
    }

    function renderStorySlide() {
        storySlides.forEach((_, i) => {
            const f = $('sb-fill-' + i);
            if (f) f.style.width = i < storyIdx ? '100%' : '0%';
        });
        const s = storySlides[storyIdx];
        $('story-stage').innerHTML = s.html;
        if (typeof s.onMount === 'function') s.onMount();
        Ethereal.Audio.playSlideSoft();
    }

    function closeStoryCinema() {
        clearInterval(storyTimer); storyTimer = null;
        $('story-overlay').classList.add('hidden');
    }

    // ---- Sync Helper for LivingOrb & LivingGarden ----
    function syncOrbAndGarden() {
        if (Ethereal.Magic && Ethereal.Magic.LivingOrb) {
            Ethereal.Magic.LivingOrb.setStats({
                memories: memories.length,
                wishesDone: state.wishes.filter(w => w.done).length,
                letters: state.letters.length
            });
        }
        renderGardenCanvas();
    }

    // ---- Living Botanical Garden ----
    function buildGardenItems() {
        const items = [];
        memories.slice(0, 10).forEach(m => {
            items.push({ type: 'rose', label: `🌹 Anı: ${m.note || 'Güzel bir anımız'}`, sub: formatTurkishDate(m.date) });
        });
        state.wishes.filter(w => w.done).slice(0, 8).forEach(w => {
            items.push({ type: 'lotus', label: `🪷 Gerçekleşen Hayal: ${w.text}`, sub: '' });
        });
        state.letters.slice(0, 6).forEach(l => {
            items.push({ type: 'lavender', label: `🪻 Mektup: ${l.title}`, sub: formatTurkishDate(l.date) });
        });
        state.promises.filter(p => p.kept).slice(0, 4).forEach(p => {
            items.push({ type: 'blossom', label: `🌸 Söz: ${p.text}`, sub: '' });
        });
        if ((state.garden.streak || 0) >= 3) {
            items.push({ type: 'rare', label: `✨ Nadir Çiçek: ${state.garden.streak} günlük özen`, sub: '' });
        }
        if (!items.length) {
            items.push({ type: 'blossom', label: '🌱 İlk tohumunuz — bir anı, hayal veya mektup ekleyin!', sub: '' });
        }
        return items;
    }

    function renderGardenCanvas() {
        if (!Ethereal.Studio || !Ethereal.Studio.LivingGarden) return;
        const badge = $('garden-streak-badge');
        if (badge) badge.textContent = `${state.garden.streak || 0} gün seri`;
        Ethereal.Studio.LivingGarden.setData(buildGardenItems(), state.garden.streak || 0);
    }

    function waterLivingGarden() {
        const today = formatDateKey(new Date());
        const last = state.garden.lastWatered;
        if (last === today) {
            Ethereal.Studio.LivingGarden.waterAnimation();
            toast('💧 Bugün zaten suladın, çiçekler ferahladı!');
            return;
        }
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yKey = formatDateKey(y);
        state.garden.streak = (last === yKey) ? ((state.garden.streak || 0) + 1) : 1;
        state.garden.lastWatered = today;
        state.garden.waterCount = (state.garden.waterCount || 0) + 1;
        save();
        renderGardenCanvas();
        Ethereal.Studio.LivingGarden.waterAnimation();
        Ethereal.FX.burstConfetti();
        toast(`💧 Bahçen sulandı! Seri: ${state.garden.streak} gün 🌸`);
    }

    // ---- Voice Whispers Vault ----
    function formatDur(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    function renderVoices() {
        const list = $('voice-list');
        if (!list) return;
        if (!voices.length) {
            list.innerHTML = `<div class="empty-state"><span class="es-emoji">🎙️</span>Henüz sesli fısıltı yok. İlk sesli notunu bırak!</div>`;
            return;
        }
        const now = Date.now();
        list.innerHTML = voices.map(v => {
            const locked = v.unlockDate && now < parseLocalDate(v.unlockDate).getTime();
            const isPlaying = activeVoiceId === v.id;
            return `
                <div class="voice-row">
                    <button type="button" class="voice-play-btn ${isPlaying ? 'playing' : ''}" data-play-voice="${v.id}" ${locked ? 'disabled' : ''} aria-label="Oynat">
                        <i class="fa-solid ${locked ? 'fa-lock' : (isPlaying ? 'fa-pause' : 'fa-play')}"></i>
                    </button>
                    <div class="voice-meta">
                        <strong>${esc()(v.title)}</strong>
                        <small>${locked ? `🔒 ${formatTurkishDate(v.unlockDate)} tarihinde açılacak` : `${esc()(v.mood || '💕')} • ${formatDur(v.durationSec)} • ${formatTurkishDate(String(v.createdAt || '').slice(0, 10))}`}</small>
                    </div>
                    <button type="button" class="micro-icon-btn danger" data-del-voice="${v.id}" aria-label="Sil">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            `;
        }).join('');

        list.querySelectorAll('[data-play-voice]').forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-play-voice');
                const v = voices.find(x => x.id === id);
                if (!v) return;
                if (activeVoiceAudio) {
                    activeVoiceAudio.pause();
                    activeVoiceAudio = null;
                }
                if (activeVoiceId === id) {
                    activeVoiceId = null;
                    renderVoices();
                    return;
                }
                activeVoiceAudio = new Audio(v.dataUrl);
                activeVoiceId = id;
                activeVoiceAudio.onended = () => { activeVoiceId = null; activeVoiceAudio = null; renderVoices(); };
                activeVoiceAudio.onerror = () => { activeVoiceId = null; activeVoiceAudio = null; toast('Ses kaydı oynatılamadı.'); renderVoices(); };
                activeVoiceAudio.play().catch(() => { toast('Ses oynatılamadı.'); activeVoiceId = null; renderVoices(); });
                renderVoices();
            };
        });

        list.querySelectorAll('[data-del-voice]').forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-del-voice');
                const v = voices.find(x => x.id === id);
                if (!v) return;
                openConfirm('Ses Kaydını Sil', `"${v.title}" silinsin mi?`, 'Sil', async () => {
                    if (activeVoiceId === id && activeVoiceAudio) { activeVoiceAudio.pause(); activeVoiceAudio = null; activeVoiceId = null; }
                    await Ethereal.Storage.deleteVoice(id);
                    voices = await Ethereal.Storage.getAllVoices();
                    renderVoices();
                    toast('Ses kaydı silindi');
                }, true);
            };
        });
    }

    function openSaveVoiceModal(rec) {
        openModal(`
            <h3>Sesli Fısıltıyı Sakla</h3>
            <p style="font-size:12.5px; color:var(--c-muted); margin-bottom:10px;">Süre: ${formatDur(rec.durationSec)}</p>
            <div class="field-group">
                <label>Başlık</label>
                <input type="text" id="vc-in-title" class="ethereal-input" maxlength="60" placeholder="Örn: Yorgun Olduğunda Dinle 🌙">
            </div>
            <div class="feature-grid">
                <div class="field-group">
                    <label>Etiket</label>
                    <input type="text" id="vc-in-mood" class="ethereal-input" maxlength="16" value="💕 Sevgi">
                </div>
                <div class="field-group">
                    <label>Açılış Tarihi (opsiyonel)</label>
                    <input type="date" id="vc-in-lock" class="ethereal-input">
                </div>
            </div>
            <button type="button" class="liquid-btn full" id="vc-save-btn">Kasaya Kaydet</button>
        `);
        $('vc-save-btn').onclick = async () => {
            const title = $('vc-in-title').value.trim() || 'Sesli Fısıltı';
            try {
                await Ethereal.Storage.addVoice({
                    id: Ethereal.genId('vc'),
                    title,
                    mood: $('vc-in-mood').value.trim() || '💕 Sevgi',
                    unlockDate: $('vc-in-lock').value || '',
                    dataUrl: rec.dataUrl,
                    mimeType: rec.mimeType,
                    durationSec: rec.durationSec,
                    createdAt: new Date().toISOString()
                });
                voices = await Ethereal.Storage.getAllVoices();
                state.stats.voicesRecorded = (state.stats.voicesRecorded || 0) + 1;
                save(); closeModal(); renderVoices();
                toast('🎙️ Sesli fısıltın kaydedildi!');
                unlockAward('v_1');
            } catch (e) { toast(e.message || 'Ses kaydedilemedi.'); }
        };
    }

    // ---- Vintage Passport Stamps ----
    function renderStamps() {
        const grid = $('stamps-grid');
        if (!grid) return;
        const custom = state.stamps || [];
        const autoLocs = memories
            .map(m => (m.location || '').trim())
            .filter(Boolean)
            .filter((loc, i, arr) => arr.findIndex(x => x.toLocaleLowerCase('tr-TR') === loc.toLocaleLowerCase('tr-TR')) === i)
            .filter(loc => !custom.some(s => s.place.toLocaleLowerCase('tr-TR') === loc.toLocaleLowerCase('tr-TR')))
            .map(loc => ({ id: 'auto_' + loc, place: loc, date: '', visited: true, auto: true }));

        const all = custom.concat(autoLocs);
        if (!all.length) {
            grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">Henüz damga yok.</div>`;
            return;
        }
        const rots = [-6, 4, -3, 7, -5, 2];
        grid.innerHTML = all.map((st, idx) => `
            <button type="button" class="passport-stamp ${st.visited ? 'visited' : 'dream'}" style="--st-rot:${rots[idx % rots.length]}deg;" data-stamp-id="${esc()(st.id)}">
                <strong>${esc()(st.place)}</strong>
                <small>${st.visited ? (st.date ? formatTurkishDate(st.date) : 'GİDİLDİ ✓') : 'HAYAL ✨'}</small>
            </button>
        `).join('');

        grid.querySelectorAll('[data-stamp-id]').forEach(btn => {
            btn.onclick = () => {
                const id = btn.getAttribute('data-stamp-id');
                if (id.startsWith('auto_')) return toast('Bu damga Polaroid albümündeki konumdan otomatik eklendi 📸');
                const st = state.stamps.find(x => x.id === id);
                if (!st) return;
                if (!st.visited) {
                    st.visited = true;
                    st.date = formatDateKey(new Date());
                    save(); renderStamps();
                    Ethereal.FX.burstConfetti();
                    Ethereal.Audio.playChime();
                    toast(`🛂 ${st.place} pasaportuna damgalandı!`);
                } else {
                    const idx = state.stamps.findIndex(x => x.id === id);
                    const removed = state.stamps.splice(idx, 1)[0];
                    save(); renderStamps();
                    toast('Damga silindi', {
                        onUndo: () => { state.stamps.splice(idx, 0, removed); save(); renderStamps(); }
                    });
                }
            };
        });
    }

    function openAddStampModal() {
        openModal(`
            <h3>Yeni Pasaport Damgası</h3>
            <div class="field-group">
                <label>Şehir veya Mekân</label>
                <input type="text" id="st-in-place" class="ethereal-input" maxlength="24" placeholder="Örn: Roma, Alaçatı, Kaş">
            </div>
            <div class="field-group">
                <label>Tarih (opsiyonel)</label>
                <input type="date" id="st-in-date" class="ethereal-input">
            </div>
            <label class="toggle-line">
                <input type="checkbox" id="st-in-visited" checked>
                <span>Gidildi olarak damgala (işaretsizse Hayal olur)</span>
            </label>
            <button type="button" class="liquid-btn full" id="st-save-btn">Damgayı Ekle</button>
        `);
        $('st-save-btn').onclick = () => {
            const place = $('st-in-place').value.trim();
            if (!place) return toast('Lütfen bir şehir/mekân yaz.');
            state.stamps.unshift({
                id: Ethereal.genId('st'),
                place,
                date: $('st-in-date').value || '',
                visited: $('st-in-visited').checked
            });
            save(); closeModal(); renderStamps();
            toast('🛂 Damga eklendi!');
        };
    }

    // ---- Celestial 8x8 Music Box ----
    let melodyPlayCol = -1;
    function renderMelodyBox() {
        if (!Ethereal.Studio || !Ethereal.Studio.MelodyBox) return;
        const bar = $('melody-preset-bar');
        const gridEl = $('melody-grid');
        if (!bar || !gridEl) return;

        const presets = Ethereal.CONTENT.melodyPresets || [];
        bar.innerHTML = presets.map(p => `
            <button type="button" class="filter-pill ${state.melody.hex === p.hex ? 'active' : ''}" data-mp="${p.id}">
                ${p.icon} ${esc()(p.name)}
            </button>
        `).join('');
        bar.querySelectorAll('[data-mp]').forEach(btn => {
            btn.onclick = () => {
                const p = presets.find(x => x.id === btn.getAttribute('data-mp'));
                if (!p) return;
                state.melody.hex = p.hex;
                state.melody.tempo = p.tempo;
                save(); renderMelodyBox();
                toast(`🎼 "${p.name}" melodisi yüklendi`);
            };
        });

        const grid = Ethereal.Studio.MelodyBox.decodeMelody(state.melody.hex);
        const cells = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                cells.push(`<button type="button" class="mel-cell ${grid[r][c] ? 'on' : ''} ${c === melodyPlayCol ? 'playhead' : ''}" data-mr="${r}" data-mc="${c}" aria-label="Nota ${r + 1}-${c + 1}"></button>`);
            }
        }
        gridEl.innerHTML = cells.join('');
        gridEl.querySelectorAll('.mel-cell').forEach(btn => {
            btn.onclick = () => {
                const r = Number(btn.getAttribute('data-mr'));
                const c = Number(btn.getAttribute('data-mc'));
                grid[r][c] = !grid[r][c];
                state.melody.hex = Ethereal.Studio.MelodyBox.encodeMelody(grid);
                save();
                if (grid[r][c]) Ethereal.Audio.playMusicBoxNote(r);
                btn.classList.toggle('on', grid[r][c]);
            };
        });

        $('melody-tempo-btn').textContent = state.melody.tempo <= 330 ? 'Tempo: Orta' : 'Tempo: Yavaş';
        const isPlay = Ethereal.Studio.MelodyBox.isPlaying();
        $('melody-play-btn').innerHTML = isPlay ? '<i class="fa-solid fa-stop"></i> Durdur' : '<i class="fa-solid fa-play"></i> Çal';
    }

    // ---- Zero-Backend Shareable Surprise Link Builder ----
    function openGiftBuilderModal() {
        let pickedSeal = 'rose';
        openModal(`
            <h3>Sürpriz Aşk Linki Oluştur 💌</h3>
            <p style="font-size:12.5px; color:var(--c-muted); margin-bottom:12px;">
                Bu link açıldığında partnerin karşısına <strong>3D mum mühürlü gerçek bir zarf</strong> çıkacak!
            </p>
            <div class="field-group">
                <label>Kimden?</label>
                <input type="text" id="gift-in-from" class="ethereal-input" maxlength="32" value="${esc()(state.profile.partner1 || '')}" placeholder="Adın">
            </div>
            <div class="field-group">
                <label>Başlık</label>
                <input type="text" id="gift-in-title" class="ethereal-input" maxlength="80" placeholder="Örn: Bugünü Güzelleştirmek İçin">
            </div>
            <div class="field-group">
                <label>Mektubun</label>
                <textarea id="gift-in-msg" class="ethereal-textarea" rows="4" maxlength="1000" placeholder="Kalbinden geçen en güzel sözleri yaz..."></textarea>
            </div>
            <div class="field-group">
                <label>Sürpriz Kupon Ekle (isteğe bağlı)</label>
                <input type="text" id="gift-in-cpn" class="ethereal-input" maxlength="50" placeholder="Örn: Bir Akşam Kahve &amp; Tatlı Benden">
            </div>
            <div class="field-group">
                <label>Mühür Seç</label>
                <div class="emoji-picker-row" id="gift-seal-picker">
                    ${Ethereal.CONTENT.waxSeals.map(s => `<button type="button" class="emoji-choice ${s.id === pickedSeal ? 'active' : ''}" data-gseal="${s.id}">${s.emoji}</button>`).join('')}
                </div>
            </div>
            <label class="toggle-line">
                <input type="checkbox" id="gift-in-melody" checked>
                <span>🎼 Müzik Kutumuz’daki melodiyi de zarfa ekle</span>
            </label>
            <button type="button" class="liquid-btn full" id="gift-create-btn"><i class="fa-solid fa-link"></i> Mühürlü Linki Oluştur</button>
            <div id="gift-result-area" class="hidden" style="margin-top:12px;">
                <input type="text" id="gift-url-out" class="ethereal-input" readonly>
                <div class="modal-btn-row">
                    <button type="button" class="liquid-btn soft flex-1" id="gift-copy-btn"><i class="fa-regular fa-copy"></i> Kopyala</button>
                    <button type="button" class="liquid-btn flex-1" id="gift-share-btn"><i class="fa-solid fa-share-nodes"></i> Paylaş</button>
                </div>
            </div>
        `);
        document.querySelectorAll('#gift-seal-picker .emoji-choice').forEach(btn => {
            btn.onclick = () => {
                pickedSeal = btn.getAttribute('data-gseal');
                document.querySelectorAll('#gift-seal-picker .emoji-choice').forEach(b => b.classList.toggle('active', b === btn));
            };
        });
        $('gift-create-btn').onclick = () => {
            const msg = $('gift-in-msg').value.trim();
            if (!msg) return toast('Lütfen mektup metnini yaz.');
            const url = Ethereal.Magic.GiftLinkCodec.buildShareUrl({
                from: $('gift-in-from').value.trim() || coupleLabel(),
                title: $('gift-in-title').value.trim() || 'Sana Özel Bir Mektup',
                msg,
                seal: pickedSeal,
                aura: state.aura,
                couponTitle: $('gift-in-cpn').value.trim(),
                melody: $('gift-in-melody').checked ? (state.melody && state.melody.hex) : ''
            });
            $('gift-url-out').value = url;
            $('gift-result-area').classList.remove('hidden');
            state.stats.giftsSent = (state.stats.giftsSent || 0) + 1;
            save();
            unlockAward('e_1');
            toast('✨ Mühürlü sürpriz linkin hazır!');
        };
        $('gift-copy-btn').onclick = () => {
            const url = $('gift-url-out').value;
            if (!url) return;
            if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
            toast('📋 Link panoya kopyalandı!');
        };
        $('gift-share-btn').onclick = async () => {
            const url = $('gift-url-out').value;
            if (!url) return;
            if (navigator.share) {
                try {
                    await navigator.share({ title: 'Sana Özel Mühürlü Mektup 💌', text: 'Bu linki aç ve mum mührü kır!', url });
                    return;
                } catch (e) { /* cancelled */ }
            }
            $('gift-copy-btn').click();
        };
    }

    function checkIncomingGiftHash() {
        if (!location.hash || !location.hash.includes('gift=') || !Ethereal.Magic) return false;
        const gift = Ethereal.Magic.GiftLinkCodec.decodeGift(location.hash);
        if (!gift) return false;
        const sealObj = Ethereal.CONTENT.waxSeals.find(s => s.id === gift.seal) || Ethereal.CONTENT.waxSeals[0];
        if (gift.aura) applyAura(gift.aura, false);
        Ethereal.Magic.EnvelopeTheater.open({
            title: gift.title,
            content: gift.msg,
            from: gift.from,
            dateLabel: 'Sana Bir Sürpriz Geldi ✨',
            sealEmoji: sealObj.emoji,
            couponTitle: gift.couponTitle,
            melody: gift.melody,
            onOpened: () => unlockAward('e_1'),
            onSave: () => {
                state.letters.push({
                    id: Ethereal.genId('let'),
                    title: gift.title,
                    content: gift.msg + (gift.from ? `\n\n— ${gift.from}` : ''),
                    date: formatDateKey(new Date()) + 'T00:00',
                    seal: gift.seal,
                    createdAt: new Date().toISOString(),
                    opened: true
                });
                if (gift.couponTitle) {
                    state.coupons.unshift({
                        id: Ethereal.genId('cpn'),
                        title: gift.couponTitle,
                        desc: `${gift.from} tarafından sürpriz linkle hediye edildi.`,
                        icon: '🎁',
                        tag: 'Sürpriz',
                        scratched: true,
                        redeemed: false
                    });
                }
                state.receivedGifts.unshift({ title: gift.title, from: gift.from, at: new Date().toISOString() });
                save();
                renderLetters();
                renderCoupons();
                toast('💌 Sürpriz mektup Bizim Dünyamıza kaydedildi!');
                try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* noop */ }
            }
        });
        return true;
    }

    function openProfileSettingsModal() {
        let nextAv1 = state.profile.avatar1 || null;
        let nextAv2 = state.profile.avatar2 || null;

        openModal(`
            <h3>Profil &amp; Tarihler</h3>
            <div class="avatar-upload-grid">
                <div class="avatar-upload-box">
                    <div class="avatar-ring" id="set-av1-prev">${nextAv1 ? `<img src="${esc()(nextAv1)}">` : esc()((state.profile.partner1 || 'S')[0].toUpperCase())}</div>
                    <label for="set-av1-file" class="chip-btn">Partner 1 Foto</label>
                    <input type="file" id="set-av1-file" accept="image/*" class="hidden">
                </div>
                <div class="avatar-upload-box">
                    <div class="avatar-ring" id="set-av2-prev">${nextAv2 ? `<img src="${esc()(nextAv2)}">` : esc()((state.profile.partner2 || 'B')[0].toUpperCase())}</div>
                    <label for="set-av2-file" class="chip-btn">Partner 2 Foto</label>
                    <input type="file" id="set-av2-file" accept="image/*" class="hidden">
                </div>
            </div>
            <div class="feature-grid">
                <div class="field-group">
                    <label>Partner 1</label>
                    <input type="text" id="set-p1" class="ethereal-input" maxlength="20" value="${esc()(state.profile.partner1)}">
                </div>
                <div class="field-group">
                    <label>Partner 2</label>
                    <input type="text" id="set-p2" class="ethereal-input" maxlength="20" value="${esc()(state.profile.partner2)}">
                </div>
            </div>
            <div class="field-group">
                <label>Başlangıç Tarihiniz</label>
                <input type="date" id="set-start" class="ethereal-input" value="${esc()(state.profile.startDate)}">
            </div>
            <label class="toggle-line">
                <input type="checkbox" id="set-sync-ms" checked>
                <span>Tanışmamız ve Yıl Dönümü tarihlerini de güncelle</span>
            </label>
            <div class="field-group" style="margin-top:8px;">
                <label>Gizli Bahçe Kelimesi</label>
                <input type="text" id="set-sw" class="ethereal-input" maxlength="32" value="${esc()(state.profile.secretWord)}">
            </div>
            <div class="field-group">
                <label>Gizli Bahçe İpucu</label>
                <input type="text" id="set-sh" class="ethereal-input" maxlength="80" value="${esc()(state.profile.secretHint)}">
            </div>
            <button type="button" class="liquid-btn full" id="set-save-btn">Kaydet</button>
        `);

        const bindAv = (inputId, prevId, setFn) => {
            $(inputId).onchange = async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                try {
                    const small = await Ethereal.Storage.compressImage(file, 220, 0.82);
                    setFn(small);
                    $(prevId).innerHTML = `<img src="${esc()(small)}" alt="Avatar">`;
                } catch (err) { toast('Fotoğraf işlenemedi.'); }
            };
        };
        bindAv('set-av1-file', 'set-av1-prev', (v) => { nextAv1 = v; });
        bindAv('set-av2-file', 'set-av2-prev', (v) => { nextAv2 = v; });

        $('set-save-btn').onclick = () => {
            const newStart = $('set-start').value || state.profile.startDate;
            state.profile.partner1 = $('set-p1').value.trim() || 'Sen';
            state.profile.partner2 = $('set-p2').value.trim() || 'Ben';
            state.profile.avatar1 = nextAv1;
            state.profile.avatar2 = nextAv2;
            state.profile.startDate = newStart;
            state.profile.secretWord = $('set-sw').value.trim() || 'Sonsuzluk';
            state.profile.secretHint = $('set-sh').value.trim() || 'Özel bir kelime...';
            if ($('set-sync-ms').checked) {
                state.milestones.forEach(m => {
                    if (m.id === 'ms_meet' || m.id === 'ms_anniv') m.date = newStart;
                });
            }
            save(); closeModal();
            renderHeaderAndHero();
            renderMilestones();
            renderStarMap();
            renderGarden();
            renderCoupleQuiz();
            refreshShareCard();
            toast('Ayarlar kaydedildi 💕');
        };
    }

    // ---- Music Drawer & Audio Sync ----
    function renderAudioLists() {
        const cur = Ethereal.Audio.getState();
        $('soundscape-grid').innerHTML = Ethereal.CONTENT.soundscapes.map(s => `
            <button type="button" class="audio-card ${cur.mode === 'soundscape' && cur.id === s.id && cur.playing ? 'active' : ''}" data-sc-id="${s.id}">
                <span class="ac-icon">${s.icon}</span>
                <strong>${esc()(s.name)}</strong>
                <small>${esc()(s.desc)}</small>
            </button>
        `).join('');
        $('soundscape-grid').querySelectorAll('[data-sc-id]').forEach(btn => {
            btn.onclick = () => {
                Ethereal.Audio.playSoundscape(btn.getAttribute('data-sc-id'));
                $('radio-fallback-banner').classList.add('hidden');
                unlockAward('a_1');
            };
        });

        $('radio-grid').innerHTML = Ethereal.CONTENT.radioStations.map(r => `
            <button type="button" class="audio-card ${cur.mode === 'radio' && cur.id === r.id ? 'active' : ''}" data-rd-id="${r.id}">
                <span class="ac-icon">${r.icon}</span>
                <strong>${esc()(r.name)}</strong>
                <small>${esc()(r.subtitle)}</small>
            </button>
        `).join('');
        $('radio-grid').querySelectorAll('[data-rd-id]').forEach(btn => {
            btn.onclick = () => {
                $('radio-fallback-banner').classList.add('hidden');
                Ethereal.Audio.playRadio(btn.getAttribute('data-rd-id'));
                unlockAward('a_1');
            };
        });
    }

    function toggleMusicDrawer(show) {
        const drawer = $('music-drawer');
        const haze = $('drawer-haze');
        if (show) {
            drawer.classList.add('active');
            haze.classList.add('active');
            Ethereal.FX.AudioVisualizer.start();
            renderAudioLists();
        } else {
            drawer.classList.remove('active');
            haze.classList.remove('active');
            Ethereal.FX.AudioVisualizer.stop();
        }
    }

    function handleAudioStatus(snap) {
        if (snap.statusText) $('audio-status-text').textContent = snap.statusText;
        $('radio-fallback-banner').classList.toggle('hidden', snap.error !== 'radio-unavailable');

        const playing = Boolean(snap.playing);
        $('music-drawer').classList.toggle('playing', playing);
        $('topbar-vinyl-icon').classList.toggle('spinning', playing);
        $('topbar-live-dot').classList.toggle('hidden', !playing);

        const mini = $('mini-player');
        mini.classList.toggle('hidden', !playing);
        if (playing) {
            $('mini-track-name').textContent = snap.label || 'Atmosfer';
            $('mini-track-sub').textContent = snap.mode === 'radio' ? 'Canlı Radyo' : (snap.mode === 'mixer' ? 'Atmosfer Mikseri' : 'Yerleşik Atmosfer');
        }

        const remain = snap.sleepRemainingSec || 0;
        if (remain > 0) {
            const mm = Math.floor(remain / 60);
            const ss = String(remain % 60).padStart(2, '0');
            $('sleep-remain-label').textContent = `Kapanmasına: ${mm}:${ss}`;
        } else {
            $('sleep-remain-label').textContent = '';
            // Sync sleep pills back to "Kapalı" when timer ends or stops
            document.querySelectorAll('#sleep-timer-pills .sleep-pill').forEach(p => {
                p.classList.toggle('active', p.getAttribute('data-min') === '0');
            });
        }

        if (snap.listDirty) {
            renderAudioLists();
        }
    }

    // ---- Event Wiring ----
    function setupEvents() {
        // Bottom Nav
        document.querySelectorAll('.nav-tab').forEach(btn => {
            btn.onclick = () => switchTab(btn.getAttribute('data-tab'));
        });

        // Aura popover
        $('aura-picker-btn').onclick = (e) => {
            e.stopPropagation();
            $('aura-popover').classList.toggle('hidden');
        };
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.aura-picker-wrap')) $('aura-popover').classList.add('hidden');
        });

        // Topbar quick actions
        $('vinyl-trigger').onclick = () => toggleMusicDrawer(true);
        $('mini-player-open-btn').onclick = () => toggleMusicDrawer(true);
        $('mini-stop-btn').onclick = () => Ethereal.Audio.stop();
        $('drawer-haze').onclick = () => toggleMusicDrawer(false);
        $('close-drawer-btn').onclick = () => toggleMusicDrawer(false);
        $('stop-audio-btn').onclick = () => Ethereal.Audio.stop();
        $('topbar-settings-btn').onclick = openProfileSettingsModal;

        // Drawer tabs (3-tab: Atmosfer / Mikser / Radyo)
        document.querySelectorAll('.drawer-tab').forEach(tab => {
            tab.onclick = () => {
                const target = tab.getAttribute('data-at');
                document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t === tab));
                $('panel-soundscapes').classList.toggle('active', target === 'soundscapes');
                $('panel-mixer').classList.toggle('active', target === 'mixer');
                $('panel-radio').classList.toggle('active', target === 'radio');
            };
        });
        $('mixer-start-btn').onclick = () => {
            Ethereal.Audio.startMixer(state.mixer);
            unlockAward('a_1');
        };
        $('mixer-reset-btn').onclick = () => {
            (Ethereal.CONTENT.mixerChannels || []).forEach(ch => {
                state.mixer[ch.id] = ch.defaultLevel;
                Ethereal.Audio.setMixerChannel(ch.id, ch.defaultLevel);
            });
            save();
            renderMixerUI();
            toast('Mikser varsayılanlara döndü');
        };
        $('radio-fallback-btn').onclick = () => {
            document.querySelector('.drawer-tab[data-at="soundscapes"]').click();
            Ethereal.Audio.playSoundscape('rain-piano');
        };

        // Audio volume (debounced save) & sleep timer
        $('volume-slider').value = state.audioPrefs.volume;
        $('volume-slider').oninput = (e) => {
            const v = Number(e.target.value);
            state.audioPrefs.volume = v;
            Ethereal.Audio.setVolume(v);
            clearTimeout(volSaveTimer);
            volSaveTimer = setTimeout(save, 300);
        };
        $('auto-aura-audio-toggle').checked = Boolean(state.audioPrefs.autoAuraAudio);
        $('auto-aura-audio-toggle').onchange = (e) => {
            state.audioPrefs.autoAuraAudio = e.target.checked;
            save();
        };
        document.querySelectorAll('#sleep-timer-pills .sleep-pill').forEach(pill => {
            pill.onclick = () => {
                document.querySelectorAll('#sleep-timer-pills .sleep-pill').forEach(p => p.classList.toggle('active', p === pill));
                const mins = Number(pill.getAttribute('data-min'));
                Ethereal.Audio.setSleepTimer(mins);
                toast(mins > 0 ? `🌙 Uyku zamanlayıcısı: ${mins} dk` : 'Uyku zamanlayıcısı kapatıldı');
            };
        });

        // Living Garden, Voice Whispers, Stamps, Music Box & Mood Notes
        $('garden-water-btn').onclick = waterLivingGarden;
        $('garden-export-btn').onclick = async () => {
            try {
                await Ethereal.Studio.LivingGarden.exportPoster(coupleLabel());
                toast('🌸 Bahçen PNG olarak indirildi!');
            } catch (e) { toast('Görsel oluşturulamadı.'); }
        };

        $('mood-note-save-btn').onclick = () => {
            const todayKey = formatDateKey(new Date());
            if (!state.moods[todayKey]) return toast('Önce bugünkü ruh halini seç.');
            state.moods[todayKey].note = $('mood-note-input').value.trim();
            save();
            toast('📝 Bugünün notu kaydedildi!');
        };

        $('voice-record-btn').onclick = async () => {
            if (!Ethereal.Studio.VoiceRecorder.isSupported()) {
                return toast('Tarayıcın mikrofon kaydını desteklemiyor.');
            }
            try {
                $('voice-record-btn').classList.add('hidden');
                $('voice-wave-wrap').classList.remove('hidden');
                await Ethereal.Studio.VoiceRecorder.start(
                    $('voice-wave-canvas'),
                    (sec) => { $('voice-timer-badge').textContent = `● ${formatDur(sec)} / 1:00`; },
                    () => { $('voice-stop-btn').click(); }
                );
            } catch (err) {
                $('voice-record-btn').classList.remove('hidden');
                $('voice-wave-wrap').classList.add('hidden');
                $('voice-timer-badge').textContent = 'Hazır';
                toast('Mikrofon izni verilmedi veya erişilemiyor.');
            }
        };
        $('voice-cancel-btn').onclick = () => {
            Ethereal.Studio.VoiceRecorder.cancel();
            $('voice-record-btn').classList.remove('hidden');
            $('voice-wave-wrap').classList.add('hidden');
            $('voice-timer-badge').textContent = 'Hazır';
        };
        $('voice-stop-btn').onclick = async () => {
            try {
                const rec = await Ethereal.Studio.VoiceRecorder.stop();
                $('voice-record-btn').classList.remove('hidden');
                $('voice-wave-wrap').classList.add('hidden');
                $('voice-timer-badge').textContent = 'Hazır';
                openSaveVoiceModal(rec);
            } catch (err) {
                $('voice-record-btn').classList.remove('hidden');
                $('voice-wave-wrap').classList.add('hidden');
                $('voice-timer-badge').textContent = 'Hazır';
            }
        };

        $('add-stamp-btn').onclick = openAddStampModal;

        $('melody-play-btn').onclick = () => {
            if (Ethereal.Studio.MelodyBox.isPlaying()) {
                Ethereal.Studio.MelodyBox.stop();
                melodyPlayCol = -1;
                renderMelodyBox();
            } else {
                unlockAward('b_1');
                Ethereal.Studio.MelodyBox.playHex(state.melody.hex, state.melody.tempo, (col) => {
                    melodyPlayCol = col;
                    document.querySelectorAll('#melody-grid .mel-cell').forEach(el => {
                        el.classList.toggle('playhead', Number(el.getAttribute('data-mc')) === col);
                    });
                });
                $('melody-play-btn').innerHTML = '<i class="fa-solid fa-stop"></i> Durdur';
            }
        };
        $('melody-tempo-btn').onclick = () => {
            state.melody.tempo = state.melody.tempo <= 330 ? 410 : 300;
            save();
            renderMelodyBox();
        };
        $('melody-clear-btn').onclick = () => {
            Ethereal.Studio.MelodyBox.stop();
            melodyPlayCol = -1;
            state.melody.hex = '0000000000000000';
            save();
            renderMelodyBox();
        };

        // Story Cinema, Gift Builder, Night Ritual, Favorites & Reason Jar
        $('open-story-btn').onclick = openStoryCinema;
        $('open-gift-builder-btn').onclick = openGiftBuilderModal;
        $('vault-open-gift-btn').onclick = openGiftBuilderModal;
        $('open-ritual-btn').onclick = () => {
            Ethereal.Magic.NightRitualMode.open(() => {
                state.stats.ritualsDone = (state.stats.ritualsDone || 0) + 1;
                save();
                unlockAward('r_1');
            });
        };
        $('ritual-close-btn').onclick = () => Ethereal.Magic.NightRitualMode.close();
        $('envelope-close-btn').onclick = () => Ethereal.Magic.EnvelopeTheater.close();
        $('story-close-btn').onclick = closeStoryCinema;
        $('story-prev-zone').onclick = () => {
            if (storyIdx > 0) { storyIdx--; storyProgress = 0; renderStorySlide(); }
        };
        $('story-next-zone').onclick = () => {
            if (storyIdx < storySlides.length - 1) { storyIdx++; storyProgress = 0; renderStorySlide(); }
            else closeStoryCinema();
        };
        $('mem-view-grid-btn').onclick = () => { memViewMode = 'grid'; renderMemories(); };
        $('mem-view-deck-btn').onclick = () => { memViewMode = 'deck'; renderMemories(); };
        $('open-favs-btn').onclick = openFavoritesModal;
        $('vault-open-favs-btn').onclick = openFavoritesModal;
        $('draw-reason-btn').onclick = drawReasonFromJar;
        $('add-reason-btn').onclick = openAddReasonModal;
        $('reason-card-btn').onclick = () => {
            if (!lastReasonText) return;
            $('card-custom-text').value = lastReasonText;
            switchTab('play');
            setTimeout(() => {
                refreshShareCard();
                $('share-card-canvas').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
        };

        // Daily Note actions
        $('daily-shuffle-btn').onclick = () => { dailyOffset += 1; renderDailyNote(); vibrate(20); };
        $('daily-fav-btn').onclick = () => {
            const note = getCurrentAffirmation();
            const idx = state.favoriteQuotes.indexOf(note);
            if (idx >= 0) { state.favoriteQuotes.splice(idx, 1); toast('Favorilerden çıkarıldı'); }
            else { state.favoriteQuotes.push(note); toast('❤️ Favorilere kaydedildi'); }
            save(); renderDailyNote();
        };
        $('daily-to-card-btn').onclick = () => {
            $('card-custom-text').value = getCurrentAffirmation();
            switchTab('play');
            setTimeout(() => {
                refreshShareCard();
                $('share-card-canvas').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
        };

        // Countdown edit
        $('edit-countdown-trigger').onclick = () => {
            openModal(`
                <h3>Geri Sayımı Düzenle</h3>
                <div class="field-group">
                    <label>Başlık</label>
                    <input type="text" id="in-cd-t" class="ethereal-input" maxlength="40" value="${esc()(state.countdown.title)}">
                </div>
                <div class="field-group">
                    <label>Tarih &amp; Saat</label>
                    <input type="datetime-local" id="in-cd-d" class="ethereal-input" value="${esc()(state.countdown.date)}">
                </div>
                <button type="button" class="liquid-btn full" id="save-cd-btn">Kaydet</button>
            `);
            $('save-cd-btn').onclick = () => {
                const t = $('in-cd-t').value.trim() || 'Beklenen An';
                const d = $('in-cd-d').value;
                if (!d) return toast('Lütfen bir tarih seç.');
                state.countdown = { title: t, date: d, createdAt: new Date().toISOString() };
                save(); closeModal(); tickLiveClocks();
                toast('Geri sayım güncellendi ⏳');
            };
        };

        // Interactive Dual-Touch Energy Bond & Heartbeat Canvas
        if (Ethereal.Magic && Ethereal.Magic.DualTouchSync) {
            Ethereal.Magic.DualTouchSync.init($('sync-pad-canvas'), {
                onTapBeat: () => {
                    Ethereal.Audio.playHeartbeat(0.2);
                    vibrate([60, 40, 45]);
                    Ethereal.FX.spawnFloatingHearts(5);
                    state.stats.heartbeats = (state.stats.heartbeats || 0) + 1;
                    save(); renderHeartbeatStats();
                    if (state.stats.heartbeats >= 10) unlockAward('h_1');
                },
                onFusion: (info) => {
                    Ethereal.FX.burstConfetti(info.screenX, info.screenY, 56);
                    Ethereal.FX.spawnFloatingHearts(18);
                    Ethereal.Audio.playSupernova();
                    vibrate([100, 40, 120, 40, 160]);
                    state.stats.supernovas = (state.stats.supernovas || 0) + 1;
                    state.stats.syncRituals = (state.stats.syncRituals || 0) + 1;
                    state.stats.heartbeats = (state.stats.heartbeats || 0) + 5;
                    save(); renderHeartbeatStats();
                    const vows = Ethereal.CONTENT.syncVows || [];
                    const vow = vows[Math.floor(Math.random() * vows.length)] || 'Kalplerimiz aynı ritimde attı!';
                    const wh = $('sync-whisper-line');
                    if (wh) { wh.textContent = `“${vow}”`; wh.classList.remove('hidden'); }
                    toast(info.twoFinger ? '💞 İki Parmak Buluşması: Ruhlar Senkronize!' : '💥 Süpernova Aşk Patlaması!');
                    if (state.stats.heartbeats >= 10) unlockAward('h_1');
                }
            });
        }

        // Star Map controls & drag spin
        document.querySelectorAll('#starmap-date-bar .filter-pill').forEach(pill => {
            pill.onclick = () => {
                starMapDateMode = pill.getAttribute('data-sd');
                document.querySelectorAll('#starmap-date-bar .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
                renderStarMap();
            };
        });
        $('starmap-custom-date').onchange = (e) => {
            if (!e.target.value) return;
            starMapDateMode = 'custom';
            starMapCustomDate = e.target.value;
            document.querySelectorAll('#starmap-date-bar .filter-pill').forEach(p => p.classList.remove('active'));
            renderStarMap();
        };
        $('starmap-lines-btn').onclick = () => {
            starMapShowLines = !starMapShowLines;
            $('starmap-lines-btn').classList.toggle('active', starMapShowLines);
            renderStarMap();
        };
        const smCanvas = $('starmap-canvas');
        smCanvas.addEventListener('pointerdown', (e) => { starMapDragX = e.clientX; });
        smCanvas.addEventListener('pointermove', (e) => {
            if (starMapDragX === null) return;
            starMapRotDeg += (e.clientX - starMapDragX) * 0.45;
            starMapDragX = e.clientX;
            renderStarMap();
        });
        const endSmDrag = () => { starMapDragX = null; };
        smCanvas.addEventListener('pointerup', endSmDrag);
        smCanvas.addEventListener('pointercancel', endSmDrag);
        smCanvas.addEventListener('pointerleave', endSmDrag);
        $('starmap-export-btn').onclick = async () => {
            try {
                const dt = getStarMapDate();
                await Ethereal.Astronomy.exportPoster({
                    date: dt,
                    extraRotDeg: starMapRotDeg,
                    showLines: starMapShowLines,
                    names: coupleLabel(),
                    dateLabel: formatTurkishDate(formatDateKey(dt))
                });
                unlockAward('s_1');
                toast('🌌 Yıldız Haritası posteri indirildi!');
            } catch (err) { toast('Poster oluşturulamadı.'); }
        };

        // Specular pointer sheen on hero/spotlight cards
        document.querySelectorAll('.specular-card').forEach(card => {
            card.addEventListener('pointermove', (e) => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                card.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });

        // Debounced resize redraw for hidden/visible canvases
        let resizeDeb = null;
        root.addEventListener('resize', () => {
            clearTimeout(resizeDeb);
            resizeDeb = setTimeout(() => {
                if (activeTab === 'play') {
                    Ethereal.FX.DateWheel.redraw();
                    mountActiveCouponScratch();
                } else if (activeTab === 'timeline') {
                    renderStarMap();
                }
            }, 180);
        });

        // Quick Love Note & Wheel jump
        $('btn-quote').onclick = () => {
            const list = Ethereal.CONTENT.quotes;
            currentQuoteText = list[Math.floor(Math.random() * list.length)];
            $('reveal-text').textContent = currentQuoteText;
            $('reveal-area').classList.remove('hidden');
            Ethereal.FX.spawnFloatingHearts(7);
            vibrate(25);
            $('reveal-area').scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
        $('btn-go-wheel').onclick = () => switchTab('play');
        $('reveal-fav-btn').onclick = () => {
            if (!currentQuoteText) return;
            if (!state.favoriteQuotes.includes(currentQuoteText)) {
                state.favoriteQuotes.push(currentQuoteText);
                save();
                toast('❤️ Sevgi notu kaydedildi');
            } else toast('Zaten favorilerinde 💕');
        };
        $('reveal-card-btn').onclick = () => {
            if (!currentQuoteText) return;
            $('card-custom-text').value = currentQuoteText;
            switchTab('play');
            setTimeout(() => {
                refreshShareCard();
                $('share-card-canvas').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 120);
        };

        // Timeline buttons
        $('add-milestone-trigger').onclick = () => openMilestoneModal(null);
        $('add-letter-trigger').onclick = openAddLetterModal;

        // Memory photo upload
        $('upload-mem').onchange = async (e) => {
            const file = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!file) return;
            try {
                toast('Fotoğraf hazırlanıyor...');
                const compressed = await Ethereal.Storage.compressImage(file, 960, 0.80);
                openMemoryFormModal(compressed, null);
            } catch (err) {
                toast(err.message || 'Fotoğraf okunamadı.');
            }
        };

        // Wishes
        $('add-wish-trigger').onclick = openAddWishModal;
        document.querySelectorAll('#wish-filter-bar .filter-pill').forEach(pill => {
            pill.onclick = () => {
                wishFilter = pill.getAttribute('data-wf');
                document.querySelectorAll('#wish-filter-bar .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
                renderWishes();
            };
        });

        // Date Wheel
        document.querySelectorAll('#wheel-cat-bar .filter-pill').forEach(pill => {
            pill.onclick = () => {
                wheelCategory = pill.getAttribute('data-wc');
                document.querySelectorAll('#wheel-cat-bar .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
                Ethereal.FX.DateWheel.setItems(getWheelItems());
            };
        });
        $('spin-wheel-btn').onclick = () => {
            if (Ethereal.FX.DateWheel.isSpinning()) return;
            $('wheel-result-box').classList.add('hidden');
            Ethereal.FX.DateWheel.spin((picked) => {
                lastWheelPick = picked;
                state.stats.wheelSpins = (state.stats.wheelSpins || 0) + 1;
                save();
                $('wheel-result-emoji').textContent = picked.emoji || '✨';
                $('wheel-result-title').textContent = picked.text;
                $('wheel-result-detail').textContent = picked.detail || '';
                $('wheel-result-box').classList.remove('hidden');
                Ethereal.FX.burstConfetti();
            });
        };
        $('wheel-add-wish-btn').onclick = () => {
            if (!lastWheelPick) return;
            state.wishes.unshift({
                id: Ethereal.genId('w'),
                text: lastWheelPick.text,
                category: lastWheelPick.category === 'evde' ? 'ev' : 'romantik',
                done: false,
                createdAt: new Date().toISOString(),
                doneAt: null
            });
            save(); renderWishes();
            toast('✨ Plan Hayal Kumbarasına eklendi!');
        };

        // Scratch-off coupons
        $('add-coupon-trigger').onclick = openAddCouponModal;
        $('coupon-redeem-btn').onclick = () => {
            const active = state.coupons.find(c => c.id === selectedCouponId);
            if (!active || !active.scratched) return;
            active.redeemed = !active.redeemed;
            save(); renderCoupons();
            if (active.redeemed) { Ethereal.Audio.playChime(); toast('✅ Kupon kullanıldı!'); }
        };
        $('coupon-delete-btn').onclick = () => {
            const active = state.coupons.find(c => c.id === selectedCouponId);
            if (!active) return;
            openConfirm('Kuponu Sil', `"${active.title}" silinsin mi?`, 'Sil', () => {
                state.coupons = state.coupons.filter(c => c.id !== active.id);
                selectedCouponId = null;
                save(); renderCoupons(); toast('Kupon silindi');
            }, true);
        };

        // Deep Talk 3D Flip Cards
        document.querySelectorAll('#question-tier-bar .filter-pill').forEach(pill => {
            pill.onclick = () => {
                questionTier = pill.getAttribute('data-qt');
                questionIndex = 0;
                $('question-flip-card').classList.remove('flipped');
                document.querySelectorAll('#question-tier-bar .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
                setTimeout(renderQuestionDeck, 180);
            };
        });
        const flipCard = $('question-flip-card');
        flipCard.onclick = () => { flipCard.classList.toggle('flipped'); vibrate(20); };
        flipCard.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard.click(); } };
        $('next-question-btn').onclick = () => {
            questionIndex += 1;
            flipCard.classList.remove('flipped');
            setTimeout(renderQuestionDeck, 180);
            vibrate(20);
        };

        // Fortune Cookie
        $('crack-cookie-btn').onclick = () => {
            const btn = $('crack-cookie-btn');
            btn.classList.remove('cracking');
            void btn.offsetWidth;
            btn.classList.add('cracking');
            const list = Ethereal.CONTENT.fortunes;
            const pick = list[Math.floor(Math.random() * list.length)];
            $('cookie-emoji').textContent = '✨';
            $('fortune-result-text').textContent = pick;
            state.stats.fortunesCracked = (state.stats.fortunesCracked || 0) + 1;
            save();
            renderFortuneCount();
            Ethereal.Audio.playChime();
            unlockAward('f_1');
            setTimeout(() => { $('cookie-emoji').textContent = '🥠'; }, 900);
        };

        // Share Card Studio
        document.querySelectorAll('#card-style-bar .filter-pill').forEach(pill => {
            pill.onclick = () => {
                cardStyle = pill.getAttribute('data-cs');
                document.querySelectorAll('#card-style-bar .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
                refreshShareCard();
            };
        });
        $('card-custom-text').oninput = refreshShareCard;
        $('card-random-quote-btn').onclick = () => {
            const q = Ethereal.CONTENT.quotes;
            $('card-custom-text').value = q[Math.floor(Math.random() * q.length)];
            refreshShareCard();
        };
        $('card-download-btn').onclick = () => {
            refreshShareCard();
            $('share-card-canvas').toBlob(blob => {
                if (!blob) return toast('Kart oluşturulamadı.');
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `ethereal-ask-karti.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1500);
                toast('🎨 Aşk kartı indirildi!');
            }, 'image/png');
        };
        $('card-share-btn').onclick = () => {
            refreshShareCard();
            $('share-card-canvas').toBlob(async blob => {
                if (!blob) return toast('Kart oluşturulamadı.');
                const file = new File([blob], 'ethereal-ask-karti.png', { type: 'image/png' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    try {
                        await navigator.share({ title: 'Ethereal Aşk Kartı', files: [file] });
                        return;
                    } catch (e) { /* user cancelled or fallback */ }
                }
                $('card-download-btn').click();
            }, 'image/png');
        };

        // Secret Garden
        $('garden-eye-btn').onclick = () => {
            const inp = $('garden-pass');
            const isPw = inp.type === 'password';
            inp.type = isPw ? 'text' : 'password';
            $('garden-eye-btn').innerHTML = isPw ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
        };
        $('garden-unlock-form').onsubmit = (e) => {
            e.preventDefault();
            const val = $('garden-pass').value.trim().toLocaleLowerCase('tr-TR');
            const secret = (state.profile.secretWord || 'Sonsuzluk').trim().toLocaleLowerCase('tr-TR');
            if (val === secret) {
                gardenUnlocked = true;
                $('garden-pass').value = '';
                renderGarden();
                Ethereal.Audio.playChime();
                Ethereal.FX.burstConfetti();
                vibrate([80, 40, 100]);
                toast('🌸 Gizli Bahçe açıldı!');
                unlockAward('g_1');
            } else {
                toast('Anahtar kelime eşleşmedi, ipucuna bak 💕');
                vibrate([40, 30, 40]);
            }
        };
        $('lock-garden-btn').onclick = () => {
            gardenUnlocked = false;
            renderGarden();
            toast('🔒 Gizli Bahçe kilitlendi');
        };
        $('edit-secret-msg-btn').onclick = () => {
            openModal(`
                <h3>Sonsuzluk Mesajını Düzenle</h3>
                <div class="field-group">
                    <textarea id="sec-in-msg" class="ethereal-textarea" rows="5">${esc()(state.profile.secretMessage)}</textarea>
                </div>
                <button type="button" class="liquid-btn full" id="sec-save-btn">Kaydet</button>
            `);
            $('sec-save-btn').onclick = () => {
                state.profile.secretMessage = $('sec-in-msg').value.trim();
                save(); closeModal(); renderGarden(); toast('Mesaj güncellendi 💕');
            };
        };
        $('add-promise-trigger').onclick = () => {
            openModal(`
                <h3>Yeni Söz Ekle</h3>
                <div class="field-group">
                    <input type="text" id="pr-in-text" class="ethereal-input" maxlength="100" placeholder="Ona verdiğin bir söz...">
                </div>
                <button type="button" class="liquid-btn full" id="pr-save-btn">Ekle</button>
            `);
            $('pr-save-btn').onclick = () => {
                const text = $('pr-in-text').value.trim();
                if (!text) return toast('Lütfen bir söz yaz.');
                state.promises.push({ id: Ethereal.genId('pr'), text, kept: false });
                save(); closeModal(); renderGarden(); toast('Söz eklendi 🌸');
            };
        };

        // Settings & Backup
        $('open-profile-settings-btn').onclick = openProfileSettingsModal;
        $('export-backup-btn').onclick = async () => {
            try {
                await Ethereal.Storage.exportAll(state);
                toast('💾 Yedek dosyası indirildi!');
            } catch (e) { toast('Yedek oluşturulamadı.'); }
        };
        $('import-backup-input').onchange = async (e) => {
            const file = e.target.files && e.target.files[0];
            e.target.value = '';
            if (!file) return;
            try {
                const text = await file.text();
                const res = await Ethereal.Storage.importAll(text);
                if (!res.ok) return toast(res.error);
                state = res.state;
                memories = res.memories;
                applyAura(state.aura, false);
                renderAll();
                toast(`✅ Yedek geri yüklendi (${res.memoryCount} anı)`);
            } catch (err) {
                toast('Yedek dosyası okunamadı.');
            }
        };
        $('reset-app-btn').onclick = () => {
            openConfirm(
                'Uygulamayı Sıfırla',
                'Tüm anılar, mektuplar, hayaller ve ayarlar silinecek. Önce yedek alman önerilir. Emin misin?',
                'Evet, Sıfırla',
                async () => {
                    const res = await Ethereal.Storage.resetAll();
                    state = res.state;
                    memories = res.memories;
                    gardenUnlocked = false;
                    selectedCouponId = null;
                    applyAura(state.aura, false);
                    renderAll();
                    toast('Uygulama tertemiz sıfırlandı');
                },
                true
            );
        };

        // Backdrop & Keyboard UX
        $('modal-base').onclick = (e) => { if (e.target === $('modal-base')) closeModal(); };
        $('lightbox-base').onclick = (e) => { if (e.target === $('lightbox-base')) closeLightbox(); };
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
                closeLightbox();
                closeStoryCinema();
                if (Ethereal.Magic) {
                    Ethereal.Magic.EnvelopeTheater.close();
                    Ethereal.Magic.NightRitualMode.close();
                }
                if (Ethereal.Studio && Ethereal.Studio.MelodyBox) {
                    Ethereal.Studio.MelodyBox.stop();
                }
                toggleMusicDrawer(false);
                $('aura-popover').classList.add('hidden');
            }
        });
    }

    function renderAll() {
        renderHeaderAndHero();
        renderDailyNote();
        renderHeartbeatStats();
        renderMoods();
        renderMilestones();
        renderStarMap();
        renderLetters();
        renderMemories();
        renderVoices();
        renderStamps();
        renderWishes();
        renderMelodyBox();
        setupWheel();
        renderCoupons();
        renderCoupleQuiz();
        renderQuestionDeck();
        renderFortuneCount();
        refreshShareCard();
        renderGarden();
        renderGardenCanvas();
        renderAwards();
        renderAudioLists();
        renderMixerUI();
    }

    function registerServiceWorker() {
        if (
            'serviceWorker' in navigator &&
            (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
        ) {
            navigator.serviceWorker.register('./sw.js')
                .then((reg) => reg.update())
                .catch(() => { /* ignore in restricted envs */ });
        }
    }

    async function boot() {
        try {
            const loaded = await Ethereal.Storage.init();
            state = loaded.state;
            memories = loaded.memories;
            voices = loaded.voices || [];

            Ethereal.Audio.init();
            Ethereal.Audio.setVolume(state.audioPrefs.volume);
            Ethereal.Audio.onStatusChange(handleAudioStatus);

            Ethereal.FX.AuraCanvas.init($('aura-canvas'), state.aura);
            Ethereal.FX.AudioVisualizer.init($('audio-visualizer-canvas'));
            if (Ethereal.Magic && Ethereal.Magic.LivingOrb) {
                Ethereal.Magic.LivingOrb.init($('hero-orb-canvas'), {
                    memories: memories.length,
                    wishesDone: state.wishes.filter(w => w.done).length,
                    letters: state.letters.length
                });
            }
            if (Ethereal.Studio && Ethereal.Studio.LivingGarden) {
                Ethereal.Studio.LivingGarden.init($('garden-canvas'), (flower) => {
                    const tip = $('garden-tooltip');
                    if (!tip) return;
                    tip.textContent = flower.sub ? `${flower.label} • ${flower.sub}` : flower.label;
                    tip.classList.remove('hidden');
                    clearTimeout(tip._t);
                    tip._t = setTimeout(() => tip.classList.add('hidden'), 3200);
                });
            }

            applyAura(state.aura, false);
            setupEvents();
            renderAll();
            setInterval(tickLiveClocks, 1000);
            registerServiceWorker();
            root.addEventListener('hashchange', checkIncomingGiftHash);

            const openedGift = checkIncomingGiftHash();
            const reduced = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const curtain = $('entrance-curtain');
            if (!openedGift && !reduced && curtain && !sessionStorage.getItem('ethereal_curtain_seen')) {
                sessionStorage.setItem('ethereal_curtain_seen', '1');
                curtain.classList.remove('hidden');
                const dismiss = () => {
                    curtain.classList.add('fade-out');
                    setTimeout(() => curtain.classList.add('hidden'), 780);
                };
                curtain.onclick = dismiss;
                setTimeout(dismiss, 1450);
            }

            if (loaded.migrated) {
                toast('✨ Eski verilerin Ethereal v7.0’a güvenle taşındı!');
            }
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => {
                    refreshShareCard();
                    Ethereal.FX.DateWheel.redraw();
                    renderStarMap();
                }).catch(() => {});
            }
        } catch (err) {
            console.error('Ethereal Boot Error:', err);
        }
    }

    document.addEventListener('DOMContentLoaded', boot);
})(window);
