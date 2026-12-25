/* ===================================================
   VetAssist – Quiz Module
   =================================================== */

const Quiz = {
  currentSubject: 'all',
  questions: [],
  currentIndex: 0,
  correctCount: 0,
  answers: [],
  started: false,
  timeStart: null,

  render(container, params = {}) {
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
    ];

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Quiz Modu</h1>
          <p class="page-subtitle">Bilgini test et, eksiklerini bul</p>
        </div>
      </div>

      <div class="quiz-setup">
        <div class="quiz-setup-card">
          <div class="quiz-setup-icon">🧠</div>
          <h2 style="font-size: var(--font-size-2xl); font-weight: 800; margin-bottom: var(--space-2);">Quiz'e Başla</h2>
          <p style="color: var(--text-secondary); margin-bottom: var(--space-6);">Konu seçin ve bilginizi test edin</p>

          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-6);">
            ${subjects.map(s => {
              const qCount = s.id === 'all'
                ? Object.values(QUIZ_DB).reduce((sum, arr) => sum + arr.length, 0)
                : (QUIZ_DB[s.id] || []).length;
              return `
                <button class="quiz-subject-btn ${s.id === this.currentSubject ? 'active' : ''}"
                  onclick="Quiz.setSubject('${s.id}', this)" ${qCount === 0 ? 'disabled' : ''}>
                  <span style="font-size: 24px;">${s.icon}</span>
                  <span>${s.label}</span>
                  <span style="font-size: 10px; color: var(--text-muted);">${qCount} soru</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="quiz-options">
            <div class="quiz-option-row">
              <label>Soru Sayısı</label>
              <select id="quiz-count">
                <option value="5">5 Soru</option>
                <option value="10" selected>10 Soru</option>
                <option value="20">20 Soru</option>
                <option value="all">Tüm Sorular</option>
              </select>
            </div>
          </div>

          <button class="btn btn-primary btn-lg" onclick="Quiz.beginQuiz()" style="margin-top: var(--space-6); width: 100%;">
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

    if (subjectId === 'all') {
      Object.values(QUIZ_DB).forEach(arr => allQuestions.push(...arr));
    } else {
      allQuestions = [...(QUIZ_DB[subjectId] || [])];
    }

    // Shuffle
    this.questions = allQuestions.sort(() => Math.random() - 0.5);
    this.currentIndex = 0;
    this.correctCount = 0;
    this.answers = [];
    this.started = true;
    this.timeStart = Date.now();
  },

  beginQuiz() {
    const countEl = document.getElementById('quiz-count');
    const count = countEl?.value;

    this.startQuiz(this.currentSubject);

    if (count !== 'all') {
      this.questions = this.questions.slice(0, parseInt(count));
    }

    if (this.questions.length === 0) {
      UI.showToast('Bu konu için henüz soru bulunmuyor', 'warning');
      return;
    }

    this.renderQuiz(document.getElementById('page-content'));
  },

  renderQuiz(container) {
    if (!this.questions || this.questions.length === 0) {
      container.innerHTML = UI.emptyState('brain-circuit', 'Soru Bulunamadı', 'Bu konu için henüz soru yok.');
      return;
    }

    const q = this.questions[this.currentIndex];
    const total = this.questions.length;
    const progress = ((this.currentIndex) / total) * 100;
    const letters = ['A', 'B', 'C', 'D'];

    container.innerHTML = `
      <div class="quiz-container">
        <div class="quiz-header">
          <div class="quiz-progress-text">${this.currentIndex + 1} / ${total}</div>
          <div class="quiz-progress-bar">
            <div style="width: ${progress}%; background: var(--accent); height: 100%; border-radius: var(--radius-full); transition: width 0.3s;"></div>
          </div>
          <div style="display: flex; align-items: center; gap: var(--space-3);">
            <span class="quiz-score-badge" style="background: var(--success-ghost); color: var(--success);">
              <i data-lucide="check-circle" style="width: 14px; height: 14px;"></i>
              ${this.correctCount}
            </span>
            <button class="btn btn-ghost btn-sm" onclick="Quiz.stopQuiz()">Sonlandır</button>
          </div>
        </div>

        <div class="quiz-body">
          <div class="quiz-question">
            <div class="quiz-q-number">Soru ${this.currentIndex + 1}</div>
            <div class="quiz-q-text">${q.q}</div>
          </div>

          <div class="quiz-options-list" id="quiz-options">
            ${q.options.map((opt, i) => `
              <button class="quiz-option" onclick="Quiz.selectAnswer(${i}, ${q.correct})"
                data-index="${i}" id="opt-${i}">
                <div class="quiz-option-letter">${letters[i]}</div>
                <span>${opt}</span>
              </button>
            `).join('')}
          </div>

          <div id="quiz-feedback" class="quiz-feedback-box" style="display: none;"></div>
        </div>
      </div>
    `;
    UI.refreshIcons(container);
  },

  selectAnswer(selectedIndex, correctIndex) {
    const isCorrect = selectedIndex === correctIndex;
    if (isCorrect) this.correctCount++;

    // Disable all options
    const allOpts = document.querySelectorAll('.quiz-option');
    allOpts.forEach((btn, i) => {
      btn.disabled = true;
      if (i === correctIndex) btn.classList.add('correct');
      if (i === selectedIndex && !isCorrect) btn.classList.add('wrong');
    });

    // Show feedback
    const q = this.questions[this.currentIndex];
    const feedback = document.getElementById('quiz-feedback');
    if (feedback) {
      feedback.style.display = 'block';
      feedback.className = `quiz-feedback-box ${isCorrect ? '' : 'wrong'}`;
      feedback.innerHTML = `
        <div style="font-weight: 700; margin-bottom: var(--space-2);">${isCorrect ? '✅ Doğru!' : '❌ Yanlış!'}</div>
        <div style="font-size: var(--font-size-sm);">${q.explanation || ''}</div>
        <button class="btn btn-primary btn-sm" style="margin-top: var(--space-4);" onclick="Quiz.nextQuestion()">
          ${this.currentIndex < this.questions.length - 1 ? '<i data-lucide="arrow-right"></i>Sonraki Soru' : '<i data-lucide="flag-triangle-right"></i>Sonuçları Gör'}
        </button>
      `;
      UI.refreshIcons(feedback);
    }

    this.answers.push({ question: q.q, selected: selectedIndex, correct: correctIndex, isCorrect });
  },

  nextQuestion() {
    this.currentIndex++;
    if (this.currentIndex >= this.questions.length) {
      this.showResults();
    } else {
      this.renderQuiz(document.getElementById('page-content'));
    }
  },

  stopQuiz() {
    UI.confirm('Quiz\'i Sonlandır', 'Quiz\'i bitirmek istediğinizden emin misiniz?', () => {
      this.showResults();
    });
  },

  showResults() {
    const total = this.questions.length;
    const correct = this.correctCount;
    const score = Math.round((correct / total) * 100);
    const elapsed = Math.round((Date.now() - this.timeStart) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    const grade = score >= 90 ? { emoji: '🏆', text: 'Mükemmel!', color: 'var(--success)' }
      : score >= 70 ? { emoji: '🎯', text: 'Başarılı!', color: 'var(--accent)' }
      : score >= 50 ? { emoji: '📚', text: 'İyi Çaba!', color: 'var(--warning)' }
      : { emoji: '💪', text: 'Daha Fazla Çalış!', color: 'var(--danger)' };

    // Save to history
    const user = DB.users.getCurrentUser();
    if (user) {
      DB.quizHistory.save({
        userId: user.id,
        subject: this.currentSubject,
        score,
        correctCount: correct,
        total,
        elapsed,
        date: new Date().toISOString()
      });
      // Update streak/stats
      DB.stats.updateStudy(user.id, 'quiz', score);
    }

    document.getElementById('page-content').innerHTML = `
      <div class="quiz-result-container">
        <div style="text-align: center; margin-bottom: var(--space-8);">
          <div style="font-size: 72px; line-height: 1; margin-bottom: var(--space-4);">${grade.emoji}</div>
          <h2 style="font-size: var(--font-size-3xl); font-weight: 900; color: ${grade.color}; margin-bottom: var(--space-2);">${grade.text}</h2>
          <p style="color: var(--text-secondary);">Quiz tamamlandı</p>
        </div>

        <div class="quiz-result-stats">
          <div class="result-stat">
            <div class="result-stat-val" style="color: ${grade.color};">${score}%</div>
            <div class="result-stat-label">Başarı Oranı</div>
          </div>
          <div class="result-stat">
            <div class="result-stat-val" style="color: var(--success);">${correct}</div>
            <div class="result-stat-label">Doğru</div>
          </div>
          <div class="result-stat">
            <div class="result-stat-val" style="color: var(--danger);">${total - correct}</div>
            <div class="result-stat-label">Yanlış</div>
          </div>
          <div class="result-stat">
            <div class="result-stat-val">${minutes}:${String(seconds).padStart(2, '0')}</div>
            <div class="result-stat-label">Süre</div>
          </div>
        </div>

        <div class="progress-bar-wrap" style="height: 12px; margin: var(--space-6) 0;">
          <div class="progress-bar ${score >= 70 ? 'success' : 'warning'}" style="width: ${score}%; transition: width 1s ease;"></div>
        </div>

        <!-- Review Wrong Answers -->
        ${this.answers.filter(a => !a.isCorrect).length > 0 ? `
          <div class="card" style="margin-bottom: var(--space-5);">
            <div class="card-header">
              <div class="card-title"><i data-lucide="alert-circle"></i>Yanlış Cevaplar – İncele</div>
            </div>
            <div class="card-body">
              ${this.answers.filter(a => !a.isCorrect).map((a, i) => {
                const q = this.questions.find(q => q.q === a.question);
                return `
                  <div style="padding: var(--space-4); background: var(--surface); border-radius: var(--radius); margin-bottom: var(--space-3); border-left: 3px solid var(--danger);">
                    <div style="font-weight: 600; margin-bottom: var(--space-2); font-size: var(--font-size-sm);">${a.question}</div>
                    <div style="color: var(--danger); font-size: var(--font-size-xs);">❌ Seçilen: ${q?.options[a.selected] || '—'}</div>
                    <div style="color: var(--success); font-size: var(--font-size-xs);">✅ Doğru: ${q?.options[a.correct] || '—'}</div>
                    ${q?.explanation ? `<div style="color: var(--text-secondary); font-size: var(--font-size-xs); margin-top: var(--space-2);">${q.explanation}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : `
          <div class="alert-box success" style="margin-bottom: var(--space-5);">
            <i data-lucide="check-circle"></i>
            <div>Tüm soruları doğru cevapladınız! 🎉</div>
          </div>
        `}

        <div style="display: flex; gap: var(--space-3); justify-content: center; flex-wrap: wrap;">
          <button class="btn btn-outline" onclick="navigateTo('quiz')">
            <i data-lucide="arrow-left"></i>Quiz Seçimine Dön
          </button>
          <button class="btn btn-primary" onclick="Quiz.beginQuiz()">
            <i data-lucide="refresh-cw"></i>Tekrar Çöz
          </button>
          <button class="btn btn-accent" onclick="navigateTo('academy')">
            <i data-lucide="book-open"></i>Ders Çalış
          </button>
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('page-content'));
  }
};
