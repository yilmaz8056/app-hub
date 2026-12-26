/* ===================================================
   VetAssist Pro v2.0 – Main Application Router
   =================================================== */

const VALID_HASH_PAGES = [
  'dashboard', 'patients', 'icu-board', 'body-map', 'cases', 'appointments',
  'reminders', 'emergency', 'symptom-checker', 'calculator', 'lab-info',
  'drug-bank', 'disease-bank', 'notes', 'academy', 'quiz', 'search', 'profile', 'settings'
];

const App = {
  currentPage: null,
  currentUser: null,
  _hashBound: false,

  init() {
    UI.syncThemeIcon();
    UI.initNetworkStatus();
    if (typeof PWA !== 'undefined') PWA.init();
    if (!this._hashBound) {
      this._hashBound = true;
      window.addEventListener('hashchange', () => {
        if (!this.currentUser) return;
        const page = location.hash.replace(/^#/, '');
        if (VALID_HASH_PAGES.includes(page) && page !== this.currentPage) {
          this.navigateTo(page, {}, { fromHash: true });
        }
      });
    }
    const bar = document.querySelector('.loader-bar');
    setTimeout(() => { if (bar) bar.style.width = '100%'; }, 40);

    setTimeout(() => {
      const splash = document.getElementById('splash-screen');
      if (splash) splash.classList.add('fade-out');
      setTimeout(() => {
        if (splash) splash.style.display = 'none';
        this.checkAuth();
      }, 320);
    }, 520);
  },

  checkAuth() {
    const user = DB.users.getCurrentUser();
    if (user) {
      DB.initDemoData();
      this.launch(user);
    } else {
      this.showAuth();
    }
  },

  showAuth() {
    document.getElementById('auth-screen')?.classList.remove('hidden');
    document.getElementById('app')?.classList.add('hidden');
    showView('login-view');
    Auth.init();
    UI.refreshIcons();
  },

  launch(user) {
    this.currentUser = user;
    document.getElementById('auth-screen')?.classList.add('hidden');
    document.getElementById('app')?.classList.remove('hidden');

    this.setupSidebar(user);
    UI.syncThemeIcon();
    UI.updateReminderBadge();
    if (typeof PWA !== 'undefined') PWA.updateInstallUI();
    const initialHash = location.hash.replace(/^#/, '');
    const startPage = VALID_HASH_PAGES.includes(initialHash) ? initialHash : 'dashboard';
    this.navigateTo(startPage, {}, { fromHash: !!initialHash });
    UI.refreshIcons();
  },

  switchWorkspaceRole(newRole) {
    const user = DB.users.getCurrentUser();
    if (!user || user.role === newRole) return;
    const updated = DB.users.updateCurrentUser({ role: newRole });
    this.currentUser = updated;
    this.setupSidebar(updated);
    UI.showToast(newRole === 'vet' ? 'Klinik (Hekim) moduna geçildi' : 'Akademi (Öğrenci) moduna geçildi', 'success');
    this.navigateTo('dashboard');
  },

  setupSidebar(user) {
    const initials = (user.name || 'V').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const av1 = document.getElementById('sidebar-avatar');
    const av2 = document.getElementById('topbar-avatar');
    if (av1) av1.textContent = initials;
    if (av2) av2.textContent = initials;
    const nm = document.getElementById('sidebar-name');
    if (nm) nm.textContent = user.name;
    const rb = document.getElementById('sidebar-role-badge');
    if (rb) rb.textContent = user.role === 'vet' ? '🩺 Veteriner Hekim' : '🎓 Veterinerlik Öğrencisi';

    // Sync role switcher buttons
    document.getElementById('role-btn-vet')?.classList.toggle('active', user.role === 'vet');
    document.getElementById('role-btn-student')?.classList.toggle('active', user.role === 'student');

    // Build nav
    const navEl = document.getElementById('sidebar-nav');
    const navItems = this.getNavItems(user.role);
    navEl.innerHTML = navItems.map(section => `
      ${section.title ? `<div class="nav-section-title">${section.title}</div>` : ''}
      ${section.items.map(item => `
        <button class="nav-item" data-page="${item.page}" onclick="navigateTo('${item.page}')" title="${item.label}">
          <i data-lucide="${item.icon}"></i>
          <span>${item.label}</span>
          ${item.badge ? `<span class="badge-tag ${item.badgeCls || 'danger'}" style="margin-left:auto;font-size:9px;padding:1px 6px;">${item.badge}</span>` : ''}
        </button>
      `).join('')}
    `).join('');
    UI.refreshIcons(navEl);

    // Mobile bottom nav
    const mobileAcademy = document.getElementById('mobile-academy-btn');
    const mobilePatients = document.getElementById('mobile-patients-btn');
    const mobileICU = document.getElementById('mobile-icu-btn');
    const mobileQuiz = document.getElementById('mobile-quiz-btn');
    if (user.role === 'student') {
      if (mobilePatients) mobilePatients.style.display = 'none';
      if (mobileICU) mobileICU.style.display = 'none';
      if (mobileAcademy) mobileAcademy.style.display = 'flex';
      if (mobileQuiz) mobileQuiz.style.display = 'flex';
    } else {
      if (mobilePatients) mobilePatients.style.display = 'flex';
      if (mobileICU) mobileICU.style.display = 'flex';
      if (mobileAcademy) mobileAcademy.style.display = 'none';
      if (mobileQuiz) mobileQuiz.style.display = 'none';
    }
    this.updateMobileICUBadge();
  },

  updateMobileICUBadge() {
    const badge = document.getElementById('mobile-icu-badge');
    if (!badge || typeof DB === 'undefined' || !DB.icu) return;
    const count = DB.icu.getActive().length;
    if (count > 0) {
      badge.textContent = count;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  },

  getNavItems(role) {
    const common = [
      { title: null, items: [{ page: 'dashboard', icon: 'layout-dashboard', label: 'Ana Sayfa' }] }
    ];

    const vetItems = [
      {
        title: 'KLİNİK',
        items: [
          { page: 'patients', icon: 'heart-pulse', label: 'Hastalar' },
          { page: 'icu-board', icon: 'bed-double', label: 'Yatış / ICU', badge: String(DB.icu.getActive().length || ''), badgeCls: 'accent' },
          { page: 'cases', icon: 'clipboard-list', label: 'Klinik Vakalar' },
          { page: 'appointments', icon: 'calendar-days', label: 'Randevular' },
          { page: 'reminders', icon: 'bell', label: 'Hatırlatıcılar' },
        ]
      },
      {
        title: 'KARAR & ACİL',
        items: [
          { page: 'emergency', icon: 'siren', label: 'Acil, CPR & EKG', badge: 'SOS', badgeCls: 'danger' },
          { page: 'body-map', icon: 'scan-heart', label: 'Muayene & Atlas' },
          { page: 'symptom-checker', icon: 'git-branch', label: 'Diferansiyel Tanı' },
          { page: 'calculator', icon: 'calculator', label: 'Hesaplayıcı' },
          { page: 'lab-info', icon: 'flask-conical', label: 'Lab & Kan Gazı' },
          { page: 'drug-bank', icon: 'pill', label: 'İlaç & Etkileşim' },
          { page: 'disease-bank', icon: 'microscope', label: 'Hastalık Bankası' },
        ]
      },
      {
        title: 'KİŞİSEL',
        items: [
          { page: 'notes', icon: 'notebook-pen', label: 'Notlar' },
          { page: 'search', icon: 'search', label: 'Arama' },
          { page: 'profile', icon: 'user', label: 'Profil & Ayarlar' },
        ]
      }
    ];

    const studentItems = [
      {
        title: 'EĞİTİM',
        items: [
          { page: 'academy', icon: 'graduation-cap', label: 'Akademi' },
          { page: 'quiz', icon: 'brain-circuit', label: 'Quiz Modu' },
          { page: 'cases', icon: 'stethoscope', label: 'Vaka Simülasyonu', badge: '5', badgeCls: 'accent' },
        ]
      },
      {
        title: 'KLİNİK ARAÇLAR',
        items: [
          { page: 'emergency', icon: 'siren', label: 'Acil, CPR & EKG', badge: 'SOS', badgeCls: 'danger' },
          { page: 'body-map', icon: 'scan-heart', label: 'Muayene & Atlas' },
          { page: 'symptom-checker', icon: 'git-branch', label: 'Diferansiyel Tanı' },
          { page: 'drug-bank', icon: 'pill', label: 'İlaç & Etkileşim' },
          { page: 'disease-bank', icon: 'microscope', label: 'Hastalık Bankası' },
          { page: 'lab-info', icon: 'flask-conical', label: 'Lab & Kan Gazı' },
          { page: 'calculator', icon: 'calculator', label: 'Hesaplayıcı' },
        ]
      },
      {
        title: 'KİŞİSEL',
        items: [
          { page: 'notes', icon: 'notebook-pen', label: 'Notlar' },
          { page: 'search', icon: 'search', label: 'Arama' },
          { page: 'profile', icon: 'user', label: 'Profil & Ayarlar' },
        ]
      }
    ];

    return [...common, ...(role === 'vet' ? vetItems : studentItems)];
  },

  navigateTo(page, params = {}, opts = {}) {
    if (this.currentPage && this.currentPage !== page && typeof PWA !== 'undefined') {
      PWA.haptic('light');
    }
    // Cleanup active timers / audio / RAF on route change
    if (this.currentPage === 'emergency' && page !== 'emergency' && typeof Emergency !== 'undefined') {
      Emergency.cleanup();
    }
    if (this.currentPage === 'body-map' && page !== 'body-map' && typeof BodyMap !== 'undefined') {
      BodyMap.stopAudio();
    }
    if (this.currentPage === 'quiz' && page !== 'quiz' && typeof Quiz !== 'undefined') {
      Quiz.clearTimer();
    }
    if (this.currentPage === 'dashboard' && page !== 'dashboard' && typeof Dashboard !== 'undefined') {
      Dashboard.destroyCharts();
    }
    if (this.currentPage === 'patient-detail' && page !== 'patient-detail' && typeof Patients !== 'undefined') {
      Patients.destroyChart();
    }

    this.currentPage = page;

    if (!opts.fromHash && VALID_HASH_PAGES.includes(page) && location.hash !== `#${page}`) {
      try { history.pushState(null, '', `#${page}`); } catch { location.hash = page; }
    }

    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });
    document.querySelectorAll('.mobile-nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    const labels = {
      dashboard: 'Ana Sayfa', patients: 'Hastalar', 'patient-detail': 'Hasta Detayı',
      'icu-board': 'Yatış / ICU Akış Tahtası', 'body-map': 'Muayene & Kalp Sesleri Atlası',
      cases: 'Klinik Vakalar', 'case-detail': 'Vaka Detayı',
      appointments: 'Randevular & Takvim', reminders: 'Hatırlatıcılar',
      emergency: 'Acil Triyaj & CPR', 'symptom-checker': 'Diferansiyel Tanı',
      calculator: 'Hesaplayıcı', 'drug-bank': 'İlaç & Etkileşim',
      'disease-bank': 'Hastalık Bankası', 'lab-info': 'Lab & Analizör',
      notes: 'Notlar', academy: 'Akademi', quiz: 'Quiz Modu',
      search: 'Arama', profile: 'Profil & Ayarlar', settings: 'Ayarlar'
    };
    const bc = document.getElementById('page-breadcrumb');
    if (bc) bc.innerHTML = `<span class="bc-root">VetAssist Pro</span><span class="bc-sep">/</span><span class="bc-current">${labels[page] || page}</span>`;

    const content = document.getElementById('page-content');
    if (!content) return;

    requestAnimationFrame(() => {
      try {
        switch (page) {
          case 'dashboard':       Dashboard.render(content, params); break;
          case 'patients':        Patients.render(content, params); break;
          case 'patient-detail':  Patients.renderDetail(content, params); break;
          case 'icu-board':       ICUBoard.render(content, params); break;
          case 'body-map':        BodyMap.render(content, params); break;
          case 'cases':           Cases.render(content, params); break;
          case 'case-detail':     Cases.renderDetail(content, params); break;
          case 'appointments':    Appointments.render(content, params); break;
          case 'emergency':       Emergency.render(content, params); break;
          case 'symptom-checker': SymptomChecker.render(content, params); break;
          case 'calculator':      Calculator.render(content, params); break;
          case 'drug-bank':       DrugBank.render(content, params); break;
          case 'disease-bank':    DiseaseBank.render(content, params); break;
          case 'lab-info':        LabInfo.render(content, params); break;
          case 'notes':           Notes.render(content, params); break;
          case 'reminders':       Reminders.render(content, params); break;
          case 'academy':         Academy.render(content, params); break;
          case 'quiz':            Quiz.render(content, params); break;
          case 'search':          Search.render(content, params); break;
          case 'profile':
          case 'settings':        Profile.render(content, params); break;
          default:
            content.innerHTML = UI.emptyState('alert-circle', 'Sayfa Bulunamadı', 'Bu sayfa mevcut değil.');
        }
      } catch (err) {
        console.error(err);
        content.innerHTML = `<div class="empty-state"><div class="empty-icon"><i data-lucide="alert-circle"></i></div><h3 class="empty-title">Bir Hata Oluştu</h3><p class="empty-desc">${err.message}</p></div>`;
      }
      UI.refreshIcons(content);
      UI.updateReminderBadge();
      this.updateMobileICUBadge();
      closeSidebar();
      window.scrollTo({ top: 0, behavior: 'instant' });
      content.scrollTop = 0;
    });
  },

  showAddAppointmentModal() { Appointments.showAddModal(); }
};

function navigateTo(page, params = {}, opts = {}) { App.navigateTo(page, params, opts); }

function switchTab(btn, tabId) {
  const container = btn.closest('.tab-bar').parentElement;
  container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  try { btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch {}
  const panel = document.getElementById(tabId);
  if (panel) { panel.classList.add('active'); UI.refreshIcons(panel); }
}

function toggleSidebar() { document.getElementById('sidebar')?.classList.toggle('collapsed'); }
function openSidebar() {
  document.getElementById('sidebar')?.classList.add('mobile-open');
  document.getElementById('nav-overlay')?.classList.remove('hidden');
}
function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('mobile-open');
  document.getElementById('nav-overlay')?.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => App.init());
