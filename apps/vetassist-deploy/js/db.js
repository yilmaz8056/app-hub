/* ===================================================
   VetAssist – LocalStorage Database Layer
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
    } else {
      item.id = item.id || DB.generateId();
      item.createdAt = new Date().toISOString();
      all.unshift(item);
    }
    this.setAll(key, all);
    return item;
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
      if (!user) return;
      const updated = { ...user, ...updates };
      this.setCurrentUser(updated);
      DB.save(DB.KEYS.USERS, updated);
      return updated;
    }
  },

  // Patients
  patients: {
    getAll() { return DB.getAll(DB.KEYS.PATIENTS); },
    getById(id) { return DB.getById(DB.KEYS.PATIENTS, id); },
    save(patient) { return DB.save(DB.KEYS.PATIENTS, patient); },
    delete(id) { DB.delete(DB.KEYS.PATIENTS, id); },
    search(query) {
      const q = query.toLowerCase();
      return DB.getAll(DB.KEYS.PATIENTS).filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.species?.toLowerCase().includes(q) ||
        p.breed?.toLowerCase().includes(q) ||
        p.microchip?.toLowerCase().includes(q)
      );
    }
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
    getTodayAppointments() {
      const today = new Date().toISOString().split('T')[0];
      return DB.query(DB.KEYS.APPOINTMENTS, a => a.date === today);
    },
    getUpcoming(days = 7) {
      const now = new Date();
      const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      return DB.getAll(DB.KEYS.APPOINTMENTS)
        .filter(a => {
          const d = new Date(a.date);
          return d >= now && d <= future && a.status !== 'cancelled';
        })
        .sort((a, b) => new Date(a.date) - new Date(b.date));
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

  // Lab Results
  labResults: {
    getAll() { return DB.getAll(DB.KEYS.LAB_RESULTS); },
    getByPatient(patientId) { return DB.query(DB.KEYS.LAB_RESULTS, r => r.patientId === patientId); },
    save(r) { return DB.save(DB.KEYS.LAB_RESULTS, r); },
    delete(id) { DB.delete(DB.KEYS.LAB_RESULTS, id); }
  },

  // Vaccinations
  vaccinations: {
    getAll() { return DB.getAll(DB.KEYS.VACCINATIONS); },
    getByPatient(patientId) { return DB.query(DB.KEYS.VACCINATIONS, v => v.patientId === patientId); },
    getUpcoming(days = 30) {
      const now = new Date();
      const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
      return DB.getAll(DB.KEYS.VACCINATIONS)
        .filter(v => {
          if (!v.nextDate) return false;
          const d = new Date(v.nextDate);
          return d >= now && d <= future;
        });
    },
    save(v) { return DB.save(DB.KEYS.VACCINATIONS, v); },
    delete(id) { DB.delete(DB.KEYS.VACCINATIONS, id); }
  },

  // Notes
  notes: {
    getAll() { return DB.getAll(DB.KEYS.NOTES); },
    getById(id) { return DB.getById(DB.KEYS.NOTES, id); },
    getByUser(userId) { return DB.query(DB.KEYS.NOTES, n => n.userId === userId); },
    save(n) { return DB.save(DB.KEYS.NOTES, n); },
    delete(id) { DB.delete(DB.KEYS.NOTES, id); },
    search(userId, query) {
      const q = query.toLowerCase();
      return DB.query(DB.KEYS.NOTES, n =>
        n.userId === userId && (
          n.title?.toLowerCase().includes(q) ||
          n.content?.toLowerCase().includes(q) ||
          n.tags?.some(t => t.toLowerCase().includes(q))
        )
      );
    }
  },

  // Reminders
  reminders: {
    getAll() { return DB.getAll(DB.KEYS.REMINDERS); },
    getById(id) { return DB.getById(DB.KEYS.REMINDERS, id); },
    getByUser(userId) { return DB.query(DB.KEYS.REMINDERS, r => r.userId === userId); },
    getPending(userId) {
      const today = new Date().toISOString().split('T')[0];
      return DB.query(DB.KEYS.REMINDERS, r =>
        r.userId === userId && !r.done && !r.isCompleted && r.date <= today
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

  // Stats
  stats: {
    getDashboard(userId, role) {
      if (role === 'vet') {
        const patients = DB.getAll(DB.KEYS.PATIENTS);
        const cases = DB.getAll(DB.KEYS.CASES);
        const notes = DB.query(DB.KEYS.NOTES, n => n.userId === userId);
        const today = new Date().toISOString().split('T')[0];
        const todayAppts = DB.getAll(DB.KEYS.APPOINTMENTS).filter(a => a.date === today);
        const thisMonth = new Date();
        thisMonth.setDate(1);
        const newPatients = patients.filter(p => new Date(p.createdAt) >= thisMonth);
        const openCases = cases.filter(c => c.status === 'open' || !c.status);
        return {
          totalPatients: patients.length,
          totalCases: cases.length,
          newPatients: newPatients.length,
          todayAppointments: todayAppts.length,
          openCases: openCases.length,
          notesCount: notes.length
        };
      } else {
        const progress = DB.query(DB.KEYS.STUDY_PROGRESS, s => s.userId === userId);
        const quizzes = DB.query(DB.KEYS.QUIZ_HISTORY, q => q.userId === userId);
        const avgScore = quizzes.length
          ? Math.round(quizzes.reduce((sum, q) => sum + (q.score || 0), 0) / quizzes.length)
          : 0;
        return {
          studiedTopics: progress.length,
          quizCount: quizzes.length,
          avgScore,
          streak: 5 // demo
        };
      }
    },
    updateStudy(userId, type, score) {
      // Could update study progress here in future
    }
  },

  // Init demo data
  initDemoData() {
    if (localStorage.getItem('va_demo_loaded')) return;

    // Demo patients
    const demoPatients = [
      {
        id: 'p1', name: 'Boncuk', species: 'Köpek', breed: 'Golden Retriever',
        gender: 'Dişi', birthDate: '2021-03-15', weight: 28, microchip: 'TR123456789',
        ownerId: 'o1', allergies: 'Penisilin', chronicDiseases: 'Yok',
        currentMeds: 'Yok', createdAt: new Date().toISOString()
      },
      {
        id: 'p2', name: 'Pamuk', species: 'Kedi', breed: 'Türk Van',
        gender: 'Erkek', birthDate: '2020-07-22', weight: 4.5, microchip: 'TR987654321',
        ownerId: 'o2', allergies: 'Yok', chronicDiseases: 'Kronik böbrek yetmezliği',
        currentMeds: 'Renalzin 1x1', createdAt: new Date().toISOString()
      },
      {
        id: 'p3', name: 'Rüzgar', species: 'At', breed: 'İngiliz Atı',
        gender: 'Erkek', birthDate: '2018-05-10', weight: 520, microchip: 'TR567891234',
        ownerId: 'o3', allergies: 'Sulfonamid', chronicDiseases: 'Yok',
        currentMeds: 'Yok', createdAt: new Date().toISOString()
      }
    ];

    const demoOwners = [
      { id: 'o1', name: 'Ayşe Kaya', phone: '0532 111 2233', email: 'ayse@email.com', address: 'Kadıköy, İstanbul', createdAt: new Date().toISOString() },
      { id: 'o2', name: 'Mehmet Yıldız', phone: '0541 444 5566', email: 'mehmet@email.com', address: 'Çankaya, Ankara', createdAt: new Date().toISOString() },
      { id: 'o3', name: 'Kemal Arslan', phone: '0555 777 8899', email: 'kemal@email.com', address: 'Bornova, İzmir', createdAt: new Date().toISOString() }
    ];

    const today = new Date().toISOString().split('T')[0];
    const demoAppointments = [
      { id: 'a1', patientId: 'p1', ownerId: 'o1', date: today, time: '09:30', reason: 'Rutin kontrol ve aşı', status: 'confirmed', notes: '', createdAt: new Date().toISOString() },
      { id: 'a2', patientId: 'p2', ownerId: 'o2', date: today, time: '11:00', reason: 'Böbrek değerleri kontrolü', status: 'confirmed', notes: '', createdAt: new Date().toISOString() },
      { id: 'a3', patientId: 'p3', ownerId: 'o3', date: today, time: '14:30', reason: 'Topallık muayenesi', status: 'pending', notes: '', createdAt: new Date().toISOString() }
    ];

    const demoCases = [
      {
        id: 'c1', patientId: 'p1', caseNo: 'VT-2024-001',
        chiefComplaint: 'Kusma ve iştahsızlık',
        anamnesis: 'Hasta 3 gündür aralıklı kusma ve iştahsızlık şikayetiyle getirilmiştir. Çiğ et yemiş olabilir.',
        physicalExam: 'BKD: 38.6°C, KTA: 92 at/dk, SS: 24/dk. Batın palpasyonunda hassasiyet mevcut.',
        vitals: { temp: '38.6', hr: '92', rr: '24', bp: '', weight: '28' },
        diagnoses: 'Gastroenterit (Olası)',
        differentials: 'Yabancı cisim, pankretait, intoksikasyon',
        treatment: 'IV sıvı tedavisi, antiemetik, diyet değişikliği',
        medications: [{ name: 'Metoklopramid', dose: '0.5 mg/kg', route: 'IV', duration: '3 gün' }],
        status: 'open',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    const demoVaccinations = [
      {
        id: 'v1', patientId: 'p1', vaccine: 'DHPPi+L', date: '2024-03-15',
        nextDate: '2025-03-15', batchNo: 'BN20240315', veterinarian: 'Dr. Demo',
        createdAt: new Date().toISOString()
      },
      {
        id: 'v2', patientId: 'p2', vaccine: 'FVRCP', date: '2024-02-10',
        nextDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        batchNo: 'BN20240210', veterinarian: 'Dr. Demo',
        createdAt: new Date().toISOString()
      }
    ];

    DB.setAll(DB.KEYS.PATIENTS, demoPatients);
    DB.setAll(DB.KEYS.OWNERS, demoOwners);
    DB.setAll(DB.KEYS.APPOINTMENTS, demoAppointments);
    DB.setAll(DB.KEYS.CASES, demoCases);
    DB.setAll(DB.KEYS.VACCINATIONS, demoVaccinations);
    DB.setAll(DB.KEYS.NOTES, []);
    DB.setAll(DB.KEYS.REMINDERS, [
      {
        id: 'r1', userId: 'demo', type: 'vaccination', patientId: 'p2',
        date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        message: 'Pamuk – FVRCP aşı yenilemesi', isCompleted: false,
        createdAt: new Date().toISOString()
      },
      {
        id: 'r2', userId: 'demo', type: 'checkup', patientId: 'p1',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        message: 'Boncuk – Kontrol muayenesi', isCompleted: false,
        createdAt: new Date().toISOString()
      }
    ]);

    localStorage.setItem('va_demo_loaded', '1');
  }
};
