/* ===================================================
   VetAssist Pro v2.0 – Clinical Calculator Suite (9 Tools)
   Includes Patient Linking, Transfusion/ETT, History & Copy
   =================================================== */

const Calculator = {
  currentCalc: 'dose',
  linkedPatientId: '',
  lastCopyText: '',

  render(container, params = {}) {
    if (params.calc) this.currentCalc = params.calc;
    if (params.patientId) this.linkedPatientId = params.patientId;

    const patients = DB.patients.getAll().filter(p => p.weight > 0);
    const linked = this.linkedPatientId ? DB.patients.getById(this.linkedPatientId) : null;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Klinik Hesaplayıcı</h1>
          <p class="page-subtitle">9 profesyonel veteriner hesaplama aracı + hasta bağlantısı</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-outline btn-sm" onclick="Calculator.showHistoryModal()">
            <i data-lucide="history"></i>Geçmiş (${DB.calcHistory.getAll().length})
          </button>
        </div>
      </div>

      <!-- Patient Link Bar -->
      <div class="calc-patient-bar">
        <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:240px;">
          <i data-lucide="link-2" style="color:var(--accent);width:18px;height:18px;"></i>
          <select id="calc-patient-link" onchange="Calculator.linkPatient(this.value)" style="flex:1;padding:0.45rem 0.75rem;border:1.5px solid var(--border);border-radius:var(--radius);background:var(--surface);color:var(--text-primary);font-size:var(--font-size-sm);">
            <option value="">Hasta bağla (tüm hesaplayıcılarda kiloyu otomatik doldur)</option>
            ${patients.map(p => `<option value="${p.id}" ${p.id === this.linkedPatientId ? 'selected' : ''}>${UI.speciesEmoji(p.species)} ${p.name} (${p.species}, ${p.weight} kg)</option>`).join('')}
          </select>
        </div>
        ${linked ? `<span class="badge-tag accent">${UI.speciesEmoji(linked.species)} ${linked.name} · ${linked.weight} kg bağlı</span>` : ''}
      </div>

      <!-- Categories -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:var(--space-2);margin-bottom:var(--space-5);">
        ${[
          { id: 'dose', icon: 'pill', label: 'İlaç Dozu' },
          { id: 'fluid', icon: 'droplets', label: 'Sıvı Tedavisi' },
          { id: 'cri', icon: 'activity', label: 'CRI İnfüzyon' },
          { id: 'transfusion', icon: 'heart-pulse', label: 'Transfüzyon & ETT' },
          { id: 'energy', icon: 'flame', label: 'Enerji (RER/MER)' },
          { id: 'bsa', icon: 'circle-dot', label: 'BSA (m²)' },
          { id: 'concentration', icon: 'flask-conical', label: 'Konsantrasyon' },
          { id: 'gestation', icon: 'baby', label: 'Gebelik' },
          { id: 'unit', icon: 'ruler', label: 'Birim Dönüşüm' },
        ].map(c => `
          <button class="calc-category-btn ${c.id === this.currentCalc ? 'active' : ''}" onclick="Calculator.switchCalc('${c.id}', this)">
            <i data-lucide="${c.icon}"></i>
            <span>${c.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="calc-workspace" id="calc-workspace">
        ${this.renderCalc(this.currentCalc)}
      </div>
    `;
    UI.refreshIcons(container);

    // Pre-fill from linked patient or params (e.g. DrugBank deep link)
    setTimeout(() => {
      if (params.drugName && document.getElementById('d-name')) document.getElementById('d-name').value = params.drugName;
      if (params.dose && document.getElementById('d-dose')) document.getElementById('d-dose').value = params.dose;
      if (params.conc && document.getElementById('d-conc')) document.getElementById('d-conc').value = params.conc;
      this.applyLinkedWeight();
      if (params.dose && this.currentCalc === 'dose' && document.getElementById('d-weight')?.value) {
        this.calcDose();
      }
      if (this.currentCalc === 'concentration') this.updateConcFields();
    }, 30);
  },

  linkPatient(id) {
    this.linkedPatientId = id;
    this.applyLinkedWeight();
    if (id) {
      const p = DB.patients.getById(id);
      UI.showToast(`${p?.name} (${p?.weight} kg) bağlandı`, 'info', 2000);
    }
  },

  applyLinkedWeight() {
    if (!this.linkedPatientId) return;
    const p = DB.patients.getById(this.linkedPatientId);
    if (!p || !p.weight) return;
    ['d-weight', 'fl-weight', 'cri-weight', 'en-weight', 'bsa-weight', 'tr-weight'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = p.weight;
    });
    const spMap = { 'Köpek': 'dog', 'Kedi': 'cat', 'Tavşan': 'rabbit' };
    if (spMap[p.species]) {
      ['en-species', 'bsa-species', 'tr-species'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = spMap[p.species];
      });
    }
  },

  switchCalc(calcId, btn) {
    this.currentCalc = calcId;
    document.querySelectorAll('.calc-category-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const workspace = document.getElementById('calc-workspace');
    workspace.innerHTML = this.renderCalc(calcId);
    UI.refreshIcons(workspace);
    this.applyLinkedWeight();
    if (calcId === 'concentration') this.updateConcFields();
  },

  copyResult(text) {
    const t = text || this.lastCopyText;
    if (!t) return;
    navigator.clipboard?.writeText(t).then(() => UI.showToast('Sonuç panoya kopyalandı', 'success'))
      .catch(() => UI.showToast('Kopyalanamadı', 'warning'));
  },

  showHistoryModal() {
    const list = DB.calcHistory.getAll();
    const body = list.length === 0
      ? UI.emptyState('history', 'Geçmiş Boş', 'Yaptığınız hesaplamalar otomatik burada saklanır.')
      : `<div style="display:flex;flex-direction:column;gap:8px;">
          ${list.map(h => `
            <div class="rx-item-card">
              <div>
                <div style="font-weight:700;font-size:13px;">${h.title}</div>
                <div class="mono" style="font-size:12px;color:var(--accent);">${h.result}</div>
                <div style="font-size:10px;color:var(--text-muted);">${UI.relativeTime(h.createdAt)}</div>
              </div>
              <button class="btn btn-ghost btn-sm" onclick="Calculator.copyResult('${h.result.replace(/'/g, '')}')"><i data-lucide="copy"></i></button>
            </div>
          `).join('')}
        </div>`;
    UI.openModal('Hesaplama Geçmişi', body, `
      <button class="btn btn-ghost" onclick="DB.calcHistory.clear(); closeModal(); UI.showToast('Geçmiş temizlendi','info')">Temizle</button>
      <button class="btn btn-primary" onclick="closeModal()">Kapat</button>
    `);
  },

  renderCalc(id) {
    switch (id) {
      case 'dose': return this.doseCalc();
      case 'fluid': return this.fluidCalc();
      case 'cri': return this.criCalc();
      case 'transfusion': return this.transfusionCalc();
      case 'energy': return this.energyCalc();
      case 'bsa': return this.bsaCalc();
      case 'unit': return this.unitCalc();
      case 'gestation': return this.gestationCalc();
      case 'concentration': return this.concentrationCalc();
      default: return '<div class="card-body">Seçim yapın</div>';
    }
  },

  doseCalc() {
    return `
      <div class="calc-header"><i data-lucide="pill"></i><h3>İlaç Doz Hesaplama</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group"><label>İlaç Adı</label><input type="text" id="d-name" placeholder="Örn: Amoksisilin" oninput="Calculator.calcDose()" /></div>
            <div class="form-row">
              <div class="form-group"><label>Kilo (kg) *</label><input type="number" id="d-weight" class="mono" placeholder="25" step="0.1" min="0.01" oninput="Calculator.calcDose()" /></div>
              <div class="form-group"><label>Doz (mg/kg) *</label><input type="number" id="d-dose" class="mono" placeholder="10" step="0.01" min="0" oninput="Calculator.calcDose()" /></div>
            </div>
            <div class="form-group"><label>Konsantrasyon (mg/mL)</label><input type="number" id="d-conc" class="mono" placeholder="50" step="0.1" min="0" oninput="Calculator.calcDose()" /></div>
            <div class="form-row">
              <div class="form-group"><label>Yol</label><select id="d-route"><option>PO</option><option>IV</option><option>IM</option><option>SC</option><option>Topikal</option></select></div>
              <div class="form-group"><label>Sıklık</label><select id="d-freq"><option value="SID">SID (1x1)</option><option value="BID">BID (2x1)</option><option value="TID">TID (3x1)</option><option value="QID">QID (4x1)</option></select></div>
            </div>
            <button class="btn btn-primary" onclick="Calculator.calcDose(true)"><i data-lucide="calculator"></i>Hesapla & Kaydet</button>
          </div>
          <div id="dose-result" style="display:flex;align-items:center;justify-content:center;">
            <div style="text-align:center;color:var(--text-muted);"><i data-lucide="calculator" style="width:44px;height:44px;opacity:0.3;display:block;margin:0 auto 10px;"></i><p>Değerleri girin</p></div>
          </div>
        </div>
      </div>
    `;
  },

  calcDose(save = false) {
    const weight = parseFloat(document.getElementById('d-weight')?.value);
    const dose = parseFloat(document.getElementById('d-dose')?.value);
    const conc = parseFloat(document.getElementById('d-conc')?.value);
    const drugName = document.getElementById('d-name')?.value || 'İlaç';
    const route = document.getElementById('d-route')?.value || '';
    const freq = document.getElementById('d-freq')?.value || '';
    const resultEl = document.getElementById('dose-result');
    if (!resultEl) return;
    if (!weight || !dose || weight <= 0 || dose < 0) {
      resultEl.innerHTML = `<div style="text-align:center;color:var(--text-muted);">Geçerli kilo ve doz girin</div>`;
      return;
    }
    const totalDose = weight * dose;
    const volume = conc > 0 ? totalDose / conc : null;
    this.lastCopyText = `${drugName}: ${totalDose.toFixed(2)} mg${volume ? ` (${volume.toFixed(2)} mL)` : ''} - ${route} ${freq} (${weight} kg × ${dose} mg/kg)`;
    if (save) DB.calcHistory.add({ title: `İlaç Dozu: ${drugName}`, result: this.lastCopyText });

    resultEl.innerHTML = `
      <div style="width:100%;">
        <div class="calc-result">
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">${drugName} (${route} · ${freq})</div>
          <div class="calc-result-value">${totalDose.toFixed(2)} mg</div>
          <div class="calc-result-label">${weight} kg × ${dose} mg/kg</div>
          ${volume !== null ? `
            <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);">
              <div class="mono" style="font-size:1.75rem;font-weight:800;color:var(--accent);">${volume.toFixed(2)} mL</div>
              <div style="font-size:12px;color:var(--text-secondary);">Çekilecek hacim (${conc} mg/mL)</div>
            </div>
          ` : ''}
          <button class="btn btn-outline btn-sm" style="margin-top:12px;" onclick="Calculator.copyResult()"><i data-lucide="copy"></i>Kopyala</button>
        </div>
        <div class="calc-steps" style="margin-top:12px;">Toplam: ${weight} × ${dose} = ${totalDose.toFixed(3)} mg${volume !== null ? `\nHacim : ${totalDose.toFixed(3)} ÷ ${conc} = ${volume.toFixed(3)} mL` : ''}</div>
      </div>
    `;
    UI.refreshIcons(resultEl);
  },

  fluidCalc() {
    return `
      <div class="calc-header"><i data-lucide="droplets"></i><h3>Sıvı Tedavisi Hesaplama</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group"><label>Kilo (kg) *</label><input type="number" id="fl-weight" class="mono" placeholder="10" step="0.1" /></div>
            <div class="form-group"><label>Dehidrasyon (%)</label><select id="fl-dehyd"><option value="0">%0</option><option value="5" selected>%5 (Hafif)</option><option value="7">%7 (Orta)</option><option value="10">%10 (Şiddetli)</option><option value="12">%12 (Çok Şiddetli)</option></select></div>
            <div class="form-row">
              <div class="form-group"><label>İdame (mL/kg/gün)</label><input type="number" id="fl-maint" value="50" /></div>
              <div class="form-group"><label>Ek Kayıp (mL)</label><input type="number" id="fl-ongoing" value="0" /></div>
            </div>
            <div class="form-group"><label>Süre (saat)</label><select id="fl-hours"><option value="4">4 saat</option><option value="6">6 saat</option><option value="12">12 saat</option><option value="24" selected>24 saat</option></select></div>
            <button class="btn btn-primary" onclick="Calculator.calcFluid()"><i data-lucide="droplets"></i>Hesapla</button>
          </div>
          <div id="fluid-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">Değerleri girin</p></div>
        </div>
      </div>
    `;
  },

  calcFluid() {
    const weight = parseFloat(document.getElementById('fl-weight')?.value);
    const dehyd = parseFloat(document.getElementById('fl-dehyd')?.value || 0) / 100;
    const maint = parseFloat(document.getElementById('fl-maint')?.value || 50);
    const ongoing = parseFloat(document.getElementById('fl-ongoing')?.value || 0);
    const hours = parseFloat(document.getElementById('fl-hours')?.value || 24);
    if (!weight || weight <= 0) { UI.showToast('Geçerli kilo girin', 'error'); return; }
    const deficit = weight * 1000 * dehyd;
    const maintTotal = weight * maint;
    const total = deficit + maintTotal + ongoing;
    const rate = total / hours;
    this.lastCopyText = `Sıvı (${hours}s): ${total.toFixed(0)} mL | Hız: ${rate.toFixed(1)} mL/saat (${(rate/60*20).toFixed(1)} damla/dk)`;
    DB.calcHistory.add({ title: `Sıvı Tedavisi (${weight} kg)`, result: this.lastCopyText });
    document.getElementById('fluid-result').innerHTML = `
      <div style="width:100%;">
        <div class="calc-result">
          <div class="calc-result-value">${total.toFixed(0)} mL</div>
          <div class="calc-result-label">${rate.toFixed(1)} mL/saat · ${(rate/60*20).toFixed(1)} damla/dk (20 gtt/mL)</div>
          <button class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="Calculator.copyResult()"><i data-lucide="copy"></i>Kopyala</button>
        </div>
        <div class="calc-steps" style="margin-top:12px;">Defisit  : ${deficit.toFixed(0)} mL (%${dehyd*100})\nİdame    : ${maintTotal.toFixed(0)} mL\nEk Kayıp : ${ongoing.toFixed(0)} mL\nTOPLAM   : ${total.toFixed(0)} mL / ${hours} saat</div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('fluid-result'));
  },

  criCalc() {
    return `
      <div class="calc-header"><i data-lucide="activity"></i><h3>CRI (Sürekli Hız İnfüzyonu)</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group"><label>Kilo (kg) *</label><input type="number" id="cri-weight" class="mono" step="0.1" /></div>
            <div class="form-group"><label>Doz (µg/kg/dk) *</label><input type="number" id="cri-dose" class="mono" step="0.1" /></div>
            <div class="form-group"><label>Konsantrasyon (mg/mL) *</label><input type="number" id="cri-conc" class="mono" step="0.1" /></div>
            <div class="form-group"><label>Süre (saat)</label><input type="number" id="cri-hours" class="mono" value="4" step="0.5" /></div>
            <button class="btn btn-primary" onclick="Calculator.calcCRI()"><i data-lucide="calculator"></i>Hesapla</button>
          </div>
          <div id="cri-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">Değerleri girin</p></div>
        </div>
      </div>
    `;
  },

  calcCRI() {
    const weight = parseFloat(document.getElementById('cri-weight')?.value);
    const dose = parseFloat(document.getElementById('cri-dose')?.value);
    const conc = parseFloat(document.getElementById('cri-conc')?.value);
    const hours = parseFloat(document.getElementById('cri-hours')?.value);
    if (!weight || !dose || !conc) { UI.showToast('Zorunlu alanları doldurun', 'error'); return; }
    const rate = (dose * weight * 60) / (conc * 1000);
    const total = hours ? rate * hours : null;
    this.lastCopyText = `CRI: ${rate.toFixed(3)} mL/saat${total ? ` (Toplam ${total.toFixed(2)} mL / ${hours}s)` : ''}`;
    DB.calcHistory.add({ title: `CRI (${weight} kg)`, result: this.lastCopyText });
    document.getElementById('cri-result').innerHTML = `
      <div style="width:100%;">
        <div class="calc-result">
          <div class="calc-result-value">${rate.toFixed(3)} mL/s</div>
          <div class="calc-result-label">${(rate/60).toFixed(4)} mL/dk ${total ? `· ${total.toFixed(2)} mL / ${hours}s` : ''}</div>
          <button class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="Calculator.copyResult()"><i data-lucide="copy"></i>Kopyala</button>
        </div>
        <div class="calc-steps" style="margin-top:12px;">Hız = (${dose} × ${weight} × 60) / (${conc} × 1000) = ${rate.toFixed(4)} mL/saat</div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('cri-result'));
  },

  /* ---------- NEW: Transfusion & Anesthesia ETT ---------- */
  transfusionCalc() {
    return `
      <div class="calc-header"><i data-lucide="heart-pulse"></i><h3>Kan Transfüzyonu & Anestezi Tüp/Balon</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-row">
              <div class="form-group"><label>Tür</label><select id="tr-species"><option value="dog">🐕 Köpek (90 mL/kg)</option><option value="cat">🐈 Kedi (60 mL/kg)</option></select></div>
              <div class="form-group"><label>Kilo (kg) *</label><input type="number" id="tr-weight" class="mono" placeholder="12" step="0.1" /></div>
            </div>
            <div class="form-row">
              <div class="form-group"><label>Mevcut PCV (%)</label><input type="number" id="tr-cur-pcv" class="mono" value="14" /></div>
              <div class="form-group"><label>Hedef PCV (%)</label><input type="number" id="tr-tgt-pcv" class="mono" value="25" /></div>
            </div>
            <div class="form-group"><label>Donör PCV (% — Tam Kan: ~40, pRBC: ~70)</label><input type="number" id="tr-donor-pcv" class="mono" value="40" /></div>
            <button class="btn btn-primary" onclick="Calculator.calcTransfusion()"><i data-lucide="calculator"></i>Hesapla</button>
          </div>
          <div id="tr-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">PCV ve kilo değerlerini girin</p></div>
        </div>
      </div>
    `;
  },

  calcTransfusion() {
    const sp = document.getElementById('tr-species')?.value || 'dog';
    const w = parseFloat(document.getElementById('tr-weight')?.value);
    const cur = parseFloat(document.getElementById('tr-cur-pcv')?.value);
    const tgt = parseFloat(document.getElementById('tr-tgt-pcv')?.value);
    const donor = parseFloat(document.getElementById('tr-donor-pcv')?.value || 40);
    if (!w || w <= 0 || isNaN(cur) || isNaN(tgt) || tgt <= cur || donor <= 0) {
      UI.showToast('Geçerli değerler girin (Hedef > Mevcut PCV)', 'error'); return;
    }
    const bv = sp === 'cat' ? 60 : 90;
    const vol = (w * bv * (tgt - cur)) / donor;
    const initRate = w * 0.5; // ilk 15 dk yavaş
    const maintRate = vol / 4; // 4 saat içinde
    // ETT estimation
    const ettMm = sp === 'cat' ? (w < 3 ? '3.0–3.5 mm' : '3.5–4.5 mm') : (Math.min(14, Math.max(3, Math.round((Math.sqrt(w) * 1.45) * 2) / 2)).toFixed(1) + ' mm');
    const bagL = w < 7 ? '0.5 L' : w < 15 ? '1.0 L' : w < 30 ? '2.0 L' : '3.0 L';

    this.lastCopyText = `Transfüzyon: ${vol.toFixed(0)} mL (4s hız: ${maintRate.toFixed(1)} mL/s) | ETT: ~${ettMm} | Balon: ${bagL}`;
    DB.calcHistory.add({ title: `Transfüzyon (${w} kg)`, result: this.lastCopyText });

    document.getElementById('tr-result').innerHTML = `
      <div style="width:100%;">
        <div class="calc-result">
          <div style="font-size:12px;color:var(--text-muted);">Tahmini Gerekli Kan Hacmi</div>
          <div class="calc-result-value">${vol.toFixed(0)} mL</div>
          <div class="calc-result-label">İlk 15 dk: ${initRate.toFixed(1)} mL/saat · Sonra: ${maintRate.toFixed(1)} mL/saat (4 saatte)</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;">
          <div style="background:var(--surface);padding:12px;border-radius:var(--radius);border:1px solid var(--border-light);">
            <div style="font-size:10px;text-transform:uppercase;color:var(--text-muted);">Endotrakeal Tüp (ETT)</div>
            <div class="mono" style="font-size:1.1rem;font-weight:800;color:var(--accent);">${ettMm}</div>
          </div>
          <div style="background:var(--surface);padding:12px;border-radius:var(--radius);border:1px solid var(--border-light);">
            <div style="font-size:10px;text-transform:uppercase;color:var(--text-muted);">Rebreathing Balon</div>
            <div class="mono" style="font-size:1.1rem;font-weight:800;color:var(--primary);">${bagL}</div>
          </div>
        </div>
      </div>
    `;
  },

  energyCalc() {
    return `
      <div class="calc-header"><i data-lucide="flame"></i><h3>Enerji İhtiyacı (RER / MER)</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group"><label>Kilo (kg) *</label><input type="number" id="en-weight" class="mono" step="0.1" /></div>
            <div class="form-group"><label>Tür</label><select id="en-species"><option value="dog">Köpek</option><option value="cat">Kedi</option></select></div>
            <div class="form-group"><label>Aktivite / Klinik Faktör</label>
              <select id="en-factor">
                <option value="1.0">Hastanede yatan (1.0)</option>
                <option value="1.2">Kısır / Hareketsiz (1.2)</option>
                <option value="1.4" selected>Normal aktif (1.4)</option>
                <option value="1.6">Aktif / Çalışan (1.6)</option>
                <option value="1.8">Büyüyen yavru (1.8)</option>
                <option value="2.0">Laktasyon (2.0)</option>
              </select>
            </div>
            <button class="btn btn-primary" onclick="Calculator.calcEnergy()"><i data-lucide="flame"></i>Hesapla</button>
          </div>
          <div id="energy-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">Değerleri girin</p></div>
        </div>
      </div>
    `;
  },

  calcEnergy() {
    const weight = parseFloat(document.getElementById('en-weight')?.value);
    const factor = parseFloat(document.getElementById('en-factor')?.value || 1.4);
    if (!weight || weight <= 0) { UI.showToast('Geçerli kilo girin', 'error'); return; }
    const rer = 70 * Math.pow(weight, 0.75);
    const mer = rer * factor;
    this.lastCopyText = `RER: ${rer.toFixed(0)} kcal/gün | MER (×${factor}): ${mer.toFixed(0)} kcal/gün`;
    DB.calcHistory.add({ title: `Enerji (${weight} kg)`, result: this.lastCopyText });
    document.getElementById('energy-result').innerHTML = `
      <div style="width:100%;">
        <div class="calc-result"><div style="font-size:12px;color:var(--text-muted);">RER</div><div class="calc-result-value">${rer.toFixed(0)} kcal</div></div>
        <div class="calc-result" style="margin-top:10px;"><div style="font-size:12px;color:var(--text-muted);">MER (×${factor})</div><div class="calc-result-value">${mer.toFixed(0)} kcal/gün</div></div>
      </div>
    `;
  },

  bsaCalc() {
    return `
      <div class="calc-header"><i data-lucide="circle-dot"></i><h3>Vücut Yüzey Alanı (BSA)</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group"><label>Kilo (kg) *</label><input type="number" id="bsa-weight" class="mono" step="0.01" /></div>
            <div class="form-group"><label>Tür</label><select id="bsa-species"><option value="dog">Köpek (k=10.1)</option><option value="cat">Kedi (k=10.0)</option><option value="rabbit">Tavşan (k=9.75)</option></select></div>
            <button class="btn btn-primary" onclick="Calculator.calcBSA()"><i data-lucide="calculator"></i>Hesapla</button>
          </div>
          <div id="bsa-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">Değerleri girin</p></div>
        </div>
      </div>
    `;
  },

  calcBSA() {
    const w = parseFloat(document.getElementById('bsa-weight')?.value);
    const k = { dog: 10.1, cat: 10.0, rabbit: 9.75 }[document.getElementById('bsa-species')?.value] || 10.1;
    if (!w || w <= 0) { UI.showToast('Geçerli kilo girin', 'error'); return; }
    const bsa = k * Math.pow(w, 0.667) / 1000;
    document.getElementById('bsa-result').innerHTML = `<div class="calc-result" style="width:100%;"><div class="calc-result-value">${bsa.toFixed(4)} m²</div><div class="calc-result-label">k=${k} · ${w} kg</div></div>`;
  },

  unitCalc() {
    return `
      <div class="calc-header"><i data-lucide="ruler"></i><h3>Birim Dönüşüm</h3></div>
      <div class="calc-body">
        <div class="form-row">
          <div class="form-group"><label>Dönüşüm Türü</label>
            <select id="unit-type" onchange="Calculator.convertUnit()">
              <option value="temp">Sıcaklık (°C ↔ °F)</option>
              <option value="weight">Ağırlık (kg ↔ lb)</option>
              <option value="volume">Hacim (mL ↔ fl.oz)</option>
              <option value="conc">Konsantrasyon (mg/mL ↔ %)</option>
            </select>
          </div>
          <div class="form-group"><label>Değer</label><input type="number" id="unit-value" class="mono" step="0.001" oninput="Calculator.convertUnit()" /></div>
        </div>
        <div id="unit-result" class="calc-result" style="display:none;margin-top:var(--space-4);"></div>
      </div>
    `;
  },

  convertUnit() {
    const type = document.getElementById('unit-type')?.value;
    const val = parseFloat(document.getElementById('unit-value')?.value);
    const el = document.getElementById('unit-result');
    if (!el || isNaN(val)) { if (el) el.style.display = 'none'; return; }
    let r = '', l = '';
    if (type === 'temp') { r = `${val}°C = ${((val * 9/5) + 32).toFixed(2)}°F`; l = `${val}°F = ${((val - 32) * 5/9).toFixed(2)}°C`; }
    else if (type === 'weight') { r = `${val} kg = ${(val * 2.20462).toFixed(3)} lb`; l = `${val} lb = ${(val / 2.20462).toFixed(3)} kg`; }
    else if (type === 'volume') { r = `${val} mL = ${(val / 29.5735).toFixed(3)} fl.oz`; l = `${val} fl.oz = ${(val * 29.5735).toFixed(2)} mL`; }
    else { r = `${val} mg/mL = %${(val / 10).toFixed(3)}`; l = `%${val} = ${(val * 10).toFixed(1)} mg/mL`; }
    el.style.display = 'block';
    el.innerHTML = `<div class="calc-result-value" style="font-size:1.5rem;">${r}</div><div class="calc-result-label">${l}</div>`;
  },

  gestationCalc() {
    return `
      <div class="calc-header"><i data-lucide="baby"></i><h3>Gebelik / Tahmini Doğum Tarihi</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group"><label>Tür</label>
              <select id="gest-species" onchange="document.getElementById('gest-days').value=this.value">
                <option value="63">Köpek (~63 gün)</option>
                <option value="64">Kedi (~64 gün)</option>
                <option value="340">At (~340 gün)</option>
                <option value="283">Sığır (~283 gün)</option>
                <option value="150">Koyun / Keçi (~150 gün)</option>
                <option value="31">Tavşan (~31 gün)</option>
              </select>
            </div>
            <div class="form-group"><label>Çiftleşme Tarihi</label><input type="date" id="gest-date" value="${new Date().toISOString().split('T')[0]}" /></div>
            <div class="form-group"><label>Ortalama Süre (gün)</label><input type="number" id="gest-days" class="mono" value="63" min="1" /></div>
            <button class="btn btn-primary" onclick="Calculator.calcGestation()"><i data-lucide="baby"></i>Hesapla</button>
          </div>
          <div id="gest-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">Tarih seçin</p></div>
        </div>
      </div>
    `;
  },

  calcGestation() {
    const ds = document.getElementById('gest-date')?.value;
    const days = parseInt(document.getElementById('gest-days')?.value || 63);
    if (!ds) return;
    const mating = new Date(ds + 'T00:00:00');
    const due = new Date(mating.getTime() + days * 86400000);
    const early = new Date(mating.getTime() + Math.max(0, days - 4) * 86400000);
    const late = new Date(mating.getTime() + (days + 4) * 86400000);
    const elapsed = Math.floor((Date.now() - mating.getTime()) / 86400000);
    document.getElementById('gest-result').innerHTML = `
      <div style="width:100%;">
        <div class="calc-result"><div class="calc-result-value">${UI.formatDate(due.toISOString())}</div><div class="calc-result-label">Tahmini Doğum (${days} gün)</div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
          <div style="background:var(--surface);padding:10px;border-radius:var(--radius);"><div style="font-size:10px;color:var(--text-muted);">ERKEN</div><strong class="mono">${UI.formatDate(early.toISOString())}</strong></div>
          <div style="background:var(--surface);padding:10px;border-radius:var(--radius);"><div style="font-size:10px;color:var(--text-muted);">GEÇ</div><strong class="mono">${UI.formatDate(late.toISOString())}</strong></div>
        </div>
        ${elapsed >= 0 ? `<div style="margin-top:10px;font-size:12px;color:var(--accent);font-weight:700;">Geçen: ${elapsed}. gün · Kalan: ${Math.max(0, days - elapsed)} gün</div>` : ''}
      </div>
    `;
  },

  concentrationCalc() {
    return `
      <div class="calc-header"><i data-lucide="flask-conical"></i><h3>Konsantrasyon & Seyreltme (C₁V₁ = C₂V₂)</h3></div>
      <div class="calc-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:var(--space-5);">
          <div style="display:flex;flex-direction:column;gap:var(--space-3);">
            <div class="form-group">
              <label>Hesaplama Türü</label>
              <select id="conc-type" onchange="Calculator.updateConcFields()">
                <option value="perc_to_mgml">% → mg/mL</option>
                <option value="mgml_to_perc">mg/mL → %</option>
                <option value="dilution">Seyreltme (C₁V₁ = C₂V₂)</option>
              </select>
            </div>
            <div class="form-group"><label id="conc-label1">Konsantrasyon (%)</label><input type="number" id="conc-v1" class="mono" step="0.001" placeholder="Örn: 5" /></div>
            <div class="form-group" id="conc-extra" style="display:none;"><label>Başlangıç Hacmi V₁ (mL)</label><input type="number" id="conc-vol1" class="mono" step="0.1" placeholder="Örn: 10" /></div>
            <div class="form-group" id="conc-extra2" style="display:none;"><label>Hedef Konsantrasyon C₂ (mg/mL)</label><input type="number" id="conc-c2" class="mono" step="0.001" placeholder="Örn: 10" /></div>
            <button class="btn btn-primary" onclick="Calculator.calcConcentration()"><i data-lucide="calculator"></i>Hesapla</button>
          </div>
          <div id="conc-result" style="display:flex;align-items:center;justify-content:center;"><p style="color:var(--text-muted);">Değerleri girin</p></div>
        </div>
      </div>
    `;
  },

  updateConcFields() {
    const type = document.getElementById('conc-type')?.value;
    const lbl1 = document.getElementById('conc-label1');
    const ex1 = document.getElementById('conc-extra');
    const ex2 = document.getElementById('conc-extra2');
    if (type === 'dilution') {
      if (lbl1) lbl1.textContent = 'Stok Konsantrasyon C₁ (mg/mL)';
      if (ex1) ex1.style.display = 'flex';
      if (ex2) ex2.style.display = 'flex';
    } else if (type === 'mgml_to_perc') {
      if (lbl1) lbl1.textContent = 'Konsantrasyon (mg/mL)';
      if (ex1) ex1.style.display = 'none';
      if (ex2) ex2.style.display = 'none';
    } else {
      if (lbl1) lbl1.textContent = 'Konsantrasyon (%)';
      if (ex1) ex1.style.display = 'none';
      if (ex2) ex2.style.display = 'none';
    }
  },

  calcConcentration() {
    const type = document.getElementById('conc-type')?.value;
    const v1 = parseFloat(document.getElementById('conc-v1')?.value);
    const el = document.getElementById('conc-result');
    if (!el || isNaN(v1)) { UI.showToast('Geçerli değer girin', 'error'); return; }
    let result = '', steps = '';
    if (type === 'perc_to_mgml') {
      result = `%${v1} = ${(v1 * 10).toFixed(2)} mg/mL`;
      steps = `% × 10 = ${v1} × 10 = ${(v1 * 10).toFixed(2)} mg/mL`;
    } else if (type === 'mgml_to_perc') {
      result = `${v1} mg/mL = %${(v1 / 10).toFixed(3)}`;
      steps = `mg/mL ÷ 10 = ${v1} ÷ 10 = %${(v1 / 10).toFixed(3)}`;
    } else {
      const vol1 = parseFloat(document.getElementById('conc-vol1')?.value);
      const c2 = parseFloat(document.getElementById('conc-c2')?.value);
      if (!vol1 || !c2 || c2 <= 0) { UI.showToast('V₁ ve C₂ değerlerini girin', 'error'); return; }
      const vol2 = (v1 * vol1) / c2;
      const addDiluent = Math.max(0, vol2 - vol1);
      result = `V₂ = ${vol2.toFixed(2)} mL`;
      steps = `C₁V₁ = C₂V₂ → (${v1} × ${vol1}) ÷ ${c2} = ${vol2.toFixed(2)} mL\nEklenecek seyreltici ≈ ${addDiluent.toFixed(2)} mL`;
    }
    el.innerHTML = `<div style="width:100%;"><div class="calc-result"><div class="calc-result-value" style="font-size:1.5rem;">${result}</div></div><div class="calc-steps" style="margin-top:12px;">${steps}</div></div>`;
  }
};
