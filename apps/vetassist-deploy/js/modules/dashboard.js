/* ===================================================
   VetAssist – Dashboard Module
   =================================================== */

const Dashboard = {
  render(container, params = {}) {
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
    const todayAppts = DB.appointments.getTodayAppointments().sort((a, b) => a.time.localeCompare(b.time));
    const patients = DB.patients.getAll();
    const upcomingVaccinations = DB.vaccinations.getUpcoming(30);
    const reminders = DB.reminders.getByUser(user.id);
    const recentPatients = patients.slice(0, 5);
    const firstNameDisplay = user.firstName || user.name.split(' ')[0];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

    container.innerHTML = `
      <!-- Welcome Banner -->
      <div class="welcome-banner" style="margin-bottom: var(--space-6);">
        <div class="welcome-text">
          <h2>${greeting}, Dr. ${firstNameDisplay}! 👋</h2>
          <p>${new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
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
          <div class="stat-card-trend up">
            <i data-lucide="trending-up"></i>${stats.newPatients} bu ay yeni
          </div>
        </div>
        <div class="stat-card" onclick="navigateTo('appointments')">
          <div class="stat-card-header">
            <div class="stat-card-icon primary"><i data-lucide="calendar"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${stats.todayAppointments}</div>
          <div class="stat-card-label">Bugünkü Randevular</div>
          <div class="stat-card-trend" style="color: var(--text-muted);">Bugün için planlanmış</div>
        </div>
        <div class="stat-card" onclick="navigateTo('cases')">
          <div class="stat-card-header">
            <div class="stat-card-icon warning"><i data-lucide="clipboard-list"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${stats.openCases}</div>
          <div class="stat-card-label">Açık Vaka</div>
          <div class="stat-card-trend" style="color:var(--text-muted)">Takip gerektirenler</div>
        </div>
        <div class="stat-card" onclick="navigateTo('reminders')">
          <div class="stat-card-header">
            <div class="stat-card-icon danger"><i data-lucide="bell"></i></div>
            <i data-lucide="chevron-right" style="width:16px;height:16px;color:var(--text-muted)"></i>
          </div>
          <div class="stat-card-value">${reminders.length}</div>
          <div class="stat-card-label">Hatırlatıcı</div>
          <div class="stat-card-trend ${reminders.length > 0 ? 'up' : ''}" style="${reminders.length > 0 ? '' : 'color: var(--text-muted)'}">
            ${reminders.length > 0 ? '<i data-lucide="alert-circle"></i>Dikkat gerekiyor' : 'Tümü tamam'}
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card" style="margin-bottom: var(--space-6);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="zap"></i>Hızlı İşlemler</div>
        </div>
        <div class="card-body">
          <div class="quick-actions-grid">
            <div class="quick-action" onclick="navigateTo('patients'); setTimeout(() => Patients.showAddModal(), 100)">
              <div class="quick-action-icon" style="background: var(--accent-ghost); color: var(--accent);">
                <i data-lucide="user-plus"></i>
              </div>
              <span>Yeni Hasta</span>
            </div>
            <div class="quick-action" onclick="navigateTo('cases'); setTimeout(() => Cases.showNewCaseModal(), 100)">
              <div class="quick-action-icon" style="background: var(--primary-ghost); color: var(--primary);">
                <i data-lucide="clipboard-plus"></i>
              </div>
              <span>Yeni Vaka</span>
            </div>
            <div class="quick-action" onclick="App.showAddAppointmentModal()">
              <div class="quick-action-icon" style="background: var(--success-ghost); color: var(--success);">
                <i data-lucide="calendar-plus"></i>
              </div>
              <span>Randevu Ekle</span>
            </div>
            <div class="quick-action" onclick="navigateTo('calculator')">
              <div class="quick-action-icon" style="background: var(--warning-ghost); color: var(--warning);">
                <i data-lucide="calculator"></i>
              </div>
              <span>Doz Hesapla</span>
            </div>
            <div class="quick-action" onclick="navigateTo('drug-bank')">
              <div class="quick-action-icon" style="background: var(--info-ghost); color: var(--info);">
                <i data-lucide="pill"></i>
              </div>
              <span>İlaç Ara</span>
            </div>
            <div class="quick-action" onclick="navigateTo('lab-info')">
              <div class="quick-action-icon" style="background: var(--danger-ghost); color: var(--danger);">
                <i data-lucide="flask-conical"></i>
              </div>
              <span>Lab Değerleri</span>
            </div>
            <div class="quick-action" onclick="navigateTo('notes')">
              <div class="quick-action-icon" style="background: linear-gradient(135deg, var(--accent-ghost), var(--primary-ghost)); color: var(--accent);">
                <i data-lucide="notebook-pen"></i>
              </div>
              <span>Not Al</span>
            </div>
            <div class="quick-action" onclick="openGlobalSearch()">
              <div class="quick-action-icon" style="background: var(--surface-dark); color: var(--text-secondary);">
                <i data-lucide="search"></i>
              </div>
              <span>Ara</span>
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
              <button class="btn btn-sm btn-ghost" onclick="navigateTo('appointments')">Tümünü Gör</button>
            </div>
            <div class="card-body" style="padding: var(--space-3) 0;">
              ${todayAppts.length === 0
                ? `<div style="padding: var(--space-5) var(--space-6); color: var(--text-muted); font-size: var(--font-size-sm); text-align: center;">
                    <i data-lucide="calendar-x2" style="width:32px;height:32px;opacity:0.4;display:block;margin:0 auto var(--space-3)"></i>
                    Bugün için randevu yok
                  </div>`
                : todayAppts.map(appt => {
                    const patient = DB.patients.getById(appt.patientId);
                    const owner = DB.owners.getById(appt.ownerId);
                    return `
                      <div class="appointment-item" onclick="navigateTo('patient-detail', {patientId: '${appt.patientId}'})">
                        <div class="appt-time">
                          <div class="hour">${appt.time.split(':')[0]}</div>
                          <div class="min">:${appt.time.split(':')[1]}</div>
                        </div>
                        <div class="appt-divider ${appt.status === 'pending' ? 'warning' : appt.status === 'cancelled' ? '' : ''}"></div>
                        <div class="appt-info">
                          <div class="appt-patient">${patient?.name || '?'} <small style="color:var(--text-muted)">${patient?.species || ''}</small></div>
                          <div class="appt-reason">${appt.reason || '—'} ${owner ? '· ' + owner.name : ''}</div>
                        </div>
                        ${UI.statusBadge(appt.status)}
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
                ? `<div style="text-align:center; padding: var(--space-5); color: var(--text-muted); font-size: var(--font-size-sm);">Henüz hasta yok</div>`
                : recentPatients.map(p => `
                  <div class="list-item" onclick="navigateTo('patient-detail', {patientId: '${p.id}'})">
                    <div class="patient-avatar" style="${UI.speciesBgColor(p.species)} border-radius: var(--radius); width: 44px; height: 44px; font-size: 22px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                      ${UI.speciesEmoji(p.species)}
                    </div>
                    <div class="list-item-body">
                      <div class="list-item-title">${p.name}</div>
                      <div class="list-item-sub">${p.species} · ${p.breed || '—'} · ${UI.calcAge(p.birthDate)}</div>
                    </div>
                    <div class="list-item-meta">
                      <span>${UI.formatDate(p.createdAt)}</span>
                    </div>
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
                ? `<div style="text-align:center; padding: var(--space-4); color: var(--text-muted); font-size: var(--font-size-sm);">
                    <i data-lucide="check-circle" style="width:24px;height:24px;color:var(--success);display:block;margin:0 auto var(--space-2)"></i>
                    Yaklaşan aşı yok
                  </div>`
                : upcomingVaccinations.slice(0, 5).map(v => {
                    const patient = DB.patients.getById(v.patientId);
                    const daysLeft = Math.ceil((new Date(v.nextDate) - new Date()) / (1000 * 60 * 60 * 24));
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
  },

  renderStudent(container, user) {
    const stats = DB.stats.getDashboard(user.id, 'student');
    const progress = DB.studyProgress.getByUser(user.id);
    const quizHistory = DB.quizHistory.getByUser(user.id);
    const firstName = user.firstName || user.name.split(' ')[0];
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

    const subjects = [
      { name: 'Farmakoloji', icon: '💊', color: '#e88c3e', page: 'academy', subject: 'pharmacology' },
      { name: 'Anatomi', icon: '🦴', color: '#3b82f6', page: 'academy', subject: 'anatomy' },
      { name: 'Patoloji', icon: '🔬', color: '#d94040', page: 'academy', subject: 'pathology' },
      { name: 'Mikrobiyoloji', icon: '🦠', color: '#2e9e6b', page: 'academy', subject: 'microbiology' },
      { name: 'İç Hastalıkları', icon: '🩺', color: '#0e7c7b', page: 'academy', subject: 'internal' },
      { name: 'Parazitoloji', icon: '🪱', color: '#8b5cf6', page: 'academy', subject: 'parasitology' },
    ];

    container.innerHTML = `
      <!-- Welcome Banner -->
      <div class="welcome-banner" style="margin-bottom: var(--space-6);">
        <div class="welcome-text">
          <h2>${greeting}, ${firstName}! 📚</h2>
          <p>Bugün ne öğrenmek istiyorsunuz?</p>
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
            <div class="welcome-stat-val">${stats.streak}</div>
            <div class="welcome-stat-lab">Gün Serisi</div>
          </div>
        </div>
      </div>

      <!-- Student Stats -->
      <div class="dashboard-grid" style="margin-bottom: var(--space-6);">
        <div class="stat-card" onclick="navigateTo('academy')">
          <div class="stat-card-header">
            <div class="stat-card-icon accent"><i data-lucide="graduation-cap"></i></div>
          </div>
          <div class="stat-card-value">${stats.studiedTopics}</div>
          <div class="stat-card-label">Çalışılan Konu</div>
        </div>
        <div class="stat-card" onclick="navigateTo('quiz')">
          <div class="stat-card-header">
            <div class="stat-card-icon primary"><i data-lucide="brain-circuit"></i></div>
          </div>
          <div class="stat-card-value">${stats.quizCount}</div>
          <div class="stat-card-label">Quiz Tamamlandı</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header">
            <div class="stat-card-icon success"><i data-lucide="target"></i></div>
          </div>
          <div class="stat-card-value">${stats.avgScore}%</div>
          <div class="stat-card-label">Ortalama Başarı</div>
          <div class="progress-bar-wrap" style="margin-top: var(--space-2);">
            <div class="progress-bar ${stats.avgScore >= 70 ? 'success' : 'warning'}" style="width: ${stats.avgScore}%;"></div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header">
            <div class="stat-card-icon warning"><i data-lucide="flame"></i></div>
          </div>
          <div class="stat-card-value">${stats.streak}</div>
          <div class="stat-card-label">Gün Serisi 🔥</div>
        </div>
      </div>

      <!-- Quick Study Actions -->
      <div class="card" style="margin-bottom: var(--space-6);">
        <div class="card-header">
          <div class="card-title"><i data-lucide="zap"></i>Hızlı Başla</div>
        </div>
        <div class="card-body">
          <div class="quick-actions-grid">
            <div class="quick-action" onclick="navigateTo('quiz')">
              <div class="quick-action-icon" style="background: var(--primary-ghost); color: var(--primary);">
                <i data-lucide="brain-circuit"></i>
              </div>
              <span>Quiz Çöz</span>
            </div>
            <div class="quick-action" onclick="navigateTo('academy')">
              <div class="quick-action-icon" style="background: var(--accent-ghost); color: var(--accent);">
                <i data-lucide="book-open"></i>
              </div>
              <span>Ders Çalış</span>
            </div>
            <div class="quick-action" onclick="navigateTo('cases')">
              <div class="quick-action-icon" style="background: var(--success-ghost); color: var(--success);">
                <i data-lucide="stethoscope"></i>
              </div>
              <span>Vaka Çalış</span>
            </div>
            <div class="quick-action" onclick="navigateTo('drug-bank')">
              <div class="quick-action-icon" style="background: var(--warning-ghost); color: var(--warning);">
                <i data-lucide="pill"></i>
              </div>
              <span>İlaç Bilgisi</span>
            </div>
            <div class="quick-action" onclick="navigateTo('disease-bank')">
              <div class="quick-action-icon" style="background: var(--danger-ghost); color: var(--danger);">
                <i data-lucide="microscope"></i>
              </div>
              <span>Hastalıklar</span>
            </div>
            <div class="quick-action" onclick="navigateTo('lab-info')">
              <div class="quick-action-icon" style="background: var(--info-ghost); color: var(--info);">
                <i data-lucide="flask-conical"></i>
              </div>
              <span>Lab Değerleri</span>
            </div>
            <div class="quick-action" onclick="navigateTo('notes')">
              <div class="quick-action-icon" style="background: var(--accent-ghost); color: var(--accent);">
                <i data-lucide="notebook-pen"></i>
              </div>
              <span>Not Al</span>
            </div>
            <div class="quick-action" onclick="navigateTo('calculator')">
              <div class="quick-action-icon" style="background: var(--surface-dark); color: var(--text-secondary);">
                <i data-lucide="calculator"></i>
              </div>
              <span>Hesapla</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Subjects Grid -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i data-lucide="book-marked"></i>Konular</div>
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
    `;
    UI.refreshIcons(container);
  }
};
