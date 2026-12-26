/* ===================================================
   VetAssist Pro v2.0 – Clinical Cases & 5 Simulations
   Includes Rx Builder, Allergy Guard & Vital Monitor HUD
   =================================================== */

const Cases = {
  simCases: {
    sim1: {
      id: 'sim1', difficulty: 'Orta', species: 'Köpek',
      title: '2 yaşında Erkek Golden Retriever',
      chief: 'Kusma ve iştahsızlık (3 gündür)',
      desc: 'Sahibi köpeğin 3 gündür aralıklı kustuğunu, yem yemediğini, halsiz göründüğünü bildiriyor. Önceki gün çiğ et yediği öğreniliyor.',
      tags: ['Gastroenteroloji', 'Acil', 'Köpek'],
      baseVitals: { temp: '38.7°C', hr: '112 at/dk', rr: '28/dk' },
      steps: [
        {
          q: 'Anamnez: Hangi soruları öncelikle sorarsınız?',
          options: [
            { text: 'Süre, dışkı değişikliği, aşı durumu ve yabancı cisim/toksin maruziyeti', correct: true, feedback: 'Mükemmel! Tam anamnez; yabancı cisim, parvovirus, pankreatit ve diyet kaynaklı nedenleri ayırt etmenin temelidir.' },
            { text: 'Sadece kusmanın rengini sorarım', correct: false, feedback: 'Yetersiz. Süre, sıklık, dışkı karakteri ve çevre faktörleri mutlaka sorgulanmalıdır.' },
            { text: 'Anamnez almadan doğrudan ilaca geçerim', correct: false, feedback: 'Anamnez atlanırsa yabancı cisim veya toksikasyon gibi hayati durumlar gözden kaçar.' }
          ]
        },
        {
          q: 'Fiziksel Muayene: Öncelikli değerlendirmeniz nedir?',
          options: [
            { text: 'Vital bulgular, mukozalar/CRT, hidrasyon yüzdesi ve batın palpasyonu', correct: true, feedback: 'Doğru! Sistemik muayene ve batın palpasyonu; ağrı, kitle veya meteorizmi saptamak için kritiktir.' },
            { text: 'Sadece kulak ve diş muayenesi', correct: false, feedback: 'Kusma vakalarında hidrasyon ve batın değerlendirmesi önceliklidir.' },
            { text: 'Muayenesiz doğrudan antibiyotik enjeksiyonu', correct: false, feedback: 'Ampirik tedavi öncesi klinik değerlendirme şarttır.' }
          ]
        },
        {
          q: 'Laboratuvar: Hangi test panelini istersiniz?',
          options: [
            { text: 'CBC, biyokimya (ALT, BUN, Kreatinin), elektrolitler ve Spec cPL', correct: true, feedback: 'Harika! Pankreatit, dehidrasyon, organ tutulumu ve elektrolit dengesini netleştirir.' },
            { text: 'Hiç test istemeden 1 hafta beklerim', correct: false, feedback: '3 gündür kusan hastada sıvı-elektrolit bozukluğu ve pankreatit riski vardır.' },
            { text: 'Yalnızca idrar stribi', correct: false, feedback: 'İdrar analizi yardımcıdır fakat CBC/biyokimya ve lipaz yerini tutmaz.' }
          ]
        },
        {
          q: 'Tedavi: İlk yaklaşımınız hangisidir?',
          options: [
            { text: 'IV sıvı tedavisi, antiemetik (Maropitant) ve düşük yağlı bland diyet', correct: true, feedback: 'Doğru! Sıvı-elektrolit dengesi ve antiemetik tedavi akut gastroenteritin temel taşıdır.' },
            { text: 'Yüksek doz kortikosteroid + NSAID', correct: false, feedback: 'NSAID + steroid kombinasyonu ağır GI ülser ve perforasyona yol açar!' },
            { text: 'Oral amoksisilin + yağlı ev yemeği', correct: false, feedback: 'Yağlı gıda pankreatiti ve kusmayı şiddetlendirir; rutin antibiyotik gereksizdir.' }
          ]
        }
      ],
      diagnosis: 'Akut Gastroenterit',
      treatment: 'IV Ringer Laktat, Maropitant 1 mg/kg SC/IV, mide koruyucu (Omeprazol), düşük yağlı bland diyet.'
    },
    sim2: {
      id: 'sim2', difficulty: 'Zor', species: 'Kedi',
      title: '11 yaşında Dişi Kedi (PU/PD)',
      chief: 'Aşırı su içme, sık idrar ve kilo kaybı',
      desc: 'Ev kedisi 3 haftadır çok su içiyor, kum kabı hızlı doluyor. İştah değişken, tüyler mat görünüyor.',
      tags: ['Endokrinoloji', 'Böbrek', 'Kedi'],
      baseVitals: { temp: '38.2°C', hr: '198 at/dk', rr: '32/dk' },
      steps: [
        {
          q: 'Bu belirti kümesinde hangi 3 ana diferansiyel tanıyı ilk sıraya alırsınız?',
          options: [
            { text: 'Kronik Böbrek Hastalığı (KBH), Diyabetes Mellitus ve Hipertiroidizm', correct: true, feedback: 'Harika! Yaşlı kedide PU/PD + kilo kaybının klasik üçlüsü budur.' },
            { text: 'Parvovirus, Lyme ve GDV', correct: false, feedback: 'Bu hastalıklar yaşlı kedide kronik PU/PD tablosunu açıklamaz.' },
            { text: 'Basit tüy yumağı ve vitamin eksikliği', correct: false, feedback: 'Kilo kaybı ve poliüri sistemik araştırma gerektirir.' }
          ]
        },
        {
          q: 'Hangi tanı seti ayrımı kesinleştirir?',
          options: [
            { text: 'BUN, Kreatinin, SDMA, Glukoz/Fruktosamin, Total T4, İdrar Özgül Ağırlığı (USG) & Tansiyon', correct: true, feedback: 'Mükemmel! Böbrek, tiroid ve glisemik durumu tek panelde netleştirir.' },
            { text: 'Sadece dışkı parazit bakısı', correct: false, feedback: 'Endokrin ve renal nedenleri dışlamaz.' },
            { text: 'Yalnızca akciğer grafisi', correct: false, feedback: 'Primer tanısal test biyokimya + T4 + idrar analizidir.' }
          ]
        },
        {
          q: 'Sonuçlar: Kreatinin 2.8 mg/dL, BUN 44, Fosfor 6.4, USG 1.014, T4 normal, Glukoz 118. Yorumunuz?',
          options: [
            { text: 'IRIS Evre 2 Kronik Böbrek Hastalığı (KBH)', correct: true, feedback: 'Doğru! Kedide Kreatinin 1.6–2.8 mg/dL IRIS Evre 2 ile uyumludur; düşük USG böbrek konsantrasyon kaybını doğrular.' },
            { text: 'Diyabetes Mellitus', correct: false, feedback: 'Glukoz 118 mg/dL normaldir.' },
            { text: 'Hipertiroidizm', correct: false, feedback: 'Total T4 normal olduğu için öncelikli değil (ancak gizli olabileceğinden izlem gerekir).' }
          ]
        },
        {
          q: 'Uzun dönem yönetimde en doğru temel yaklaşım?',
          options: [
            { text: 'Renal diyet, fosfat kontrolü, bol su ve proteinüri/tansiyon takibi', correct: true, feedback: 'Harika! Renal diyet yaşam süresini anlamlı uzatan en kanıtlı müdahaledir.' },
            { text: 'Uzun süreli yüksek doz Meloksikam', correct: false, feedback: 'NSAIDler KBH hastasında böbrek hasarını hızlandırır.' },
            { text: 'Su kısıtlaması', correct: false, feedback: 'KBH hastasında su ASLA kısıtlanmaz; dehidrasyon ölümcüldür!' }
          ]
        }
      ],
      diagnosis: 'Kronik Böbrek Hastalığı (IRIS Evre 2)',
      treatment: 'Renal diyet, Benazepril (proteinüri varsa), fosfat bağlayıcı, düzenli tansiyon ve kreatinin kontrolü.'
    },
    sim3: {
      id: 'sim3', difficulty: 'Kolay', species: 'Tavşan',
      title: '1 yaşında Erkek Hollanda Lop Tavşan',
      chief: '18 saattir yememe ve dışkı çıkarmama',
      desc: 'Tavşan köşede kambur duruyor, diş gıcırdatıyor. Dün yeni bir mama denenmiş.',
      tags: ['Egzotik', 'Gastroenteroloji', 'ACİL'],
      baseVitals: { temp: '38.1°C', hr: '240 at/dk', rr: '56/dk' },
      steps: [
        {
          q: 'Diş gıcırdatma (bruksizm) ve kambur duruş tavşanda neyi gösterir?',
          options: [
            { text: 'Şiddetli ağrı ve GI staz / ileus aciliyetini', correct: true, feedback: 'Doğru! Tavşanlar ağrıyı gizler; diş gıcırdatma ciddi abdominal ağrı işaretidir.' },
            { text: 'Mutluluk belirtisi', correct: false, feedback: 'Kambur duruş ve yememeyle birlikte bruksizm acil ağrı göstergesidir.' },
            { text: 'Normal uyku hali', correct: false, feedback: '18 saat yememe tavşan için acil müdahale gerektirir.' }
          ]
        },
        {
          q: 'Bu tavşanda HANGİ antibiyotik KESİNLİKLE verilmemelidir?',
          options: [
            { text: 'Oral Amoksisilin / Penisilin türevleri', correct: true, feedback: 'Çok önemli! Oral penisilinler tavşanlarda ölümcül GI disbiyozis ve enterotoksemiye neden olur.' },
            { text: 'Enrofloksasin (gerekiyorsa)', correct: false, feedback: 'Enrofloksasin tavşanlarda güvenle kullanılabilen bir florokinolondur.' },
            { text: 'Hiçbiri, hepsi güvenlidir', correct: false, feedback: 'Beta-laktamlar tavşanda ölümcüldür!' }
          ]
        },
        {
          q: 'Radyografide mekanik tıkanıklık yok. Doğru tedavi planı?',
          options: [
            { text: 'Sıvı desteği, analjezi (Meloksikam), Critical Care şırınga besleme ve prokinetik', correct: true, feedback: 'Tebrikler! Ağrı kontrolü ve lifli destek besleme bağırsak motilitesini yeniden başlatır.' },
            { text: '48 saat aç bırakıp beklemek', correct: false, feedback: 'Tavşanlarda açlık hızla hepatik lipidoza ve ölüme yol açar!' },
            { text: 'Yüksek şekerli meyve püresi vermek', correct: false, feedback: 'Basit şekerler Clostridium çoğalmasını tetikler.' }
          ]
        }
      ],
      diagnosis: 'Tavşanda GI Staz (İleus)',
      treatment: 'IV/SC sıvı, Meloksikam analjezi, lifli Critical Care besleme, ısı desteği ve sınırsız timothy otu.'
    },
    sim4: {
      id: 'sim4', difficulty: 'Zor', species: 'Köpek',
      title: '6 yaşında Erkek Alman Çoban Köpeği',
      chief: 'Başarısız öğürme ve hızla şişen karın',
      desc: 'Yemek sonrası ani huzursuzluk, salya akışı, karında davul gibi gerginlik ve hızlı nefes alma.',
      tags: ['ACİL', 'Cerrahi', 'GDV'],
      baseVitals: { temp: '38.9°C', hr: '168 at/dk', rr: '48/dk' },
      steps: [
        {
          q: 'Bu klinik tablonun en kritik ön tanısı nedir?',
          options: [
            { text: 'Gastrik Dilatasyon-Volvulus (GDV)', correct: true, feedback: 'Doğru! Büyük derin göğüslü ırkta verimsiz öğürme + timpanik karın GDV klasik tablosudur.' },
            { text: 'Hafif gıda intoleransı', correct: false, feedback: 'Taşikardi ve karın distansiyonu hayati acildir.' },
            { text: 'İdrar yolu enfeksiyonu', correct: false, feedback: 'Klinik bulgular akut üst GI torsiyonunu işaret eder.' }
          ]
        },
        {
          q: 'İlk 5 dakikada yapmanız gereken EN KRİTİK işlem?',
          options: [
            { text: 'Çift geniş çaplı kraniyal IV kateter + şok sıvı resüsitasyonu + dekompresyon', correct: true, feedback: 'Harika! GDV hastasında kaudal vena kava basılı olduğundan ön bacak (sefalik) venlerden agresif sıvı verilir.' },
            { text: 'Önce 1 saat boyunca MR çektirmek', correct: false, feedback: 'Stabilizasyon öncesi uzun görüntüleme hastanın ölümüne neden olur.' },
            { text: 'Ağızdan bol su içirmek', correct: false, feedback: 'Mide zaten kapalı ve gaz doludur; aspirasyon ve rüptür riski oluşur.' }
          ]
        },
        {
          q: 'Hangi radyografi pozisyonu GDV tanısını ("double bubble") en net gösterir?',
          options: [
            { text: 'Sağ lateral abdominal grafi', correct: true, feedback: 'Doğru! Sağ lateralde gazla dolu pilor dorsale ve kraniyale yer değiştirerek tipik çift kabarcık görüntüsü verir.' },
            { text: 'Sadece toraks dorsoventral grafi', correct: false, feedback: 'Abdominal sağ lateral grafi altın standarttır.' },
            { text: 'Kafa grafisi', correct: false, feedback: 'İlgisiz.' }
          ]
        },
        {
          q: 'Cerrahi sonrası nüksü önlemek için hangi işlem zorunludur?',
          options: [
            { text: 'İnsizyonel gastropeksi (mideyi sağ karın duvarına tespit)', correct: true, feedback: 'Tebrikler! Gastropeksi yapılmazsa nüks oranı %55-80 arasındadır; yapıldığında <%5!' },
            { text: 'Sadece ilaçla taburcu etmek', correct: false, feedback: 'Cerrahi derotasyon ve gastropeksi olmadan GDV ölümcüldür.' },
            { text: 'Sistotomi', correct: false, feedback: 'Mesane operasyonu GDV ile ilgisizdir.' }
          ]
        }
      ],
      diagnosis: 'Gastrik Dilatasyon-Volvulus (GDV)',
      treatment: 'Şok sıvı bolusu, dekompresyon, EKG (VPC takibi) ve acil cerrahi derotasyon + gastropeksi.'
    },
    sim5: {
      id: 'sim5', difficulty: 'Zor', species: 'Kedi',
      title: '5 yaşında Erkek British Shorthair Kedi',
      chief: 'Açık ağızla soluma ve arka bacaklarda ani felç',
      desc: 'Aniden bağırmaya başlayan kedinin arka patileri soğuk ve solgun; nabız femoral arterde alınamıyor.',
      tags: ['Kardiyoloji', 'ACİL', 'Kedi'],
      baseVitals: { temp: '37.2°C', hr: '215 at/dk', rr: '66/dk' },
      steps: [
        {
          q: 'Soğuk/solgun arka patiler + femoral nabız yokluğu neyi gösterir?',
          options: [
            { text: 'HKM kaynaklı Arteriyel Tromboembolizm (ATE / Saddle Thrombus)', correct: true, feedback: 'Mükemmel! British Shorthair kedide akut dispne + ağrılı arka bacak paralizi klasik ATE tablosudur.' },
            { text: 'Basit kalça burkulması', correct: false, feedback: 'Nabız yokluğu ve soğuk patiler vasküler tıkanıklık işaretidir.' },
            { text: 'Kulak enfeksiyonu', correct: false, feedback: 'İlgisiz.' }
          ]
        },
        {
          q: 'Bu stresli ve dispneik kedide ilk yaklaşımınız?',
          options: [
            { text: 'Oksijen + güçlü opioid analjezi + Furosemid (ödem şüphesinde); minimum stres', correct: true, feedback: 'Doğru! ATE aşırı ağrılıdır ve stres akut pulmoner ödemden ölüme yol açabilir.' },
            { text: 'Zorla sırt üstü yatırıp uzun süre röntgen çekmek', correct: false, feedback: 'Stresli kedi manipülasyonda kardiyak arrest olabilir!' },
            { text: 'Hızlı yüksek hacimli IV sıvı yüklemesi', correct: false, feedback: 'Kardiyojenik pulmoner ödemi ölümcül şekilde ağırlaştırır!' }
          ]
        },
        {
          q: 'Uzun dönem yeni tromboz profilaksisinde hangi antiplatelet ilk seçenektir?',
          options: [
            { text: 'Klopidogrel (18.75 mg/kedi SID PO)', correct: true, feedback: 'Doğru! ACVIM kılavuzuna göre Klopidogrel, ATE nüksünü azaltmada ilk seçenek antiplatelettir.' },
            { text: 'Parasetamol', correct: false, feedback: 'Parasetamol kedilerde ÖLÜMCÜLDÜR!' },
            { text: 'Karprofen', correct: false, feedback: 'Karprofen kedilerde önerilmez.' }
          ]
        }
      ],
      diagnosis: 'Hipertrofik Kardiyomiyopati (HKM) & Arteriyel Tromboembolizm (ATE)',
      treatment: 'O2 + opioid analjezi + Furosemid; stabilizasyon sonrası ekokardiyografi ve Klopidogrel.'
    }
  },

  render(container, params = {}) {
    const user = DB.users.getCurrentUser();
    const cases = DB.cases.getAll();
    const patients = DB.patients.getAll();
    const isStudent = user?.role === 'student';

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">${isStudent ? 'Klinik Vaka Simülatörü' : 'Klinik Vakalar'}</h1>
          <p class="page-subtitle">${isStudent ? '5 interaktif gerçekçi acil & iç hastalıkları vakası' : `${cases.length} kayıtlı klinik vaka`}</p>
        </div>
        <div class="page-header-right">
          ${!isStudent ? `<button class="btn btn-primary" onclick="Cases.showNewCaseModal()"><i data-lucide="plus"></i>Yeni Vaka</button>` : ''}
        </div>
      </div>
      ${isStudent ? this.renderStudentCases() : `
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
        <div id="cases-list" style="display:flex;flex-direction:column;gap:var(--space-3);">
          ${this.renderCaseCards(cases, patients)}
        </div>
      `}
    `;
    UI.refreshIcons(container);
  },

  renderStudentCases() {
    const difficultyColors = { 'Kolay': 'success', 'Orta': 'warning', 'Zor': 'danger' };
    const list = Object.values(this.simCases);
    return `
      <div class="disease-grid">
        ${list.map(c => `
          <div class="disease-card" onclick="Cases.startSimulation('${c.id}')">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-3);">
              <span style="font-size:30px;">${UI.speciesEmoji(c.species)}</span>
              <span class="badge-tag ${difficultyColors[c.difficulty]}">${c.difficulty}</span>
            </div>
            <div class="disease-name">${c.title}</div>
            <div class="disease-system">${c.chief}</div>
            <div class="disease-preview">${c.desc}</div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:var(--space-3);">
              ${c.tags.map(t => `<span class="badge-tag muted">${t}</span>`).join('')}
              <span class="badge-tag accent">${c.steps.length} Adım</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  startSimulation(caseId) {
    const sim = this.simCases[caseId];
    if (!sim) { UI.showToast('Vaka bulunamadı', 'warning'); return; }
    this._sim = { sim, stepIdx: 0, correct: 0, stability: 75 };
    this.renderSimStep();
  },

  renderSimStep() {
    const st = this._sim;
    const { sim, stepIdx, stability } = st;
    if (stepIdx >= sim.steps.length) {
      this.renderSimResult();
      return;
    }
    const step = sim.steps[stepIdx];
    const letters = ['A', 'B', 'C', 'D'];
    const stabColor = stability >= 70 ? '#22c55e' : stability >= 45 ? '#f59e0b' : '#ef4444';

    document.getElementById('page-content').innerHTML = `
      <div class="sim-container">
        <button class="btn btn-ghost btn-sm" onclick="navigateTo('cases')" style="margin-bottom: var(--space-3);">
          <i data-lucide="arrow-left"></i>Tüm Vakalar
        </button>

        <div class="sim-hud">
          <div class="sim-vital-box">
            <div class="sim-vital-label">Hasta Stabilitesi</div>
            <div class="sim-vital-val" style="color:${stabColor};">${stability}%</div>
            <div class="sim-stability-bar"><div class="sim-stability-fill" style="width:${stability}%;background:${stabColor};"></div></div>
          </div>
          <div class="sim-vital-box"><div class="sim-vital-label">Ateş</div><div class="sim-vital-val">${sim.baseVitals.temp}</div></div>
          <div class="sim-vital-box"><div class="sim-vital-label">KTA</div><div class="sim-vital-val">${sim.baseVitals.hr}</div></div>
          <div class="sim-vital-box"><div class="sim-vital-label">SS</div><div class="sim-vital-val">${sim.baseVitals.rr}</div></div>
        </div>

        <div class="sim-case-card">
          <div class="sim-case-title">${UI.speciesEmoji(sim.species)} ${sim.title}</div>
          <div class="sim-case-desc">${sim.desc}</div>
        </div>

        <div style="display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-4);">
          <span class="mono" style="font-size:var(--font-size-xs);color:var(--text-secondary);">Adım ${stepIdx + 1} / ${sim.steps.length}</span>
          <div class="progress-bar-wrap" style="flex:1;"><div class="progress-bar" style="width:${((stepIdx + 1) / sim.steps.length) * 100}%;"></div></div>
        </div>

        <div class="sim-step">
          <div class="sim-step-title"><i data-lucide="help-circle"></i>${step.q}</div>
          <div class="sim-options" id="sim-options">
            ${step.options.map((opt, i) => `
              <button class="quiz-option" onclick="Cases.answerSim(${i})">
                <div class="quiz-option-letter">${letters[i]}</div>
                <span>${opt.text}</span>
              </button>
            `).join('')}
          </div>
          <div id="sim-feedback" class="sim-feedback" style="display:none;margin-top:var(--space-4);"></div>
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('page-content'));
  },

  answerSim(optionIndex) {
    const st = this._sim;
    const step = st.sim.steps[st.stepIdx];
    const chosen = step.options[optionIndex];
    const isCorrect = !!chosen.correct;
    if (isCorrect) {
      st.correct++;
      st.stability = Math.min(100, st.stability + 10);
    } else {
      st.stability = Math.max(20, st.stability - 18);
    }

    document.querySelectorAll('#sim-options .quiz-option').forEach((btn, i) => {
      btn.disabled = true;
      if (step.options[i].correct) btn.classList.add('correct');
      else if (i === optionIndex) btn.classList.add('wrong');
    });

    const fb = document.getElementById('sim-feedback');
    if (fb) {
      const correctOpt = step.options.find(o => o.correct);
      fb.style.display = 'block';
      fb.className = `sim-feedback ${isCorrect ? '' : 'wrong'}`;
      fb.innerHTML = `
        <div><strong>${isCorrect ? '✅ Doğru Karar!' : '❌ Kritik Hata'}</strong></div>
        <p style="margin-top:6px;line-height:1.5;">${isCorrect ? chosen.feedback : chosen.feedback + ' — <em>Doğru yaklaşım: ' + correctOpt.text + '</em>'}</p>
        <button class="btn btn-primary btn-sm" style="margin-top:var(--space-3);" onclick="Cases.nextSimStep()">
          ${st.stepIdx + 1 < st.sim.steps.length ? 'Sonraki Adım →' : 'Vaka Sonucunu Gör →'}
        </button>
      `;
    }
  },

  nextSimStep() {
    this._sim.stepIdx++;
    this.renderSimStep();
  },

  renderSimResult() {
    const { sim, correct, stability } = this._sim;
    const score = Math.round((correct / sim.steps.length) * 100);
    const user = DB.users.getCurrentUser();
    if (user) {
      DB.quizHistory.save({ userId: user.id, type: 'case', caseId: sim.id, score, correctCount: correct, total: sim.steps.length, date: new Date().toISOString() });
      DB.stats.updateStudy(user.id, 'case', score);
    }
    document.getElementById('page-content').innerHTML = `
      <div class="sim-container">
        <button class="btn btn-ghost btn-sm" onclick="navigateTo('cases')" style="margin-bottom:var(--space-4);">
          <i data-lucide="arrow-left"></i>Vakalar
        </button>
        <div class="case-report" style="text-align:center;padding:var(--space-8);">
          <div style="font-size:60px;margin-bottom:var(--space-3);">${score >= 75 ? '🎉' : score >= 50 ? '📚' : '💪'}</div>
          <h2>${score >= 75 ? 'Klinik Başarı!' : score >= 50 ? 'İyi Yaklaşım' : 'Tekrar Çalışalım'}</h2>
          <div class="mono" style="font-size:3rem;font-weight:900;color:var(--accent);margin:8px 0;">%${score}</div>
          <p style="color:var(--text-secondary);margin-bottom:var(--space-5);">${correct}/${sim.steps.length} doğru karar · Final Stabilite: <strong>%${stability}</strong> · <strong>+40 XP</strong></p>
          <div style="background:var(--surface);border-radius:var(--radius-md);padding:var(--space-5);text-align:left;margin-bottom:var(--space-5);">
            <div style="margin-bottom:10px;"><strong>Kesin Tanı:</strong> ${sim.diagnosis}</div>
            <div><strong>Önerilen Tedavi:</strong> ${sim.treatment}</div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-outline" onclick="navigateTo('cases')">Diğer Vakalar</button>
            <button class="btn btn-primary" onclick="Cases.startSimulation('${sim.id}')"><i data-lucide="refresh-cw"></i>Tekrar Çöz</button>
          </div>
        </div>
      </div>
    `;
    UI.refreshIcons(document.getElementById('page-content'));
  },

  /* ---------- Clinical Cases (Vet) ---------- */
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
              <div class="case-id mono">Vaka #${c.caseNo || c.id.slice(-6).toUpperCase()}</div>
              <div class="case-title">${c.chiefComplaint || '—'}</div>
            </div>
            ${UI.statusBadge(c.status || 'open')}
          </div>
          <div style="display:flex;align-items:center;gap:var(--space-3);margin:var(--space-3) 0;font-size:var(--font-size-sm);color:var(--text-secondary);">
            ${patient ? `<span>${UI.speciesEmoji(patient.species)} ${patient.name}</span> · ` : ''}
            <span>${c.diagnoses || 'Tanı belirlenmedi'}</span>
          </div>
          <div class="case-meta">
            <span class="badge-tag muted"><i data-lucide="calendar"></i>${UI.formatDate(c.createdAt)}</span>
            ${(c.medications || []).length > 0 ? `<span class="badge-tag accent"><i data-lucide="pill"></i>${c.medications.length} İlaç / Rx</span>` : ''}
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
    const list = document.getElementById('cases-list');
    if (list) {
      list.innerHTML = this.renderCaseCards(results, DB.patients.getAll());
      UI.refreshIcons(list);
    }
  },

  renderDetail(container, params = {}) {
    const cas = DB.cases.getById(params.caseId);
    if (!cas) { container.innerHTML = UI.emptyState('alert-circle', 'Vaka Bulunamadı', ''); return; }
    const patient = DB.patients.getById(cas.patientId);
    const meds = cas.medications || [];

    // Check interactions among prescribed meds in this case
    const interactions = this.checkCaseInteractions(meds, patient);

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left" style="flex-direction:row;align-items:center;gap:var(--space-3);">
          <button class="btn btn-ghost btn-icon" onclick="navigateTo('cases')" title="Geri"><i data-lucide="arrow-left"></i></button>
          <div>
            <h1 class="page-title mono">Vaka #${cas.caseNo || cas.id.slice(-6).toUpperCase()}</h1>
            <p class="page-subtitle">${patient ? `${UI.speciesEmoji(patient.species)} ${patient.name} · ${patient.species} · ${patient.weight || '—'} kg` : '—'}</p>
          </div>
        </div>
        <div class="page-header-right" style="flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="Cases.copySOAP('${cas.id}')"><i data-lucide="copy"></i>SOAP Kopyala</button>
          <button class="btn btn-outline btn-sm" onclick="Cases.showOwnerSummaryModal('${cas.id}')"><i data-lucide="message-circle"></i>Sahip Özeti</button>
          <button class="btn btn-primary btn-sm" onclick="Cases.printPrescription('${cas.id}')"><i data-lucide="file-text"></i>Reçete (Rx)</button>
          <button class="btn btn-outline btn-sm" onclick="Cases.printCase('${cas.id}')"><i data-lucide="printer"></i>Rapor</button>
          <button class="btn btn-outline btn-sm" onclick="Cases.toggleStatus('${cas.id}')">
            ${cas.status === 'closed' ? '<i data-lucide="rotate-ccw"></i>Yeniden Aç' : '<i data-lucide="check-circle"></i>Kapat'}
          </button>
          <button class="btn btn-danger btn-sm" onclick="Cases.deleteCase('${cas.id}')"><i data-lucide="trash-2"></i></button>
        </div>
      </div>

      ${interactions.map(ix => `
        <div class="alert-box ${ix.severity === 'severe' ? 'danger' : 'warning'}" style="margin-bottom:var(--space-4);">
          <i data-lucide="shield-alert"></i>
          <div><strong>${ix.title}:</strong> ${ix.desc}</div>
        </div>
      `).join('')}

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:var(--space-5);">
        <div class="card">
          <div class="card-header"><div class="card-title"><i data-lucide="file-text"></i>Anamnez & Başvuru</div></div>
          <div class="card-body">
            <div class="info-item" style="margin-bottom:var(--space-4);">
              <span class="info-label">Başvuru Nedeni</span>
              <span class="info-value">${cas.chiefComplaint || '—'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Anamnez</span>
              <p style="font-size:var(--font-size-sm);color:var(--text-secondary);line-height:1.7;margin-top:4px;">${cas.anamnesis || '—'}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title"><i data-lucide="activity"></i>Fiziksel Muayene & Vital</div></div>
          <div class="card-body">
            ${cas.vitals ? `
              <div class="info-grid" style="margin-bottom:var(--space-4);">
                ${cas.vitals.temp ? `<div class="info-item"><span class="info-label">Ateş</span><span class="info-value mono">${cas.vitals.temp}°C</span></div>` : ''}
                ${cas.vitals.hr ? `<div class="info-item"><span class="info-label">KTA</span><span class="info-value mono">${cas.vitals.hr} at/dk</span></div>` : ''}
                ${cas.vitals.rr ? `<div class="info-item"><span class="info-label">SS</span><span class="info-value mono">${cas.vitals.rr}/dk</span></div>` : ''}
                ${cas.vitals.weight ? `<div class="info-item"><span class="info-label">Kilo</span><span class="info-value mono">${cas.vitals.weight} kg</span></div>` : ''}
              </div>
            ` : ''}
            <div class="info-item">
              <span class="info-label">Bulgular</span>
              <p style="font-size:var(--font-size-sm);color:var(--text-secondary);line-height:1.7;margin-top:4px;">${cas.physicalExam || '—'}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div class="card-title"><i data-lucide="search"></i>Tanı</div></div>
          <div class="card-body">
            <div class="info-item" style="margin-bottom:var(--space-4);">
              <span class="info-label">Ön Tanı</span>
              <span class="info-value" style="font-weight:700;color:var(--accent);">${cas.diagnoses || '—'}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Diferansiyel Tanılar</span>
              <p style="font-size:var(--font-size-sm);color:var(--text-secondary);margin-top:4px;">${cas.differentials || '—'}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="pill"></i>Tedavi & Reçete (Rx)</div>
            <button class="btn btn-primary btn-sm" onclick="Cases.showAddRxModal('${cas.id}')"><i data-lucide="plus"></i>İlaç Ekle</button>
          </div>
          <div class="card-body">
            <div class="info-item" style="margin-bottom:var(--space-4);">
              <span class="info-label">Tedavi Planı</span>
              <p style="font-size:var(--font-size-sm);color:var(--text-secondary);line-height:1.7;margin-top:4px;">${cas.treatment || '—'}</p>
            </div>
            ${meds.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);">Henüz reçeteye ilaç eklenmedi.</div>` : meds.map((m, idx) => `
              <div class="rx-item-card">
                <div>
                  <div style="font-weight:700;font-size:var(--font-size-sm);">${m.name}</div>
                  <div class="mono" style="font-size:11px;color:var(--text-secondary);">${m.dose} · ${m.route} · ${m.freq || ''} · ${m.duration || ''}</div>
                </div>
                <button class="btn btn-ghost btn-sm" style="color:var(--danger);" onclick="Cases.removeRxMed('${cas.id}', ${idx})"><i data-lucide="trash-2"></i></button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      ${this.renderBillingCard(cas.id)}
    `;
    UI.refreshIcons(container);
  },

  renderBillingCard(caseId) {
    const inv = DB.invoices.getByCase(caseId) || { caseId, vatRate: 10, items: [] };
    const subtotal = (inv.items || []).reduce((s, it) => s + (Number(it.qty) || 1) * (Number(it.price) || 0), 0);
    const vat = subtotal * ((inv.vatRate || 0) / 100);
    const total = subtotal + vat;
    return `
      <div class="card" style="margin-top:var(--space-5);" id="case-billing-card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="receipt"></i>Hizmet & Fatura Teklifi</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <select class="filter-select" style="padding:0.3rem 0.6rem;font-size:12px;" onchange="Cases.setInvoiceVat('${caseId}', this.value)">
              <option value="0" ${inv.vatRate === 0 ? 'selected' : ''}>KDV %0</option>
              <option value="10" ${inv.vatRate === 10 ? 'selected' : ''}>KDV %10</option>
              <option value="20" ${inv.vatRate === 20 ? 'selected' : ''}>KDV %20</option>
            </select>
            <button class="btn btn-outline btn-sm" onclick="Cases.showAddInvoiceItemModal('${caseId}')"><i data-lucide="plus"></i>Kalem Ekle</button>
            <button class="btn btn-primary btn-sm" onclick="Cases.printInvoice('${caseId}')"><i data-lucide="printer"></i>Teklif Yazdır</button>
          </div>
        </div>
        <div class="card-body">
          ${(inv.items || []).length === 0 ? `<div style="font-size:12px;color:var(--text-muted);">Henüz hizmet kalemi eklenmedi.</div>` : `
            <div class="crash-table-wrap">
              <table class="crash-table">
                <thead><tr><th>Hizmet / İşlem</th><th>Adet</th><th>Birim Fiyat</th><th>Tutar</th><th></th></tr></thead>
                <tbody>
                  ${inv.items.map((it, idx) => `
                    <tr>
                      <td><strong>${it.desc}</strong></td>
                      <td class="mono">${it.qty}</td>
                      <td class="mono">${Number(it.price).toLocaleString('tr-TR')} ₺</td>
                      <td class="mono" style="font-weight:700;color:var(--accent);">${(Number(it.qty) * Number(it.price)).toLocaleString('tr-TR')} ₺</td>
                      <td><button class="btn btn-ghost btn-sm" style="color:var(--danger);" onclick="Cases.removeInvoiceItem('${caseId}', ${idx})"><i data-lucide="x"></i></button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:20px;margin-top:14px;padding-top:12px;border-top:1px solid var(--border-light);flex-wrap:wrap;font-size:13px;">
              <span>Ara Toplam: <strong class="mono">${subtotal.toLocaleString('tr-TR')} ₺</strong></span>
              <span>KDV (%${inv.vatRate}): <strong class="mono">${vat.toLocaleString('tr-TR')} ₺</strong></span>
              <span style="font-size:15px;color:var(--accent);">Genel Toplam: <strong class="mono">${total.toLocaleString('tr-TR')} ₺</strong></span>
            </div>
          `}
        </div>
      </div>
    `;
  },

  showAddInvoiceItemModal(caseId) {
    const presets = [
      { desc: 'Genel Muayene', price: 750 },
      { desc: 'CBC + Biyokimya Paneli', price: 1400 },
      { desc: 'Abdominal USG', price: 1200 },
      { desc: 'Dijital Radyografi', price: 900 },
      { desc: 'IV Sıvı & Yatış / Gün', price: 1500 },
      { desc: 'Enjeksiyon / Uygulama', price: 350 },
      { desc: 'Karma / Kuduz Aşı', price: 850 },
    ];
    const body = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:var(--space-4);">
        ${presets.map(p => `<button type="button" class="chip" onclick="document.getElementById('inv-desc').value='${p.desc}';document.getElementById('inv-price').value='${p.price}';">${p.desc} (${p.price}₺)</button>`).join('')}
      </div>
      <div class="form-group"><label>Hizmet / Ürün *</label><input type="text" id="inv-desc" placeholder="Örn: Genel Muayene" /></div>
      <div class="form-row" style="margin-top:12px;">
        <div class="form-group"><label>Adet</label><input type="number" id="inv-qty" value="1" min="1" class="mono" /></div>
        <div class="form-group"><label>Birim Fiyat (₺)</label><input type="number" id="inv-price" placeholder="750" min="0" class="mono" /></div>
      </div>
    `;
    UI.openModal('Hizmet Kalemi Ekle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Cases.saveInvoiceItem('${caseId}')"><i data-lucide="plus"></i>Ekle</button>
    `);
  },

  saveInvoiceItem(caseId) {
    const desc = document.getElementById('inv-desc')?.value.trim();
    const qty = Math.max(1, parseInt(document.getElementById('inv-qty')?.value || '1', 10));
    const price = parseFloat(document.getElementById('inv-price')?.value || '0');
    if (!desc || isNaN(price) || price < 0) { UI.showToast('Geçerli hizmet ve tutar girin', 'error'); return; }
    const inv = DB.invoices.getByCase(caseId) || { id: DB.generateId(), caseId, vatRate: 10, items: [] };
    inv.items.push({ desc, qty, price });
    DB.invoices.save(inv);
    UI.closeModal();
    UI.showToast('Kalem eklendi', 'success');
    navigateTo('case-detail', { caseId });
  },

  removeInvoiceItem(caseId, idx) {
    const inv = DB.invoices.getByCase(caseId);
    if (!inv) return;
    inv.items = inv.items.filter((_, i) => i !== idx);
    DB.invoices.save(inv);
    navigateTo('case-detail', { caseId });
  },

  setInvoiceVat(caseId, val) {
    const inv = DB.invoices.getByCase(caseId) || { id: DB.generateId(), caseId, vatRate: 10, items: [] };
    inv.vatRate = parseInt(val, 10) || 0;
    DB.invoices.save(inv);
    navigateTo('case-detail', { caseId });
  },

  printInvoice(caseId) {
    const cas = DB.cases.getById(caseId);
    const inv = DB.invoices.getByCase(caseId);
    if (!cas || !inv || !inv.items.length) { UI.showToast('Yazdırılacak kalem yok', 'warning'); return; }
    const p = DB.patients.getById(cas.patientId);
    const owner = p ? DB.owners.getById(p.ownerId) : null;
    const clinic = DB.clinic.get();
    const subtotal = inv.items.reduce((s, it) => s + it.qty * it.price, 0);
    const vat = subtotal * ((inv.vatRate || 0) / 100);
    const total = subtotal + vat;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>Hizmet Dökümü - ${cas.caseNo}</title>
      <style>body{font-family:Arial,sans-serif;padding:36px;color:#111;max-width:720px;margin:0 auto}h1{margin:0;color:#1a3a5c}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ccc;padding:9px;text-align:left}th{background:#f1f5f9}.tot{margin-top:16px;text-align:right;font-size:14px}@media print{.no-print{display:none}}</style></head><body>
      <h1>${clinic.name}</h1><p style="color:#555;font-size:12px;">${clinic.address} · Tel: ${clinic.phone} · Tarih: ${new Date().toLocaleDateString('tr-TR')}</p>
      <hr/><p><strong>Vaka:</strong> ${cas.caseNo} | <strong>Hasta:</strong> ${p?.name || '—'} | <strong>Sahip:</strong> ${owner?.name || '—'}</p>
      <table><thead><tr><th>Hizmet / İşlem</th><th>Adet</th><th>Birim (₺)</th><th>Toplam (₺)</th></tr></thead>
      <tbody>${inv.items.map(it => `<tr><td>${it.desc}</td><td>${it.qty}</td><td>${Number(it.price).toLocaleString('tr-TR')}</td><td>${(it.qty * it.price).toLocaleString('tr-TR')}</td></tr>`).join('')}</tbody></table>
      <div class="tot">Ara Toplam: ${subtotal.toLocaleString('tr-TR')} ₺<br/>KDV (%${inv.vatRate}): ${vat.toLocaleString('tr-TR')} ₺<br/><strong style="font-size:17px;color:#0e7c7b;">GENEL TOPLAM: ${total.toLocaleString('tr-TR')} ₺</strong></div>
      <button class="no-print" onclick="window.print()" style="margin-top:20px;padding:9px 18px;background:#0e7c7b;color:#fff;border:none;border-radius:6px;cursor:pointer;">Yazdır / PDF</button>
      </body></html>`);
    win.document.close();
  },

  copySOAP(caseId) {
    const cas = DB.cases.getById(caseId);
    if (!cas) return;
    const p = DB.patients.getById(cas.patientId);
    const medsText = (cas.medications || []).map(m => `- ${m.name}: ${m.dose} (${m.route}, ${m.freq || ''}, ${m.duration || ''})`).join('\n');
    const soap = [
      `=== VetAssist Pro SOAP Özeti (${cas.caseNo || ''}) ===`,
      `Hasta: ${p?.name || '—'} (${p?.species || ''}, ${p?.breed || '—'}, ${p?.weight || '—'} kg)`,
      `S (Subjective): ${cas.chiefComplaint || '—'} | ${cas.anamnesis || ''}`,
      `O (Objective): T=${cas.vitals?.temp || '—'}°C HR=${cas.vitals?.hr || '—'} RR=${cas.vitals?.rr || '—'} | ${cas.physicalExam || '—'}`,
      `A (Assessment): ${cas.diagnoses || '—'} | Ayırıcı: ${cas.differentials || '—'}`,
      `P (Plan): ${cas.treatment || '—'}${medsText ? '\nİlaçlar:\n' + medsText : ''}`
    ].join('\n');
    navigator.clipboard?.writeText(soap)
      .then(() => UI.showToast('SOAP özeti panoya kopyalandı', 'success'))
      .catch(() => UI.showToast('Kopyalama desteklenmedi', 'warning'));
  },

  showOwnerSummaryModal(caseId) {
    const cas = DB.cases.getById(caseId);
    if (!cas) return;
    const p = DB.patients.getById(cas.patientId);
    const owner = p ? DB.owners.getById(p.ownerId) : null;
    const clinic = DB.clinic.get();
    const medsLines = (cas.medications || []).map(m => `• ${m.name}: ${m.dose} (${m.route}, ${m.freq || ''}, ${m.duration || ''})`).join('\n');
    const msg = `Merhaba ${owner?.name || ''}, ${p?.name || 'patili dostumuz'} için ${clinic.name} muayene özeti:\n\n` +
      `🩺 Değerlendirme: ${cas.diagnoses || cas.chiefComplaint || 'Kontrol'}\n` +
      (medsLines ? `💊 İlaç Planı:\n${medsLines}\n` : '') +
      (cas.treatment ? `📋 Evde Bakım Notu: ${cas.treatment}\n` : '') +
      `\n⚠️ İştahsızlık, tekrarlayan kusma, halsizlik veya solunum güçlüğü olursa lütfen hemen bizimle iletişime geçin.\nTel: ${clinic.phone}`;
    const digits = (owner?.phone || '').replace(/\D/g, '');
    const waPhone = digits.startsWith('0') ? '9' + digits : digits;
    const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`;

    UI.openModal('Hasta Sahibi Bakım Özeti', `
      <textarea id="owner-summary-text" rows="10" style="width:100%;padding:12px;border:1.5px solid var(--border);border-radius:var(--radius);background:var(--surface);color:var(--text-primary);font-size:13px;line-height:1.55;">${msg}</textarea>
    `, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
      <button class="btn btn-outline" onclick="PWA.share({ title: 'VetAssist Bakım Özeti', text: document.getElementById('owner-summary-text').value })"><i data-lucide="share-2"></i>Paylaş</button>
      <button class="btn btn-outline" onclick="navigator.clipboard?.writeText(document.getElementById('owner-summary-text').value); UI.showToast('Özet kopyalandı','success')"><i data-lucide="copy"></i>Kopyala</button>
      <a class="btn btn-success" href="${waUrl}" target="_blank" rel="noopener"><i data-lucide="message-circle"></i>WhatsApp</a>
    `);
  },

  checkCaseInteractions(meds, patient) {
    const warnings = [];
    const allergies = (patient?.allergies || '').toLowerCase();
    meds.forEach(m => {
      const dbDrug = MEDICATIONS_DB.find(d => d.id === m.drugId || d.name.toLowerCase() === (m.name || '').toLowerCase());
      if (!dbDrug) return;
      if (allergies && allergies !== 'yok') {
        if ((allergies.includes('penisilin') && dbDrug.drugClass === 'beta-lactam') ||
            (allergies.includes('nsaid') && dbDrug.drugClass === 'nsaid') ||
            (allergies.includes(dbDrug.name.toLowerCase()))) {
          warnings.push({
            severity: 'severe',
            title: `HASTA ALERJİ UYARISI (${patient.name})`,
            desc: `${patient.name} adlı hastanın "${patient.allergies}" alerjisi kayıtlıdır! "${dbDrug.name}" uygulaması kontrendikedir.`
          });
        }
      }
      DRUG_INTERACTIONS_DB.forEach(rule => {
        if (rule.species && patient?.species === rule.species && rule.drugId === dbDrug.id) {
          warnings.push(rule);
        }
      });
    });

    for (let i = 0; i < meds.length; i++) {
      for (let j = i + 1; j < meds.length; j++) {
        const d1 = MEDICATIONS_DB.find(d => d.id === meds[i].drugId || d.name.toLowerCase() === meds[i].name?.toLowerCase());
        const d2 = MEDICATIONS_DB.find(d => d.id === meds[j].drugId || d.name.toLowerCase() === meds[j].name?.toLowerCase());
        if (!d1 || !d2) continue;
        DRUG_INTERACTIONS_DB.forEach(rule => {
          if (rule.classes &&
            ((rule.classes[0] === d1.drugClass && rule.classes[1] === d2.drugClass) ||
             (rule.classes[1] === d1.drugClass && rule.classes[0] === d2.drugClass))) {
            warnings.push({ ...rule, title: `${rule.title} (${d1.name} + ${d2.name})` });
          }
        });
      }
    }
    return warnings;
  },

  showAddRxModal(caseId) {
    const cas = DB.cases.getById(caseId);
    const patient = DB.patients.getById(cas?.patientId);
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-group">
          <label>İlaç Seçin (İlaç Bankasından)</label>
          <select id="rx-drug-select" onchange="Cases.autofillRxDose('${caseId}')">
            <option value="">— Seçin —</option>
            ${MEDICATIONS_DB.map(d => `<option value="${d.id}">${d.name} (${d.group})</option>`).join('')}
          </select>
        </div>
        <div id="rx-allergy-alert"></div>
        <div class="form-row">
          <div class="form-group"><label>Doz (örn: 15 mg/kg / toplam mg)</label><input type="text" id="rx-dose" placeholder="10 mg/kg" /></div>
          <div class="form-group"><label>Yol</label><select id="rx-route"><option>PO</option><option>SC</option><option>IV</option><option>IM</option><option>Topikal</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Sıklık</label><select id="rx-freq"><option>SID (1x1)</option><option>BID (2x1)</option><option>TID (3x1)</option><option>QID (4x1)</option><option>Tek Doz</option></select></div>
          <div class="form-group"><label>Süre</label><input type="text" id="rx-duration" value="5 gün" /></div>
        </div>
        ${patient?.weight ? `<div style="font-size:12px;color:var(--text-muted);">Hasta ağırlığı: <strong>${patient.weight} kg</strong> — otomatik doz önerisi hesaplanır.</div>` : ''}
      </form>
    `;
    UI.openModal('Reçeteye İlaç Ekle (Rx)', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Cases.saveRxMed('${caseId}')"><i data-lucide="plus"></i>Ekle</button>
    `);
  },

  autofillRxDose(caseId) {
    const drugId = document.getElementById('rx-drug-select')?.value;
    const cas = DB.cases.getById(caseId);
    const patient = DB.patients.getById(cas?.patientId);
    const drug = MEDICATIONS_DB.find(d => d.id === drugId);
    const alertBox = document.getElementById('rx-allergy-alert');
    if (!drug) { if (alertBox) alertBox.innerHTML = ''; return; }
    const doseInp = document.getElementById('rx-dose');
    if (doseInp) {
      if (patient?.weight && drug.defaultDose) {
        const total = (patient.weight * drug.defaultDose).toFixed(2);
        doseInp.value = `${drug.defaultDose} mg/kg (${total} mg)`;
      } else {
        doseInp.value = `${drug.defaultDose || ''} mg/kg`;
      }
    }
    const existing = cas.medications || [];
    const checks = this.checkCaseInteractions([...existing, { drugId: drug.id, name: drug.name }], patient);
    if (alertBox) {
      alertBox.innerHTML = checks.map(c => `<div class="alert-box ${c.severity === 'severe' ? 'danger' : 'warning'}" style="margin:0 0 6px;"><i data-lucide="alert-triangle"></i><div><strong>${c.title}:</strong> ${c.desc}</div></div>`).join('');
      UI.refreshIcons(alertBox);
    }
  },

  saveRxMed(caseId) {
    const drugId = document.getElementById('rx-drug-select')?.value;
    const drug = MEDICATIONS_DB.find(d => d.id === drugId);
    if (!drug) { UI.showToast('İlaç seçin', 'error'); return; }
    const cas = DB.cases.getById(caseId);
    if (!cas) return;
    const meds = [...(cas.medications || [])];
    meds.push({
      drugId: drug.id,
      name: drug.name,
      dose: document.getElementById('rx-dose')?.value.trim() || '',
      route: document.getElementById('rx-route')?.value || 'PO',
      freq: document.getElementById('rx-freq')?.value || 'SID',
      duration: document.getElementById('rx-duration')?.value.trim() || ''
    });
    cas.medications = meds;
    DB.cases.save(cas);
    UI.closeModal();
    UI.showToast(`${drug.name} reçeteye eklendi`, 'success');
    navigateTo('case-detail', { caseId });
  },

  removeRxMed(caseId, idx) {
    const cas = DB.cases.getById(caseId);
    if (!cas) return;
    cas.medications = (cas.medications || []).filter((_, i) => i !== idx);
    DB.cases.save(cas);
    UI.showToast('İlaç kaldırıldı', 'info');
    navigateTo('case-detail', { caseId });
  },

  showNewCaseModal(patientId = null, prefill = {}) {
    const patients = DB.patients.getAll();
    const body = `
      <form id="case-form" style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-group">
          <label>Hasta *</label>
          <select id="c-patient" required>
            <option value="">Hasta seçin</option>
            ${patients.map(p => `<option value="${p.id}" ${p.id === patientId ? 'selected' : ''}>${UI.speciesEmoji(p.species)} ${p.name} (${p.species})</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label>Başvuru Nedeni *</label>
          <input type="text" id="c-chief" value="${prefill.chiefComplaint || ''}" placeholder="Ana şikayet..." required />
        </div>
        <div class="form-group">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <label>Anamnez</label>
            <button type="button" class="btn btn-ghost btn-sm voice-btn" onclick="UI.startDictation('c-anamnesis', this)"><i data-lucide="mic"></i>Sesle Yaz</button>
          </div>
          <textarea id="c-anamnesis" rows="3" placeholder="Hasta öyküsü..."></textarea>
        </div>
        <div class="form-group">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <label>Fiziksel Muayene Bulguları</label>
            <button type="button" class="btn btn-ghost btn-sm voice-btn" onclick="UI.startDictation('c-exam', this)"><i data-lucide="mic"></i>Sesle Yaz</button>
          </div>
          <textarea id="c-exam" rows="2" placeholder="Muayene bulguları..."></textarea>
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:var(--space-3);">
          <div class="form-group"><label>Ateş (°C)</label><input type="number" id="c-temp" placeholder="38.5" step="0.1" /></div>
          <div class="form-group"><label>KTA</label><input type="number" id="c-hr" placeholder="90" /></div>
          <div class="form-group"><label>SS</label><input type="number" id="c-rr" placeholder="22" /></div>
          <div class="form-group"><label>Kilo (kg)</label><input type="number" id="c-weight" placeholder="10" step="0.1" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Ön Tanı</label><input type="text" id="c-diag" value="${prefill.diagnoses || ''}" placeholder="Tanı..." /></div>
          <div class="form-group"><label>Diferansiyel Tanılar</label><input type="text" id="c-diff" value="${prefill.differentials || ''}" placeholder="Ayırıcı tanı..." /></div>
        </div>
        <div class="form-group"><label>Tedavi Planı</label><textarea id="c-treatment" rows="2" placeholder="Tedavi yaklaşımı..."></textarea></div>
      </form>
    `;
    UI.openModal('Yeni Klinik Vaka', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Cases.saveCase()"><i data-lucide="save"></i>Kaydet</button>
    `, 'modal-lg');
  },

  saveCase() {
    const patientId = document.getElementById('c-patient')?.value;
    const chief = document.getElementById('c-chief')?.value.trim();
    if (!patientId || !chief) { UI.showToast('Lütfen hasta ve başvuru nedenini girin', 'error'); return; }
    const caseObj = DB.cases.save({
      id: DB.generateId(),
      caseNo: 'VT-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-4),
      patientId, chiefComplaint: chief,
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
      medications: [], status: 'open',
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

  printPrescription(caseId) {
    const cas = DB.cases.getById(caseId);
    if (!cas) return;
    const patient = DB.patients.getById(cas.patientId);
    const owner = patient ? DB.owners.getById(patient.ownerId) : null;
    const clinic = DB.clinic.get();
    const user = DB.users.getCurrentUser();
    const win = window.open('', '_blank');
    if (!win) { UI.showToast('Açılır pencere engellendi', 'warning'); return; }
    win.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>Reçete - ${cas.caseNo}</title>
      <style>
        body{font-family:Georgia,serif;padding:42px;color:#1a1e2e;max-width:740px;margin:0 auto;}
        .hdr{display:flex;justify-content:space-between;border-bottom:3px solid #0e7c7b;padding-bottom:14px;margin-bottom:20px;}
        .clinic{font-size:20px;font-weight:bold;color:#1a3a5c;}
        .rx-symbol{font-size:38px;color:#0e7c7b;font-weight:bold;margin:16px 0 8px;}
        .meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px;background:#f4f6f9;padding:12px;border-radius:8px;font-family:Arial,sans-serif;}
        .med{padding:12px 0;border-bottom:1px dashed #cbd5e1;font-family:Arial,sans-serif;}
        .sig{margin-top:48px;text-align:right;font-family:Arial,sans-serif;font-size:13px;}
        @media print{.no-print{display:none}}
      </style></head><body>
      <div class="hdr">
        <div><div class="clinic">${clinic.name}</div><div style="font-size:12px;color:#555;">${clinic.address} · Tel: ${clinic.phone}</div></div>
        <div style="text-align:right;font-size:12px;color:#555;"><strong>Tarih:</strong> ${new Date().toLocaleDateString('tr-TR')}<br/><strong>Vaka:</strong> ${cas.caseNo || '—'}<br/><strong>Ruhsat:</strong> ${clinic.licenseNo}</div>
      </div>
      <div class="meta">
        <div><strong>Hasta:</strong> ${patient?.name || '—'} (${patient?.species || ''} · ${patient?.breed || ''})</div>
        <div><strong>Ağırlık:</strong> ${patient?.weight || '—'} kg</div>
        <div><strong>Sahip:</strong> ${owner?.name || '—'}</div>
        <div><strong>Telefon:</strong> ${owner?.phone || '—'}</div>
        <div style="grid-column:1/-1;"><strong>Tanı:</strong> ${cas.diagnoses || '—'}</div>
      </div>
      <div class="rx-symbol">℞</div>
      ${(cas.medications || []).length === 0 ? '<p style="font-family:Arial,sans-serif;color:#777;">Reçetede ilaç bulunmuyor.</p>' : cas.medications.map((m, i) => `
        <div class="med"><strong>${i + 1}. ${m.name}</strong> — ${m.dose}<br/><span style="font-size:12px;color:#555;">Uygulama: ${m.route} · Sıklık: ${m.freq || '—'} · Süre: ${m.duration || '—'}</span></div>
      `).join('')}
      ${cas.treatment ? `<div style="margin-top:18px;font-family:Arial,sans-serif;font-size:13px;"><strong>Genel Öneriler:</strong><br/>${cas.treatment}</div>` : ''}
      <div class="sig"><strong>${user?.name || 'Veteriner Hekim'}</strong><br/>İmza / Kaşe</div>
      <button class="no-print" onclick="window.print()" style="margin-top:24px;padding:10px 20px;background:#0e7c7b;color:#fff;border:none;border-radius:6px;cursor:pointer;">Yazdır / PDF Kaydet</button>
      </body></html>`);
    win.document.close();
  },

  printCase(caseId) {
    const cas = DB.cases.getById(caseId);
    const patient = cas?.patientId ? DB.patients.getById(cas.patientId) : null;
    const owner = patient?.ownerId ? DB.owners.getById(patient.ownerId) : null;
    const clinic = DB.clinic.get();
    const reportWin = window.open('', '_blank');
    if (!reportWin) { UI.showToast('Açılır pencere engellendi', 'warning'); return; }
    reportWin.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>Vaka Raporu - ${cas?.caseNo}</title>
      <style>body{font-family:Arial,sans-serif;padding:38px;color:#222}h1{color:#1a3a5c;border-bottom:2px solid #0e7c7b;padding-bottom:8px;margin-bottom:4px}h2{color:#0e7c7b;font-size:13px;text-transform:uppercase;margin-top:20px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.warning{background:#fff8e1;border-left:4px solid #f59e0b;padding:10px;margin-top:22px;font-size:11px}@media print{.no-print{display:none}}</style></head><body>
      <h1>${clinic.name} – Klinik Vaka Raporu</h1>
      <div style="font-size:12px;color:#666;margin-bottom:18px;">${clinic.address} | Tel: ${clinic.phone} | Vaka: <strong>${cas?.caseNo || '—'}</strong> | Tarih: ${new Date().toLocaleDateString('tr-TR')}</div>
      ${patient ? `<h2>Hasta</h2><div class="grid"><div><strong>Ad:</strong> ${patient.name}</div><div><strong>Tür/Irk:</strong> ${patient.species} · ${patient.breed || '—'}</div><div><strong>Kilo:</strong> ${patient.weight || '—'} kg</div><div><strong>Sahip:</strong> ${owner?.name || '—'} (${owner?.phone || ''})</div></div>` : ''}
      <h2>Klinik Bilgiler</h2><p><strong>Başvuru:</strong> ${cas?.chiefComplaint || '—'}</p><p><strong>Anamnez:</strong> ${cas?.anamnesis || '—'}</p><p><strong>Muayene:</strong> ${cas?.physicalExam || '—'}</p>
      <h2>Tanı & Tedavi</h2><p><strong>Ön Tanı:</strong> ${cas?.diagnoses || '—'}</p><p><strong>Diferansiyel:</strong> ${cas?.differentials || '—'}</p><p><strong>Tedavi:</strong> ${cas?.treatment || '—'}</p>
      ${(cas?.medications || []).length ? `<h2>İlaçlar</h2><ul>${cas.medications.map(m => `<li>${m.name} — ${m.dose} (${m.route}, ${m.freq || ''}, ${m.duration || ''})</li>`).join('')}</ul>` : ''}
      <div class="warning">⚠️ Bu rapor klinik dokümantasyon amaçlıdır. Tüm klinik kararlar veteriner hekim tarafından verilmelidir.</div>
      <button class="no-print" onclick="window.print()" style="margin-top:18px;padding:9px 18px;background:#0e7c7b;color:#fff;border:none;border-radius:6px;cursor:pointer;">Yazdır</button>
      </body></html>`);
    reportWin.document.close();
  }
};
