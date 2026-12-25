/* ===================================================
   VetAssist – Main Application Router
   =================================================== */

const App = {
  currentPage: null,
  currentUser: null,

  init() {
    // Show splash, then check auth
    setTimeout(() => {
      document.querySelector('.loader-bar').style.width = '100%';
    }, 100);

    setTimeout(() => {
      document.getElementById('splash-screen').classList.add('fade-out');
      setTimeout(() => {
        document.getElementById('splash-screen').style.display = 'none';
        this.checkAuth();
      }, 600);
    }, 2200);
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
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('app').classList.add('hidden');
    showView('login-view');
    Auth.init();
    lucide.createIcons();
  },

  launch(user) {
    this.currentUser = user;
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');

    // Setup UI
    this.setupSidebar(user);
    this.setupTopbar(user);
    UI.updateReminderBadge();

    // Navigate to dashboard
    this.navigateTo('dashboard');
    lucide.createIcons();
  },

  setupSidebar(user) {
    // Avatar & name
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    document.getElementById('sidebar-avatar').textContent = initials;
    document.getElementById('topbar-avatar').textContent = initials;
    document.getElementById('sidebar-name').textContent = user.name;
    document.getElementById('sidebar-role-badge').textContent =
      user.role === 'vet' ? '🩺 Veteriner Hekim' : '🎓 Veterinerlik Öğrencisi';

    // Build nav
    const navEl = document.getElementById('sidebar-nav');
    const navItems = this.getNavItems(user.role);
    navEl.innerHTML = navItems.map(section => `
      ${section.title ? `<div class="nav-section-title">${section.title}</div>` : ''}
      ${section.items.map(item => `
        <button class="nav-item" data-page="${item.page}" onclick="navigateTo('${item.page}')" title="${item.label}">
          <i data-lucide="${item.icon}"></i>
          <span>${item.label}</span>
        </button>
      `).join('')}
    `).join('');

    // Mobile bottom nav
    const mobileAcademy = document.getElementById('mobile-academy-btn');
    const mobilePatients = document.getElementById('mobile-patients-btn');
    if (user.role === 'student') {
      if (mobilePatients) mobilePatients.style.display = 'none';
      if (mobileAcademy) mobileAcademy.style.display = 'flex';
    } else {
      if (mobilePatients) mobilePatients.style.display = 'flex';
      if (mobileAcademy) mobileAcademy.style.display = user.role === 'vet' ? 'none' : 'flex';
    }
  },

  getNavItems(role) {
    const common = [
      {
        title: null,
        items: [
          { page: 'dashboard', icon: 'layout-dashboard', label: 'Ana Sayfa' },
        ]
      }
    ];

    const vetItems = [
      {
        title: 'KLİNİK',
        items: [
          { page: 'patients', icon: 'heart-pulse', label: 'Hastalar' },
          { page: 'cases', icon: 'clipboard-list', label: 'Klinik Vakalar' },
          { page: 'appointments', icon: 'calendar', label: 'Randevular' },
          { page: 'reminders', icon: 'bell', label: 'Hatırlatıcılar' },
        ]
      },
      {
        title: 'ARAÇLAR',
        items: [
          { page: 'calculator', icon: 'calculator', label: 'Hesaplayıcı' },
          { page: 'drug-bank', icon: 'pill', label: 'İlaç Bankası' },
          { page: 'disease-bank', icon: 'microscope', label: 'Hastalık Bankası' },
          { page: 'lab-info', icon: 'flask-conical', label: 'Lab Bilgi Merkezi' },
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
          { page: 'cases', icon: 'stethoscope', label: 'Vaka Çalışması' },
        ]
      },
      {
        title: 'KAYNAKLAR',
        items: [
          { page: 'drug-bank', icon: 'pill', label: 'İlaç Bankası' },
          { page: 'disease-bank', icon: 'microscope', label: 'Hastalık Bankası' },
          { page: 'lab-info', icon: 'flask-conical', label: 'Lab Bilgi Merkezi' },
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

  setupTopbar(user) {
    // breadcrumb is updated on navigate
  },

  navigateTo(page, params = {}) {
    this.currentPage = page;

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });
    document.querySelectorAll('.mobile-nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Update breadcrumb
    const labels = {
      dashboard: 'Ana Sayfa', patients: 'Hastalar', cases: 'Klinik Vakalar',
      appointments: 'Randevular', reminders: 'Hatırlatıcılar',
      calculator: 'Hesaplayıcı', 'drug-bank': 'İlaç Bankası',
      'disease-bank': 'Hastalık Bankası', 'lab-info': 'Lab Bilgi Merkezi',
      notes: 'Notlar', academy: 'Akademi', quiz: 'Quiz Modu',
      search: 'Arama', profile: 'Profil & Ayarlar', settings: 'Ayarlar'
    };
    document.getElementById('page-breadcrumb').innerHTML =
      `<span>VetAssist</span> <span style="margin: 0 6px; color: var(--text-muted)">/</span> <span>${labels[page] || page}</span>`;

    // Render page
    const content = document.getElementById('page-content');
    UI.setLoading(content, true);

    requestAnimationFrame(() => {
      try {
        switch (page) {
          case 'dashboard':     Dashboard.render(content, params); break;
          case 'patients':      Patients.render(content, params); break;
          case 'patient-detail': Patients.renderDetail(content, params); break;
          case 'cases':         Cases.render(content, params); break;
          case 'case-detail':   Cases.renderDetail(content, params); break;
          case 'appointments':  this.renderAppointments(content); break;
          case 'calculator':    Calculator.render(content, params); break;
          case 'drug-bank':     DrugBank.render(content, params); break;
          case 'disease-bank':  DiseaseBank.render(content, params); break;
          case 'lab-info':      LabInfo.render(content, params); break;
          case 'notes':         Notes.render(content, params); break;
          case 'reminders':     Reminders.render(content, params); break;
          case 'academy':       Academy.render(content, params); break;
          case 'quiz':          Quiz.render(content, params); break;
          case 'search':        Search.render(content, params); break;
          case 'profile':
          case 'settings':      Profile.render(content, params); break;
          default:
            content.innerHTML = UI.emptyState('alert-circle', 'Sayfa Bulunamadı', 'Bu sayfa mevcut değil.');
        }
      } catch (err) {
        console.error(err);
        content.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i data-lucide="alert-circle"></i></div>
            <h3 class="empty-title">Bir Hata Oluştu</h3>
            <p class="empty-desc">${err.message}</p>
          </div>`;
      }

      UI.refreshIcons(content);
      UI.updateReminderBadge();
      closeSidebar();
      content.scrollTop = 0;
    });
  },

  renderAppointments(container) {
    const user = DB.users.getCurrentUser();
    const appointments = DB.appointments.getAll();
    const patients = DB.patients.getAll();
    const owners = DB.owners.getAll();

    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter(a => a.date === today).sort((a, b) => a.time.localeCompare(b.time));
    const upcoming = appointments.filter(a => a.date > today).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Randevular</h1>
          <p class="page-subtitle">Randevu takibi ve yönetimi</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="App.showAddAppointmentModal()">
            <i data-lucide="plus"></i>Yeni Randevu
          </button>
        </div>
      </div>

      <div class="tab-bar">
        <button class="tab-btn active" onclick="switchTab(this, 'tab-today')">
          <i data-lucide="calendar-check"></i>Bugün
          <span class="tab-count">${todayAppts.length}</span>
        </button>
        <button class="tab-btn" onclick="switchTab(this, 'tab-upcoming')">
          <i data-lucide="calendar-clock"></i>Yaklaşan
          <span class="tab-count">${upcoming.length}</span>
        </button>
        <button class="tab-btn" onclick="switchTab(this, 'tab-all')">
          <i data-lucide="calendar"></i>Tümü
          <span class="tab-count">${appointments.length}</span>
        </button>
      </div>

      <div id="tab-today" class="tab-panel active">
        ${todayAppts.length === 0 ? UI.emptyState('calendar-check', 'Bugün Randevu Yok', 'Bugün için planlı randevu bulunmuyor.') : `
          <div class="card">
            <div class="card-body">
              ${todayAppts.map(appt => {
                const patient = patients.find(p => p.id === appt.patientId);
                const owner = owners.find(o => o.id === appt.ownerId);
                return `
                  <div class="appointment-item" onclick="navigateTo('patient-detail', {patientId: '${appt.patientId}'})">
                    <div class="appt-time">
                      <div class="hour">${appt.time?.split(':')[0] || '—'}</div>
                      <div class="min">:${appt.time?.split(':')[1] || '00'}</div>
                    </div>
                    <div class="appt-divider ${appt.status === 'pending' ? 'warning' : ''}"></div>
                    <div class="appt-info">
                      <div class="appt-patient">${patient?.name || 'Bilinmeyen'} <span style="color:var(--text-muted);">(${patient?.species || ''})</span></div>
                      <div class="appt-reason">${appt.reason || '—'} · ${owner?.name || ''}</div>
                    </div>
                    ${UI.statusBadge(appt.status)}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `}
      </div>

      <div id="tab-upcoming" class="tab-panel">
        ${upcoming.length === 0 ? UI.emptyState('calendar-clock', 'Yaklaşan Randevu Yok', 'Gelecek randevu bulunmuyor.') : `
          <div class="item-list">
            ${upcoming.map(appt => {
              const patient = patients.find(p => p.id === appt.patientId);
              return `
                <div class="list-item" onclick="navigateTo('patient-detail', {patientId: '${appt.patientId}'})">
                  <div class="list-item-icon accent" style="background: var(--accent-ghost); color: var(--accent);">
                    <i data-lucide="calendar"></i>
                  </div>
                  <div class="list-item-body">
                    <div class="list-item-title">${patient?.name || '?'} – ${appt.reason || '—'}</div>
                    <div class="list-item-sub">${UI.formatDate(appt.date)} ${appt.time}</div>
                  </div>
                  <div class="list-item-meta">${UI.statusBadge(appt.status)}</div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <div id="tab-all" class="tab-panel">
        <div class="item-list">
          ${appointments.length === 0 ? UI.emptyState('calendar', 'Henüz Randevu Yok', 'İlk randevunuzu ekleyin.') : appointments.slice(0, 50).map(appt => {
            const patient = patients.find(p => p.id === appt.patientId);
            return `
              <div class="list-item" onclick="navigateTo('patient-detail', {patientId: '${appt.patientId}'})">
                <div class="list-item-icon" style="background: var(--surface-dark); color: var(--text-secondary);">
                  <i data-lucide="calendar"></i>
                </div>
                <div class="list-item-body">
                  <div class="list-item-title">${patient?.name || '?'} – ${appt.reason || '—'}</div>
                  <div class="list-item-sub">${UI.formatDate(appt.date)} ${appt.time}</div>
                </div>
                <div class="list-item-meta">${UI.statusBadge(appt.status)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  showAddAppointmentModal() {
    const patients = DB.patients.getAll();
    const body = `
      <form id="appointment-form" class="auth-form">
        <div class="form-group">
          <label>Hasta</label>
          <select id="appt-patient" required>
            <option value="">Hasta seçin</option>
            ${patients.map(p => `<option value="${p.id}">${p.name} (${p.species})</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Tarih</label>
            <input type="date" id="appt-date" required value="${new Date().toISOString().split('T')[0]}"/>
          </div>
          <div class="form-group">
            <label>Saat</label>
            <input type="time" id="appt-time" required value="09:00"/>
          </div>
        </div>
        <div class="form-group">
          <label>Geliş Nedeni</label>
          <input type="text" id="appt-reason" placeholder="Rutin kontrol, aşı, muayene..." required/>
        </div>
        <div class="form-group">
          <label>Durum</label>
          <select id="appt-status">
            <option value="confirmed">Onaylı</option>
            <option value="pending">Bekliyor</option>
          </select>
        </div>
      </form>
    `;
    UI.openModal('Yeni Randevu', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="App.saveAppointment()">
        <i data-lucide="save"></i>Kaydet
      </button>
    `);
  },

  saveAppointment() {
    const patientId = document.getElementById('appt-patient').value;
    const date = document.getElementById('appt-date').value;
    const time = document.getElementById('appt-time').value;
    const reason = document.getElementById('appt-reason').value;
    const status = document.getElementById('appt-status').value;
    if (!patientId || !date || !time || !reason) {
      UI.showToast('Lütfen tüm alanları doldurun', 'error');
      return;
    }
    const patient = DB.patients.getById(patientId);
    DB.appointments.save({
      id: DB.generateId(),
      patientId, ownerId: patient?.ownerId,
      date, time, reason, status,
      notes: ''
    });
    UI.closeModal();
    UI.showToast('Randevu kaydedildi', 'success');
    this.navigateTo('appointments');
  }
};

// Global navigation function
function navigateTo(page, params = {}) {
  App.navigateTo(page, params);
}

// Tab switching
function switchTab(btn, tabId) {
  const container = btn.closest('.tab-bar').parentElement;
  container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  const panel = document.getElementById(tabId);
  if (panel) { panel.classList.add('active'); UI.refreshIcons(panel); }
}

// Sidebar toggle
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('collapsed');
}
function openSidebar() {
  document.getElementById('sidebar').classList.add('mobile-open');
  document.getElementById('nav-overlay').classList.remove('hidden');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('nav-overlay').classList.add('hidden');
}

// Init on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
