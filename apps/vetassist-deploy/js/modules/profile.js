/* ===================================================
   VetAssist Pro v2.0 – Search & Profile Modules
   Includes Clinic Settings & JSON Backup/Restore
   =================================================== */

const Search = {
  render(container, params = {}) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Genel Arama</h1>
          <p class="page-subtitle">Hasta, vaka, ilaç, hastalık, lab parametresi ve not arayın (⌘K / Ctrl+K)</p>
        </div>
      </div>
      <div class="filter-bar" style="margin-bottom: var(--space-5);">
        <div class="search-input-wrap" style="flex:1;">
          <i data-lucide="search"></i>
          <input type="text" id="page-search-input" placeholder="Her şeyi arayın..." oninput="Search.doSearch(this.value)" autofocus />
        </div>
      </div>
      <div id="page-search-results"></div>
    `;
    UI.refreshIcons(container);
    setTimeout(() => document.getElementById('page-search-input')?.focus(), 80);
  },

  doSearch(query) {
    const resultEl = document.getElementById('page-search-results');
    if (!resultEl) return;
    if (!query || query.length < 2) {
      resultEl.innerHTML = `<div style="text-align:center;padding:var(--space-8);color:var(--text-muted);"><p>En az 2 karakter girin</p></div>`;
      return;
    }
    const q = query.toLowerCase();
    const patients = DB.patients.search(query);
    const cases = DB.cases.getAll().filter(c => c.chiefComplaint?.toLowerCase().includes(q) || c.diagnoses?.toLowerCase().includes(q));
    const drugs = MEDICATIONS_DB.filter(d => d.name.toLowerCase().includes(q) || d.genericName.toLowerCase().includes(q) || d.group.toLowerCase().includes(q));
    const diseases = DISEASES_DB.filter(d => d.name.toLowerCase().includes(q) || d.system.toLowerCase().includes(q));
    const labs = LAB_PARAMS_DB.filter(l => l.name.toLowerCase().includes(q) || l.fullName.toLowerCase().includes(q));
    const user = DB.users.getCurrentUser();
    const notes = DB.notes.getByUser(user?.id || '').filter(n => n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q));
    const total = patients.length + cases.length + drugs.length + diseases.length + labs.length + notes.length;

    if (total === 0) {
      resultEl.innerHTML = UI.emptyState('search-x', 'Sonuç Bulunamadı', `"${query}" için eşleşme yok.`);
      UI.refreshIcons(resultEl);
      return;
    }

    const sec = (title, items) => items.length === 0 ? '' : `<div style="margin-bottom:var(--space-5);"><div class="cmd-group-title">${title} (${items.length})</div>${items}</div>`;

    resultEl.innerHTML = `
      ${sec('Hastalar', patients.slice(0, 5).map(p => `<div class="list-item" onclick="navigateTo('patient-detail',{patientId:'${p.id}'})"><div style="font-size:24px;width:40px;text-align:center;">${UI.speciesEmoji(p.species)}</div><div class="list-item-body"><div class="list-item-title">${p.name}</div><div class="list-item-sub">${p.species} · ${p.breed || '—'}</div></div></div>`).join(''))}
      ${sec('Vakalar', cases.slice(0, 5).map(c => `<div class="list-item" onclick="navigateTo('case-detail',{caseId:'${c.id}'})"><div class="list-item-icon" style="background:var(--warning-ghost);color:var(--warning);"><i data-lucide="clipboard-list"></i></div><div class="list-item-body"><div class="list-item-title">${c.chiefComplaint || '—'}</div><div class="list-item-sub">${c.diagnoses || '—'}</div></div></div>`).join(''))}
      ${sec('İlaçlar', drugs.slice(0, 5).map(d => `<div class="list-item" onclick="DrugBank.showDetail('${d.id}')"><div class="list-item-icon" style="background:var(--primary-ghost);color:var(--primary);"><i data-lucide="pill"></i></div><div class="list-item-body"><div class="list-item-title">${d.name}</div><div class="list-item-sub">${d.genericName} · ${d.group}</div></div></div>`).join(''))}
      ${sec('Hastalıklar', diseases.slice(0, 5).map(d => `<div class="list-item" onclick="DiseaseBank.showDetail('${d.id}')"><div class="list-item-icon" style="background:var(--success-ghost);color:var(--success);"><i data-lucide="microscope"></i></div><div class="list-item-body"><div class="list-item-title">${d.name}</div><div class="list-item-sub">${d.system}</div></div></div>`).join(''))}
      ${sec('Lab Parametreleri', labs.slice(0, 5).map(l => `<div class="list-item" onclick="LabInfo.showDetail('${l.id}')"><div class="list-item-icon" style="background:var(--info-ghost);color:var(--info);"><i data-lucide="flask-conical"></i></div><div class="list-item-body"><div class="list-item-title">${l.name}</div><div class="list-item-sub">${l.fullName}</div></div></div>`).join(''))}
      ${sec('Notlar', notes.slice(0, 5).map(n => `<div class="list-item" onclick="Notes.showDetail('${n.id}')"><div class="list-item-icon" style="background:var(--accent-ghost);color:var(--accent);"><i data-lucide="notebook-pen"></i></div><div class="list-item-body"><div class="list-item-title">${n.title}</div><div class="list-item-sub">${(n.content || '').slice(0, 70)}</div></div></div>`).join(''))}
    `;
    UI.refreshIcons(resultEl);
  }
};

/* ------------------- PROFILE ------------------- */
const Profile = {
  render(container) {
    const user = DB.users.getCurrentUser();
    if (!user) return;
    const stats = DB.stats.getDashboard(user.id, user.role);
    const clinic = DB.clinic.get();
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left"><h1 class="page-title">Profil, Klinik & Ayarlar</h1></div>
        <div class="page-header-right">
          <button class="btn btn-danger btn-sm" onclick="Profile.logout()"><i data-lucide="log-out"></i>Çıkış Yap</button>
        </div>
      </div>

      <div class="profile-card">
        <div class="profile-avatar-large">${initials}</div>
        <div class="profile-info">
          <div class="profile-name">${user.name} <span class="pro-badge">PRO</span></div>
          <div class="profile-role">${user.role === 'vet' ? '🩺 Veteriner Hekim Modu' : '🎓 Veterinerlik Öğrencisi Modu'}</div>
          ${user.institution ? `<div class="profile-meta"><i data-lucide="building-2" style="width:14px;height:14px;"></i>${user.institution}</div>` : ''}
          ${user.email ? `<div class="profile-meta"><i data-lucide="mail" style="width:14px;height:14px;"></i>${user.email}</div>` : ''}
        </div>
        <button class="btn btn-outline btn-sm" onclick="Profile.showEditModal()"><i data-lucide="edit"></i>Düzenle</button>
      </div>

      <div class="dashboard-grid" style="margin: var(--space-5) 0;">
        ${user.role === 'vet' ? `
          <div class="stat-card"><div class="stat-card-value">${stats.totalPatients}</div><div class="stat-card-label">Toplam Hasta</div></div>
          <div class="stat-card"><div class="stat-card-value">${stats.totalCases}</div><div class="stat-card-label">Toplam Vaka</div></div>
          <div class="stat-card"><div class="stat-card-value">${stats.totalLabResults}</div><div class="stat-card-label">Lab Raporu</div></div>
          <div class="stat-card"><div class="stat-card-value">${stats.notesCount}</div><div class="stat-card-label">Not</div></div>
        ` : `
          <div class="stat-card"><div class="stat-card-value">${stats.quizCount}</div><div class="stat-card-label">Quiz Çözüldü</div></div>
          <div class="stat-card"><div class="stat-card-value">%${stats.avgScore}</div><div class="stat-card-label">Ortalama</div></div>
          <div class="stat-card"><div class="stat-card-value">${stats.xp}</div><div class="stat-card-label">Toplam XP</div></div>
          <div class="stat-card"><div class="stat-card-value">${stats.streak} 🔥</div><div class="stat-card-label">Gün Serisi</div></div>
        `}
      </div>

      <!-- Clinic Info (for Rx & Reports) -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="building-2"></i>Klinik Bilgileri (Reçete & Raporlar için)</div>
        </div>
        <div class="card-body">
          <div class="form-row">
            <div class="form-group"><label>Klinik Adı</label><input type="text" id="cl-name" value="${clinic.name}" /></div>
            <div class="form-group"><label>Telefon</label><input type="text" id="cl-phone" value="${clinic.phone}" /></div>
          </div>
          <div class="form-row" style="margin-top:var(--space-3);">
            <div class="form-group"><label>Adres</label><input type="text" id="cl-address" value="${clinic.address}" /></div>
            <div class="form-group"><label>Ruhsat / Belge No</label><input type="text" id="cl-license" class="mono" value="${clinic.licenseNo}" /></div>
          </div>
          <button class="btn btn-primary btn-sm" style="margin-top:var(--space-4);" onclick="Profile.saveClinic()"><i data-lucide="save"></i>Klinik Bilgilerini Kaydet</button>
        </div>
      </div>

      <!-- Mobil Uygulama & Kurulum (PWA) -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="smartphone"></i>Mobil Uygulama & Kurulum (PWA)</div>
          <span class="badge-tag ${typeof PWA !== 'undefined' && PWA.isStandalone() ? 'success' : 'accent'}" id="pwa-profile-status">${typeof PWA !== 'undefined' && PWA.isStandalone() ? '✓ Uygulama Olarak Yüklü' : 'Ana Ekrana Eklenebilir'}</span>
        </div>
        <div class="card-body">
          <div class="settings-list">
            <div class="settings-item" style="gap:12px;">
              <div class="settings-item-info">
                <div class="settings-item-title">Telefon / Tablet Ana Ekranına Kur</div>
                <div class="settings-item-desc">Tam ekran, çevrimdışı çalışan yerel uygulama deneyimi (Android & iOS)</div>
              </div>
              <button class="btn btn-primary btn-sm" id="pwa-profile-install-btn" style="${typeof PWA !== 'undefined' && PWA.isStandalone() ? 'display:none;' : ''}" onclick="PWA.triggerInstall()"><i data-lucide="download"></i>Uygulamayı Kur</button>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Dokunsal Titreşim (Haptik)</div>
                <div class="settings-item-desc">CPR metronomu, ICU işaretleme ve geçişlerde hafif titreşim geri bildirimi</div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" ${typeof PWA === 'undefined' || PWA.hapticsEnabled() ? 'checked' : ''} onchange="PWA.setHaptics(this.checked)" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="settings-item" style="gap:12px;">
              <div class="settings-item-info">
                <div class="settings-item-title">Çevrimdışı Önbelleği Yenile</div>
                <div class="settings-item-desc">En güncel sürümü ve simgeleri yeniden indirerek uygulamayı tazele</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="PWA.clearCacheAndReload()"><i data-lucide="refresh-cw"></i>Yenile</button>
            </div>
          </div>
        </div>
      </div>

      <!-- App Settings -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-header"><div class="card-title"><i data-lucide="settings"></i>Görünüm & Sürüm</div></div>
        <div class="card-body">
          <div class="settings-list">
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Karanlık Mod</div>
                <div class="settings-item-desc">Tüm arayüzü ve grafikleri koyu temaya geçir</div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" id="dark-mode-toggle" ${document.documentElement.getAttribute('data-theme') === 'dark' ? 'checked' : ''} onchange="Profile.toggleTheme(this.checked)" />
                <span class="toggle-slider"></span>
              </label>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Uygulama Sürümü</div>
                <div class="settings-item-desc">VetAssist Pro v3.5 · Native Mobile PWA, ICU, Canlı EKG, Kalp Sesleri & Kan Gazı</div>
              </div>
              <span class="badge-tag accent">PRO v3.5</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Backup & Data Management -->
      <div class="card" style="margin-bottom: var(--space-5);">
        <div class="card-header"><div class="card-title"><i data-lucide="database"></i>Veri Yedekleme & Yönetim</div></div>
        <div class="card-body">
          <div class="settings-list">
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">JSON Yedek İndir</div>
                <div class="settings-item-desc">Tüm hasta, vaka, randevu, lab ve not verilerini dışa aktar</div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="Profile.exportBackup()"><i data-lucide="download"></i>İndir</button>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Yedekten Geri Yükle</div>
                <div class="settings-item-desc">Daha önce indirdiğiniz .json yedek dosyasını yükleyin</div>
              </div>
              <label class="btn btn-outline btn-sm" style="cursor:pointer;margin:0;">
                <i data-lucide="upload"></i>Yükle
                <input type="file" accept=".json" style="display:none;" onchange="Profile.importBackup(event)" />
              </label>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Zengin Demo Verilerini Sıfırla</div>
                <div class="settings-item-desc">6 hasta, 10 randevu, 3 vaka, 2 lab paneli ve notları yeniden yükle</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="DB.initDemoData(true); UI.showToast('Demo veriler yenilendi','success'); navigateTo('dashboard')"><i data-lucide="refresh-cw"></i>Yenile</button>
            </div>
            <div class="settings-item">
              <div class="settings-item-info">
                <div class="settings-item-title">Tüm Verileri Sil</div>
                <div class="settings-item-desc">Tarayıcıdaki tüm VetAssist kayıtları kalıcı olarak silinir</div>
              </div>
              <button class="btn btn-danger btn-sm" onclick="Profile.clearAllData()"><i data-lucide="trash-2"></i>Sil</button>
            </div>
          </div>
        </div>
      </div>

      <div class="alert-box warning">
        <i data-lucide="alert-triangle"></i>
        <div><strong>Yasal Uyarı:</strong> VetAssist Pro yardımcı karar destek ve eğitim platformudur. Nihai tanı ve tedavi kararları veteriner hekim tarafından verilmelidir.</div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  saveClinic() {
    DB.clinic.save({
      name: document.getElementById('cl-name')?.value.trim() || 'VetAssist Veteriner Kliniği',
      phone: document.getElementById('cl-phone')?.value.trim() || '',
      address: document.getElementById('cl-address')?.value.trim() || '',
      licenseNo: document.getElementById('cl-license')?.value.trim() || '',
    });
    UI.showToast('Klinik bilgileri kaydedildi', 'success');
  },

  exportBackup() {
    const data = DB.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vetassist-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    UI.showToast('Yedek dosyası indirildi', 'success');
  },

  importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        DB.importAll(parsed);
        UI.showToast('Yedek başarıyla geri yüklendi!', 'success');
        const user = DB.users.getCurrentUser();
        if (user) App.launch(user);
      } catch (e) {
        UI.showToast('Geçersiz yedek dosyası: ' + e.message, 'error');
      }
    };
    reader.readAsText(file);
  },

  toggleTheme(isDark) {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('vetassist_theme', isDark ? 'dark' : 'light');
    UI.syncThemeIcon();
    if (typeof PWA !== 'undefined') PWA.syncThemeColor();
    if (App.currentPage === 'dashboard') {
      Dashboard.render(document.getElementById('page-content'));
    }
  },

  showEditModal() {
    const user = DB.users.getCurrentUser();
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-group"><label>Ad Soyad</label><input type="text" id="p-name-edit" value="${user.name}" /></div>
        <div class="form-group"><label>E-posta</label><input type="email" id="p-email-edit" value="${user.email || ''}" /></div>
        <div class="form-group"><label>Kurum / Üniversite</label><input type="text" id="p-inst-edit" value="${user.institution || ''}" /></div>
      </form>
    `;
    UI.openModal('Profili Düzenle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Profile.saveProfile()"><i data-lucide="save"></i>Kaydet</button>
    `);
  },

  saveProfile() {
    const user = DB.users.getCurrentUser();
    user.name = document.getElementById('p-name-edit')?.value.trim() || user.name;
    user.email = document.getElementById('p-email-edit')?.value.trim() || user.email;
    user.institution = document.getElementById('p-inst-edit')?.value.trim() || '';
    DB.users.updateCurrentUser(user);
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
      if (user) { DB.users.save(user); DB.users.setCurrentUser(user); }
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

(function() {
  const savedTheme = localStorage.getItem('vetassist_theme');
  if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);
})();
