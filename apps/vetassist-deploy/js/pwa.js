/* ===================================================
   VetAssist Pro v3.5 – Native Mobile & PWA Controller
   Install Prompts, iOS Guide, Haptics, Wake Lock,
   Touch Gestures, Web Share & Quick App Sheet
   =================================================== */

const PWA = {
  deferredPrompt: null,
  _swReg: null,
  _wakeLock: null,
  _wakeLockReason: null,
  _gesturesBound: false,
  _bannerTimer: null,
  _dismissKey: 'va_pwa_banner_dismissed',
  _hapticKey: 'va_haptics',

  isStandalone() {
    try {
      return window.matchMedia('(display-mode: standalone)').matches
        || window.navigator.standalone === true
        || (document.referrer && document.referrer.includes('android-app://'));
    } catch {
      return false;
    }
  },

  isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  },

  isAndroid() {
    return /Android/i.test(navigator.userAgent);
  },

  isMobileViewport() {
    return window.matchMedia('(max-width: 1024px)').matches;
  },

  init() {
    this.syncThemeColor();
    this.updateInstallUI();
    this.initGestures();
    this.registerSW();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.updateInstallUI();
      this.maybeShowInstallBanner(true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      this.hideInstallBanner();
      this.updateInstallUI();
      this.haptic('success');
      if (typeof UI !== 'undefined') {
        UI.showToast('VetAssist Pro ana ekranınıza kuruldu! 🎉', 'success', 4500);
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this._wakeLockReason && !this._wakeLock) {
        this.requestWakeLock(this._wakeLockReason, true);
      }
    });

    // Show smart install banner on mobile (especially iOS Safari where beforeinstallprompt never fires)
    if (!this.isStandalone() && (this.isIOS() || this.isAndroid() || this.isMobileViewport())) {
      this._bannerTimer = setTimeout(() => {
        if (!this.isStandalone()) this.maybeShowInstallBanner(false);
      }, 2400);
    }
  },

  registerSW() {
    if (!('serviceWorker' in navigator) || (location.protocol !== 'http:' && location.protocol !== 'https:')) return;
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      this._swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) {
        this.showUpdatePill();
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            this.showUpdatePill();
          }
        });
      });
    }).catch(() => {});
  },

  showUpdatePill() {
    const pill = document.getElementById('pwa-update-pill');
    if (pill) {
      pill.classList.remove('hidden');
      if (typeof UI !== 'undefined') UI.refreshIcons(pill);
    }
  },

  applyUpdate() {
    const pill = document.getElementById('pwa-update-pill');
    if (pill) pill.classList.add('hidden');
    if (this._swReg && this._swReg.waiting) {
      try { this._swReg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch {}
    }
    window.location.reload();
  },

  syncThemeColor() {
    const meta = document.getElementById('meta-theme-color');
    if (!meta) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    meta.setAttribute('content', isDark ? '#0a1220' : '#0e7c7b');
  },

  bannerDismissedRecently() {
    try {
      const ts = Number(localStorage.getItem(this._dismissKey) || 0);
      if (!ts) return false;
      const threeDays = 3 * 24 * 60 * 60 * 1000;
      return (Date.now() - ts) < threeDays;
    } catch {
      return false;
    }
  },

  maybeShowInstallBanner(forcePromptEvent = false) {
    if (this.isStandalone()) return;
    if (this.bannerDismissedRecently()) return;
    const banner = document.getElementById('pwa-install-banner');
    if (!banner) return;
    // Only show if deferredPrompt fired OR on iOS/Android mobile browser
    if (!forcePromptEvent && !this.deferredPrompt && !this.isIOS() && !this.isAndroid()) return;
    const sub = banner.querySelector('.pwa-banner-sub');
    if (sub) {
      sub.textContent = this.isIOS()
        ? 'Safari ile ana ekrana ekle · Tam ekran'
        : 'Ana ekrana ekle · Çevrimdışı tam ekran';
    }
    banner.classList.remove('hidden');
  },

  hideInstallBanner() {
    document.getElementById('pwa-install-banner')?.classList.add('hidden');
  },

  dismissInstallBanner() {
    try { localStorage.setItem(this._dismissKey, String(Date.now())); } catch {}
    this.hideInstallBanner();
    this.haptic('light');
  },

  async triggerInstall() {
    this.haptic('medium');
    if (this.isStandalone()) {
      if (typeof UI !== 'undefined') UI.showToast('VetAssist Pro zaten uygulama olarak yüklü ✓', 'success');
      return;
    }
    if (this.deferredPrompt) {
      try {
        this.deferredPrompt.prompt();
        const res = await this.deferredPrompt.userChoice;
        if (res && res.outcome === 'accepted') {
          this.hideInstallBanner();
        }
      } catch {}
      this.deferredPrompt = null;
      this.updateInstallUI();
      return;
    }
    if (this.isIOS()) {
      this.showIOSInstallSheet();
      return;
    }
    this.showManualInstallSheet();
  },

  showIOSInstallSheet() {
    const body = `
      <div class="ios-install-guide">
        <div class="ios-guide-hero">
          <img src="assets/icon-192.png" alt="VetAssist Pro" />
          <div>
            <strong>VetAssist Pro</strong>
            <span>iPhone / iPad Ana Ekran Kurulumu</span>
          </div>
        </div>
        <div class="ios-step-card">
          <div class="ios-step-num">1</div>
          <div class="ios-step-text">
            <strong>Safari alt çubuğundaki "Paylaş" simgesine dokunun</strong>
            <span>Kutudan yukarı çıkan ok simgesi (<i data-lucide="share" style="width:14px;height:14px;display:inline;vertical-align:middle;"></i>)</span>
          </div>
        </div>
        <div class="ios-step-card">
          <div class="ios-step-num">2</div>
          <div class="ios-step-text">
            <strong>Aşağı kaydırıp "Ana Ekrana Ekle" seçin</strong>
            <span>Artı (+) simgeli "Ana Ekrana Ekle" satırına dokunun</span>
          </div>
        </div>
        <div class="ios-step-card">
          <div class="ios-step-num">3</div>
          <div class="ios-step-text">
            <strong>Sağ üstteki "Ekle" butonuna basın</strong>
            <span>VetAssist Pro tam ekran yerel uygulama olarak açılacak</span>
          </div>
        </div>
      </div>
    `;
    UI.openModal('iPhone / iPad’e Uygulama Olarak Kur', body, `<button class="btn btn-primary btn-full" onclick="closeModal()">Anladım</button>`);
  },

  showManualInstallSheet() {
    const body = `
      <div class="ios-install-guide">
        <div class="ios-guide-hero">
          <img src="assets/icon-192.png" alt="VetAssist Pro" />
          <div>
            <strong>VetAssist Pro</strong>
            <span>Android & Masaüstü Kurulum Rehberi</span>
          </div>
        </div>
        <div class="ios-step-card">
          <div class="ios-step-num">1</div>
          <div class="ios-step-text">
            <strong>Tarayıcı menüsünü açın (⋮ veya ⋯)</strong>
            <span>Chrome, Samsung Internet veya Edge sağ üst/alt menü</span>
          </div>
        </div>
        <div class="ios-step-card">
          <div class="ios-step-num">2</div>
          <div class="ios-step-text">
            <strong>"Uygulamayı yükle" veya "Ana ekrana ekle" seçin</strong>
            <span>Simge ana ekranınıza eklenecek ve çevrimdışı çalışacaktır</span>
          </div>
        </div>
        <div class="alert-box info" style="margin:0;">
          <i data-lucide="smartphone"></i>
          <div><strong>İpucu:</strong> Uygulamayı ana ekrana kurduktan sonra uygulama simgesine uzun basarak <em>Acil & EKG</em>, <em>Yatış/ICU</em>, <em>Hesaplayıcı</em> ve <em>Atlas</em> ekranlarına tek dokunuşla atlayabilirsiniz.</div>
        </div>
      </div>
    `;
    UI.openModal('Uygulama Olarak Kur', body, `<button class="btn btn-primary btn-full" onclick="closeModal()">Tamam</button>`);
  },

  updateInstallUI() {
    const installed = this.isStandalone();

    const loginWrap = document.getElementById('login-install-wrap');
    if (loginWrap) {
      if (installed) {
        loginWrap.innerHTML = `<div class="pwa-installed-pill"><i data-lucide="check-circle-2"></i>Uygulama Olarak Yüklü</div>`;
      } else {
        loginWrap.innerHTML = `
          <button type="button" class="btn-install-mobile" onclick="PWA.triggerInstall()">
            <i data-lucide="download"></i>
            <span>Telefona Uygulama Olarak Kur</span>
          </button>
        `;
      }
      if (typeof UI !== 'undefined') UI.refreshIcons(loginWrap);
    }

    const sideBtn = document.getElementById('sidebar-install-btn');
    if (sideBtn) {
      if (installed) {
        sideBtn.innerHTML = `<i data-lucide="check-circle-2"></i><span>Uygulama Yüklü</span>`;
        sideBtn.disabled = true;
        sideBtn.style.opacity = '0.7';
      } else {
        sideBtn.innerHTML = `<i data-lucide="download"></i><span>Uygulamayı Kur</span>`;
        sideBtn.disabled = false;
        sideBtn.style.opacity = '';
      }
      if (typeof UI !== 'undefined') UI.refreshIcons(sideBtn);
    }

    const profStatus = document.getElementById('pwa-profile-status');
    if (profStatus) {
      profStatus.textContent = installed ? '✓ Uygulama Olarak Yüklü' : 'Ana Ekrana Eklenebilir';
      profStatus.className = `badge-tag ${installed ? 'success' : 'accent'}`;
    }
    const profBtn = document.getElementById('pwa-profile-install-btn');
    if (profBtn) {
      profBtn.style.display = installed ? 'none' : '';
    }
  },

  /* ---------- Haptic Feedback Engine ---------- */
  hapticsEnabled() {
    try {
      return localStorage.getItem(this._hapticKey) !== 'off';
    } catch {
      return true;
    }
  },

  setHaptics(on) {
    try { localStorage.setItem(this._hapticKey, on ? 'on' : 'off'); } catch {}
    if (on) this.haptic('light');
  },

  haptic(type = 'light') {
    if (!this.hapticsEnabled()) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    const patterns = {
      light: 10,
      medium: 22,
      heavy: 36,
      beat: 15,
      success: [14, 45, 22],
      warning: [35, 30, 35]
    };
    try { navigator.vibrate(patterns[type] ?? 10); } catch {}
  },

  /* ---------- Screen Wake Lock (CPR / ECG) ---------- */
  updateWakeLockButtons() {
    const active = !!this._wakeLock;
    document.querySelectorAll('[data-wakelock-btn]').forEach((btn) => {
      btn.classList.toggle('active', active);
      btn.innerHTML = `<i data-lucide="${active ? 'sun' : 'sun-medium'}"></i><span>${active ? 'Ekran Açık' : 'Açık Tut'}</span>`;
      if (typeof UI !== 'undefined') UI.refreshIcons(btn);
    });
  },

  async requestWakeLock(reason = 'manual', silent = false) {
    this._wakeLockReason = reason;
    if (!('wakeLock' in navigator)) {
      if (!silent && typeof UI !== 'undefined') {
        UI.showToast('Tarayıcınız ekran açık tutmayı desteklemiyor', 'info');
      }
      return false;
    }
    try {
      if (this._wakeLock) return true;
      const lock = await navigator.wakeLock.request('screen');
      this._wakeLock = lock;
      lock.addEventListener('release', () => {
        if (this._wakeLock === lock) this._wakeLock = null;
        this.updateWakeLockButtons();
      });
      this.updateWakeLockButtons();
      return true;
    } catch {
      return false;
    }
  },

  async releaseWakeLock() {
    this._wakeLockReason = null;
    if (this._wakeLock) {
      try { await this._wakeLock.release(); } catch {}
      this._wakeLock = null;
    }
    this.updateWakeLockButtons();
  },

  async toggleWakeLock(reason = 'ecg') {
    this.haptic('light');
    if (this._wakeLock) {
      await this.releaseWakeLock();
      if (typeof UI !== 'undefined') UI.showToast('Ekran otomatik kilitlenebilir', 'info', 1800);
    } else {
      const ok = await this.requestWakeLock(reason, false);
      if (ok && typeof UI !== 'undefined') UI.showToast('Ekran uyanık tutuluyor ☀️', 'success', 2000);
    }
  },

  /* ---------- Native Web Share ---------- */
  async share({ title = 'VetAssist Pro', text = '', url = '' } = {}) {
    this.haptic('light');
    const payload = { title, text };
    if (url) payload.url = url;
    if (navigator.share) {
      try {
        await navigator.share(payload);
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return false;
      }
    }
    const copyStr = [title, text, url].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard?.writeText(copyStr);
      if (typeof UI !== 'undefined') UI.showToast('Metin panoya kopyalandı', 'success');
      return true;
    } catch {
      if (typeof UI !== 'undefined') UI.showToast('Paylaşım desteklenmiyor', 'warning');
      return false;
    }
  },

  /* ---------- Edge-Swipe & Bottom Sheet Gestures ---------- */
  initGestures() {
    if (this._gesturesBound) return;
    this._gesturesBound = true;

    let startX = 0, startY = 0, active = false, targetMode = null;

    document.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      targetMode = null;
      active = false;

      const modal = document.getElementById('generic-modal');
      if (modal && !modal.classList.contains('hidden') && e.target.closest('.modal-header')) {
        targetMode = 'sheet-close';
        active = true;
        return;
      }

      const sidebar = document.getElementById('sidebar');
      if (sidebar && sidebar.classList.contains('mobile-open')) {
        targetMode = 'drawer-close';
        active = true;
        return;
      }

      if (this.isMobileViewport() && startX < 28 && !e.target.closest('.crash-table-wrap, .tab-bar, canvas, input, textarea, select')) {
        targetMode = 'drawer-open';
        active = true;
      }
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (!active || !e.changedTouches || !e.changedTouches.length) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      active = false;

      if (targetMode === 'drawer-open' && dx > 60 && Math.abs(dy) < 55) {
        if (typeof openSidebar === 'function') openSidebar();
        this.haptic('light');
      } else if (targetMode === 'drawer-close' && dx < -55 && Math.abs(dy) < 70) {
        if (typeof closeSidebar === 'function') closeSidebar();
      } else if (targetMode === 'sheet-close' && dy > 75 && Math.abs(dx) < 80) {
        if (typeof UI !== 'undefined') UI.closeModal();
        this.haptic('light');
      }
    }, { passive: true });
  },

  /* ---------- Mobile Quick App Sheet (Bottom Dock "Menü") ---------- */
  openMoreMenu() {
    this.haptic('light');
    const user = DB.users.getCurrentUser();
    const role = user?.role || 'vet';
    const icuCount = DB.icu.getActive().length;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    const tiles = [
      { page: 'icu-board', icon: 'bed-double', label: 'Yatış / ICU', color: '#0e7c7b', badge: icuCount ? String(icuCount) : '' },
      { page: 'body-map', icon: 'scan-heart', label: 'Muayene & Atlas', color: '#14b8a6' },
      { page: 'emergency', params: { tab: 'ecg' }, icon: 'activity', label: 'Canlı EKG', color: '#ef4444' },
      { page: 'symptom-checker', icon: 'git-branch', label: 'Diferansiyel Tanı', color: '#8b5cf6' },
      { page: 'calculator', icon: 'calculator', label: 'Hesaplayıcı', color: '#0ea5e9' },
      { page: 'lab-info', icon: 'flask-conical', label: 'Lab & Kan Gazı', color: '#6366f1' },
      { page: 'drug-bank', icon: 'pill', label: 'İlaç & Etkileşim', color: '#f59e0b' },
      { page: 'disease-bank', icon: 'microscope', label: 'Hastalık Bankası', color: '#10b981' },
      { page: 'cases', icon: 'clipboard-list', label: role === 'student' ? 'Vaka Simülatörü' : 'Klinik Vakalar', color: '#2563eb' },
      { page: 'appointments', icon: 'calendar-days', label: 'Randevular', color: '#0284c7' },
      { page: 'reminders', icon: 'bell', label: 'Hatırlatıcılar', color: '#e11d48' },
      { page: 'notes', icon: 'notebook-pen', label: 'Notlar', color: '#ca8a04' },
      { page: 'academy', icon: 'graduation-cap', label: 'Akademi', color: '#7c3aed' },
      { page: 'quiz', icon: 'brain-circuit', label: 'Quiz Modu', color: '#db2777' },
      { page: 'profile', icon: 'user', label: 'Profil & Ayar', color: '#475569' }
    ];

    window._pwaMoreTiles = tiles;

    const body = `
      <div class="more-role-wrap">
        <button type="button" class="more-role-btn ${role === 'vet' ? 'active' : ''}" onclick="closeModal(); App.switchWorkspaceRole('vet');">
          <i data-lucide="stethoscope"></i>Klinik (Hekim)
        </button>
        <button type="button" class="more-role-btn ${role === 'student' ? 'active' : ''}" onclick="closeModal(); App.switchWorkspaceRole('student');">
          <i data-lucide="graduation-cap"></i>Akademi (Öğrenci)
        </button>
      </div>

      <div class="more-grid">
        ${tiles.map((t, idx) => `
          <button type="button" class="more-tile" onclick="PWA._runMoreTile(${idx})">
            ${t.badge ? `<span class="more-tile-badge">${t.badge}</span>` : ''}
            <span class="more-tile-icon" style="background:${t.color}1a;color:${t.color};">
              <i data-lucide="${t.icon}"></i>
            </span>
            <span class="more-tile-label">${t.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="more-quick-bar">
        <button type="button" class="btn btn-outline btn-sm" onclick="closeModal(); openGlobalSearch();">
          <i data-lucide="search"></i>Ara
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="UI.toggleTheme(); closeModal();">
          <i data-lucide="${isDark ? 'sun' : 'moon'}"></i>${isDark ? 'Aydınlık' : 'Karanlık'}
        </button>
        <button type="button" class="btn btn-outline btn-sm" onclick="PWA.setHaptics(!PWA.hapticsEnabled()); PWA.openMoreMenu();">
          <i data-lucide="vibrate"></i>${this.hapticsEnabled() ? 'Titreşim Açık' : 'Sessiz'}
        </button>
      </div>

      ${!this.isStandalone() ? `
        <button type="button" class="more-install-cta" onclick="closeModal(); PWA.triggerInstall();">
          <img src="assets/icon-192.png" alt="VetAssist Pro" />
          <div style="flex:1;text-align:left;">
            <strong>VetAssist Pro’yu Telefona Kur</strong>
            <span>Ana ekranda tam ekran, çevrimdışı hızlı erişim</span>
          </div>
          <i data-lucide="download"></i>
        </button>
      ` : ''}
    `;

    UI.openModal('Tüm Modüller & Araçlar', body, '');
  },

  _runMoreTile(idx) {
    const t = (window._pwaMoreTiles || [])[idx];
    if (!t) return;
    this.haptic('light');
    UI.closeModal();
    navigateTo(t.page, t.params || {});
  },

  async clearCacheAndReload() {
    this.haptic('medium');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.update()));
      }
    } catch {}
    if (typeof UI !== 'undefined') UI.showToast('Önbellek yenilendi, sayfa güncelleniyor...', 'success', 1200);
    setTimeout(() => window.location.reload(), 650);
  }
};
