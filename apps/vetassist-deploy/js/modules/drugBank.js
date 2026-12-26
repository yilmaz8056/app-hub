/* ===================================================
   VetAssist Pro v2.0 – Drug Bank & Interaction Checker
   =================================================== */

const DrugBank = {
  activeTab: 'list',
  favOnly: false,
  selectedForCheck: new Set(),
  checkSpecies: 'Köpek',

  render(container, params = {}) {
    if (params.tab) this.activeTab = params.tab;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">İlaç Bankası & Etkileşim</h1>
          <p class="page-subtitle">${MEDICATIONS_DB.length} veteriner ilaç · ${DRUG_INTERACTIONS_DB.length} etkileşim ve tür kontrendikasyon kuralı</p>
        </div>
      </div>

      <div class="tab-bar" style="margin-bottom: var(--space-5);">
        <button class="tab-btn ${this.activeTab === 'list' ? 'active' : ''}" onclick="DrugBank.switchTab('list', this)">
          <i data-lucide="pill"></i>İlaç Rehberi (${MEDICATIONS_DB.length})
        </button>
        <button class="tab-btn ${this.activeTab === 'interactions' ? 'active' : ''}" onclick="DrugBank.switchTab('interactions', this)">
          <i data-lucide="shield-alert"></i>Etkileşim Kontrolcüsü
        </button>
      </div>

      <div id="drug-tab-list" class="tab-panel ${this.activeTab === 'list' ? 'active' : ''}">
        <div class="filter-bar">
          <div class="search-input-wrap">
            <i data-lucide="search"></i>
            <input type="text" id="drug-search" placeholder="İlaç adı, etken madde, grup ara..." oninput="DrugBank.filter(this.value)" />
          </div>
          <select class="filter-select" id="drug-species-filter" onchange="DrugBank.filter(document.getElementById('drug-search').value)">
            <option value="">Tüm Türler</option>
            <option>Köpek</option><option>Kedi</option><option>At</option><option>Sığır</option><option>Tavşan</option><option>Kuş</option>
          </select>
          <button class="btn ${this.favOnly ? 'btn-primary' : 'btn-outline'} btn-sm" id="drug-fav-filter-btn" onclick="DrugBank.toggleFavFilter()">
            <i data-lucide="heart"></i>Favoriler
          </button>
        </div>
        <div id="drug-grid" class="drug-grid">${this.renderDrugCards(this.getFilteredDrugs(''))}</div>
      </div>

      <div id="drug-tab-interactions" class="tab-panel ${this.activeTab === 'interactions' ? 'active' : ''}">
        ${this.renderInteractionCheckerHTML()}
      </div>
    `;
    UI.refreshIcons(container);
  },

  switchTab(tab, btn) {
    this.activeTab = tab;
    const bar = btn.closest('.tab-bar');
    bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('drug-tab-list')?.classList.toggle('active', tab === 'list');
    document.getElementById('drug-tab-interactions')?.classList.toggle('active', tab === 'interactions');
  },

  toggleFavFilter() {
    this.favOnly = !this.favOnly;
    const btn = document.getElementById('drug-fav-filter-btn');
    if (btn) btn.className = `btn ${this.favOnly ? 'btn-primary' : 'btn-outline'} btn-sm`;
    this.filter(document.getElementById('drug-search')?.value || '');
  },

  getFilteredDrugs(query) {
    const sp = document.getElementById('drug-species-filter')?.value;
    const user = DB.users.getCurrentUser();
    let results = MEDICATIONS_DB;
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(d =>
        d.name.toLowerCase().includes(q) || d.genericName.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q) || d.indications?.toLowerCase().includes(q)
      );
    }
    if (sp) results = results.filter(d => d.species.includes(sp));
    if (this.favOnly && user) {
      results = results.filter(d => DB.favorites.isFavorite(user.id, 'drug', d.id));
    }
    return results;
  },

  filter(query) {
    const grid = document.getElementById('drug-grid');
    if (grid) {
      grid.innerHTML = this.renderDrugCards(this.getFilteredDrugs(query));
      UI.refreshIcons(grid);
    }
  },

  renderDrugCards(drugs) {
    if (drugs.length === 0) return UI.emptyState('pill', 'İlaç Bulunamadı', 'Arama kriterlerinizi değiştirin.');
    const user = DB.users.getCurrentUser();
    return drugs.map(d => {
      const isFav = user ? DB.favorites.isFavorite(user.id, 'drug', d.id) : false;
      return `
        <div class="drug-card" onclick="DrugBank.showDetail('${d.id}')">
          <div class="drug-card-header" style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
            <div>
              <div class="drug-name">${d.name}</div>
              <div class="drug-generic">${d.genericName}</div>
            </div>
            ${isFav ? `<span style="color:#fda4af;font-size:15px;">❤</span>` : ''}
          </div>
          <div class="drug-card-body">
            <div style="font-size:var(--font-size-sm);color:var(--text-secondary);margin-bottom:var(--space-2);">${d.group}</div>
            <div class="drug-meta">${d.species.map(s => `<span class="badge-tag muted">${UI.speciesEmoji(s)} ${s}</span>`).join('')}</div>
            <div style="margin-top:var(--space-3);font-size:11px;color:var(--text-muted);display:flex;justify-content:space-between;">
              <span>${d.routes.join(' · ')}</span>
              ${d.defaultDose ? `<span class="mono" style="color:var(--accent);font-weight:700;">~${d.defaultDose} mg/kg</span>` : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  /* ---------- Interaction Checker ---------- */
  renderInteractionCheckerHTML() {
    return `
      <div class="card" style="margin-bottom:var(--space-5);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="shield-alert"></i>İlaç – İlaç & Tür Güvenlik Kontrolü</div>
          <button class="btn btn-ghost btn-sm" onclick="DrugBank.clearInteractionCheck()">Temizle</button>
        </div>
        <div class="card-body">
          <div class="form-group" style="max-width:260px;margin-bottom:var(--space-4);">
            <label>Hasta Türü</label>
            <select id="ix-species" onchange="DrugBank.checkSpecies=this.value; DrugBank.refreshInteractionResults();">
              ${['Köpek', 'Kedi', 'At', 'Sığır', 'Tavşan'].map(s => `<option value="${s}" ${s === this.checkSpecies ? 'selected' : ''}>${UI.speciesEmoji(s)} ${s}</option>`).join('')}
            </select>
          </div>
          <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-bottom:8px;">KONTROL EDİLECEK İLAÇLARI SEÇİN (1–5 ilaç):</div>
          <div class="interaction-chips">
            ${MEDICATIONS_DB.map(d => `<button type="button" class="interaction-pill ${this.selectedForCheck.has(d.id) ? 'active' : ''}" onclick="DrugBank.toggleCheckDrug('${d.id}', this)">${d.name}</button>`).join('')}
          </div>
        </div>
      </div>
      <div id="ix-results">${this.buildInteractionResultsHTML()}</div>
    `;
  },

  toggleCheckDrug(drugId, btn) {
    if (this.selectedForCheck.has(drugId)) {
      this.selectedForCheck.delete(drugId);
      btn.classList.remove('active');
    } else {
      if (this.selectedForCheck.size >= 5) {
        UI.showToast('En fazla 5 ilaç seçebilirsiniz', 'warning'); return;
      }
      this.selectedForCheck.add(drugId);
      btn.classList.add('active');
    }
    this.refreshInteractionResults();
  },

  clearInteractionCheck() {
    this.selectedForCheck.clear();
    const wrap = document.getElementById('drug-tab-interactions');
    if (wrap) { wrap.innerHTML = this.renderInteractionCheckerHTML(); UI.refreshIcons(wrap); }
  },

  refreshInteractionResults() {
    const el = document.getElementById('ix-results');
    if (el) { el.innerHTML = this.buildInteractionResultsHTML(); UI.refreshIcons(el); }
  },

  buildInteractionResultsHTML() {
    const selected = [...this.selectedForCheck].map(id => MEDICATIONS_DB.find(d => d.id === id)).filter(Boolean);
    if (selected.length === 0) {
      return UI.emptyState('shield-check', 'İlaç Seçin', 'Tür kontrendikasyonu ve ilaç-ilaç etkileşimlerini analiz etmek için yukarıdan ilaçları işaretleyin.');
    }

    const alerts = [];
    // Species checks
    selected.forEach(d => {
      DRUG_INTERACTIONS_DB.forEach(rule => {
        if (rule.species === this.checkSpecies && rule.drugId === d.id) {
          alerts.push({ ...rule, pair: `${this.checkSpecies} + ${d.name}` });
        }
      });
    });
    // Pair checks
    for (let i = 0; i < selected.length; i++) {
      for (let j = i + 1; j < selected.length; j++) {
        const d1 = selected[i], d2 = selected[j];
        DRUG_INTERACTIONS_DB.forEach(rule => {
          if (rule.classes &&
            ((rule.classes[0] === d1.drugClass && rule.classes[1] === d2.drugClass) ||
             (rule.classes[1] === d1.drugClass && rule.classes[0] === d2.drugClass))) {
            alerts.push({ ...rule, pair: `${d1.name} + ${d2.name}` });
          }
        });
      }
    }

    if (alerts.length === 0) {
      return `
        <div class="interaction-card safe">
          <div style="font-weight:700;color:var(--success);margin-bottom:4px;">✅ Bilinen Kritik Etkileşim Saptanmadı</div>
          <p style="font-size:var(--font-size-sm);color:var(--text-secondary);">
            <strong>${this.checkSpecies}</strong> için seçilen (${selected.map(d => d.name).join(', ')}) kombinasyonunda kayıtlı yüksek riskli etkileşim bulunmuyor. Yine de güncel prospektüsü kontrol ediniz.
          </p>
        </div>
      `;
    }

    return alerts.sort((a, b) => (a.severity === 'severe' ? -1 : 1)).map(a => `
      <div class="interaction-card ${a.severity}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
          <strong style="color:${a.severity === 'severe' ? 'var(--emergency)' : 'var(--warning)'};">${a.severity === 'severe' ? '🚫' : '⚠️'} ${a.title}</strong>
          <span class="badge-tag ${a.severity === 'severe' ? 'danger' : 'warning'}">${a.pair}</span>
        </div>
        <p style="font-size:var(--font-size-sm);color:var(--text-primary);line-height:1.55;">${a.desc}</p>
      </div>
    `).join('');
  },

  showDetail(drugId) {
    const drug = MEDICATIONS_DB.find(d => d.id === drugId);
    if (!drug) return;
    const user = DB.users.getCurrentUser();
    const isFav = user ? DB.favorites.isFavorite(user.id, 'drug', drugId) : false;

    const body = `
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-5);flex-wrap:wrap;gap:10px;">
          <div>
            <h2 style="font-size:var(--font-size-2xl);font-weight:800;color:var(--text-primary);">${drug.name}</h2>
            <p style="color:var(--accent);font-weight:600;">${drug.genericName}</p>
            <p style="color:var(--text-secondary);font-size:var(--font-size-sm);">${drug.group}</p>
          </div>
          <button class="btn ${isFav ? 'btn-danger' : 'btn-outline'} btn-sm" onclick="DrugBank.toggleFavorite('${drug.id}', this)">
            <i data-lucide="heart"></i>${isFav ? 'Favoriden Çıkar' : 'Favorilere Ekle'}
          </button>
        </div>

        <div class="tab-bar">
          <button class="tab-btn active" onclick="switchTab(this, 'dt-overview')">Genel</button>
          <button class="tab-btn" onclick="switchTab(this, 'dt-dosage')">Dozaj</button>
          <button class="tab-btn" onclick="switchTab(this, 'dt-safety')">Güvenlik</button>
        </div>

        <div id="dt-overview" class="tab-panel active">
          <div class="drug-detail-section"><div class="drug-detail-title">Türler</div><div class="drug-meta">${drug.species.map(s => `<span class="badge-tag accent">${UI.speciesEmoji(s)} ${s}</span>`).join('')}</div></div>
          <div class="drug-detail-section"><div class="drug-detail-title">Endikasyonlar</div><div class="drug-detail-content">${drug.indications}</div></div>
          <div class="drug-detail-section"><div class="drug-detail-title">Farmakoloji</div><div class="drug-detail-content">${drug.pharmacology}</div></div>
          <div class="drug-detail-section"><div class="drug-detail-title">Saklama</div><div class="drug-detail-content">${drug.storage}</div></div>
        </div>

        <div id="dt-dosage" class="tab-panel">
          <table class="drug-dose-table">
            <thead><tr><th>Tür</th><th>Doz</th><th>Sıklık</th><th>Yol</th></tr></thead>
            <tbody>
              ${drug.dosage.map(d => `
                <tr><td>${d.species}</td><td>${d.dose}</td><td>${d.freq || '—'}</td><td>${d.route || '—'}</td></tr>
                ${d.note ? `<tr><td colspan="4" style="color:var(--warning);font-size:12px;">⚠ ${d.note}</td></tr>` : ''}
              `).join('')}
            </tbody>
          </table>
        </div>

        <div id="dt-safety" class="tab-panel">
          <div class="alert-box danger" style="margin-bottom:var(--space-3);"><i data-lucide="x-circle"></i><div><strong>Kontrendikasyon:</strong> ${drug.contraindications}</div></div>
          <div class="drug-detail-section"><div class="drug-detail-title">Yan Etkiler</div><div class="drug-detail-content">${drug.sideEffects}</div></div>
          <div class="drug-detail-section"><div class="drug-detail-title">İlaç Etkileşimleri</div><div class="drug-detail-content">${drug.interactions}</div></div>
          ${drug.warnings ? `<div class="alert-box warning" style="margin-top:var(--space-3);"><i data-lucide="alert-triangle"></i><div>${drug.warnings}</div></div>` : ''}
          <div style="font-size:11px;color:var(--text-muted);margin-top:var(--space-3);">📚 ${drug.source} (${drug.sourceDate})</div>
        </div>
      </div>
    `;

    UI.openModal(`İlaç Detayı: ${drug.name}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
      <button class="btn btn-primary" onclick="closeModal(); navigateTo('calculator', {calc:'dose', drugName:'${drug.name}', dose:${drug.defaultDose || 0}, conc:${drug.defaultConc || 0}});">
        <i data-lucide="calculator"></i>Doz Hesaplayıcıda Aç
      </button>
    `, 'modal-lg');
  },

  toggleFavorite(drugId, btnEl) {
    const user = DB.users.getCurrentUser();
    if (!user) return;
    const isNowFav = DB.favorites.toggle(user.id, 'drug', drugId);
    if (btnEl) {
      btnEl.className = `btn ${isNowFav ? 'btn-danger' : 'btn-outline'} btn-sm`;
      btnEl.innerHTML = `<i data-lucide="heart"></i>${isNowFav ? 'Favoriden Çıkar' : 'Favorilere Ekle'}`;
      UI.refreshIcons(btnEl);
    }
    this.filter(document.getElementById('drug-search')?.value || '');
    UI.showToast(isNowFav ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', 'success');
  }
};
