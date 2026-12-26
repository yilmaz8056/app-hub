/* ===================================================
   VetAssist Pro v2.0 – Appointments & Calendar Module
   =================================================== */

const Appointments = {
  viewDate: new Date(),
  selectedDate: new Date().toISOString().split('T')[0],
  activeTab: 'calendar',

  render(container) {
    const appointments = DB.appointments.getAll();
    const patients = DB.patients.getAll();
    const owners = DB.owners.getAll();
    const today = new Date().toISOString().split('T')[0];

    const todayAppts = appointments.filter(a => a.date === today).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const upcoming = appointments.filter(a => a.date > today && a.status !== 'cancelled').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Randevular & Takvim</h1>
          <p class="page-subtitle">Aylık takvim görünümü ve hızlı randevu yönetimi</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="Appointments.showAddModal()">
            <i data-lucide="plus"></i>Yeni Randevu
          </button>
        </div>
      </div>

      <div class="tab-bar" style="margin-bottom: var(--space-5);">
        <button class="tab-btn ${this.activeTab === 'calendar' ? 'active' : ''}" onclick="Appointments.switchTab('calendar', this)">
          <i data-lucide="calendar-days"></i>Takvim
        </button>
        <button class="tab-btn ${this.activeTab === 'today' ? 'active' : ''}" onclick="Appointments.switchTab('today', this)">
          <i data-lucide="calendar-check"></i>Bugün <span class="tab-count">${todayAppts.length}</span>
        </button>
        <button class="tab-btn ${this.activeTab === 'upcoming' ? 'active' : ''}" onclick="Appointments.switchTab('upcoming', this)">
          <i data-lucide="calendar-clock"></i>Yaklaşan <span class="tab-count">${upcoming.length}</span>
        </button>
        <button class="tab-btn ${this.activeTab === 'all' ? 'active' : ''}" onclick="Appointments.switchTab('all', this)">
          <i data-lucide="list"></i>Tümü <span class="tab-count">${appointments.length}</span>
        </button>
      </div>

      <div id="appt-tab-calendar" class="tab-panel ${this.activeTab === 'calendar' ? 'active' : ''}">
        <div class="cal-layout">
          <div class="cal-wrapper" id="cal-grid-wrap">
            ${this.renderCalendarHTML(appointments)}
          </div>
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i data-lucide="clock"></i><span id="cal-day-title">${UI.formatDate(this.selectedDate)}</span></div>
              <button class="btn btn-sm btn-primary" onclick="Appointments.showAddModal('${this.selectedDate}')">
                <i data-lucide="plus"></i>Ekle
              </button>
            </div>
            <div class="card-body" id="cal-day-list">
              ${this.renderDayListHTML(this.selectedDate, appointments, patients, owners)}
            </div>
          </div>
        </div>
      </div>

      <div id="appt-tab-today" class="tab-panel ${this.activeTab === 'today' ? 'active' : ''}">
        <div class="card"><div class="card-body">
          ${todayAppts.length === 0 ? UI.emptyState('calendar-check', 'Bugün Randevu Yok', 'Bugün için planlı randevu bulunmuyor.') : todayAppts.map(a => this.renderApptRow(a, patients, owners)).join('')}
        </div></div>
      </div>

      <div id="appt-tab-upcoming" class="tab-panel ${this.activeTab === 'upcoming' ? 'active' : ''}">
        <div class="card"><div class="card-body">
          ${upcoming.length === 0 ? UI.emptyState('calendar-clock', 'Yaklaşan Randevu Yok', 'Gelecek randevu bulunmuyor.') : upcoming.map(a => this.renderApptRow(a, patients, owners, true)).join('')}
        </div></div>
      </div>

      <div id="appt-tab-all" class="tab-panel ${this.activeTab === 'all' ? 'active' : ''}">
        <div class="card"><div class="card-body">
          ${appointments.length === 0 ? UI.emptyState('calendar', 'Henüz Randevu Yok', 'İlk randevunuzu ekleyin.') : appointments.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).map(a => this.renderApptRow(a, patients, owners, true)).join('')}
        </div></div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  switchTab(tab, btn) {
    this.activeTab = tab;
    const bar = btn.closest('.tab-bar');
    bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ['calendar', 'today', 'upcoming', 'all'].forEach(id => {
      document.getElementById('appt-tab-' + id)?.classList.toggle('active', id === tab);
    });
  },

  renderCalendarHTML(appointments) {
    const year = this.viewDate.getFullYear();
    const month = this.viewDate.getMonth();
    const monthLabel = this.viewDate.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const todayStr = new Date().toISOString().split('T')[0];

    const byDate = {};
    appointments.forEach(a => {
      if (!byDate[a.date]) byDate[a.date] = [];
      byDate[a.date].push(a);
    });

    const cells = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      cells.push({ date: d, other: true });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push({ date: new Date(year, month, i), other: false });
    }
    while (cells.length < 42) {
      const nextIdx = cells.length - (startWeekday + daysInMonth) + 1;
      cells.push({ date: new Date(year, month + 1, nextIdx), other: true });
    }

    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    return `
      <div class="cal-header">
        <div class="cal-month-title">${monthLabel}</div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-outline btn-sm" onclick="Appointments.changeMonth(-1)"><i data-lucide="chevron-left"></i></button>
          <button class="btn btn-ghost btn-sm" onclick="Appointments.goToday()">Bugün</button>
          <button class="btn btn-outline btn-sm" onclick="Appointments.changeMonth(1)"><i data-lucide="chevron-right"></i></button>
        </div>
      </div>
      <div class="cal-weekdays">
        <div>Pzt</div><div>Sal</div><div>Çar</div><div>Per</div><div>Cum</div><div>Cmt</div><div>Paz</div>
      </div>
      <div class="cal-grid">
        ${cells.map(c => {
          const ds = fmt(c.date);
          const dayAppts = byDate[ds] || [];
          const classes = [
            'cal-cell',
            c.other ? 'other-month' : '',
            ds === todayStr ? 'today' : '',
            ds === this.selectedDate ? 'selected' : ''
          ].filter(Boolean).join(' ');
          return `
            <div class="${classes}" onclick="Appointments.selectDate('${ds}')">
              <span>${c.date.getDate()}</span>
              ${dayAppts.length > 0 ? `
                <div class="cal-dots">
                  ${dayAppts.slice(0, 4).map(a => `<span class="cal-dot ${a.status || ''}"></span>`).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  changeMonth(delta) {
    this.viewDate = new Date(this.viewDate.getFullYear(), this.viewDate.getMonth() + delta, 1);
    const wrap = document.getElementById('cal-grid-wrap');
    if (wrap) {
      wrap.innerHTML = this.renderCalendarHTML(DB.appointments.getAll());
      UI.refreshIcons(wrap);
    }
  },

  goToday() {
    this.viewDate = new Date();
    this.selectedDate = new Date().toISOString().split('T')[0];
    this.render(document.getElementById('page-content'));
  },

  selectDate(dateStr) {
    this.selectedDate = dateStr;
    const appointments = DB.appointments.getAll();
    const patients = DB.patients.getAll();
    const owners = DB.owners.getAll();
    const wrap = document.getElementById('cal-grid-wrap');
    if (wrap) { wrap.innerHTML = this.renderCalendarHTML(appointments); UI.refreshIcons(wrap); }
    const title = document.getElementById('cal-day-title');
    if (title) title.textContent = UI.formatDate(dateStr);
    const list = document.getElementById('cal-day-list');
    if (list) { list.innerHTML = this.renderDayListHTML(dateStr, appointments, patients, owners); UI.refreshIcons(list); }
  },

  renderDayListHTML(dateStr, appointments, patients, owners) {
    const dayAppts = appointments.filter(a => a.date === dateStr).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    if (dayAppts.length === 0) {
      return UI.emptyState('calendar-x2', 'Randevu Yok', 'Bu gün için planlı randevu bulunmuyor.');
    }
    return dayAppts.map(a => this.renderApptRow(a, patients, owners)).join('');
  },

  renderApptRow(appt, patients, owners, showDate = false) {
    const patient = patients.find(p => p.id === appt.patientId);
    const owner = owners.find(o => o.id === appt.ownerId);
    return `
      <div style="padding:var(--space-3);border:1px solid var(--border-light);border-radius:var(--radius);margin-bottom:var(--space-3);background:var(--surface);">
        <div style="display:flex;align-items:center;gap:var(--space-3);">
          <div class="appt-time" style="min-width:52px;">
            <div class="hour mono">${(appt.time || '--:--').split(':')[0]}:${(appt.time || '00:00').split(':')[1]}</div>
            ${showDate ? `<div class="min">${UI.formatDate(appt.date).slice(0,5)}</div>` : `<div class="min">${appt.duration || 30} dk</div>`}
          </div>
          <div class="appt-divider ${appt.status === 'pending' ? 'warning' : appt.status === 'completed' ? 'success' : ''}"></div>
          <div class="appt-info" style="cursor:pointer;" onclick="navigateTo('patient-detail', {patientId: '${appt.patientId}'})">
            <div class="appt-patient">${UI.speciesEmoji(patient?.species)} ${patient?.name || 'Bilinmeyen'} <span class="badge-tag muted" style="margin-left:4px;">${appt.type || 'Muayene'}</span></div>
            <div class="appt-reason">${appt.reason || '—'} ${owner ? '· ' + owner.name : ''}</div>
          </div>
          ${UI.statusBadge(appt.status)}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px solid var(--border-light);">
          ${appt.status === 'pending' ? `<button class="btn btn-outline btn-sm" onclick="Appointments.setStatus('${appt.id}', 'confirmed')"><i data-lucide="check"></i>Onayla</button>` : ''}
          ${appt.status !== 'completed' && appt.status !== 'cancelled' ? `<button class="btn btn-success btn-sm" onclick="Appointments.setStatus('${appt.id}', 'completed')"><i data-lucide="check-check"></i>Tamamla</button>` : ''}
          <button class="btn btn-outline btn-sm" onclick="Cases.showNewCaseModal('${appt.patientId}', {chiefComplaint: '${(appt.reason || '').replace(/'/g, '')}'})"><i data-lucide="clipboard-plus"></i>Vaka Başlat</button>
          <button class="btn btn-ghost btn-sm" style="margin-left:auto;color:var(--danger);" onclick="Appointments.deleteAppt('${appt.id}')"><i data-lucide="trash-2"></i></button>
        </div>
      </div>
    `;
  },

  setStatus(id, status) {
    const appt = DB.appointments.getById(id);
    if (!appt) return;
    appt.status = status;
    DB.appointments.save(appt);
    UI.showToast('Randevu durumu güncellendi', 'success');
    this.render(document.getElementById('page-content'));
  },

  deleteAppt(id) {
    UI.confirm('Randevuyu Sil', 'Bu randevu silinecek. Emin misiniz?', () => {
      DB.appointments.delete(id);
      UI.showToast('Randevu silindi', 'success');
      this.render(document.getElementById('page-content'));
    });
  },

  showAddModal(defaultDate = null) {
    const patients = DB.patients.getAll();
    const body = `
      <form id="appointment-form" class="auth-form">
        <div class="form-group">
          <label>Hasta *</label>
          <select id="appt-patient" required>
            <option value="">Hasta seçin</option>
            ${patients.map(p => `<option value="${p.id}">${UI.speciesEmoji(p.species)} ${p.name} (${p.species})</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Tarih *</label>
            <input type="date" id="appt-date" required value="${defaultDate || this.selectedDate || new Date().toISOString().split('T')[0]}"/>
          </div>
          <div class="form-group">
            <label>Saat *</label>
            <input type="time" id="appt-time" required value="10:00"/>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Randevu Tipi</label>
            <select id="appt-type">
              <option>Muayene</option>
              <option>Kontrol</option>
              <option>Aşı</option>
              <option>Cerrahi</option>
              <option>Acil</option>
            </select>
          </div>
          <div class="form-group">
            <label>Süre (dk)</label>
            <select id="appt-duration">
              <option value="20">20 dk</option>
              <option value="30" selected>30 dk</option>
              <option value="45">45 dk</option>
              <option value="60">60 dk</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Geliş Nedeni *</label>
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
      <button class="btn btn-primary" onclick="Appointments.save()">
        <i data-lucide="save"></i>Kaydet
      </button>
    `);
  },

  save() {
    const patientId = document.getElementById('appt-patient')?.value;
    const date = document.getElementById('appt-date')?.value;
    const time = document.getElementById('appt-time')?.value;
    const reason = document.getElementById('appt-reason')?.value.trim();
    const status = document.getElementById('appt-status')?.value || 'confirmed';
    const type = document.getElementById('appt-type')?.value || 'Muayene';
    const duration = parseInt(document.getElementById('appt-duration')?.value || '30');

    if (!patientId || !date || !time || !reason) {
      UI.showToast('Lütfen zorunlu alanları doldurun', 'error');
      return;
    }
    const patient = DB.patients.getById(patientId);
    DB.appointments.save({
      id: DB.generateId(),
      patientId, ownerId: patient?.ownerId,
      date, time, reason, status, type, duration, notes: ''
    });
    this.selectedDate = date;
    UI.closeModal();
    UI.showToast('Randevu kaydedildi', 'success');
    navigateTo('appointments');
  }
};
