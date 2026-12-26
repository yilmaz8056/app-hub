/* ===================================================
   VetAssist Pro v2.0 – Lab Info & Live Panel Analyzer
   =================================================== */

const LabInfo = {
  activeTab: 'library',
  currentCategory: 'Hematoloji',
  analyzerSpecies: 'Köpek',
  analyzerPatientId: '',

  analyzerParams: ['RBC', 'WBC', 'HGB', 'HCT', 'PLT', 'ALT', 'ALP', 'BUN', 'Kreatinin', 'Glukoz', 'Total Protein', 'Albumin', 'Fosfor', 'Sodyum (Na+)', 'Potasyum (K+)', 'Kalsiyum (Ca)'],

  render(container, params = {}) {
    if (params.tab) this.activeTab = params.tab;
    if (params.patientId) {
      const p = DB.patients.getById(params.patientId);
      if (p) {
        this.analyzerPatientId = p.id;
        if (['Köpek', 'Kedi', 'At', 'Sığır'].includes(p.species)) this.analyzerSpecies = p.species;
      }
    }

    const categories = [...new Set(LAB_PARAMS_DB.map(p => p.category))];
    const patients = DB.patients.getAll();

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Lab Bilgi & Analiz Merkezi</h1>
          <p class="page-subtitle">Referans aralıklar, görsel sapma barları ve otomatik klinik yorum</p>
        </div>
      </div>

      <div class="tab-bar" style="margin-bottom: var(--space-5);">
        <button class="tab-btn ${this.activeTab === 'library' ? 'active' : ''}" onclick="LabInfo.switchTab('library', this)">
          <i data-lucide="book-open"></i>Referans Rehberi
        </button>
        <button class="tab-btn ${this.activeTab === 'analyzer' ? 'active' : ''}" onclick="LabInfo.switchTab('analyzer', this)">
          <i data-lucide="microscope"></i>Canlı Lab Analizörü
        </button>
        <button class="tab-btn ${this.activeTab === 'bloodgas' ? 'active' : ''}" onclick="LabInfo.switchTab('bloodgas', this)">
          <i data-lucide="wind"></i>Kan Gazı & Asit-Baz
        </button>
      </div>

      <div id="lab-tab-library" class="tab-panel ${this.activeTab === 'library' ? 'active' : ''}">
        <div class="alert-box warning" style="margin-bottom: var(--space-4);">
          <i data-lucide="alert-triangle"></i>
          <div>Referans aralıklar laboratuvara ve cihaza göre değişkenlik gösterir. Kullandığınız cihazın aralıklarını esas alın.</div>
        </div>
        <div class="lab-categories" style="margin-bottom: var(--space-4);">
          ${categories.map(cat => {
            const icons = { 'Hematoloji': 'droplet', 'Biyokimya': 'flask-conical', 'İdrar Analizi': 'test-tube', 'Elektrolitler': 'zap' };
            return `<button class="lab-category-btn ${cat === this.currentCategory ? 'active' : ''}" onclick="LabInfo.setCategory('${cat}', this)"><i data-lucide="${icons[cat] || 'bar-chart'}"></i><span>${cat}</span></button>`;
          }).join('')}
        </div>
        <div class="filter-bar" style="margin-bottom: var(--space-4);">
          <div class="search-input-wrap"><i data-lucide="search"></i><input type="text" id="lab-search" placeholder="Parametre ara (ALT, kreatinin, glukoz...)" oninput="LabInfo.search(this.value)" /></div>
        </div>
        <div id="lab-params-grid" class="lab-params-grid">${this.renderParams(LAB_PARAMS_DB.filter(p => p.category === this.currentCategory))}</div>
      </div>

      <div id="lab-tab-analyzer" class="tab-panel ${this.activeTab === 'analyzer' ? 'active' : ''}">
        <div class="card" style="margin-bottom:var(--space-5);">
          <div class="card-header">
            <div class="card-title"><i data-lucide="flask-conical"></i>Panel Değerlerini Girin</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" onclick="LabInfo.loadSampleAbnormal()"><i data-lucide="sparkles"></i>Örnek Panel Yükle</button>
              <button class="btn btn-ghost btn-sm" onclick="LabInfo.clearAnalyzer()">Temizle</button>
            </div>
          </div>
          <div class="card-body">
            <div class="form-row" style="margin-bottom:var(--space-4);">
              <div class="form-group">
                <label>Tür</label>
                <select id="la-species" onchange="LabInfo.analyzerSpecies=this.value; LabInfo.analyze();">
                  ${['Köpek', 'Kedi', 'At', 'Sığır'].map(s => `<option value="${s}" ${s === this.analyzerSpecies ? 'selected' : ''}>${UI.speciesEmoji(s)} ${s}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Hastaya Kaydet (isteğe bağlı)</label>
                <select id="la-patient" onchange="LabInfo.analyzerPatientId=this.value">
                  <option value="">— Seçilmedi —</option>
                  ${patients.map(p => `<option value="${p.id}" ${p.id === this.analyzerPatientId ? 'selected' : ''}>${p.name} (${p.species})</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="lab-input-grid">
              ${this.analyzerParams.map(name => {
                const def = LAB_PARAMS_DB.find(p => p.name === name);
                if (!def) return '';
                const range = def.refRange?.[this.analyzerSpecies] || '';
                return `
                  <div class="form-group">
                    <label style="font-size:11px;">${def.name} <span style="color:var(--text-muted);font-weight:400;">(${def.unit})</span></label>
                    <input type="number" step="0.01" class="mono la-input" data-param="${def.name}" placeholder="${range}" oninput="LabInfo.analyze()" />
                  </div>
                `;
              }).join('')}
            </div>

            <div style="display:flex;gap:10px;margin-top:var(--space-4);flex-wrap:wrap;">
              <button class="btn btn-primary" onclick="LabInfo.analyze()"><i data-lucide="activity"></i>Analiz Et</button>
              <button class="btn btn-outline" onclick="LabInfo.saveAnalyzedToPatient()"><i data-lucide="save"></i>Hasta Dosyasına Kaydet</button>
            </div>
          </div>
        </div>

        <div id="la-results"></div>
      </div>

      <div id="lab-tab-bloodgas" class="tab-panel ${this.activeTab === 'bloodgas' ? 'active' : ''}">
        ${this.renderBloodGasHTML()}
      </div>
    `;
    UI.refreshIcons(container);
    this.analyzeBloodGas();
  },

  switchTab(tab, btn) {
    this.activeTab = tab;
    const bar = btn.closest('.tab-bar');
    bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ['library', 'analyzer', 'bloodgas'].forEach(id => {
      document.getElementById('lab-tab-' + id)?.classList.toggle('active', id === tab);
    });
    if (tab === 'bloodgas') this.analyzeBloodGas();
  },

  loadSampleAbnormal() {
    this.analyzerSpecies = 'Kedi';
    const spEl = document.getElementById('la-species');
    if (spEl) spEl.value = 'Kedi';
    const sample = {
      'HCT': 22, 'WBC': 16.4, 'BUN': 58, 'Kreatinin': 3.6, 'Fosfor': 8.9,
      'Glukoz': 134, 'Sodyum (Na+)': 146, 'Potasyum (K+)': 6.6
    };
    document.querySelectorAll('.la-input').forEach(inp => {
      inp.value = sample[inp.dataset.param] !== undefined ? sample[inp.dataset.param] : '';
    });
    this.analyze();
    UI.showToast('Örnek KBH + Hiperkalemi paneli yüklendi', 'info');
  },

  clearAnalyzer() {
    document.querySelectorAll('.la-input').forEach(inp => inp.value = '');
    const res = document.getElementById('la-results');
    if (res) res.innerHTML = '';
  },

  collectValues() {
    const values = {};
    document.querySelectorAll('.la-input').forEach(inp => {
      const val = parseFloat(inp.value);
      if (!isNaN(val)) values[inp.dataset.param] = val;
    });
    return values;
  },

  analyze() {
    const res = document.getElementById('la-results');
    if (!res) return;
    const values = this.collectValues();
    const keys = Object.keys(values);
    if (keys.length === 0) { res.innerHTML = ''; return; }
    const sp = this.analyzerSpecies;

    // Clinical pattern interpretations
    const patterns = [];
    const bun = values['BUN'], crea = values['Kreatinin'], phos = values['Fosfor'];
    const alt = values['ALT'], alp = values['ALP'], hct = values['HCT'];
    const na = values['Sodyum (Na+)'], k = values['Potasyum (K+)'];
    const gluc = values['Glukoz'], wbc = values['WBC'], plt = values['PLT'];

    if (crea !== undefined && (sp === 'Köpek' || sp === 'Kedi')) {
      let iris = '';
      if (sp === 'Köpek') iris = crea < 1.4 ? 'Evre 1' : crea <= 2.0 ? 'Evre 2' : crea <= 5.0 ? 'Evre 3' : 'Evre 4';
      else iris = crea < 1.6 ? 'Evre 1' : crea <= 2.8 ? 'Evre 2' : crea <= 5.0 ? 'Evre 3' : 'Evre 4';
      if (crea >= (sp === 'Köpek' ? 1.4 : 1.6)) {
        patterns.push({ sev: crea > 5 ? 'danger' : 'warning', title: `Azotemi & IRIS KBH Tahmini: ${iris}`, text: `Kreatinin ${crea} mg/dL. ${bun && crea ? `BUN/Kreatinin oranı: ${(bun/crea).toFixed(1)} (${bun/crea > 20 ? 'prerenal dehidrasyon eğilimi' : 'renal/postrenal değerlendirin'}).` : ''} ${phos && phos > (sp === 'Kedi' ? 8.2 : 6.8) ? 'Eşlik eden hiperfosfatemi mevcut!' : ''}` });
      }
    }
    if (na !== undefined && k !== undefined && k > 0) {
      const ratio = na / k;
      if (ratio < 27) patterns.push({ sev: 'danger', title: `Düşük Na/K Oranı (${ratio.toFixed(1)})`, text: 'Na/K < 27 hipoadrenokortisizm (Addison), üretral tıkanıklık veya ağır renal/GI kayıp açısından dikkatle değerlendirilmelidir!' });
    }
    if (k !== undefined && k >= 6.5) {
      patterns.push({ sev: 'danger', title: `ACİL HİPERKALEMİ (K+ ${k} mEq/L)`, text: 'Kardiyak arrest riski! Acil EKG ve gerekirse Kalsiyum Glukonat %10 IV + insülin/dekstroz protokolünü uygulayın.' });
    }
    if (hct !== undefined && hct < 20) {
      patterns.push({ sev: 'danger', title: `Ciddi Anemi (HCT %${hct})`, text: 'Transfüzyon eşiği değerlendirilmeli ve rejeneratif/non-rejeneratif ayrımı için retikülosit sayımı istenmelidir.' });
    }
    if (wbc !== undefined && wbc < 4 && plt !== undefined && plt < 120) {
      patterns.push({ sev: 'warning', title: 'Lökopeni + Trombositopeni', text: 'Viral enfeksiyon (parvovirus, FeLV), Ehrlichia veya kemik iliği baskılanması araştırılmalıdır.' });
    }
    if (alt !== undefined && alp !== undefined && alt > 150 && alp > 250) {
      patterns.push({ sev: 'warning', title: 'Karaciğer / Kolestatik Patern', text: 'Hem hepatosit hasarı (ALT) hem kolestaz (ALP) yüksek; safra kesesi USG ve safra asitleri önerilir.' });
    }
    if (gluc !== undefined && gluc < 55) {
      patterns.push({ sev: 'danger', title: `ACİL HİPOGLİSEMİ (${gluc} mg/dL)`, text: 'Nöbet/koma riski! Acil seyreltilmiş IV dekstroz bolusu ve etiyoloji araştırması (sepsis, ksilitol, insülinoma).' });
    }

    const gauges = keys.map(name => {
      const val = values[name];
      const def = LAB_PARAMS_DB.find(p => p.name === name);
      if (!def || !def.numericRange || !def.numericRange[sp]) {
        return `<div class="lab-gauge-row"><strong>${name}:</strong> <span class="mono">${val}</span> <small>(${sp} için sayısal aralık yok)</small></div>`;
      }
      const [min, max] = def.numericRange[sp];
      const span = max - min;
      const trackMin = Math.max(0, min - span * 0.65);
      const trackMax = max + span * 0.65;
      const normLeft = ((min - trackMin) / (trackMax - trackMin)) * 100;
      const normWidth = ((max - min) / (trackMax - trackMin)) * 100;
      const dotLeft = Math.min(98, Math.max(2, ((val - trackMin) / (trackMax - trackMin)) * 100));
      let status = 'normal', cls = 'success', lbl = 'Normal';
      if (def.critical && ((def.critical.low !== undefined && val <= def.critical.low) || (def.critical.high !== undefined && val >= def.critical.high))) {
        status = 'critical'; cls = 'danger'; lbl = 'KRİTİK!';
      } else if (val < min) { status = 'low'; cls = 'info'; lbl = 'Düşük ↓'; }
      else if (val > max) { status = 'high'; cls = 'warning'; lbl = 'Yüksek ↑'; }
      return `
        <div class="lab-gauge-row">
          <div class="lab-gauge-head">
            <div><strong>${def.name}</strong> <span style="font-size:11px;color:var(--text-muted);">${def.fullName}</span></div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="lab-gauge-value font-bold">${val} ${def.unit}</span>
              <span class="badge-tag ${cls}">${lbl}</span>
            </div>
          </div>
          <div class="lab-gauge-track">
            <div class="lab-gauge-normal" style="left:${normLeft}%;width:${normWidth}%;"></div>
            <div class="lab-gauge-dot ${status}" style="left:${dotLeft}%;"></div>
          </div>
          <div class="lab-gauge-meta"><span>Min: ${min}</span><span>Referans (${sp}): ${min}–${max}</span><span>Max: ${max}</span></div>
        </div>
      `;
    }).join('');

    res.innerHTML = `
      ${patterns.length > 0 ? `
        <div class="card" style="margin-bottom:var(--space-4);">
          <div class="card-header"><div class="card-title"><i data-lucide="sparkles"></i>Otomatik Klinik Patern Analizi</div></div>
          <div class="card-body">
            ${patterns.map(p => `<div class="alert-box ${p.sev}" style="margin:0 0 8px;"><i data-lucide="alert-triangle"></i><div><strong>${p.title}:</strong> ${p.text}</div></div>`).join('')}
          </div>
        </div>
      ` : ''}
      <div class="card">
        <div class="card-header"><div class="card-title"><i data-lucide="bar-chart-2"></i>Görsel Referans Değerlendirme (${sp})</div></div>
        <div class="card-body">${gauges}</div>
      </div>
    `;
    UI.refreshIcons(res);
  },

  saveAnalyzedToPatient() {
    if (!this.analyzerPatientId) {
      UI.showToast('Önce yukarıdan bir hasta seçin', 'warning'); return;
    }
    const params = this.collectValues();
    if (Object.keys(params).length === 0) {
      UI.showToast('En az bir parametre girin', 'error'); return;
    }
    DB.labResults.save({
      patientId: this.analyzerPatientId,
      species: this.analyzerSpecies,
      type: `Analizör Paneli (${Object.keys(params).length} Parametre)`,
      date: new Date().toISOString().split('T')[0],
      notes: 'Canlı Lab Analizörü üzerinden kaydedildi.',
      params
    });
    UI.showToast('Lab paneli hasta dosyasına kaydedildi', 'success');
  },

  /* ---------- Existing Reference Library ---------- */
  setCategory(category, btn) {
    this.currentCategory = category;
    document.querySelectorAll('.lab-category-btn').forEach(b => b.classList.remove('active'));
    btn?.classList.add('active');
    const grid = document.getElementById('lab-params-grid');
    if (grid) {
      grid.innerHTML = this.renderParams(LAB_PARAMS_DB.filter(p => p.category === category));
      UI.refreshIcons(grid);
    }
  },

  search(query) {
    if (!query) { this.setCategory(this.currentCategory, document.querySelector('.lab-category-btn.active')); return; }
    const q = query.toLowerCase();
    const results = LAB_PARAMS_DB.filter(p =>
      p.name.toLowerCase().includes(q) || p.fullName.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
    );
    const grid = document.getElementById('lab-params-grid');
    if (grid) { grid.innerHTML = this.renderParams(results); UI.refreshIcons(grid); }
  },

  renderParams(params) {
    if (params.length === 0) return `<div style="grid-column:1/-1;">${UI.emptyState('flask-conical', 'Parametre Bulunamadı', '')}</div>`;
    return params.map(p => `
      <div class="lab-param-card" onclick="LabInfo.showDetail('${p.id}')">
        <div class="lab-param-name">${p.name} <span style="font-weight:400;color:var(--text-muted);">– ${p.fullName}</span></div>
        <div class="lab-param-range">Birim: ${p.unit || '—'}</div>
        <div style="margin-top:var(--space-2);display:flex;flex-wrap:wrap;gap:4px;">
          ${Object.entries(p.refRange || {}).slice(0, 3).map(([species, range]) => `
            <span class="mono" style="font-size:10px;background:var(--surface-dark);padding:2px 8px;border-radius:var(--radius-full);color:var(--text-secondary);">${species}: ${range}</span>
          `).join('')}
        </div>
      </div>
    `).join('');
  },

  showDetail(paramId) {
    const param = LAB_PARAMS_DB.find(p => p.id === paramId);
    if (!param) return;
    const body = `
      <div>
        <h2 style="font-size:var(--font-size-2xl);font-weight:800;">${param.name}</h2>
        <p style="color:var(--accent);font-weight:600;margin-bottom:var(--space-4);">${param.fullName} (${param.unit || '—'})</p>
        <div class="drug-detail-section"><div class="drug-detail-title">Açıklama</div><div class="drug-detail-content">${param.description}</div></div>
        <div class="drug-detail-section"><div class="drug-detail-title">Referans Aralıkları</div>
          <div class="card"><div class="card-body" style="padding:var(--space-3);">
            ${Object.entries(param.refRange || {}).map(([s, r]) => `<div class="lab-ref-row"><span class="lab-ref-species">${s}</span><span class="lab-ref-val mono">${r}</span></div>`).join('')}
          </div></div>
        </div>
        ${param.high ? `<div class="alert-box danger" style="margin-top:var(--space-3);"><i data-lucide="trending-up"></i><div><strong>Yüksek:</strong> ${param.high}</div></div>` : ''}
        ${param.low ? `<div class="alert-box info" style="margin-top:var(--space-3);"><i data-lucide="trending-down"></i><div><strong>Düşük:</strong> ${param.low}</div></div>` : ''}
        ${param.clinical ? `<div class="alert-box warning" style="margin-top:var(--space-3);"><i data-lucide="stethoscope"></i><div><strong>Klinik:</strong> ${param.clinical}</div></div>` : ''}
      </div>
    `;
    UI.openModal(`${param.name} – ${param.fullName}`, body, `<button class="btn btn-ghost" onclick="closeModal()">Kapat</button>`, 'modal-lg');
  },

  /* ---------- Acid-Base Blood Gas & Anion Gap Analyzer ---------- */
  renderBloodGasHTML() {
    return `
      <div class="card" style="margin-bottom:var(--space-4);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="wind"></i>Kan Gazı & Asit-Baz Yorumlayıcısı</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="LabInfo.loadBGPreset('dka')">DKA</button>
            <button class="btn btn-outline btn-sm" onclick="LabInfo.loadBGPreset('gdv')">GDV Laktik</button>
            <button class="btn btn-outline btn-sm" onclick="LabInfo.loadBGPreset('resp')">Solunum Asidozu</button>
            <button class="btn btn-outline btn-sm" onclick="LabInfo.loadBGPreset('vomit')">Kusma Alkalozu</button>
          </div>
        </div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--space-3);">
            <div class="form-group"><label>Tür</label>
              <select id="bg-species" onchange="LabInfo.analyzeBloodGas()"><option>Köpek</option><option>Kedi</option></select>
            </div>
            <div class="form-group"><label>pH (Ref: 7.35–7.45)</label><input type="number" id="bg-ph" class="mono" step="0.01" value="7.38" oninput="LabInfo.analyzeBloodGas()" /></div>
            <div class="form-group"><label>pCO₂ (mmHg)</label><input type="number" id="bg-pco2" class="mono" step="0.5" value="38" oninput="LabInfo.analyzeBloodGas()" /></div>
            <div class="form-group"><label>HCO₃⁻ (mEq/L)</label><input type="number" id="bg-hco3" class="mono" step="0.5" value="22" oninput="LabInfo.analyzeBloodGas()" /></div>
            <div class="form-group"><label>Na⁺ (mEq/L, AG için)</label><input type="number" id="bg-na" class="mono" step="1" value="145" oninput="LabInfo.analyzeBloodGas()" /></div>
            <div class="form-group"><label>Cl⁻ (mEq/L, AG için)</label><input type="number" id="bg-cl" class="mono" step="1" value="110" oninput="LabInfo.analyzeBloodGas()" /></div>
          </div>
          <div id="bg-result" style="margin-top:var(--space-4);"></div>
        </div>
      </div>
    `;
  },

  loadBGPreset(key) {
    const presets = {
      dka: { sp: 'Köpek', ph: 7.18, pco2: 26, hco3: 10, na: 144, cl: 106 },
      gdv: { sp: 'Köpek', ph: 7.22, pco2: 31, hco3: 12, na: 146, cl: 104 },
      resp: { sp: 'Kedi', ph: 7.24, pco2: 58, hco3: 24, na: 152, cl: 112 },
      vomit: { sp: 'Köpek', ph: 7.53, pco2: 46, hco3: 36, na: 142, cl: 90 }
    };
    const p = presets[key];
    if (!p) return;
    document.getElementById('bg-species').value = p.sp;
    document.getElementById('bg-ph').value = p.ph;
    document.getElementById('bg-pco2').value = p.pco2;
    document.getElementById('bg-hco3').value = p.hco3;
    document.getElementById('bg-na').value = p.na;
    document.getElementById('bg-cl').value = p.cl;
    this.analyzeBloodGas();
  },

  interpretAcidBase(sp, ph, pco2, hco3, na, cl) {
    const isCat = sp === 'Kedi';
    const agMax = isCat ? 27 : 24;
    const pco2Ref = isCat ? [28, 36] : [32, 43];
    const hco3Ref = isCat ? [17, 23] : [19, 25];
    const ag = (!isNaN(na) && !isNaN(cl) && !isNaN(hco3)) ? (na - (cl + hco3)) : null;

    let primary = 'Normal Asit-Baz Dengesi';
    let severity = 'success';
    let comp = 'Kompansasyon gerekmiyor.';
    let diffs = ['Belirgin asit-baz bozukluğu saptanmadı.'];

    if (ph < 7.35) {
      severity = ph < 7.20 ? 'danger' : 'warning';
      if (hco3 < hco3Ref[0]) {
        const highAG = ag !== null && ag > agMax;
        primary = highAG ? 'Yüksek Anyon Açıklı Metabolik Asidoz' : 'Normal Anyon Açıklı Metabolik Asidoz';
        const expectedPco2 = 1.5 * hco3 + 8;
        comp = Math.abs(pco2 - expectedPco2) <= 4
          ? `Uygun respiratuvar kompansasyon (beklenen pCO₂ ≈ ${expectedPco2.toFixed(0)} mmHg)`
          : `Mikst bozukluk şüphesi! Beklenen pCO₂ ≈ ${expectedPco2.toFixed(0)} mmHg, ölçülen ${pco2} mmHg.`;
        diffs = highAG
          ? ['Laktik asidoz (Şok, GDV, hipoperfüzyon)', 'Diyabetik Ketoasidoz (DKA)', 'Üremik asidoz (KBH/ABH)', 'Etilen glikol / toksinler']
          : ['İshal (GI bikarbonat kaybı)', 'Renal tübüler asidoz', 'Aşırı %0.9 NaCl infüzyonu'];
      } else if (pco2 > pco2Ref[1]) {
        primary = 'Respiratuvar Asidoz';
        comp = hco3 > hco3Ref[1] ? 'Kronik / metabolik kompansasyon başlamış' : 'Akut respiratuvar asidoz (henüz renal kompansasyon yok)';
        diffs = ['Hipoventilasyon (anestezi, sedasyon, opioid)', 'Üst hava yolu obstrüksiyonu', 'Plevral efüzyon / pnömotoraks', 'Kedi astımı / ağır pulmoner ödem'];
      } else {
        primary = 'Asidemi (Değerleri Birlikte Kontrol Edin)';
      }
    } else if (ph > 7.45) {
      severity = ph > 7.55 ? 'danger' : 'warning';
      if (hco3 > hco3Ref[1]) {
        primary = 'Metabolik Alkaloz';
        comp = pco2 > pco2Ref[1] ? 'Uygun respiratuvar kompansasyon (hipoventilasyon)' : 'Ek respiratuvar alkaloz / mikst tablo olabilir';
        diffs = ['Şiddetli kusma / pilor obstrüksiyonu (HCl kaybı)', 'Furosemid gibi diüretik kullanımı', 'Aşırı bikarbonat uygulaması'];
      } else if (pco2 < pco2Ref[0]) {
        primary = 'Respiratuvar Alkaloz';
        comp = hco3 < hco3Ref[0] ? 'Kronik / metabolik kompansasyon' : 'Akut hiperventilasyon';
        diffs = ['Ağrı, anksiyete, ateş', 'Hipoksi (pnömoni, ödem, PTE)', 'Sepsis veya MSS hastalığı'];
      } else {
        primary = 'Alkalemi (Değerleri Birlikte Kontrol Edin)';
      }
    }

    return { primary, severity, comp, ag, agMax, diffs };
  },

  analyzeBloodGas() {
    const out = document.getElementById('bg-result');
    if (!out) return;
    const sp = document.getElementById('bg-species')?.value || 'Köpek';
    const ph = parseFloat(document.getElementById('bg-ph')?.value);
    const pco2 = parseFloat(document.getElementById('bg-pco2')?.value);
    const hco3 = parseFloat(document.getElementById('bg-hco3')?.value);
    const na = parseFloat(document.getElementById('bg-na')?.value);
    const cl = parseFloat(document.getElementById('bg-cl')?.value);
    if (isNaN(ph) || isNaN(pco2) || isNaN(hco3)) { out.innerHTML = ''; return; }

    const r = this.interpretAcidBase(sp, ph, pco2, hco3, na, cl);
    out.innerHTML = `
      <div class="alert-box ${r.severity}" style="margin-bottom:var(--space-3);">
        <i data-lucide="${r.severity === 'danger' ? 'alert-triangle' : 'activity'}"></i>
        <div>
          <strong style="font-size:15px;">${r.primary}</strong><br/>
          <span style="font-size:12px;">${r.comp}</span>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--space-3);">
        <div class="lab-gauge-row" style="margin:0;">
          <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;">Anyon Açığı (AG = Na - (Cl + HCO₃))</div>
          <div class="mono" style="font-size:1.5rem;font-weight:800;color:${r.ag !== null && r.ag > r.agMax ? 'var(--emergency)' : 'var(--accent)'};">
            ${r.ag !== null ? r.ag.toFixed(1) + ' mEq/L' : '—'}
          </div>
          <div style="font-size:11px;color:var(--text-secondary);">Normal (${sp}): 12–${r.agMax} mEq/L</div>
        </div>
        <div class="lab-gauge-row" style="margin:0;">
          <div style="font-size:11px;color:var(--text-muted);text-transform:uppercase;margin-bottom:4px;">Olası Klinik Nedenler</div>
          <ul style="padding-left:16px;font-size:12px;color:var(--text-primary);line-height:1.6;margin:0;">
            ${r.diffs.map(d => `<li>${d}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
    UI.refreshIcons(out);
  }
};
