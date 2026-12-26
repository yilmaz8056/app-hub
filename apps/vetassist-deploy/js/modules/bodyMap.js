/* ===================================================
   VetAssist Pro v3.0 – BodyMap, Auscultation Audio,
   Mucosa/CRT & Pain/MGCS Scoring Atlas
   =================================================== */

const BodyMap = {
  activeTab: 'map',
  species: 'Köpek',
  selectedZone: 'heart',
  audioCtx: null,
  audioTimer: null,
  playingSound: null,
  selectedMucosa: 'pink',
  crtLevel: 1,

  zones: {
    head: {
      short: 'Baş',
      title: 'Baş, Göz & Ağız Boşluğu',
      icon: 'eye',
      dog: { x: 77, y: 27 },
      cat: { x: 74, y: 28 },
      points: [
        'Mukozalar & CRT (<2 sn normal)',
        'Konjunktiva, pupil ışık refleksi (PLR) ve kornea ülser kontrolü',
        'Diş taşı, gingivitis, FCV oral ülserleri (kedi)',
        'Kulak kanalı ve timpanik membran muayenesi'
      ],
      note: 'İkterik sklera → hepatobiliyer/hemolitik; Soluk mukoza → anemi/şok.'
    },
    lymph: {
      short: 'Lenf',
      title: 'Periferik Lenf Nodları',
      icon: 'circle-dot',
      dog: { x: 64, y: 40 },
      cat: { x: 62, y: 41 },
      points: [
        'Mandibular, Preskapular (süperfisyal servikal)',
        'Aksiller (genelde normalde palpe edilemez)',
        'İnguinal ve Popliteal (arka bacak kaudalinde)',
        'Simetri, sertlik, ağrı ve hareketlilik değerlendirmesi'
      ],
      note: 'Jeneralize simetrik büyüme → Lenfoma (köpek), enfeksiyonlar (Leishmania, Ehrlichia).'
    },
    heart: {
      short: 'Kalp',
      title: 'Kalp & Oskültasyon Odakları',
      icon: 'heart-pulse',
      dog: { x: 56, y: 52 },
      cat: { x: 55, y: 53 },
      points: [
        'Sol Taraf — PAM: Pulmonik (3. İKA), Aortik (4. İKA), Mitral (5. İKA)',
        'Sağ Taraf — Triküspid (4. İKA)',
        'Köpek normal KTA: 60–140 at/dk (Fizyolojik sinüs aritmisi normaldir)',
        'Kedi normal KTA: 140–220 at/dk (Galop ritmi → HKM uyarısı!)'
      ],
      note: 'Aşağıdaki Web Audio sentezi ile 4 farklı klinik kalp sesini doğrudan dinleyebilirsiniz.'
    },
    lung: {
      short: 'Akciğer',
      title: 'Akciğer & Solunum Alanı',
      icon: 'wind',
      dog: { x: 46, y: 41 },
      cat: { x: 46, y: 42 },
      points: [
        'Normal: Yumuşak veziküler solunum sesleri',
        'Krepitan / raller → Pulmoner ödem veya pnömoni',
        'Wheeze (ıslık) → Kedi astımı / bronkokonstriksiyon',
        'Ventralde ses azalması → Plevral efüzyon; dorsalde → Pnömotoraks'
      ],
      note: 'İstirahat uyku solunum hızı (SRR) <30/dk olmalıdır (kalp hastası ev izlemi).'
    },
    abdomen: {
      short: 'Batın',
      title: 'Batın, Mide & Pankreas',
      icon: 'activity',
      dog: { x: 35, y: 50 },
      cat: { x: 36, y: 51 },
      points: [
        'Kraniyal batın: Karaciğer, mide, pankreas, dalak',
        'Orta batın: İnce bağırsaklar, mezenterik lenf nodları',
        'Ağrı / "dua pozisyonu" → Akut pankreatit, yabancı cisim, peritonit',
        'Timpanik ani şişkinlik (büyük ırk köpek) → ACİL GDV!'
      ],
      note: 'Batın palpasyonu her zaman kibar ve kraniyalden kaudale sistemik yapılmalıdır.'
    },
    renal: {
      short: 'Böbrek',
      title: 'Böbrek, Mesane & Ürogenital',
      icon: 'droplets',
      dog: { x: 24, y: 43 },
      cat: { x: 25, y: 44 },
      points: [
        'Kedide her iki böbrek genelde kolay palpe edilir (düzgün, fasulye biçimli)',
        'Sert, büyük ve ağrılı mesane → ACİL Üretral Obstrüksiyon!',
        'Kısırlaştırılmamış dişide PU/PD + akıntı → Pyometra dışla!',
        'Böbrek büyüklüğü asimetrisi → Hidronefroz, tümör veya tek taraflı atrofi'
      ],
      note: 'Erkek kedi idrar yapamıyorsa palpasyonda nazik olun; mesane rüptürü riski vardır.'
    }
  },

  mucosaList: [
    { id: 'pink', name: 'Pembe (Normal)', color: '#f48fb1', severity: 'success', meaning: 'Normal perfüzyon, oksijenasyon ve eritrosit düzeyi.' },
    { id: 'pale', name: 'Soluk / Beyaz', color: '#f1f5f9', severity: 'danger', meaning: 'Anemi, akut kanama, hipovolemik/kardiyojenik şok veya vazokonstriksiyon.' },
    { id: 'cyanotic', name: 'Siyanotik (Mavi-Mor)', color: '#60a5fa', severity: 'danger', meaning: 'KRİTİK HİPOKSİ! Acil oksijen, hava yolu kontrolü ve toraks değerlendirmesi.' },
    { id: 'icteric', name: 'İkterik (Sarı)', color: '#facc15', severity: 'warning', meaning: 'Hiperbilirubinemi: Hemolitik anemi (prehepatik), hepatit/lipidoz (hepatik), safra tıkanması.' },
    { id: 'hyperemic', name: 'Tuğla Kırmızısı', color: '#dc2626', severity: 'danger', meaning: 'Hiperemik / enjekte: Sepsis, endotoksemi, ısı çarpması veya polisitemi.' },
    { id: 'brown', name: 'Çamurumsu / Kahve', color: '#7c5338', severity: 'danger', meaning: 'Methemoglobinemi! Kedide Parasetamol toksisitesi veya toksin maruziyeti.' }
  ],

  render(container, params = {}) {
    if (params.tab) this.activeTab = params.tab;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title" style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--accent);display:inline-flex;"><i data-lucide="scan-heart"></i></span>
            Klinik Muayene & Oskültasyon Atlası
          </h1>
          <p class="page-subtitle">İnteraktif anatomi haritası, canlı kalp sesi sentezleyici, mukoza & ağrı/koma skorları</p>
        </div>
      </div>

      <div class="tab-bar" style="margin-bottom:var(--space-5);">
        <button class="tab-btn ${this.activeTab === 'map' ? 'active' : ''}" onclick="BodyMap.switchTab('map', this)">
          <i data-lucide="heart-pulse"></i>Anatomi & Kalp Sesleri
        </button>
        <button class="tab-btn ${this.activeTab === 'mucosa' ? 'active' : ''}" onclick="BodyMap.switchTab('mucosa', this)">
          <i data-lucide="palette"></i>Mukoza & CRT
        </button>
        <button class="tab-btn ${this.activeTab === 'scores' ? 'active' : ''}" onclick="BodyMap.switchTab('scores', this)">
          <i data-lucide="gauge"></i>Ağrı & Koma Skoru
        </button>
      </div>

      <div id="bm-tab-map" class="tab-panel ${this.activeTab === 'map' ? 'active' : ''}">
        ${this.renderMapTab()}
      </div>
      <div id="bm-tab-mucosa" class="tab-panel ${this.activeTab === 'mucosa' ? 'active' : ''}">
        ${this.renderMucosaTab()}
      </div>
      <div id="bm-tab-scores" class="tab-panel ${this.activeTab === 'scores' ? 'active' : ''}">
        ${this.renderScoresTab()}
      </div>
    `;
    UI.refreshIcons(container);
    this.updateMucosaEval();
    this.calcPainAndComa();
  },

  switchTab(tab, btn) {
    this.activeTab = tab;
    if (tab !== 'map') this.stopAudio();
    const bar = btn.closest('.tab-bar');
    bar.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ['map', 'mucosa', 'scores'].forEach(t => document.getElementById('bm-tab-' + t)?.classList.toggle('active', t === tab));
  },

  renderMapTab() {
    const z = this.zones[this.selectedZone] || this.zones.heart;
    return `
      <div class="bm-grid">
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="crosshair"></i>İnteraktif Harita (Bölgeye Tıklayın)</div>
            <div class="em-species-toggle">
              <button type="button" class="em-species-btn ${this.species === 'Köpek' ? 'active' : ''}" onclick="BodyMap.setSpecies('Köpek')">🐕 Köpek</button>
              <button type="button" class="em-species-btn ${this.species === 'Kedi' ? 'active' : ''}" onclick="BodyMap.setSpecies('Kedi')">🐈 Kedi</button>
            </div>
          </div>
          <div class="card-body">
            <div class="bm-svg-wrap">
              <svg viewBox="0 0 100 72" class="bm-silhouette" aria-label="Anatomi Haritası">
                <!-- Subtle grid -->
                <defs>
                  <pattern id="bmGrid" width="8" height="8" patternUnits="userSpaceOnUse">
                    <path d="M 8 0 L 0 0 0 8" fill="none" stroke="rgba(14,124,123,0.10)" stroke-width="0.35"/>
                  </pattern>
                </defs>
                <rect width="100" height="72" fill="url(#bmGrid)" rx="4"/>
                <!-- Stylized Dog/Cat Lateral Silhouette -->
                <g fill="rgba(14,124,123,0.16)" stroke="var(--accent)" stroke-width="0.9" stroke-linejoin="round">
                  <!-- Tail -->
                  <path d="${this.species === 'Kedi' ? 'M 19 42 Q 9 28 14 14' : 'M 18 42 Q 10 34 11 26'}" fill="none" stroke-width="2.2" stroke-linecap="round"/>
                  <!-- Body -->
                  <path d="M 19 42 C 20 34, 32 32, 46 33 C 58 34, 65 31, 69 24 C 72 19, 76 16, 79 19 C 83 18, 86 22, 87 26 C 88 28, 86 30, 82 31 C 78 33, 73 37, 70 43 C 68 48, 67 55, 65 65 L 60 65 C 60 58, 59 54, 56 54 L 33 54 C 31 58, 30 62, 29 65 L 24 65 C 24 58, 22 52, 20 48 Z"/>
                  <!-- Ear -->
                  <path d="${this.species === 'Kedi' ? 'M 72 19 L 74 11 L 78 18 Z' : 'M 71 19 Q 67 24 69 31 Q 73 27 74 20 Z'}"/>
                </g>
              </svg>
              ${Object.entries(this.zones).map(([key, zd]) => {
                const pos = this.species === 'Kedi' ? zd.cat : zd.dog;
                return `
                  <button type="button" class="bm-hotspot ${this.selectedZone === key ? 'active' : ''}"
                    style="left:${pos.x}%;top:${pos.y}%;"
                    onclick="BodyMap.selectZone('${key}')"
                    title="${zd.title}">
                    <span class="bm-pulse"></span>
                  </button>
                `;
              }).join('')}
            </div>

            <!-- Heart Sound Synthesizer Bar -->
            <div class="bm-audio-panel">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;flex-wrap:wrap;gap:6px;">
                <strong style="font-size:12px;display:flex;align-items:center;gap:6px;"><i data-lucide="volume-2" style="width:15px;height:15px;color:var(--accent);"></i>Web Audio Kalp Sesi Sentezleyici</strong>
                <button class="btn btn-ghost btn-sm" id="bm-stop-audio" onclick="BodyMap.stopAudio()" style="${this.playingSound ? '' : 'display:none;'}color:var(--emergency);"><i data-lucide="square"></i>Durdur</button>
              </div>
              <div class="bm-audio-grid">
                ${[
                  { id: 'normal', label: 'Normal Sinüs (Lub-Dub)' },
                  { id: 'rsa', label: 'Sinüs Aritmisi (Fizyolojik)' },
                  { id: 'murmur', label: 'Sistolik Üfürüm (Grade IV)' },
                  { id: 'gallop', label: 'Galop Ritmi (HKM Uyarısı)' },
                ].map(s => `
                  <button type="button" class="btn ${this.playingSound === s.id ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="BodyMap.playHeartSound('${s.id}')">
                    <i data-lucide="${this.playingSound === s.id ? 'activity' : 'play'}"></i>${s.label}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Detail Panel -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="${z.icon}"></i>${z.title}</div>
            <span class="badge-tag accent">${this.species}</span>
          </div>
          <div class="card-body">
            <ul class="bm-points">
              ${z.points.map(pt => `<li>${pt}</li>`).join('')}
            </ul>
            <div class="alert-box info" style="margin-top:var(--space-4);">
              <i data-lucide="info"></i><div>${z.note}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:var(--space-4);">
              ${Object.entries(this.zones).map(([k, zd]) => `
                <button class="chip ${k === this.selectedZone ? 'active' : ''}" onclick="BodyMap.selectZone('${k}')">${zd.short || zd.title.split(',')[0].split(' ')[0]}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  setSpecies(sp) {
    this.species = sp;
    if (this.playingSound) this.playHeartSound(this.playingSound);
    const el = document.getElementById('bm-tab-map');
    if (el) { el.innerHTML = this.renderMapTab(); UI.refreshIcons(el); }
  },

  selectZone(zone) {
    this.selectedZone = zone;
    if (typeof PWA !== 'undefined') PWA.haptic('light');
    const el = document.getElementById('bm-tab-map');
    if (el) { el.innerHTML = this.renderMapTab(); UI.refreshIcons(el); }
  },

  /* ---------- Web Audio Realistic Lub-Dub Heart Sound Synth ---------- */
  playHeartSound(mode) {
    this.stopAudio();
    if (typeof PWA !== 'undefined') PWA.haptic('light');
    this.playingSound = mode;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { UI.showToast('Tarayıcı Web Audio desteklemiyor', 'warning'); return; }
    if (!this.audioCtx) this.audioCtx = new AC();
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();

    const makeThump = (freq, startOffset, dur, vol) => {
      const t = this.audioCtx.currentTime + startOffset;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t + dur);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    const makeMurmur = (startOffset, dur) => {
      const sr = this.audioCtx.sampleRate;
      const buf = this.audioCtx.createBuffer(1, Math.floor(sr * dur), sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
      const src = this.audioCtx.createBufferSource();
      src.buffer = buf;
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.6;
      const gain = this.audioCtx.createGain();
      const t = this.audioCtx.currentTime + startOffset;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + dur * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
      src.connect(filter); filter.connect(gain); gain.connect(this.audioCtx.destination);
      src.start(t);
    };

    let beatIdx = 0;
    const baseMs = this.species === 'Kedi' ? 420 : 680;

    const cycle = () => {
      makeThump(82, 0, 0.11, 0.55); // S1 Lub
      if (mode === 'murmur') makeMurmur(0.07, 0.19);
      makeThump(108, 0.24, 0.085, 0.38); // S2 Dub
      if (mode === 'gallop') makeThump(64, 0.36, 0.09, 0.35); // S3/S4 gallop

      let nextMs = baseMs;
      if (mode === 'rsa') {
        nextMs = baseMs + Math.round(Math.sin(beatIdx * 0.9) * 210);
      } else if (mode === 'gallop') {
        nextMs = 520;
      }
      beatIdx++;
      this.audioTimer = setTimeout(cycle, Math.max(320, nextMs));
    };
    cycle();

    const el = document.getElementById('bm-tab-map');
    if (el) { el.innerHTML = this.renderMapTab(); UI.refreshIcons(el); }
    UI.showToast('Kalp sesi oynatılıyor (Durdurmak için "Durdur")', 'info', 2000);
  },

  stopAudio() {
    if (this.audioTimer) { clearTimeout(this.audioTimer); this.audioTimer = null; }
    if (this.playingSound) {
      this.playingSound = null;
      const el = document.getElementById('bm-tab-map');
      if (el && this.activeTab === 'map') {
        el.innerHTML = this.renderMapTab();
        UI.refreshIcons(el);
      }
    }
  },

  /* ---------- Mucosa & CRT ---------- */
  renderMucosaTab() {
    return `
      <div class="card">
        <div class="card-header"><div class="card-title"><i data-lucide="palette"></i>Mukoza Rengi & Kapiller Dolum Süresi (CRT)</div></div>
        <div class="card-body">
          <div class="mucosa-grid">
            ${this.mucosaList.map(m => `
              <button type="button" class="mucosa-card ${this.selectedMucosa === m.id ? 'active' : ''}" onclick="BodyMap.selectMucosa('${m.id}', this)">
                <div class="mucosa-swatch" style="background:${m.color};"></div>
                <strong>${m.name}</strong>
              </button>
            `).join('')}
          </div>
          <div style="margin:var(--space-5) 0;">
            <label style="font-weight:700;font-size:var(--font-size-sm);">Kapiller Dolum Süresi (CRT): <span class="mono" id="crt-label">1–2 sn (Normal)</span></label>
            <input type="range" id="crt-slider" min="0" max="3" value="${this.crtLevel}" style="width:100%;margin-top:8px;accent-color:var(--accent);" oninput="BodyMap.crtLevel=parseInt(this.value,10); BodyMap.updateMucosaEval();" />
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);">
              <span>&lt;1 sn (Hızlı)</span><span>1–2 sn (Normal)</span><span>2–3 sn (Uzar)</span><span>&gt;3 sn (Kritik!)</span>
            </div>
          </div>
          <div id="mucosa-eval"></div>
        </div>
      </div>
    `;
  },

  selectMucosa(id, btn) {
    this.selectedMucosa = id;
    document.querySelectorAll('.mucosa-card').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    this.updateMucosaEval();
  },

  updateMucosaEval() {
    const m = this.mucosaList.find(x => x.id === this.selectedMucosa) || this.mucosaList[0];
    const crtTexts = ['<1 sn (Hiperdinamik / Erken Sepsis)', '1–2 sn (Normal)', '2–3 sn (Hafif-Orta Hipoperfüzyon)', '>3 sn (Ciddi Şok / KRİTİK!)'];
    const lbl = document.getElementById('crt-label');
    if (lbl) lbl.textContent = crtTexts[this.crtLevel];
    const out = document.getElementById('mucosa-eval');
    if (!out) return;
    const overallDanger = m.severity === 'danger' || this.crtLevel === 3;
    out.innerHTML = `
      <div class="alert-box ${overallDanger ? 'danger' : m.severity === 'warning' ? 'warning' : 'success'}">
        <i data-lucide="${overallDanger ? 'alert-triangle' : 'info'}"></i>
        <div><strong>${m.name} · CRT: ${crtTexts[this.crtLevel]}</strong><br/>${m.meaning}</div>
      </div>
    `;
    UI.refreshIcons(out);
  },

  /* ---------- Pain & MGCS ---------- */
  renderScoresTab() {
    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:var(--space-5);">
        <div class="card">
          <div class="card-header"><div class="card-title"><i data-lucide="frown"></i>Klinik Ağrı Skoru (Glasgow Modifiye, 0–24)</div></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="form-group"><label>Vokalizasyon & Davranış</label>
              <select id="ps-1" onchange="BodyMap.calcPainAndComa()"><option value="0">0 – Sakin, normal</option><option value="2">2 – Hafif huzursuz</option><option value="4">4 – İnleme / sızlanma</option><option value="6">6 – Sürekli ağlama / saldırgan</option></select>
            </div>
            <div class="form-group"><label>Yaraya / Ağrılı Bölgeye İlgi</label>
              <select id="ps-2" onchange="BodyMap.calcPainAndComa()"><option value="0">0 – İlgilenmiyor</option><option value="2">2 – Ara sıra bakıyor</option><option value="4">4 – Sık yalıyor</option><option value="6">6 – Sürekli koruyor / ısırıyor</option></select>
            </div>
            <div class="form-group"><label>Palpasyona Yanıt</label>
              <select id="ps-3" onchange="BodyMap.calcPainAndComa()"><option value="0">0 – Rahat</option><option value="2">2 – Hafif gerginlik</option><option value="4">4 – Başını çevirme / irkilme</option><option value="6">6 – Şiddetli tepki / çığlık</option></select>
            </div>
            <div class="form-group"><label>Duruş & Hareket</label>
              <select id="ps-4" onchange="BodyMap.calcPainAndComa()"><option value="0">0 – Rahat yatış / yürüyüş</option><option value="2">2 – İsteksiz hareket</option><option value="4">4 – Kambur duruş / topallık</option><option value="6">6 – Hareketsiz / kalkamıyor</option></select>
            </div>
            <div id="pain-result"></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title"><i data-lucide="brain"></i>Modifiye Glasgow Koma Skalası (MGCS, 3–18)</div></div>
          <div class="card-body" style="display:flex;flex-direction:column;gap:12px;">
            <div class="form-group"><label>Motor Aktivite</label>
              <select id="mg-1" onchange="BodyMap.calcPainAndComa()"><option value="6" selected>6 – Normal yürüyüş & refleks</option><option value="5">5 – Hemiparezi / ataksi</option><option value="4">4 – Yan yatış, aralıklı ekstansör</option><option value="3">3 – Sürekli ekstansör rijidite</option><option value="1">1 – Gevşek / refleks yok</option></select>
            </div>
            <div class="form-group"><label>Beyin Sapı Refleksleri (PLR / Nistagmus)</label>
              <select id="mg-2" onchange="BodyMap.calcPainAndComa()"><option value="6" selected>6 – Normal PLR ve okulosefalik</option><option value="5">5 – Yavaş PLR</option><option value="4">4 – Bilateral miyozis</option><option value="3">3 – Anizokori / tek taraflı fiks</option><option value="1">1 – Bilateral sabit midriyatik</option></select>
            </div>
            <div class="form-group"><label>Bilinç Düzeyi</label>
              <select id="mg-3" onchange="BodyMap.calcPainAndComa()"><option value="6" selected>6 – Uyanık & çevreye ilgili</option><option value="5">5 – Depresif / uyuşuk</option><option value="4">4 – Deliryum / konfüzyon</option><option value="3">3 – Stupor (sadece ağrılı uyarana yanıt)</option><option value="1">1 – Koma (yanıtsız)</option></select>
            </div>
            <div id="mgcs-result"></div>
          </div>
        </div>
      </div>
    `;
  },

  calcPainAndComa() {
    const pTotal = [1, 2, 3, 4].reduce((s, i) => s + parseInt(document.getElementById('ps-' + i)?.value || '0', 10), 0);
    const pr = document.getElementById('pain-result');
    if (pr) {
      let cls = 'success', msg = 'Ağrısız / Minimal (Konforlu)';
      if (pTotal >= 14) { cls = 'danger'; msg = 'Şiddetli Ağrı! Acil opioid / multimodal analjezi önerilir.'; }
      else if (pTotal >= 6) { cls = 'warning'; msg = 'Orta Ağrı — Analjezi müdahale eşiği aşıldı!'; }
      else if (pTotal >= 3) { cls = 'info'; msg = 'Hafif Ağrı — Yakın gözlem ve destek.'; }
      pr.innerHTML = `<div class="alert-box ${cls}" style="margin:0;"><i data-lucide="gauge"></i><div><strong class="mono">${pTotal} / 24</strong> — ${msg}</div></div>`;
      UI.refreshIcons(pr);
    }

    const mTotal = [1, 2, 3].reduce((s, i) => s + parseInt(document.getElementById('mg-' + i)?.value || '6', 10), 0);
    const mr = document.getElementById('mgcs-result');
    if (mr) {
      let cls = 'success', msg = 'İyi Prognoz (15–18)';
      if (mTotal <= 8) { cls = 'danger'; msg = 'Kötü / Kritik Prognoz (3–8) — Acil yoğun bakım!'; }
      else if (mTotal <= 14) { cls = 'warning'; msg = 'Şüpheli Prognoz (9–14) — Sık nörolojik izlem.'; }
      mr.innerHTML = `<div class="alert-box ${cls}" style="margin:0;"><i data-lucide="brain"></i><div><strong class="mono">${mTotal} / 18</strong> — ${msg}</div></div>`;
      UI.refreshIcons(mr);
    }
  }
};
