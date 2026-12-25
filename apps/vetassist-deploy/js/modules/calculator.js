/* ===================================================
   VetAssist – Drug/Dose Calculator Module
   =================================================== */

const Calculator = {
  currentCalc: 'dose',

  render(container, params = {}) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Klinik Hesaplayıcı</h1>
          <p class="page-subtitle">Profesyonel veteriner hesaplama araçları</p>
        </div>
      </div>

      <div class="alert-box warning" style="margin-bottom: var(--space-5);">
        <i data-lucide="alert-triangle"></i>
        <div><strong>Önemli Uyarı:</strong> Bu hesaplamalar yalnızca yardımcı amaçlıdır. Klinik karar, ürün prospektüsü, güncel veteriner hekimlik kaynakları ve hastanın klinik durumu doğrultusunda <strong>veteriner hekim tarafından</strong> verilmelidir.</div>
      </div>

      <!-- Calculator Categories -->
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-6);">
        ${[
          { id: 'dose', icon: 'pill', label: 'İlaç Dozu' },
          { id: 'fluid', icon: 'droplets', label: 'Sıvı Tedavisi' },
          { id: 'cri', icon: 'activity', label: 'CRI Hesap' },
          { id: 'energy', icon: 'flame', label: 'Enerji İhtiyacı' },
          { id: 'bsa', icon: 'circle-dot', label: 'BSA Hesap' },
          { id: 'unit', icon: 'ruler', label: 'Birim Dönüşüm' },
          { id: 'gestation', icon: 'baby', label: 'Gebelik' },
          { id: 'concentration', icon: 'flask-conical', label: 'Konsantrasyon' },
        ].map(c => `
          <button class="calc-category-btn ${c.id === this.currentCalc ? 'active' : ''}"
            onclick="Calculator.switchCalc('${c.id}', this)">
            <i data-lucide="${c.icon}"></i>
            <span>${c.label}</span>
          </button>
        `).join('')}
      </div>

      <!-- Calculator Workspace -->
      <div class="calc-workspace" id="calc-workspace">
        ${this.renderCalc(this.currentCalc)}
      </div>
    `;
    UI.refreshIcons(container);
  },

  switchCalc(calcId, btn) {
    this.currentCalc = calcId;
    document.querySelectorAll('.calc-category-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const workspace = document.getElementById('calc-workspace');
    workspace.innerHTML = this.renderCalc(calcId);
    UI.refreshIcons(workspace);
  },

  renderCalc(id) {
    switch (id) {
      case 'dose': return this.doseCalc();
      case 'fluid': return this.fluidCalc();
      case 'cri': return this.criCalc();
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
      <div class="calc-header">
        <i data-lucide="pill"></i>
        <h3>İlaç Doz Hesaplama</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Hasta Kilosu (kg) *</label>
                <input type="number" id="d-weight" placeholder="Örn: 25" step="0.1" min="0.01"
                  oninput="Calculator.calcDose()" />
              </div>
              <div class="form-group">
                <label>Doz (mg/kg) *</label>
                <input type="number" id="d-dose" placeholder="Örn: 5" step="0.01" min="0"
                  oninput="Calculator.calcDose()" />
              </div>
              <div class="form-group">
                <label>Konsantrasyon (mg/mL)</label>
                <input type="number" id="d-conc" placeholder="Örn: 50" step="0.1" min="0"
                  oninput="Calculator.calcDose()" />
              </div>
              <div class="form-group">
                <label>İlaç Adı (isteğe bağlı)</label>
                <input type="text" id="d-name" placeholder="Örn: Amoksisilin" />
              </div>
              <div class="form-group">
                <label>Uygulama Yolu</label>
                <select id="d-route">
                  <option>IV (İntravenöz)</option>
                  <option>IM (İntramusküler)</option>
                  <option>SC (Subkutan)</option>
                  <option>PO (Oral)</option>
                  <option>Topikal</option>
                </select>
              </div>
              <div class="form-group">
                <label>Uygulama Sıklığı</label>
                <select id="d-freq">
                  <option value="SID">SID (Günde 1)</option>
                  <option value="BID">BID (Günde 2)</option>
                  <option value="TID">TID (Günde 3)</option>
                  <option value="QID">QID (Günde 4)</option>
                  <option value="EOD">Günaşırı</option>
                </select>
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcDose()">
                <i data-lucide="calculator"></i>Hesapla
              </button>
            </div>
          </div>

          <div>
            <div id="dose-result" style="height: 100%; display: flex; align-items: center; justify-content: center;">
              <div style="text-align: center; color: var(--text-muted);">
                <i data-lucide="calculator" style="width: 48px; height: 48px; opacity: 0.3; display: block; margin: 0 auto var(--space-3);"></i>
                <p>Değerleri girin ve Hesapla'ya basın</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  calcDose() {
    const weight = parseFloat(document.getElementById('d-weight')?.value);
    const dose = parseFloat(document.getElementById('d-dose')?.value);
    const conc = parseFloat(document.getElementById('d-conc')?.value);
    const drugName = document.getElementById('d-name')?.value || 'İlaç';
    const route = document.getElementById('d-route')?.value || '';
    const freq = document.getElementById('d-freq')?.value || '';

    const resultEl = document.getElementById('dose-result');
    if (!resultEl) return;

    if (!weight || !dose || weight <= 0 || dose < 0) {
      resultEl.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: var(--space-5);">Geçerli kilo ve doz değeri girin</div>`;
      return;
    }

    const totalDose = weight * dose;
    const volume = conc ? totalDose / conc : null;

    resultEl.innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div style="font-size: var(--font-size-sm); color: var(--text-muted); margin-bottom: var(--space-2);">${drugName} – Hesaplanan Doz</div>
          <div class="calc-result-value">${totalDose.toFixed(2)} mg</div>
          <div class="calc-result-label">Toplam doz (${weight} kg × ${dose} mg/kg)</div>
          ${volume ? `
            <div style="margin-top: var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--accent);">
              <div style="font-size: var(--font-size-2xl); font-weight: 800; color: var(--primary);">${volume.toFixed(2)} mL</div>
              <div style="font-size: var(--font-size-sm); color: var(--text-secondary);">Gerekli hacim (${totalDose.toFixed(2)} mg ÷ ${conc} mg/mL)</div>
            </div>
          ` : ''}
        </div>

        <div class="calc-steps">
          📋 HESAPLAMA ADIMLARI:
          ─────────────────────
          Hasta kilosu : ${weight} kg
          Doz          : ${dose} mg/kg
          ─────────────────────
          Toplam doz   : ${weight} × ${dose} = ${totalDose.toFixed(4)} mg
          ${conc ? `Konsantrasyon: ${conc} mg/mL
          Gerekli hacim: ${totalDose.toFixed(4)} ÷ ${conc} = ${volume?.toFixed(4)} mL` : ''}
          ─────────────────────
          Uygulama yolu: ${route}
          Sıklık       : ${freq}
        </div>

        <div class="alert-box warning" style="margin-top: var(--space-4);">
          <i data-lucide="alert-triangle"></i>
          <div>Bu hesaplama yalnızca yardımcı amaçlıdır. Ürün prospektüsü ve hastanın klinik durumunu mutlaka değerlendirin. Doz aralıkları türe, yaşa ve hastalık durumuna göre değişebilir.</div>
        </div>
      </div>
    `;
    UI.refreshIcons(resultEl);
  },

  fluidCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="droplets"></i>
        <h3>Sıvı Tedavisi Hesaplama</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Hasta Kilosu (kg) *</label>
                <input type="number" id="fl-weight" placeholder="Örn: 10" step="0.1" min="0.01" />
              </div>
              <div class="form-group">
                <label>Dehidrasyon Oranı (%) *</label>
                <select id="fl-dehyd">
                  <option value="0">0% (Yok)</option>
                  <option value="5">5% (Hafif)</option>
                  <option value="7">7% (Orta)</option>
                  <option value="10">10% (Şiddetli)</option>
                  <option value="12">12% (Çok Şiddetli)</option>
                </select>
              </div>
              <div class="form-group">
                <label>İdame İhtiyacı (mL/kg/gün)</label>
                <input type="number" id="fl-maint" value="50" min="0" max="100" />
              </div>
              <div class="form-group">
                <label>Süregelen Kayıp (mL)</label>
                <input type="number" id="fl-ongoing" value="0" min="0" placeholder="Kusma, ishal vb." />
              </div>
              <div class="form-group">
                <label>Replasman Süresi (saat)</label>
                <select id="fl-hours">
                  <option value="4">4 saat</option>
                  <option value="6">6 saat</option>
                  <option value="12" selected>12 saat</option>
                  <option value="24">24 saat</option>
                </select>
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcFluid()">
                <i data-lucide="droplets"></i>Hesapla
              </button>
            </div>
          </div>
          <div id="fluid-result" style="display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center; color: var(--text-muted);">
              <i data-lucide="droplets" style="width: 48px; height: 48px; opacity: 0.3; display: block; margin: 0 auto var(--space-3);"></i>
              <p>Değerleri girin</p>
            </div>
          </div>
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

    if (!weight || weight <= 0) {
      UI.showToast('Geçerli bir kilo girin', 'error');
      return;
    }

    const deficit = weight * 1000 * dehyd; // mL
    const maintTotal = weight * maint; // mL/day
    const total24h = deficit + maintTotal + ongoing;
    const hourlyRate = total24h / hours;
    const repairHourly = (deficit + ongoing) / hours;

    document.getElementById('fluid-result').innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div style="font-size: var(--font-size-sm); color: var(--text-muted); margin-bottom: var(--space-2);">Toplam Sıvı İhtiyacı (${hours} saatte)</div>
          <div class="calc-result-value">${total24h.toFixed(0)} mL</div>
          <div class="calc-result-label">Ortalama hız: ${hourlyRate.toFixed(1)} mL/saat</div>
        </div>
        <div class="calc-steps" style="margin-top: var(--space-4);">
          📋 HESAPLAMA:
          Defisit Yükleme  : ${deficit.toFixed(0)} mL (${weight} kg × %${dehyd*100} × 1000)
          İdame            : ${maintTotal.toFixed(0)} mL/gün (${maint} mL/kg/gün)
          Süregelen Kayıp  : ${ongoing.toFixed(0)} mL
          ─────────────────────────────────────────
          TOPLAM           : ${total24h.toFixed(0)} mL / ${hours} saat
          HIZI             : ${hourlyRate.toFixed(1)} mL/saat ≈ ${(hourlyRate/60*20).toFixed(1)} damlalık/dk
        </div>
        <div class="alert-box warning" style="margin-top: var(--space-4);">
          <i data-lucide="alert-triangle"></i>
          <div>Sıvı tedavisi protokolü hastanın kardiyovasküler durumuna ve yanıtına göre izlenmeli ve ayarlanmalıdır.</div>
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('fluid-result'));
  },

  criCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="activity"></i>
        <h3>CRI (Constant Rate Infusion) Hesaplama</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Hasta Kilosu (kg) *</label>
                <input type="number" id="cri-weight" placeholder="Örn: 20" step="0.1" />
              </div>
              <div class="form-group">
                <label>İlaç Dozu (µg/kg/dk)</label>
                <input type="number" id="cri-dose" placeholder="Örn: 5" step="0.1" />
              </div>
              <div class="form-group">
                <label>İlaç Konsantrasyonu (mg/mL)</label>
                <input type="number" id="cri-conc" placeholder="Örn: 50" step="0.1" />
              </div>
              <div class="form-group">
                <label>İnfüzyon Süresi (saat)</label>
                <input type="number" id="cri-hours" placeholder="Örn: 4" step="0.5" />
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcCRI()">
                <i data-lucide="calculator"></i>Hesapla
              </button>
            </div>
          </div>
          <div id="cri-result" style="display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center; color: var(--text-muted);">
              <i data-lucide="activity" style="width: 48px; height: 48px; opacity: 0.3; display: block; margin: 0 auto var(--space-3);"></i>
              <p>Değerleri girin</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  calcCRI() {
    const weight = parseFloat(document.getElementById('cri-weight')?.value);
    const dose = parseFloat(document.getElementById('cri-dose')?.value);
    const conc = parseFloat(document.getElementById('cri-conc')?.value);
    const hours = parseFloat(document.getElementById('cri-hours')?.value);

    if (!weight || !dose || !conc) { UI.showToast('Lütfen gerekli alanları doldurun', 'error'); return; }

    // dose in µg/kg/min → convert to mg/hr
    const rateML_hr = (dose * weight * 60) / (conc * 1000);
    const rateML_min = rateML_hr / 60;
    const totalVolume = hours ? rateML_hr * hours : null;

    document.getElementById('cri-result').innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div style="font-size: var(--font-size-sm); color: var(--text-muted); margin-bottom: var(--space-2);">CRI İnfüzyon Hızı</div>
          <div class="calc-result-value">${rateML_hr.toFixed(3)} mL/saat</div>
          <div class="calc-result-label">${rateML_min.toFixed(4)} mL/dakika</div>
          ${totalVolume ? `<div style="margin-top: var(--space-3); padding-top: var(--space-3); border-top: 1px solid var(--accent); color: var(--primary); font-weight: 700;">${totalVolume.toFixed(2)} mL / ${hours} saat</div>` : ''}
        </div>
        <div class="calc-steps" style="margin-top: var(--space-4);">
          Formül: Hız (mL/saat) = [Doz (µg/kg/dk) × Kilo (kg) × 60] / [Konsantrasyon (mg/mL) × 1000]
          = [${dose} × ${weight} × 60] / [${conc} × 1000]
          = ${rateML_hr.toFixed(4)} mL/saat
        </div>
        <div class="alert-box danger" style="margin-top: var(--space-4);">
          <i data-lucide="alert-triangle"></i>
          <div><strong>CRI uygulamaları dikkat gerektirir.</strong> İnfüzyon pompası kalibrasyonunu doğrulayın. Hasta sürekli izlenmeli, protokol veteriner hekim onayından geçmelidir.</div>
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('cri-result'));
  },

  energyCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="flame"></i>
        <h3>Enerji İhtiyacı Hesaplama (RER / MER)</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Hasta Kilosu (kg) *</label>
                <input type="number" id="en-weight" placeholder="Örn: 15" step="0.1" min="0.01" />
              </div>
              <div class="form-group">
                <label>Türü</label>
                <select id="en-species">
                  <option value="dog">Köpek</option>
                  <option value="cat">Kedi</option>
                </select>
              </div>
              <div class="form-group">
                <label>Durum / Aktivite Faktörü</label>
                <select id="en-factor">
                  <option value="1.0">Hastanede yatan (1.0)</option>
                  <option value="1.2">Kısırlaştırılmış / Hareketsiz (1.2)</option>
                  <option value="1.4" selected>Normal aktivite (1.4)</option>
                  <option value="1.6">Aktif / Çalışan (1.6)</option>
                  <option value="1.8">Büyüyen yavru (1.8)</option>
                  <option value="2.0">Laktasyon (2.0)</option>
                  <option value="1.1">Obezite kontrolü (1.1)</option>
                  <option value="1.5">Cerrahi iyileşme (1.5)</option>
                </select>
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcEnergy()">
                <i data-lucide="flame"></i>Hesapla
              </button>
            </div>
          </div>
          <div id="energy-result" style="display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center; color: var(--text-muted);">
              <i data-lucide="flame" style="width: 48px; height: 48px; opacity: 0.3; display: block; margin: 0 auto var(--space-3);"></i>
              <p>Değerleri girin</p>
            </div>
          </div>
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

    document.getElementById('energy-result').innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div style="font-size: var(--font-size-sm); color: var(--text-muted); margin-bottom: var(--space-2);">Dinlenme Enerji İhtiyacı (RER)</div>
          <div class="calc-result-value">${rer.toFixed(0)} kcal/gün</div>
        </div>
        <div class="calc-result" style="margin-top: var(--space-3);">
          <div style="font-size: var(--font-size-sm); color: var(--text-muted); margin-bottom: var(--space-2);">Metabolik Enerji İhtiyacı (MER × ${factor})</div>
          <div class="calc-result-value">${mer.toFixed(0)} kcal/gün</div>
        </div>
        <div class="calc-steps" style="margin-top: var(--space-4);">
          RER Formülü: 70 × (ağırlık kg)^0.75
          = 70 × ${weight}^0.75
          = ${rer.toFixed(2)} kcal/gün
          
          MER = RER × Aktivite faktörü
          = ${rer.toFixed(2)} × ${factor}
          = ${mer.toFixed(2)} kcal/gün
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('energy-result'));
  },

  bsaCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="circle-dot"></i>
        <h3>Vücut Yüzey Alanı (BSA) Hesaplama</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Hasta Kilosu (kg) *</label>
                <input type="number" id="bsa-weight" placeholder="Örn: 10" step="0.01" min="0.01" />
              </div>
              <div class="form-group">
                <label>Türü</label>
                <select id="bsa-species">
                  <option value="dog">Köpek (k=10.1)</option>
                  <option value="cat">Kedi (k=10.0)</option>
                  <option value="rabbit">Tavşan (k=9.75)</option>
                  <option value="guinea">Kobay (k=9.0)</option>
                </select>
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcBSA()">
                <i data-lucide="calculator"></i>Hesapla
              </button>
            </div>
          </div>
          <div id="bsa-result" style="display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center; color: var(--text-muted);">
              <p>Değerleri girin</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  calcBSA() {
    const weight = parseFloat(document.getElementById('bsa-weight')?.value);
    const speciesEl = document.getElementById('bsa-species');
    const kMap = { dog: 10.1, cat: 10.0, rabbit: 9.75, guinea: 9.0 };
    const k = kMap[speciesEl?.value] || 10.1;
    if (!weight || weight <= 0) { UI.showToast('Geçerli kilo girin', 'error'); return; }
    const bsa = k * Math.pow(weight, 0.667) / 1000;
    document.getElementById('bsa-result').innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div class="calc-result-value">${bsa.toFixed(4)} m²</div>
          <div class="calc-result-label">Vücut Yüzey Alanı</div>
        </div>
        <div class="calc-steps" style="margin-top: var(--space-4);">
          BSA = k × Kilo^0.667 / 1000
              = ${k} × ${weight}^0.667 / 1000
              = ${bsa.toFixed(5)} m²
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('bsa-result'));
  },

  unitCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="ruler"></i>
        <h3>Birim Dönüşüm</h3>
      </div>
      <div class="calc-body">
        <div style="display: flex; flex-direction: column; gap: var(--space-5);">
          <div class="form-group">
            <label>Dönüşüm Türü</label>
            <select id="unit-type" onchange="Calculator.resetUnitResult()">
              <option value="temp">Sıcaklık (°C ↔ °F)</option>
              <option value="weight">Ağırlık (kg ↔ lb)</option>
              <option value="volume">Hacim (mL ↔ fl.oz)</option>
              <option value="conc">Konsantrasyon (mg/mL → %)</option>
              <option value="iu">IU ↔ mg</option>
            </select>
          </div>
          <div class="form-group">
            <label>Değer</label>
            <input type="number" id="unit-value" placeholder="Değer girin" step="0.001"
              oninput="Calculator.convertUnit()" />
          </div>
          <div id="unit-result" class="calc-result" style="display: none;"></div>
        </div>
      </div>
    `;
  },

  resetUnitResult() {
    const r = document.getElementById('unit-result');
    if (r) { r.style.display = 'none'; r.innerHTML = ''; }
    const v = document.getElementById('unit-value');
    if (v) { v.value = ''; v.oninput = () => Calculator.convertUnit(); }
  },

  convertUnit() {
    const type = document.getElementById('unit-type')?.value;
    const val = parseFloat(document.getElementById('unit-value')?.value);
    const resultEl = document.getElementById('unit-result');
    if (!resultEl || isNaN(val)) { if (resultEl) resultEl.style.display = 'none'; return; }

    let result = '', label = '';

    switch (type) {
      case 'temp':
        const f = (val * 9/5) + 32;
        const c2 = (val - 32) * 5/9;
        result = `${val}°C = ${f.toFixed(2)}°F`;
        label = `veya ${val}°F = ${c2.toFixed(2)}°C`;
        break;
      case 'weight':
        result = `${val} kg = ${(val * 2.20462).toFixed(4)} lb`;
        label = `veya ${val} lb = ${(val / 2.20462).toFixed(4)} kg`;
        break;
      case 'volume':
        result = `${val} mL = ${(val / 29.5735).toFixed(4)} fl.oz`;
        label = `veya ${val} fl.oz = ${(val * 29.5735).toFixed(2)} mL`;
        break;
      case 'conc':
        result = `${val} mg/mL = %${(val / 10).toFixed(4)}`;
        label = `(%${val} = ${val * 10} mg/mL)`;
        break;
      default:
        result = 'Desteklenmiyor';
    }

    resultEl.style.display = 'block';
    resultEl.innerHTML = `<div class="calc-result-value" style="font-size: 1.5rem;">${result}</div><div class="calc-result-label">${label}</div>`;
  },

  gestationCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="baby"></i>
        <h3>Gebelik / Doğum Tarihi Hesaplama</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Tür</label>
                <select id="gest-species" onchange="Calculator.updateGestPeriod()">
                  <option value="63">Köpek (~63 gün)</option>
                  <option value="63">Kedi (~63 gün)</option>
                  <option value="116">At (~116 gün)</option>
                  <option value="285">Sığır (~285 gün)</option>
                  <option value="150">Koyun/Keçi (~150 gün)</option>
                  <option value="114">Domuz (~114 gün)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Çiftleşme Tarihi</label>
                <input type="date" id="gest-date" value="${new Date().toISOString().split('T')[0]}" />
              </div>
              <div class="form-group">
                <label>Ortalama Gebelik Süresi (gün)</label>
                <input type="number" id="gest-days" value="63" min="1" />
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcGestation()">
                <i data-lucide="baby"></i>Hesapla
              </button>
            </div>
          </div>
          <div id="gest-result" style="display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center; color: var(--text-muted);">
              <p>Tarih seçin ve hesaplayın</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  updateGestPeriod() {
    const days = document.getElementById('gest-species')?.value;
    if (document.getElementById('gest-days')) document.getElementById('gest-days').value = days;
  },

  calcGestation() {
    const dateStr = document.getElementById('gest-date')?.value;
    const days = parseInt(document.getElementById('gest-days')?.value || 63);
    if (!dateStr) { UI.showToast('Tarih seçin', 'error'); return; }
    const mating = new Date(dateStr);
    const due = new Date(mating.getTime() + days * 24 * 60 * 60 * 1000);
    const early = new Date(mating.getTime() + (days - 5) * 24 * 60 * 60 * 1000);
    const late = new Date(mating.getTime() + (days + 5) * 24 * 60 * 60 * 1000);
    const today = new Date();
    const elapsed = Math.floor((today - mating) / (24 * 60 * 60 * 1000));
    const remaining = Math.max(0, days - elapsed);

    document.getElementById('gest-result').innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div class="calc-result-value">${UI.formatDate(due.toISOString())}</div>
          <div class="calc-result-label">Tahmini Doğum Tarihi</div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); margin-top: var(--space-4);">
          <div style="background: var(--surface); padding: var(--space-3); border-radius: var(--radius);">
            <div style="font-size: 10px; color: var(--text-muted); text-transform: uppercase;">Erken Doğum</div>
            <div style="font-weight: 700; color: var(--warning);">${UI.formatDate(early.toISOString())}</div>
          </div>
          <div style="background: var(--surface); padding: var(--space-3); border-radius: var(--radius);">
            <div style="font-size: 10px; color: var(--text-muted); text-transform: uppercase;">Geç Doğum</div>
            <div style="font-weight: 700; color: var(--warning);">${UI.formatDate(late.toISOString())}</div>
          </div>
        </div>
        ${elapsed >= 0 ? `<div style="margin-top: var(--space-4); background: var(--accent-ghost); padding: var(--space-4); border-radius: var(--radius);">
          <div style="font-size: var(--font-size-sm); font-weight: 600; color: var(--accent);">${elapsed}. gün / Kalan: ${remaining} gün</div>
          <div class="progress-bar-wrap" style="margin-top: var(--space-2);">
            <div class="progress-bar" style="width: ${Math.min(100, (elapsed/days)*100).toFixed(0)}%;"></div>
          </div>
        </div>` : ''}
      </div>
    `;
    UI.refreshIcons(document.getElementById('gest-result'));
  },

  concentrationCalc() {
    return `
      <div class="calc-header">
        <i data-lucide="flask-conical"></i>
        <h3>Konsantrasyon Hesaplama</h3>
      </div>
      <div class="calc-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">
          <div>
            <div style="display: flex; flex-direction: column; gap: var(--space-4);">
              <div class="form-group">
                <label>Hesaplama Türü</label>
                <select id="conc-type">
                  <option value="perc_to_mgml">% → mg/mL</option>
                  <option value="mgml_to_perc">mg/mL → %</option>
                  <option value="dilution">Seyreltme (C1V1=C2V2)</option>
                </select>
              </div>
              <div class="form-group">
                <label id="conc-label1">Değer 1</label>
                <input type="number" id="conc-v1" placeholder="Değer" step="0.001" />
              </div>
              <div class="form-group" id="conc-extra" style="display: none;">
                <label>Hacim 1 (mL)</label>
                <input type="number" id="conc-vol1" placeholder="mL" step="0.1" />
              </div>
              <div class="form-group" id="conc-extra2" style="display: none;">
                <label>Konsantrasyon 2 (mg/mL)</label>
                <input type="number" id="conc-c2" placeholder="mg/mL" step="0.001" />
              </div>
              <button class="btn btn-primary" onclick="Calculator.calcConcentration()">
                <i data-lucide="calculator"></i>Hesapla
              </button>
            </div>
          </div>
          <div id="conc-result" style="display: flex; align-items: center; justify-content: center;">
            <div style="text-align: center; color: var(--text-muted);">
              <p>Değerleri girin</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  calcConcentration() {
    const type = document.getElementById('conc-type')?.value;
    const v1 = parseFloat(document.getElementById('conc-v1')?.value);
    const resultEl = document.getElementById('conc-result');
    if (!resultEl) return;
    let result = '', steps = '';

    if (isNaN(v1)) { UI.showToast('Değer girin', 'error'); return; }

    if (type === 'perc_to_mgml') {
      const mgml = v1 * 10;
      result = `${v1}% = ${mgml} mg/mL`;
      steps = `Formül: % × 10 = mg/mL\n${v1} × 10 = ${mgml} mg/mL`;
    } else if (type === 'mgml_to_perc') {
      const perc = v1 / 10;
      result = `${v1} mg/mL = %${perc}`;
      steps = `Formül: mg/mL ÷ 10 = %\n${v1} ÷ 10 = %${perc}`;
    } else {
      const vol1 = parseFloat(document.getElementById('conc-vol1')?.value);
      const c2 = parseFloat(document.getElementById('conc-c2')?.value);
      if (!vol1 || !c2) { UI.showToast('Tüm değerleri girin', 'error'); return; }
      const vol2 = (v1 * vol1) / c2;
      result = `V2 = ${vol2.toFixed(3)} mL`;
      steps = `C1V1 = C2V2\n${v1} × ${vol1} = ${c2} × V2\nV2 = ${vol2.toFixed(4)} mL`;
    }

    resultEl.innerHTML = `
      <div style="width: 100%;">
        <div class="calc-result">
          <div class="calc-result-value" style="font-size: 1.5rem;">${result}</div>
        </div>
        <div class="calc-steps" style="margin-top: var(--space-4);">${steps}</div>
      </div>
    `;
    UI.refreshIcons(resultEl);
  }
};
