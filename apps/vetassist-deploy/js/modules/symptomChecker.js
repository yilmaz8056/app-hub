/* ===================================================
   VetAssist Pro v2.0 – Differential Diagnosis Engine
   =================================================== */

const SymptomChecker = {
  selectedSpecies: 'Köpek',
  selectedPatientId: '',
  selectedSymptoms: new Set(),
  searchQuery: '',

  groups: [
    {
      name: 'Gastrointestinal',
      items: ['Kusma', 'İshal', 'Kanlı ishal', 'İştahsızlık', 'Karın ağrısı', 'Karın şişliği', 'Öğürme / Başarısız kusma', 'Dışkı yapamama']
    },
    {
      name: 'Solunum & Kardiyak',
      items: ['Öksürük', 'Burun/göz akıntısı', 'Solunum güçlüğü', 'Hızlı nefes alma', 'Taşikardi', 'Bradikardi', 'Üfürüm / Aritmi']
    },
    {
      name: 'Üriner & Endokrin',
      items: ['Aşırı su içme (PD)', 'Sık idrara çıkma (PU)', 'İdrar yapamama / Zorlanma', 'İştah artışı', 'Kilo kaybı', 'Ağız kokusu', 'Vajinal akıntı']
    },
    {
      name: 'Nörolojik & Davranış',
      items: ['Nöbet', 'Ataksi / Denge kaybı', 'Arka bacak felci', 'Huzursuzluk']
    },
    {
      name: 'Deri, Kas & İskelet',
      items: ['Topallık', 'Tüy dökülmesi / Kaşıntı', 'Ağrı / Şişlik', 'Lenfadenopati']
    },
    {
      name: 'Genel / Vital',
      items: ['Halsizlik', 'Ateş', 'Dehidrasyon']
    }
  ],

  render(container, params = {}) {
    if (params.patientId) {
      const p = DB.patients.getById(params.patientId);
      if (p) {
        this.selectedPatientId = p.id;
        this.selectedSpecies = p.species || 'Köpek';
      }
    }

    const patients = DB.patients.getAll();
    const speciesList = ['Köpek', 'Kedi', 'At', 'Sığır', 'Tavşan'];

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title" style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--accent);display:inline-flex;"><i data-lucide="git-branch"></i></span>
            Diferansiyel Tanı Motoru
          </h1>
          <p class="page-subtitle">Türe göre klinik bulguları seçin, olasılık sıralı ayırıcı tanıları görün</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-outline btn-sm" onclick="SymptomChecker.clearAll()">
            <i data-lucide="rotate-ccw"></i>Temizle
          </button>
        </div>
      </div>

      <div class="dx-layout">
        <!-- Left: Symptom Selector -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="stethoscope"></i>Belirti Seçimi</div>
            <span class="badge-tag accent" id="dx-selected-count">${this.selectedSymptoms.size} seçili</span>
          </div>
          <div class="card-body">
            <div class="form-row" style="margin-bottom: var(--space-4);">
              <div class="form-group">
                <label>Hasta Türü</label>
                <select id="dx-species" onchange="SymptomChecker.setSpecies(this.value)">
                  ${speciesList.map(s => `<option value="${s}" ${s === this.selectedSpecies ? 'selected' : ''}>${UI.speciesEmoji(s)} ${s}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label>Kayıtlı Hasta (isteğe bağlı)</label>
                <select id="dx-patient" onchange="SymptomChecker.selectPatient(this.value)">
                  <option value="">— Seçilmedi —</option>
                  ${patients.map(p => `<option value="${p.id}" ${p.id === this.selectedPatientId ? 'selected' : ''}>${p.name} (${p.species})</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="search-input-wrap" style="margin-bottom: var(--space-3);">
              <i data-lucide="search"></i>
              <input type="text" id="dx-symptom-search" placeholder="Belirti ara (kusma, ateş, öksürük...)" value="${this.searchQuery}" oninput="SymptomChecker.filterSymptoms(this.value)" />
            </div>

            <div id="dx-groups-container">
              ${this.renderGroupsHTML()}
            </div>
          </div>
        </div>

        <!-- Right: Ranked Differentials -->
        <div>
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i data-lucide="sparkles"></i>Olası Diferansiyel Tanılar</div>
              <span class="badge-tag muted" id="dx-match-count">0 eşleşme</span>
            </div>
            <div class="card-body" id="dx-results">
              ${this.renderResultsHTML()}
            </div>
          </div>
        </div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  renderGroupsHTML() {
    const q = (this.searchQuery || '').toLowerCase();
    return this.groups.map(g => {
      const filtered = q ? g.items.filter(i => i.toLowerCase().includes(q)) : g.items;
      if (filtered.length === 0) return '';
      return `
        <div class="symptom-group-title">${g.name}</div>
        <div class="symptom-chips">
          ${filtered.map(item => {
            const safe = item.replace(/'/g, "\\'");
            return `<button type="button" class="symptom-chip ${this.selectedSymptoms.has(item) ? 'selected' : ''}" onclick="SymptomChecker.toggleSymptom('${safe}', this)">${item}</button>`;
          }).join('')}
        </div>
      `;
    }).join('');
  },

  setSpecies(sp) {
    this.selectedSpecies = sp;
    this.updateResults();
  },

  selectPatient(id) {
    this.selectedPatientId = id;
    if (!id) return;
    const p = DB.patients.getById(id);
    if (p && p.species) {
      this.selectedSpecies = p.species;
      const sel = document.getElementById('dx-species');
      if (sel) sel.value = p.species;
      this.updateResults();
    }
  },

  filterSymptoms(q) {
    this.searchQuery = q;
    const el = document.getElementById('dx-groups-container');
    if (el) el.innerHTML = this.renderGroupsHTML();
  },

  toggleSymptom(sym, btn) {
    if (this.selectedSymptoms.has(sym)) {
      this.selectedSymptoms.delete(sym);
      btn.classList.remove('selected');
    } else {
      this.selectedSymptoms.add(sym);
      btn.classList.add('selected');
    }
    const c = document.getElementById('dx-selected-count');
    if (c) c.textContent = `${this.selectedSymptoms.size} seçili`;
    this.updateResults();
  },

  clearAll() {
    this.selectedSymptoms.clear();
    this.searchQuery = '';
    const inp = document.getElementById('dx-symptom-search');
    if (inp) inp.value = '';
    const gc = document.getElementById('dx-groups-container');
    if (gc) gc.innerHTML = this.renderGroupsHTML();
    const c = document.getElementById('dx-selected-count');
    if (c) c.textContent = '0 seçili';
    this.updateResults();
  },

  computeMatches() {
    if (this.selectedSymptoms.size === 0) return [];
    const selectedArr = [...this.selectedSymptoms];

    return DISEASES_DB
      .filter(d => d.species.includes(this.selectedSpecies))
      .map(d => {
        const dSyms = d.symptoms || [];
        const matched = dSyms.filter(s => this.selectedSymptoms.has(s));
        if (matched.length === 0) return null;
        const missing = dSyms.filter(s => !this.selectedSymptoms.has(s));
        const recall = matched.length / Math.max(1, selectedArr.length);
        const coverage = matched.length / Math.max(1, dSyms.length);
        const emergencyBonus = d.system.includes('ACİL') ? 8 : 0;
        const score = Math.min(98, Math.round((recall * 55 + coverage * 37) + emergencyBonus));
        return { disease: d, matched, missing, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);
  },

  updateResults() {
    const res = document.getElementById('dx-results');
    if (!res) return;
    res.innerHTML = this.renderResultsHTML();
    UI.refreshIcons(res);
  },

  renderResultsHTML() {
    const matches = this.computeMatches();
    const countEl = document.getElementById('dx-match-count');
    if (countEl) countEl.textContent = `${matches.length} eşleşme`;

    if (this.selectedSymptoms.size === 0) {
      return UI.emptyState('git-branch', 'Belirti Seçerek Başlayın', 'Sol panelden gözlemlediğiniz klinik bulguları işaretleyin; sistem en olası ayırıcı tanıları ve ilk basamak testleri sıralayacaktır.');
    }

    if (matches.length === 0) {
      return UI.emptyState('search-x', 'Doğrudan Eşleşme Bulunamadı', `${this.selectedSpecies} için seçtiğiniz bulgularla eşleşen hastalık kaydı yok. Türü değiştirin veya ek belirti ekleyin.`);
    }

    const topDiffs = matches.slice(0, 4).map(m => m.disease.name).join(', ');

    return `
      <div class="alert-box info" style="margin-bottom: var(--space-4);">
        <i data-lucide="info"></i>
        <div>Bu sonuçlar klinik karar desteği ve eğitim amaçlıdır. Kesin tanı muayene ve laboratuvar bulguları ile hekim tarafından konulmalıdır.</div>
      </div>
      ${matches.slice(0, 6).map((m, idx) => {
        const d = m.disease;
        const isEmergency = d.system.includes('ACİL');
        return `
          <div class="diff-card">
            <div class="diff-header">
              <div>
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <strong style="font-size:var(--font-size-md);color:var(--text-primary);">${idx + 1}. ${d.name}</strong>
                  ${isEmergency ? `<span class="badge-tag danger">ACİL</span>` : ''}
                </div>
                <div style="font-size:11px;color:var(--accent);font-weight:600;margin-top:2px;">${d.system}</div>
              </div>
              <span class="diff-score-pill ${m.score >= 70 || isEmergency ? 'high' : ''}">%${m.score}</span>
            </div>
            <div class="diff-score-bar"><div class="diff-score-fill" style="width:${m.score}%;${isEmergency ? 'background:linear-gradient(90deg,#f59e0b,#ef4444);' : ''}"></div></div>

            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
              ${m.matched.map(s => `<span class="badge-tag success">✓ ${s}</span>`).join('')}
              ${m.missing.slice(0, 3).map(s => `<span class="badge-tag muted">+ ${s}</span>`).join('')}
            </div>

            ${(d.redFlags && d.redFlags.length) ? `
              <div style="font-size:11px;color:var(--emergency);background:var(--emergency-ghost);padding:6px 10px;border-radius:6px;margin-bottom:8px;">
                <strong>⚠ Kırmızı Bayrak:</strong> ${d.redFlags[0]}
              </div>
            ` : ''}

            ${(d.firstLineTests && d.firstLineTests.length) ? `
              <div style="font-size:11px;color:var(--text-secondary);margin-bottom:10px;">
                <strong>Önerilen İlk Testler:</strong> ${d.firstLineTests.join(' · ')}
              </div>
            ` : ''}

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" onclick="DiseaseBank.showDetail('${d.id}')">
                <i data-lucide="book-open"></i>Detay
              </button>
              <button class="btn btn-primary btn-sm" onclick="SymptomChecker.createCaseFromDx('${d.id}', '${topDiffs.replace(/'/g, '')}')">
                <i data-lucide="clipboard-plus"></i>Vaka Oluştur
              </button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  },

  createCaseFromDx(diseaseId, diffs) {
    const d = DISEASES_DB.find(x => x.id === diseaseId);
    const chief = [...this.selectedSymptoms].join(', ');
    Cases.showNewCaseModal(this.selectedPatientId || null, {
      chiefComplaint: chief,
      diagnoses: d ? `${d.name} (Şüpheli)` : '',
      differentials: diffs || ''
    });
  }
};
