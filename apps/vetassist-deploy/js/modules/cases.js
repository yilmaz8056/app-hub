/* ===================================================
   VetAssist – Clinical Cases Module
   =================================================== */

const Cases = {
  render(container, params = {}) {
    const user = DB.users.getCurrentUser();
    const cases = DB.cases.getAll();
    const patients = DB.patients.getAll();

    const isStudent = user?.role === 'student';

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">${isStudent ? 'Vaka Çalışması' : 'Klinik Vakalar'}</h1>
          <p class="page-subtitle">${isStudent ? 'Klinik vaka simülasyonları' : `${cases.length} kayıtlı vaka`}</p>
        </div>
        <div class="page-header-right">
          ${!isStudent ? `<button class="btn btn-primary" onclick="Cases.showNewCaseModal()">
            <i data-lucide="plus"></i>Yeni Vaka
          </button>` : ''}
        </div>
      </div>

      ${isStudent ? this.renderStudentCases(container) : ''}

      ${!isStudent ? `
        <div class="filter-bar">
          <div class="search-input-wrap">
            <i data-lucide="search"></i>
            <input type="text" id="case-search" placeholder="Vaka, hasta, tanı ara..." oninput="Cases.filterList(this.value)" />
          </div>
          <select class="filter-select" id="case-status-filter" onchange="Cases.filterList(document.getElementById('case-search').value)">
            <option value="">Tüm Durumlar</option>
            <option value="open">Açık</option>
            <option value="closed">Kapalı</option>
          </select>
        </div>

        <div id="cases-list" style="display: flex; flex-direction: column; gap: var(--space-3);">
          ${this.renderCaseCards(cases, patients)}
        </div>
      ` : ''}
    `;
    if (!isStudent) UI.refreshIcons(container);
  },

  renderStudentCases(container) {
    const simCases = [
      {
        id: 'sim1', difficulty: 'Orta',
        title: '2 yaşında Erkek Golden Retriever',
        chief: 'Kusma ve iştahsızlık (3 gündür)',
        species: 'Köpek',
        desc: 'Sahibi köpeğin 3 gündür aralıklı kustuğunu, yem yemediğini, halsiz göründüğünü bildiriyor. Önceki gün çiğ et yediği öğreniliyor.',
        tags: ['Gastroenteroloji', 'Acil', 'Köpek']
      },
      {
        id: 'sim2', difficulty: 'Zor',
        title: '8 yaşında Dişi Kedi',
        chief: 'Aşırı su içme ve idrar yapma',
        species: 'Kedi',
        desc: 'Sahip kedisin son 2 haftadır çok su içtiğini, sık idrara çıktığını, kilo kaybettiğini bildiriyor. Kedi 8 yaşında, ev kedisi.',
        tags: ['Endokrinoloji', 'Böbrek', 'Kedi']
      },
      {
        id: 'sim3', difficulty: 'Kolay',
        title: '1 yaşında Erkek Tavşan',
        chief: 'İshal ve halsizlik',
        species: 'Tavşan',
        desc: 'Tavşan 2 gündür yumuşak dışkı çıkarıyor ve aktif değil. Diyet değişikliği öyküsü mevcut.',
        tags: ['Egzotik', 'Gastroenteroloji', 'Tavşan']
      }
    ];

    const difficultyColors = { 'Kolay': 'success', 'Orta': 'warning', 'Zor': 'danger' };

    setTimeout(() => {
      const el = document.getElementById('sim-cases-grid');
      if (el) {
        el.innerHTML = simCases.map(c => `
          <div class="disease-card" onclick="Cases.startSimulation('${c.id}')">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3);">
              <span style="font-size: 28px;">${UI.speciesEmoji(c.species)}</span>
              <span class="badge-tag ${difficultyColors[c.difficulty]}">${c.difficulty}</span>
            </div>
            <div class="disease-name">${c.title}</div>
            <div class="disease-system">${c.chief}</div>
            <div class="disease-preview">${c.desc}</div>
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-1); margin-top: var(--space-3);">
              ${c.tags.map(t => `<span class="badge-tag muted">${t}</span>`).join('')}
            </div>
          </div>
        `).join('');
        UI.refreshIcons(el);
      }
    }, 50);

    return `
      <div id="sim-cases-grid" class="disease-grid">
        <div style="grid-column: 1/-1; text-align: center; padding: var(--space-6); color: var(--text-muted);">Yükleniyor...</div>
      </div>
    `;
  },

  startSimulation(caseId) {
    const simCases = {
      sim1: {
        title: '2 yaşında Erkek Golden Retriever – Kusma ve İştahsızlık',
        desc: 'Hasta 3 gündür aralıklı kusma ve iştahsızlık şikayetiyle getirilmiştir. Önceki gün çiğ et yediği öğrenilmiştir.',
        steps: [
          {
            q: 'Anamnez: Hangi soruları sorarsınız?',
            options: [
              { text: 'Ne zamandan beri kusma var? Dışkı değişikliği var mı? Son yedikleri ne?', correct: true, feedback: 'Doğru! Bu sorular ayırıcı tanı için kritiktir. Özellikle kuvvet alma (gastrik dilatasyon-volvulus riski), son yedikler ve dışkı değişikliği önemlidir.' },
              { text: 'Sadece kusmanın rengini sorarım', correct: false, feedback: 'Yeterli değil. Tam anamnez için süre, frekans, içerik, iştah durumu, son aktivite ve çevre faktörleri sorulmalıdır.' },
              { text: 'Hiç soru sormam, muayeneye geçerim', correct: false, feedback: 'Anamnez klinik değerlendirmenin temel taşıdır. Atlanmamalıdır.' }
            ]
          },
          {
            q: 'Fiziksel Muayenede öncelikle ne değerlendirirsiniz?',
            options: [
              { text: 'Vital bulgular, hidrasyon, batın palpasyonu, ağız mukozaları', correct: true, feedback: 'Mükemmel! Sistemik değerlendirme şarttır. Batın palpasyonunda hassasiyet, meteorism veya kitle gastroenterit, tıkanıklık veya volvulus düşündürebilir.' },
              { text: 'Sadece karnına bakarım', correct: false, feedback: 'Sistemik muayene ihmal edilmemelidir. Vital bulgular (ateş, KTA, SS) kritik bilgi sağlar.' },
              { text: 'Hemen röntgen çekerim', correct: false, feedback: 'Önce klinik değerlendirme yapılmalı, sonra gerekirse görüntüleme planlanmalıdır.' }
            ]
          },
          {
            q: 'Laboratuvar: Hangi testleri istersiniz?',
            options: [
              { text: 'Tam kan sayımı, biyokimya paneli (ALT, AST, BUN, kreatinin, lipaz, amilaz)', correct: true, feedback: 'Doğru seçim! Bu panel pankreatit, böbrek/karaciğer tutulumunu ve inflamasyon göstergelerini ortaya çıkarır. Lipaz/amilaz özellikle pankreatit için önemlidir.' },
              { text: 'Sadece röntgen yeterlidir', correct: false, feedback: 'Röntgen yabancı cisim ve tıkanıklık için değerlidir ancak laboratuvar metabolik/enflamatuar nedenleri ortaya koyar.' },
              { text: 'Hiç test istemem, ilaç yazarım', correct: false, feedback: 'Klinik karar için yeterli veri olmadan ampirik tedavi uygun değildir.' }
            ]
          },
          {
            q: 'Tanı ve Tedavi: En olası tanınız ve ilk yaklaşımınız?',
            options: [
              { text: 'Akut gastroenterit – IV sıvı, antiemetik, diyet (12-24s açlık sonrası bland diyet)', correct: true, feedback: '✅ Tebrikler! Akut gastroenterit köpeklerde en sık kusma nedenlerinden biridir. Tedavinin temeli sıvı-elektrolit dengesinin sağlanması ve GI sistemin dinlendirilmesidir.' },
              { text: 'Parvoviral enterit – hemen yatış', correct: false, feedback: 'Parvovirus 2 yaşında tam aşılı bir köpekte daha az olasıdır. Ayrıca kanlı ishal beklenir. Dışlanamaz ama öncelikli değil.' },
              { text: 'Tümör – biyopsi', correct: false, feedback: '2 yaşında akut başlangıçlı tabloda tümör öncelikli değildir. Basit nedenleri önce değerlendirin.' }
            ]
          }
        ],
        diagnosis: 'Akut Gastroenterit',
        treatment: 'IV %0.9 NaCl + KCl, Metoklopramid 0.5 mg/kg IV, 12-24 saat açlık, bland diyet başlangıcı'
      }
    };

    const sim = simCases[caseId];
    if (!sim) {
      UI.showToast('Bu vaka henüz hazırlanmadı', 'warning');
      return;
    }

    let currentStep = 0;
    let correctCount = 0;

    const renderStep = () => {
      if (currentStep >= sim.steps.length) {
        renderResult();
        return;
      }

      const step = sim.steps[currentStep];
      const letters = ['A', 'B', 'C', 'D'];

      document.getElementById('page-content').innerHTML = `
        <div class="sim-container">
          <button class="btn btn-ghost btn-sm" onclick="navigateTo('cases')" style="margin-bottom: var(--space-4);">
            <i data-lucide="arrow-left"></i>Vakalar
          </button>

          <div class="sim-case-card">
            <div class="sim-case-title">${sim.title}</div>
            <div class="sim-case-desc">${sim.desc}</div>
          </div>

          <!-- Progress -->
          <div style="display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-5);">
            <span style="font-size: var(--font-size-sm); color: var(--text-secondary);">Adım ${currentStep + 1} / ${sim.steps.length}</span>
            <div class="progress-bar-wrap" style="flex: 1;">
              <div class="progress-bar" style="width: ${((currentStep + 1) / sim.steps.length) * 100}%;"></div>
            </div>
          </div>

          <div class="sim-step">
            <div class="sim-step-title">
              <i data-lucide="help-circle"></i>${step.q}
            </div>
            <div class="sim-options" id="sim-options">
              ${step.options.map((opt, i) => `
                <button class="quiz-option" onclick="Cases.answerSim(${i}, ${opt.correct}, '${sim.steps[currentStep + 1] ? '' : 'last'}')">
                  <div class="quiz-option-letter">${letters[i]}</div>
                  <span>${opt.text}</span>
                </button>
              `).join('')}
            </div>
            <div id="sim-feedback" class="sim-feedback" style="display: none;"></div>
          </div>
        </div>
      `;
      UI.refreshIcons(document.getElementById('page-content'));

      // Store state for answer handler
      Cases._simState = { sim, currentStep, correctCount, renderStep, renderResult, step };
    };

    const renderResult = () => {
      const score = Math.round((correctCount / sim.steps.length) * 100);
      document.getElementById('page-content').innerHTML = `
        <div class="sim-container">
          <button class="btn btn-ghost btn-sm" onclick="navigateTo('cases')" style="margin-bottom: var(--space-4);">
            <i data-lucide="arrow-left"></i>Vakalar
          </button>

          <div class="case-report" style="text-align: center; padding: var(--space-10);">
            <div style="font-size: 64px; margin-bottom: var(--space-4);">${score >= 75 ? '🎉' : score >= 50 ? '📚' : '💪'}</div>
            <h2 style="font-size: var(--font-size-3xl); font-weight: 800; color: var(--text-primary); margin-bottom: var(--space-3);">
              ${score >= 75 ? 'Harika!' : score >= 50 ? 'İyi!' : 'Daha Fazla Çalışın!'}
            </h2>
            <div style="font-size: var(--font-size-4xl); font-weight: 900; color: var(--accent); margin-bottom: var(--space-2);">${score}%</div>
            <p style="color: var(--text-secondary); margin-bottom: var(--space-8);">${correctCount}/${sim.steps.length} doğru cevap</p>

            <div style="background: var(--surface); border-radius: var(--radius-md); padding: var(--space-5); text-align: left; margin-bottom: var(--space-6);">
              <div style="font-weight: 700; color: var(--text-primary); margin-bottom: var(--space-3);">Vaka Özeti</div>
              <div class="report-grid">
                <div class="report-field">
                  <div class="report-field-label">Tanı</div>
                  <div class="report-field-value">${sim.diagnosis}</div>
                </div>
                <div class="report-field">
                  <div class="report-field-label">Tedavi</div>
                  <div class="report-field-value">${sim.treatment}</div>
                </div>
              </div>
            </div>

            <div class="alert-box info" style="margin: 0; text-align: left;">
              <i data-lucide="info"></i>
              <div>Bu vaka eğitim amaçlıdır. Gerçek klinik kararlar için güncel veteriner hekimlik kaynaklarına ve klinik değerlendirmeye başvurulmalıdır.</div>
            </div>

            <div style="display: flex; gap: var(--space-3); justify-content: center; margin-top: var(--space-6);">
              <button class="btn btn-outline" onclick="navigateTo('cases')">Diğer Vakalar</button>
              <button class="btn btn-primary" onclick="Cases.startSimulation('${caseId}')">
                <i data-lucide="refresh-cw"></i>Tekrar Dene
              </button>
            </div>
          </div>
        </div>
      `;
      UI.refreshIcons(document.getElementById('page-content'));

      // Save progress
      const user = DB.users.getCurrentUser();
      if (user) {
        DB.quizHistory.save({ userId: user.id, type: 'case', caseId, score, correctCount, total: sim.steps.length });
      }
    };

    Cases._simState = { sim, currentStep, correctCount, renderStep, renderResult };
    Cases._simCurrentStep = currentStep;
    Cases._simCorrectCount = correctCount;
    Cases._simObj = sim;
    Cases._simRenderStep = renderStep;
    Cases._simRenderResult = renderResult;

    renderStep();
  },

  answerSim(optionIndex, isCorrect, isLast) {
    if (!Cases._simState) return;
    const { sim, step } = Cases._simState;
    const currentStep = Cases._simCurrentStep;

    if (isCorrect) Cases._simCorrectCount++;

    const options = document.querySelectorAll('.quiz-option');
    options.forEach((opt, i) => {
      opt.disabled = true;
      if (i === optionIndex) {
        opt.classList.add(isCorrect ? 'correct' : 'wrong');
      }
      if (sim.steps[currentStep].options[i].correct && !opt.classList.contains('correct')) {
        opt.classList.add('correct');
      }
    });

    const feedback = document.getElementById('sim-feedback');
    feedback.style.display = 'block';
    feedback.className = `sim-feedback ${isCorrect ? '' : 'wrong'}`;
    feedback.innerHTML = `<strong>${isCorrect ? '✅ Doğru!' : '❌ Yanlış'}</strong> ${sim.steps[currentStep].options.find(o => o.correct).feedback}`;

    Cases._simCurrentStep++;

    setTimeout(() => {
      Cases._simState = {
        ...Cases._simState,
        currentStep: Cases._simCurrentStep,
        correctCount: Cases._simCorrectCount
      };
      if (Cases._simCurrentStep >= sim.steps.length) {
        Cases._simRenderResult();
      } else {
        Cases._simRenderStep();
      }
    }, 2500);
  },

  renderCaseCards(cases, patients) {
    if (cases.length === 0) {
      return UI.emptyState('clipboard-list', 'Henüz Vaka Yok', 'İlk klinik vakayı oluşturun.',
        '<button class="btn btn-primary" onclick="Cases.showNewCaseModal()"><i data-lucide="plus"></i>Yeni Vaka</button>');
    }

    return cases.map(c => {
      const patient = patients.find(p => p.id === c.patientId);
      return `
        <div class="case-card" onclick="navigateTo('case-detail', {caseId: '${c.id}'})">
          <div class="case-card-header">
            <div>
              <div class="case-id">Vaka #${c.caseNo || c.id.slice(-6).toUpperCase()}</div>
              <div class="case-title">${c.chiefComplaint || '—'}</div>
            </div>
            ${UI.statusBadge(c.status || 'open')}
          </div>
          <div style="display: flex; align-items: center; gap: var(--space-3); margin: var(--space-3) 0; font-size: var(--font-size-sm); color: var(--text-secondary);">
            ${patient ? `<span>${UI.speciesEmoji(patient.species)} ${patient.name}</span> · ` : ''}
            <span>${c.diagnoses || 'Tanı belirlenmedi'}</span>
          </div>
          <div class="case-meta">
            <span class="badge-tag muted"><i data-lucide="calendar"></i>${UI.formatDate(c.createdAt)}</span>
            ${c.differentials ? `<span class="badge-tag info">Dif. Tanı mevcut</span>` : ''}
          </div>
        </div>
      `;
    }).join('');
  },

  filterList(query) {
    const statusFilter = document.getElementById('case-status-filter')?.value;
    let results = DB.cases.getAll();
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(c =>
        c.chiefComplaint?.toLowerCase().includes(q) ||
        c.diagnoses?.toLowerCase().includes(q) ||
        c.caseNo?.toLowerCase().includes(q)
      );
    }
    if (statusFilter) results = results.filter(c => c.status === statusFilter);
    const patients = DB.patients.getAll();
    document.getElementById('cases-list').innerHTML = this.renderCaseCards(results, patients);
    UI.refreshIcons(document.getElementById('cases-list'));
  },

  renderDetail(container, params = {}) {
    const cas = DB.cases.getById(params.caseId);
    if (!cas) {
      container.innerHTML = UI.emptyState('alert-circle', 'Vaka Bulunamadı', '');
      return;
    }
    const patient = DB.patients.getById(cas.patientId);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left" style="flex-direction: row; align-items: center; gap: var(--space-3);">
          <button class="btn btn-ghost btn-icon" onclick="history.back()" title="Geri">
            <i data-lucide="arrow-left"></i>
          </button>
          <div>
            <h1 class="page-title">Vaka #${cas.caseNo || cas.id.slice(-6).toUpperCase()}</h1>
            <p class="page-subtitle">${patient ? `${patient.name} · ${patient.species}` : '—'}</p>
          </div>
        </div>
        <div class="page-header-right">
          <button class="btn btn-outline btn-sm" onclick="Cases.printCase('${cas.id}')">
            <i data-lucide="printer"></i>Rapor
          </button>
          <button class="btn btn-outline btn-sm" onclick="Cases.toggleStatus('${cas.id}')">
            ${cas.status === 'closed' ? '<i data-lucide="rotate-ccw"></i>Yeniden Aç' : '<i data-lucide="check-circle"></i>Kapat'}
          </button>
          <button class="btn btn-danger btn-sm" onclick="Cases.deleteCase('${cas.id}')">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-5);">

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="file-text"></i>Anamnez & Başvuru</div>
          </div>
          <div class="card-body">
            <div class="info-item" style="margin-bottom: var(--space-4);">
              <span class="info-label">Başvuru Nedeni</span>
              <span class="info-value">${cas.chiefComplaint || '—'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Anamnez</span>
              <p style="font-size: var(--font-size-sm); color: var(--text-secondary); line-height: 1.7; margin-top: 4px;">${cas.anamnesis || '—'}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="activity"></i>Fiziksel Muayene & Vital</div>
          </div>
          <div class="card-body">
            ${cas.vitals ? `
              <div class="info-grid" style="margin-bottom: var(--space-4);">
                ${cas.vitals.temp ? `<div class="info-item"><span class="info-label">Ateş</span><span class="info-value">${cas.vitals.temp}°C</span></div>` : ''}
                ${cas.vitals.hr ? `<div class="info-item"><span class="info-label">KTA</span><span class="info-value">${cas.vitals.hr} at/dk</span></div>` : ''}
                ${cas.vitals.rr ? `<div class="info-item"><span class="info-label">SS</span><span class="info-value">${cas.vitals.rr}/dk</span></div>` : ''}
                ${cas.vitals.weight ? `<div class="info-item"><span class="info-label">Kilo</span><span class="info-value">${cas.vitals.weight} kg</span></div>` : ''}
              </div>
            ` : ''}
            <div class="info-item">
              <span class="info-label">Fiziksel Muayene</span>
              <p style="font-size: var(--font-size-sm); color: var(--text-secondary); line-height: 1.7; margin-top: 4px;">${cas.physicalExam || '—'}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="search"></i>Tanı</div>
          </div>
          <div class="card-body">
            <div class="info-item" style="margin-bottom: var(--space-4);">
              <span class="info-label">Ön Tanı</span>
              <span class="info-value" style="font-weight: 600; color: var(--accent);">${cas.diagnoses || '—'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Diferansiyel Tanılar</span>
              <p style="font-size: var(--font-size-sm); color: var(--text-secondary); margin-top: 4px;">${cas.differentials || '—'}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="pill"></i>Tedavi Planı</div>
          </div>
          <div class="card-body">
            <div class="info-item" style="margin-bottom: var(--space-4);">
              <span class="info-label">Tedavi</span>
              <p style="font-size: var(--font-size-sm); color: var(--text-secondary); line-height: 1.7; margin-top: 4px;">${cas.treatment || '—'}</p>
            </div>
            ${cas.medications && cas.medications.length > 0 ? `
              <div class="info-item">
                <span class="info-label">İlaçlar</span>
                <div style="margin-top: var(--space-2);">
                  ${cas.medications.map(m => `
                    <div style="display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) 0; border-bottom: 1px solid var(--border-light); font-size: var(--font-size-sm);">
                      <span class="badge-tag accent"><i data-lucide="pill"></i>${m.name}</span>
                      <span>${m.dose} · ${m.route} · ${m.duration}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <div class="alert-box warning" style="margin-top: var(--space-5);">
        <i data-lucide="alert-triangle"></i>
        <div>Bu kayıt klinik dokümantasyon amaçlıdır. Tüm klinik kararlar, güncel veteriner hekimlik kaynakları ve hastanın klinik durumu doğrultusunda veteriner hekim tarafından verilmelidir.</div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  showNewCaseModal(patientId = null) {
    const patients = DB.patients.getAll();
    const body = `
      <form id="case-form" style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div class="form-group">
          <label>Hasta *</label>
          <select id="c-patient" required>
            <option value="">Hasta seçin</option>
            ${patients.map(p => `<option value="${p.id}" ${p.id === patientId ? 'selected' : ''}>${p.name} (${p.species})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Başvuru Nedeni *</label>
          <input type="text" id="c-chief" placeholder="Ana şikayet..." required />
        </div>
        <div class="form-group">
          <label>Anamnez</label>
          <textarea id="c-anamnesis" rows="3" placeholder="Hasta öyküsü, önceki tedaviler, çevre bilgisi..." style="width:100%; resize: vertical; padding: 0.75rem; border: 1.5px solid var(--border); border-radius: var(--radius); font-family: inherit; font-size: var(--font-size-sm); outline: none;"></textarea>
        </div>
        <div class="form-group">
          <label>Fiziksel Muayene Bulguları</label>
          <textarea id="c-exam" rows="3" placeholder="Muayene bulguları..." style="width:100%; resize: vertical; padding: 0.75rem; border: 1.5px solid var(--border); border-radius: var(--radius); font-family: inherit; font-size: var(--font-size-sm); outline: none;"></textarea>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3);">
          <div class="form-group">
            <label>Ateş (°C)</label>
            <input type="number" id="c-temp" placeholder="38.5" step="0.1" />
          </div>
          <div class="form-group">
            <label>KTA (at/dk)</label>
            <input type="number" id="c-hr" placeholder="80" />
          </div>
          <div class="form-group">
            <label>SS (/dk)</label>
            <input type="number" id="c-rr" placeholder="20" />
          </div>
          <div class="form-group">
            <label>Kilo (kg)</label>
            <input type="number" id="c-weight" placeholder="10" step="0.1" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Ön Tanı</label>
            <input type="text" id="c-diag" placeholder="Tanı..." />
          </div>
          <div class="form-group">
            <label>Diferansiyel Tanılar</label>
            <input type="text" id="c-diff" placeholder="Ayrıcı tanı listesi..." />
          </div>
        </div>
        <div class="form-group">
          <label>Tedavi Planı</label>
          <textarea id="c-treatment" rows="2" placeholder="Tedavi yaklaşımı..." style="width:100%; resize: vertical; padding: 0.75rem; border: 1.5px solid var(--border); border-radius: var(--radius); font-family: inherit; font-size: var(--font-size-sm); outline: none;"></textarea>
        </div>
      </form>
    `;
    UI.openModal('Yeni Klinik Vaka', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Cases.saveCase()">
        <i data-lucide="save"></i>Kaydet
      </button>
    `, 'modal-lg');
  },

  saveCase() {
    const patientId = document.getElementById('c-patient')?.value;
    const chief = document.getElementById('c-chief')?.value.trim();
    if (!patientId || !chief) {
      UI.showToast('Lütfen hasta ve başvuru nedenini girin', 'error');
      return;
    }
    const now = Date.now();
    const caseObj = DB.cases.save({
      id: DB.generateId(),
      caseNo: 'VT-' + new Date().getFullYear() + '-' + String(now).slice(-4),
      patientId,
      chiefComplaint: chief,
      anamnesis: document.getElementById('c-anamnesis')?.value || '',
      physicalExam: document.getElementById('c-exam')?.value || '',
      vitals: {
        temp: document.getElementById('c-temp')?.value || '',
        hr: document.getElementById('c-hr')?.value || '',
        rr: document.getElementById('c-rr')?.value || '',
        weight: document.getElementById('c-weight')?.value || '',
      },
      diagnoses: document.getElementById('c-diag')?.value || '',
      differentials: document.getElementById('c-diff')?.value || '',
      treatment: document.getElementById('c-treatment')?.value || '',
      medications: [],
      status: 'open',
    });
    UI.closeModal();
    UI.showToast('Vaka kaydedildi', 'success');
    navigateTo('case-detail', { caseId: caseObj.id });
  },

  toggleStatus(caseId) {
    const cas = DB.cases.getById(caseId);
    if (!cas) return;
    cas.status = cas.status === 'closed' ? 'open' : 'closed';
    DB.cases.save(cas);
    UI.showToast(`Vaka ${cas.status === 'closed' ? 'kapatıldı' : 'yeniden açıldı'}`, 'success');
    navigateTo('case-detail', { caseId });
  },

  deleteCase(caseId) {
    UI.confirm('Vakayı Sil', 'Bu vakayı silmek istediğinizden emin misiniz?', () => {
      DB.cases.delete(caseId);
      UI.showToast('Vaka silindi', 'success');
      navigateTo('cases');
    });
  },

  printCase(caseId) {
    const cas = DB.cases.getById(caseId);
    const patient = cas?.patientId ? DB.patients.getById(cas.patientId) : null;
    const owner = patient?.ownerId ? DB.owners.getById(patient.ownerId) : null;

    const reportWin = window.open('', '_blank');
    reportWin.document.write(`
      <html><head><title>Vaka Raporu</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #333; }
        h1 { color: #1a3a5c; border-bottom: 2px solid #1a3a5c; padding-bottom: 10px; }
        h2 { color: #0e7c7b; font-size: 14px; text-transform: uppercase; margin-top: 20px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .field label { font-size: 11px; color: #666; text-transform: uppercase; }
        .field p { margin: 2px 0; font-weight: 500; }
        .warning { background: #fff3cd; border-left: 4px solid #e88c3e; padding: 12px; margin-top: 20px; font-size: 12px; }
        @media print { .no-print { display: none; } }
      </style></head><body>
      <h1>VetAssist – Klinik Vaka Raporu</h1>
      <div style="font-size: 12px; color: #666; margin-bottom: 20px;">
        Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')} | Vaka No: ${cas?.caseNo || '—'}
      </div>
      ${patient ? `
        <h2>Hasta Bilgileri</h2>
        <div class="grid">
          <div class="field"><label>Ad</label><p>${patient.name}</p></div>
          <div class="field"><label>Tür / Irk</label><p>${patient.species} · ${patient.breed || '—'}</p></div>
          <div class="field"><label>Yaş</label><p>${UI.calcAge(patient.birthDate)}</p></div>
          <div class="field"><label>Kilo</label><p>${patient.weight || '—'} kg</p></div>
          ${owner ? `<div class="field"><label>Sahip</label><p>${owner.name}</p></div>
          <div class="field"><label>Telefon</label><p>${owner.phone}</p></div>` : ''}
        </div>
      ` : ''}
      <h2>Klinik Bilgiler</h2>
      <div class="field"><label>Başvuru Nedeni</label><p>${cas?.chiefComplaint || '—'}</p></div>
      <div class="field" style="margin-top: 10px;"><label>Anamnez</label><p>${cas?.anamnesis || '—'}</p></div>
      <div class="field" style="margin-top: 10px;"><label>Fiziksel Muayene</label><p>${cas?.physicalExam || '—'}</p></div>
      <h2>Tanı & Tedavi</h2>
      <div class="grid">
        <div class="field"><label>Ön Tanı</label><p>${cas?.diagnoses || '—'}</p></div>
        <div class="field"><label>Diferansiyel</label><p>${cas?.differentials || '—'}</p></div>
      </div>
      <div class="field" style="margin-top: 10px;"><label>Tedavi</label><p>${cas?.treatment || '—'}</p></div>
      <div class="warning">
        ⚠️ Bu rapor klinik dokümantasyon amaçlıdır. Tüm klinik kararlar veteriner hekim tarafından verilmelidir.
      </div>
      <button class="no-print" onclick="window.print()" style="margin-top: 20px; padding: 10px 20px; background: #0e7c7b; color: white; border: none; cursor: pointer; border-radius: 6px;">Yazdır</button>
      </body></html>
    `);
    reportWin.document.close();
  }
};
