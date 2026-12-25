/* ===================================================
   VetAssist – Academy Module (Student)
   =================================================== */

const Academy = {
  subjects: [
    { id: 'anatomy', name: 'Anatomi', icon: '🦴', color: '#3b82f6', description: 'Vücut yapıları ve organlar' },
    { id: 'physiology', name: 'Fizyoloji', icon: '❤️', color: '#ef4444', description: 'Organ ve sistem işlevleri' },
    { id: 'pharmacology', name: 'Farmakoloji', icon: '💊', color: '#e88c3e', description: 'İlaçlar ve mekanizmalar' },
    { id: 'pathology', name: 'Patoloji', icon: '🔬', color: '#8b5cf6', description: 'Hastalık süreçleri' },
    { id: 'microbiology', name: 'Mikrobiyoloji', icon: '🦠', color: '#2e9e6b', description: 'Bakteriler, virüsler, mantarlar' },
    { id: 'parasitology', name: 'Parazitoloji', icon: '🪱', color: '#d97706', description: 'Parazitler ve yaşam döngüleri' },
    { id: 'internal', name: 'İç Hastalıkları', icon: '🩺', color: '#0e7c7b', description: 'Sistemik hastalıklar ve tanı' },
    { id: 'surgery', name: 'Cerrahi', icon: '🔧', color: '#6366f1', description: 'Operatif teknikler' },
    { id: 'gynecology', name: 'Doğum & Jinekoloji', icon: '🐣', color: '#ec4899', description: 'Üreme sistemi hastalıkları' },
    { id: 'nutrition', name: 'Beslenme', icon: '🥩', color: '#84cc16', description: 'Diyet ve beslenme prensipleri' },
    { id: 'epidemiology', name: 'Epidemiyoloji', icon: '📊', color: '#64748b', description: 'Hastalık yayılım prensipleri' },
    { id: 'biochemistry', name: 'Biyokimya', icon: '⚗️', color: '#06b6d4', description: 'Moleküler mekanizmalar' },
  ],

  render(container, params = {}) {
    const user = DB.users.getCurrentUser();
    const progress = DB.studyProgress.getByUser(user?.id || '');

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Veterinerlik Akademisi</h1>
          <p class="page-subtitle">Konuları öğren, flashcard çalış, quiz çöz</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="navigateTo('quiz')">
            <i data-lucide="brain-circuit"></i>Quiz Çöz
          </button>
        </div>
      </div>

      <!-- Subject Grid -->
      <div class="subject-grid">
        ${this.subjects.map(s => {
          const prog = progress.find(p => p.subject === s.id);
          const pct = prog ? prog.progress || 0 : 0;
          const qCount = (QUIZ_DB[s.id] || []).length;
          return `
            <div class="subject-card" onclick="Academy.showSubject('${s.id}')">
              <div class="subject-icon" style="background: ${s.color}22;">
                ${s.icon}
              </div>
              <div class="subject-name">${s.name}</div>
              <div class="subject-count">${s.description}</div>
              ${qCount > 0 ? `<div class="subject-count" style="margin-top: 4px; color: var(--accent);">${qCount} quiz sorusu</div>` : ''}
              ${pct > 0 ? `
                <div class="subject-progress-mini">
                  <div class="progress-bar-wrap">
                    <div class="progress-bar ${pct >= 70 ? 'success' : ''}" style="width: ${pct}%;"></div>
                  </div>
                  <div style="font-size: 10px; color: var(--text-muted); margin-top: 3px;">${pct}% tamamlandı</div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
    UI.refreshIcons(container);
  },

  showSubject(subjectId) {
    const subject = this.subjects.find(s => s.id === subjectId);
    if (!subject) return;
    const questions = QUIZ_DB[subjectId] || [];

    const studyContent = this.getStudyContent(subjectId);

    const body = `
      <div class="tab-bar" style="margin-bottom: var(--space-4);">
        <button class="tab-btn active" onclick="switchTab(this, 'ac-study')">
          <i data-lucide="book-open"></i>Ders Notu
        </button>
        <button class="tab-btn" onclick="switchTab(this, 'ac-flash')">
          <i data-lucide="layers"></i>Flashcard
        </button>
        ${questions.length > 0 ? `
          <button class="tab-btn" onclick="switchTab(this, 'ac-quiz')">
            <i data-lucide="brain-circuit"></i>Hızlı Quiz <span class="tab-count">${questions.length}</span>
          </button>
        ` : ''}
      </div>

      <div id="ac-study" class="tab-panel active">
        ${studyContent}
      </div>

      <div id="ac-flash" class="tab-panel">
        ${this.renderFlashcards(subjectId)}
      </div>

      ${questions.length > 0 ? `
        <div id="ac-quiz" class="tab-panel">
          <div style="text-align: center; padding: var(--space-6);">
            <div style="font-size: 48px; margin-bottom: var(--space-4);">🧠</div>
            <h3 style="font-size: var(--font-size-xl); font-weight: 700; margin-bottom: var(--space-3);">${subject.name} Quiz'i</h3>
            <p style="color: var(--text-secondary); margin-bottom: var(--space-5);">${questions.length} soru seni bekliyor</p>
            <button class="btn btn-primary btn-lg" onclick="closeModal(); navigateTo('quiz', {subject: '${subjectId}'})">
              <i data-lucide="play"></i>Quiz'e Başla
            </button>
          </div>
        </div>
      ` : ''}
    `;

    UI.openModal(`${subject.icon} ${subject.name}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
      ${questions.length > 0 ? `<button class="btn btn-primary" onclick="closeModal(); navigateTo('quiz', {subject: '${subjectId}'})">
        <i data-lucide="brain-circuit"></i>Quiz Çöz
      </button>` : ''}
    `, 'modal-lg');
  },

  getStudyContent(subjectId) {
    const content = {
      pharmacology: `
        <h3 style="font-size: var(--font-size-lg); font-weight: 700; margin-bottom: var(--space-4);">Farmakoloji Temel Kavramlar</h3>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Farmakokinetik (ADME) <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Absorbsiyon:</strong> İlacın uygulama yerinden kana geçişi. Oral biyoyararlanım türe göre değişir (köpek vs kedi).<br><br>
            <strong>Dağılım:</strong> İlacın kan yoluyla dokulara ulaşması. Protein bağlama ve yağda çözünürlük önemlidir.<br><br>
            <strong>Metabolizma:</strong> Karaciğerde biyotransformasyon. Kedilerin glukuronidasyonu yetersiz → ilaç birikimi riski!<br><br>
            <strong>Eliminasyon:</strong> Böbrek (renal klirens) ve biliyer atılım.
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Antibiyotik Grupları <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Beta-laktamlar:</strong> Hücre duvarı sentezi inhibisyonu (Amoksisilin, Ampisilin, Seftiofur)<br>
            <strong>Florokinolonlar:</strong> DNA giraz inhibisyonu (Enrofloksasin, Marbofloksasin)<br>
            <strong>Tetrasiklinler:</strong> 30S ribozom inhibisyonu (Oksitetrasiklin, Doksisiklin)<br>
            <strong>Aminoglikozitler:</strong> 30S ribozom inhibisyonu – nefrotoksik (Gentamisin, Amikasin)<br>
            <strong>Kloramfenikol:</strong> 50S ribozom inhibisyonu – aplastik anemi riski (insan)
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Kedilerde Özel İlaç Uyarıları <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            ⚠️ <strong>Asetaminofen/Parasetamol:</strong> KAT'İYEN VERİLMEZ – Methemoglobinemi, ölümcül<br>
            ⚠️ <strong>Aspirin:</strong> Çok düşük doz, çok seyrek (q48-72h) – toksik birikim riski<br>
            ⚠️ <strong>Enrofloksasin yüksek doz (>5mg/kg):</strong> Retinotoksik<br>
            ⚠️ <strong>Xylitol:</strong> Köpekte toksik (hipoglisemi, KC yetmezliği)<br>
            ⚠️ <strong>Metronidazol yüksek doz:</strong> Nörotoksik
          </div>
        </div>
      `,
      anatomy: `
        <h3 style="font-size: var(--font-size-lg); font-weight: 700; margin-bottom: var(--space-4);">Anatomi – Temel Kavramlar</h3>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Kardiyovasküler Sistem <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            Kalp; 4 odacık (2 atrium + 2 ventrikül). Sol ventrikül: En kalın duvar (sistemik dolaşım). Sağ ventrikül: Pulmoner dolaşım.<br><br>
            <strong>Kapaklar:</strong> Triküspid (sağ AV), Mitral/Biküspid (sol AV), Pulmoner (PV çıkışı), Aortik (Aort çıkışı)<br><br>
            <strong>Köpek kalp hızı:</strong> 60-140 at/dk. Kedi: 140-220 at/dk. At: 28-44 at/dk.
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Sindirim Sistemi <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Köpek:</strong> Tek mide, ince bağırsak (~3-4m), kalın bağırsak. Etobur/hepçil.<br>
            <strong>Kedi:</strong> Benzer ama daha kısa bağırsak. Zorunlu etobur – taurin ihtiyacı!<br>
            <strong>At:</strong> Tek mide ama büyük kör bağırsak (çekum). Yalnızca kolon ve çekumda fermantasyon.<br>
            <strong>Sığır/Ruminantlar:</strong> 4 mide bölmesi: Rumen, Retikulum, Omazum, Abomasus.
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Ürogenital Sistem <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Böbrek:</strong> Korteks + Medulla + Pelvis. Köpek/kedi: 2 böbrek. At/sığır: Loblu.<br>
            <strong>Erkek kedi üretrası:</strong> Çok dar ve uzun → üriner tıkanma riski!<br>
            <strong>Üreme:</strong> Kedi: İnduced ovülatör. Köpek: Spontan ovülatör. Proöstrus-Östrus-Metöstrus-Anöstrus.
          </div>
        </div>
      `,
      physiology: `
        <h3 style="font-size: var(--font-size-lg); font-weight: 700; margin-bottom: var(--space-4);">Fizyoloji – Temel Değerler ve Kavramlar</h3>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Vital Değerler <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <table style="width: 100%; border-collapse: collapse; font-size: var(--font-size-sm);">
              <thead><tr style="background: var(--surface);"><th style="padding: 8px; text-align: left;">Parametre</th><th>Köpek</th><th>Kedi</th><th>At</th><th>Sığır</th></tr></thead>
              <tbody>
                <tr style="border-bottom: 1px solid var(--border-light);"><td style="padding: 6px; font-weight: 600;">Ateş (°C)</td><td>37.5–39.2</td><td>38.0–39.5</td><td>37.5–38.5</td><td>38.0–39.3</td></tr>
                <tr style="border-bottom: 1px solid var(--border-light);"><td style="padding: 6px; font-weight: 600;">KTA (at/dk)</td><td>60–140</td><td>140–220</td><td>28–44</td><td>48–84</td></tr>
                <tr style="border-bottom: 1px solid var(--border-light);"><td style="padding: 6px; font-weight: 600;">SS (/dk)</td><td>15–30</td><td>20–40</td><td>8–16</td><td>12–30</td></tr>
                <tr><td style="padding: 6px; font-weight: 600;">CRT (sn)</td><td colspan="4">< 2 sn (tümünde)</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Böbrek Fizyolojisi <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>GFR:</strong> Glomerüler filtrasyon hızı – böbreğin filtrasyon kapasitesi.<br>
            <strong>Tübüler reabsorbsiyon:</strong> Na+, glikoz, amino asit, su geri alımı.<br>
            <strong>Konsantrasyon mekanizması:</strong> Henle kulpunun kontraksiyonu → hiperosmotik medulla.<br>
            <strong>ADH (Vazopressin):</strong> Collecting duct su geçirgenliğini artırır → idrar konsantrasyonu.<br>
            <strong>RAAS:</strong> Renin → Anjiyotensin I → II → Aldosteron → Na+ ve su tutulumu.
          </div>
        </div>
      `,
      microbiology: `
        <h3 style="font-size: var(--font-size-lg); font-weight: 700; margin-bottom: var(--space-4);">Mikrobiyoloji – Temel Kavramlar</h3>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Önemli Veteriner Patojenleri <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Virüsler:</strong><br>
            • Canine parvovirus (CPV-2): Hemoraji enterit, kemik iliği baskısı<br>
            • Canine distemper: Multi-sistemik, nörolojik<br>
            • FHV-1 ve FCV: Kedi üst solunum yolu<br>
            • FeLV/FIV: Kedi immün sistemi<br><br>
            <strong>Bakteriler:</strong><br>
            • Staphylococcus: Deri, yara<br>
            • E. coli: Üriner, enterik<br>
            • Pasteurella: Isırık yaraları, solunum<br>
            • Salmonella: Zoonotik, enterit
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Zoonozlar <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            Hayvandan insana geçebilen hastalıklar:<br>
            • <strong>Kuduz:</strong> Rhabdoviridae – ölümcül, aşı zorunlu<br>
            • <strong>Bruselloz:</strong> Brucella spp. – üreme kaybı, insan: ateş<br>
            • <strong>Toksoplazmoz:</strong> Toxoplasma gondii – gebe kadınlarda risk<br>
            • <strong>Lyme:</strong> Borrelia burgdorferi – kene yoluyla<br>
            • <strong>Q Ateşi:</strong> Coxiella burnetii – aerosol yoluyla
          </div>
        </div>
      `,
      internal: `
        <h3 style="font-size: var(--font-size-lg); font-weight: 700; margin-bottom: var(--space-4);">İç Hastalıkları – Klinik Yaklaşım</h3>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Endokrin Hastalıklar <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Diyabetes Mellitus:</strong> Köpek (Tip 1 benzeri – insülin eksikliği) · Kedi (Tip 2 benzeri – insülin direnci)<br><br>
            <strong>Hiperadrenokortisizm (Cushing):</strong> PU/PD, polifaji, bilateral simetrik alopesi, karın sarkması. Tanı: LDDST veya idrar CKO. Tedavi: Trilostane, mitotane.<br><br>
            <strong>Hipotiroidizm (Köpek):</strong> Ataksi, kilo artışı, letarji, deri sorunları. Tanı: T4 + TSH.<br><br>
            <strong>Hipertiroidizm (Kedi):</strong> Kilo kaybı, PU/PD, taşikardi, hipertansiyon. Tedavi: Metimazol, radyoaktif I-131.
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            IRIS KBH Evreleme Sistemi (2023) <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <table style="width: 100%; border-collapse: collapse; font-size: var(--font-size-sm);">
              <thead><tr style="background: var(--surface);"><th style="padding: 8px;">Evre</th><th>Köpek Kreatinin</th><th>Kedi Kreatinin</th><th>SDMA</th></tr></thead>
              <tbody>
                <tr style="border-bottom: 1px solid var(--border-light);">
                  <td style="padding: 6px; font-weight: 600; color: var(--success);">Evre 1</td>
                  <td>&lt;1.4 mg/dL</td><td>&lt;1.6 mg/dL</td><td>&lt;18 µg/dL</td>
                </tr>
                <tr style="border-bottom: 1px solid var(--border-light);">
                  <td style="padding: 6px; font-weight: 600; color: var(--accent);">Evre 2</td>
                  <td>1.4–2.0</td><td>1.6–2.8</td><td>18–35</td>
                </tr>
                <tr style="border-bottom: 1px solid var(--border-light);">
                  <td style="padding: 6px; font-weight: 600; color: var(--warning);">Evre 3</td>
                  <td>2.1–5.0</td><td>2.9–5.0</td><td>36–54</td>
                </tr>
                <tr>
                  <td style="padding: 6px; font-weight: 600; color: var(--danger);">Evre 4</td>
                  <td>&gt;5.0</td><td>&gt;5.0</td><td>&gt;54</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `,
      parasitology: `
        <h3 style="font-size: var(--font-size-lg); font-weight: 700; margin-bottom: var(--space-4);">Parazitoloji – Temel Kavramlar</h3>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Helmintler (İç Parazitler) <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Nematodlar (Yuvarlak Kurtlar):</strong><br>
            • Toxocara canis/cati: Köpek/kedi bağırsak kurtları – zoonoz<br>
            • Ancylostoma: Hookworm – kan emici, anemi<br>
            • Trichuris vulpis: Whipworm – köpek – çekum, kalın bağırsak<br>
            • Dirofilaria immitis: Kalp kurdu – sivrisinek vektörü<br><br>
            <strong>Sestodlar (Şerit Kurtlar):</strong><br>
            • Dipylidium caninum: Pire kaynaklı<br>
            • Echinococcus: Kist hidatik – zoonoz (insan karaciğer/akciğer kisti)<br>
            • Taenia: Ara konakta kistiserkoz
          </div>
        </div>
        <div class="accordion-item">
          <button class="accordion-trigger" onclick="UI.toggleAccordion(this)">
            Dış Parazitler (Ektoparazitler) <i data-lucide="chevron-down"></i>
          </button>
          <div class="accordion-content">
            <strong>Keneler:</strong> Ixodes (Lyme vektörü), Rhipicephalus (Babesia vektörü), Dermacentor (TBF)<br>
            <strong>Pireler:</strong> Ctenocephalides felis/canis – dermatit, Dipylidium konağı<br>
            <strong>Uyuzlar:</strong><br>
            • Sarcoptes scabiei: Köpek uyuzu – zoonoz, yoğun kaşıntı<br>
            • Demodex canis: Demodectic mange – immün zayıflama ile ilişkili<br>
            • Notoedres cati: Kedi uyuzu – kafa ve kulak<br>
            <strong>Bitler:</strong> Mallophaga (kemiren), Anoplura (kan emici)
          </div>
        </div>
      `
    };
    return content[subjectId] || `
      <div style="padding: var(--space-6); text-align: center; color: var(--text-muted);">
        <div style="font-size: 48px; margin-bottom: var(--space-3);">📚</div>
        <p>Bu konu için ders notu hazırlanıyor. Flashcard ve quiz bölümlerini kullanabilirsiniz.</p>
      </div>
    `;
  },

  renderFlashcards(subjectId) {
    const questions = QUIZ_DB[subjectId] || [];
    if (questions.length === 0) {
      return `<div style="padding: var(--space-6); text-align: center; color: var(--text-muted);">Bu konu için henüz flashcard eklenmedi.</div>`;
    }

    let currentCard = 0;

    return `
      <div id="flashcard-area">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4);">
          <span style="font-size: var(--font-size-sm); color: var(--text-muted);" id="fc-counter">1 / ${questions.length}</span>
          <div style="display: flex; gap: var(--space-2);">
            <button class="btn btn-outline btn-sm" onclick="Academy.prevCard()" id="fc-prev" disabled>
              <i data-lucide="chevron-left"></i>Önceki
            </button>
            <button class="btn btn-outline btn-sm" onclick="Academy.nextCard(${questions.length})">
              Sonraki<i data-lucide="chevron-right"></i>
            </button>
          </div>
        </div>

        <div class="flashcard-container" onclick="Academy.flipCard()">
          <div class="flashcard" id="flashcard-el">
            <div class="flashcard-front">
              <div class="card-question" id="fc-question">${questions[0].q}</div>
              <div class="flashcard-hint">Cevabı görmek için kartı çevir</div>
            </div>
            <div class="flashcard-back">
              <div class="card-answer" id="fc-answer">${questions[0].options[questions[0].correct]}</div>
              <div style="font-size: var(--font-size-xs); color: rgba(255,255,255,0.7); margin-top: var(--space-3);">${questions[0].explanation || ''}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
};

// Flashcard state
Academy._fcIndex = 0;
Academy._fcSubject = null;

Academy.flipCard = function() {
  document.getElementById('flashcard-el')?.classList.toggle('flipped');
};

Academy.nextCard = function(total) {
  const card = document.getElementById('flashcard-el');
  if (!card) return;
  card.classList.remove('flipped');

  // Determine subject from modal context
  const subjectId = Academy._fcSubject;
  const questions = QUIZ_DB[subjectId] || [];
  Academy._fcIndex = Math.min(Academy._fcIndex + 1, total - 1);

  const idx = Academy._fcIndex;
  if (questions[idx]) {
    setTimeout(() => {
      document.getElementById('fc-question').textContent = questions[idx].q;
      document.getElementById('fc-answer').textContent = questions[idx].options[questions[idx].correct];
      document.getElementById('fc-counter').textContent = `${idx + 1} / ${total}`;
      if (document.getElementById('fc-prev')) document.getElementById('fc-prev').disabled = idx === 0;
    }, 150);
  }
};

Academy.prevCard = function() {
  const card = document.getElementById('flashcard-el');
  if (!card) return;
  card.classList.remove('flipped');
  const subjectId = Academy._fcSubject;
  const questions = QUIZ_DB[subjectId] || [];
  Academy._fcIndex = Math.max(Academy._fcIndex - 1, 0);
  const idx = Academy._fcIndex;
  if (questions[idx]) {
    setTimeout(() => {
      document.getElementById('fc-question').textContent = questions[idx].q;
      document.getElementById('fc-answer').textContent = questions[idx].options[questions[idx].correct];
    }, 150);
  }
};
