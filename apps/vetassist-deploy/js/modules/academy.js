/* ===================================================
   VetAssist Pro v2.0 – Academy Module (Spaced Mastery)
   =================================================== */

const Academy = {
  _fcIndex: 0,
  _fcSubject: null,

  subjects: [
    { id: 'anatomy', name: 'Anatomi', icon: '🦴', color: '#3b82f6', description: 'Vücut yapıları ve organlar' },
    { id: 'physiology', name: 'Fizyoloji', icon: '❤️', color: '#ef4444', description: 'Organ ve sistem işlevleri' },
    { id: 'pharmacology', name: 'Farmakoloji', icon: '💊', color: '#e88c3e', description: 'İlaçlar ve mekanizmalar' },
    { id: 'pathology', name: 'Patoloji', icon: '🔬', color: '#8b5cf6', description: 'Hastalık süreçleri' },
    { id: 'microbiology', name: 'Mikrobiyoloji', icon: '🦠', color: '#2e9e6b', description: 'Bakteriler, virüsler, mantarlar' },
    { id: 'parasitology', name: 'Parazitoloji', icon: '🪱', color: '#d97706', description: 'Parazitler ve yaşam döngüleri' },
    { id: 'internal', name: 'İç Hastalıkları', icon: '🩺', color: '#0e7c7b', description: 'Sistemik hastalıklar ve tanı' },
    { id: 'surgery', name: 'Cerrahi', icon: '🔧', color: '#6366f1', description: 'Operatif teknikler & CPR' },
    { id: 'gynecology', name: 'Doğum & Jinekoloji', icon: '🐣', color: '#ec4899', description: 'Üreme sistemi hastalıkları' },
    { id: 'nutrition', name: 'Beslenme', icon: '🥩', color: '#84cc16', description: 'Diyet ve RER/MER prensipleri' },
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
          <p class="page-subtitle">12 ders alanı · Konu özeti, Spaced Mastery flashcard & XP</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="navigateTo('quiz')">
            <i data-lucide="brain-circuit"></i>Quiz Çöz
          </button>
        </div>
      </div>

      <div class="subject-grid">
        ${this.subjects.map(s => {
          const prog = progress.find(p => p.subject === s.id);
          const pct = prog ? Math.min(100, prog.progress || 0) : 0;
          const qCount = (QUIZ_DB[s.id] || []).length;
          return `
            <div class="subject-card" onclick="Academy.showSubject('${s.id}')">
              <div class="subject-icon" style="background:${s.color}22;">${s.icon}</div>
              <div class="subject-name">${s.name}</div>
              <div class="subject-count">${s.description}</div>
              ${qCount > 0 ? `<div class="subject-count" style="margin-top:4px;color:var(--accent);font-weight:600;">${qCount} flashcard & quiz</div>` : ''}
              <div class="subject-progress-mini">
                <div class="progress-bar-wrap">
                  <div class="progress-bar ${pct >= 70 ? 'success' : ''}" style="width:${pct}%;"></div>
                </div>
                <div style="font-size:10px;color:var(--text-muted);margin-top:3px;">%${pct} hakimiyet</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
    UI.refreshIcons(container);

    if (params.subject) {
      setTimeout(() => this.showSubject(params.subject), 60);
    }
  },

  showSubject(subjectId) {
    const subject = this.subjects.find(s => s.id === subjectId);
    if (!subject) return;
    this._fcSubject = subjectId;
    this._fcIndex = 0;

    const questions = QUIZ_DB[subjectId] || [];
    const studyContent = this.getStudyContent(subjectId);

    const body = `
      <div class="tab-bar" style="margin-bottom: var(--space-4);">
        <button class="tab-btn active" onclick="switchTab(this, 'ac-study')"><i data-lucide="book-open"></i>Ders Notu</button>
        <button class="tab-btn" onclick="switchTab(this, 'ac-flash')"><i data-lucide="layers"></i>Flashcard (${questions.length})</button>
        ${questions.length > 0 ? `<button class="tab-btn" onclick="switchTab(this, 'ac-quiz')"><i data-lucide="brain-circuit"></i>Hızlı Quiz</button>` : ''}
      </div>
      <div id="ac-study" class="tab-panel active">${studyContent}</div>
      <div id="ac-flash" class="tab-panel">${this.renderFlashcards(subjectId)}</div>
      ${questions.length > 0 ? `
        <div id="ac-quiz" class="tab-panel">
          <div style="text-align:center;padding:var(--space-6);">
            <div style="font-size:48px;margin-bottom:var(--space-3);">🧠</div>
            <h3>${subject.name} Quiz'i</h3>
            <p style="color:var(--text-secondary);margin:8px 0 var(--space-5);">${questions.length} soru · Tamamladığında XP kazan!</p>
            <button class="btn btn-primary btn-lg" onclick="closeModal(); navigateTo('quiz', {subject: '${subjectId}'})">
              <i data-lucide="play"></i>Quiz'e Başla
            </button>
          </div>
        </div>
      ` : ''}
    `;
    UI.openModal(`${subject.icon} ${subject.name}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
      ${questions.length > 0 ? `<button class="btn btn-primary" onclick="closeModal(); navigateTo('quiz', {subject: '${subjectId}'})"><i data-lucide="brain-circuit"></i>Quiz Çöz</button>` : ''}
    `, 'modal-lg');
  },

  getStudyContent(subjectId) {
    const content = {
      pharmacology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Farmakokinetik (ADME) <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Absorbsiyon:</strong> Oral biyoyararlanım türe göre değişir.<br><strong>Dağılım:</strong> Plazma protein bağlanması ve yağda çözünürlük belirleyicidir.<br><strong>Metabolizma:</strong> Kedilerin glukuronidasyonu yetersizdir → ilaç toksisitesi riski!<br><strong>Eliminasyon:</strong> Renal klirens ve safra yoluyla atılım.</div>
        </div>
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Kedilerde Kritik İlaç Uyarıları <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content">⚠️ <strong>Parasetamol:</strong> ÖLÜMCÜL (Methemoglobinemi)<br>⚠️ <strong>Enrofloksasin (&gt;5 mg/kg):</strong> Retinotoksisite / körlük<br>⚠️ <strong>Karprofen:</strong> Rutin kullanım önerilmez<br>⚠️ <strong>Permetrin:</strong> Ağır nörotoksisite</div>
        </div>`,
      anatomy: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Kardiyovasküler Sistem <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content">Sol ventrikül en kalın miyokard duvarına sahiptir. Köpek KTA: 60–140 | Kedi: 140–220 | At: 28–44 at/dk.</div>
        </div>
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Karşılaştırmalı Sindirim Sistemi <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Ruminant:</strong> Rumen, Retikulum, Omazum, Abomazum (gerçek mide).<br><strong>At:</strong> Tek mide + dev çekumda fermantasyon.<br><strong>Kedi:</strong> Zorunlu etobur (taurin şart!).</div>
        </div>`,
      physiology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Normal Vital Parametreler <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content">
            <table class="drug-dose-table"><thead><tr><th>Tür</th><th>Ateş (°C)</th><th>KTA</th><th>SS</th></tr></thead>
            <tbody><tr><td>Köpek</td><td>37.5–39.2</td><td>60–140</td><td>15–30</td></tr><tr><td>Kedi</td><td>38.0–39.5</td><td>140–220</td><td>20–40</td></tr><tr><td>At</td><td>37.5–38.5</td><td>28–44</td><td>8–16</td></tr><tr><td>Sığır</td><td>38.0–39.3</td><td>48–84</td><td>12–30</td></tr></tbody></table>
          </div>
        </div>`,
      microbiology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Önemli Patojenler & Zoonozlar <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Zoonozlar:</strong> Kuduz (ihbarı mecburi), Bruselloz, Toksoplazmoz, Lyme, Q Ateşi.<br><strong>Viral:</strong> CPV-2 (lökopeni), Distemper (nörolojik), FHV-1 (latent).</div>
        </div>`,
      pathology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Temel Klinik Patoloji Notları <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content">Köpekte DKM, kedide HKM en sık kardiyomiyopatidir. İnsülinoma hipoglisemi yapar. Zambak kedide akut tübüler nekroz oluşturur.</div>
        </div>`,
      internal: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">IRIS 2023 KBH Evrelemesi <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content">
            <table class="drug-dose-table"><thead><tr><th>Evre</th><th>Köpek Kreatinin</th><th>Kedi Kreatinin</th><th>SDMA</th></tr></thead>
            <tbody><tr><td>Evre 1</td><td>&lt;1.4</td><td>&lt;1.6</td><td>&lt;18</td></tr><tr><td>Evre 2</td><td>1.4–2.0</td><td>1.6–2.8</td><td>18–35</td></tr><tr><td>Evre 3</td><td>2.1–5.0</td><td>2.9–5.0</td><td>36–54</td></tr><tr><td>Evre 4</td><td>&gt;5.0</td><td>&gt;5.0</td><td>&gt;54</td></tr></tbody></table>
          </div>
        </div>`,
      parasitology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Önemli Vektörler <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Sivrisinek:</strong> Dirofilaria immitis<br><strong>Kum sineği:</strong> Leishmania infantum<br><strong>Kene (Ixodes):</strong> Borrelia (Lyme)<br><strong>Kesin konak Kedi:</strong> Toxoplasma gondii</div>
        </div>`,
      surgery: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Acil Cerrahi & RECOVER CPR <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>GDV:</strong> Sağ lateral "double bubble" + acil insizyonel gastropeksi.<br><strong>CPR:</strong> 100–120 kompresyon/dk, her 2 dk uygulayıcı değişimi, her 3–5 dk Epinefrin.</div>
        </div>`,
      gynecology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Üreme & Pyometra <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Kedi:</strong> İndüklenmiş ovülatör. <strong>Köpek:</strong> Spontan ovülatör.<br><strong>Pyometra:</strong> Östrus sonrası 2–8 hafta PU/PD + lökositoz → acil OHE.</div>
        </div>`,
      nutrition: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">RER / MER & Esansiyel Besinler <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>RER:</strong> 70 × kg^0.75 kcal/gün.<br><strong>Kedi:</strong> Taurin, araşidonik asit ve A vitamini esansiyeldir.</div>
        </div>`,
      epidemiology: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Temel Kavramlar <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Prevalans:</strong> Belirli anda hastalıklı birey oranı.<br><strong>İnsidans:</strong> Belirli sürede yeni gelişen vaka oranı.<br><strong>Sensitivite:</strong> Gerçek hastaları saptama gücü.</div>
        </div>`,
      biochemistry: `
        <div class="accordion-item"><button class="accordion-trigger" onclick="UI.toggleAccordion(this)">Asit-Baz & Elektrolit Dengesi <i data-lucide="chevron-down"></i></button>
          <div class="accordion-content"><strong>Na/K &lt; 27:</strong> Addison şüphesi.<br><strong>K+ &gt; 6.5 mEq/L:</strong> Acil EKG ve kalsiyum glukonat!</div>
        </div>`
    };
    return content[subjectId] || '';
  },

  renderFlashcards(subjectId) {
    const questions = QUIZ_DB[subjectId] || [];
    if (questions.length === 0) {
      return UI.emptyState('layers', 'Flashcard Yok', 'Bu ders için henüz kart eklenmedi.');
    }
    return `
      <div id="flashcard-area">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-4);">
          <span class="mono" style="font-size:var(--font-size-sm);color:var(--text-muted);" id="fc-counter">1 / ${questions.length}</span>
          <div style="display:flex;gap:8px;">
            <button class="btn btn-outline btn-sm" onclick="Academy.prevCard()" id="fc-prev" disabled><i data-lucide="chevron-left"></i>Önceki</button>
            <button class="btn btn-outline btn-sm" onclick="Academy.nextCard()">Sonraki<i data-lucide="chevron-right"></i></button>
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
              <div id="fc-exp" style="font-size:var(--font-size-xs);color:rgba(255,255,255,0.78);margin-top:var(--space-3);">${questions[0].explanation || ''}</div>
            </div>
          </div>
        </div>

        <div class="flashcard-rating-row">
          <button class="btn btn-outline btn-sm" style="border-color:var(--danger);color:var(--danger);" onclick="Academy.rateCard('again')">😕 Bilmiyorum</button>
          <button class="btn btn-outline btn-sm" style="border-color:var(--warning);color:var(--warning);" onclick="Academy.rateCard('hard')">🤔 Zor (+5 XP)</button>
          <button class="btn btn-success btn-sm" onclick="Academy.rateCard('easy')">✅ Öğrendim (+10 XP)</button>
        </div>
      </div>
    `;
  },

  flipCard() {
    document.getElementById('flashcard-el')?.classList.toggle('flipped');
  },

  rateCard(rating) {
    const user = DB.users.getCurrentUser();
    const subject = this._fcSubject;
    if (user && subject) {
      const gain = rating === 'easy' ? 12 : rating === 'hard' ? 6 : 2;
      const xp = rating === 'easy' ? 10 : rating === 'hard' ? 5 : 1;
      const existing = DB.studyProgress.getBySubject(user.id, subject);
      const newPct = Math.min(100, (existing?.progress || 0) + gain);
      DB.studyProgress.save({ id: existing?.id, userId: user.id, subject, progress: newPct });
      DB.activity.record(user.id, xp, subject);
      UI.showToast(rating === 'easy' ? `Harika! +${xp} XP (%${newPct})` : `+${xp} XP kaydedildi`, 'success', 1500);
    }
    this.nextCard();
  },

  updateCardView() {
    const questions = QUIZ_DB[this._fcSubject] || [];
    const idx = this._fcIndex;
    const q = questions[idx];
    if (!q) return;
    setTimeout(() => {
      const qe = document.getElementById('fc-question');
      const ae = document.getElementById('fc-answer');
      const ee = document.getElementById('fc-exp');
      const ce = document.getElementById('fc-counter');
      const prev = document.getElementById('fc-prev');
      if (qe) qe.textContent = q.q;
      if (ae) ae.textContent = q.options[q.correct];
      if (ee) ee.textContent = q.explanation || '';
      if (ce) ce.textContent = `${idx + 1} / ${questions.length}`;
      if (prev) prev.disabled = idx === 0;
    }, 150);
  },

  nextCard() {
    const questions = QUIZ_DB[this._fcSubject] || [];
    if (questions.length === 0) return;
    document.getElementById('flashcard-el')?.classList.remove('flipped');
    this._fcIndex = (this._fcIndex + 1) % questions.length;
    this.updateCardView();
  },

  prevCard() {
    document.getElementById('flashcard-el')?.classList.remove('flipped');
    this._fcIndex = Math.max(0, this._fcIndex - 1);
    this.updateCardView();
  }
};
