/* ===================================================
   VetAssist Pro v2.0 – LocalStorage Database Layer
   =================================================== */

const DB = {
  // Keys
  KEYS: {
    USERS: 'va_users',
    CURRENT_USER: 'va_current_user',
    PATIENTS: 'va_patients',
    OWNERS: 'va_owners',
    APPOINTMENTS: 'va_appointments',
    CASES: 'va_cases',
    LAB_RESULTS: 'va_lab_results',
    VACCINATIONS: 'va_vaccinations',
    NOTES: 'va_notes',
    REMINDERS: 'va_reminders',
    FAVORITES: 'va_favorites',
    QUIZ_HISTORY: 'va_quiz_history',
    STUDY_PROGRESS: 'va_study_progress',
    WEIGHT_HISTORY: 'va_weight_history',
    PRESCRIPTIONS: 'va_prescriptions',
    CALC_HISTORY: 'va_calc_history',
    STUDY_ACTIVITY: 'va_study_activity',
    CLINIC_SETTINGS: 'va_clinic_settings',
    ICU_PATIENTS: 'va_icu_patients',
    INVOICES: 'va_invoices',
  },

  // Local timezone YYYY-MM-DD (avoids UTC midnight shift in TR +03:00)
  localDateStr(d = new Date()) {
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  // Generic CRUD
  getAll(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]');
    } catch { return []; }
  },
  setAll(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },
  getById(key, id) {
    return this.getAll(key).find(item => item.id === id) || null;
  },
  save(key, item) {
    const all = this.getAll(key);
    const idx = all.findIndex(i => i.id === item.id);
    if (idx >= 0) {
      all[idx] = { ...all[idx], ...item, updatedAt: new Date().toISOString() };
      this.setAll(key, all);
      return all[idx];
    } else {
      const created = { ...item, id: item.id || DB.generateId(), createdAt: item.createdAt || new Date().toISOString() };
      all.unshift(created);
      this.setAll(key, all);
      return created;
    }
  },
  delete(key, id) {
    const all = this.getAll(key).filter(i => i.id !== id);
    this.setAll(key, all);
  },
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  },
  query(key, filterFn) {
    return this.getAll(key).filter(filterFn);
  },

  // Users
  users: {
    getAll() { return DB.getAll(DB.KEYS.USERS); },
    findByEmail(email) { return DB.getAll(DB.KEYS.USERS).find(u => u.email === email); },
    save(user) { return DB.save(DB.KEYS.USERS, user); },
    getCurrentUser() {
      try { return JSON.parse(localStorage.getItem(DB.KEYS.CURRENT_USER)); } catch { return null; }
    },
    setCurrentUser(user) {
      localStorage.setItem(DB.KEYS.CURRENT_USER, JSON.stringify(user));
    },
    clearCurrentUser() {
      localStorage.removeItem(DB.KEYS.CURRENT_USER);
    },
    logout() { this.clearCurrentUser(); },
    updateCurrentUser(updates) {
      const user = this.getCurrentUser();
      if (!user) return null;
      const updated = { ...user, ...updates };
      this.setCurrentUser(updated);
      DB.save(DB.KEYS.USERS, updated);
      return updated;
    }
  },

  // Clinic Settings
  clinic: {
    defaults: {
      name: 'VetAssist Veteriner Kliniği',
      phone: '0212 555 0100',
      address: 'Kadıköy, İstanbul',
      licenseNo: 'TR-VET-2026',
      email: 'iletisim@vetassist-klinik.com'
    },
    get() {
      try {
        const raw = localStorage.getItem(DB.KEYS.CLINIC_SETTINGS);
        return raw ? { ...this.defaults, ...JSON.parse(raw) } : { ...this.defaults };
      } catch {
        return { ...this.defaults };
      }
    },
    save(data) {
      const merged = { ...this.get(), ...data };
      localStorage.setItem(DB.KEYS.CLINIC_SETTINGS, JSON.stringify(merged));
      return merged;
    }
  },

  // Patients
  patients: {
    getAll() { return DB.getAll(DB.KEYS.PATIENTS); },
    getById(id) { return DB.getById(DB.KEYS.PATIENTS, id); },
    save(patient) { return DB.save(DB.KEYS.PATIENTS, patient); },
    delete(id) { DB.delete(DB.KEYS.PATIENTS, id); },
    search(query) {
      const q = (query || '').toLowerCase();
      return DB.getAll(DB.KEYS.PATIENTS).filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.species?.toLowerCase().includes(q) ||
        p.breed?.toLowerCase().includes(q) ||
        p.microchip?.toLowerCase().includes(q)
      );
    }
  },

  // Weight History
  weightHistory: {
    getAll() { return DB.getAll(DB.KEYS.WEIGHT_HISTORY); },
    getByPatient(patientId) {
      return DB.query(DB.KEYS.WEIGHT_HISTORY, w => w.patientId === patientId)
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    },
    save(entry) { return DB.save(DB.KEYS.WEIGHT_HISTORY, entry); },
    delete(id) { DB.delete(DB.KEYS.WEIGHT_HISTORY, id); }
  },

  // Owners
  owners: {
    getAll() { return DB.getAll(DB.KEYS.OWNERS); },
    getById(id) { return DB.getById(DB.KEYS.OWNERS, id); },
    save(owner) { return DB.save(DB.KEYS.OWNERS, owner); },
    delete(id) { DB.delete(DB.KEYS.OWNERS, id); },
  },

  // Appointments
  appointments: {
    getAll() { return DB.getAll(DB.KEYS.APPOINTMENTS); },
    getById(id) { return DB.getById(DB.KEYS.APPOINTMENTS, id); },
    getByPatient(patientId) { return DB.query(DB.KEYS.APPOINTMENTS, a => a.patientId === patientId); },
    getByDate(dateStr) {
      return DB.query(DB.KEYS.APPOINTMENTS, a => a.date === dateStr)
        .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    },
    getTodayAppointments() {
      const today = new Date().toISOString().split('T')[0];
      return this.getByDate(today);
    },
    getUpcoming(days = 7) {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      return DB.getAll(DB.KEYS.APPOINTMENTS)
        .filter(a => {
          const d = new Date(a.date + 'T00:00:00');
          return d >= now && d <= future && a.status !== 'cancelled';
        })
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    },
    save(appt) { return DB.save(DB.KEYS.APPOINTMENTS, appt); },
    delete(id) { DB.delete(DB.KEYS.APPOINTMENTS, id); }
  },

  // Cases
  cases: {
    getAll() { return DB.getAll(DB.KEYS.CASES); },
    getById(id) { return DB.getById(DB.KEYS.CASES, id); },
    getByPatient(patientId) { return DB.query(DB.KEYS.CASES, c => c.patientId === patientId); },
    save(c) { return DB.save(DB.KEYS.CASES, c); },
    delete(id) { DB.delete(DB.KEYS.CASES, id); }
  },

  // Prescriptions
  prescriptions: {
    getAll() { return DB.getAll(DB.KEYS.PRESCRIPTIONS); },
    getByCase(caseId) { return DB.query(DB.KEYS.PRESCRIPTIONS, rx => rx.caseId === caseId); },
    getByPatient(patientId) { return DB.query(DB.KEYS.PRESCRIPTIONS, rx => rx.patientId === patientId); },
    save(rx) { return DB.save(DB.KEYS.PRESCRIPTIONS, rx); },
    delete(id) { DB.delete(DB.KEYS.PRESCRIPTIONS, id); }
  },

  // Calc History
  calcHistory: {
    getAll() { return DB.getAll(DB.KEYS.CALC_HISTORY); },
    add(entry) {
      const all = this.getAll();
      const rec = { ...entry, id: DB.generateId(), createdAt: new Date().toISOString() };
      all.unshift(rec);
      DB.setAll(DB.KEYS.CALC_HISTORY, all.slice(0, 15));
      return rec;
    },
    clear() { DB.setAll(DB.KEYS.CALC_HISTORY, []); }
  },

  // Lab Results
  labResults: {
    getAll() { return DB.getAll(DB.KEYS.LAB_RESULTS); },
    getById(id) { return DB.getById(DB.KEYS.LAB_RESULTS, id); },
    getByPatient(patientId) {
      return DB.query(DB.KEYS.LAB_RESULTS, r => r.patientId === patientId)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    save(r) { return DB.save(DB.KEYS.LAB_RESULTS, r); },
    delete(id) { DB.delete(DB.KEYS.LAB_RESULTS, id); }
  },

  // Vaccinations
  vaccinations: {
    getAll() { return DB.getAll(DB.KEYS.VACCINATIONS); },
    getByPatient(patientId) { return DB.query(DB.KEYS.VACCINATIONS, v => v.patientId === patientId); },
    getUpcoming(days = 30) {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      return DB.getAll(DB.KEYS.VACCINATIONS)
        .filter(v => {
          if (!v.nextDate) return false;
          const d = new Date(v.nextDate + 'T00:00:00');
          return d >= now && d <= future;
        })
        .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));
    },
    save(v) { return DB.save(DB.KEYS.VACCINATIONS, v); },
    delete(id) { DB.delete(DB.KEYS.VACCINATIONS, id); }
  },

  // Notes
  notes: {
    getAll() { return DB.getAll(DB.KEYS.NOTES); },
    getById(id) { return DB.getById(DB.KEYS.NOTES, id); },
    getByUser(userId) { return DB.query(DB.KEYS.NOTES, n => n.userId === userId || n.userId === 'demo'); },
    save(n) { return DB.save(DB.KEYS.NOTES, n); },
    delete(id) { DB.delete(DB.KEYS.NOTES, id); },
    search(userId, query) {
      const q = (query || '').toLowerCase();
      return this.getByUser(userId).filter(n =>
        n.title?.toLowerCase().includes(q) ||
        n.content?.toLowerCase().includes(q) ||
        n.tags?.some(t => t.toLowerCase().includes(q))
      );
    }
  },

  // Reminders
  reminders: {
    getAll() { return DB.getAll(DB.KEYS.REMINDERS); },
    getById(id) { return DB.getById(DB.KEYS.REMINDERS, id); },
    getByUser(userId) {
      return DB.query(DB.KEYS.REMINDERS, r => r.userId === userId || r.userId === 'demo' || !r.userId);
    },
    getPending(userId) {
      const today = new Date().toISOString().split('T')[0];
      return this.getByUser(userId).filter(r =>
        !r.done && !r.isCompleted && r.date <= today
      );
    },
    save(r) { return DB.save(DB.KEYS.REMINDERS, r); },
    delete(id) { DB.delete(DB.KEYS.REMINDERS, id); }
  },

  // Favorites
  favorites: {
    getAll() { return DB.getAll(DB.KEYS.FAVORITES); },
    getByUser(userId) { return DB.query(DB.KEYS.FAVORITES, f => f.userId === userId); },
    isFavorite(userId, itemType, itemId) {
      return DB.getAll(DB.KEYS.FAVORITES).some(f =>
        f.userId === userId && f.itemType === itemType && f.itemId === itemId
      );
    },
    toggle(userId, itemType, itemId) {
      const all = DB.getAll(DB.KEYS.FAVORITES);
      const idx = all.findIndex(f => f.userId === userId && f.itemType === itemType && f.itemId === itemId);
      if (idx >= 0) {
        all.splice(idx, 1);
        DB.setAll(DB.KEYS.FAVORITES, all);
        return false;
      } else {
        const fav = { id: DB.generateId(), userId, itemType, itemId, createdAt: new Date().toISOString() };
        all.unshift(fav);
        DB.setAll(DB.KEYS.FAVORITES, all);
        return true;
      }
    }
  },

  // Quiz History
  quizHistory: {
    getByUser(userId) { return DB.query(DB.KEYS.QUIZ_HISTORY, q => q.userId === userId); },
    save(q) { return DB.save(DB.KEYS.QUIZ_HISTORY, q); }
  },

  // Study Progress
  studyProgress: {
    getByUser(userId) { return DB.query(DB.KEYS.STUDY_PROGRESS, s => s.userId === userId); },
    getBySubject(userId, subject) {
      return DB.query(DB.KEYS.STUDY_PROGRESS, s => s.userId === userId && s.subject === subject)[0] || null;
    },
    save(s) { return DB.save(DB.KEYS.STUDY_PROGRESS, s); }
  },

  // Hospitalization / ICU Board
  icu: {
    SLOTS: ['08:00', '12:00', '16:00', '20:00', '00:00', '04:00'],
    getAll() { return DB.getAll(DB.KEYS.ICU_PATIENTS); },
    getActive() { return this.getAll().filter(x => x.status !== 'discharged'); },
    getById(id) { return DB.getById(DB.KEYS.ICU_PATIENTS, id); },
    save(rec) { return DB.save(DB.KEYS.ICU_PATIENTS, rec); },
    delete(id) { DB.delete(DB.KEYS.ICU_PATIENTS, id); },
    toggleTreatment(icuId, orderId, slot, clinician = 'Vet') {
      const rec = this.getById(icuId);
      if (!rec) return null;
      const order = (rec.orders || []).find(o => o.id === orderId);
      if (!order) return null;
      order.checks = order.checks || {};
      if (order.checks[slot]) {
        delete order.checks[slot];
      } else {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        order.checks[slot] = { doneAt: `${hh}:${mm}`, by: clinician };
      }
      return this.save(rec);
    },
    addVital(icuId, vital) {
      const rec = this.getById(icuId);
      if (!rec) return null;
      rec.vitals = rec.vitals || [];
      rec.vitals.unshift({
        id: DB.generateId(),
        time: vital.time || new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        temp: vital.temp || '',
        hr: vital.hr || '',
        rr: vital.rr || '',
        pain: vital.pain !== undefined ? vital.pain : 0,
        crt: vital.crt || '<2 sn',
        note: vital.note || ''
      });
      return this.save(rec);
    }
  },

  // Invoices / Case Estimates
  invoices: {
    getAll() { return DB.getAll(DB.KEYS.INVOICES); },
    getByCase(caseId) { return DB.query(DB.KEYS.INVOICES, i => i.caseId === caseId)[0] || null; },
    save(inv) { return DB.save(DB.KEYS.INVOICES, inv); },
    delete(id) { DB.delete(DB.KEYS.INVOICES, id); }
  },

  // Activity, XP & Real Streak
  activity: {
    record(userId, xp = 10, topic = 'general') {
      if (!userId) return;
      const today = DB.localDateStr(new Date());
      const all = DB.getAll(DB.KEYS.STUDY_ACTIVITY);
      const existing = all.find(a => a.userId === userId && a.date === today);
      if (existing) {
        existing.xp = (existing.xp || 0) + xp;
        existing.actions = (existing.actions || 0) + 1;
        if (topic && !(existing.topics || []).includes(topic)) {
          existing.topics = [...(existing.topics || []), topic];
        }
        DB.setAll(DB.KEYS.STUDY_ACTIVITY, all);
      } else {
        all.push({ id: DB.generateId(), userId, date: today, xp, actions: 1, topics: [topic] });
        DB.setAll(DB.KEYS.STUDY_ACTIVITY, all);
      }
    },
    getXP(userId) {
      return DB.query(DB.KEYS.STUDY_ACTIVITY, a => a.userId === userId)
        .reduce((sum, a) => sum + (a.xp || 0), 0);
    },
    getStreak(userId) {
      const dates = new Set(
        DB.query(DB.KEYS.STUDY_ACTIVITY, a => a.userId === userId && (a.xp || 0) > 0)
          .map(a => a.date)
      );
      if (dates.size === 0) return 0;
      let streak = 0;
      const cursor = new Date();
      cursor.setHours(0, 0, 0, 0);
      const todayStr = DB.localDateStr(cursor);
      if (!dates.has(todayStr)) {
        cursor.setDate(cursor.getDate() - 1);
      }
      while (dates.has(DB.localDateStr(cursor))) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      }
      return streak;
    },
    getRank(xp = 0) {
      const ranks = [
        { min: 0, max: 150, title: 'Klinik Gözlemci', icon: '🐾' },
        { min: 150, max: 400, title: 'İntörn Adayı', icon: '🩺' },
        { min: 400, max: 800, title: 'Asistan Hekim', icon: '💉' },
        { min: 800, max: 1500, title: 'Kıdemli Klinisyen', icon: '🏅' },
        { min: 1500, max: 3000, title: 'Başhekim', icon: '👑' },
      ];
      const rank = [...ranks].reverse().find(r => xp >= r.min) || ranks[0];
      const span = Math.max(1, rank.max - rank.min);
      const pct = rank === ranks[ranks.length - 1]
        ? 100
        : Math.min(100, Math.round(((xp - rank.min) / span) * 100));
      return { ...rank, xp, pct, nextXP: rank.max };
    }
  },

  // Backup / Restore
  exportAll() {
    const payload = { version: '3.0.0', exportedAt: new Date().toISOString(), data: {} };
    Object.values(this.KEYS).forEach(key => {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try { payload.data[key] = JSON.parse(raw); } catch { payload.data[key] = raw; }
      }
    });
    payload.theme = localStorage.getItem('vetassist_theme') || 'light';
    return payload;
  },
  importAll(payload) {
    if (!payload || typeof payload !== 'object' || !payload.data) {
      throw new Error('Geçersiz yedek dosyası formatı');
    }
    const allowedKeys = new Set(Object.values(this.KEYS));
    Object.entries(payload.data).forEach(([k, v]) => {
      if (allowedKeys.has(k)) {
        localStorage.setItem(k, JSON.stringify(v));
      }
    });
    if (payload.theme) {
      localStorage.setItem('vetassist_theme', payload.theme);
    }
    localStorage.setItem('va_demo_loaded_v3', '1');
  },

  // Stats
  stats: {
    getDashboard(userId, role) {
      if (role === 'vet') {
        const patients = DB.getAll(DB.KEYS.PATIENTS);
        const cases = DB.getAll(DB.KEYS.CASES);
        const notes = DB.notes.getByUser(userId);
        const today = DB.localDateStr(new Date());
        const todayAppts = DB.getAll(DB.KEYS.APPOINTMENTS).filter(a => a.date === today && a.status !== 'cancelled');
        const thisMonth = new Date();
        thisMonth.setDate(1);
        const newPatients = patients.filter(p => new Date(p.createdAt) >= thisMonth);
        const openCases = cases.filter(c => c.status === 'open' || !c.status);
        const labs = DB.getAll(DB.KEYS.LAB_RESULTS);
        const upcomingVaccines = DB.vaccinations.getUpcoming(30);
        const activeICU = DB.icu.getActive().length;
        return {
          totalPatients: patients.length,
          totalCases: cases.length,
          newPatients: newPatients.length,
          todayAppointments: todayAppts.length,
          openCases: openCases.length,
          notesCount: notes.length,
          totalLabResults: labs.length,
          upcomingVaccines: upcomingVaccines.length,
          activeICU
        };
      } else {
        const progress = DB.query(DB.KEYS.STUDY_PROGRESS, s => s.userId === userId);
        const quizzes = DB.query(DB.KEYS.QUIZ_HISTORY, q => q.userId === userId);
        const avgScore = quizzes.length
          ? Math.round(quizzes.reduce((sum, q) => sum + (q.score || 0), 0) / quizzes.length)
          : 0;
        const xp = DB.activity.getXP(userId);
        const streak = DB.activity.getStreak(userId);
        const rank = DB.activity.getRank(xp);
        return {
          studiedTopics: progress.length,
          quizCount: quizzes.length,
          avgScore,
          streak,
          xp,
          rank
        };
      }
    },
    updateStudy(userId, type, score) {
      const xpGain = type === 'quiz' ? Math.max(15, Math.round((score || 0) * 0.5)) : type === 'case' ? 40 : 10;
      DB.activity.record(userId, xpGain, type);
    }
  },

  // Init rich demo data (v3)
  initDemoData(force = false) {
    // Migration helper: ensure ICU demo patients appear for existing v2 users
    const seedICU = () => {
      const existingPatients = DB.getAll(DB.KEYS.PATIENTS);
      const hasP1 = existingPatients.some(p => p.id === 'p1');
      const hasP2 = existingPatients.some(p => p.id === 'p2');
      if (!hasP1 && !hasP2) return;
      const icuDemo = [];
      if (hasP1) {
        icuDemo.push({
          id: 'icu1', patientId: 'p1', cage: 'Kafes #1', status: 'stabil',
          diagnosis: 'Akut Gastroenterit – Rehidrasyon', fluidPlan: 'Ringer Laktat · 85 mL/saat',
          admittedAt: new Date(Date.now() - 18 * 3600000).toISOString(),
          notes: 'Kusma durdu, bland diyet test edilecek.',
          orders: [
            { id: 'ord1', label: 'Maropitant 1 mg/kg SC', slots: ['08:00'], checks: { '08:00': { doneAt: '08:05', by: 'DD' } } },
            { id: 'ord2', label: 'Omeprazol 1 mg/kg IV', slots: ['08:00', '20:00'], checks: { '08:00': { doneAt: '08:10', by: 'DD' } } },
            { id: 'ord3', label: 'IV Kateter & Sıvı Kontrolü', slots: ['08:00', '12:00', '16:00', '20:00', '00:00', '04:00'], checks: { '08:00': { doneAt: '08:00', by: 'DD' }, '12:00': { doneAt: '12:02', by: 'DD' }, '16:00': { doneAt: '16:04', by: 'DD' } } },
            { id: 'ord4', label: 'Bland Diyet Teklifi (Küçük Porsiyon)', slots: ['12:00', '20:00'], checks: { '12:00': { doneAt: '12:15', by: 'DD' } } }
          ],
          vitals: [
            { id: 'vit1', time: '16:00', temp: '38.5', hr: '88', rr: '22', pain: 1, crt: '<2 sn', note: 'Sakin, iştah arttı' },
            { id: 'vit2', time: '12:00', temp: '38.6', hr: '94', rr: '24', pain: 2, crt: '<2 sn', note: 'Su içti, kusma yok' },
            { id: 'vit3', time: '08:00', temp: '38.8', hr: '104', rr: '26', pain: 3, crt: '2 sn', note: 'Hafif epigastrik hassasiyet' }
          ]
        });
      }
      if (hasP2) {
        icuDemo.push({
          id: 'icu2', patientId: 'p2', cage: 'Kafes #3', status: 'kritik',
          diagnosis: 'KBH Evre 2 – IV Sıvı Diürezi & İzlem', fluidPlan: '%0.9 NaCl · 14 mL/saat',
          admittedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
          notes: 'Potasyum ve idrar çıkışı 4 saatte bir izlenecek.',
          orders: [
            { id: 'ord5', label: 'İdrar Çıkışı & Kum Kontrolü', slots: ['08:00', '12:00', '16:00', '20:00', '00:00', '04:00'], checks: { '08:00': { doneAt: '08:12', by: 'DD' }, '12:00': { doneAt: '12:08', by: 'DD' } } },
            { id: 'ord6', label: 'Benazepril 0.5 mg/kg PO', slots: ['08:00'], checks: { '08:00': { doneAt: '08:20', by: 'DD' } } },
            { id: 'ord7', label: 'Kan Basıncı & K+ Kontrolü', slots: ['12:00', '00:00'], checks: {} }
          ],
          vitals: [
            { id: 'vit4', time: '12:00', temp: '38.2', hr: '178', rr: '30', pain: 2, crt: '2 sn', note: 'Tansiyon 152/94' },
            { id: 'vit5', time: '08:00', temp: '38.0', hr: '186', rr: '32', pain: 3, crt: '2 sn', note: 'Hafif dehidrate' }
          ]
        });
      }
      if (icuDemo.length) DB.setAll(DB.KEYS.ICU_PATIENTS, icuDemo);
    };

    if (!force && localStorage.getItem('va_demo_loaded_v3')) return;
    if (!force && localStorage.getItem('va_demo_loaded_v2')) {
      if (DB.getAll(DB.KEYS.ICU_PATIENTS).length === 0) seedICU();
      localStorage.setItem('va_demo_loaded_v3', '1');
      return;
    }

    const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
    const dateOffset = (n) => {
      const d = new Date();
      d.setDate(d.getDate() + n);
      return DB.localDateStr(d);
    };

    const demoPatients = [
      {
        id: 'p1', name: 'Boncuk', species: 'Köpek', breed: 'Golden Retriever',
        gender: 'Dişi', birthDate: '2021-03-15', weight: 28, bcs: 5, microchip: 'TR123456789012',
        ownerId: 'o1', allergies: 'Penisilin', chronicDiseases: 'Yok',
        currentMeds: 'Yok', createdAt: daysAgo(45)
      },
      {
        id: 'p2', name: 'Pamuk', species: 'Kedi', breed: 'Türk Van',
        gender: 'Erkek', birthDate: '2018-07-22', weight: 4.5, bcs: 4, microchip: 'TR987654321098',
        ownerId: 'o2', allergies: 'Yok', chronicDiseases: 'Kronik böbrek hastalığı (IRIS Evre 2)',
        currentMeds: 'Benazepril 0.5 mg/kg SID, Renal diyet', createdAt: daysAgo(30)
      },
      {
        id: 'p3', name: 'Rüzgar', species: 'At', breed: 'İngiliz Atı',
        gender: 'Erkek', birthDate: '2018-05-10', weight: 520, bcs: 5, microchip: 'TR567891234567',
        ownerId: 'o3', allergies: 'Sulfonamid', chronicDiseases: 'Yok',
        currentMeds: 'Yok', createdAt: daysAgo(20)
      },
      {
        id: 'p4', name: 'Kartopu', species: 'Tavşan', breed: 'Hollanda Lop',
        gender: 'Dişi', birthDate: '2023-11-04', weight: 2.1, bcs: 5, microchip: 'TR445566778899',
        ownerId: 'o4', allergies: 'Yok', chronicDiseases: 'Yok',
        currentMeds: 'Yok', createdAt: daysAgo(12)
      },
      {
        id: 'p5', name: 'Tarçın', species: 'Köpek', breed: 'Fransız Bulldog',
        gender: 'Erkek', birthDate: '2022-01-19', weight: 12.4, bcs: 6, microchip: 'TR223344556677',
        ownerId: 'o5', allergies: 'Tavuk proteini', chronicDiseases: 'Atopik dermatit',
        currentMeds: 'Omega-3 takviyesi, hipoalerjenik diyet', createdAt: daysAgo(6)
      },
      {
        id: 'p6', name: 'Limon', species: 'Kuş', breed: 'Sultan Papağanı',
        gender: 'Erkek', birthDate: '2024-02-14', weight: 0.095, bcs: 5, microchip: '',
        ownerId: 'o6', allergies: 'Yok', chronicDiseases: 'Yok',
        currentMeds: 'Vitamin D3/Kalsiyum desteği', createdAt: daysAgo(2)
      }
    ];

    const demoOwners = [
      { id: 'o1', name: 'Ayşe Kaya', phone: '0532 111 2233', email: 'ayse@email.com', address: 'Kadıköy, İstanbul', createdAt: daysAgo(45) },
      { id: 'o2', name: 'Mehmet Yıldız', phone: '0541 444 5566', email: 'mehmet@email.com', address: 'Çankaya, Ankara', createdAt: daysAgo(30) },
      { id: 'o3', name: 'Kemal Arslan', phone: '0555 777 8899', email: 'kemal@email.com', address: 'Bornova, İzmir', createdAt: daysAgo(20) },
      { id: 'o4', name: 'Zeynep Demir', phone: '0533 222 3344', email: 'zeynep@email.com', address: 'Nilüfer, Bursa', createdAt: daysAgo(12) },
      { id: 'o5', name: 'Caner Öztürk', phone: '0542 888 9900', email: 'caner@email.com', address: 'Beşiktaş, İstanbul', createdAt: daysAgo(6) },
      { id: 'o6', name: 'Elif Şahin', phone: '0505 666 7788', email: 'elif@email.com', address: 'Muratpaşa, Antalya', createdAt: daysAgo(2) }
    ];

    const demoWeights = [
      { id: 'w1', patientId: 'p1', date: dateOffset(-120), weight: 26.8, note: 'Yıllık kontrol' },
      { id: 'w2', patientId: 'p1', date: dateOffset(-90), weight: 27.4, note: 'Yaz kontrolü' },
      { id: 'w3', patientId: 'p1', date: dateOffset(-60), weight: 28.6, note: 'Hafif artış' },
      { id: 'w4', patientId: 'p1', date: dateOffset(-30), weight: 28.2, note: 'Diyet düzenlemesi' },
      { id: 'w5', patientId: 'p1', date: dateOffset(-2), weight: 28.0, note: 'Güncel muayene' },
      { id: 'w6', patientId: 'p2', date: dateOffset(-120), weight: 5.1, note: 'Başlangıç' },
      { id: 'w7', patientId: 'p2', date: dateOffset(-90), weight: 4.9, note: 'Hafif kilo kaybı' },
      { id: 'w8', patientId: 'p2', date: dateOffset(-60), weight: 4.7, note: 'KBH şüphesi' },
      { id: 'w9', patientId: 'p2', date: dateOffset(-30), weight: 4.6, note: 'Renal diyet başlandı' },
      { id: 'w10', patientId: 'p2', date: dateOffset(-3), weight: 4.5, note: 'Stabil' },
      { id: 'w11', patientId: 'p5', date: dateOffset(-100), weight: 11.4, note: 'Rutin' },
      { id: 'w12', patientId: 'p5', date: dateOffset(-70), weight: 11.9, note: 'Büyüme' },
      { id: 'w13', patientId: 'p5', date: dateOffset(-45), weight: 12.6, note: 'Alerji tedavisi' },
      { id: 'w14', patientId: 'p5', date: dateOffset(-20), weight: 12.5, note: 'Stabil' },
      { id: 'w15', patientId: 'p5', date: dateOffset(-1), weight: 12.4, note: 'Kontrol' },
    ];

    const demoAppointments = [
      { id: 'a1', patientId: 'p1', ownerId: 'o1', date: dateOffset(0), time: '09:30', duration: 30, type: 'Kontrol', reason: 'Gastroenterit kontrolü ve sıvı değerlendirmesi', status: 'confirmed', notes: '' },
      { id: 'a2', patientId: 'p2', ownerId: 'o2', date: dateOffset(0), time: '11:00', duration: 45, type: 'Kontrol', reason: 'Böbrek değerleri (IRIS Evre 2) takibi', status: 'confirmed', notes: 'Açlık kan alınacak' },
      { id: 'a3', patientId: 'p3', ownerId: 'o3', date: dateOffset(0), time: '14:30', duration: 60, type: 'Muayene', reason: 'Sağ ön bacak topallık muayenesi', status: 'pending', notes: '' },
      { id: 'a4', patientId: 'p5', ownerId: 'o5', date: dateOffset(0), time: '16:15', duration: 30, type: 'Muayene', reason: 'Atopik dermatit kaşıntı değerlendirmesi', status: 'confirmed', notes: '' },
      { id: 'a5', patientId: 'p4', ownerId: 'o4', date: dateOffset(1), time: '10:00', duration: 30, type: 'Aşı', reason: 'Diş ve genel sağlık kontrolü', status: 'confirmed', notes: '' },
      { id: 'a6', patientId: 'p6', ownerId: 'o6', date: dateOffset(2), time: '13:30', duration: 20, type: 'Kontrol', reason: 'Tüy ve gaga bakımı', status: 'pending', notes: '' },
      { id: 'a7', patientId: 'p1', ownerId: 'o1', date: dateOffset(3), time: '15:00', duration: 30, type: 'Aşı', reason: 'Yıllık karma aşı planlaması', status: 'confirmed', notes: '' },
      { id: 'a8', patientId: 'p2', ownerId: 'o2', date: dateOffset(4), time: '11:30', duration: 30, type: 'Kontrol', reason: 'Tansiyon ve UPC idrar kontrolü', status: 'pending', notes: '' },
      { id: 'a9', patientId: 'p5', ownerId: 'o5', date: dateOffset(6), time: '17:00', duration: 30, type: 'Kontrol', reason: 'Diyet yanıt değerlendirmesi', status: 'confirmed', notes: '' },
      { id: 'a10', patientId: 'p3', ownerId: 'o3', date: dateOffset(-2), time: '10:30', duration: 45, type: 'Aşı', reason: 'Equine Influenza aşılama', status: 'completed', notes: 'Sorunsuz uygulandı' },
    ];

    const demoCases = [
      {
        id: 'c1', patientId: 'p1', caseNo: 'VT-2026-001',
        chiefComplaint: 'Kusma ve iştahsızlık (3 gündür)',
        anamnesis: 'Hasta 3 gündür aralıklı kusma ve iştahsızlık şikayetiyle getirilmiştir. Önceki gün çiğ et yediği öğrenilmiştir. Dışkı yumuşak fakat kan içermiyor.',
        physicalExam: 'BKD: 38.6°C, KTA: 92 at/dk, SS: 24/dk. Mukozalar pembe, hafif dehidrasyon (~%5). Batın palpasyonunda epigastrik hassasiyet mevcut.',
        vitals: { temp: '38.6', hr: '92', rr: '24', bp: '125/78', weight: '28' },
        diagnoses: 'Akut Gastroenterit (Olası)',
        differentials: 'Yabancı cisim, akut pankreatit, diyet değişikliği/intoksikasyon',
        treatment: 'IV Ringer Laktat desteği, antiemetik tedavi, mide koruyucu, 12 saat sonrası düşük yağlı bland diyet.',
        medications: [
          { drugId: 'med9', name: 'Maropitant', dose: '1 mg/kg (28 mg)', route: 'SC', freq: 'SID', duration: '3 gün' },
          { drugId: 'med19', name: 'Omeprazol', dose: '1 mg/kg (28 mg)', route: 'IV/PO', freq: 'SID', duration: '5 gün' }
        ],
        status: 'open',
        createdAt: daysAgo(2)
      },
      {
        id: 'c2', patientId: 'p2', caseNo: 'VT-2026-002',
        chiefComplaint: 'Poliüri/polidipsi ve hafif kilo kaybı',
        anamnesis: 'Son 2 aydır su tüketiminde artış ve kum kabında daha sık idrar. İştah seçici.',
        physicalExam: 'BKD: 38.3°C, KTA: 176 at/dk, SS: 28/dk. BCS 4/9. Böbrekler palpasyonda hafif küçük ve düzenli.',
        vitals: { temp: '38.3', hr: '176', rr: '28', bp: '148/92', weight: '4.5' },
        diagnoses: 'Kronik Böbrek Hastalığı (IRIS Evre 2)',
        differentials: 'Hipertiroidizm, Diyabetes Mellitus, kronik piyelonefrit',
        treatment: 'Renal diyet geçişi, taze su teşviki, proteinüri kontrolü için Benazepril, 4 hafta sonra biyokimya ve tansiyon kontrolü.',
        medications: [
          { drugId: 'med8', name: 'Benazepril', dose: '0.5 mg/kg (2.25 mg)', route: 'PO', freq: 'SID', duration: 'Uzun dönem' }
        ],
        status: 'open',
        createdAt: daysAgo(5)
      },
      {
        id: 'c3', patientId: 'p5', caseNo: 'VT-2026-003',
        chiefComplaint: 'Tekrarlayan pati yalama ve kulak kızarıklığı',
        anamnesis: 'Bahar aylarında artan kaşıntı ve interdigital eritem. Tavuklu mama sonrası alevlenme öyküsü.',
        physicalExam: 'BKD: 38.4°C, KTA: 104 at/dk, SS: 30/dk. Bilateral otitis eksterna hafif eritematöz, interdigital bölgelerde hafif alopesi.',
        vitals: { temp: '38.4', hr: '104', rr: '30', bp: '', weight: '12.4' },
        diagnoses: 'Atopik Dermatit / Gıda Alerjisi',
        differentials: 'Sarcoptes/Demodex uyuz, Malassezia dermatiti, pire alerjisi',
        treatment: 'Eliminasyon diyeti (hidrolize protein), topikal antiseptik şampuan, kısa süreli düşük doz antienflamatuvar planı.',
        medications: [
          { drugId: 'med4', name: 'Prednizolon', dose: '0.5 mg/kg (6.2 mg)', route: 'PO', freq: 'SID', duration: '5 gün (azaltarak kes)' }
        ],
        status: 'closed',
        createdAt: daysAgo(1)
      }
    ];

    const demoLabs = [
      {
        id: 'lab_r1', patientId: 'p2', species: 'Kedi',
        type: 'Böbrek Kontrol Paneli (CBC + Biyokimya)', date: dateOffset(-3),
        notes: 'IRIS Evre 2 uyumlu hafif azotemi ve sınırda anemi. Fosfor kontrolü önerildi.',
        params: { 'BUN': 44, 'Kreatinin': 2.8, 'Fosfor': 6.4, 'HCT': 29, 'Potasyum (K+)': 4.3, 'Sodyum (Na+)': 154, 'Glukoz': 118, 'T4 (Total)': 2.1 }
      },
      {
        id: 'lab_r2', patientId: 'p1', species: 'Köpek',
        type: 'Akut GI Tarama Paneli', date: dateOffset(-2),
        notes: 'Hafif stres/inflamatuvar lökositoz. Pankreas ve böbrek değerleri stabil.',
        params: { 'WBC': 19.2, 'HCT': 51, 'ALT': 68, 'ALP': 134, 'BUN': 22, 'Kreatinin': 1.1, 'Glukoz': 96, 'PLT': 290 }
      }
    ];

    const demoVaccinations = [
      { id: 'v1', patientId: 'p1', vaccine: 'DHPPi+L', date: dateOffset(-340), nextDate: dateOffset(25), batchNo: 'BN20250315', veterinarian: 'Dr. Demo' },
      { id: 'v2', patientId: 'p2', vaccine: 'FVRCP', date: dateOffset(-350), nextDate: dateOffset(15), batchNo: 'BN20250210', veterinarian: 'Dr. Demo' },
      { id: 'v3', patientId: 'p5', vaccine: 'Kuduz', date: dateOffset(-358), nextDate: dateOffset(7), batchNo: 'RB20250401', veterinarian: 'Dr. Demo' },
      { id: 'v4', patientId: 'p3', vaccine: 'Equine Influenza', date: dateOffset(-2), nextDate: dateOffset(180), batchNo: 'EQ20261224', veterinarian: 'Dr. Demo' }
    ];

    const demoReminders = [
      { id: 'r1', userId: 'demo', type: 'vaccination', patientId: 'p5', date: dateOffset(7), message: 'Tarçın – Kuduz aşısı yenilemesi (7 gün kaldı)', done: false, isCompleted: false },
      { id: 'r2', userId: 'demo', type: 'vaccination', patientId: 'p2', date: dateOffset(15), message: 'Pamuk – FVRCP aşı yenilemesi', done: false, isCompleted: false },
      { id: 'r3', userId: 'demo', type: 'checkup', patientId: 'p1', date: dateOffset(0), message: 'Boncuk – Gastroenterit kontrol ve hidrasyon takibi', done: false, isCompleted: false },
      { id: 'r4', userId: 'demo', type: 'medication', patientId: 'p2', date: dateOffset(2), message: 'Pamuk – Benazepril sonrası kreatinin ve K+ kontrolü', done: false, isCompleted: false },
    ];

    const demoNotes = [
      {
        id: 'n1', userId: 'demo', title: 'Kedi Acil Hiperkalemi Protokolü',
        content: 'Erkek kedi üretral tıkanmada K+ > 6.5 mEq/L ise:\n1) Kalsiyum glukonat %10 (0.5–1.0 mL/kg yavaş IV, EKG eşliğinde)\n2) Regular insülin (0.1–0.2 U/kg IV) + Dekstroz (%50, 0.5–1 g/kg seyreltilmiş)\n3) Hemen ardından kateterizasyon ve IV %0.9 NaCl.',
        tags: ['Acil', 'Kedi', 'Elektrolit'], color: 'note-pink', createdAt: daysAgo(4), updatedAt: daysAgo(4)
      },
      {
        id: 'n2', userId: 'demo', title: 'IRIS 2023 KBH Evreleme Özeti',
        content: 'Köpek Kreatinin: Evre 1 <1.4 | Evre 2: 1.4–2.0 | Evre 3: 2.1–5.0 | Evre 4 >5.0 mg/dL\nKedi Kreatinin: Evre 1 <1.6 | Evre 2: 1.6–2.8 | Evre 3: 2.9–5.0 | Evre 4 >5.0 mg/dL\nSDMA erken evre teşhis için değerlidir.',
        tags: ['Böbrek', 'Klinik'], color: 'note-blue', createdAt: daysAgo(7), updatedAt: daysAgo(7)
      },
      {
        id: 'n3', userId: 'demo', title: 'RECOVER CPR Altın Kuralları',
        content: '• Kompresyon hızı: 100–120 / dk\n• Döngü: Her 2 dakikada bir uygulayıcı değişimi\n• Epinefrin düşük doz: 0.01 mg/kg IV (her 3–5 dk)\n• Entübasyon ve EtCO2 izlemi (hedef >15 mmHg)',
        tags: ['Acil', 'CPR'], color: 'note-green', createdAt: daysAgo(1), updatedAt: daysAgo(1)
      }
    ];

    const demoActivity = [
      { id: 'act1', userId: 'demo', date: dateOffset(-4), xp: 45, actions: 2, topics: ['pharmacology'] },
      { id: 'act2', userId: 'demo', date: dateOffset(-3), xp: 60, actions: 3, topics: ['anatomy'] },
      { id: 'act3', userId: 'demo', date: dateOffset(-2), xp: 40, actions: 2, topics: ['internal'] },
      { id: 'act4', userId: 'demo', date: dateOffset(-1), xp: 75, actions: 3, topics: ['quiz'] },
      { id: 'act5', userId: 'demo', date: dateOffset(0), xp: 30, actions: 1, topics: ['case'] },
    ];

    DB.setAll(DB.KEYS.PATIENTS, demoPatients);
    DB.setAll(DB.KEYS.OWNERS, demoOwners);
    DB.setAll(DB.KEYS.WEIGHT_HISTORY, demoWeights);
    DB.setAll(DB.KEYS.APPOINTMENTS, demoAppointments);
    DB.setAll(DB.KEYS.CASES, demoCases);
    DB.setAll(DB.KEYS.LAB_RESULTS, demoLabs);
    DB.setAll(DB.KEYS.VACCINATIONS, demoVaccinations);
    DB.setAll(DB.KEYS.REMINDERS, demoReminders);
    DB.setAll(DB.KEYS.NOTES, demoNotes);
    DB.setAll(DB.KEYS.STUDY_ACTIVITY, demoActivity);
    DB.setAll(DB.KEYS.STUDY_PROGRESS, [
      { id: 'sp1', userId: 'demo', subject: 'pharmacology', progress: 65 },
      { id: 'sp2', userId: 'demo', subject: 'anatomy', progress: 45 },
      { id: 'sp3', userId: 'demo', subject: 'internal', progress: 80 },
      { id: 'sp4', userId: 'demo', subject: 'physiology', progress: 55 },
    ]);
    DB.setAll(DB.KEYS.INVOICES, [
      {
        id: 'inv_c1', caseId: 'c1', vatRate: 10,
        items: [
          { desc: 'Genel Muayene', qty: 1, price: 750 },
          { desc: 'CBC + Biyokimya Paneli', qty: 1, price: 1400 },
          { desc: 'IV Sıvı & Yatış / Gün', qty: 1, price: 1500 },
          { desc: 'Enjeksiyon / Uygulama', qty: 2, price: 350 }
        ]
      }
    ]);
    seedICU();

    localStorage.setItem('va_demo_loaded', '1');
    localStorage.setItem('va_demo_loaded_v2', '1');
    localStorage.setItem('va_demo_loaded_v3', '1');
  }
};
