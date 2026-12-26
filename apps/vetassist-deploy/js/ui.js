/* ===================================================
   VetAssist Pro v2.0 – UI Utilities & Command Palette
   =================================================== */

const UI = {
  showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const icons = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i data-lucide="${icons[type] || 'info'}"></i><span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons({ nodes: [toast] });
    if (typeof PWA !== 'undefined') {
      PWA.haptic(type === 'error' ? 'warning' : type === 'success' ? 'success' : 'light');
    }
    setTimeout(() => {
      toast.style.animation = 'toastIn 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  openModal(title, bodyHTML, footerHTML = '', size = '') {
    const modal = document.getElementById('generic-modal');
    const box = document.getElementById('modal-box');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');
    const headerEl = document.getElementById('modal-header');
    document.getElementById('modal-title').textContent = title;
    bodyEl.innerHTML = bodyHTML;
    footerEl.innerHTML = footerHTML;
    bodyEl.scrollTop = 0;
    box.className = `modal-box ${size}`;
    modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') {
      lucide.createIcons({ nodes: [headerEl, bodyEl, footerEl].filter(Boolean) });
    }
  },

  closeModal() {
    document.getElementById('generic-modal')?.classList.add('hidden');
    const body = document.getElementById('modal-body');
    const footer = document.getElementById('modal-footer');
    if (body) body.innerHTML = '';
    if (footer) footer.innerHTML = '';
  },

  confirm(title, message, onConfirm, confirmText = 'Onayla', confirmClass = 'btn-danger') {
    const body = `<p style="color:var(--text-secondary);line-height:1.6;">${message}</p>`;
    const footer = `<button class="btn btn-ghost" onclick="closeModal()">İptal</button><button class="btn ${confirmClass}" onclick="UI._confirmAction()">${confirmText}</button>`;
    this._confirmCallback = onConfirm;
    this.openModal(title, body, footer);
  },

  _confirmAction() {
    if (this._confirmCallback) {
      this._confirmCallback();
      this._confirmCallback = null;
    }
    this.closeModal();
  },

  setLoading(container, loading) {
    if (loading) {
      container.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;padding:4rem;flex-direction:column;gap:1rem;"><div class="spinner"></div><p style="color:var(--text-muted);font-size:0.85rem;">Yükleniyor...</p></div>`;
    }
  },

  emptyState(icon, title, desc, actionHTML = '') {
    return `<div class="empty-state"><div class="empty-icon"><i data-lucide="${icon}"></i></div><h3 class="empty-title">${title}</h3><p class="empty-desc">${desc}</p>${actionHTML}</div>`;
  },

  formatDate(dateStr, opts = {}) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (isNaN(date)) return '—';
    return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', ...opts });
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (isNaN(date)) return '—';
    return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' })
      + ' ' + date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  },

  relativeTime(dateStr) {
    if (!dateStr) return '—';
    const diff = Date.now() - new Date(dateStr).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} saat önce`;
    if (days < 7) return `${days} gün önce`;
    return this.formatDate(dateStr);
  },

  calcAge(birthDate) {
    if (!birthDate) return '—';
    const birth = new Date(birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    const years = Math.floor(months / 12);
    const rem = months % 12;
    if (years <= 0) return `${Math.max(1, rem)} aylık`;
    if (rem === 0) return `${years} yaş`;
    return `${years} yaş ${rem} ay`;
  },

  speciesEmoji(species) {
    const map = {
      'Köpek': '🐕', 'Kedi': '🐈', 'At': '🐎', 'Sığır': '🐄',
      'Koyun': '🐑', 'Keçi': '🐐', 'Kanatlı': '🐓', 'Tavşan': '🐇',
      'Kuş': '🦜', 'Hamster': '🐹', 'Balık': '🐠', 'Sürüngen': '🦎', 'Diğer': '🐾'
    };
    return map[species] || '🐾';
  },

  speciesBgColor(species) {
    const map = {
      'Köpek': 'background: linear-gradient(135deg, #fef3c7, #fde68a);',
      'Kedi': 'background: linear-gradient(135deg, #ede9fe, #ddd6fe);',
      'At': 'background: linear-gradient(135deg, #d1fae5, #a7f3d0);',
      'Sığır': 'background: linear-gradient(135deg, #fee2e2, #fecaca);',
      'Tavşan': 'background: linear-gradient(135deg, #fce7f3, #fbcfe8);',
      'Kuş': 'background: linear-gradient(135deg, #cffafe, #a5f3fc);',
    };
    return map[species] || 'background: linear-gradient(135deg, #f0f9ff, #e0f2fe);';
  },

  statusBadge(status) {
    const map = {
      'open': { class: 'warning', label: 'Açık' },
      'closed': { class: 'muted', label: 'Kapalı' },
      'confirmed': { class: 'success', label: 'Onaylı' },
      'pending': { class: 'warning', label: 'Bekliyor' },
      'cancelled': { class: 'danger', label: 'İptal' },
      'completed': { class: 'success', label: 'Tamamlandı' },
    };
    const s = map[status] || { class: 'muted', label: status || '—' };
    return `<span class="badge-tag ${s.class}">${s.label}</span>`;
  },

  highlight(text, query) {
    if (!query || !text) return text || '';
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark style="background:var(--accent);color:#fff;border-radius:2px;padding:0 2px;">$1</mark>');
  },

  refreshIcons(container) {
    if (typeof lucide === 'undefined') return;
    if (container) lucide.createIcons({ nodes: [container] });
    else lucide.createIcons();
  },

  updateReminderBadge() {
    const user = DB.users.getCurrentUser();
    if (!user) return;
    const pending = DB.reminders.getPending(user.id);
    const badge = document.getElementById('reminder-badge');
    if (badge) {
      if (pending.length > 0) {
        badge.textContent = pending.length;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }
  },

  toggleAccordion(trigger) {
    const isOpen = trigger.classList.contains('open');
    trigger.classList.toggle('open', !isOpen);
    trigger.nextElementSibling?.classList.toggle('open', !isOpen);
  },

  toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = !isDark;
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
    localStorage.setItem('vetassist_theme', next ? 'dark' : 'light');
    const profToggle = document.getElementById('dark-mode-toggle');
    if (profToggle) profToggle.checked = next;
    this.syncThemeIcon();
    if (typeof PWA !== 'undefined') PWA.syncThemeColor();
    if (App.currentPage === 'dashboard' && typeof Dashboard !== 'undefined') {
      Dashboard.render(document.getElementById('page-content'));
    }
  },

  syncThemeIcon() {
    const btn = document.getElementById('topbar-theme-btn');
    if (!btn) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    this.refreshIcons(btn);
    if (typeof PWA !== 'undefined') PWA.syncThemeColor();
  },

  startDictation(targetId, btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this.showToast('Tarayıcınız sesli dikteyi desteklemiyor (Chrome/Edge önerilir)', 'warning');
      return;
    }
    if (this._activeRec) {
      try { this._activeRec.stop(); } catch {}
      this._activeRec = null;
      return;
    }
    const target = document.getElementById(targetId);
    if (!target) return;
    const rec = new SR();
    rec.lang = 'tr-TR';
    rec.interimResults = false;
    rec.continuous = false;
    this._activeRec = rec;
    if (btn) {
      btn.classList.add('recording');
      btn.innerHTML = `<i data-lucide="mic-off"></i>Dinleniyor...`;
      this.refreshIcons(btn);
    }
    rec.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript || '';
      if (text) {
        target.value = target.value ? `${target.value} ${text}` : text;
        target.dispatchEvent(new Event('input'));
        this.showToast('Sesli metin eklendi', 'success', 1600);
      }
    };
    rec.onerror = () => this.showToast('Mikrofon erişimi veya ses algılama hatası', 'warning');
    rec.onend = () => {
      this._activeRec = null;
      if (btn) {
        btn.classList.remove('recording');
        btn.innerHTML = `<i data-lucide="mic"></i>Sesle Yaz`;
        this.refreshIcons(btn);
      }
    };
    try { rec.start(); } catch { this._activeRec = null; }
  },

  initNetworkStatus() {
    const update = () => {
      const el = document.getElementById('net-status-pill');
      if (!el) return;
      const online = navigator.onLine;
      el.className = `net-status-pill ${online ? 'online' : 'offline'}`;
      el.innerHTML = `<span class="net-dot"></span><span>${online ? 'Çevrimiçi' : 'Çevrimdışı PWA'}</span>`;
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
  }
};

/* ---------- Spotlight Command Palette (⌘K / Ctrl+K) ---------- */
const CommandPalette = {
  items: [],
  activeIdx: 0,

  isOpen() {
    const m = document.getElementById('global-search-modal');
    return m && !m.classList.contains('hidden');
  },

  open() {
    const modal = document.getElementById('global-search-modal');
    const input = document.getElementById('cmd-palette-input');
    if (!modal || !input) return;
    modal.classList.remove('hidden');
    input.value = '';
    this.render('');
    setTimeout(() => input.focus(), 40);
  },

  close() {
    document.getElementById('global-search-modal')?.classList.add('hidden');
  },

  getCommands() {
    const role = DB.users.getCurrentUser()?.role || 'vet';
    return [
      { group: 'Hızlı Komutlar', icon: '🏥', title: 'Yatış & Yoğun Bakım (ICU) Akış Tahtası', sub: '24 saatlik kafes tedavi çizelgesi ve vital izlem', action: () => navigateTo('icu-board') },
      { group: 'Hızlı Komutlar', icon: '🫀', title: 'Klinik Muayene & Kalp Sesleri Atlası', sub: 'Anatomi haritası, Web Audio oskültasyon, mukoza & ağrı', action: () => navigateTo('body-map') },
      { group: 'Hızlı Komutlar', icon: '📈', title: 'Canlı EKG Ritim Monitörü', sub: '6 gerçek zamanlı ritim simülasyonu ve acil müdahale', action: () => navigateTo('emergency', { tab: 'ecg' }) },
      { group: 'Hızlı Komutlar', icon: '🧪', title: 'Kan Gazı & Asit-Baz Analizörü', sub: 'pH, pCO₂, HCO₃⁻ ve Anyon Açığı yorumu', action: () => navigateTo('lab-info', { tab: 'bloodgas' }) },
      { group: 'Hızlı Komutlar', icon: '🚨', title: 'Acil Triyaj & CPR Merkezi', sub: 'Crash Cart, RECOVER metronomu, toksikoloji', action: () => navigateTo('emergency') },
      { group: 'Hızlı Komutlar', icon: '🧬', title: 'Diferansiyel Tanı Motoru', sub: 'Belirti seç, ayırıcı tanı listesi al', action: () => navigateTo('symptom-checker') },
      { group: 'Hızlı Komutlar', icon: '🔬', title: 'Canlı Lab Analizörü', sub: 'Referans sapma barları & klinik yorum', action: () => navigateTo('lab-info', { tab: 'analyzer' }) },
      { group: 'Hızlı Komutlar', icon: '🛡️', title: 'İlaç Etkileşim Kontrolcüsü', sub: 'Tür kontrendikasyonu ve çoklu ilaç kontrolü', action: () => navigateTo('drug-bank', { tab: 'interactions' }) },
      { group: 'Hızlı Komutlar', icon: '🧮', title: 'Klinik Hesaplayıcı (9 Araç)', sub: 'Doz, sıvı, CRI, transfüzyon, enerji', action: () => navigateTo('calculator') },
      { group: 'Hızlı Komutlar', icon: '➕', title: 'Yeni Hasta Kaydet', sub: 'Hasta ve sahip ekleme penceresini aç', action: () => { navigateTo('patients'); setTimeout(() => Patients.showAddModal(), 60); } },
      { group: 'Hızlı Komutlar', icon: '🌓', title: 'Karanlık / Aydınlık Mod Değiştir', sub: 'Uygulama temasını anında değiştir', action: () => UI.toggleTheme() },
      { group: 'Hızlı Komutlar', icon: '🔄', title: role === 'vet' ? 'Akademi (Öğrenci) Moduna Geç' : 'Klinik (Hekim) Moduna Geç', sub: 'Çalışma alanını değiştir', action: () => App.switchWorkspaceRole(role === 'vet' ? 'student' : 'vet') },
    ];
  },

  render(query) {
    const q = (query || '').trim().toLowerCase();
    const resEl = document.getElementById('cmd-palette-results');
    if (!resEl) return;

    let items = [];
    const commands = this.getCommands();

    if (!q) {
      items = commands;
    } else {
      items.push(...commands.filter(c => c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q)));
      DB.patients.search(q).slice(0, 4).forEach(p => items.push({
        group: 'Hastalar', icon: UI.speciesEmoji(p.species), title: p.name, sub: `${p.species} · ${p.breed || '—'} · ${p.weight || '—'} kg`,
        action: () => navigateTo('patient-detail', { patientId: p.id })
      }));
      DB.cases.getAll().filter(c => c.chiefComplaint?.toLowerCase().includes(q) || c.diagnoses?.toLowerCase().includes(q)).slice(0, 4).forEach(c => items.push({
        group: 'Klinik Vakalar', icon: '📋', title: c.chiefComplaint || c.caseNo, sub: c.diagnoses || 'Açık vaka',
        action: () => navigateTo('case-detail', { caseId: c.id })
      }));
      MEDICATIONS_DB.filter(d => d.name.toLowerCase().includes(q) || d.genericName.toLowerCase().includes(q) || d.group.toLowerCase().includes(q)).slice(0, 5).forEach(d => items.push({
        group: 'İlaçlar', icon: '💊', title: d.name, sub: `${d.genericName} · ${d.group}`,
        action: () => DrugBank.showDetail(d.id)
      }));
      DISEASES_DB.filter(d => d.name.toLowerCase().includes(q) || d.system.toLowerCase().includes(q)).slice(0, 4).forEach(d => items.push({
        group: 'Hastalıklar', icon: '🦠', title: d.name, sub: d.system,
        action: () => DiseaseBank.showDetail(d.id)
      }));
      LAB_PARAMS_DB.filter(l => l.name.toLowerCase().includes(q) || l.fullName.toLowerCase().includes(q)).slice(0, 4).forEach(l => items.push({
        group: 'Lab Parametreleri', icon: '🧪', title: l.name, sub: l.fullName,
        action: () => LabInfo.showDetail(l.id)
      }));
    }

    this.items = items;
    this.activeIdx = 0;

    if (items.length === 0) {
      resEl.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--text-muted);font-size:13px;">"${query}" için sonuç bulunamadı.</div>`;
      return;
    }

    let html = '';
    let lastGroup = '';
    items.forEach((it, idx) => {
      if (it.group !== lastGroup) {
        html += `<div class="cmd-group-title">${it.group}</div>`;
        lastGroup = it.group;
      }
      html += `
        <div class="cmd-item ${idx === 0 ? 'active' : ''}" data-idx="${idx}" onclick="CommandPalette.run(${idx})">
          <div class="cmd-item-icon">${it.icon}</div>
          <div class="cmd-item-body">
            <div class="cmd-item-title">${UI.highlight(it.title, query)}</div>
            <div class="cmd-item-sub">${it.sub}</div>
          </div>
          <span class="cmd-kbd">↵</span>
        </div>
      `;
    });
    resEl.innerHTML = html;
  },

  move(delta) {
    if (this.items.length === 0) return;
    this.activeIdx = (this.activeIdx + delta + this.items.length) % this.items.length;
    document.querySelectorAll('#cmd-palette-results .cmd-item').forEach((el, idx) => {
      el.classList.toggle('active', idx === this.activeIdx);
      if (idx === this.activeIdx) el.scrollIntoView({ block: 'nearest' });
    });
  },

  run(idx) {
    const item = this.items[idx !== undefined ? idx : this.activeIdx];
    this.close();
    if (item && typeof item.action === 'function') item.action();
  }
};

function closeModal() { UI.closeModal(); }
function openGlobalSearch() { CommandPalette.open(); }
function closeGlobalSearch() { CommandPalette.close(); }

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (CommandPalette.isOpen()) CommandPalette.close();
    else CommandPalette.open();
    return;
  }
  if (CommandPalette.isOpen()) {
    if (e.key === 'Escape') { CommandPalette.close(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); CommandPalette.move(1); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); CommandPalette.move(-1); return; }
    if (e.key === 'Enter') { e.preventDefault(); CommandPalette.run(); return; }
  }
  if (e.key === 'Escape') {
    UI.closeModal();
  }
});
