/* ===================================================
   VetAssist Pro v2.0 – Dashboard Module (Chart.js)
   =================================================== */

const Dashboard = {
  _charts: [],

  destroyCharts() {
    this._charts.forEach(c => { try { c.destroy(); } catch {} });
    this._charts = [];
  },

  render(container, params = {}) {
    this.destroyCharts();
    const user = DB.users.getCurrentUser();
    if (!user) return;

    if (user.role === 'vet') {
      this.renderVet(container, user);
    } else {
      this.renderStudent(container, user);
    }
  },

  renderVet(container, user) {
    const stats = DB.stats.getDashboard(user.id, 'vet');
    const todayAppts = DB.appointments.getTodayAppointments().sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const patients = DB.patients.getAll();
    const upcomingVaccinations = DB.vaccinations.getUpcoming(30);
    const reminders = DB.reminders.getByUser(user.id).filter(r => !r.done && !r.isCompleted);
    const recentPatients = patients.slice(0, 5);
    const firstNameDisplay = user.firstName || user.name.split(' ')[0];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

    container.innerHTML = `
      <!-- Welcome Banner -->
      <div class="welcome-banner" style="margin-bottom: var(--space-6);">
        <div class="welcome-text" style="position:relative;z-index:1;">
          <h2>${greeting}, Dr. ${firstNameDisplay}! <span class="pro-badge">PRO</span></h2>
          <p>${new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <div class="welcome-actions">
            <button class="welcome-btn danger" onclick="navigateTo('emergency')">
              <i data-lucide="siren"></i>Acil & EKG
            </button>
            <button class="welcome-btn" onclick="navigateTo('icu-board')">
              <i data-lucide="bed-double"></i>Yatış / ICU (${stats.activeICU || 0})
            </button>
            <button class="welcome-btn" onclick="navigateTo('body-map')">
              <i data-lucide="scan-heart"></i>Muayene & Kalp Sesi
            </button>
            <button class="welcome-btn" onclick="Cases.showNewCaseModal()">
              <i data-lucide="clipboard-plus"></i>Yeni Vaka
            </button>
          </div>
        </div>
        <div class="welcome-stats">
          <div class="welcome-stat">
            <div class="welcome-stat-val">${stats.totalPatients}</div>
            <div class="welcome-stat-lab">Toplam Hasta</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-val">${todayAppts.length}</div>
            <div class="welcome-stat-lab">Bugünkü Randevu</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-val">${stats.openCases}</div>
            <div class="welcome-stat-lab">Açık Vaka</div>
          </div>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="dashboard-grid" style="margin-bottom: var(--space-6);">
        <div class="stat-card" onclick="navigateTo('patients')">
          <div class="stat-card-header">
            <div class="stat-card-icon accent"><i data-lucide="heart-pulse"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${stats.totalPatients}</div>
          <div class="stat-card-label">Toplam Hasta</div>
          <div class="stat-card-trend up"><i data-lucide="trending-up"></i>${stats.newPatients} bu ay yeni</div>
        </div>
        <div class="stat-card" onclick="navigateTo('appointments')">
          <div class="stat-card-header">
            <div class="stat-card-icon primary"><i data-lucide="calendar"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${stats.todayAppointments}</div>
          <div class="stat-card-label">Bugünkü Randevular</div>
          <div class="stat-card-trend" style="color: var(--text-muted);">Takvimi aç</div>
        </div>
        <div class="stat-card" onclick="navigateTo('cases')">
          <div class="stat-card-header">
            <div class="stat-card-icon warning"><i data-lucide="clipboard-list"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${stats.openCases}</div>
          <div class="stat-card-label">Açık Vaka</div>
          <div class="stat-card-trend" style="color:var(--text-muted)">${stats.totalCases} toplam vaka</div>
        </div>
        <div class="stat-card" onclick="navigateTo('reminders')">
          <div class="stat-card-header">
            <div class="stat-card-icon danger"><i data-lucide="bell"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${reminders.length}</div>
          <div class="stat-card-label">Aktif Hatırlatıcı</div>
          <div class="stat-card-trend ${reminders.length > 0 ? 'up' : ''}" style="${reminders.length > 0 ? '' : 'color:var(--text-muted)'}">
            ${stats.upcomingVaccines} yaklaşan aşı
          </div>
        </div>
      </div>

      <!-- Analytics Charts -->
      <div class="analytics-grid">
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="pie-chart"></i>Tür Dağılımı</div>
          </div>
          <div class="card-body">
            <div class="chart-card-canvas">
              <canvas id="dash-species-chart"></canvas>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="activity"></i>Haftalık Klinik Aktivite</div>
            <span class="badge-tag accent">Canlı</span>
          </div>
          <div class="card-body">
            <div class="chart-card-canvas">
              <canvas id="dash-activity-chart"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card" style="margin-bottom: var(--space-6);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="zap"></i>Hızlı Klinik Araçlar</div>
        </div>
        <div class="card-body">
          <div class="quick-actions-grid">
            <div class="quick-action" onclick="navigateTo('icu-board')">
              <div class="quick-action-icon" style="background: var(--accent-ghost); color: var(--accent);">
                <i data-lucide="bed-double"></i>
              </div>
              <span>Yatış / ICU (${stats.activeICU || 0})</span>
            </div>
            <div class="quick-action" onclick="navigateTo('body-map')">
              <div class="quick-action-icon" style="background: var(--info-ghost); color: var(--info);">
                <i data-lucide="scan-heart"></i>
              </div>
              <span>Anatomi & Ses</span>
            </div>
            <div class="quick-action" onclick="navigateTo('emergency', {tab: 'ecg'})">
              <div class="quick-action-icon" style="background: var(--emergency-ghost); color: var(--emergency);">
                <i data-lucide="activity"></i>
              </div>
              <span>Canlı EKG</span>
            </div>
            <div class="quick-action" onclick="navigateTo('lab-info', {tab: 'bloodgas'})">
              <div class="quick-action-icon" style="background: var(--sky-ghost); color: var(--sky);">
                <i data-lucide="wind"></i>
              </div>
              <span>Kan Gazı</span>
            </div>
            <div class="quick-action" onclick="navigateTo('symptom-checker')">
              <div class="quick-action-icon" style="background: var(--purple-ghost); color: var(--purple);">
                <i data-lucide="git-branch"></i>
              </div>
              <span>Diferansiyel Tanı</span>
            </div>
            <div class="quick-action" onclick="navigateTo('calculator')">
              <div class="quick-action-icon" style="background: var(--warning-ghost); color: var(--warning);">
                <i data-lucide="calculator"></i>
              </div>
              <span>Doz Hesapla</span>
            </div>
            <div class="quick-action" onclick="navigateTo('patients'); setTimeout(() => Patients.showAddModal(), 80)">
              <div class="quick-action-icon" style="background: var(--primary-ghost); color: var(--primary);">
                <i data-lucide="user-plus"></i>
              </div>
              <span>Yeni Hasta</span>
            </div>
            <div class="quick-action" onclick="navigateTo('drug-bank', {tab: 'interactions'})">
              <div class="quick-action-icon" style="background: var(--danger-ghost); color: var(--danger);">
                <i data-lucide="shield-alert"></i>
              </div>
              <span>İlaç Etkileşim</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Content Grid -->
      <div class="dashboard-content">
        <div class="dashboard-main">
          <!-- Today's Appointments -->
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i data-lucide="calendar-check"></i>Bugünkü Randevular</div>
              <button class="btn btn-sm btn-ghost" onclick="navigateTo('appointments')">Takvimi Aç</button>
            </div>
            <div class="card-body" style="padding: var(--space-3) var(--space-4);">
              ${todayAppts.length === 0
                ? `<div style="padding: var(--space-5); color: var(--text-muted); font-size: var(--font-size-sm); text-align: center;">Bugün için randevu yok</div>`
                : todayAppts.map(appt => {
                    const patient = DB.patients.getById(appt.patientId);
                    const owner = DB.owners.getById(appt.ownerId);
                    return `
                      <div class="appointment-item" onclick="navigateTo('patient-detail', {patientId: '${appt.patientId}'})">
                        <div class="appt-time">
                          <div class="hour mono">${appt.time.split(':')[0]}</div>
                          <div class="min mono">:${appt.time.split(':')[1]}</div>
                        </div>
                        <div class="appt-divider ${appt.status === 'pending' ? 'warning' : appt.status === 'completed' ? 'success' : ''}"></div>
                        <div class="appt-info">
                          <div class="appt-patient">${UI.speciesEmoji(patient?.species)} ${patient?.name || '?'} <small style="color:var(--text-muted)">${appt.type || ''}</small></div>
                          <div class="appt-reason">${appt.reason || '—'} ${owner ? '· ' + owner.name : ''}</div>
                        </div>
                        <div style="display:flex;align-items:center;gap:6px;" onclick="event.stopPropagation()">
                          ${appt.status === 'pending' ? `<button class="btn btn-outline btn-sm" title="Onayla" onclick="Dashboard.quickApptStatus('${appt.id}', 'confirmed')"><i data-lucide="check"></i></button>` : ''}
                          ${appt.status === 'confirmed' ? `<button class="btn btn-success btn-sm" title="Tamamla" onclick="Dashboard.quickApptStatus('${appt.id}', 'completed')"><i data-lucide="check-check"></i></button>` : ''}
                          ${UI.statusBadge(appt.status)}
                        </div>
                      </div>
                    `;
                  }).join('')
              }
            </div>
          </div>

          <!-- Recent Patients -->
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i data-lucide="clock"></i>Son Hastalar</div>
              <button class="btn btn-sm btn-ghost" onclick="navigateTo('patients')">Tümünü Gör</button>
            </div>
            <div class="card-body" style="padding: var(--space-2) var(--space-4);">
              ${recentPatients.length === 0
                ? `<div style="text-align:center; padding: var(--space-5); color: var(--text-muted);">Henüz hasta yok</div>`
                : recentPatients.map(p => `
                  <div class="list-item" onclick="navigateTo('patient-detail', {patientId: '${p.id}'})">
                    <div class="patient-avatar" style="${UI.speciesBgColor(p.species)} border-radius: var(--radius); width: 44px; height: 44px; font-size: 22px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                      ${UI.speciesEmoji(p.species)}
                    </div>
                    <div class="list-item-body">
                      <div class="list-item-title">${p.name} ${p.allergies && p.allergies !== 'Yok' ? `<span class="badge-tag danger" style="font-size:9px;">Alerji</span>` : ''}</div>
                      <div class="list-item-sub">${p.species} · ${p.breed || '—'} · ${UI.calcAge(p.birthDate)}</div>
                    </div>
                    <div class="list-item-meta mono" style="font-weight:700;">${p.weight ? p.weight + ' kg' : '—'}</div>
                  </div>
                `).join('')
              }
            </div>
          </div>
        </div>

        <div class="dashboard-side">
          <!-- Upcoming Vaccinations -->
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i data-lucide="syringe"></i>Yaklaşan Aşılar</div>
              <span class="badge-tag warning">${upcomingVaccinations.length}</span>
            </div>
            <div class="card-body" style="padding: var(--space-3) var(--space-4);">
              ${upcomingVaccinations.length === 0
                ? `<div style="text-align:center; padding: var(--space-4); color: var(--text-muted); font-size: var(--font-size-sm);">Yaklaşan aşı yok</div>`
                : upcomingVaccinations.slice(0, 5).map(v => {
                    const patient = DB.patients.getById(v.patientId);
                    const daysLeft = Math.ceil((new Date(v.nextDate) - new Date()) / 86400000);
                    return `
                      <div class="list-item" style="margin-bottom: var(--space-2);" onclick="navigateTo('patient-detail', {patientId: '${v.patientId}'})">
                        <div style="width:36px;height:36px;background:var(--warning-ghost);color:var(--warning);border-radius:var(--radius);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                          <i data-lucide="syringe" style="width:16px;height:16px;"></i>
                        </div>
                        <div class="list-item-body">
                          <div class="list-item-title" style="font-size:var(--font-size-xs)">${patient?.name || '?'}</div>
                          <div class="list-item-sub">${v.vaccine}</div>
                        </div>
                        <span class="badge-tag ${daysLeft <= 7 ? 'danger' : 'warning'}" style="font-size: 10px;">${daysLeft}g</span>
                      </div>
                    `;
                  }).join('')
              }
            </div>
          </div>

          <!-- Reminders -->
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i data-lucide="bell"></i>Hatırlatıcılar</div>
              <button class="btn btn-sm btn-ghost" onclick="navigateTo('reminders')">Tümü</button>
            </div>
            <div class="card-body" style="padding: var(--space-3) var(--space-4);">
              ${reminders.length === 0
                ? `<div style="text-align:center; padding: var(--space-4); color: var(--text-muted); font-size: var(--font-size-sm);">Hatırlatıcı yok</div>`
                : reminders.slice(0, 4).map(r => `
                  <div style="display:flex;align-items:flex-start;gap:var(--space-3);padding:var(--space-3) 0;border-bottom:1px solid var(--border-light);">
                    <div style="width:8px;height:8px;background:var(--warning);border-radius:50%;margin-top:6px;flex-shrink:0;"></div>
                    <div>
                      <div style="font-size:var(--font-size-sm);font-weight:500;color:var(--text-primary);">${r.message}</div>
                      <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${UI.formatDate(r.date)}</div>
                    </div>
                  </div>
                `).join('')
              }
            </div>
          </div>
        </div>
      </div>
    `;
    UI.refreshIcons(container);
    setTimeout(() => this.initVetCharts(), 40);
  },

  quickApptStatus(id, status) {
    const appt = DB.appointments.getById(id);
    if (!appt) return;
    appt.status = status;
    DB.appointments.save(appt);
    UI.showToast(status === 'confirmed' ? 'Randevu onaylandı' : 'Randevu tamamlandı', 'success');
    this.render(document.getElementById('page-content'));
  },

  initVetCharts() {
    if (typeof Chart === 'undefined') return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94a3b8' : '#5a6478';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(26, 58, 92, 0.08)';

    // 1. Species Doughnut
    const spCanvas = document.getElementById('dash-species-chart');
    if (spCanvas) {
      const patients = DB.patients.getAll();
      const counts = {};
      patients.forEach(p => { counts[p.species] = (counts[p.species] || 0) + 1; });
      const labels = Object.keys(counts);
      const data = Object.values(counts);
      const palette = ['#0e7c7b', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#10b981', '#06b6d4'];
      const c1 = new Chart(spCanvas, {
        type: 'doughnut',
        data: {
          labels: labels.length ? labels : ['Veri Yok'],
          datasets: [{
            data: data.length ? data : [1],
            backgroundColor: data.length ? palette.slice(0, labels.length) : ['#cbd5e1'],
            borderWidth: 2,
            borderColor: isDark ? '#16202e' : '#ffffff'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12, padding: 12, font: { size: 11 } } }
          }
        }
      });
      this._charts.push(c1);
    }

    // 2. Weekly Activity Line/Bar
    const actCanvas = document.getElementById('dash-activity-chart');
    if (actCanvas) {
      const appts = DB.appointments.getAll();
      const cases = DB.cases.getAll();
      const labels = [];
      const apptCounts = [];
      const caseCounts = [];
      for (let i = -3; i <= 3; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const ds = d.toISOString().split('T')[0];
        labels.push(d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' }));
        apptCounts.push(appts.filter(a => a.date === ds).length);
        caseCounts.push(cases.filter(c => (c.createdAt || '').startsWith(ds)).length);
      }
      const c2 = new Chart(actCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Randevular',
              data: apptCounts,
              backgroundColor: 'rgba(14, 124, 123, 0.8)',
              borderRadius: 6,
              barPercentage: 0.6
            },
            {
              label: 'Vakalar',
              data: caseCounts,
              backgroundColor: 'rgba(59, 130, 246, 0.78)',
              borderRadius: 6,
              barPercentage: 0.6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { color: textColor, boxWidth: 12, font: { size: 11 } } }
          },
          scales: {
            x: { ticks: { color: textColor, font: { size: 11 } }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { stepSize: 1, color: textColor }, grid: { color: gridColor } }
          }
        }
      });
      this._charts.push(c2);
    }
  },

  renderStudent(container, user) {
    const stats = DB.stats.getDashboard(user.id, 'student');
    const firstName = user.firstName || user.name.split(' ')[0];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';
    const rank = stats.rank || DB.activity.getRank(0);

    const subjects = [
      { name: 'Farmakoloji', icon: '💊', color: '#e88c3e', subject: 'pharmacology' },
      { name: 'Anatomi', icon: '🦴', color: '#3b82f6', subject: 'anatomy' },
      { name: 'Patoloji', icon: '🔬', color: '#d94040', subject: 'pathology' },
      { name: 'Mikrobiyoloji', icon: '🦠', color: '#2e9e6b', subject: 'microbiology' },
      { name: 'İç Hastalıkları', icon: '🩺', color: '#0e7c7b', subject: 'internal' },
      { name: 'Parazitoloji', icon: '🪱', color: '#8b5cf6', subject: 'parasitology' },
    ];

    container.innerHTML = `
      <!-- Welcome Banner -->
      <div class="welcome-banner" style="margin-bottom: var(--space-6);">
        <div class="welcome-text" style="position:relative;z-index:1;max-width:520px;">
          <h2>${greeting}, ${firstName}! <span class="pro-badge">PRO</span></h2>
          <p>${rank.icon} <strong>${rank.title}</strong> · ${stats.xp} XP / ${rank.nextXP} XP</p>
          <div style="margin-top:8px;height:7px;background:rgba(255,255,255,0.2);border-radius:99px;overflow:hidden;">
            <div style="width:${rank.pct}%;height:100%;background:#5eead4;border-radius:99px;transition:width 0.4s;"></div>
          </div>
          <div class="welcome-actions">
            <button class="welcome-btn" onclick="navigateTo('quiz')"><i data-lucide="brain-circuit"></i>Quiz Çöz</button>
            <button class="welcome-btn" onclick="navigateTo('cases')"><i data-lucide="stethoscope"></i>5 Vaka Simülasyonu</button>
            <button class="welcome-btn" onclick="navigateTo('body-map')"><i data-lucide="scan-heart"></i>Kalp Sesleri</button>
            <button class="welcome-btn danger" onclick="navigateTo('emergency', {tab: 'ecg'})"><i data-lucide="activity"></i>Canlı EKG</button>
          </div>
        </div>
        <div class="welcome-stats">
          <div class="welcome-stat">
            <div class="welcome-stat-val">${stats.studiedTopics}</div>
            <div class="welcome-stat-lab">Çalışılan Konu</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-val">${stats.avgScore}%</div>
            <div class="welcome-stat-lab">Quiz Ortalaması</div>
          </div>
          <div class="welcome-stat">
            <div class="welcome-stat-val">${stats.streak} 🔥</div>
            <div class="welcome-stat-lab">Gün Serisi</div>
          </div>
        </div>
      </div>

      <!-- Student Stats -->
      <div class="dashboard-grid" style="margin-bottom: var(--space-6);">
        <div class="stat-card" onclick="navigateTo('academy')">
          <div class="stat-card-header"><div class="stat-card-icon accent"><i data-lucide="graduation-cap"></i></div></div>
          <div class="stat-card-value">${stats.studiedTopics}</div>
          <div class="stat-card-label">Çalışılan Konu</div>
        </div>
        <div class="stat-card" onclick="navigateTo('quiz')">
          <div class="stat-card-header"><div class="stat-card-icon primary"><i data-lucide="brain-circuit"></i></div></div>
          <div class="stat-card-value">${stats.quizCount}</div>
          <div class="stat-card-label">Quiz Tamamlandı</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header"><div class="stat-card-icon success"><i data-lucide="target"></i></div></div>
          <div class="stat-card-value">${stats.avgScore}%</div>
          <div class="stat-card-label">Ortalama Başarı</div>
          <div class="progress-bar-wrap" style="margin-top: var(--space-2);">
            <div class="progress-bar ${stats.avgScore >= 70 ? 'success' : 'warning'}" style="width: ${stats.avgScore}%;"></div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header"><div class="stat-card-icon warning"><i data-lucide="award"></i></div></div>
          <div class="stat-card-value">${stats.xp}</div>
          <div class="stat-card-label">Toplam XP</div>
        </div>
      </div>

      <!-- Mastery Chart + Subjects -->
      <div class="analytics-grid">
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="bar-chart-3"></i>Konu Hakimiyeti (%)</div>
          </div>
          <div class="card-body">
            <div class="chart-card-canvas">
              <canvas id="student-mastery-chart"></canvas>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div class="card-title"><i data-lucide="book-marked"></i>Hızlı Konular</div>
            <button class="btn btn-sm btn-ghost" onclick="navigateTo('academy')">Tüm Konular</button>
          </div>
          <div class="card-body">
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3);">
              ${subjects.map(s => `
                <div class="quick-action" onclick="navigateTo('academy', {subject: '${s.subject}'})">
                  <div class="quick-action-icon" style="font-size: 24px; background: ${s.color}22; width: 52px; height: 52px;">
                    ${s.icon}
                  </div>
                  <span>${s.name}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
    UI.refreshIcons(container);
    setTimeout(() => this.initStudentChart(user.id), 40);
  },

  initStudentChart(userId) {
    if (typeof Chart === 'undefined') return;
    const canvas = document.getElementById('student-mastery-chart');
    if (!canvas) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94a3b8' : '#5a6478';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(26, 58, 92, 0.08)';
    const progress = DB.studyProgress.getByUser(userId);
    const list = [
      { id: 'pharmacology', label: 'Farm.' },
      { id: 'anatomy', label: 'Anat.' },
      { id: 'physiology', label: 'Fizy.' },
      { id: 'internal', label: 'İç Hast.' },
      { id: 'microbiology', label: 'Mikro.' },
      { id: 'pathology', label: 'Patol.' }
    ];
    const values = list.map(s => (progress.find(p => p.subject === s.id)?.progress) || 0);
    const chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: list.map(s => s.label),
        datasets: [{
          label: 'Tamamlanma (%)',
          data: values,
          backgroundColor: 'rgba(14, 124, 123, 0.85)',
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { beginAtZero: true, max: 100, ticks: { color: textColor }, grid: { color: gridColor } }
        }
      }
    });
    this._charts.push(chart);
  }
};
