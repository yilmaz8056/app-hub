/* ===================================================
   VetAssist – Disease Bank Module
   =================================================== */

const DiseaseBank = {
  currentSpecies: '',
  currentSystem: '',

  render(container, params = {}) {
    const allSpecies = [...new Set(DISEASES_DB.flatMap(d => d.species))].sort();
    const allSystems = [...new Set(DISEASES_DB.map(d => d.system.split(' / ')[0]))].sort();

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Hastalık Bilgi Bankası</h1>
          <p class="page-subtitle">${DISEASES_DB.length} hastalık kayıtlı · Referans Amaçlı</p>
        </div>
      </div>

      <div class="alert-box info" style="margin-bottom: var(--space-5);">
        <i data-lucide="info"></i>
        <div>Bu bilgiler eğitim ve referans amaçlıdır. Kesin tanı ve tedavi kararları için güncel veteriner hekimlik kaynakları ve klinik değerlendirme esastır. Bilgiler güncelleme tarihleriyle birlikte sunulmaktadır.</div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <i data-lucide="search"></i>
          <input type="text" id="disease-search" placeholder="Hastalık adı, belirti, sistem ara..."
            oninput="DiseaseBank.filter(this.value)" />
        </div>
      </div>

      <div class="disease-filter-chips" id="species-chips">
        <button class="chip active" onclick="DiseaseBank.filterSpecies('', this)">Tüm Türler</button>
        ${allSpecies.map(s => `<button class="chip" onclick="DiseaseBank.filterSpecies('${s}', this)">${UI.speciesEmoji(s)} ${s}</button>`).join('')}
      </div>

      <div id="disease-grid" class="disease-grid">
        ${this.renderDiseaseCards(DISEASES_DB)}
      </div>
    `;
    UI.refreshIcons(container);
  },

  renderDiseaseCards(diseases) {
    if (diseases.length === 0) {
      return UI.emptyState('microscope', 'Hastalık Bulunamadı', 'Arama kriterlerinizi değiştirin.');
    }
    return diseases.map(d => `
      <div class="disease-card" onclick="DiseaseBank.showDetail('${d.id}')">
        <div style="display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-2);">
          ${d.species.slice(0, 3).map(s => `<span style="font-size: 18px;">${UI.speciesEmoji(s)}</span>`).join('')}
        </div>
        <div class="disease-name">${d.name}</div>
        <div class="disease-system">${d.system}</div>
        <div class="disease-preview">${d.etiology}</div>
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-1); margin-top: var(--space-3);">
          ${d.species.map(s => `<span class="badge-tag muted">${s}</span>`).join('')}
        </div>
      </div>
    `).join('');
  },

  filterSpecies(species, btn) {
    this.currentSpecies = species;
    document.querySelectorAll('#species-chips .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    this.applyFilters();
  },

  filter(query) {
    this.currentQuery = query;
    this.applyFilters();
  },

  applyFilters() {
    let results = DISEASES_DB;
    if (this.currentSpecies) {
      results = results.filter(d => d.species.includes(this.currentSpecies));
    }
    if (this.currentQuery) {
      const q = this.currentQuery.toLowerCase();
      results = results.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.system.toLowerCase().includes(q) ||
        d.etiology?.toLowerCase().includes(q) ||
        d.signs?.toLowerCase().includes(q)
      );
    }
    document.getElementById('disease-grid').innerHTML = this.renderDiseaseCards(results);
    UI.refreshIcons(document.getElementById('disease-grid'));
  },

  showDetail(diseaseId) {
    const disease = DISEASES_DB.find(d => d.id === diseaseId);
    if (!disease) return;

    const user = DB.users.getCurrentUser();
    const isFav = user ? DB.favorites.isFavorite(user.id, 'disease', diseaseId) : false;

    const sections = [
      { title: 'Etiyoloji', content: disease.etiology, icon: 'microscope' },
      { title: 'Patogenez', content: disease.pathogenesis, icon: 'git-branch' },
      { title: 'Klinik Belirtiler', content: disease.signs, icon: 'activity' },
      { title: 'Tanı', content: disease.diagnosis, icon: 'search' },
      { title: 'Diferansiyel Tanılar', content: disease.differentials, icon: 'git-fork' },
      { title: 'Laboratuvar Bulguları', content: disease.labFindings, icon: 'flask-conical' },
      { title: 'Tedavi', content: disease.treatment, icon: 'pill' },
      { title: 'Korunma', content: disease.prevention, icon: 'shield-check' },
      { title: 'Prognoz', content: disease.prognosis, icon: 'trending-up' },
    ];

    const body = `
      <div>
        <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: var(--space-5);">
          <div>
            <h2 style="font-size: var(--font-size-xl); font-weight: 800; color: var(--text-primary);">${disease.name}</h2>
            <p style="color: var(--accent); font-weight: 600; margin-top: 4px;">${disease.system}</p>
            <div style="display: flex; gap: var(--space-2); flex-wrap: wrap; margin-top: var(--space-3);">
              ${disease.species.map(s => `<span class="badge-tag muted">${UI.speciesEmoji(s)} ${s}</span>`).join('')}
            </div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="DiseaseBank.toggleFavorite('${disease.id}')">
            <i data-lucide="heart"></i>${isFav ? 'Favoriden Çıkar' : 'Favorilere Ekle'}
          </button>
        </div>

        ${sections.map(s => s.content ? `
          <div class="accordion-item">
            <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
              <span style="display: flex; align-items: center; gap: var(--space-2);">
                <i data-lucide="${s.icon}" style="width: 16px; height: 16px; color: var(--accent);"></i>
                ${s.title}
              </span>
              <i data-lucide="chevron-down"></i>
            </button>
            <div class="accordion-content">${s.content}</div>
          </div>
        ` : '').join('')}

        <div style="margin-top: var(--space-5); padding: var(--space-4); background: var(--surface); border-radius: var(--radius);">
          <div style="font-size: var(--font-size-xs); color: var(--text-muted);">
            📚 Kaynak: ${disease.source} (${disease.sourceDate})
          </div>
        </div>

        <div class="alert-box warning" style="margin-top: var(--space-3);">
          <i data-lucide="alert-triangle"></i>
          <div>Bu bilgiler eğitim amaçlıdır. Kesin tanı ve tedavi için güncel kaynaklara ve veteriner hekime başvurunuz.</div>
        </div>
      </div>
    `;

    UI.openModal(`${disease.name}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
    `, 'modal-lg');
  },

  toggleFavorite(diseaseId) {
    const user = DB.users.getCurrentUser();
    if (!user) return;
    const isNow = DB.favorites.toggle(user.id, 'disease', diseaseId);
    UI.showToast(isNow ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', 'success');
  }
};
