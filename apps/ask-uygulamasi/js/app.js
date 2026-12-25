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

    // ---- Toast Notifications ----
    function toast(msg) {
        const container = $('toast-container');
        if (!container) return;
        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = msg;
        container.appendChild(el);
        setTimeout(() => {
            el.classList.add('out');
            setTimeout(() => el.remove(), 260);
        }, 2800);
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

        if (tabId === 'play') {
            setTimeout(() => {
                Ethereal.FX.DateWheel.redraw();
                mountActiveCouponScratch();
                refreshShareCard();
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
        const p1 = esc()(state.profile.partner1 || 'Sen');
        const p2 = esc()(state.profile.partner2 || 'Ben');
        $('brand-monogram').textContent = initialsLabel();
        $('topbar-couple-names').textContent = coupleLabel();
        $('hero-couple-names').innerHTML = `${p1} <span class="amp">&amp;</span> ${p2}`;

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
    }

    function renderHeartbeatStats() {
        $('heartbeat-count-badge').textContent = `${state.stats.heartbeats || 0} atış`;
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
                state.moods[todayKey] = { mood: moodId, updatedAt: new Date().toISOString() };
                save();
                renderMoods();
                vibrate(30);
                Ethereal.Audio.playChime();
                unlockAward('f_1');
            };
        });

        const badge = $('mood-today-badge');
        const replyBox = $('mood-reply-box');
        if (todayEntry) {
            const info = C.moods.find(x => x.id === todayEntry.mood);
            if (info) {
                badge.textContent = `${info.emoji} ${info.label}`;
                replyBox.classList.remove('hidden');
                $('mood-feedback').textContent = info.message;
                $('mood-action-hint').textContent = `Küçük öneri: ${info.action}`;
            }
        } else {
            badge.textContent = 'Seçilmedi';
            replyBox.classList.add('hidden');
        }

        // Last 7 days strip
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
                <div class="mood-day-dot" title="${formatTurkishDate(k)}">
                    <span class="md-e">${info ? info.emoji : '·'}</span>
                    <span class="md-l">${dayNames[d.getDay()]}</span>
                </div>
            `);
        }
        strip.innerHTML = cells.join('');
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
        list.innerHTML = state.milestones.map(m => {
            const st = computeMilestoneStatus(m, now);
            const subtitle = m.recurring
                ? `${formatTurkishDate(m.date)} <span class="ms-tag">Her yıl${st.count ? ` • ${st.count}.` : ''}</span>`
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
        list.innerHTML = sorted.map(l => {
            const targetMs = parseLocalDate(l.date).getTime();
            const locked = !isNaN(targetMs) && now < targetMs;
            const remainDays = locked ? Math.ceil((targetMs - now) / 86400000) : 0;
            const sealObj = Ethereal.CONTENT.waxSeals.find(s => s.id === l.seal) || Ethereal.CONTENT.waxSeals[0];
            return `
                <div class="letter-row" data-letter-id="${l.id}">
                    <div class="wax-seal ${locked ? '' : 'open'}">${locked ? '🔒' : sealObj.emoji}</div>
                    <div class="letter-meta">
                        <strong>${esc()(l.title)}</strong>
                        <small>${locked ? `${remainDays} gün sonra açılacak • ${formatTurkishDate(l.date)}` : (l.opened ? 'Okundu • ' : 'Açılmaya hazır! • ') + formatTurkishDate(l.date)}</small>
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
                    const daysLeft = Math.ceil((targetMs - Date.now()) / 86400000);
                    row.classList.remove('shake');
                    void row.offsetWidth;
                    row.classList.add('shake');
                    vibrate([40, 30, 40]);
                    toast(`🔒 Bu mektup ${daysLeft} gün sonra açılacak...`);
                    return;
                }
                if (!l.opened) {
                    l.opened = true;
                    save();
                    Ethereal.Audio.playWaxBreak();
                    Ethereal.FX.burstConfetti();
                    renderLetters();
                }
                openModal(`
                    <h3>${esc()(l.title)}</h3>
                    <small style="color:var(--c-muted);">Açılış Tarihi: ${esc()(formatTurkishDate(l.date))}</small>
                    <div class="letter-parchment">${esc()(l.content)}</div>
                `);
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
                    save(); renderLetters(); toast('Mektup silindi');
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
            save(); closeModal(); renderLetters();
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
        const list = getFilteredMemories();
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
                save(); renderWishes();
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
                state.wishes = state.wishes.filter(x => x.id !== id);
                save(); renderWishes(); toast('Hayal kaldırıldı');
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
                state.promises = state.promises.filter(x => x.id !== btn.getAttribute('data-pr-del'));
                save(); renderGarden();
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
            const unlocked = Boolean(state.awards[a.id]);
            return `
                <div class="award-card ${unlocked ? 'unlocked' : 'locked'}" title="${esc()(a.desc)}">
                    <span class="aw-icon">${a.icon}</span>
                    <strong>${esc()(a.name)}</strong>
                    <small>${esc()(unlocked ? a.desc : a.hint)}</small>
                </div>
            `;
        }).join('');
    }

    function openProfileSettingsModal() {
        openModal(`
            <h3>Profil &amp; Tarihler</h3>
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
            <div class="field-group">
                <label>Gizli Bahçe Kelimesi</label>
                <input type="text" id="set-sw" class="ethereal-input" maxlength="32" value="${esc()(state.profile.secretWord)}">
            </div>
            <div class="field-group">
                <label>Gizli Bahçe İpucu</label>
                <input type="text" id="set-sh" class="ethereal-input" maxlength="80" value="${esc()(state.profile.secretHint)}">
            </div>
            <button type="button" class="liquid-btn full" id="set-save-btn">Kaydet</button>
        `);
        $('set-save-btn').onclick = () => {
            state.profile.partner1 = $('set-p1').value.trim() || 'Sen';
            state.profile.partner2 = $('set-p2').value.trim() || 'Ben';
            state.profile.startDate = $('set-start').value || state.profile.startDate;
            state.profile.secretWord = $('set-sw').value.trim() || 'Sonsuzluk';
            state.profile.secretHint = $('set-sh').value.trim() || 'Özel bir kelime...';
            save(); closeModal();
            renderHeaderAndHero();
            renderMilestones();
            renderGarden();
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
            $('mini-track-sub').textContent = snap.mode === 'radio' ? 'Canlı Radyo' : 'Yerleşik Atmosfer';
        }

        const remain = snap.sleepRemainingSec || 0;
        if (remain > 0) {
            const mm = Math.floor(remain / 60);
            const ss = String(remain % 60).padStart(2, '0');
            $('sleep-remain-label').textContent = `Kapanmasına: ${mm}:${ss}`;
        } else {
            $('sleep-remain-label').textContent = '';
        }

        renderAudioLists();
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

        // Drawer tabs
        document.querySelectorAll('.drawer-tab').forEach(tab => {
            tab.onclick = () => {
                const target = tab.getAttribute('data-at');
                document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t === tab));
                $('panel-soundscapes').classList.toggle('active', target === 'soundscapes');
                $('panel-radio').classList.toggle('active', target === 'radio');
            };
        });
        $('radio-fallback-btn').onclick = () => {
            document.querySelector('.drawer-tab[data-at="soundscapes"]').click();
            Ethereal.Audio.playSoundscape('rain-piano');
        };

        // Audio volume & sleep timer
        $('volume-slider').value = state.audioPrefs.volume;
        $('volume-slider').oninput = (e) => {
            const v = Number(e.target.value);
            state.audioPrefs.volume = v;
            Ethereal.Audio.setVolume(v);
            save();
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

        // Interactive Heartbeat Pad (tap + press & hold)
        const hbCard = document.querySelector('.heartbeat-card');
        const hbBtn = $('haptic-heart');
        const fireBeat = () => {
            hbCard.classList.add('pulsing');
            setTimeout(() => hbCard.classList.remove('pulsing'), 1150);
            Ethereal.Audio.playHeartbeat();
            vibrate([70, 50, 55]);
            Ethereal.FX.spawnFloatingHearts(6);
            state.stats.heartbeats = (state.stats.heartbeats || 0) + 1;
            save();
            renderHeartbeatStats();
            if (state.stats.heartbeats >= 10) unlockAward('h_1');
        };
        hbBtn.onclick = fireBeat;
        const startHold = () => {
            hbCard.classList.add('holding', 'pulsing');
            clearInterval(holdTimer);
            holdTimer = setInterval(() => {
                Ethereal.Audio.playHeartbeat();
                vibrate([45, 45, 40]);
                Ethereal.FX.spawnFloatingHearts(3);
            }, 950);
        };
        const endHold = () => {
            hbCard.classList.remove('holding');
            clearInterval(holdTimer); holdTimer = null;
        };
        hbBtn.addEventListener('pointerdown', startHold);
        hbBtn.addEventListener('pointerup', endHold);
        hbBtn.addEventListener('pointerleave', endHold);
        hbBtn.addEventListener('pointercancel', endHold);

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
        renderLetters();
        renderMemories();
        renderWishes();
        setupWheel();
        renderCoupons();
        renderQuestionDeck();
        renderFortuneCount();
        refreshShareCard();
        renderGarden();
        renderAwards();
        renderAudioLists();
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

            Ethereal.Audio.init();
            Ethereal.Audio.setVolume(state.audioPrefs.volume);
            Ethereal.Audio.onStatusChange(handleAudioStatus);

            Ethereal.FX.AuraCanvas.init($('aura-canvas'), state.aura);
            Ethereal.FX.AudioVisualizer.init($('audio-visualizer-canvas'));

            applyAura(state.aura, false);
            setupEvents();
            renderAll();
            setInterval(tickLiveClocks, 1000);
            registerServiceWorker();

            if (loaded.migrated) {
                toast('✨ Eski verilerin Ethereal v4.0’a güvenle taşındı!');
            }
        } catch (err) {
            console.error('Ethereal Boot Error:', err);
        }
    }

    document.addEventListener('DOMContentLoaded', boot);
})(window);
