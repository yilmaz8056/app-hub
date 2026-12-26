/* ===================================================
   VetAssist Pro v2.0 – Patients Module
   Includes BCS Scale, Weight Chart, Lab Gauges & Auto-Reminder
   =================================================== */

const Patients = {
  _weightChart: null,

  destroyChart() {
    if (this._weightChart) {
      try { this._weightChart.destroy(); } catch {}
      this._weightChart = null;
    }
  },

  render(container, params = {}) {
    this.destroyChart();
    const patients = DB.patients.getAll();
    const owners = DB.owners.getAll();

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Hastalar</h1>
          <p class="page-subtitle">${patients.length} kayıtlı hasta</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="Patients.showAddModal()">
            <i data-lucide="user-plus"></i>Yeni Hasta
          </button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <i data-lucide="search"></i>
          <input type="text" id="patient-search" placeholder="Hasta adı, tür, ırk veya mikroçip ara..." oninput="Patients.filterList(this.value)" />
        </div>
        <select class="filter-select" id="species-filter" onchange="Patients.filterList(document.getElementById('patient-search').value)">
          <option value="">Tüm Türler</option>
          <option>Köpek</option><option>Kedi</option><option>At</option>
          <option>Sığır</option><option>Koyun</option><option>Keçi</option>
          <option>Tavşan</option><option>Kuş</option><option>Diğer</option>
        </select>
      </div>

      <div id="patients-list" class="patients-grid">
        ${this.renderPatientCards(patients, owners)}
      </div>
    `;
    UI.refreshIcons(container);
  },

  renderPatientCards(patients, owners) {
    if (patients.length === 0) {
      return UI.emptyState('heart-pulse', 'Henüz Hasta Yok',
        'İlk hastanızı ekleyerek başlayın.',
        '<button class="btn btn-primary" onclick="Patients.showAddModal()"><i data-lucide="user-plus"></i>Yeni Hasta Ekle</button>');
    }

    return patients.map(p => {
      const owner = owners.find(o => o.id === p.ownerId);
      const cases = DB.cases.getByPatient(p.id);
      return `
        <div class="patient-card" onclick="navigateTo('patient-detail', {patientId: '${p.id}'})">
          <div class="patient-avatar" style="${UI.speciesBgColor(p.species)}">
            ${UI.speciesEmoji(p.species)}
          </div>
          <div class="patient-info">
            <div class="patient-name">${p.name}</div>
            <div class="patient-species">${p.species} · ${p.breed || '—'} · ${UI.calcAge(p.birthDate)}</div>
            <div style="margin-top: var(--space-2); display: flex; gap: var(--space-2); flex-wrap: wrap;">
              ${p.allergies && p.allergies !== 'Yok' ? `<span class="badge-tag danger"><i data-lucide="alert-triangle"></i>Alerji</span>` : ''}
              ${p.chronicDiseases && p.chronicDiseases !== 'Yok' ? `<span class="badge-tag warning">Kronik</span>` : ''}
              ${p.bcs ? `<span class="badge-tag accent">BCS ${p.bcs}/9</span>` : ''}
              ${cases.length > 0 ? `<span class="badge-tag muted">${cases.length} Vaka</span>` : ''}
            </div>
          </div>
          <div class="patient-meta">
            <span class="mono" style="font-weight:700;">${p.weight ? p.weight + ' kg' : '—'}</span>
            <span style="margin-top: 4px;">${owner?.name || '—'}</span>
            <span>${UI.formatDate(p.createdAt)}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  filterList(query) {
    const speciesFilter = document.getElementById('species-filter')?.value;
    let results = query ? DB.patients.search(query) : DB.patients.getAll();
    if (speciesFilter) {
      results = results.filter(p => p.species === speciesFilter);
    }
    const owners = DB.owners.getAll();
    const list = document.getElementById('patients-list');
    if (list) {
      list.innerHTML = this.renderPatientCards(results, owners);
      UI.refreshIcons(list);
    }
  },

  renderBcsScale(bcs) {
    const score = Math.min(9, Math.max(1, parseInt(bcs) || 5));
    const labels = { 1: 'Kaşektik', 2: 'Çok Zayıf', 3: 'Zayıf', 4: 'İdeal (Hafif)', 5: 'İdeal', 6: 'Hafif Kilolu', 7: 'Kilolu', 8: 'Obez', 9: 'İleri Obez' };
    const cls = score <= 3 ? 'thin' : score <= 5 ? 'ideal' : score <= 7 ? 'heavy' : 'obese';
    return `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:11px;margin-top:2px;">
          <span class="mono font-bold">${score}/9</span>
          <span style="color:var(--text-secondary);">${labels[score]}</span>
        </div>
        <div class="bcs-scale">
          ${Array.from({ length: 9 }, (_, i) => `<div class="bcs-seg ${i < score ? 'active ' + cls : ''}"></div>`).join('')}
        </div>
      </div>
    `;
  },

  renderDetail(container, params = {}) {
    this.destroyChart();
    const patient = DB.patients.getById(params.patientId);
    if (!patient) {
      container.innerHTML = UI.emptyState('alert-circle', 'Hasta Bulunamadı', 'Bu hasta kaydı mevcut değil.');
      return;
    }

    const owner = DB.owners.getById(patient.ownerId);
    const cases = DB.cases.getByPatient(patient.id);
    const vaccinations = DB.vaccinations.getByPatient(patient.id);
    const labResults = DB.labResults.getByPatient(patient.id);
    const weights = DB.weightHistory.getByPatient(patient.id);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left" style="flex-direction: row; align-items: center; gap: var(--space-3);">
          <button class="btn btn-ghost btn-icon" onclick="navigateTo('patients')" title="Geri">
            <i data-lucide="arrow-left"></i>
          </button>
          <div>
            <h1 class="page-title">${patient.name}</h1>
            <p class="page-subtitle">${patient.species} · ${patient.breed || '—'}</p>
          </div>
        </div>
        <div class="page-header-right" style="flex-wrap:wrap;">
          <button class="btn btn-danger btn-sm" onclick="navigateTo('emergency', {patientId: '${patient.id}'})">
            <i data-lucide="siren"></i>Acil Kart
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('calculator', {patientId: '${patient.id}'})">
            <i data-lucide="calculator"></i>Doz Hesapla
          </button>
          <button class="btn btn-outline btn-sm" onclick="Patients.showEditModal('${patient.id}')">
            <i data-lucide="edit"></i>Düzenle
          </button>
          <button class="btn btn-primary btn-sm" onclick="Cases.showNewCaseModal('${patient.id}')">
            <i data-lucide="clipboard-plus"></i>Yeni Vaka
          </button>
        </div>
      </div>

      <div class="patient-detail-layout">
        <!-- Profile Card -->
        <div>
          <div class="patient-profile-card" style="margin-bottom: var(--space-4);">
            <div class="patient-profile-header">
              <div class="patient-species-icon">${UI.speciesEmoji(patient.species)}</div>
              <div class="patient-profile-name">${patient.name}</div>
              <div class="patient-profile-breed">${patient.breed || '—'} · ${patient.gender || '—'}</div>
            </div>
            <div class="patient-profile-body">
              <div class="info-grid" style="grid-template-columns: 1fr 1fr;">
                <div class="info-item">
                  <span class="info-label">Yaş</span>
                  <span class="info-value">${UI.calcAge(patient.birthDate)}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Doğum Tarihi</span>
                  <span class="info-value">${UI.formatDate(patient.birthDate)}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Kilo</span>
                  <span class="info-value mono">${patient.weight ? patient.weight + ' kg' : '—'}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Cinsiyet</span>
                  <span class="info-value">${patient.gender || '—'}</span>
                </div>
              </div>
              <div class="info-item" style="margin-top: var(--space-4);">
                <span class="info-label">Vücut Kondisyon Skoru (BCS)</span>
                ${this.renderBcsScale(patient.bcs || 5)}
              </div>
              ${patient.microchip ? `
                <div class="info-item" style="margin-top: var(--space-4);">
                  <span class="info-label">Mikroçip No</span>
                  <span class="info-value mono" style="font-size: 12px;">${patient.microchip}</span>
                </div>` : ''}
            </div>
          </div>

          <!-- Owner Card -->
          ${owner ? `
            <div class="card" style="margin-bottom: var(--space-4);">
              <div class="card-header"><div class="card-title"><i data-lucide="user"></i>Sahip Bilgileri</div></div>
              <div class="card-body">
                <div class="info-grid" style="grid-template-columns: 1fr;">
                  <div class="info-item"><span class="info-label">Ad Soyad</span><span class="info-value">${owner.name}</span></div>
                  <div class="info-item"><span class="info-label">Telefon</span><span class="info-value"><a href="tel:${owner.phone}">${owner.phone}</a></span></div>
                  ${owner.email ? `<div class="info-item"><span class="info-label">E-posta</span><span class="info-value">${owner.email}</span></div>` : ''}
                  ${owner.address ? `<div class="info-item"><span class="info-label">Adres</span><span class="info-value">${owner.address}</span></div>` : ''}
                </div>
              </div>
            </div>
          ` : ''}

          <!-- Medical Alerts -->
          ${(patient.allergies && patient.allergies !== 'Yok') || (patient.chronicDiseases && patient.chronicDiseases !== 'Yok') || (patient.currentMeds && patient.currentMeds !== 'Yok') ? `
            <div class="card">
              <div class="card-header"><div class="card-title"><i data-lucide="alert-triangle"></i>Tıbbi Uyarılar</div></div>
              <div class="card-body">
                ${patient.allergies && patient.allergies !== 'Yok' ? `
                  <div class="alert-box danger" style="margin: 0 0 var(--space-3);">
                    <i data-lucide="alert-triangle"></i>
                    <div><strong>Alerji:</strong> ${patient.allergies}</div>
                  </div>` : ''}
                ${patient.chronicDiseases && patient.chronicDiseases !== 'Yok' ? `
                  <div class="alert-box warning" style="margin: 0 0 var(--space-3);">
                    <i data-lucide="activity"></i>
                    <div><strong>Kronik Hastalık:</strong> ${patient.chronicDiseases}</div>
                  </div>` : ''}
                ${patient.currentMeds && patient.currentMeds !== 'Yok' ? `
                  <div class="alert-box info" style="margin: 0;">
                    <i data-lucide="pill"></i>
                    <div><strong>Kullandığı İlaçlar:</strong> ${patient.currentMeds}</div>
                  </div>` : ''}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Right Column: Tabs -->
        <div>
          <div class="tab-bar">
            <button class="tab-btn active" onclick="switchTab(this, 'pt-timeline')">
              <i data-lucide="clock"></i>Zaman Çizelgesi
            </button>
            <button class="tab-btn" onclick="switchTab(this, 'pt-weight'); Patients.initWeightChart('${patient.id}')">
              <i data-lucide="trending-up"></i>Kilo (${weights.length})
            </button>
            <button class="tab-btn" onclick="switchTab(this, 'pt-cases')">
              <i data-lucide="clipboard-list"></i>Vakalar <span class="tab-count">${cases.length}</span>
            </button>
            <button class="tab-btn" onclick="switchTab(this, 'pt-vaccines')">
              <i data-lucide="syringe"></i>Aşılar <span class="tab-count">${vaccinations.length}</span>
            </button>
            <button class="tab-btn" onclick="switchTab(this, 'pt-labs')">
              <i data-lucide="flask-conical"></i>Lab <span class="tab-count">${labResults.length}</span>
            </button>
          </div>

          <!-- Timeline -->
          <div id="pt-timeline" class="tab-panel active">
            ${this.renderTimeline(patient, cases, vaccinations, labResults)}
          </div>

          <!-- Weight Tracking -->
          <div id="pt-weight" class="tab-panel">
            <div class="card">
              <div class="card-header">
                <div class="card-title"><i data-lucide="scale"></i>Kilo Takip Grafiği</div>
                <button class="btn btn-primary btn-sm" onclick="Patients.showAddWeightModal('${patient.id}')">
                  <i data-lucide="plus"></i>Kilo Kaydet
                </button>
              </div>
              <div class="card-body">
                ${weights.length === 0 ? UI.emptyState('scale', 'Kilo Geçmişi Yok', 'İlk tartım kaydını ekleyerek trend grafiğini başlatın.') : `
                  <div class="chart-card-canvas tall" style="margin-bottom:var(--space-4);">
                    <canvas id="patient-weight-chart"></canvas>
                  </div>
                  <div class="item-list">
                    ${weights.slice().reverse().map(w => `
                      <div class="list-item">
                        <div class="list-item-icon" style="background:var(--accent-ghost);color:var(--accent);"><i data-lucide="scale"></i></div>
                        <div class="list-item-body">
                          <div class="list-item-title mono">${w.weight} kg</div>
                          <div class="list-item-sub">${UI.formatDate(w.date)} ${w.note ? '· ' + w.note : ''}</div>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                `}
              </div>
            </div>
          </div>

          <!-- Cases -->
          <div id="pt-cases" class="tab-panel">
            <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-4);">
              <button class="btn btn-primary btn-sm" onclick="Cases.showNewCaseModal('${patient.id}')">
                <i data-lucide="plus"></i>Yeni Vaka
              </button>
            </div>
            ${cases.length === 0 ? UI.emptyState('clipboard-list', 'Vaka Yok', 'Bu hasta için henüz vaka kaydı bulunmuyor.') : `
              <div style="display: flex; flex-direction: column; gap: var(--space-3);">
                ${cases.map(c => `
                  <div class="case-card" onclick="navigateTo('case-detail', {caseId: '${c.id}'})">
                    <div class="case-card-header">
                      <div>
                        <div class="case-id">Vaka #${c.caseNo || c.id.slice(-6).toUpperCase()}</div>
                        <div class="case-title">${c.chiefComplaint || '—'}</div>
                      </div>
                      ${UI.statusBadge(c.status || 'open')}
                    </div>
                    <div style="font-size: var(--font-size-sm); color: var(--text-secondary);">${c.diagnoses || 'Tanı belirlenmedi'}</div>
                    <div class="case-meta">
                      <span class="badge-tag muted"><i data-lucide="calendar"></i>${UI.formatDate(c.createdAt)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Vaccinations -->
          <div id="pt-vaccines" class="tab-panel">
            <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-4);">
              <button class="btn btn-primary btn-sm" onclick="Patients.showAddVaccineModal('${patient.id}')">
                <i data-lucide="plus"></i>Aşı Ekle
              </button>
            </div>
            ${vaccinations.length === 0 ? UI.emptyState('syringe', 'Aşı Kaydı Yok', 'Henüz aşı kaydı eklenmemiş.') : `
              <div class="item-list">
                ${vaccinations.map(v => `
                  <div class="list-item">
                    <div class="list-item-icon" style="background: var(--success-ghost); color: var(--success);"><i data-lucide="syringe"></i></div>
                    <div class="list-item-body">
                      <div class="list-item-title">${v.vaccine}</div>
                      <div class="list-item-sub">Uygulama: ${UI.formatDate(v.date)} · Hekim: ${v.veterinarian || '—'} ${v.batchNo ? '· Lot: ' + v.batchNo : ''}</div>
                    </div>
                    <div class="list-item-meta">
                      <span style="color: var(--warning); font-weight: 600; font-size: var(--font-size-xs);">Sonraki: ${UI.formatDate(v.nextDate)}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <!-- Lab Results -->
          <div id="pt-labs" class="tab-panel">
            <div style="display: flex; justify-content: flex-end; gap: 8px; margin-bottom: var(--space-4); flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" onclick="navigateTo('lab-info', {tab: 'analyzer', patientId: '${patient.id}'})">
                <i data-lucide="microscope"></i>Canlı Lab Analizör
              </button>
              <button class="btn btn-primary btn-sm" onclick="Patients.showAddLabModal('${patient.id}')">
                <i data-lucide="plus"></i>Hızlı Lab Ekle
              </button>
            </div>
            ${labResults.length === 0 ? UI.emptyState('flask-conical', 'Lab Sonucu Yok', 'Henüz laboratuvar sonucu eklenmemiş.') : `
              <div class="item-list">
                ${labResults.map(r => `
                  <div class="list-item" onclick="Patients.showLabDetail('${r.id}')">
                    <div class="list-item-icon" style="background: var(--info-ghost); color: var(--info);"><i data-lucide="flask-conical"></i></div>
                    <div class="list-item-body">
                      <div class="list-item-title">${r.type || 'Lab Sonucu'}</div>
                      <div class="list-item-sub">${UI.formatDate(r.date)} · ${Object.keys(r.params || {}).length} parametre</div>
                    </div>
                    <span class="badge-tag accent">İncele</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  initWeightChart(patientId) {
    setTimeout(() => {
      if (typeof Chart === 'undefined') return;
      const canvas = document.getElementById('patient-weight-chart');
      if (!canvas) return;
      this.destroyChart();
      const weights = DB.weightHistory.getByPatient(patientId);
      if (weights.length === 0) return;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const textColor = isDark ? '#94a3b8' : '#5a6478';
      const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(26,58,92,0.08)';
      this._weightChart = new Chart(canvas, {
        type: 'line',
        data: {
          labels: weights.map(w => UI.formatDate(w.date)),
          datasets: [{
            label: 'Ağırlık (kg)',
            data: weights.map(w => w.weight),
            borderColor: '#0e7c7b',
            backgroundColor: 'rgba(14, 124, 123, 0.16)',
            tension: 0.35,
            fill: true,
            pointRadius: 5,
            pointBackgroundColor: '#0e7c7b'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: textColor }, grid: { display: false } },
            y: { ticks: { color: textColor }, grid: { color: gridColor } }
          }
        }
      });
    }, 60);
  },

  showAddWeightModal(patientId) {
    const p = DB.patients.getById(patientId);
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-row">
          <div class="form-group">
            <label>Tarih *</label>
            <input type="date" id="wh-date" value="${new Date().toISOString().split('T')[0]}" required />
          </div>
          <div class="form-group">
            <label>Kilo (kg) *</label>
            <input type="number" id="wh-weight" class="mono" step="0.05" min="0.01" value="${p?.weight || ''}" required />
          </div>
        </div>
        <div class="form-group">
          <label>Not</label>
          <input type="text" id="wh-note" placeholder="Örn: Diyet sonrası kontrol" />
        </div>
      </form>
    `;
    UI.openModal('Kilo Kaydı Ekle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Patients.saveWeight('${patientId}')"><i data-lucide="save"></i>Kaydet</button>
    `);
  },

  saveWeight(patientId) {
    const date = document.getElementById('wh-date')?.value;
    const weight = parseFloat(document.getElementById('wh-weight')?.value);
    const note = document.getElementById('wh-note')?.value.trim() || '';
    if (!date || isNaN(weight) || weight <= 0) {
      UI.showToast('Geçerli tarih ve kilo girin', 'error'); return;
    }
    DB.weightHistory.save({ patientId, date, weight, note });
    const p = DB.patients.getById(patientId);
    if (p) DB.patients.save({ ...p, weight });
    UI.closeModal();
    UI.showToast('Kilo kaydı eklendi ve güncellendi', 'success');
    navigateTo('patient-detail', { patientId });
  },

  showAddLabModal(patientId) {
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-row">
          <div class="form-group">
            <label>Panel Adı *</label>
            <input type="text" id="lr-type" value="Hematoloji + Biyokimya Paneli" required />
          </div>
          <div class="form-group">
            <label>Tarih *</label>
            <input type="date" id="lr-date" value="${new Date().toISOString().split('T')[0]}" required />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-3);">
          <div class="form-group"><label>WBC (×10³/µL)</label><input type="number" step="0.1" id="lr-WBC" /></div>
          <div class="form-group"><label>HCT (%)</label><input type="number" step="0.1" id="lr-HCT" /></div>
          <div class="form-group"><label>PLT (×10³/µL)</label><input type="number" step="1" id="lr-PLT" /></div>
          <div class="form-group"><label>ALT (U/L)</label><input type="number" step="1" id="lr-ALT" /></div>
          <div class="form-group"><label>BUN (mg/dL)</label><input type="number" step="0.1" id="lr-BUN" /></div>
          <div class="form-group"><label>Kreatinin (mg/dL)</label><input type="number" step="0.01" id="lr-Kreatinin" /></div>
          <div class="form-group"><label>Glukoz (mg/dL)</label><input type="number" step="1" id="lr-Glukoz" /></div>
          <div class="form-group"><label>Fosfor (mg/dL)</label><input type="number" step="0.1" id="lr-Fosfor" /></div>
          <div class="form-group"><label>Potasyum (K+)</label><input type="number" step="0.1" id="lr-K" /></div>
        </div>
        <div class="form-group">
          <label>Hekim Notu</label>
          <input type="text" id="lr-notes" placeholder="Örn: Kontrol önerildi..." />
        </div>
      </form>
    `;
    UI.openModal('Laboratuvar Sonucu Ekle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Patients.saveLabResult('${patientId}')"><i data-lucide="save"></i>Kaydet</button>
    `, 'modal-lg');
  },

  saveLabResult(patientId) {
    const p = DB.patients.getById(patientId);
    const type = document.getElementById('lr-type')?.value.trim() || 'Lab Sonucu';
    const date = document.getElementById('lr-date')?.value;
    const notes = document.getElementById('lr-notes')?.value.trim() || '';
    const map = {
      'lr-WBC': 'WBC', 'lr-HCT': 'HCT', 'lr-PLT': 'PLT', 'lr-ALT': 'ALT',
      'lr-BUN': 'BUN', 'lr-Kreatinin': 'Kreatinin', 'lr-Glukoz': 'Glukoz',
      'lr-Fosfor': 'Fosfor', 'lr-K': 'Potasyum (K+)'
    };
    const params = {};
    Object.entries(map).forEach(([id, key]) => {
      const val = parseFloat(document.getElementById(id)?.value);
      if (!isNaN(val)) params[key] = val;
    });
    if (Object.keys(params).length === 0) {
      UI.showToast('En az bir parametre değeri girin', 'error'); return;
    }
    DB.labResults.save({ patientId, species: p?.species || 'Köpek', type, date, notes, params });
    UI.closeModal();
    UI.showToast('Lab sonucu kaydedildi', 'success');
    navigateTo('patient-detail', { patientId });
  },

  showLabDetail(resultId) {
    const r = DB.labResults.getById(resultId);
    if (!r) return;
    const sp = r.species || 'Köpek';
    const rows = Object.entries(r.params || {}).map(([name, val]) => {
      const def = LAB_PARAMS_DB.find(p => p.name === name);
      if (!def || !def.numericRange || !def.numericRange[sp]) {
        return `<div class="lab-gauge-row"><strong>${name}:</strong> <span class="mono">${val}</span></div>`;
      }
      const [min, max] = def.numericRange[sp];
      const span = max - min;
      const trackMin = Math.max(0, min - span * 0.6);
      const trackMax = max + span * 0.6;
      const normLeft = ((min - trackMin) / (trackMax - trackMin)) * 100;
      const normWidth = ((max - min) / (trackMax - trackMin)) * 100;
      const dotLeft = Math.min(98, Math.max(2, ((val - trackMin) / (trackMax - trackMin)) * 100));
      let status = 'normal', badgeCls = 'success', badgeLbl = 'Normal';
      if (def.critical && ((def.critical.low !== undefined && val <= def.critical.low) || (def.critical.high !== undefined && val >= def.critical.high))) {
        status = 'critical'; badgeCls = 'danger'; badgeLbl = 'KRİTİK';
      } else if (val < min) {
        status = 'low'; badgeCls = 'info'; badgeLbl = 'Düşük ↓';
      } else if (val > max) {
        status = 'high'; badgeCls = 'warning'; badgeLbl = 'Yüksek ↑';
      }
      return `
        <div class="lab-gauge-row">
          <div class="lab-gauge-head">
            <div><strong>${def.name}</strong> <span style="font-size:11px;color:var(--text-muted);">${def.fullName}</span></div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="lab-gauge-value font-bold">${val} ${def.unit}</span>
              <span class="badge-tag ${badgeCls}">${badgeLbl}</span>
            </div>
          </div>
          <div class="lab-gauge-track">
            <div class="lab-gauge-normal" style="left:${normLeft}%;width:${normWidth}%;"></div>
            <div class="lab-gauge-dot ${status}" style="left:${dotLeft}%;"></div>
          </div>
          <div class="lab-gauge-meta"><span>Min: ${min}</span><span>Ref (${sp}): ${min}–${max} ${def.unit}</span><span>Max: ${max}</span></div>
        </div>
      `;
    }).join('');

    UI.openModal(`${r.type} (${UI.formatDate(r.date)})`, `
      <div>
        ${r.notes ? `<div class="alert-box info" style="margin-bottom:var(--space-4);"><i data-lucide="info"></i><div>${r.notes}</div></div>` : ''}
        ${rows}
      </div>
    `, `<button class="btn btn-ghost" onclick="closeModal()">Kapat</button>`, 'modal-lg');
  },

  renderTimeline(patient, cases, vaccinations, labResults) {
    const events = [{
      date: patient.createdAt, type: 'registration', icon: 'user-plus', color: 'primary',
      title: 'Hasta Kaydı Oluşturuldu', body: `${patient.species} · ${patient.breed || '—'} · ${patient.weight || '—'} kg`
    }];
    cases.forEach(c => events.push({
      date: c.createdAt, type: 'case', icon: 'clipboard-list', color: c.status === 'closed' ? 'success' : 'warning',
      title: `Vaka: ${c.chiefComplaint || '—'}`, body: c.diagnoses || 'Tanı belirlenmedi',
      action: `onclick="navigateTo('case-detail', {caseId: '${c.id}'})"`, badge: UI.statusBadge(c.status || 'open')
    }));
    vaccinations.forEach(v => events.push({
      date: v.date + 'T00:00:00', type: 'vaccine', icon: 'syringe', color: 'success',
      title: `Aşı: ${v.vaccine}`, body: `Uygulama: ${UI.formatDate(v.date)} · Sonraki: ${UI.formatDate(v.nextDate)}`
    }));
    labResults.forEach(r => events.push({
      date: r.date + 'T00:00:00', type: 'lab', icon: 'flask-conical', color: 'accent',
      title: `Lab: ${r.type || 'Sonuç'}`, body: `${Object.keys(r.params || {}).length} parametre · İncelemek için tıklayın`,
      action: `onclick="Patients.showLabDetail('${r.id}')"`
    }));
    events.sort((a, b) => new Date(b.date) - new Date(a.date));

    return `<div class="timeline">
      ${events.map(e => `
        <div class="timeline-item">
          <div class="timeline-dot ${e.color}"><i data-lucide="${e.icon}"></i></div>
          <div class="timeline-content" ${e.action || ''} style="${e.action ? 'cursor:pointer;' : ''}">
            <div class="timeline-header">
              <span class="timeline-title">${e.title}</span>
              <div style="display:flex;align-items:center;gap:var(--space-2);">${e.badge || ''}<span class="timeline-date">${UI.relativeTime(e.date)}</span></div>
            </div>
            <div class="timeline-body">${e.body}</div>
          </div>
        </div>
      `).join('')}
    </div>`;
  },

  showAddModal() {
    const body = `
      <form id="add-patient-form" style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div class="form-row">
          <div class="form-group"><label>Hasta Adı *</label><input type="text" id="p-name" placeholder="Örn: Boncuk" required /></div>
          <div class="form-group">
            <label>Tür *</label>
            <select id="p-species" required>
              <option value="">Seçin</option>
              <option>Köpek</option><option>Kedi</option><option>At</option>
              <option>Sığır</option><option>Koyun</option><option>Keçi</option>
              <option>Kanatlı</option><option>Tavşan</option><option>Kuş</option>
              <option>Hamster</option><option>Sürüngen</option><option>Diğer</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Irk</label><input type="text" id="p-breed" placeholder="Örn: Golden Retriever" /></div>
          <div class="form-group">
            <label>Cinsiyet</label>
            <select id="p-gender">
              <option value="">Seçin</option><option>Erkek</option><option>Dişi</option>
              <option>Erkek (Kısır)</option><option>Dişi (Kısır)</option>
            </select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:var(--space-3);">
          <div class="form-group"><label>Doğum Tarihi</label><input type="date" id="p-birthdate" /></div>
          <div class="form-group"><label>Kilo (kg)</label><input type="number" id="p-weight" placeholder="0.0" step="0.1" min="0" /></div>
          <div class="form-group"><label>BCS (1–9)</label><input type="number" id="p-bcs" min="1" max="9" value="5" /></div>
        </div>
        <div class="form-group"><label>Mikroçip Numarası</label><input type="text" id="p-microchip" placeholder="TR..." /></div>
        <div style="background: var(--surface); border-radius: var(--radius); padding: var(--space-3) var(--space-4);">
          <h4 style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: var(--space-3);">Sahip Bilgileri</h4>
          <div class="form-row">
            <div class="form-group"><label>Sahip Adı *</label><input type="text" id="o-name" required /></div>
            <div class="form-group"><label>Telefon *</label><input type="tel" id="o-phone" placeholder="05xx xxx xxxx" required /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>E-posta</label><input type="email" id="o-email" /></div>
            <div class="form-group"><label>Adres</label><input type="text" id="o-address" /></div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Alerjiler</label><input type="text" id="p-allergies" placeholder="Penisilin, sulfonamid..." /></div>
          <div class="form-group"><label>Kronik Hastalıklar</label><input type="text" id="p-chronic" placeholder="KBH, diyabet..." /></div>
        </div>
        <div class="form-group"><label>Kullandığı İlaçlar</label><input type="text" id="p-meds" /></div>
      </form>
    `;
    UI.openModal('Yeni Hasta Ekle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Patients.saveNewPatient()"><i data-lucide="save"></i>Kaydet</button>
    `, 'modal-lg');
  },

  saveNewPatient() {
    const name = document.getElementById('p-name')?.value.trim();
    const species = document.getElementById('p-species')?.value;
    const ownerName = document.getElementById('o-name')?.value.trim();
    const ownerPhone = document.getElementById('o-phone')?.value.trim();
    if (!name || !species || !ownerName || !ownerPhone) {
      UI.showToast('Lütfen zorunlu alanları doldurun (*)', 'error'); return;
    }
    const weight = parseFloat(document.getElementById('p-weight')?.value) || null;
    const owner = DB.owners.save({
      id: DB.generateId(), name: ownerName, phone: ownerPhone,
      email: document.getElementById('o-email')?.value.trim() || '',
      address: document.getElementById('o-address')?.value.trim() || '',
    });
    const patient = DB.patients.save({
      id: DB.generateId(), name, species,
      breed: document.getElementById('p-breed')?.value.trim() || '',
      gender: document.getElementById('p-gender')?.value || '',
      birthDate: document.getElementById('p-birthdate')?.value || '',
      weight,
      bcs: Math.min(9, Math.max(1, parseInt(document.getElementById('p-bcs')?.value) || 5)),
      microchip: document.getElementById('p-microchip')?.value.trim() || '',
      ownerId: owner.id,
      allergies: document.getElementById('p-allergies')?.value.trim() || 'Yok',
      chronicDiseases: document.getElementById('p-chronic')?.value.trim() || 'Yok',
      currentMeds: document.getElementById('p-meds')?.value.trim() || 'Yok',
    });
    if (weight) {
      DB.weightHistory.save({ patientId: patient.id, date: new Date().toISOString().split('T')[0], weight, note: 'İlk kayıt' });
    }
    UI.closeModal();
    UI.showToast(`${name} başarıyla kaydedildi`, 'success');
    navigateTo('patient-detail', { patientId: patient.id });
  },

  showEditModal(patientId) {
    const p = DB.patients.getById(patientId);
    const owner = DB.owners.getById(p?.ownerId);
    if (!p) return;
    const body = `
      <form style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div style="display:grid;grid-template-columns:1.5fr 1fr 0.7fr;gap:var(--space-3);">
          <div class="form-group"><label>Hasta Adı</label><input type="text" id="ep-name" value="${p.name}" /></div>
          <div class="form-group"><label>Kilo (kg)</label><input type="number" id="ep-weight" value="${p.weight || ''}" step="0.1" /></div>
          <div class="form-group"><label>BCS (1-9)</label><input type="number" id="ep-bcs" min="1" max="9" value="${p.bcs || 5}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Alerjiler</label><input type="text" id="ep-allergies" value="${p.allergies || ''}" /></div>
          <div class="form-group"><label>Kronik Hastalıklar</label><input type="text" id="ep-chronic" value="${p.chronicDiseases || ''}" /></div>
        </div>
        <div class="form-group"><label>Kullandığı İlaçlar</label><input type="text" id="ep-meds" value="${p.currentMeds || ''}" /></div>
        ${owner ? `
          <div style="border-top: 1px solid var(--border-light); padding-top: var(--space-4);">
            <h4 style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: var(--space-3);">Sahip Bilgileri</h4>
            <div class="form-row">
              <div class="form-group"><label>Sahip Adı</label><input type="text" id="eo-name" value="${owner.name}" /></div>
              <div class="form-group"><label>Telefon</label><input type="tel" id="eo-phone" value="${owner.phone}" /></div>
            </div>
          </div>
        ` : ''}
      </form>
    `;
    UI.openModal('Hasta Düzenle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-danger btn-sm" onclick="Patients.deletePatient('${patientId}')"><i data-lucide="trash-2"></i></button>
      <button class="btn btn-primary" onclick="Patients.updatePatient('${patientId}')"><i data-lucide="save"></i>Kaydet</button>
    `);
  },

  updatePatient(patientId) {
    const p = DB.patients.getById(patientId);
    if (!p) return;
    DB.patients.save({
      ...p,
      name: document.getElementById('ep-name')?.value.trim() || p.name,
      weight: parseFloat(document.getElementById('ep-weight')?.value) || p.weight,
      bcs: Math.min(9, Math.max(1, parseInt(document.getElementById('ep-bcs')?.value) || p.bcs || 5)),
      allergies: document.getElementById('ep-allergies')?.value.trim() || 'Yok',
      chronicDiseases: document.getElementById('ep-chronic')?.value.trim() || 'Yok',
      currentMeds: document.getElementById('ep-meds')?.value.trim() || 'Yok',
    });
    const owner = DB.owners.getById(p.ownerId);
    if (owner && document.getElementById('eo-name')) {
      DB.owners.save({
        ...owner,
        name: document.getElementById('eo-name').value.trim() || owner.name,
        phone: document.getElementById('eo-phone').value.trim() || owner.phone,
      });
    }
    UI.closeModal();
    UI.showToast('Hasta bilgileri güncellendi', 'success');
    navigateTo('patient-detail', { patientId });
  },

  deletePatient(patientId) {
    UI.confirm('Hastayı Sil', 'Bu hastayı silmek istediğinizden emin misiniz? Tüm vaka ve aşı kayıtları da silinecek.', () => {
      DB.patients.delete(patientId);
      DB.cases.getByPatient(patientId).forEach(c => DB.cases.delete(c.id));
      DB.vaccinations.getByPatient(patientId).forEach(v => DB.vaccinations.delete(v.id));
      UI.showToast('Hasta silindi', 'success');
      navigateTo('patients');
    });
  },

  showAddVaccineModal(patientId) {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const body = `
      <form style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div class="form-group">
          <label>Aşı Adı *</label>
          <select id="v-name" required>
            <option value="">Seçin</option>
            <option>DHPPi+L (Köpek)</option><option>FVRCP (Kedi)</option><option>Kuduz</option>
            <option>Leptospiroz</option><option>Bordetella</option><option>FeLV (Kedi)</option>
            <option>Equine Influenza</option><option>Diğer</option>
          </select>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Uygulama Tarihi *</label><input type="date" id="v-date" required value="${new Date().toISOString().split('T')[0]}" /></div>
          <div class="form-group"><label>Sonraki Uygulama</label><input type="date" id="v-next" value="${nextYear.toISOString().split('T')[0]}" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Lot/Seri No</label><input type="text" id="v-batch" placeholder="Ürün lot numarası" /></div>
          <div class="form-group"><label>Uygulayan Hekim</label><input type="text" id="v-vet" placeholder="Ad Soyad" /></div>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-size:var(--font-size-sm);cursor:pointer;">
          <input type="checkbox" id="v-auto-remind" checked style="accent-color:var(--accent);width:16px;height:16px;" />
          Sonraki aşı tarihi için otomatik hatırlatıcı oluştur
        </label>
      </form>
    `;
    UI.openModal('Aşı Kaydı Ekle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Patients.saveVaccine('${patientId}')"><i data-lucide="save"></i>Kaydet</button>
    `);
  },

  saveVaccine(patientId) {
    const name = document.getElementById('v-name')?.value;
    const date = document.getElementById('v-date')?.value;
    const nextDate = document.getElementById('v-next')?.value || null;
    const autoRemind = document.getElementById('v-auto-remind')?.checked;
    if (!name || !date) { UI.showToast('Lütfen aşı adı ve tarihi girin', 'error'); return; }
    DB.vaccinations.save({
      id: DB.generateId(), patientId, vaccine: name, date, nextDate,
      batchNo: document.getElementById('v-batch')?.value || '',
      veterinarian: document.getElementById('v-vet')?.value || '',
    });
    if (autoRemind && nextDate) {
      const p = DB.patients.getById(patientId);
      const u = DB.users.getCurrentUser();
      DB.reminders.save({
        userId: u?.id || 'demo', type: 'vaccination', patientId, date: nextDate,
        message: `${p?.name || 'Hasta'} – ${name} aşı yenilemesi`, done: false, isCompleted: false
      });
    }
    UI.closeModal();
    UI.showToast(autoRemind && nextDate ? 'Aşı ve hatırlatıcı eklendi' : 'Aşı kaydı eklendi', 'success');
    navigateTo('patient-detail', { patientId });
  }
};
