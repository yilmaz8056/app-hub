/* ===================================================
   VetAssist Pro v2.0 – Quiz Module (Timer & Shortcuts)
   =================================================== */

const Quiz = {
  currentSubject: 'all',
  questions: [],
  currentIndex: 0,
  correctCount: 0,
  answers: [],
  started: false,
  timeStart: null,
  timedMode: false,
  qTimerId: null,
  qTimeLeft: 30,

  clearTimer() {
    if (this.qTimerId) { clearInterval(this.qTimerId); this.qTimerId = null; }
  },

  render(container, params = {}) {
    this.clearTimer();
    if (params.subject) {
      this.currentSubject = params.subject;
      this.startQuiz(params.subject);
      this.renderQuiz(container);
      return;
    }

    this.started = false;
    const subjects = [
      { id: 'all', label: 'Tüm Konular', icon: '🧬' },
      { id: 'pharmacology', label: 'Farmakoloji', icon: '💊' },
      { id: 'anatomy', label: 'Anatomi', icon: '🦴' },
      { id: 'physiology', label: 'Fizyoloji', icon: '❤️' },
      { id: 'pathology', label: 'Patoloji', icon: '🔬' },
      { id: 'microbiology', label: 'Mikrobiyoloji', icon: '🦠' },
      { id: 'parasitology', label: 'Parazitoloji', icon: '🪱' },
      { id: 'internal', label: 'İç Hastalıkları', icon: '🩺' },
      { id: 'surgery', label: 'Cerrahi', icon: '🔧' },
      { id: 'gynecology', label: 'Doğum', icon: '🐣' },
      { id: 'nutrition', label: 'Beslenme', icon: '🥩' },
    ];

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Quiz Modu</h1>
          <p class="page-subtitle">Zamanlı sınav, klavye kısayolları (1–4 / A–D) & XP kazanımı</p>
        </div>
      </div>

      <div class="quiz-setup">
        <div class="quiz-setup-card">
          <div class="quiz-setup-icon">🧠</div>
          <h2 style="font-size:var(--font-size-2xl);font-weight:800;margin-bottom:var(--space-2);">Quiz'e Başla</h2>
          <p style="color:var(--text-secondary);margin-bottom:var(--space-5);">Konu seçin ve kendinizi test edin</p>

          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:var(--space-3);margin-bottom:var(--space-5);">
            ${subjects.map(s => {
              const qCount = s.id === 'all'
                ? Object.values(QUIZ_DB).reduce((sum, arr) => sum + arr.length, 0)
                : (QUIZ_DB[s.id] || []).length;
              return `
                <button class="quiz-subject-btn ${s.id === this.currentSubject ? 'active' : ''}" onclick="Quiz.setSubject('${s.id}', this)" ${qCount === 0 ? 'disabled' : ''}>
                  <span style="font-size:22px;">${s.icon}</span>
                  <span>${s.label}</span>
                  <span style="font-size:10px;color:var(--text-muted);">${qCount} soru</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="quiz-options" style="display:flex;flex-direction:column;gap:12px;">
            <div class="quiz-option-row">
              <label>Soru Sayısı</label>
              <select id="quiz-count">
                <option value="5">5 Soru</option>
                <option value="10" selected>10 Soru</option>
                <option value="20">20 Soru</option>
                <option value="all">Tüm Sorular</option>
              </select>
            </div>
            <label style="display:flex;align-items:center;justify-content:center;gap:8px;font-size:var(--font-size-sm);cursor:pointer;">
              <input type="checkbox" id="quiz-timed" ${this.timedMode ? 'checked' : ''} style="accent-color:var(--accent);width:16px;height:16px;" />
              Zamanlı Sınav Modu (Soru başı 30 saniye)
            </label>
          </div>

          <button class="btn btn-primary btn-lg" onclick="Quiz.beginQuiz()" style="margin-top:var(--space-6);width:100%;">
            <i data-lucide="play"></i>Quiz'i Başlat
          </button>
        </div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  setSubject(subjectId, btn) {
    this.currentSubject = subjectId;
    document.querySelectorAll('.quiz-subject-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  },

  startQuiz(subjectId) {
    subjectId = subjectId || this.currentSubject;
    let allQuestions = [];
    if (subjectId === 'all') Object.values(QUIZ_DB).forEach(arr => allQuestions.push(...arr));
    else allQuestions = [...(QUIZ_DB[subjectId] || [])];
    this.questions = allQuestions.sort(() => Math.random() - 0.5);
    this.currentIndex = 0;
    this.correctCount = 0;
    this.answers = [];
    this.started = true;
    this.timeStart = Date.now();
  },

  beginQuiz() {
    const countEl = document.getElementById('quiz-count');
    this.timedMode = !!document.getElementById('quiz-timed')?.checked;
    const count = countEl?.value;
    this.startQuiz(this.currentSubject);
    if (count && count !== 'all') this.questions = this.questions.slice(0, parseInt(count));
    if (this.questions.length === 0) { UI.showToast('Bu konu için soru bulunmuyor', 'warning'); return; }
    this.renderQuiz(document.getElementById('page-content'));
  },

  renderQuiz(container) {
    this.clearTimer();
    if (!this.questions || this.questions.length === 0) {
      container.innerHTML = UI.emptyState('brain-circuit', 'Soru Bulunamadı', ''); return;
    }
    const q = this.questions[this.currentIndex];
    const total = this.questions.length;
    const progress = (this.currentIndex / total) * 100;
    const letters = ['A', 'B', 'C', 'D'];
    this.qTimeLeft = 30;
    this._answeredCurrent = false;

    container.innerHTML = `
      <div class="quiz-container">
        <div class="quiz-header">
          <div class="quiz-progress-text mono">${this.currentIndex + 1} / ${total}</div>
          <div class="quiz-progress-bar"><div style="width:${progress}%;background:var(--accent);height:100%;border-radius:var(--radius-full);transition:width 0.3s;"></div></div>
          <div style="display:flex;align-items:center;gap:8px;">
            ${this.timedMode ? `<span class="badge-tag warning mono" id="quiz-timer-badge">⏱ 30s</span>` : ''}
            <span class="quiz-score-badge" style="background:var(--success-ghost);color:var(--success);">✓ ${this.correctCount}</span>
            <button class="btn btn-ghost btn-sm" onclick="Quiz.stopQuiz()">Bitir</button>
          </div>
        </div>

        <div class="quiz-body">
          <div class="quiz-question">
            <div class="quiz-q-number">Soru ${this.currentIndex + 1} · Kısayol: 1–4 veya A–D</div>
            <div class="quiz-q-text">${q.q}</div>
          </div>

          <div class="quiz-options-list" id="quiz-options">
            ${q.options.map((opt, i) => `
              <button class="quiz-option" onclick="Quiz.selectAnswer(${i}, ${q.correct})" data-index="${i}">
                <div class="quiz-option-letter">${letters[i]}</div>
                <span>${opt}</span>
              </button>
            `).join('')}
          </div>

          <div id="quiz-feedback" class="quiz-feedback-box" style="display:none;"></div>
        </div>
      </div>
    `;
    UI.refreshIcons(container);

    if (this.timedMode) {
      this.qTimerId = setInterval(() => {
        this.qTimeLeft--;
        const badge = document.getElementById('quiz-timer-badge');
        if (badge) {
          badge.textContent = `⏱ ${this.qTimeLeft}s`;
          badge.className = `badge-tag ${this.qTimeLeft <= 8 ? 'danger' : 'warning'} mono`;
        }
        if (this.qTimeLeft <= 0) {
          this.clearTimer();
          if (!this._answeredCurrent) this.selectAnswer(-1, q.correct);
        }
      }, 1000);
    }
  },

  selectAnswer(selectedIndex, correctIndex) {
    if (this._answeredCurrent) return;
    this._answeredCurrent = true;
    this.clearTimer();

    const isCorrect = selectedIndex === correctIndex;
    if (isCorrect) this.correctCount++;

    document.querySelectorAll('#quiz-options .quiz-option').forEach((btn, i) => {
      btn.disabled = true;
      if (i === correctIndex) btn.classList.add('correct');
      if (i === selectedIndex && !isCorrect) btn.classList.add('wrong');
    });

    const q = this.questions[this.currentIndex];
    const feedback = document.getElementById('quiz-feedback');
    if (feedback) {
      feedback.style.display = 'block';
      feedback.className = `quiz-feedback-box ${isCorrect ? '' : 'wrong'}`;
      feedback.innerHTML = `
        <div style="font-weight:700;margin-bottom:6px;">${selectedIndex === -1 ? '⏱ Süre Doldu!' : isCorrect ? '✅ Doğru!' : '❌ Yanlış!'}</div>
        <div style="font-size:var(--font-size-sm);">${q.explanation || ''}</div>
        <button class="btn btn-primary btn-sm" style="margin-top:var(--space-4);" onclick="Quiz.nextQuestion()">
          ${this.currentIndex < this.questions.length - 1 ? 'Sonraki Soru →' : 'Sonuçları Gör →'}
        </button>
      `;
    }
    this.answers.push({ question: q.q, selected: selectedIndex, correct: correctIndex, isCorrect });
  },

  nextQuestion() {
    this.currentIndex++;
    if (this.currentIndex >= this.questions.length) this.showResults();
    else this.renderQuiz(document.getElementById('page-content'));
  },

  stopQuiz() {
    UI.confirm('Quiz\'i Sonlandır', 'Quiz\'i bitirmek istediğinizden emin misiniz?', () => this.showResults());
  },

  showResults() {
    this.clearTimer();
    this.started = false;
    const total = this.questions.length;
    const correct = this.correctCount;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const elapsed = Math.round((Date.now() - (this.timeStart || Date.now())) / 1000);
    const xpEarned = Math.max(15, Math.round(score * 0.5));
    const grade = score >= 90 ? { emoji: '🏆', text: 'Mükemmel!', color: 'var(--success)' }
      : score >= 70 ? { emoji: '🎯', text: 'Başarılı!', color: 'var(--accent)' }
      : score >= 50 ? { emoji: '📚', text: 'İyi Çaba!', color: 'var(--warning)' }
      : { emoji: '💪', text: 'Daha Fazla Çalış!', color: 'var(--danger)' };

    const user = DB.users.getCurrentUser();
    if (user) {
      DB.quizHistory.save({ userId: user.id, subject: this.currentSubject, score, correctCount: correct, total, elapsed, date: new Date().toISOString() });
      DB.stats.updateStudy(user.id, 'quiz', score);
    }

    document.getElementById('page-content').innerHTML = `
      <div class="quiz-result-container">
        <div style="text-align:center;margin-bottom:var(--space-6);">
          <div style="font-size:64px;margin-bottom:var(--space-3);">${grade.emoji}</div>
          <h2 style="font-size:var(--font-size-3xl);font-weight:900;color:${grade.color};">${grade.text}</h2>
          <p style="color:var(--text-secondary);">+${xpEarned} XP kazandınız!</p>
        </div>

        <div class="quiz-result-stats">
          <div class="result-stat"><div class="result-stat-val mono" style="color:${grade.color};">%${score}</div><div class="result-stat-label">Başarı</div></div>
          <div class="result-stat"><div class="result-stat-val mono" style="color:var(--success);">${correct}</div><div class="result-stat-label">Doğru</div></div>
          <div class="result-stat"><div class="result-stat-val mono" style="color:var(--danger);">${total - correct}</div><div class="result-stat-label">Yanlış</div></div>
          <div class="result-stat"><div class="result-stat-val mono">${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}</div><div class="result-stat-label">Süre</div></div>
        </div>

        ${this.answers.filter(a => !a.isCorrect).length > 0 ? `
          <div class="card" style="margin:var(--space-5) 0;">
            <div class="card-header"><div class="card-title"><i data-lucide="alert-circle"></i>Yanlış Cevapları İncele</div></div>
            <div class="card-body">
              ${this.answers.filter(a => !a.isCorrect).map(a => {
                const q = this.questions.find(x => x.q === a.question);
                return `
                  <div style="padding:var(--space-3);background:var(--surface);border-radius:var(--radius);margin-bottom:8px;border-left:3px solid var(--danger);">
                    <div style="font-weight:600;font-size:var(--font-size-sm);margin-bottom:4px;">${a.question}</div>
                    <div style="color:var(--danger);font-size:12px;">❌ Seçilen: ${a.selected >= 0 ? (q?.options[a.selected] || '—') : 'Süre doldu'}</div>
                    <div style="color:var(--success);font-size:12px;">✅ Doğru: ${q?.options[a.correct] || '—'}</div>
                    ${q?.explanation ? `<div style="color:var(--text-secondary);font-size:12px;margin-top:4px;">${q.explanation}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : `<div class="alert-box success" style="margin:var(--space-5) 0;"><i data-lucide="check-circle"></i><div>Tüm soruları doğru cevapladınız! 🎉</div></div>`}

        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
          <button class="btn btn-outline" onclick="navigateTo('quiz')">Quiz Seçimi</button>
          <button class="btn btn-primary" onclick="Quiz.beginQuiz()"><i data-lucide="refresh-cw"></i>Tekrar Çöz</button>
          <button class="btn btn-outline" onclick="navigateTo('academy')">Akademi</button>
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('page-content'));
  }
};

// Scoped Quiz keyboard shortcuts (1-4 / A-D / Enter)
document.addEventListener('keydown', (e) => {
  if (App.currentPage !== 'quiz' || !Quiz.started) return;
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'b': 1, 'c': 2, 'd': 3 };
  const lower = e.key.toLowerCase();
  if (keyMap[lower] !== undefined && !Quiz._answeredCurrent) {
    const q = Quiz.questions[Quiz.currentIndex];
    if (q && q.options[keyMap[lower]] !== undefined) Quiz.selectAnswer(keyMap[lower], q.correct);
  } else if (e.key === 'Enter' && Quiz._answeredCurrent) {
    Quiz.nextQuestion();
  }
});
