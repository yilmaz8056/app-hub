(function (root) {
  'use strict';

  const STORAGE_KEY = 'gs_pro_state_v2';

  function getCatalog() {
    if (typeof window !== 'undefined' && window.BADGE_DEFINITIONS) {
      return {
        BADGE_DEFINITIONS: window.BADGE_DEFINITIONS,
        LEVEL_THRESHOLDS: window.LEVEL_THRESHOLDS || []
      };
    }
    if (typeof require === 'function') {
      try { return require('./mockData.js'); } catch (e) {}
    }
    return { BADGE_DEFINITIONS: [], LEVEL_THRESHOLDS: [] };
  }

  function createDefaultState() {
    return {
      version: 2,
      user: {
        onboarded: false,
        name: '',
        profileType: 'colyak',
        extraAllergens: [],
        theme: 'light',
        soundEnabled: true,
        isPro: false,
        points: 50,
        scansCount: 0,
        analysesCount: 0,
        venuesRated: 0,
        venuesAdded: 0,
        productsAdded: 0,
        passportOpened: false,
        streak: 0,
        lastLogDate: null,
        unlockedBadges: ['hos_geldin'],
        geminiApiKey: ''
      },
      favorites: {
        recipes: [],
        places: [],
        products: []
      },
      shoppingList: [],
      scanHistory: [],
      symptomLogs: [],
      labResults: [],
      customProducts: [],
      customPlaces: [],
      venueReviews: {}, // { [placeId]: [{ user, date, rating, safeConfirm, text }] }
      savedAiRecipes: [],
      activeMealPlan: null,
      notifications: [
        {
          id: 'welcome-1',
          title: 'GlutenSıfır PRO v2.0 hazır!',
          text: 'Barkod tarayıcı, etiket röntgeni ve 7 dilde şef kartı artık tek yerde.',
          icon: 'ph-sparkle',
          time: 'Şimdi',
          read: false
        }
      ]
    };
  }

  function getStorage() {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
    return null;
  }

  function computeLevel(points) {
    const { LEVEL_THRESHOLDS } = getCatalog();
    const sorted = [...LEVEL_THRESHOLDS].sort((a, b) => a.min - b.min);
    let current = sorted[0] || { level: 1, min: 0, title: 'Yeni Başlayan' };
    let next = null;
    for (let i = 0; i < sorted.length; i++) {
      if (points >= sorted[i].min) {
        current = sorted[i];
        next = sorted[i + 1] || null;
      }
    }
    const span = next ? (next.min - current.min) : 100;
    const progress = next ? Math.min(100, Math.round(((points - current.min) / span) * 100)) : 100;
    return {
      level: current.level,
      title: current.title,
      currentMin: current.min,
      nextMin: next ? next.min : current.min,
      progress
    };
  }

  const store = {
    state: createDefaultState(),

    init() {
      const ls = getStorage();
      const defaults = createDefaultState();
      if (!ls) {
        this.state = defaults;
        return this.state;
      }

      try {
        const raw = ls.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.state = this.mergeDefaults(defaults, parsed);
          return this.state;
        }
      } catch (e) {
        // Fallback to migration/defaults
      }

      // Migrate v1 localStorage keys if present
      this.state = defaults;
      try {
        const oldProfile = ls.getItem('gs_profile');
        if (oldProfile) {
          this.state.user.profileType = oldProfile;
          this.state.user.onboarded = true;
        }
        const oldKey = ls.getItem('gs_gemini_key');
        if (oldKey) this.state.user.geminiApiKey = oldKey;

        const oldStreak = parseInt(ls.getItem('gs_streak') || '0', 10);
        if (!Number.isNaN(oldStreak)) this.state.user.streak = oldStreak;

        const oldLastDate = ls.getItem('gs_last_log_date');
        if (oldLastDate) this.state.user.lastLogDate = oldLastDate;

        const oldSymptoms = JSON.parse(ls.getItem('gs_symptoms') || '[]');
        if (Array.isArray(oldSymptoms) && oldSymptoms.length > 0) {
          this.state.symptomLogs = oldSymptoms.map((s, idx) => ({
            id: `mig-${idx}-${Date.now()}`,
            dateIso: new Date().toISOString(),
            displayDate: s.date || 'Kayıt',
            status: s.status || 'Harika',
            severity: s.status === 'Kaçak' ? 4 : s.status === 'Şişkinlik' ? 2 : 1,
            trigger: '',
            note: '',
            color: s.color || '#0D7A5F'
          }));
        }

        const oldCustomProducts = JSON.parse(ls.getItem('gs_custom_products') || '[]');
        if (Array.isArray(oldCustomProducts) && oldCustomProducts.length > 0) {
          this.state.customProducts = oldCustomProducts;
        }
      } catch (e) {
        // Ignore broken legacy keys
      }

      this.save();
      return this.state;
    },

    mergeDefaults(defaults, parsed) {
      return {
        ...defaults,
        ...parsed,
        user: { ...defaults.user, ...(parsed.user || {}) },
        favorites: {
          recipes: Array.isArray(parsed.favorites?.recipes) ? parsed.favorites.recipes : [],
          places: Array.isArray(parsed.favorites?.places) ? parsed.favorites.places : [],
          products: Array.isArray(parsed.favorites?.products) ? parsed.favorites.products : []
        },
        shoppingList: Array.isArray(parsed.shoppingList) ? parsed.shoppingList : [],
        scanHistory: Array.isArray(parsed.scanHistory) ? parsed.scanHistory : [],
        symptomLogs: Array.isArray(parsed.symptomLogs) ? parsed.symptomLogs : [],
        labResults: Array.isArray(parsed.labResults) ? parsed.labResults : [],
        customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
        customPlaces: Array.isArray(parsed.customPlaces) ? parsed.customPlaces : [],
        venueReviews: parsed.venueReviews && typeof parsed.venueReviews === 'object' ? parsed.venueReviews : {},
        savedAiRecipes: Array.isArray(parsed.savedAiRecipes) ? parsed.savedAiRecipes : [],
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : defaults.notifications
      };
    },

    save() {
      const ls = getStorage();
      if (!ls) return;
      try {
        ls.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {
        console.warn('LocalStorage write failed:', e && e.message);
      }
    },

    getLevelInfo() {
      return computeLevel(this.state.user.points || 0);
    },

    addPoints(pts, reason) {
      const before = computeLevel(this.state.user.points || 0);
      this.state.user.points = (this.state.user.points || 0) + Math.max(0, Number(pts) || 0);
      const after = computeLevel(this.state.user.points);
      const newlyUnlockedBadges = this.evaluateBadges();

      if (reason && newlyUnlockedBadges.length > 0) {
        newlyUnlockedBadges.forEach((b) => {
          this.pushNotification(`Yeni Rozet: ${b.name}!`, b.desc, b.icon);
        });
      }

      this.save();
      return {
        levelUp: after.level > before.level,
        newLevel: after,
        newlyUnlockedBadges
      };
    },

    evaluateBadges() {
      const u = this.state.user;
      const unlocked = new Set(Array.isArray(u.unlockedBadges) ? u.unlockedBadges : []);
      const checks = {
        hos_geldin: true,
        ilk_tarama: u.scansCount >= 1,
        tarama_ustasi: u.scansCount >= 5,
        etiket_uzmani: u.analysesCount >= 1,
        mekan_kasifi: u.venuesRated >= 1 || u.venuesAdded >= 1,
        seri_3: u.streak >= 3,
        katkici: u.productsAdded >= 1 || u.venuesAdded >= 1,
        sef_karti: Boolean(u.passportOpened)
      };

      const { BADGE_DEFINITIONS } = getCatalog();
      const fresh = [];
      BADGE_DEFINITIONS.forEach((badge) => {
        if (checks[badge.id] && !unlocked.has(badge.id)) {
          unlocked.add(badge.id);
          fresh.push(badge);
        }
      });

      u.unlockedBadges = Array.from(unlocked);
      return fresh;
    },

    pushNotification(title, text, icon = 'ph-bell-ringing') {
      this.state.notifications.unshift({
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        text,
        icon,
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        read: false
      });
      if (this.state.notifications.length > 20) this.state.notifications.pop();
      this.save();
    },

    recordScan(entry) {
      this.state.user.scansCount = (this.state.user.scansCount || 0) + 1;
      this.state.scanHistory.unshift({
        barcode: entry.barcode || '',
        name: entry.name || 'Ürün',
        brand: entry.brand || '',
        status: entry.status || 'warning',
        score: entry.score,
        timestamp: new Date().toISOString(),
        source: entry.source || 'local'
      });
      if (this.state.scanHistory.length > 30) this.state.scanHistory.pop();
      return this.addPoints(10, 'Barkod Taraması');
    },

    recordSymptom(entry) {
      const now = new Date();
      const todayKey = now.toDateString();
      const u = this.state.user;

      if (u.lastLogDate !== todayKey) {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (u.lastLogDate === yesterday.toDateString()) {
          u.streak = (u.streak || 0) + 1;
        } else {
          u.streak = 1;
        }
        u.lastLogDate = todayKey;
      }

      const log = {
        id: `sym-${Date.now()}`,
        dateIso: now.toISOString(),
        displayDate: now.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
        status: entry.status,
        severity: Number(entry.severity) || 1,
        trigger: entry.trigger || '',
        note: entry.note || '',
        color: entry.color || '#0D7A5F'
      };
      this.state.symptomLogs.unshift(log);
      if (this.state.symptomLogs.length > 60) this.state.symptomLogs.pop();

      const reward = this.addPoints(5, 'Sağlık Günlüğü');
      return { log, reward };
    },

    toggleFavorite(bucket, id) {
      const key = String(id);
      const arr = this.state.favorites[bucket];
      if (!Array.isArray(arr)) return false;
      const idx = arr.map(String).indexOf(key);
      let added = false;
      if (idx === -1) {
        arr.push(id);
        added = true;
      } else {
        arr.splice(idx, 1);
      }
      this.save();
      return added;
    },

    isFavorite(bucket, id) {
      const arr = this.state.favorites[bucket] || [];
      return arr.map(String).includes(String(id));
    },

    addShoppingItem(name, amount = '', category = 'Genel') {
      const cleanName = String(name || '').trim();
      if (!cleanName) return null;
      const existing = this.state.shoppingList.find((x) => x.name.toLocaleLowerCase('tr-TR') === cleanName.toLocaleLowerCase('tr-TR') && !x.checked);
      if (existing) {
        if (amount && !existing.amount) existing.amount = amount;
        this.save();
        return existing;
      }
      const item = {
        id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        amount: String(amount || '').trim(),
        category: category || 'Genel',
        checked: false
      };
      this.state.shoppingList.unshift(item);
      this.save();
      return item;
    },

    exportJson() {
      return JSON.stringify({
        app: 'GlutenSıfır PRO',
        exportedAt: new Date().toISOString(),
        data: this.state
      }, null, 2);
    },

    importJson(jsonStr) {
      const parsed = JSON.parse(jsonStr);
      const payload = parsed && parsed.data ? parsed.data : parsed;
      if (!payload || typeof payload !== 'object' || !payload.user) {
        throw new Error('Geçersiz yedek dosyası formatı.');
      }
      this.state = this.mergeDefaults(createDefaultState(), payload);
      this.save();
      return this.state;
    },

    resetAll() {
      this.state = createDefaultState();
      this.save();
      return this.state;
    }
  };

  root.store = store;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = store;
  }
})(typeof window !== 'undefined' ? window : globalThis);
