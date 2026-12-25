/* ===================================================
   VetAssist – Lab Info Module
   =================================================== */

const LabInfo = {
  currentCategory: 'Hematoloji',

  render(container, params = {}) {
    const categories = [...new Set(LAB_PARAMS_DB.map(p => p.category))];

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Lab Bilgi Merkezi</h1>
          <p class="page-subtitle">Referans aralıklar ve klinik yorum rehberi</p>
        </div>
      </div>

      <div class="alert-box warning" style="margin-bottom: var(--space-5);">
        <i data-lucide="alert-triangle"></i>
        <div>Referans aralıklar laboratuvara, cihaza ve türe göre değişkenlik gösterir. Sonuçlar mutlaka çalışılan laboratuvarın referans değerleri ile değerlendirilmeli ve veteriner hekim tarafından yorumlanmalıdır.</div>
      </div>

      <!-- Category Tabs -->
      <div class="lab-categories" style="margin-bottom: var(--space-5);">
        ${categories.map(cat => {
          const icons = { 'Hematoloji': 'droplet', 'Biyokimya': 'flask-conical', 'İdrar Analizi': 'test-tube', 'Elektrolitler': 'zap' };
          return `
            <button class="lab-category-btn ${cat === this.currentCategory ? 'active' : ''}"
              onclick="LabInfo.setCategory('${cat}', this)">
              <i data-lucide="${icons[cat] || 'bar-chart'}"></i>
              <span>${cat}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Search -->
      <div class="filter-bar" style="margin-bottom: var(--space-4);">
        <div class="search-input-wrap">
          <i data-lucide="search"></i>
          <input type="text" id="lab-search" placeholder="Parametre ara (ALT, kreatinin, glukoz...)"
            oninput="LabInfo.search(this.value)" />
        </div>
      </div>

      <!-- Parameters Grid -->
      <div id="lab-params-grid" class="lab-params-grid">
        ${this.renderParams(LAB_PARAMS_DB.filter(p => p.category === this.currentCategory))}
      </div>
    `;
    UI.refreshIcons(container);
  },

  setCategory(category, btn) {
    this.currentCategory = category;
    document.querySelectorAll('.lab-category-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const params = LAB_PARAMS_DB.filter(p => p.category === category);
    document.getElementById('lab-params-grid').innerHTML = this.renderParams(params);
    UI.refreshIcons(document.getElementById('lab-params-grid'));
  },

  search(query) {
    if (!query) {
      this.setCategory(this.currentCategory, document.querySelector('.lab-category-btn.active'));
      return;
    }
    const q = query.toLowerCase();
    const results = LAB_PARAMS_DB.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.fullName.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q)
    );
    document.getElementById('lab-params-grid').innerHTML = this.renderParams(results);
    UI.refreshIcons(document.getElementById('lab-params-grid'));
  },

  renderParams(params) {
    if (params.length === 0) {
      return `<div style="grid-column: 1/-1;">${UI.emptyState('flask-conical', 'Parametre Bulunamadı', '')}</div>`;
    }
    return params.map(p => `
      <div class="lab-param-card" onclick="LabInfo.showDetail('${p.id}')">
        <div class="lab-param-name">${p.name} <span style="font-weight:400; color: var(--text-muted);">– ${p.fullName}</span></div>
        <div class="lab-param-range">Birim: ${p.unit || '—'}</div>
        <div style="margin-top: var(--space-2); display: flex; flex-wrap: wrap; gap: var(--space-1);">
          ${Object.entries(p.refRange || {}).slice(0, 3).map(([species, range]) => `
            <span style="font-size: 10px; background: var(--surface-dark); padding: 2px 8px; border-radius: var(--radius-full); color: var(--text-secondary);">${species}: ${range}</span>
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
        <div style="margin-bottom: var(--space-5);">
          <h2 style="font-size: var(--font-size-2xl); font-weight: 800; color: var(--text-primary);">${param.name}</h2>
          <p style="color: var(--accent); font-weight: 600;">${param.fullName}</p>
          <p style="color: var(--text-muted); font-size: var(--font-size-sm);">Birim: ${param.unit || '—'} · ${param.category}</p>
        </div>

        <div class="drug-detail-section">
          <div class="drug-detail-title">Açıklama</div>
          <div class="drug-detail-content">${param.description}</div>
        </div>

        <div class="drug-detail-section">
          <div class="drug-detail-title">Referans Aralıkları (Türe Göre)</div>
          <div class="alert-box info" style="margin-bottom: var(--space-3);">
            <i data-lucide="info"></i>
            <div>Referans aralıklar laboratuvara ve cihaza göre değişiklik gösterebilir. Kullandığınız laboratuvarın aralıklarını esas alın.</div>
          </div>
          <div class="card">
            <div class="card-body" style="padding: var(--space-3);">
              ${Object.entries(param.refRange || {}).map(([species, range]) => `
                <div class="lab-ref-row">
                  <span class="lab-ref-species">${species}</span>
                  <span class="lab-ref-val">${range}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        ${param.high ? `
          <div class="drug-detail-section">
            <div class="drug-detail-title">Yüksekliğinin Olası Nedenleri</div>
            <div class="alert-box danger" style="margin: 0;">
              <i data-lucide="trending-up"></i>
              <div>${param.high}</div>
            </div>
          </div>
        ` : ''}

        ${param.low ? `
          <div class="drug-detail-section" style="margin-top: var(--space-4);">
            <div class="drug-detail-title">Düşüklüğünün Olası Nedenleri</div>
            <div class="alert-box success" style="margin: 0;">
              <i data-lucide="trending-down"></i>
              <div>${param.low}</div>
            </div>
          </div>
        ` : ''}

        ${param.clinical ? `
          <div class="drug-detail-section" style="margin-top: var(--space-4);">
            <div class="drug-detail-title">Klinik Önemi</div>
            <div class="alert-box info" style="margin: 0;">
              <i data-lucide="stethoscope"></i>
              <div>${param.clinical}</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    UI.openModal(`${param.name} – ${param.fullName}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
    `, 'modal-lg');
  }
};
