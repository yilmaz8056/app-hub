/* ===================================================
   VetAssist – Search & Profile Modules
   =================================================== */

/* ------------------- SEARCH ------------------- */

const Search = {
  render(container, params = {}) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Genel Arama</h1>
          <p class="page-subtitle">Hasta, vaka, ilaç, hastalık ve not arayın</p>
        </div>
      </div>

      <div class="filter-bar" style="margin-bottom: var(--space-5);">
        <div class="search-input-wrap" style="flex: 1;">
          <i data-lucide="search"></i>
          <input type="text" id="global-search-input" placeholder="Her şeyi arayın..."
            oninput="Search.doSearch(this.value)" autofocus />
        </div>
      </div>

      <div id="search-results"></div>
    `;
    UI.refreshIcons(container);
    setTimeout(() => document.getElementById('global-search-input')?.focus(), 100);
  },

  doSearch(query) {
    const resultEl = document.getElementById('search-results');
    if (!resultEl) return;

    if (!query || query.length < 2) {
      resultEl.innerHTML = `
        <div style="text-align: center; padding: var(--space-8); color: var(--text-muted);">
          <i data-lucide="search" style="width: 48px; height: 48px; opacity: 0.3; display: block; margin: 0 auto var(--space-3);"></i>
          <p>En az 2 karakter girin</p>
        </div>
      `;
      UI.refreshIcons(resultEl);
      return;
    }

    const q = query.toLowerCase();

    // Search patients
    const patients = DB.patients.search(query);
    // Search cases
    const cases = DB.cases.getAll().filter(c =>
      c.chiefComplaint?.toLowerCase().includes(q) ||
      c.diagnoses?.toLowerCase().includes(q)
    );
    // Search drugs
    const drugs = MEDICATIONS_DB.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.genericName.toLowerCase().includes(q) ||
      d.indications?.toLowerCase().includes(q)
    );
    // Search diseases
    const diseases = DISEASES_DB.filter(d =>
      d.name.toLowerCase().includes(q) ||
      d.system.toLowerCase().includes(q) ||
      d.signs?.toLowerCase().includes(q)
    );
    // Search notes
    const user = DB.users.getCurrentUser();
    const notes = DB.notes.getByUser(user?.id || '').filter(n =>
      n.title.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
    );

    const total = patients.length + cases.length + drugs.length + diseases.length + notes.length;

    if (total === 0) {
      resultEl.innerHTML = `
        <div style="text-align: center; padding: var(--space-8); color: var(--text-muted);">
          <i data-lucide="search-x" style="width: 48px; height: 48px; opacity: 0.3; display: block; margin: 0 auto var(--space-3);"></i>
          <p>"${query}" için sonuç bulunamadı</p>
        </div>
      `;
      UI.refreshIcons(resultEl);
      return;
    }

    const section = (title, icon, color, items) => items.length === 0 ? '' : `
      <div style="margin-bottom: var(--space-5);">
        <div style="font-size: var(--font-size-sm); font-weight: 700; color: var(--text-secondary); text-transform: uppercase; margin-bottom: var(--space-3);">
          <i data-lucide="${icon}" style="width: 14px; height: 14px; color: var(--${color}); display: inline; vertical-align: middle; margin-right: 4px;"></i>${title} (${items.length})
        </div>
        ${items}
      </div>
    `;

    resultEl.innerHTML = `
      <div style="color: var(--text-muted); font-size: var(--font-size-sm); margin-bottom: var(--space-5);">${total} sonuç bulundu</div>

      ${section('Hastalar', 'heart-pulse', 'accent', patients.slice(0, 5).map(p => `
        <div class="list-item" onclick="navigateTo('patient-detail', {patientId: '${p.id}'})">
          <div style="font-size: 28px; width: 44px; height: 44px; background: var(--surface); border-radius: var(--radius); display: flex; align-items: center; justify-content: center;">${UI.speciesEmoji(p.species)}</div>
          <div class="list-item-body">
            <div class="list-item-title">${this.highlight(p.name, query)}</div>
            <div class="list-item-sub">${p.species} · ${p.breed || '—'} · ${UI.calcAge(p.birthDate)}</div>
          </div>
        </div>
      `).join(''))}

      ${section('Klinik Vakalar', 'clipboard-list', 'warning', cases.slice(0, 5).map(c => `
        <div class="list-item" onclick="navigateTo('case-detail', {caseId: '${c.id}'})">
          <div style="width: 44px; height: 44px; background: var(--warning-ghost); color: var(--warning); border-radius: var(--radius); display: flex; align-items: center; justify-content: center;"><i data-lucide="clipboard-list"></i></div>
          <div class="list-item-body">
            <div class="list-item-title">${this.highlight(c.chiefComplaint || '—', query)}</div>
            <div class="list-item-sub">${c.diagnoses || '—'} · ${UI.formatDate(c.createdAt)}</div>
          </div>
          ${UI.statusBadge(c.status)}
        </div>
      `).join(''))}

      ${section('İlaçlar', 'pill', 'primary', drugs.slice(0, 5).map(d => `
        <div class="list-item" onclick="DrugBank.showDetail('${d.id}')">
          <div style="width: 44px; height: 44px; background: var(--primary-ghost); color: var(--primary); border-radius: var(--radius); display: flex; align-items: center; justify-content: center;"><i data-lucide="pill"></i></div>
          <div class="list-item-body">
            <div class="list-item-title">${this.highlight(d.name, query)}</div>
            <div class="list-item-sub">${d.genericName} · ${d.group}</div>
          </div>
        </div>
      `).join(''))}

      ${section('Hastalıklar', 'microscope', 'success', diseases.slice(0, 5).map(d => `
        <div class="list-item" onclick="DiseaseBank.showDetail('${d.id}')">
          <div style="width: 44px; height: 44px; background: var(--success-ghost); color: var(--success); border-radius: var(--radius); display: flex; align-items: center; justify-content: center;"><i data-lucide="microscope"></i></div>
          <div class="list-item-body">
            <div class="list-item-title">${this.highlight(d.name, query)}</div>
            <div class="list-item-sub">${d.system} · ${d.species.join(', ')}</div>
          </div>
        </div>
      `).join(''))}

      ${section('Notlar', 'notebook-pen', 'info', notes.slice(0, 5).map(n => `
        <div class="list-item" onclick="Notes.showDetail('${n.id}')">
          <div style="width: 44px; height: 44px; background: var(--info-ghost); color: var(--info); border-radius: var(--radius); display: flex; align-items: center; justify-content: center;"><i data-lucide="notebook-pen"></i></div>
          <div class="list-item-body">
            <div class="list-item-title">${this.highlight(n.title, query)}</div>
            <div class="list-item-sub">${n.content.slice(0, 80)}...</div>
          </div>
        </div>
      `).join(''))}
    `;
    UI.refreshIcons(resultEl);
  },

  highlight(text, query) {
    if (!text || !query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark style="background: var(--accent); color: white; border-radius: 2px; padding: 0 2px;">$1</mark>');
  }
};

function openGlobalSearch() {
  navigateTo('search');
  setTimeout(() => document.getElementById('global-search-input')?.focus(), 200);
}

/* ------------------- PROFILE ------------------- */

const Profile = {
  render(container, params = {}) {
    const user = DB.users.getCurrentUser();
    if (!user) return;

    const stats = DB.stats.getDashboard(user.id, user.role);
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Profil & Ayarlar</h1>
        </div>
        <div class="page-header-right">
          <button class="btn btn-danger btn-sm" onclick="Profile.logout()">
            <i data-lucide="log-out"></i>Çıkış Yap
          </button>
        </div>
      </div>

      <!-- Profile Card -->
      <div class="profile-card">
        <div class="profile-avatar-large">${initials}</div>
        <div class="profile-info">
          <div class="profile-name">${user.name}</div>
          <div class="profile-role">${user.role === 'vet' ? '🩺 Veteriner Hekim' : '🎓 Veterinerlik Öğrencisi'}</div>
          ${user.institution ? `<div class="profile-meta"><i data-lucide="building-2" style="width:14px;height:14px;"></i>${user.institution}</div>` : ''}
          ${user.email ? `<div class="profile-meta"><i data-lucide="mail" style="width:14px;height:14px;"></i>${user.email}</div>` : ''}
        </div>
        <button class="btn btn-outline btn-sm" onclick="Profile.showEditModal()">
          <i data-lucide="edit"></i>Düzenle
        </button>
      </div>

      <!-- Stats -->
      <div class="dashboard-grid" style="margin: var(--space-5) 0;">
        ${user.role === 'vet' ? `
          <div class="stat-card">
            <div class="stat-card-header"><div class="stat-card-icon accent"><i data-lucide="heart-pulse"></i></div></div>
            <div class="stat-card-value">${stats.totalPatients}</div>
            <div class="stat-card-label">Toplam Hasta</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-header"><div class="stat-card-icon primary"><i data-lucide="clipboard-list"></i></div></div>
            <div class="stat-card-value">${stats.totalCases}</div>
            <div class="stat-card-label">Toplam Vaka</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-header"><div class="stat-card-icon warning"><i data-lucide="notebook-pen"></i></div></div>
            <div class="stat-card-value">${stats.notesCount}</div>
            <div class="stat-card-label">Not</div>
          </div>
        ` : `
          <div class="stat-card">
            <div class="stat-card-header"><div class="stat-card-icon accent"><i data-lucide="brain-circuit"></i></div></div>
            <div class="stat-card-value">${stats.quizCount}</div>
            <div class="stat-card-label">Quiz Çözüldü</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-header"><div class="stat-card-icon success"><i data-lucide="target"></i></div></div>
            <div class="stat-card-value">${stats.avgScore}%</div>
            <div class="stat-card-label">Quiz Ortalaması</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-header"><div class="stat-card-icon warning"><i data-lucide="flame"></i></div></div>
            <div class="stat-card-value">${stats.streak}</div>
            <div class="stat-card-label">Gün Serisi 🔥</div>
          </div>
        `}
      </div>

      <!-- Settings -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="settings"></i>Uygulama Ayarları</div>
        </div>
        <div class="card-body">
          <div class="settings-list">
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Karanlık Mod</div>
                <div class="settings-item-desc">Uygulama temasını değiştirin</div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" id="dark-mode-toggle" ${document.documentElement.getAttribute('data-theme') === 'dark' ? 'checked' : ''}
                  onchange="Profile.toggleTheme(this.checked)" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Uygulama Hakkında</div>
                <div class="settings-item-desc">VetAssist v1.0.0 · MVP · Eğitim Amaçlı</div>
              </div>
              <i data-lucide="info" style="color: var(--text-muted);"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Data Management -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="database"></i>Veri Yönetimi</div>
        </div>
        <div class="card-body">
          <div class="settings-list">
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Demo Verilerini Yükle</div>
                <div class="settings-item-desc">Örnek hasta ve vaka verileriyle uygulamayı dene</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="DB.initDemoData(); UI.showToast('Demo veriler yüklendi', 'success'); navigateTo('dashboard')">
                <i data-lucide="refresh-cw"></i>Yükle
              </button>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Tüm Verileri Sil</div>
                <div class="settings-item-desc">LocalStorage'daki tüm veriler silinir</div>
              </div>
              <button class="btn btn-danger btn-sm" onclick="Profile.clearAllData()">
                <i data-lucide="trash-2"></i>Sil
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Legal -->
      <div class="alert-box warning">
        <i data-lucide="alert-triangle"></i>
        <div>
          <strong>Yasal Uyarı:</strong> VetAssist eğitim ve yardımcı amaçlıdır. Uygulama hiçbir zaman veteriner hekimin yerine geçemez. Tüm klinik kararlar, ürün prospektüsü, güncel veteriner hekimlik kaynakları ve hastanın klinik durumu doğrultusunda veteriner hekim tarafından verilmelidir. İlaç dozları dahil tüm hesaplamalar yalnızca rehber niteliğindedir.
        </div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  toggleTheme(isDark) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('vetassist_theme', isDark ? 'dark' : 'light');
  },

  showEditModal() {
    const user = DB.users.getCurrentUser();
    const body = `
      <form style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div class="form-group">
          <label>Ad Soyad</label>
          <input type="text" id="p-name-edit" value="${user.name}" />
        </div>
        <div class="form-group">
          <label>E-posta</label>
          <input type="email" id="p-email-edit" value="${user.email || ''}" />
        </div>
        <div class="form-group">
          <label>Kurum / Üniversite</label>
          <input type="text" id="p-inst-edit" value="${user.institution || ''}" placeholder="Ankara Üniversitesi Vet. Fak. ..." />
        </div>
        <div class="form-group">
          <label>Ünvan / Pozisyon</label>
          <input type="text" id="p-title-edit" value="${user.title || ''}" placeholder="Dr., Araştırma Görevlisi..." />
        </div>
      </form>
    `;
    UI.openModal('Profili Düzenle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Profile.saveProfile()">
        <i data-lucide="save"></i>Kaydet
      </button>
    `);
  },

  saveProfile() {
    const user = DB.users.getCurrentUser();
    user.name = document.getElementById('p-name-edit')?.value.trim() || user.name;
    user.email = document.getElementById('p-email-edit')?.value.trim() || user.email;
    user.institution = document.getElementById('p-inst-edit')?.value.trim();
    user.title = document.getElementById('p-title-edit')?.value.trim();

    DB.users.save(user);
    App.setupSidebar(user);
    UI.closeModal();
    UI.showToast('Profil güncellendi', 'success');
    Profile.render(document.getElementById('page-content'));
  },

  clearAllData() {
    UI.confirm('Tüm Verileri Sil', 'Tüm hasta, vaka, not ve diğer veriler silinecek. Bu işlem geri alınamaz!', () => {
      const user = DB.users.getCurrentUser();
      const settings = localStorage.getItem('vetassist_theme');
      localStorage.clear();
      if (settings) localStorage.setItem('vetassist_theme', settings);
      UI.showToast('Tüm veriler silindi', 'success');
      App.launch(user);
    });
  },

  logout() {
    UI.confirm('Çıkış Yap', 'Oturumu kapatmak istediğinizden emin misiniz?', () => {
      DB.users.logout();
      App.showAuth();
    });
  }
};

// Apply saved theme on load
(function() {
  const savedTheme = localStorage.getItem('vetassist_theme');
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }
})();
