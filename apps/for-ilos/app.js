document.addEventListener('DOMContentLoaded', () => {
  
  // --- YARDIMCI FONKSİYONLAR ---
  const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  // --- KONFETİ EFEKTİ ---
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  let particles = [];
  let confettiActive = false;

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  function createParticles() {
    for (let i = 0; i < 150; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        r: Math.random() * 6 + 2,
        dx: Math.random() * 10 - 5,
        dy: Math.random() * 10 - 5,
        color: getRandomItem(['#ffb6c1', '#e6e6fa', '#ff6b81', '#fff0f5', '#ffeb3b']),
        tilt: Math.floor(Math.random() * 10) - 10,
        tiltAngleInc: (Math.random() * 0.07) + 0.05,
        tiltAngle: 0
      });
    }
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, index) => {
      p.tiltAngle += p.tiltAngleInc;
      p.y += (Math.cos(p.tiltAngle) + 1 + p.r / 2) / 2;
      p.x += Math.sin(p.tiltAngle) * 2;

      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
      ctx.stroke();

      if (p.y > canvas.height) {
        particles.splice(index, 1);
      }
    });

    if (particles.length > 0) {
      requestAnimationFrame(drawConfetti);
    } else {
      confettiActive = false;
    }
  }

  function fireConfetti() {
    if (confettiActive) return;
    confettiActive = true;
    particles = [];
    createParticles();
    drawConfetti();
  }

  // --- İLK YÜKLEME (CONFIG) ---
  document.getElementById('gf-name').textContent = DATA.CONFIG.girlfriendName;
  document.getElementById('footer-message').textContent = DATA.CONFIG.footerMessage;
  document.getElementById('footer-closing').textContent = DATA.CONFIG.footerClosing;

  // --- KARŞILAMA BÖLÜMÜ ---
  const msgEl = document.getElementById('random-msg');
  const btnMsg = document.getElementById('btn-new-msg');
  
  function updateWelcomeMsg() {
    msgEl.style.opacity = 0;
    setTimeout(() => {
      msgEl.textContent = getRandomItem(DATA.WELCOME_MESSAGES);
      msgEl.style.opacity = 1;
    }, 300);
  }
  updateWelcomeMsg(); // ilk mesaj
  btnMsg.addEventListener('click', updateWelcomeMsg);

  // --- 1. İHTİYAÇLAR BÖLÜMÜ ---
  const needsContainer = document.getElementById('needs-container');
  const needResponse = document.getElementById('need-response');

  Object.keys(DATA.NEEDS).forEach(key => {
    const need = DATA.NEEDS[key];
    const div = document.createElement('div');
    div.className = 'need-item';
    div.innerHTML = `<div class="need-icon">${need.icon}</div><div>${need.label}</div>`;
    div.addEventListener('click', () => {
      needResponse.style.display = 'block';
      needResponse.textContent = need.message;
      needResponse.classList.add('fade-in');
      setTimeout(() => needResponse.classList.remove('fade-in'), 500);
    });
    needsContainer.appendChild(div);
  });

  // --- 9. RUH HALİM WIDGET'I ---
  const moodsContainer = document.getElementById('moods-container');
  const moodResponse = document.getElementById('mood-response');

  Object.keys(DATA.MOODS).forEach(key => {
    const mood = DATA.MOODS[key];
    const div = document.createElement('div');
    div.className = 'need-item';
    div.innerHTML = `<div class="need-icon">${mood.icon}</div><div>${mood.label}</div>`;
    div.addEventListener('click', () => {
      moodResponse.style.display = 'block';
      moodResponse.textContent = mood.response;
      moodResponse.classList.add('fade-in');
      setTimeout(() => moodResponse.classList.remove('fade-in'), 500);
    });
    moodsContainer.appendChild(div);
  });

  // --- 3. BUGÜNÜN GÖREVİ ---
  const taskEl = document.getElementById('daily-task');
  const btnTask = document.getElementById('btn-new-task');
  
  function updateTask() {
    taskEl.textContent = getRandomItem(DATA.DAILY_TASKS);
  }
  updateTask();
  btnTask.addEventListener('click', updateTask);

  // --- 4. MUTLULUK KUTUSU ---
  const surpriseBox = document.getElementById('surprise-box');
  const boxMessage = document.getElementById('box-message');
  let boxOpened = false;

  surpriseBox.addEventListener('click', () => {
    if(!boxOpened) {
      surpriseBox.classList.add('opened');
      surpriseBox.textContent = '🎀'; // Açık kutu / hediye sembolü
      boxMessage.textContent = getRandomItem(DATA.SURPRISE_BOX);
      boxOpened = true;
      
      // 5 saniye sonra kapanabilir yapalım ki tekrar açılabilsin
      setTimeout(() => {
        surpriseBox.classList.remove('opened');
        surpriseBox.textContent = '🎁';
        boxOpened = false;
      }, 5000);
    }
  });

  // --- 5. BİZİM ANILARIMIZ ---
  const timelineContainer = document.getElementById('timeline-container');
  DATA.MEMORIES.forEach(memory => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.innerHTML = `
      <div class="memory-img-container">
        <img src="${memory.image}" alt="${memory.title}" class="memory-img">
      </div>
      <div class="memory-content">
        <div class="memory-date">${memory.date}</div>
        <h3 style="margin-bottom: 0.5rem; font-size: 1.2rem;">${memory.title}</h3>
        <p>${memory.description}</p>
      </div>
    `;
    timelineContainer.appendChild(card);
  });

  // --- 6. BUCKET LIST (LocalStorage ile) ---
  const bucketList = document.getElementById('bucket-list');
  const bucketProgress = document.getElementById('bucket-progress');
  const bucketProgressText = document.getElementById('bucket-progress-text');
  
  // LocalStorage'dan kayıtlı durumu al
  let savedBucket = JSON.parse(localStorage.getItem('myRomanticBucket')) || {};

  function updateBucketProgress() {
    const total = DATA.BUCKET_LIST.length;
    const completed = Object.values(savedBucket).filter(v => v).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    bucketProgress.style.width = percent + '%';
    bucketProgressText.textContent = `${completed}/${total} Tamamlandı (%${percent})`;
    
    if (completed === total && total > 0) {
      fireConfetti();
    }
  }

  DATA.BUCKET_LIST.forEach(item => {
    const li = document.createElement('li');
    li.className = 'bucket-item';
    if(savedBucket[item.id]) li.classList.add('completed');
    
    const checkIcon = savedBucket[item.id] ? '✓' : '';
    
    li.innerHTML = `
      <div class="bucket-checkbox">${checkIcon}</div>
      <span>${item.text}</span>
    `;
    
    li.addEventListener('click', () => {
      savedBucket[item.id] = !savedBucket[item.id];
      localStorage.setItem('myRomanticBucket', JSON.stringify(savedBucket));
      
      if(savedBucket[item.id]) {
        li.classList.add('completed');
        li.querySelector('.bucket-checkbox').textContent = '✓';
      } else {
        li.classList.remove('completed');
        li.querySelector('.bucket-checkbox').textContent = '';
      }
      updateBucketProgress();
    });
    
    bucketList.appendChild(li);
  });
  updateBucketProgress();

  // --- 7. BENİ ARAMAK İÇİN BAHANELER ---
  const btnExcuse = document.getElementById('btn-excuse');
  const excuseText = document.getElementById('excuse-text');
  
  btnExcuse.addEventListener('click', () => {
    excuseText.style.opacity = 0;
    setTimeout(() => {
      excuseText.textContent = getRandomItem(DATA.EXCUSES);
      excuseText.style.opacity = 1;
    }, 300);
  });

  // --- 8. GİZLİ SÜRPRİZ (Easter Egg) ---
  const easterEggBtn = document.getElementById('easter-egg');
  const easterModal = document.getElementById('easter-egg-modal');
  const btnCloseEaster = document.getElementById('btn-close-easter');
  let eggClicks = 0;
  let eggTimer;

  easterEggBtn.addEventListener('click', () => {
    eggClicks++;
    clearTimeout(eggTimer);
    
    if (eggClicks >= 5) {
      easterModal.style.display = 'block';
      fireConfetti();
      eggClicks = 0;
    } else {
      eggTimer = setTimeout(() => { eggClicks = 0; }, 2000);
    }
  });

  btnCloseEaster.addEventListener('click', () => {
    easterModal.style.display = 'none';
  });

  // --- 2. QUIZ BÖLÜMÜ ---
  let currentQ = 0;
  let score = 0;
  
  const quizContainer = document.getElementById('quiz-container');
  const quizResult = document.getElementById('quiz-result');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const quizProgress = document.getElementById('quiz-progress');
  const btnNextQuiz = document.getElementById('btn-next-quiz');
  const scoreText = document.getElementById('quiz-score-text');
  const quizFeedback = document.getElementById('quiz-feedback');
  const btnRestart = document.getElementById('btn-restart-quiz');
  
  let selectedOptionIndex = null;

  function loadQuestion() {
    const q = DATA.QUIZ_QUESTIONS[currentQ];
    quizQuestion.textContent = q.question;
    quizOptions.innerHTML = '';
    selectedOptionIndex = null;
    btnNextQuiz.style.display = 'none';
    quizProgress.textContent = `Soru ${currentQ + 1}/${DATA.QUIZ_QUESTIONS.length}`;

    q.options.forEach((opt, index) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        // Hepsinden selected sınıfını kaldır
        document.querySelectorAll('.quiz-option').forEach(b => b.classList.remove('selected'));
        // Buna ekle
        btn.classList.add('selected');
        selectedOptionIndex = index;
        
        // Son soruyda butonu değiştir
        if(currentQ === DATA.QUIZ_QUESTIONS.length - 1) {
          btnNextQuiz.textContent = "Sonuçları Gör";
        } else {
          btnNextQuiz.textContent = "Sonraki Soru";
        }
        btnNextQuiz.style.display = 'block';
      });
      quizOptions.appendChild(btn);
    });
  }

  btnNextQuiz.addEventListener('click', () => {
    if (selectedOptionIndex === DATA.QUIZ_QUESTIONS[currentQ].correct) {
      score++;
    }
    
    currentQ++;
    if (currentQ < DATA.QUIZ_QUESTIONS.length) {
      loadQuestion();
    } else {
      showQuizResult();
    }
  });

  function showQuizResult() {
    quizContainer.style.display = 'none';
    quizResult.style.display = 'block';
    
    const total = DATA.QUIZ_QUESTIONS.length;
    // Puanı localStorage'a kaydet (isteğe bağlı, tarihsel kayıt için vs)
    localStorage.setItem('myRomanticQuizScore', score);

    scoreText.textContent = `Puanın: ${score} / ${total}`;
    
    // Yüzdeye göre mesaj
    const ratio = score / total;
    if (ratio <= 0.3) {
      quizFeedback.textContent = "Beni biraz daha araştırman gerekiyor 😌 (Belki de ben yanlış cevapladım?)";
    } else if (ratio <= 0.6) {
      quizFeedback.textContent = "Fena değilsin ❤️ Daha iyisini yapabilirsin!";
    } else if (ratio <= 0.9) {
      quizFeedback.textContent = "Beni bayağı iyi tanıyorsun. Tebrikler! 👏";
    } else {
      quizFeedback.textContent = "Tamam, sen beni benden iyi tanıyorsun. 🥹❤️";
      fireConfetti();
    }
  }

  btnRestart.addEventListener('click', () => {
    currentQ = 0;
    score = 0;
    quizResult.style.display = 'none';
    quizContainer.style.display = 'block';
    loadQuestion();
  });

  // İlk soruyu yükle
  loadQuestion();

});
