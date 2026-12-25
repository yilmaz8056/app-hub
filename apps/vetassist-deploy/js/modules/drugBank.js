/* ===================================================
   VetAssist – Drug Bank Module
   =================================================== */

const DrugBank = {
  currentFilter: '',
  selectedDrug: null,

  render(container, params = {}) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">İlaç Bilgi Bankası</h1>
          <p class="page-subtitle">${MEDICATIONS_DB.length} ilaç kayıtlı · Örnek/Eğitim Verisi</p>
        </div>
      </div>

      <div class="alert-box info" style="margin-bottom: var(--space-5);">
        <i data-lucide="info"></i>
        <div>Bu bilgiler eğitim ve referans amaçlıdır. Klinik karar için güncel prospektüs, güncel kılavuzlar ve hastanın durumu esas alınmalıdır. İlaç dozları veteriner hekim tarafından değerlendirilmelidir.</div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <i data-lucide="search"></i>
          <input type="text" id="drug-search" placeholder="İlaç adı, etken madde, grup ara..."
            oninput="DrugBank.filter(this.value)" />
        </div>
        <select class="filter-select" id="drug-species-filter" onchange="DrugBank.filter(document.getElementById('drug-search').value)">
          <option value="">Tüm Türler</option>
          <option>Köpek</option>
          <option>Kedi</option>
          <option>At</option>
          <option>Sığır</option>
          <option>Tavşan</option>
        </select>
        <select class="filter-select" id="drug-group-filter" onchange="DrugBank.filter(document.getElementById('drug-search').value)">
          <option value="">Tüm Gruplar</option>
          <option>Antibiyotik</option>
          <option>Kortikosteroid</option>
          <option>NSAID</option>
          <option>Antiemetik</option>
          <option>Diüretik</option>
          <option>Kardiyolojik</option>
          <option>Analjezik</option>
          <option>Antikonvülzan</option>
        </select>
      </div>

      <div id="drug-grid" class="drug-grid">
        ${this.renderDrugCards(MEDICATIONS_DB)}
      </div>
    `;
    UI.refreshIcons(container);
  },

  renderDrugCards(drugs) {
    if (drugs.length === 0) {
      return UI.emptyState('pill', 'İlaç Bulunamadı', 'Arama kriterlerinizi değiştirin.');
    }
    return drugs.map(d => `
      <div class="drug-card" onclick="DrugBank.showDetail('${d.id}')">
        <div class="drug-card-header">
          <div class="drug-name">${d.name}</div>
          <div class="drug-generic">${d.genericName}</div>
        </div>
        <div class="drug-card-body">
          <div style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: var(--space-3);">${d.group}</div>
          <div class="drug-meta">
            ${d.species.map(s => `<span class="badge-tag muted">${UI.speciesEmoji(s)} ${s}</span>`).join('')}
          </div>
          <div style="margin-top: var(--space-3); font-size: var(--font-size-xs); color: var(--text-muted);">
            ${d.routes.join(' · ')}
          </div>
        </div>
      </div>
    `).join('');
  },

  filter(query) {
    const speciesFilter = document.getElementById('drug-species-filter')?.value;
    const groupFilter = document.getElementById('drug-group-filter')?.value;
    let results = MEDICATIONS_DB;

    if (query) {
      const q = query.toLowerCase();
      results = results.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.genericName.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q) ||
        d.indications?.toLowerCase().includes(q)
      );
    }
    if (speciesFilter) {
      results = results.filter(d => d.species.includes(speciesFilter));
    }
    if (groupFilter) {
      results = results.filter(d => d.group.toLowerCase().includes(groupFilter.toLowerCase()));
    }

    document.getElementById('drug-grid').innerHTML = this.renderDrugCards(results);
    UI.refreshIcons(document.getElementById('drug-grid'));
  },

  showDetail(drugId) {
    const drug = MEDICATIONS_DB.find(d => d.id === drugId);
    if (!drug) return;

    const user = DB.users.getCurrentUser();
    const isFav = user ? DB.favorites.isFavorite(user.id, 'drug', drugId) : false;

    const body = `
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-5);">
          <div>
            <h2 style="font-size: var(--font-size-2xl); font-weight: 800; color: var(--text-primary);">${drug.name}</h2>
            <p style="color: var(--accent); font-weight: 600;">${drug.genericName}</p>
            <p style="color: var(--text-secondary); font-size: var(--font-size-sm); margin-top: var(--space-1);">${drug.group}</p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="DrugBank.toggleFavorite('${drug.id}')" id="fav-btn-${drug.id}">
            <i data-lucide="${isFav ? 'heart' : 'heart'}"></i>${isFav ? 'Favoriden Çıkar' : 'Favorilere Ekle'}
          </button>
        </div>

        <div class="tab-bar">
          <button class="tab-btn active" onclick="switchTab(this, 'dt-overview')">Genel Bilgi</button>
          <button class="tab-btn" onclick="switchTab(this, 'dt-dosage')">Dozaj</button>
          <button class="tab-btn" onclick="switchTab(this, 'dt-safety')">Güvenlik</button>
        </div>

        <div id="dt-overview" class="tab-panel active">
          <div class="drug-detail-section">
            <div class="drug-detail-title">Türler</div>
            <div class="drug-meta" style="margin-bottom: var(--space-4);">
              ${drug.species.map(s => `<span class="badge-tag accent">${UI.speciesEmoji(s)} ${s}</span>`).join('')}
            </div>
          </div>
          <div class="drug-detail-section">
            <div class="drug-detail-title">Endikasyonlar</div>
            <div class="drug-detail-content">${drug.indications}</div>
          </div>
          <div class="drug-detail-section">
            <div class="drug-detail-title">Farmakoloji</div>
            <div class="drug-detail-content">${drug.pharmacology}</div>
          </div>
          <div class="drug-detail-section">
            <div class="drug-detail-title">Uygulama Yolları</div>
            <div class="drug-meta">${drug.routes.map(r => `<span class="badge-tag primary">${r}</span>`).join('')}</div>
          </div>
          <div class="drug-detail-section">
            <div class="drug-detail-title">Saklama</div>
            <div class="drug-detail-content">${drug.storage}</div>
          </div>
        </div>

        <div id="dt-dosage" class="tab-panel">
          <div class="drug-detail-section">
            <div class="drug-detail-title">Doz Bilgileri (Örnek Referans)</div>
            <table class="drug-dose-table">
              <thead><tr><th>Tür</th><th>Doz</th><th>Sıklık</th><th>Yol</th></tr></thead>
              <tbody>
                ${drug.dosage.map(d => `
                  <tr>
                    <td>${d.species}</td>
                    <td>${d.dose}</td>
                    <td>${d.freq || '—'}</td>
                    <td>${d.route || '—'}</td>
                  </tr>
                  ${d.note ? `<tr><td colspan="4" style="color: var(--warning); font-size: var(--font-size-xs); padding: 4px 12px;">⚠️ ${d.note}</td></tr>` : ''}
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="alert-box warning">
            <i data-lucide="alert-triangle"></i>
            <div>Doz bilgileri yalnızca referans amaçlıdır. Kesin dozaj için güncel prospektüs ve klinik kaynaklar kullanılmalı, veteriner hekim değerlendirmesi yapılmalıdır.</div>
          </div>
        </div>

        <div id="dt-safety" class="tab-panel">
          <div class="drug-detail-section">
            <div class="drug-detail-title">Kontrendikasyonlar</div>
            <div class="alert-box danger" style="margin: 0;">
              <i data-lucide="x-circle"></i>
              <div>${drug.contraindications}</div>
            </div>
          </div>
          <div class="drug-detail-section" style="margin-top: var(--space-4);">
            <div class="drug-detail-title">Yan Etkiler</div>
            <div class="drug-detail-content">${drug.sideEffects}</div>
          </div>
          <div class="drug-detail-section">
            <div class="drug-detail-title">İlaç Etkileşimleri</div>
            <div class="drug-detail-content">${drug.interactions}</div>
          </div>
          ${drug.warnings ? `
          <div class="drug-detail-section">
            <div class="drug-detail-title">Önemli Uyarılar</div>
            <div class="alert-box warning" style="margin: 0;">
              <i data-lucide="alert-triangle"></i>
              <div>${drug.warnings}</div>
            </div>
          </div>` : ''}
          <div class="drug-detail-section" style="margin-top: var(--space-4);">
            <div class="drug-detail-title">Kaynak</div>
            <div style="font-size: var(--font-size-xs); color: var(--text-muted);">
              📚 ${drug.source} (${drug.sourceDate})
            </div>
          </div>
        </div>
      </div>
    `;

    UI.openModal(`İlaç Detayı: ${drug.name}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
      <button class="btn btn-primary" onclick="navigateTo('calculator'); closeModal();">
        <i data-lucide="calculator"></i>Doz Hesapla
      </button>
    `, 'modal-lg');
  },

  toggleFavorite(drugId) {
    const user = DB.users.getCurrentUser();
    if (!user) return;
    const isNowFav = DB.favorites.toggle(user.id, 'drug', drugId);
    UI.showToast(isNowFav ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', 'success');
  }
};
