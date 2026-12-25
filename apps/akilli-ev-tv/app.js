// SALON KOMUTA MERKEZİ - ANA KONTROL MOTORU

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    initTabs();
    initSpatialNavigation();
    initSmartHome();
    initLiveFinance();
    initLiveFootball();
    initFastRadioAndFireplace();
    initAmbientMode();
    initFullScreen();
    initTizenHardwareKeys();
});

// 1. CANLI SAAT VE ZAMANLAYICILAR
function initClock() {
    const clockEl = document.getElementById('liveClock');
    const dateEl = document.getElementById('liveDate');
    const ambientBigClock = document.getElementById('ambientBigClock');
    const ambientBigDate = document.getElementById('ambientBigDate');

    function update() {
        const now = new Date();
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        const s = String(now.getSeconds()).padStart(2, '0');
        const timeStr = `${h}:${m}:${s}`;
        const clockShort = `${h}:${m}`;
        
        if (clockEl) clockEl.textContent = timeStr;
        if (ambientBigClock) ambientBigClock.textContent = clockShort;

        const dateOptions = { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' };
        const dateStr = now.toLocaleDateString('tr-TR', dateOptions);
        if (dateEl) dateEl.textContent = dateStr;
        if (ambientBigDate) ambientBigDate.textContent = dateStr;
    }

    update();
    setInterval(update, 1000);
}

// 2. MODÜL SEKMELERİ (5 ANA MODÜL)
let activeTabId = 'smart-home';

function initTabs() {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });
}

function switchTab(tabId) {
    if (tabId === 'ambient-frame') {
        enterAmbientMode();
        return;
    } else if (isAmbientMode) {
        exitAmbientMode(tabId);
        return;
    }

    activeTabId = tabId;
    
    document.querySelectorAll('.nav-tab').forEach(tab => {
        if (tab.getAttribute('data-tab') === tabId) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    document.querySelectorAll('.tab-module').forEach(mod => {
        if (mod.id === `tab-${tabId}`) {
            mod.classList.add('active');
        } else {
            mod.classList.remove('active');
        }
    });

    refreshFocusables();
}

// 3. CANLI PİYASA & FİNANS VERİSİ (GERÇEK ZAMANLI)
async function fetchLiveFinance() {
    const syncTimeEl = document.getElementById('financeSyncTime');
    const tickerUpdate = document.getElementById('ticker-update');

    try {
        const res = await fetch('/api/finance');
        if (!res.ok) throw new Error('API Hatası');
        const data = await res.json();

        // 1. Üst Ticker Bandı
        updateTickerItem('ticker-usd', `USD/TRY: <strong>${data.usd.price.toFixed(2)} ₺</strong>`, data.usd.change);
        updateTickerItem('ticker-eur', `EUR/TRY: <strong>${data.eur.price.toFixed(2)} ₺</strong>`, data.eur.change);
        updateTickerItem('ticker-gold', `Gram Altın: <strong>${data.gold_gram.price.toLocaleString('tr-TR')} ₺</strong>`, data.gold_gram.change);
        updateTickerItem('ticker-bist', `BIST 100: <strong>${data.bist100.price.toLocaleString('tr-TR')}</strong>`, data.bist100.change);
        updateTickerItem('ticker-btc', `Bitcoin: <strong>$${data.btc.price.toLocaleString('en-US')}</strong>`, data.btc.change);
        updateTickerItem('ticker-eth', `Ethereum: <strong>$${data.eth.price.toLocaleString('en-US')}</strong>`, data.eth.change);
        if (tickerUpdate) tickerUpdate.textContent = `Son Güncelleme: ${data.updated_at}`;

        // 2. Finans Modülü Kartları
        setMarketCard('usd', `${data.usd.price.toFixed(2)} ₺`, data.usd.change);
        setMarketCard('eur', `${data.eur.price.toFixed(2)} ₺`, data.eur.change);
        setMarketCard('gold', `${data.gold_gram.price.toLocaleString('tr-TR')} ₺`, data.gold_gram.change);
        setMarketCard('bist', data.bist100.price.toLocaleString('tr-TR'), data.bist100.change);
        setMarketCard('btc', `$${data.btc.price.toLocaleString('en-US')}`, data.btc.change);
        setMarketCard('eth', `$${data.eth.price.toLocaleString('en-US')}`, data.eth.change);
        setMarketCard('brent', `$${data.brent.price.toFixed(2)}`, data.brent.change);
        setMarketCard('silver', `$${data.silver_ons.price.toFixed(2)}`, data.silver_ons.change);

        if (syncTimeEl) {
            syncTimeEl.textContent = `Son Canlı Veri: ${data.updated_at} (Gerçek Zamanlı)`;
        }
    } catch (e) {
        console.log('Canlı finans çekme hatası:', e.message);
        if (syncTimeEl) syncTimeEl.textContent = 'Bağlantı bekleniyor...';
    }
}

function updateTickerItem(id, html, change) {
    const el = document.getElementById(id);
    if (!el) return;
    const isUp = change >= 0;
    const sign = isUp ? '▲ %' : '▼ %';
    const cls = isUp ? 'up' : 'down';
    el.innerHTML = `${html} <small class="${cls}">${sign}${Math.abs(change).toFixed(2)}</small>`;
}

function setMarketCard(key, priceText, change) {
    const priceEl = document.getElementById(`card-${key}-price`);
    const changeEl = document.getElementById(`card-${key}-change`);
    if (!priceEl || !changeEl) return;

    priceEl.textContent = priceText;
    const isUp = change >= 0;
    const sign = isUp ? '+%' : '-%';
    changeEl.className = `market-change ${isUp ? 'up' : 'down'}`;
    changeEl.textContent = `${sign}${Math.abs(change).toFixed(2)} (Bugün)`;
}

function initLiveFinance() {
    fetchLiveFinance();
    setInterval(fetchLiveFinance, 25000);
}

// 4. CANLI FUTBOL & SÜPER LİG VERİSİ (GERÇEK ZAMANLI)
async function fetchLiveFootball() {
    const syncTimeEl = document.getElementById('sportsSyncTime');
    const matchesContainer = document.getElementById('realMatchesList');
    const col1 = document.getElementById('realStandingsCol1');
    const col2 = document.getElementById('realStandingsCol2');

    try {
        const res = await fetch('/api/football');
        if (!res.ok) throw new Error('Futbol API Hatası');
        const data = await res.json();

        if (syncTimeEl) syncTimeEl.textContent = `Son Canlı Skor: ${data.updated_at} (Resmi)`;

        // 1. Maçları Listele
        if (matchesContainer && data.matches && data.matches.length > 0) {
            matchesContainer.innerHTML = '';
            data.matches.forEach(m => {
                const card = document.createElement('div');
                card.className = 'match-card focusable';
                const liveClass = m.isLive ? 'badge badge-live' : '';
                card.innerHTML = `
                    <div class="match-league" style="display:flex; justify-content:space-between; align-items:center;">
                        <span>Süper Lig</span>
                        <span class="${liveClass}" style="font-size:11px;">${m.status}</span>
                    </div>
                    <div class="match-teams" style="margin-top:6px;">
                        <div class="team"><span>${m.home}</span><strong class="score">${m.homeScore}</strong></div>
                        <div class="team"><span>${m.away}</span><strong class="score">${m.awayScore}</strong></div>
                    </div>
                `;
                matchesContainer.appendChild(card);
            });
        }

        // 2. Puan Durumunu Listele (TÜM TAKIMLARI İKİ SÜTUN HALİNDE KAYDIRMASIZ SIĞDIR)
        if (data.standings && data.standings.length > 0) {
            if (col1) col1.innerHTML = '';
            if (col2) col2.innerHTML = '';

            const half = Math.ceil(data.standings.length / 2);
            const part1 = data.standings.slice(0, half);
            const part2 = data.standings.slice(half);

            const renderRow = (row) => {
                const tr = document.createElement('tr');
                if (row.rank === 1) tr.className = 'leader';
                tr.innerHTML = `
                    <td style="font-weight:700; color:#38bdf8;">${row.rank}</td>
                    <td><strong style="color:#ffffff;">${row.name}</strong></td>
                    <td style="text-align:center;">${row.played}</td>
                    <td style="text-align:center; color:${row.gd > 0 ? '#10b981' : row.gd < 0 ? '#ef4444' : '#94a3b8'};">${row.gd > 0 ? '+' + row.gd : row.gd}</td>
                    <td style="text-align:right;"><strong style="font-size:15px; color:#38bdf8;">${row.pts}</strong></td>
                `;
                return tr;
            };

            if (col1) part1.forEach(r => col1.appendChild(renderRow(r)));
            if (col2) part2.forEach(r => col2.appendChild(renderRow(r)));
        }

        refreshFocusables();
    } catch (e) {
        console.log('Futbol verisi çekme hatası:', e.message);
        if (syncTimeEl) syncTimeEl.textContent = 'Bağlantı bekleniyor...';
    }
}

function initLiveFootball() {
    fetchLiveFootball();
    setInterval(fetchLiveFootball, 60000);
}

// 5. CANLI RADYO (ANINDA BAŞLAYAN POWER GRUBU) & GERÇEK ŞÖMİNE SESİ
let isPlayingRadio = false;
let isFireplacePlaying = false;

// Tümü anında başlayan ultra hızlı Icecast sunucuları
const FAST_RADIO_STREAMS = {
    'powerturk': 'https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio',
    'powerpop': 'https://listen.powerapp.com.tr/powerpop/mpeg/icecast.audio',
    'powerlove': 'https://listen.powerapp.com.tr/powerlove/mpeg/icecast.audio',
    'powerturkakustik': 'https://listen.powerapp.com.tr/powerturkakustik/mpeg/icecast.audio',
    'powerturkslow': 'https://listen.powerapp.com.tr/powerturkslow/mpeg/icecast.audio',
    'powerdeep': 'https://listen.powerapp.com.tr/powerdeep/mpeg/icecast.audio',
    'powergold': 'https://listen.powerapp.com.tr/powergold/mpeg/icecast.audio',
    'powerdance': 'https://listen.powerapp.com.tr/powerdance/mpeg/icecast.audio'
};

function initFastRadioAndFireplace() {
    const player = document.getElementById('audioPlayer');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const ambientBtn = document.getElementById('ambientSoundBtn');
    const vinyl = document.getElementById('vinylRecord');
    const stationItems = document.querySelectorAll('.station-item');

    stationItems.forEach(item => {
        item.addEventListener('click', () => {
            stationItems.forEach(s => {
                s.classList.remove('active');
                const badge = s.querySelector('.station-playing-badge');
                if (badge) badge.remove();
            });

            item.classList.add('active');
            const badge = document.createElement('span');
            badge.className = 'station-playing-badge';
            badge.textContent = 'ÇALIYOR';
            item.appendChild(badge);

            const streamKey = item.getAttribute('data-stream');
            const streamName = item.getAttribute('data-name');
            playFastStation(streamKey, streamName);
        });
    });

    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', () => {
            if (isPlayingRadio) {
                if (player) player.pause();
                isPlayingRadio = false;
                playPauseBtn.textContent = '▶ Oynat';
                if (vinyl) vinyl.classList.add('paused');
            } else {
                if (player && player.src) {
                    player.play();
                    isPlayingRadio = true;
                    playPauseBtn.textContent = '⏸ Duraklat';
                    if (vinyl) vinyl.classList.remove('paused');
                } else {
                    // İlk istasyonu başlat
                    playFastStation('powerturk', 'PowerTürk FM');
                }
            }
        });
    }

    if (ambientBtn) {
        ambientBtn.addEventListener('click', toggleRealFireplaceSound);
    }
}

function playFastStation(streamKey, name) {
    const player = document.getElementById('audioPlayer');
    const title = document.getElementById('nowPlayingTitle');
    const desc = document.getElementById('nowPlayingDesc');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const vinyl = document.getElementById('vinylRecord');

    if (title) title.textContent = name;
    if (desc) desc.textContent = 'Canlı Kesintisiz Yayın';

    const url = FAST_RADIO_STREAMS[streamKey];
    if (player && url) {
        player.src = url;
        player.load();
        player.play().then(() => {
            isPlayingRadio = true;
            if (playPauseBtn) playPauseBtn.textContent = '⏸ Duraklat';
            if (vinyl) vinyl.classList.remove('paused');
        }).catch(err => {
            console.log('Radyo oynatma hatası:', err);
        });
    }
}

// Gerçek şömine çıtırtısı (İndirilen doğal ses kaydı /fireplace.ogg)
function toggleRealFireplaceSound() {
    const fpAudio = document.getElementById('fireplaceAudio');
    const ambientBtn = document.getElementById('ambientSoundBtn');
    const ambientFireBtn = document.getElementById('ambientFireBtn');

    if (!fpAudio) return;

    if (!isFireplacePlaying) {
        fpAudio.play().then(() => {
            isFireplacePlaying = true;
            if (ambientBtn) {
                ambientBtn.textContent = '🔥 Şömine Sesi Kapat';
                ambientBtn.style.borderColor = '#f59e0b';
            }
            if (ambientFireBtn) {
                ambientFireBtn.textContent = '🔥 Şömine Sesi Kapat';
                ambientFireBtn.style.borderColor = '#f59e0b';
            }
        }).catch(err => console.log('Şömine sesi çalınamadı:', err));
    } else {
        fpAudio.pause();
        isFireplacePlaying = false;
        if (ambientBtn) {
            ambientBtn.textContent = '🔥 Gerçek Şömine Sesi';
            ambientBtn.style.borderColor = '';
        }
        if (ambientFireBtn) {
            ambientFireBtn.textContent = '🔥 Şömine Sesi';
            ambientFireBtn.style.borderColor = '';
        }
    }
}

// 6. AMBİYANS MODU (GERÇEKÇİ CANLI VİDEO ŞÖMİNE, AKVARYUM & 4K TABLOLAR)
let isAmbientMode = false;
let currentAmbientSlideIndex = 0;
let ambientControlsTimer = null;

function initAmbientMode() {
    const fpVideo = document.getElementById('fireplaceVideo');
    const aqVideo = document.getElementById('aquariumVideo');
    if (fpVideo) {
        fpVideo.muted = true;
        fpVideo.playsInline = true;
    }
    if (aqVideo) {
        aqVideo.muted = true;
        aqVideo.playsInline = true;
    }

    // Alt kontrol butonlarını bağla
    const ctrlBtns = document.querySelectorAll('.ambient-ctrl-btn');
    ctrlBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const slideIdx = btn.getAttribute('data-slide');
            if (slideIdx !== null) {
                showAmbientSlide(parseInt(slideIdx, 10));
            }
        });
    });

    const exitBtn = document.getElementById('ambientExitBtn');
    if (exitBtn) {
        exitBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            exitAmbientMode();
        });
    }

    // Fare hareketi, ekran tıklaması veya dokunmada alt paneli göster
    window.addEventListener('mousemove', () => {
        if (isAmbientMode) showAmbientControls();
    });
    window.addEventListener('click', () => {
        if (isAmbientMode) showAmbientControls();
    });
    window.addEventListener('touchstart', () => {
        if (isAmbientMode) showAmbientControls();
    });
}

function showAmbientControls() {
    const controls = document.getElementById('ambientBottomControls');
    if (!controls) return;
    controls.classList.remove('hidden');
    document.body.classList.remove('ambient-cursor-hidden');

    if (ambientControlsTimer) clearTimeout(ambientControlsTimer);
    ambientControlsTimer = setTimeout(() => {
        if (isAmbientMode) {
            const isHovered = controls.matches(':hover');
            const hasFocus = controls.contains(document.activeElement);
            if (!isHovered && !hasFocus) {
                controls.classList.add('hidden');
                document.body.classList.add('ambient-cursor-hidden');
            }
        }
    }, 6000);
}

function enterAmbientMode() {
    isAmbientMode = true;
    document.body.classList.add('ambient-mode-active');
    document.body.classList.remove('ambient-cursor-hidden');

    document.querySelectorAll('.tab-module').forEach(m => m.classList.remove('active'));
    const ambModule = document.getElementById('tab-ambient-frame');
    if (ambModule) ambModule.classList.add('active');

    if (document.activeElement) document.activeElement.blur();

    requestNativeFullScreen();
    showAmbientSlide(currentAmbientSlideIndex);
    showAmbientControls();

    refreshFocusables();
    if (focusableElements.length > currentAmbientSlideIndex) {
        setFocus(currentAmbientSlideIndex);
    }
}

function exitAmbientMode(targetTab = 'smart-home') {
    if (!isAmbientMode) return;
    isAmbientMode = false;
    document.body.classList.remove('ambient-mode-active');
    document.body.classList.remove('ambient-cursor-hidden');

    if (ambientControlsTimer) clearTimeout(ambientControlsTimer);
    const controls = document.getElementById('ambientBottomControls');
    if (controls) controls.classList.add('hidden');

    const fpVideo = document.getElementById('fireplaceVideo');
    const aqVideo = document.getElementById('aquariumVideo');
    const fpAudio = document.getElementById('fireplaceAudio');

    if (fpVideo) fpVideo.pause();
    if (aqVideo) aqVideo.pause();
    if (fpAudio) fpAudio.pause();

    activeTabId = targetTab;
    document.querySelectorAll('.nav-tab').forEach(t => {
        if (t.getAttribute('data-tab') === targetTab) t.classList.add('active');
        else t.classList.remove('active');
    });
    document.querySelectorAll('.tab-module').forEach(m => {
        if (m.id === 'tab-' + targetTab) m.classList.add('active');
        else m.classList.remove('active');
    });

    refreshFocusables();
    setFocus(0);
}

function showAmbientSlide(index) {
    const slides = document.querySelectorAll('.ambient-fullscreen-view .ambient-slide');
    if (slides.length === 0) return;

    currentAmbientSlideIndex = (index + slides.length) % slides.length;

    slides.forEach((s, idx) => {
        if (idx === currentAmbientSlideIndex) {
            s.classList.add('active');
        } else {
            s.classList.remove('active');
        }
    });

    // Buton aktiflik durumunu güncelle
    const ctrlBtns = document.querySelectorAll('.ambient-ctrl-btn');
    ctrlBtns.forEach((btn, idx) => {
        const slideVal = btn.getAttribute('data-slide');
        if (slideVal !== null && parseInt(slideVal, 10) === currentAmbientSlideIndex) {
            btn.classList.add('active');
            if (isAmbientMode && focusableElements.length > idx) {
                setFocus(idx);
            }
        } else {
            btn.classList.remove('active');
        }
    });

    const fpVideo = document.getElementById('fireplaceVideo');
    const aqVideo = document.getElementById('aquariumVideo');
    const fpAudio = document.getElementById('fireplaceAudio');

    if (currentAmbientSlideIndex === 0) {
        // 1. GERÇEK CANLI ŞÖMİNE VİDEOSU & DOĞAL ÇITIRTI SESİ
        if (aqVideo) {
            aqVideo.pause();
        }
        if (fpVideo) {
            fpVideo.muted = true;
            const p = fpVideo.play();
            if (p !== undefined) p.catch(() => {});
        }
        if (fpAudio) {
            fpAudio.currentTime = 0;
            fpAudio.play().catch(() => {});
        }
    } else if (currentAmbientSlideIndex === 1) {
        // 2. GERÇEK CANLI AKVARYUM VİDEOSU (1080P FULL HD)
        if (fpVideo) fpVideo.pause();
        if (fpAudio) fpAudio.pause();
        if (aqVideo) {
            aqVideo.muted = true;
            const p = aqVideo.play();
            if (p !== undefined) p.catch(() => {});
        }
    } else {
        // 3. YEREL YÜKSEK ÇÖZÜNÜRLÜKLÜ SANAT ESERLERİ (SİYAH EKRAN YOK)
        if (fpVideo) fpVideo.pause();
        if (aqVideo) aqVideo.pause();
        if (fpAudio) fpAudio.pause();
    }

    showAmbientControls();
}

function nextAmbientSlide() {
    showAmbientSlide(currentAmbientSlideIndex + 1);
}

function prevAmbientSlide() {
    showAmbientSlide(currentAmbientSlideIndex - 1);
}

// 7. KUMANDA UZAMSAL GEZİNME MOTORU
let currentFocusIndex = 0;
let focusableElements = [];

function refreshFocusables() {
    if (isAmbientMode) {
        focusableElements = Array.from(document.querySelectorAll('.ambient-ctrl-btn'));
        if (currentFocusIndex >= focusableElements.length) {
            currentFocusIndex = 0;
        }
        return;
    }

    const allFocusables = Array.from(document.querySelectorAll('.focusable'));
    focusableElements = allFocusables.filter(el => {
        const inActiveModule = el.closest('.tab-module.active');
        const inHeader = el.closest('.header');
        return inActiveModule || inHeader;
    });

    if (currentFocusIndex >= focusableElements.length) {
        currentFocusIndex = 0;
    }
}

function initSpatialNavigation() {
    refreshFocusables();
    if (focusableElements.length > 0) setFocus(0);
    window.addEventListener('keydown', handleKeyDown);
}

function setFocus(index) {
    if (index < 0 || index >= focusableElements.length) return;
    focusableElements.forEach(el => el.classList.remove('focused'));
    currentFocusIndex = index;
    const target = focusableElements[currentFocusIndex];
    if (target) {
        target.classList.add('focused');
        target.focus();
    }
}

function handleKeyDown(e) {
    const keyCode = e.keyCode;

    // 1. Ambiyans modundayken Kumanda kontrolleri:
    // ◄ Sol: Önceki Sahne ve Buton
    // ► Sağ: Sonraki Sahne ve Buton
    // OK (13): Butonu Çalıştır
    // GERİ (10009), ESC (27): Ambiyans Modundan Çıkış
    if (isAmbientMode) {
        showAmbientControls();

        if (keyCode === 10009 || keyCode === 27) {
            e.preventDefault();
            exitAmbientMode();
            return;
        }

        refreshFocusables();

        if (keyCode === 37) { // Sol
            e.preventDefault();
            if (focusableElements.length > 0) {
                let nextIdx = (currentFocusIndex - 1 + focusableElements.length) % focusableElements.length;
                setFocus(nextIdx);
                const slideVal = focusableElements[nextIdx].getAttribute('data-slide');
                if (slideVal !== null) {
                    showAmbientSlide(parseInt(slideVal, 10));
                }
            } else {
                prevAmbientSlide();
            }
            return;
        } else if (keyCode === 39) { // Sağ
            e.preventDefault();
            if (focusableElements.length > 0) {
                let nextIdx = (currentFocusIndex + 1) % focusableElements.length;
                setFocus(nextIdx);
                const slideVal = focusableElements[nextIdx].getAttribute('data-slide');
                if (slideVal !== null) {
                    showAmbientSlide(parseInt(slideVal, 10));
                }
            } else {
                nextAmbientSlide();
            }
            return;
        } else if (keyCode === 13) { // OK / Seç
            e.preventDefault();
            triggerCurrentItem();
            return;
        } else if (keyCode === 38 || keyCode === 40) {
            e.preventDefault();
            return;
        }
        return;
    }

    refreshFocusables();

    if (keyCode === 37) { // Sol
        e.preventDefault();
        moveFocus('left');
    } else if (keyCode === 38) { // Yukarı
        e.preventDefault();
        moveFocus('up');
    } else if (keyCode === 39) { // Sağ
        e.preventDefault();
        moveFocus('right');
    } else if (keyCode === 40) { // Aşağı
        e.preventDefault();
        moveFocus('down');
    } else if (keyCode === 13) { // Enter / Seç
        e.preventDefault();
        triggerCurrentItem();
    } else if (keyCode === 10009 || keyCode === 27) { // Tizen Back / Escape
        e.preventDefault();
        handleBackKey();
    }
}

function moveFocus(direction) {
    const current = focusableElements[currentFocusIndex];
    if (!current) return;

    const currentRect = current.getBoundingClientRect();
    const currentCenter = {
        x: currentRect.left + currentRect.width / 2,
        y: currentRect.top + currentRect.height / 2
    };

    let bestIndex = -1;
    let minDistance = Infinity;

    focusableElements.forEach((el, idx) => {
        if (idx === currentFocusIndex) return;

        const rect = el.getBoundingClientRect();
        const center = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };

        const dx = center.x - currentCenter.x;
        const dy = center.y - currentCenter.y;

        let isValid = false;
        if (direction === 'left' && dx < -10 && Math.abs(dy) < Math.abs(dx) * 1.5) isValid = true;
        if (direction === 'right' && dx > 10 && Math.abs(dy) < Math.abs(dx) * 1.5) isValid = true;
        if (direction === 'up' && dy < -10) isValid = true;
        if (direction === 'down' && dy > 10) isValid = true;

        if (isValid) {
            let dist = (direction === 'left' || direction === 'right') 
                ? Math.hypot(dx, dy * 2.2) 
                : Math.hypot(dx * 1.8, dy);

            if (dist < minDistance) {
                minDistance = dist;
                bestIndex = idx;
            }
        }
    });

    if (bestIndex !== -1) {
        setFocus(bestIndex);
    }
}

function triggerCurrentItem() {
    const current = focusableElements[currentFocusIndex];
    if (!current) return;

    if (current.id === 'ambientExitBtn') {
        exitAmbientMode();
    } else if (current.classList.contains('ambient-ctrl-btn')) {
        current.click();
    } else if (current.id === 'ambientNextBtn') {
        nextArtSlide();
    } else if (current.id === 'ambientPrevBtn') {
        prevArtSlide();
    } else if (current.classList.contains('nav-tab')) {
        current.click();
    } else if (current.id === 'fullscreenBtn' || current.classList.contains('fullscreen-btn')) {
        toggleFullScreen();
    } else if (current.classList.contains('scene-btn')) {
        current.click();
    } else if (current.classList.contains('device-item')) {
        toggleDevice(current);
    } else if (current.classList.contains('station-item')) {
        current.click();
    } else if (current.id === 'playPauseBtn') {
        current.click();
    } else if (current.id === 'ambientSoundBtn' || current.id === 'ambientFireBtn') {
        toggleRealFireplaceSound();

    } else if (current.id === 'musicToggleBtn' || current.id === 'musicNextBtn') {
        current.click();
    }
}

function handleBackKey() {
    if (isAmbientMode) {
        exitAmbientMode();
        return;
    }

    const tabs = document.querySelectorAll('.nav-tab');
    if (tabs.length > 0 && !focusableElements[currentFocusIndex].classList.contains('nav-tab')) {
        const activeTabBtn = Array.from(tabs).find(t => t.getAttribute('data-tab') === activeTabId);
        if (activeTabBtn) {
            const idx = focusableElements.indexOf(activeTabBtn);
            if (idx !== -1) setFocus(idx);
            return;
        }
    }

    try {
        if (window.tizen && window.tizen.application) {
            window.tizen.application.getCurrentApplication().exit();
        }
    } catch (e) {}
}

// 8. AKILLI EV İŞLEMLERİ
function initSmartHome() {
    const sceneButtons = document.querySelectorAll('.scene-btn');
    sceneButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            sceneButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            applyScene(btn.getAttribute('data-scene'));
        });
    });

    document.querySelectorAll('.device-item').forEach(item => {
        item.addEventListener('click', () => toggleDevice(item));
    });
}

function toggleDevice(item) {
    const toggle = item.querySelector('.toggle-switch');
    if (!toggle) return;
    const isCurrentlyOn = toggle.classList.contains('on');
    setDeviceState(item, !isCurrentlyOn);
}

function setDeviceState(item, turnOn, customText) {
    if (!item) return;
    const toggle = item.querySelector('.toggle-switch');
    const stateText = item.querySelector('.device-state');
    if (!toggle) return;

    if (turnOn) {
        toggle.classList.remove('off');
        toggle.classList.add('on');
        if (stateText) stateText.textContent = customText || 'Açık';
    } else {
        toggle.classList.remove('on');
        toggle.classList.add('off');
        if (stateText) stateText.textContent = customText || 'Kapalı';
    }
}

function applyScene(scene) {
    const livingLight = document.querySelector('[data-device="living_main_light"]');
    const ambientLight = document.querySelector('[data-device="living_ambient_light"]');
    const bedLight = document.querySelector('[data-device="bed_main_light"]');
    const kitchenLight = document.querySelector('[data-device="kitchen_spot"]');

    if (scene === 'away') {
        setDeviceState(livingLight, false);
        setDeviceState(ambientLight, false);
        setDeviceState(bedLight, false);
        setDeviceState(kitchenLight, false);
    } else if (scene === 'home') {
        setDeviceState(livingLight, true, 'Açık • %80');
        setDeviceState(kitchenLight, true, 'Açık');
    } else if (scene === 'movie') {
        setDeviceState(livingLight, false);
        setDeviceState(ambientLight, true, 'Açık • Sinema Loş');
        setDeviceState(kitchenLight, false);
    } else if (scene === 'night') {
        setDeviceState(livingLight, false);
        setDeviceState(ambientLight, false);
        setDeviceState(bedLight, false);
        setDeviceState(kitchenLight, false);
    }
}

// 9. TAM EKRAN (FULLSCREEN)
function initFullScreen() {
    const fsBtn = document.getElementById('fullscreenBtn');
    if (fsBtn) {
        fsBtn.addEventListener('click', toggleFullScreen);
    }
}

function requestNativeFullScreen() {
    const doc = window.document;
    const docEl = doc.documentElement;
    const requestFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
    if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
        if (requestFs) requestFs.call(docEl).catch(() => {});
    }
}

function toggleFullScreen() {
    const doc = window.document;
    const docEl = doc.documentElement;
    const requestFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
    const exitFs = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;

    if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
        if (requestFs) requestFs.call(docEl).catch(err => console.log('Fullscreen error:', err));
    } else {
        if (exitFs) exitFs.call(doc);
    }
}

// 10. TIZEN TV TUŞLARI
function initTizenHardwareKeys() {
    try {
        if (window.tizen && window.tizen.tvinputdevice) {
            const keys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
            keys.forEach(k => {
                try { window.tizen.tvinputdevice.registerKey(k); } catch (e) {}
            });
        }
    } catch (e) {}
}
