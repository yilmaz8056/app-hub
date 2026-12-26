/* ===================================================
   VetAssist Pro v2.0 – Emergency Suite & CPR Module
   =================================================== */

const Emergency = {
  activeTab: 'crash',
  species: 'Köpek',
  weight: 10,
  selectedPatientId: '',

  // CPR State
  cprRunning: false,
  cprElapsedSec: 0,
  cprTimerId: null,
  metronomeId: null,
  metronomeMuted: false,
  audioCtx: null,
  cprLogs: [],
  lastEpiSec: -180,

  // Protocol checked state
  checkedSteps: {},

  crashDrugs: [
    { id: 'epi_low', name: 'Epinefrin (Düşük Doz)', cat: 'cardiac', catLabel: 'Kardiyak', conc: 1, dogDose: 0.01, catDose: 0.01, route: 'IV / IO', note: 'Her 3–5 dk (Standart CPR)' },
    { id: 'epi_high', name: 'Epinefrin (Yüksek Doz)', cat: 'cardiac', catLabel: 'Kardiyak', conc: 1, dogDose: 0.1, catDose: 0.1, route: 'IV / IO / IT', note: 'Uzamış arrest (>10 dk)' },
    { id: 'atropine', name: 'Atropin Sülfat', cat: 'cardiac', catLabel: 'Kardiyak', conc: 0.54, dogDose: 0.04, catDose: 0.04, route: 'IV / IO', note: 'Vagal bradikardi / asistol' },
    { id: 'lidocaine', name: 'Lidokain %2 (Epinefrinsiz)', cat: 'cardiac', catLabel: 'Kardiyak', conc: 20, dogDose: 2.0, catDose: 0.25, route: 'IV (Yavaş)', note: 'Ventriküler taşikardi / VPC (Kedide düşük doz!)' },
    { id: 'amiodarone', name: 'Amiodaron', cat: 'cardiac', catLabel: 'Kardiyak', conc: 50, dogDose: 5.0, catDose: 5.0, route: 'IV', note: 'Refrakter VF / nabızsız VT' },
    { id: 'naloxone', name: 'Nalokson', cat: 'sedative', catLabel: 'Antidot', conc: 0.4, dogDose: 0.04, catDose: 0.04, route: 'IV / IM', note: 'Opioid antagonisti' },
    { id: 'flumazenil', name: 'Flumazenil', cat: 'sedative', catLabel: 'Antidot', conc: 0.1, dogDose: 0.01, catDose: 0.01, route: 'IV', note: 'Benzodiazepin antagonisti' },
    { id: 'midazolam', name: 'Diazepam / Midazolam', cat: 'sedative', catLabel: 'Nöbet', conc: 5, dogDose: 0.5, catDose: 0.5, route: 'IV / Rektal', note: 'Status epileptikus' },
    { id: 'mannitol', name: 'Mannitol %20', cat: 'metabolic', catLabel: 'Metabolik', conc: 200, dogDose: 500, catDose: 500, route: 'IV (15-20 dk)', note: '0.5 g/kg serebral ödem (filtre ile)' },
    { id: 'dextrose', name: 'Dekstroz %50 (1:2 seyrelt!)', cat: 'metabolic', catLabel: 'Metabolik', conc: 500, dogDose: 250, catDose: 250, route: 'IV (Yavaş)', note: '0.5 mL/kg %50 stok — mutlaka seyreltin' },
    { id: 'cagluc', name: 'Kalsiyum Glukonat %10', cat: 'metabolic', catLabel: 'Metabolik', conc: 100, dogDose: 75, catDose: 75, route: 'IV (EKG ile)', note: '0.5–1.0 mL/kg (Hiperkalemi / Eklampsi)' },
    { id: 'furosemide', name: 'Furosemid', cat: 'respiratory', catLabel: 'Solunum', conc: 50, dogDose: 2.0, catDose: 2.0, route: 'IV / IM', note: 'Akut pulmoner ödem' },
  ],

  protocols: [
    {
      id: 'gdv', title: 'GDV (Mide Dönmesi) Acil Protokolü', severity: 'KRİTİK', color: 'danger',
      steps: [
        'Çift geniş çaplı IV kateter yerleştir (kraniyal venler — sefalik!).',
        'Şok sıvı bolusu başlat (Kristaloid 20–30 mL/kg 15 dk, tekrar değerlendir).',
        'Laktat, PCV/TS, elektrolitler ve EKG monitörizasyonu bağla.',
        'Hızlı sağ lateral abdominal radyografi ("double bubble" onayı).',
        'Analjezi (opioid) ve gerekiyorsa trokar/orogastrik tüp dekompresyon.',
        'Acil cerrahi (derotasyon + insizyonel gastropeksi) ekibini hazırla.'
      ]
    },
    {
      id: 'flutd', title: 'Kedi Üretral Obstrüksiyon & Hiperkalemi', severity: 'KRİTİK', color: 'danger',
      steps: [
        'IV kateter tak, EKG ve serum potasyum (K+) / kan gazı kontrol et.',
        'K+ > 6.5 mEq/L ise: Kalsiyum glukonat %10 (0.5–1.0 mL/kg yavaş IV, 5-10 dk).',
        'Gerekirse regular insülin (0.1–0.2 U/kg IV) + %50 Dekstroz (0.5–1 g/kg seyreltilmiş).',
        'Uygun sedasyon/analjezi altında üretral kateterizasyon ve mesane lavajı.',
        'İdrar çıkışını ölç (post-obstrüktif diürez takibi) ve IV %0.9 NaCl ayarla.'
      ]
    },
    {
      id: 'anaphylaxis', title: 'Anafilaktik Şok Protokolü', severity: 'KRİTİK', color: 'danger',
      steps: [
        'Hava yolunu güvenceye al, %100 oksijen desteği başlat.',
        'Epinefrin 0.01 mg/kg IM (gerekirse IV yavaş/infüzyon) uygula.',
        'Agresif izotonik kristaloid bolusu (köpek 20–30 mL/kg, kedi 10–15 mL/kg).',
        'H1 antihistaminik (Difenhidramin 1–2 mg/kg IM) ekle.',
        'Destekleyici kortikosteroid (Deksametazon 0.1–0.2 mg/kg IV) ve bronkodilatör düşün.',
        'Tansiyon, solunum ve karaciğer/safra kesesi (FAST USG) izle.'
      ]
    },
    {
      id: 'seizure', title: 'Status Epileptikus (>5 dk Nöbet)', severity: 'ACİL', color: 'warning',
      steps: [
        'Hava yolunu koru, vücut ısısını ölç (>40.5°C ise aktif soğutma).',
        'İlk basamak: Diazepam veya Midazolam 0.5 mg/kg IV (damar yolu yoksa rektal/intranazal).',
        'Kan glukozu ve kalsiyum bak (<60 mg/dL ise seyreltilmiş dekstroz ver).',
        'Nöbet devam ederse 2–3. doz benzodiazepin veya Levetirasetam 60 mg/kg IV yükle.',
        'Refrakter olguda Fenobarbital yükleme veya propofol/ketamin CRI planla.'
      ]
    },
    {
      id: 'edema', title: 'Akut Kardiyojenik Pulmoner Ödem', severity: 'ACİL', color: 'warning',
      steps: [
        'Minimum stres! Oksijen kafesi veya akışlı O2 başlat.',
        'Hafif sedasyon (Butorfanol 0.2 mg/kg IM/IV) ile anksiyeteyi kır.',
        'Furosemid 2–4 mg/kg IV/IM (kedide genelde 1–2 mg/kg; solunum hızı düşene kadar tekrarla).',
        'Radyografi ve eko işlemleri hasta tamamen stabilize olunca yapılmalıdır.',
        'Solunum hızını (hedef <35–40/dk), eforunu ve kan basıncını takip et.'
      ]
    },
    {
      id: 'dka', title: 'Diyabetik Ketoasidoz (DKA)', severity: 'ACİL', color: 'warning',
      steps: [
        'Kan glukozu, keton, pH/HCO3 ve K+/Fosfor değerlerini ölç.',
        'İlk 2–4 saat sadece IV izotonik kristaloid resüsitasyonu (%0.9 NaCl / Ringer Laktat).',
        'K+ düzeyine göre sıvıya potasyum klorür (KCl) takviyesi ekle.',
        'Rehidrasyon sonrası düşük doz regular insülin CRI veya IM protokolü başlat.',
        'Her 2 saatte glukoz, her 4–6 saatte elektrolit kontrolü yap.'
      ]
    }
  ],

  toxins: [
    { name: 'Parasetamol (Asetaminofen)', lethal: true, target: 'Kedi (ÖLÜMCÜL!) & Köpek', dose: 'Kedi: 10 mg/kg bile toksik!', desc: 'Methemoglobinemi ve akut hepatotoksisite. Antidot: N-Asetilsistein (140 mg/kg yükleme IV/PO).' },
    { name: 'Zambak (Lilium / Hemerocallis)', lethal: true, target: 'Kedi (ÖLÜMCÜL!)', dose: 'Polen/suyu bile toksik', desc: 'Akut tübüler nekroz ve böbrek yetmezliği. İlk 48 saat agresif IV diürez hayati önem taşır!' },
    { name: 'Ksilitol (Yapay Tatlandırıcı)', lethal: true, target: 'Köpek', dose: '>0.1 g/kg hipoglisemi; >0.5 g/kg KC hasarı', desc: 'İnsülin patlaması, ağır hipoglisemi ve akut hepatik nekroz. Dekstroz infüzyonu ve SAMe desteği.' },
    { name: 'Etilen Glikol (Antifriz)', lethal: true, target: 'Köpek & Kedi', dose: 'Kedi: 1.4 mL/kg; Köpek: 4.4 mL/kg', desc: 'Kalsiyum oksalat kristalleri → fatal renal yetmezlik. Erken saatlerde Fomepizol veya Etanol.' },
    { name: 'Üzüm / Kuru Üzüm', lethal: false, target: 'Köpek', dose: 'Öngörülemez (düşük miktar bile!)', desc: 'Akut böbrek hasarı (tartarik asit şüphesi). Kusturma + aktif kömür + 48 saat IV sıvı.' },
    { name: 'İbuprofen / Naproksen', lethal: false, target: 'Köpek & Kedi', dose: 'Köpek: >50 mg/kg GI; >100 mg/kg renal', desc: 'Şiddetli GI ülser, renal yetmezlik, nöbet. Mide koruyucu (Omeprazol/Sukralfat) ve IV sıvı.' },
    { name: 'Soğan / Sarımsak', lethal: false, target: 'Kedi & Köpek', dose: 'Kedi >5 g/kg; Köpek >15 g/kg', desc: 'Heinz cisimcikli hemolitik anemi. Belirtiler 2–5 gün içinde ortaya çıkabilir.' },
    { name: 'Antikoagülan Rodentisit', lethal: false, target: 'Köpek & Kedi', dose: 'Türe ve etkene göre değişken', desc: 'Koagülopati ve iç kanama (PT/aPTT uzaması). Antidot: Vitamin K1 (2.5–5 mg/kg/gün).' },
  ],

  render(container, params = {}) {
    if (params.patientId) {
      const p = DB.patients.getById(params.patientId);
      if (p) {
        this.selectedPatientId = p.id;
        this.species = (p.species === 'Kedi') ? 'Kedi' : 'Köpek';
        this.weight = parseFloat(p.weight) || 10;
      }
    }
    if (params.tab) this.activeTab = params.tab;

    const patients = DB.patients.getAll().filter(p => p.weight > 0);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title" style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--emergency);display:inline-flex;"><i data-lucide="siren"></i></span>
            Acil Triyaj & CPR Merkezi
          </h1>
          <p class="page-subtitle">Hızlı acil ilaç kartı, RECOVER CPR metronomu, toksikoloji ve protokoller</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-outline btn-sm" onclick="Emergency.printCrashCard()">
            <i data-lucide="printer"></i>Kafes Kartı Yazdır
          </button>
        </div>
      </div>

      <div class="alert-box danger" style="margin-bottom: var(--space-4);">
        <i data-lucide="alert-triangle"></i>
        <div><strong>Klinik Uyarı:</strong> Acil dozlar hızlı karar desteği içindir. Uygulama öncesi ilaç konsantrasyonunu ve hastanın klinik durumunu çift kontrol edin.</div>
      </div>

      <div class="tab-bar" style="margin-bottom: var(--space-5);">
        <button class="tab-btn ${this.activeTab === 'crash' ? 'active' : ''}" onclick="Emergency.switchTab('crash', this)">
          <i data-lucide="syringe"></i>Acil İlaç Kartı
        </button>
        <button class="tab-btn ${this.activeTab === 'cpr' ? 'active' : ''}" onclick="Emergency.switchTab('cpr', this)">
          <i data-lucide="heart-pulse"></i>RECOVER CPR & Metronom
        </button>
        <button class="tab-btn ${this.activeTab === 'tox' ? 'active' : ''}" onclick="Emergency.switchTab('tox', this)">
          <i data-lucide="skull"></i>Toksikoloji
        </button>
        <button class="tab-btn ${this.activeTab === 'protocols' ? 'active' : ''}" onclick="Emergency.switchTab('protocols', this)">
          <i data-lucide="list-checks"></i>Protokoller
        </button>
        <button class="tab-btn ${this.activeTab === 'ecg' ? 'active' : ''}" onclick="Emergency.switchTab('ecg', this)">
          <i data-lucide="activity"></i>Canlı EKG Monitörü
        </button>
      </div>

      <div id="em-panel-crash" class="tab-panel ${this.activeTab === 'crash' ? 'active' : ''}">
        <div class="em-patient-bar">
          <div class="form-group">
            <label>Kayıtlı Hasta Bağla (isteğe bağlı)</label>
            <select id="em-patient-select" onchange="Emergency.selectPatient(this.value)">
              <option value="">— Manuel Giriş —</option>
              ${patients.map(p => `<option value="${p.id}" ${p.id === this.selectedPatientId ? 'selected' : ''}>${UI.speciesEmoji(p.species)} ${p.name} (${p.species}, ${p.weight} kg)</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Tür</label>
            <div class="em-species-toggle">
              <button type="button" class="em-species-btn ${this.species === 'Köpek' ? 'active' : ''}" onclick="Emergency.setSpecies('Köpek', this)">🐕 Köpek</button>
              <button type="button" class="em-species-btn ${this.species === 'Kedi' ? 'active' : ''}" onclick="Emergency.setSpecies('Kedi', this)">🐈 Kedi</button>
            </div>
          </div>
          <div class="form-group">
            <label>Ağırlık (kg)</label>
            <input type="number" id="em-weight" class="mono" min="0.1" step="0.1" value="${this.weight}" oninput="Emergency.setWeight(this.value)" />
          </div>
          <div>
            <button class="btn btn-primary" onclick="Emergency.printCrashCard()">
              <i data-lucide="printer"></i>Yazdır
            </button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="zap"></i>Hesaplanan Acil İlaçlar (<span id="em-summary-label">${this.species} · ${this.weight} kg</span>)</div>
            <span class="badge-tag danger">Canlı Hesaplama</span>
          </div>
          <div class="crash-table-wrap" id="em-crash-table">
            ${this.renderCrashTableHTML()}
          </div>
        </div>
      </div>

      <div id="em-panel-cpr" class="tab-panel ${this.activeTab === 'cpr' ? 'active' : ''}">
        ${this.renderCPRHTML()}
      </div>

      <div id="em-panel-tox" class="tab-panel ${this.activeTab === 'tox' ? 'active' : ''}">
        ${this.renderToxHTML()}
      </div>

      <div id="em-panel-protocols" class="tab-panel ${this.activeTab === 'protocols' ? 'active' : ''}">
        ${this.renderProtocolsHTML()}
      </div>

      <div id="em-panel-ecg" class="tab-panel ${this.activeTab === 'ecg' ? 'active' : ''}">
        ${this.renderECGHTML()}
      </div>
    `;
    UI.refreshIcons(container);
    this.calcChocolate();
    if (this.activeTab === 'ecg') this.startECG();
  },

  switchTab(tab, btn) {
    this.activeTab = tab;
    const bar = btn.closest('.tab-bar');
    bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ['crash', 'cpr', 'tox', 'protocols', 'ecg'].forEach(id => {
      document.getElementById('em-panel-' + id)?.classList.toggle('active', id === tab);
    });
    if (tab === 'ecg') this.startECG();
    else this.stopECG();
  },

  selectPatient(id) {
    this.selectedPatientId = id;
    if (!id) return;
    const p = DB.patients.getById(id);
    if (!p) return;
    this.species = p.species === 'Kedi' ? 'Kedi' : 'Köpek';
    this.weight = parseFloat(p.weight) || 10;
    const wInput = document.getElementById('em-weight');
    if (wInput) wInput.value = this.weight;
    document.querySelectorAll('.em-species-btn').forEach(b => {
      b.classList.toggle('active', b.textContent.includes(this.species));
    });
    this.refreshCrashTable();
  },

  setSpecies(sp, btn) {
    this.species = sp;
    document.querySelectorAll('.em-species-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    this.refreshCrashTable();
  },

  setWeight(val) {
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      this.weight = num;
      this.refreshCrashTable();
    }
  },

  refreshCrashTable() {
    const lbl = document.getElementById('em-summary-label');
    if (lbl) lbl.textContent = `${this.species} · ${this.weight} kg`;
    const wrap = document.getElementById('em-crash-table');
    if (wrap) wrap.innerHTML = this.renderCrashTableHTML();
  },

  renderCrashTableHTML() {
    return `
      <table class="crash-table">
        <thead>
          <tr>
            <th>İlaç & Kategori</th>
            <th>Doz (mg/kg)</th>
            <th>Konsantrasyon</th>
            <th>Toplam mg</th>
            <th>Çekilecek mL</th>
            <th>Yol / Not</th>
          </tr>
        </thead>
        <tbody>
          ${this.crashDrugs.map(d => {
            const dose = this.species === 'Kedi' ? d.catDose : d.dogDose;
            const totalMg = dose * this.weight;
            const ml = totalMg / d.conc;
            return `
              <tr class="crash-row ${d.cat}">
                <td>
                  <div style="font-weight:700;color:var(--text-primary);">${d.name}</div>
                  <span class="crash-cat-badge ${d.cat}">${d.catLabel}</span>
                </td>
                <td class="mono">${dose >= 10 ? (dose/1000).toFixed(2) + ' g/kg' : dose + ' mg/kg'}</td>
                <td class="mono" style="color:var(--text-secondary);">${d.conc} mg/mL</td>
                <td class="crash-dose-val">${totalMg >= 1000 ? (totalMg/1000).toFixed(2) + ' g' : totalMg.toFixed(totalMg < 1 ? 3 : 2) + ' mg'}</td>
                <td><span class="crash-ml-pill">${ml.toFixed(ml < 0.2 ? 3 : 2)} mL</span></td>
                <td>
                  <div style="font-weight:600;font-size:12px;">${d.route}</div>
                  <div style="font-size:11px;color:var(--text-muted);">${d.note}</div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  },

  printCrashCard() {
    const patient = this.selectedPatientId ? DB.patients.getById(this.selectedPatientId) : null;
    const clinic = DB.clinic.get();
    const rows = this.crashDrugs.map(d => {
      const dose = this.species === 'Kedi' ? d.catDose : d.dogDose;
      const totalMg = dose * this.weight;
      const ml = totalMg / d.conc;
      return `<tr>
        <td><strong>${d.name}</strong></td>
        <td>${dose} mg/kg</td>
        <td>${d.conc} mg/mL</td>
        <td>${totalMg.toFixed(totalMg < 1 ? 3 : 2)} mg</td>
        <td style="font-weight:700;color:#0e7c7b;">${ml.toFixed(ml < 0.2 ? 3 : 2)} mL</td>
        <td>${d.route} — ${d.note}</td>
      </tr>`;
    }).join('');
    const win = window.open('', '_blank');
    if (!win) { UI.showToast('Açılır pencere engellendi', 'warning'); return; }
    win.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>Acil Kafes Kartı</title>
      <style>
        body{font-family:Arial,sans-serif;padding:28px;color:#111}
        h1{margin:0;color:#dc2626;font-size:20px}
        .meta{margin:8px 0 18px;font-size:13px;color:#444}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th,td{border:1px solid #ccc;padding:7px 9px;text-align:left}
        th{background:#f3f4f6}
        .warn{margin-top:16px;padding:10px;background:#fef2f2;border-left:4px solid #dc2626;font-size:11px}
        @media print{.no-print{display:none}}
      </style></head><body>
      <h1>ACİL İLAÇ KAFES KARTI — ${clinic.name}</h1>
      <div class="meta"><strong>Hasta:</strong> ${patient ? patient.name : 'Manuel'} | <strong>Tür:</strong> ${this.species} | <strong>Ağırlık:</strong> ${this.weight} kg | <strong>Tarih:</strong> ${new Date().toLocaleDateString('tr-TR')}</div>
      <table><thead><tr><th>İlaç</th><th>Doz</th><th>Kons.</th><th>Toplam</th><th>Hacim (mL)</th><th>Not</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="warn">⚠️ Uygulama öncesi konsantrasyon ve klinik durumu doğrulayın. Bu kart yardımcı amaçlıdır.</div>
      <button class="no-print" onclick="window.print()" style="margin-top:16px;padding:8px 18px;background:#dc2626;color:#fff;border:none;border-radius:6px;cursor:pointer;">Yazdır</button>
      </body></html>`);
    win.document.close();
  },

  /* ---------- CPR Timer & Web Audio Metronome ---------- */
  renderCPRHTML() {
    const mins = String(Math.floor(this.cprElapsedSec / 60)).padStart(2, '0');
    const secs = String(this.cprElapsedSec % 60).padStart(2, '0');
    const compRem = 120 - (this.cprElapsedSec % 120);
    const epiElapsed = this.cprElapsedSec - this.lastEpiSec;
    const epiRem = Math.max(0, 180 - epiElapsed);

    return `
      <div class="cpr-grid">
        <div class="cpr-stage">
          <div class="cpr-beat-ring" id="cpr-ring">
            <div class="cpr-timer-display" id="cpr-timer">${mins}:${secs}</div>
            <div class="cpr-sub-label">110 BPM</div>
          </div>
          <div style="font-size:13px;color:rgba(255,255,255,0.75);margin-bottom:var(--space-4);">
            RECOVER Kılavuzu: <strong>100–120 kompresyon/dk</strong> · 2 dk döngü · Her 3–5 dk Epinefrin
          </div>
          <div class="cpr-cycles">
            <div class="cpr-cycle-box">
              <div style="font-size:10px;text-transform:uppercase;color:rgba(255,255,255,0.6);">Döngü Değişimi</div>
              <div class="cpr-cycle-val ${compRem <= 15 && this.cprRunning ? 'due' : ''}" id="cpr-comp-rem">${this.formatSec(compRem)}</div>
            </div>
            <div class="cpr-cycle-box">
              <div style="font-size:10px;text-transform:uppercase;color:rgba(255,255,255,0.6);">Sonraki Epinefrin</div>
              <div class="cpr-cycle-val ${epiRem === 0 && this.cprRunning ? 'due' : ''}" id="cpr-epi-rem">${this.lastEpiSec < 0 ? 'HAZIR' : this.formatSec(epiRem)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:var(--space-4);">
            <button class="btn ${this.cprRunning ? 'btn-danger' : 'btn-success'}" id="cpr-toggle-btn" onclick="Emergency.toggleCPR()">
              <i data-lucide="${this.cprRunning ? 'pause' : 'play'}"></i>${this.cprRunning ? 'Duraklat' : 'CPR Başlat'}
            </button>
            <button class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3);" id="cpr-mute-btn" onclick="Emergency.toggleMute()">
              <i data-lucide="${this.metronomeMuted ? 'volume-x' : 'volume-2'}"></i>${this.metronomeMuted ? 'Ses Aç' : 'Sessiz'}
            </button>
            <button class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.3);" onclick="Emergency.resetCPR()">
              <i data-lucide="rotate-ccw"></i>Sıfırla
            </button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="clipboard-check"></i>Olay Kayıtları</div>
            <button class="btn btn-sm btn-ghost" onclick="Emergency.printCPRLog()">Yazdır</button>
          </div>
          <div class="card-body">
            <div class="cpr-actions-grid">
              <button class="btn btn-danger btn-sm" onclick="Emergency.logCPREvent('Epinefrin IV', 'epi')"><i data-lucide="syringe"></i>Epinefrin</button>
              <button class="btn btn-secondary btn-sm" onclick="Emergency.logCPREvent('Atropin IV')"><i data-lucide="syringe"></i>Atropin</button>
              <button class="btn btn-outline btn-sm" onclick="Emergency.logCPREvent('Entübasyon tamamlandı')"><i data-lucide="wind"></i>Entübasyon</button>
              <button class="btn btn-outline btn-sm" onclick="Emergency.logCPREvent('Defibrilasyon / Şok')"><i data-lucide="zap"></i>Şok / Defib</button>
              <button class="btn btn-outline btn-sm" onclick="Emergency.logCPREvent('Uygulayıcı değişti')"><i data-lucide="repeat"></i>Döngü Değişim</button>
              <button class="btn btn-success btn-sm" onclick="Emergency.logCPREvent('ROSC Sağlandı!', 'rosc')"><i data-lucide="check-circle"></i>ROSC!</button>
            </div>
            <div class="cpr-log-list" id="cpr-log-list">
              ${this.renderCPRLogList()}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  formatSec(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  },

  playClick() {
    if (this.metronomeMuted) return;
    try {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.audioCtx = new AC();
      }
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.18, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.065);
    } catch { /* ignore audio blocks */ }
  },

  toggleCPR() {
    if (this.cprRunning) {
      this.pauseCPR();
    } else {
      this.cprRunning = true;
      if (typeof PWA !== 'undefined') PWA.requestWakeLock('cpr', true);
      if (this.cprElapsedSec === 0) {
        this.cprLogs.unshift({ time: '00:00', text: 'CPR başlatıldı' });
      }
      this.cprTimerId = setInterval(() => {
        this.cprElapsedSec++;
        this.updateCPRDisplay();
      }, 1000);
      // 110 BPM => ~545ms
      this.triggerBeat();
      this.metronomeId = setInterval(() => this.triggerBeat(), 545);
      this.refreshCPRUI();
    }
  },

  triggerBeat() {
    this.playClick();
    if (typeof PWA !== 'undefined') PWA.haptic('beat');
    const ring = document.getElementById('cpr-ring');
    if (ring) {
      ring.classList.add('beat');
      setTimeout(() => ring.classList.remove('beat'), 120);
    }
  },

  pauseCPR() {
    this.cprRunning = false;
    clearInterval(this.cprTimerId);
    clearInterval(this.metronomeId);
    this.cprTimerId = null;
    this.metronomeId = null;
    if (typeof PWA !== 'undefined' && !this.ecgFullscreen) PWA.releaseWakeLock();
    this.refreshCPRUI();
  },

  resetCPR() {
    this.pauseCPR();
    this.cprElapsedSec = 0;
    this.lastEpiSec = -180;
    this.cprLogs = [];
    this.refreshCPRUI();
  },

  toggleMute() {
    this.metronomeMuted = !this.metronomeMuted;
    const btn = document.getElementById('cpr-mute-btn');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${this.metronomeMuted ? 'volume-x' : 'volume-2'}"></i>${this.metronomeMuted ? 'Ses Aç' : 'Sessiz'}`;
      UI.refreshIcons(btn);
    }
  },

  updateCPRDisplay() {
    const t = document.getElementById('cpr-timer');
    if (t) t.textContent = this.formatSec(this.cprElapsedSec);
    const compRem = 120 - (this.cprElapsedSec % 120);
    const c = document.getElementById('cpr-comp-rem');
    if (c) {
      c.textContent = this.formatSec(compRem);
      c.classList.toggle('due', compRem <= 15 && this.cprRunning);
    }
    const epiRem = Math.max(0, 180 - (this.cprElapsedSec - this.lastEpiSec));
    const e = document.getElementById('cpr-epi-rem');
    if (e) {
      e.textContent = this.lastEpiSec < 0 ? 'HAZIR' : this.formatSec(epiRem);
      e.classList.toggle('due', epiRem === 0 && this.cprRunning);
    }
  },

  refreshCPRUI() {
    const panel = document.getElementById('em-panel-cpr');
    if (panel) {
      panel.innerHTML = this.renderCPRHTML();
      UI.refreshIcons(panel);
    }
  },

  logCPREvent(label, tag = '') {
    if (tag === 'epi') this.lastEpiSec = this.cprElapsedSec;
    this.cprLogs.unshift({ time: this.formatSec(this.cprElapsedSec), text: label });
    const list = document.getElementById('cpr-log-list');
    if (list) list.innerHTML = this.renderCPRLogList();
    if (tag === 'rosc') {
      this.pauseCPR();
      UI.showToast('ROSC kaydedildi! Zamanlayıcı durduruldu.', 'success');
    } else {
      UI.showToast(`Kaydedildi: ${label}`, 'info', 2000);
    }
    this.updateCPRDisplay();
  },

  renderCPRLogList() {
    if (this.cprLogs.length === 0) {
      return `<div style="text-align:center;color:var(--text-muted);font-size:12px;padding:var(--space-5);">Henüz olay kaydı yok</div>`;
    }
    return this.cprLogs.map(l => `
      <div class="cpr-log-item">
        <span class="cpr-log-time">${l.time}</span>
        <span style="color:var(--text-primary);font-weight:500;">${l.text}</span>
      </div>
    `).join('');
  },

  printCPRLog() {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>CPR Raporu</title>
      <style>body{font-family:Arial,sans-serif;padding:28px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;text-align:left}</style></head><body>
      <h2>VetAssist Pro – CPR Olay Çizelgesi</h2>
      <p>Toplam Süre: <strong>${this.formatSec(this.cprElapsedSec)}</strong> | Tarih: ${new Date().toLocaleString('tr-TR')}</p>
      <table><thead><tr><th>Zaman</th><th>Olay</th></tr></thead><tbody>${this.cprLogs.slice().reverse().map(l => `<tr><td>${l.time}</td><td>${l.text}</td></tr>`).join('')}</tbody></table>
      <button onclick="window.print()" style="margin-top:16px;padding:8px 18px;background:#0e7c7b;color:#fff;border:none;border-radius:6px;cursor:pointer;">Yazdır</button>
      </body></html>`);
    win.document.close();
  },

  cleanup() {
    if (this.cprTimerId) { clearInterval(this.cprTimerId); this.cprTimerId = null; }
    if (this.metronomeId) { clearInterval(this.metronomeId); this.metronomeId = null; }
    this.cprRunning = false;
    this.ecgFullscreen = false;
    this.stopECG();
    if (typeof PWA !== 'undefined') PWA.releaseWakeLock();
  },

  /* ---------- Live Animated Canvas ECG Rhythm Monitor ---------- */
  ecgRhythm: 'nsr',
  ecgFullscreen: false,
  _ecgRafId: null,
  _ecgResizeHandler: null,
  _ecgResizeTimer: null,
  _ecgX: 0,
  _ecgPhase: 0,
  _ecgLastY: null,

  ecgRhythms: {
    nsr: { name: 'Normal Sinüs Ritmi', bpm: 92, color: '#22c55e', badge: 'success', hallmark: 'Düzenli R-R, her QRS öncesi P dalgası, dar QRS kompleksi.', action: 'Rutin monitörizasyon yeterli.' },
    stach: { name: 'Sinüs Taşikardisi', bpm: 185, color: '#f59e0b', badge: 'warning', hallmark: 'Hızlı ama düzenli R-R, P dalgaları korunmuş (ağrı, şok, anemi, stres).', action: 'Altta yatan nedeni tedavi et: ağrı kesici, sıvı bolusu, oksijen.' },
    vtach: { name: 'Ventriküler Taşikardi (VT / VPC)', bpm: 210, color: '#ef4444', badge: 'danger', hallmark: 'Geniş ve bizar QRS kompleksleri, P dalgası yok (GDV / travma / dalak kitlesi).', action: 'ACİL: Nabız yoksa CPR! Nabızlı ve >160 at/dk ise Lidokain 2 mg/kg IV (köpek).' },
    hyperk: { name: 'Hiperkalemi Paterni (K+ > 6.5)', bpm: 58, color: '#f97316', badge: 'danger', hallmark: 'Sivri yüksek T dalgaları, geniş QRS, P dalgası düzleşmiş/kayıp (Kedi FLUTD!).', action: 'ACİL: Kalsiyum Glukonat %10 (0.5–1.0 mL/kg yavaş IV) + insülin/dekstroz!' },
    afib: { name: 'Atriyal Fibrilasyon', bpm: 164, color: '#eab308', badge: 'warning', hallmark: 'Tamamen düzensiz R-R aralıkları, P dalgası yok, fibrilasyon (f) dalgaları.', action: 'Kardiyolojik değerlendirme (DKM/mitral hastalık), hız kontrolü (Diltiazem/Digoksin).' },
    asystole: { name: 'Asistol (Düz Çizgi)', bpm: 0, color: '#ef4444', badge: 'danger', hallmark: 'Ventriküler elektriksel aktivite yok — Kardiyak arrest!', action: 'DERHAL RECOVER CPR başlat (110/dk) + Epinefrin 0.01 mg/kg IV/IO!' },
  },

  renderECGHTML() {
    const info = this.ecgRhythms[this.ecgRhythm] || this.ecgRhythms.nsr;
    const wlActive = typeof PWA !== 'undefined' && !!PWA._wakeLock;
    return `
      <div class="ecg-monitor-frame ${this.ecgFullscreen ? 'ecg-fullscreen' : ''}" id="ecg-monitor-frame">
        <div class="ecg-monitor-top">
          <div>
            <span class="ecg-lead-tag mono">LEAD II · 25 mm/sn</span>
            <span class="ecg-rhythm-name" id="ecg-rhythm-title">${info.name}</span>
          </div>
          <div class="ecg-top-right">
            <div class="ecg-action-btns">
              <button type="button" class="ecg-tool-btn ${wlActive ? 'active' : ''}" data-wakelock-btn onclick="PWA.toggleWakeLock('ecg')" title="Ekranı Açık Tut">
                <i data-lucide="${wlActive ? 'sun' : 'sun-medium'}"></i><span>${wlActive ? 'Ekran Açık' : 'Açık Tut'}</span>
              </button>
              <button type="button" class="ecg-tool-btn ${this.ecgFullscreen ? 'active' : ''}" onclick="Emergency.toggleECGFullscreen()" title="Tam Ekran Monitör">
                <i data-lucide="${this.ecgFullscreen ? 'minimize-2' : 'maximize-2'}"></i><span>${this.ecgFullscreen ? 'Çık' : 'Tam Ekran'}</span>
              </button>
            </div>
            <div class="ecg-bpm-box">
              <span style="font-size:10px;opacity:0.7;">HR (BPM)</span>
              <div class="mono ecg-bpm-val" id="ecg-bpm-val" style="color:${info.color};">${info.bpm}</div>
            </div>
          </div>
        </div>
        <canvas id="ecg-canvas" width="900" height="220" class="ecg-canvas"></canvas>
        <div class="ecg-controls">
          ${Object.entries(this.ecgRhythms).map(([key, r]) => `
            <button type="button" class="btn btn-sm ${this.ecgRhythm === key ? 'btn-primary' : 'btn-outline'}" style="${this.ecgRhythm === key ? '' : 'color:#e2e8f0;border-color:rgba(255,255,255,0.22);'}" onclick="Emergency.setECGRhythm('${key}')">${r.name.split(' (')[0]}</button>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-top:var(--space-4);" id="ecg-info-card">
        <div class="card-body">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <strong style="font-size:var(--font-size-md);">${info.name}</strong>
            <span class="badge-tag ${info.badge}">${info.bpm} BPM</span>
          </div>
          <p style="font-size:var(--font-size-sm);color:var(--text-secondary);margin-bottom:8px;"><strong>EKG Bulgusu:</strong> ${info.hallmark}</p>
          <div class="alert-box ${info.badge === 'danger' ? 'danger' : info.badge === 'warning' ? 'warning' : 'success'}" style="margin:0;">
            <i data-lucide="zap"></i><div><strong>Acil Yaklaşım:</strong> ${info.action}</div>
          </div>
        </div>
      </div>
    `;
  },

  toggleECGFullscreen() {
    this.ecgFullscreen = !this.ecgFullscreen;
    if (typeof PWA !== 'undefined') {
      PWA.haptic('light');
      if (this.ecgFullscreen) PWA.requestWakeLock('ecg', true);
      else if (!this.cprRunning) PWA.releaseWakeLock();
    }
    const panel = document.getElementById('em-panel-ecg');
    if (panel) {
      panel.innerHTML = this.renderECGHTML();
      UI.refreshIcons(panel);
    }
    setTimeout(() => this.startECG(), 30);
  },

  setECGRhythm(key) {
    this.ecgRhythm = key;
    this._ecgPhase = 0;
    if (typeof PWA !== 'undefined') PWA.haptic('light');
    const panel = document.getElementById('em-panel-ecg');
    if (panel) {
      panel.innerHTML = this.renderECGHTML();
      UI.refreshIcons(panel);
    }
    this.startECG();
  },

  ecgSample(phase, rhythm) {
    const g = (c, w, h) => h * Math.exp(-Math.pow((phase - c) / w, 2));
    if (rhythm === 'asystole') return Math.sin(phase * 40) * 0.015;
    if (rhythm === 'nsr' || rhythm === 'stach') {
      return g(0.18, 0.035, 0.14) + g(0.30, 0.012, -0.14) + g(0.32, 0.014, 0.95) + g(0.345, 0.014, -0.26) + g(0.54, 0.055, 0.24);
    }
    if (rhythm === 'vtach') {
      return Math.sin(phase * Math.PI * 2) * 0.72 + g(0.25, 0.09, 0.35);
    }
    if (rhythm === 'hyperk') {
      return g(0.30, 0.035, -0.16) + g(0.35, 0.032, 0.78) + g(0.41, 0.035, -0.22) + g(0.62, 0.06, 0.62);
    }
    if (rhythm === 'afib') {
      const fib = Math.sin(phase * 58) * 0.045 + Math.cos(phase * 92) * 0.035;
      return fib + g(0.28, 0.012, -0.12) + g(0.30, 0.014, 0.92) + g(0.325, 0.014, -0.24) + g(0.50, 0.05, 0.20);
    }
    return 0;
  },

  stopECG() {
    if (this._ecgRafId) { cancelAnimationFrame(this._ecgRafId); this._ecgRafId = null; }
    if (this._ecgResizeTimer) { clearTimeout(this._ecgResizeTimer); this._ecgResizeTimer = null; }
    if (this._ecgResizeHandler) {
      window.removeEventListener('resize', this._ecgResizeHandler);
      window.removeEventListener('orientationchange', this._ecgResizeHandler);
      this._ecgResizeHandler = null;
    }
  },

  startECG() {
    this.stopECG();
    const canvas = document.getElementById('ecg-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = Math.max(260, Math.round(rect.width || 900));
    const cssH = Math.max(150, Math.round(rect.height || 220));
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = cssW, H = cssH;
    const midY = H * 0.56;
    const amp = H * 0.38;

    const drawGrid = () => {
      ctx.fillStyle = '#07131d';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    };
    drawGrid();
    this._ecgX = 0;
    this._ecgLastY = midY;

    this._ecgResizeHandler = () => {
      clearTimeout(this._ecgResizeTimer);
      this._ecgResizeTimer = setTimeout(() => {
        if (document.getElementById('ecg-canvas')) this.startECG();
      }, 180);
    };
    window.addEventListener('resize', this._ecgResizeHandler);
    window.addEventListener('orientationchange', this._ecgResizeHandler);

    const step = () => {
      const info = this.ecgRhythms[this.ecgRhythm] || this.ecgRhythms.nsr;
      const dx = W < 500 ? 2.2 : 3;
      // Clear sweeping bar ahead of cursor
      ctx.fillStyle = '#07131d';
      ctx.fillRect(this._ecgX, 0, 18, H);
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = Math.floor(this._ecgX / 20) * 20; gx < this._ecgX + 20; gx += 20) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 20) {
        ctx.beginPath(); ctx.moveTo(this._ecgX, gy); ctx.lineTo(this._ecgX + 18, gy); ctx.stroke();
      }

      const speed = this.ecgRhythm === 'stach' ? 0.028 : this.ecgRhythm === 'vtach' ? 0.032 : this.ecgRhythm === 'hyperk' ? 0.011 : this.ecgRhythm === 'afib' ? (0.016 + (Math.random() > 0.92 ? 0.02 : 0)) : 0.015;
      this._ecgPhase = (this._ecgPhase + speed) % 1;
      const val = this.ecgSample(this._ecgPhase, this.ecgRhythm);
      const y = midY - val * amp;

      ctx.strokeStyle = info.color;
      ctx.lineWidth = 2.6;
      ctx.shadowColor = info.color;
      ctx.shadowBlur = 7;
      ctx.beginPath();
      if (this._ecgX === 0) ctx.moveTo(0, y);
      else ctx.moveTo(this._ecgX - dx, this._ecgLastY);
      ctx.lineTo(this._ecgX, y);
      ctx.stroke();
      ctx.shadowBlur = 0;

      this._ecgLastY = y;
      this._ecgX += dx;
      if (this._ecgX >= W) this._ecgX = 0;

      this._ecgRafId = requestAnimationFrame(step);
    };
    this._ecgRafId = requestAnimationFrame(step);
  },

  /* ---------- Toxicology ---------- */
  renderToxHTML() {
    return `
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="cookie"></i>Çikolata Toksisitesi Hesaplayıcı (Köpek)</div>
          <span class="badge-tag warning">Metilksantin (Teobromin + Kafein)</span>
        </div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-4);">
            <div class="form-group">
              <label>Köpek Kilosu (kg)</label>
              <input type="number" id="tox-weight" class="mono" value="${this.species === 'Köpek' ? this.weight : 10}" min="0.5" step="0.5" oninput="Emergency.calcChocolate()" />
            </div>
            <div class="form-group">
              <label>Tüketilen Miktar (gram)</label>
              <input type="number" id="tox-grams" class="mono" value="50" min="1" step="1" oninput="Emergency.calcChocolate()" />
            </div>
            <div class="form-group">
              <label>Çikolata Türü</label>
              <select id="tox-type" onchange="Emergency.calcChocolate()">
                <option value="0.01">Beyaz Çikolata (~0.01 mg/g)</option>
                <option value="2.0" selected>Sütlü Çikolata (~2.0 mg/g)</option>
                <option value="5.5">Bitter %55 (~5.5 mg/g)</option>
                <option value="13.0">Bitter %70+ (~13.0 mg/g)</option>
                <option value="26.0">Kakao Tozu (~26.0 mg/g)</option>
              </select>
            </div>
          </div>
          <div id="tox-choc-result"></div>
        </div>
      </div>

      <div class="tox-cards-grid">
        ${this.toxins.map(t => `
          <div class="tox-card ${t.lethal ? 'lethal' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:start;gap:8px;margin-bottom:6px;">
              <h4>${t.name}</h4>
              <span class="badge-tag ${t.lethal ? 'danger' : 'warning'}">${t.lethal ? 'ÖLÜMCÜL' : 'TOKSİK'}</span>
            </div>
            <div style="font-size:11px;font-weight:700;color:var(--accent);margin-bottom:4px;">${t.target} · ${t.dose}</div>
            <p style="font-size:12px;color:var(--text-secondary);line-height:1.5;">${t.desc}</p>
          </div>
        `).join('')}
      </div>
    `;
  },

  calcChocolate() {
    const res = document.getElementById('tox-choc-result');
    if (!res) return;
    const w = parseFloat(document.getElementById('tox-weight')?.value);
    const g = parseFloat(document.getElementById('tox-grams')?.value);
    const mgPerG = parseFloat(document.getElementById('tox-type')?.value || 2);
    if (!w || !g || w <= 0 || g <= 0) { res.innerHTML = ''; return; }

    const totalMg = g * mgPerG;
    const dose = totalMg / w;
    const pct = Math.min(100, Math.max(2, (dose / 80) * 100));

    let badge = 'success', label = 'Hafif / Minimal Risk', advice = 'Genellikle klinik belirti beklenmez; yine de yağ/şeker içeriğine bağlı hafif mide rahatsızlığı olabilir. Hastayı evde gözlemleyin.';
    if (dose >= 60) {
      badge = 'danger'; label = 'KRİTİK / Nöbet Riski!';
      advice = 'ACİL KLİNİK MÜDAHALE! Kusturma (ilk 2-4 saat, bilinç açıksa), tekrarlayan aktif kömür, IV sıvı, EKG izlemi ve antikonvülzan hazırlığı.';
    } else if (dose >= 40) {
      badge = 'danger'; label = 'Kardiyotoksik Seviye';
      advice = 'Acil veteriner değerlendirmesi şart! Dekontaminasyon, IV sıvı desteği, taşikardi ve aritmi izlemi.';
    } else if (dose >= 20) {
      badge = 'warning'; label = 'GI Toksisite (Kusma/İshal)';
      advice = 'Kusma, ishal ve huzursuzluk gelişebilir. İlk saatlerde dekontaminasyon ve klinik izlem önerilir.';
    }

    res.innerHTML = `
      <div style="margin-top:var(--space-5);padding:var(--space-4);border-radius:var(--radius-md);background:var(--surface);border:1px solid var(--border-light);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <div>
            <span style="font-size:12px;color:var(--text-muted);">Tahmini Metilksantin Dozu</span>
            <div class="mono" style="font-size:1.7rem;font-weight:800;color:var(--text-primary);">${dose.toFixed(1)} mg/kg <small style="font-size:12px;color:var(--text-muted);">(${totalMg.toFixed(0)} mg toplam)</small></div>
          </div>
          <span class="badge-tag ${badge}" style="font-size:12px;padding:6px 12px;">${label}</span>
        </div>
        <div class="tox-gauge-wrap">
          <div class="tox-gauge-bar">
            <div class="tox-zone safe"></div>
            <div class="tox-zone mild"></div>
            <div class="tox-zone cardio"></div>
            <div class="tox-zone critical"></div>
          </div>
          <div class="tox-pointer" style="left:${pct}%;"></div>
          <div class="tox-labels">
            <span>&lt;20 Güvenli</span><span>20–40 GI</span><span>40–60 Kardiyak</span><span>&gt;60 Nöbet</span>
          </div>
        </div>
        <p style="font-size:12px;color:var(--text-secondary);margin-top:var(--space-3);line-height:1.5;"><strong>Önerilen Yaklaşım:</strong> ${advice}</p>
      </div>
    `;
  },

  /* ---------- Interactive Protocol Checklists ---------- */
  renderProtocolsHTML() {
    return `
      <div class="protocol-grid">
        ${this.protocols.map(pr => {
          const checkedCount = pr.steps.filter((_, i) => this.checkedSteps[`${pr.id}_${i}`]).length;
          const pct = Math.round((checkedCount / pr.steps.length) * 100);
          return `
            <div class="protocol-card">
              <div class="protocol-header">
                <div>
                  <div style="font-weight:700;font-size:var(--font-size-sm);color:var(--text-primary);">${pr.title}</div>
                  <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${checkedCount}/${pr.steps.length} adım tamamlandı (${pct}%)</div>
                </div>
                <span class="badge-tag ${pr.color}">${pr.severity}</span>
              </div>
              <div class="progress-bar-wrap" style="border-radius:0;height:4px;">
                <div class="progress-bar ${pct === 100 ? 'success' : ''}" style="width:${pct}%;"></div>
              </div>
              <div class="protocol-body">
                ${pr.steps.map((s, i) => {
                  const key = `${pr.id}_${i}`;
                  const isChecked = !!this.checkedSteps[key];
                  return `
                    <label class="protocol-step ${isChecked ? 'checked' : ''}">
                      <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="Emergency.toggleProtocolStep('${key}')" />
                      <span>${s}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  toggleProtocolStep(key) {
    this.checkedSteps[key] = !this.checkedSteps[key];
    const panel = document.getElementById('em-panel-protocols');
    if (panel) panel.innerHTML = this.renderProtocolsHTML();
  }
};
