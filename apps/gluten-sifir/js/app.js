// GlutenSıfır PRO v2.0 — Main Application Controller
(function () {
  'use strict';

  const esc = (s) => (window.glutenEngine ? window.glutenEngine.escapeHtml(s) : String(s ?? ''));

  const app = {
    currentView: 'home',
    currentScanTab: 'barcode',
    currentKitchenTab: 'list',
    currentRecipeCategory: 'all',
    currentDictLevel: 'all',
    currentCityFilter: 'Tümü',
    currentPlaceFilter: 'all',
    mapListMode: false,
    mapInstance: null,
    mapMarkersLayer: null,
    userLocation: null,
    selectedOnboardingProfile: 'colyak',
    selectedOnboardingAllergens: [],
    selectedPantry: [],
    selectedMood: { status: 'Harika', severity: 1, color: '#0D7A5F' },
    activePassportLang: 'tr',
    activeRecipe: null,
    activeServings: 2,
    activeRatingPlaceId: null,
    activeRatingStars: 5,
    timerInterval: null,
    timerRemainingSec: 0,
    timerName: '',
    confirmCallback: null,
    searchDebounce: null,

    init() {
      window.store.init();
      this.applyTheme(window.store.state.user.theme || 'light');
      this.registerServiceWorker();
      this.bindGlobalKeys();

      if (window.store.state.user.onboarded) {
        this.showMainApp();
      } else {
        document.getElementById('onboarding').classList.remove('hidden');
        document.getElementById('main-app').classList.add('hidden');
      }

      // Sync optional Firebase data silently in background
      this.trySyncFirebase();

      // Default lab date = today
      const dateInput = document.getElementById('lab-date');
      if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().slice(0, 10);
      }

      // Render static & dynamic modules
      this.renderSampleLabels();
      this.renderPantryChips();
      this.renderRecipeCategoryChips();
      this.renderCityChips();
      this.refreshAllViews();

      // Deep link hash support from PWA shortcuts
      this.handleHashShortcut();
    },

    registerServiceWorker() {
      if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      }
    },

    async trySyncFirebase() {
      if (!window.dbService || !window.dbService.isReady()) return;
      try {
        const [places, products, recipes] = await Promise.all([
          window.dbService.getPlaces(),
          window.dbService.getProducts(),
          window.dbService.getRecipes()
        ]);
        if (places.length) window.MOCK_PLACES = places;
        if (products.length) window.MOCK_PRODUCTS = products;
        if (recipes.length) window.MOCK_RECIPES = recipes;
        this.refreshAllViews();
      } catch (e) {}
    },

    handleHashShortcut() {
      const h = (location.hash || '').replace('#', '');
      if (!window.store.state.user.onboarded) return;
      if (h === 'scanner-barcode') this.navigate('scanner', 'barcode');
      else if (h === 'scanner-lab') this.navigate('scanner', 'lab');
      else if (h === 'passport') this.openPassportModal();
    },

    bindGlobalKeys() {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach((m) => m.classList.add('hidden'));
          this.hideSearchDropdowns();
          this.stopSpeech();
        }
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.header-search-wrap') && !e.target.closest('.mobile-search-wrap')) {
          this.hideSearchDropdowns();
        }
      });
    },

    // ================= DATA HELPERS =================
    getAllPlaces() {
      const base = Array.isArray(window.MOCK_PLACES) ? window.MOCK_PLACES : [];
      const custom = window.store.state.customPlaces || [];
      return [...custom, ...base];
    },

    getAllProducts() {
      const base = Array.isArray(window.MOCK_PRODUCTS) ? window.MOCK_PRODUCTS : [];
      const custom = window.store.state.customProducts || [];
      return [...base, ...custom];
    },

    getAllRecipes() {
      const base = Array.isArray(window.MOCK_RECIPES) ? window.MOCK_RECIPES : [];
      const ai = window.store.state.savedAiRecipes || [];
      return [...ai, ...base];
    },

    getProfileLabel(type) {
      if (type === 'colyak') return 'Çölyak Koruma Modu';
      if (type === 'hassasiyet') return 'Gluten Hassasiyet Modu';
      return 'Sağlıklı Yaşam Modu';
    },

    // ================= ONBOARDING =================
    selectOnboardingProfile(type) {
      this.selectedOnboardingProfile = type;
      document.querySelectorAll('#ob-step-1 .profile-choice').forEach((el) => {
        el.classList.toggle('selected', el.dataset.profile === type);
      });
    },

    nextOnboardingStep() {
      document.getElementById('ob-step-1').classList.add('hidden');
      document.getElementById('ob-step-2').classList.remove('hidden');
      document.getElementById('ob-dot-2').classList.add('active');
    },

    prevOnboardingStep() {
      document.getElementById('ob-step-2').classList.add('hidden');
      document.getElementById('ob-step-1').classList.remove('hidden');
      document.getElementById('ob-dot-2').classList.remove('active');
    },

    toggleOnboardingAllergen(key) {
      const idx = this.selectedOnboardingAllergens.indexOf(key);
      if (idx === -1) this.selectedOnboardingAllergens.push(key);
      else this.selectedOnboardingAllergens.splice(idx, 1);
      document.querySelectorAll('#ob-allergens-row .chip').forEach((el) => {
        el.classList.toggle('active', this.selectedOnboardingAllergens.includes(el.dataset.allergen));
      });
    },

    finishOnboarding() {
      const nameInput = document.getElementById('ob-name-input');
      const u = window.store.state.user;
      u.profileType = this.selectedOnboardingProfile;
      u.name = (nameInput?.value || '').trim();
      u.extraAllergens = [...this.selectedOnboardingAllergens];
      u.onboarded = true;
      window.store.save();

      document.getElementById('onboarding').classList.add('hidden');
      this.showMainApp();
      this.refreshAllViews();
      this.toast(`Hoş geldin${u.name ? ', ' + u.name : ''}! ${this.getProfileLabel(u.profileType)} aktif.`);
    },

    showMainApp() {
      document.getElementById('onboarding').classList.add('hidden');
      document.getElementById('main-app').classList.remove('hidden');
      this.navigate('home');
    },

    // ================= THEME & SOUND =================
    applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      const icon = document.getElementById('theme-toggle-icon');
      if (icon) icon.className = theme === 'dark' ? 'ph ph-sun' : 'ph ph-moon';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', theme === 'dark' ? '#0B1210' : '#0D7A5F');
    },

    toggleTheme() {
      const cur = window.store.state.user.theme || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      window.store.state.user.theme = next;
      window.store.save();
      this.applyTheme(next);
      this.toast(next === 'dark' ? 'Koyu tema açıldı.' : 'Açık tema açıldı.');
    },

    toggleSound() {
      const u = window.store.state.user;
      u.soundEnabled = u.soundEnabled === false;
      window.store.save();
      this.renderProfileView();
      this.toast(u.soundEnabled ? 'Ses efektleri açıldı.' : 'Ses efektleri kapatıldı.');
    },

    // ================= NAVIGATION =================
    navigate(viewName, subTab) {
      if (this.currentView === 'scanner' && viewName !== 'scanner' && window.scanner) {
        window.scanner.stop();
      }
      this.currentView = viewName;

      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active-view'));
      const target = document.getElementById(`view-${viewName}`);
      if (target) target.classList.add('active-view');

      document.querySelectorAll('[data-nav]').forEach((el) => {
        el.classList.toggle('active', el.dataset.nav === viewName);
      });

      if (viewName === 'scanner') {
        this.switchScannerTab(subTab || this.currentScanTab || 'barcode');
      } else if (viewName === 'recipes') {
        this.switchKitchenTab(subTab || this.currentKitchenTab || 'list');
      } else if (viewName === 'map') {
        setTimeout(() => this.initOrUpdateMap(), 120);
      } else if (viewName === 'profile') {
        this.renderProfileView();
      } else if (viewName === 'home') {
        this.renderHome();
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    refreshAllViews() {
      this.updateChromeCounters();
      this.renderHome();
      this.renderRecipesList();
      this.renderDictionary();
      this.renderScanHistory();
      this.renderPlacesView();
      this.renderProfileView();
    },

    updateChromeCounters() {
      const u = window.store.state.user;
      const lvl = window.store.getLevelInfo();
      const uncheckedShop = (window.store.state.shoppingList || []).filter((i) => !i.checked).length;
      const unreadNotifs = (window.store.state.notifications || []).filter((n) => !n.read).length;

      const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setText('sidebar-streak-count', u.streak || 0);
      setText('sidebar-points-count', u.points || 0);
      setText('sidebar-level-label', `Sv.${lvl.level} • ${lvl.title}`);
      setText('sidebar-shop-count', uncheckedShop);

      const shopBadge = document.getElementById('header-shop-badge');
      if (shopBadge) {
        shopBadge.textContent = uncheckedShop;
        shopBadge.classList.toggle('hidden', uncheckedShop === 0);
      }
      const notifBadge = document.getElementById('header-notif-badge');
      if (notifBadge) {
        notifBadge.textContent = unreadNotifs;
        notifBadge.classList.toggle('hidden', unreadNotifs === 0);
      }
    },

    // ================= GLOBAL SUPER SEARCH =================
    handleGlobalSearch(rawQuery, source) {
      clearTimeout(this.searchDebounce);
      const box = document.getElementById(`global-search-results-${source}`);
      if (!box) return;
      const q = (rawQuery || '').trim();
      if (q.length < 2) {
        box.classList.add('hidden');
        return;
      }

      this.searchDebounce = setTimeout(() => {
        const fold = window.glutenEngine.foldAscii;
        const fq = fold(q);

        const prodHits = this.getAllProducts()
          .filter((p) => fold(`${p.name} ${p.brand} ${p.barcode}`).includes(fq))
          .slice(0, 4);
        const placeHits = this.getAllPlaces()
          .filter((p) => fold(`${p.name} ${p.city} ${p.district}`).includes(fq))
          .slice(0, 4);
        const recHits = this.getAllRecipes()
          .filter((r) => fold(r.name).includes(fq))
          .slice(0, 3);
        const dictHits = (window.GLUTEN_DICTIONARY || [])
          .filter((d) => fold(`${d.term} ${d.note}`).includes(fq))
          .slice(0, 3);

        const parts = [];
        if (prodHits.length) {
          parts.push(`<div class="search-group-label">Ürünler</div>`);
          prodHits.forEach((p) => {
            const pill = p.status === 'safe' ? 'safe' : p.status === 'danger' ? 'danger' : 'warning';
            const txt = p.status === 'safe' ? 'Güvenli' : p.status === 'danger' ? 'Riskli' : 'Dikkat';
            parts.push(`<div class="search-hit" onclick="app.openProductFromSearch('${esc(p.barcode)}')">
              <div><strong>${esc(p.name)}</strong><small>${esc(p.brand)} • ${esc(p.barcode)}</small></div>
              <span class="status-pill ${pill}">${txt}</span>
            </div>`);
          });
        }
        if (placeHits.length) {
          parts.push(`<div class="search-group-label">Mekanlar</div>`);
          placeHits.forEach((p) => {
            parts.push(`<div class="search-hit" onclick="app.openPlaceFromSearch('${esc(p.id)}')">
              <div><strong>${esc(p.name)}</strong><small>${esc(p.city)} / ${esc(p.district)}</small></div>
              <span class="score-chip ${p.safety}">${p.safetyScore}%</span>
            </div>`);
          });
        }
        if (recHits.length) {
          parts.push(`<div class="search-group-label">Tarifler</div>`);
          recHits.forEach((r) => {
            parts.push(`<div class="search-hit" onclick="app.hideSearchDropdowns(); app.showRecipeDetail('${esc(r.id)}')">
              <div><strong>${esc(r.name)}</strong><small>${esc(r.prep_time)} • ${r.calories} kcal</small></div>
              <span class="status-pill safe">Tarif</span>
            </div>`);
          });
        }
        if (dictHits.length) {
          parts.push(`<div class="search-group-label">İçerik &amp; E-Kodu Sözlüğü</div>`);
          dictHits.forEach((d) => {
            parts.push(`<div class="search-hit" onclick="app.openDictFromSearch('${esc(d.term)}')">
              <div><strong>${esc(d.term)}</strong><small>${esc(d.category)}</small></div>
              <span class="status-pill ${d.level}">${d.level === 'safe' ? 'Güvenli' : d.level === 'danger' ? 'Gluten' : 'Risk'}</span>
            </div>`);
          });
        }

        box.innerHTML = parts.length ? parts.join('') : `<div style="padding:14px; text-align:center;" class="muted">“${esc(q)}” için sonuç bulunamadı.</div>`;
        box.classList.remove('hidden');
      }, 140);
    },

    hideSearchDropdowns() {
      ['desktop', 'mobile'].forEach((s) => {
        const el = document.getElementById(`global-search-results-${s}`);
        if (el) el.classList.add('hidden');
      });
    },

    openProductFromSearch(barcode) {
      this.hideSearchDropdowns();
      const prod = this.getAllProducts().find((p) => String(p.barcode) === String(barcode));
      if (prod) this.showScannerResult(prod, 'search');
    },

    openPlaceFromSearch(id) {
      this.hideSearchDropdowns();
      this.openPlaceDetail(id);
    },

    openDictFromSearch(term) {
      this.hideSearchDropdowns();
      this.navigate('scanner', 'dict');
      const input = document.getElementById('dict-search-input');
      if (input) {
        input.value = term;
        this.renderDictionary();
      }
    },

    // ================= HOME VIEW =================
    renderHome() {
      const u = window.store.state.user;
      const lvl = window.store.getLevelInfo();
      const hour = new Date().getHours();
      const salutation = hour < 12 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

      const gEl = document.getElementById('home-greeting');
      if (gEl) gEl.textContent = `${salutation}${u.name ? ', ' + u.name : ''}!`;

      const bEl = document.getElementById('home-profile-badge');
      if (bEl) bEl.innerHTML = `<i class="ph ph-shield-check"></i> ${esc(this.getProfileLabel(u.profileType))}`;

      const s = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      s('home-stat-streak', u.streak || 0);
      s('home-stat-scans', u.scansCount || 0);
      s('home-stat-points', u.points || 0);
      s('home-stat-level', `Sv.${lvl.level}`);

      const proLink = document.getElementById('home-pro-link');
      if (proLink) proLink.textContent = u.isPro ? 'PRO Aktif ✓' : 'Pro Kuponlar';

      this.renderDeals();
      this.renderHomePlaces();
      if (!window.store.state.activeMealPlan) this.generateMealPlan(false);
      else this.renderMealPlan(window.store.state.activeMealPlan);
    },

    renderDeals() {
      const container = document.getElementById('deals-container');
      if (!container) return;
      const isPro = Boolean(window.store.state.user.isPro);
      container.innerHTML = (window.MOCK_DEALS || []).map((deal) => {
        const locked = deal.isPro && !isPro;
        return `
          <div class="deal-card" onclick="app.openDeal(${deal.id})">
            ${locked ? `<div class="deal-lock-overlay"><i class="ph ph-lock-key" style="font-size:1.7rem; color:var(--warning);"></i><span>PRO Özel Kupon</span></div>` : ''}
            <div class="deal-top">
              <div class="deal-market">
                <div class="deal-market-icon" style="background:${deal.color};"><i class="ph ${deal.icon}"></i></div>
                <span>${esc(deal.market)}</span>
              </div>
              <span class="status-pill ${deal.isPro ? 'warning' : 'safe'}">${esc(deal.badge)}</span>
            </div>
            <div class="deal-title">${esc(deal.title)}</div>
            <div class="deal-discount">${esc(deal.discount)}</div>
            <div class="deal-timer"><i class="ph ph-clock"></i> Son ${deal.expiresHours} saat</div>
          </div>`;
      }).join('');
    },

    openDeal(id) {
      const deal = (window.MOCK_DEALS || []).find((d) => d.id === id);
      if (!deal) return;
      if (deal.isPro && !window.store.state.user.isPro) {
        this.openProModal();
        return;
      }
      document.getElementById('deal-detail-title').textContent = `${deal.market} — ${deal.discount}`;
      document.getElementById('deal-detail-body').innerHTML = `
        <p style="font-weight:700; font-size:1.05rem; margin-bottom:6px;">${esc(deal.title)}</p>
        <p class="muted" style="font-size:0.9rem; margin-bottom:16px;">${esc(deal.note)}</p>
        <div class="card" style="display:flex; justify-content:space-between; align-items:center; background:var(--primary-soft); border-color:var(--primary); margin-bottom:14px;">
          <span class="mono" style="font-weight:800; font-size:1.15rem; color:var(--primary-dark);">${esc(deal.code)}</span>
          <button type="button" class="btn-primary btn-sm" onclick="app.copyText('${esc(deal.code)}', 'Kupon kodu kopyalandı!')">Kopyala</button>
        </div>
        <small class="muted">Kalan süre: yaklaşık ${deal.expiresHours} saat.</small>
      `;
      this.openModal('deal-detail-modal');
    },

    renderHomePlaces() {
      const container = document.getElementById('home-places-container');
      if (!container) return;
      const top = [...this.getAllPlaces()].sort((a, b) => b.safetyScore - a.safetyScore).slice(0, 6);
      container.innerHTML = top.map((p) => this.buildPlaceCardHtml(p)).join('');
    },

    buildPlaceCardHtml(place) {
      const art = window.glutenEngine.getVisualArtwork('place', place);
      const isFav = window.store.isFavorite('places', place.id);
      const dist = this.getDistanceLabel(place);
      return `
        <article class="place-card" onclick="app.openPlaceDetail('${esc(place.id)}')">
          <div class="art-cover" style="background:${art.bgStyle};">
            ${art.svgMarkup}
            <span class="art-badge">${esc(art.badgeText)}</span>
            <button type="button" class="art-fav-btn ${isFav ? 'active' : ''}" title="Favori" onclick="event.stopPropagation(); app.togglePlaceFav('${esc(place.id)}')">
              <i class="ph ${isFav ? 'ph-heart-fill' : 'ph-heart'}"></i>
            </button>
          </div>
          <div class="place-body">
            <div class="place-title-row">
              <h3>${esc(place.name)}</h3>
              <span class="score-chip ${place.safety === 'safe' ? 'safe' : 'warning'}">${place.safetyScore}%</span>
            </div>
            <div class="place-meta">
              <span><i class="ph ph-star-fill" style="color:var(--warning);"></i> ${place.rating}</span>
              <span>• ${esc(place.district)}</span>
              ${dist ? `<span>• <strong style="color:var(--primary);">${dist}</strong></span>` : ''}
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${place.checklist?.separateFryer ? '<span class="status-pill safe"><i class="ph ph-check"></i> Ayrı Fritöz</span>' : ''}
              ${place.type === '100% GF' ? '<span class="status-pill info">Sıfır Bulaş</span>' : ''}
            </div>
          </div>
        </article>`;
    },

    generateMealPlan(forceShuffle = false) {
      const recipes = this.getAllRecipes();
      const pick = (cat, excludeId) => {
        const pool = recipes.filter((r) => r.category === cat && String(r.id) !== String(excludeId));
        return pool[Math.floor(Math.random() * pool.length)] || recipes[0];
      };
      const breakfast = pick('kahvaltı');
      const lunch = pick('ana_yemek');
      const dinner = pick('ana_yemek', lunch.id);
      const snack = pick('tatlı') || pick('ekmek_atistirmalik');

      const plan = { breakfast: breakfast.id, lunch: lunch.id, dinner: dinner.id, snack: snack.id };
      window.store.state.activeMealPlan = plan;
      window.store.save();
      this.renderMealPlan(plan);
      if (forceShuffle) this.toast('Günlük glutensiz menün yenilendi!');
    },

    swapMealSlot(slot) {
      const plan = window.store.state.activeMealPlan || {};
      const recipes = this.getAllRecipes();
      const cat = slot === 'breakfast' ? 'kahvaltı' : slot === 'snack' ? 'tatlı' : 'ana_yemek';
      const pool = recipes.filter((r) => r.category === cat && String(r.id) !== String(plan[slot]));
      const fallbackPool = recipes.filter((r) => String(r.id) !== String(plan[slot]));
      const chosen = (pool.length ? pool : fallbackPool)[Math.floor(Math.random() * (pool.length ? pool : fallbackPool).length)];
      if (chosen) {
        plan[slot] = chosen.id;
        window.store.state.activeMealPlan = plan;
        window.store.save();
        this.renderMealPlan(plan);
      }
    },

    renderMealPlan(plan) {
      const container = document.getElementById('daily-meal-plan-container');
      const macroBox = document.getElementById('home-macro-summary');
      if (!container || !plan) return;
      const all = this.getAllRecipes();
      const findR = (id) => all.find((r) => String(r.id) === String(id)) || all[0];

      const slots = [
        { key: 'breakfast', label: '🌅 Kahvaltı', r: findR(plan.breakfast) },
        { key: 'lunch', label: '☀️ Öğle', r: findR(plan.lunch) },
        { key: 'dinner', label: '🌙 Akşam', r: findR(plan.dinner) },
        { key: 'snack', label: '🍵 Ara / Tatlı', r: findR(plan.snack) }
      ];

      const totals = slots.reduce((acc, s) => {
        acc.cal += Number(s.r.calories) || 0;
        acc.p += Number(s.r.protein) || 0;
        acc.c += Number(s.r.carbs) || 0;
        acc.f += Number(s.r.fat) || 0;
        return acc;
      }, { cal: 0, p: 0, c: 0, f: 0 });

      if (macroBox) {
        macroBox.innerHTML = `
          <div class="macro-box"><strong>${totals.cal}</strong><span>Toplam kcal</span></div>
          <div class="macro-box"><strong>${totals.p}g</strong><span>Protein</span></div>
          <div class="macro-box"><strong>${totals.c}g</strong><span>Karbonhidrat</span></div>
          <div class="macro-box"><strong>${totals.f}g</strong><span>Sağlıklı Yağ</span></div>`;
      }

      container.innerHTML = slots.map((s) => `
        <div class="meal-slot-card">
          <div class="meal-slot-head">
            <span>${s.label}</span>
            <button type="button" class="section-link" title="Değiştir" onclick="app.swapMealSlot('${s.key}')"><i class="ph ph-arrows-clockwise"></i></button>
          </div>
          <div class="meal-slot-body" onclick="app.showRecipeDetail('${esc(s.r.id)}')">
            <h4>${esc(s.r.name)}</h4>
            <div class="muted" style="font-size:0.8rem;"><i class="ph ph-fire"></i> ${s.r.calories} kcal • ${esc(s.r.prep_time)}</div>
          </div>
        </div>`).join('');
    },

    addMealPlanToShopping() {
      const plan = window.store.state.activeMealPlan;
      if (!plan) return;
      const all = this.getAllRecipes();
      let count = 0;
      [plan.breakfast, plan.lunch, plan.dinner, plan.snack].forEach((id) => {
        const r = all.find((x) => String(x.id) === String(id));
        if (!r) return;
        (r.ingredients || []).forEach((ing) => {
          const name = typeof ing === 'string' ? ing : ing.item;
          const amount = typeof ing === 'string' ? '' : `${ing.amount} ${ing.unit}`;
          const group = typeof ing === 'string' ? 'Plan' : (ing.group || 'Plan');
          window.store.addShoppingItem(name, amount, group);
          count++;
        });
      });
      this.updateChromeCounters();
      this.toast(`Günlük plandan ${count} malzeme alışveriş listene eklendi!`);
    },

    // ================= KITCHEN & RECIPES =================
    switchKitchenTab(tab) {
      this.currentKitchenTab = tab;
      document.querySelectorAll('[data-kitchen-tab]').forEach((b) => b.classList.toggle('active', b.dataset.kitchenTab === tab));
      document.getElementById('kitchen-tab-list').classList.toggle('hidden', tab !== 'list');
      document.getElementById('kitchen-tab-fridge').classList.toggle('hidden', tab !== 'fridge');
      document.getElementById('kitchen-tab-saved').classList.toggle('hidden', tab !== 'saved');
      if (tab === 'saved') this.renderSavedRecipes();
      if (tab === 'fridge') this.renderFridgeMatches();
    },

    renderRecipeCategoryChips() {
      const el = document.getElementById('recipe-category-chips');
      if (!el) return;
      const cats = [
        { k: 'all', l: 'Tümü' },
        { k: 'kahvaltı', l: 'Kahvaltı' },
        { k: 'çorba', l: 'Çorba' },
        { k: 'ana_yemek', l: 'Ana Yemek' },
        { k: 'ekmek_atistirmalik', l: 'Ekmek & Atıştırmalık' },
        { k: 'tatlı', l: 'Tatlı' },
        { k: 'salata_meze', l: 'Salata & Meze' }
      ];
      el.innerHTML = cats.map((c) => `<button type="button" class="chip ${this.currentRecipeCategory === c.k ? 'active' : ''}" onclick="app.setRecipeCategory('${c.k}')">${c.l}</button>`).join('');
    },

    setRecipeCategory(cat) {
      this.currentRecipeCategory = cat;
      this.renderRecipeCategoryChips();
      this.renderRecipesList();
    },

    buildRecipeCardHtml(r) {
      const art = window.glutenEngine.getVisualArtwork('recipe', r);
      const isFav = window.store.isFavorite('recipes', r.id);
      return `
        <article class="recipe-card" onclick="app.showRecipeDetail('${esc(r.id)}')">
          <div class="art-cover" style="background:${art.bgStyle};">
            ${art.svgMarkup}
            <span class="art-badge">${r.isAiGenerated ? '✨ AI Şef' : esc(art.badgeText)}</span>
            <button type="button" class="art-fav-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); app.toggleRecipeFav('${esc(r.id)}')">
              <i class="ph ${isFav ? 'ph-heart-fill' : 'ph-heart'}"></i>
            </button>
          </div>
          <div class="recipe-body">
            <div>
              <h3>${esc(r.name)}</h3>
              <div class="muted" style="font-size:0.8rem;">
                <i class="ph ph-clock"></i> ${esc(r.prep_time)} • ${esc(r.difficulty)} • ${r.calories} kcal
              </div>
            </div>
            <div class="recipe-macros">
              <span>P ${r.protein}g</span>
              <span>K ${r.carbs}g</span>
              <span>Y ${r.fat}g</span>
            </div>
          </div>
        </article>`;
    },

    renderRecipesList() {
      const el = document.getElementById('recipes-list');
      if (!el) return;
      const q = window.glutenEngine.foldAscii(document.getElementById('recipe-search-input')?.value || '');
      const list = this.getAllRecipes().filter((r) => {
        if (this.currentRecipeCategory !== 'all' && r.category !== this.currentRecipeCategory) return false;
        if (q) {
          const blob = window.glutenEngine.foldAscii(`${r.name} ${(r.ingredients || []).map((i) => i.item || i).join(' ')}`);
          if (!blob.includes(q)) return false;
        }
        return true;
      });
      el.innerHTML = list.length ? list.map((r) => this.buildRecipeCardHtml(r)).join('') : `<div class="card muted" style="grid-column:1/-1; text-align:center;">Aramana uygun tarif bulunamadı.</div>`;
    },

    renderSavedRecipes() {
      const el = document.getElementById('saved-recipes-container');
      if (!el) return;
      const favIds = (window.store.state.favorites.recipes || []).map(String);
      const saved = this.getAllRecipes().filter((r) => favIds.includes(String(r.id)) || r.isAiGenerated);
      el.innerHTML = saved.length
        ? saved.map((r) => this.buildRecipeCardHtml(r)).join('')
        : `<div class="card muted" style="grid-column:1/-1; text-align:center; padding:32px;">Henüz favori veya AI tarifin yok. Beğendiğin tariflerde kalp simgesine dokun!</div>`;
    },

    toggleRecipeFav(id) {
      const added = window.store.toggleFavorite('recipes', id);
      this.toast(added ? 'Tarif defterine kaydedildi!' : 'Favorilerden çıkarıldı.');
      this.renderRecipesList();
      if (this.currentKitchenTab === 'saved') this.renderSavedRecipes();
      if (this.activeRecipe && String(this.activeRecipe.id) === String(id)) this.renderRecipeDetailView();
    },

    showRecipeDetail(id) {
      const recipe = this.getAllRecipes().find((r) => String(r.id) === String(id));
      if (!recipe) return;
      this.activeRecipe = recipe;
      this.activeServings = Number(recipe.serving) || 2;
      this.renderRecipeDetailView();
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active-view'));
      document.getElementById('view-recipe-detail').classList.add('active-view');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    adjustServings(delta) {
      this.activeServings = Math.max(1, Math.min(16, this.activeServings + delta));
      this.renderRecipeDetailView();
    },

    formatScaledAmount(rawAmount, baseServing, targetServing) {
      if (rawAmount === undefined || rawAmount === null || Number.isNaN(Number(rawAmount))) return '';
      const scaled = (Number(rawAmount) * targetServing) / (Number(baseServing) || 1);
      return Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1).replace(/\.0$/, '');
    },

    renderRecipeDetailView() {
      const r = this.activeRecipe;
      if (!r) return;
      const art = window.glutenEngine.getVisualArtwork('recipe', r);
      const isFav = window.store.isFavorite('recipes', r.id);
      const ingHtml = (r.ingredients || []).map((ing) => {
        if (typeof ing === 'string') {
          return `<label class="ing-check-row" onclick="this.classList.toggle('checked')"><input type="checkbox"><span>${esc(ing)}</span></label>`;
        }
        const scaled = this.formatScaledAmount(ing.amount, r.serving, this.activeServings);
        return `<label class="ing-check-row" onclick="this.classList.toggle('checked')"><input type="checkbox"><span><strong>${esc(scaled)} ${esc(ing.unit)}</strong> ${esc(ing.item)}</span></label>`;
      }).join('');

      const stepsHtml = (r.steps || []).map((st, idx) => {
        const txt = typeof st === 'string' ? st : st.text;
        const mins = typeof st === 'object' && st.timerMinutes ? Number(st.timerMinutes) : 0;
        return `<div class="step-card">
          <div class="step-num">${idx + 1}</div>
          <div style="flex:1;">
            <p style="font-size:0.93rem;">${esc(txt)}</p>
            ${mins > 0 ? `<button type="button" class="btn-soft btn-sm" style="margin-top:8px;" onclick="app.startTimer(${mins}, '${esc(r.name)}')"><i class="ph ph-timer"></i> ${mins} dk Zamanlayıcı</button>` : ''}
          </div>
        </div>`;
      }).join('');

      document.getElementById('recipe-detail-content').innerHTML = `
        <div class="recipe-detail-hero" style="background:${art.bgStyle};">
          ${art.svgMarkup}
          <button type="button" class="recipe-detail-back" onclick="app.navigate('recipes')"><i class="ph ph-arrow-left"></i></button>
          <button type="button" class="art-fav-btn ${isFav ? 'active' : ''}" style="top:14px; right:14px; width:40px; height:40px;" onclick="app.toggleRecipeFav('${esc(r.id)}')">
            <i class="ph ${isFav ? 'ph-heart-fill' : 'ph-heart'}"></i>
          </button>
        </div>

        <div class="card" style="margin-bottom:14px;">
          <span class="status-pill safe" style="margin-bottom:8px;">%100 Glutensiz • ${esc(r.category.replace('_', ' '))}</span>
          <h1 style="font-size:1.55rem; margin-bottom:8px;">${esc(r.name)}</h1>
          <div class="muted" style="font-size:0.88rem; display:flex; gap:14px; flex-wrap:wrap;">
            <span><i class="ph ph-clock"></i> ${esc(r.prep_time)}</span>
            <span><i class="ph ph-fire"></i> ${r.calories} kcal</span>
            <span><i class="ph ph-barbell"></i> ${esc(r.difficulty)}</span>
          </div>
          <div class="macro-summary-bar" style="margin-top:14px; margin-bottom:0;">
            <div class="macro-box"><strong>${r.calories}</strong><span>kcal</span></div>
            <div class="macro-box"><strong>${r.protein}g</strong><span>Protein</span></div>
            <div class="macro-box"><strong>${r.carbs}g</strong><span>Karb.</span></div>
            <div class="macro-box"><strong>${r.fat}g</strong><span>Yağ</span></div>
          </div>
        </div>

        ${r.chefTip ? `<div class="card" style="background:var(--primary-soft); border-color:var(--primary); margin-bottom:14px; font-size:0.88rem;">
          <strong style="color:var(--primary-dark);"><i class="ph ph-lightbulb"></i> Çölyak Şef İpucu:</strong> ${esc(r.chefTip)}
        </div>` : ''}

        <div class="card" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
            <h3>Malzemeler</h3>
            <div style="display:flex; gap:8px; align-items:center;">
              <div class="portion-stepper">
                <button type="button" onclick="app.adjustServings(-1)">−</button>
                <span class="mono" style="font-size:0.85rem; font-weight:700;">${this.activeServings} Kişilik</span>
                <button type="button" onclick="app.adjustServings(1)">+</button>
              </div>
              <button type="button" class="btn-soft btn-sm" onclick="app.addRecipeToShopping()"><i class="ph ph-shopping-cart"></i> Listeye Ekle</button>
            </div>
          </div>
          <div>${ingHtml}</div>
        </div>

        <h3 style="margin-bottom:10px;">Hazırlanışı</h3>
        ${stepsHtml}
      `;
    },

    addRecipeToShopping() {
      const r = this.activeRecipe;
      if (!r) return;
      (r.ingredients || []).forEach((ing) => {
        if (typeof ing === 'string') {
          window.store.addShoppingItem(ing, '', r.name);
        } else {
          const amt = `${this.formatScaledAmount(ing.amount, r.serving, this.activeServings)} ${ing.unit}`;
          window.store.addShoppingItem(ing.item, amt, ing.group || 'Mutfak');
        }
      });
      this.updateChromeCounters();
      this.toast(`${r.name} malzemeleri alışveriş listesine eklendi!`);
    },

    // ================= FRIDGE AI CHEF =================
    renderPantryChips() {
      const el = document.getElementById('pantry-chips-container');
      if (!el) return;
      const all = Array.from(new Set([...(window.PANTRY_INGREDIENTS || []), ...this.selectedPantry]));
      el.innerHTML = all.map((item) => {
        const active = this.selectedPantry.includes(item);
        return `<button type="button" class="chip ${active ? 'active' : ''}" onclick="app.togglePantryItem('${esc(item)}')">${esc(item)}</button>`;
      }).join('');
    },

    togglePantryItem(item) {
      const idx = this.selectedPantry.indexOf(item);
      if (idx === -1) this.selectedPantry.push(item);
      else this.selectedPantry.splice(idx, 1);
      this.renderPantryChips();
      this.renderFridgeMatches();
    },

    addCustomPantryItem() {
      const input = document.getElementById('custom-pantry-input');
      const val = (input?.value || '').trim();
      if (!val) return;
      if (!this.selectedPantry.includes(val)) this.selectedPantry.push(val);
      input.value = '';
      this.renderPantryChips();
      this.renderFridgeMatches();
    },

    clearPantrySelection() {
      this.selectedPantry = [];
      document.getElementById('fridge-ai-output').innerHTML = '';
      this.renderPantryChips();
      this.renderFridgeMatches();
    },

    renderFridgeMatches() {
      const out = document.getElementById('fridge-matches-output');
      if (!out) return;
      if (this.selectedPantry.length === 0) {
        out.innerHTML = '';
        return;
      }
      const matches = window.glutenEngine.matchRecipesByIngredients(this.selectedPantry, this.getAllRecipes()).slice(0, 6);
      if (!matches.length) {
        out.innerHTML = `<div class="card muted">Doğrudan eşleşen klasik tarif bulunamadı — yukarıdaki <strong>Glutensiz Tarif Üret</strong> butonunu dene!</div>`;
        return;
      }
      out.innerHTML = `<h3 style="margin-bottom:10px;">Eşleşen Tarifler</h3><div class="recipes-grid">
        ${matches.map((m) => `
          <div class="card" style="cursor:pointer;" onclick="app.showRecipeDetail('${esc(m.recipe.id)}')">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong>${esc(m.recipe.name)}</strong>
              <span class="status-pill safe mono">%${m.matchPercent}</span>
            </div>
            <small class="muted">Elde: ${esc(m.matchedItems.join(', '))}</small>
            ${m.missingItems.length ? `<div style="margin-top:4px;"><small style="color:var(--warning);">Eksik: ${esc(m.missingItems.slice(0, 3).join(', '))}</small></div>` : ''}
          </div>`).join('')}
      </div>`;
    },

    async runFridgeChef() {
      if (this.selectedPantry.length === 0) {
        this.toast('Önce en az 1–2 malzeme seç.', 'warning');
        return;
      }
      const out = document.getElementById('fridge-ai-output');
      out.innerHTML = `<div class="card" style="text-align:center;"><i class="ph ph-spinner-gap ph-spin" style="font-size:1.8rem; color:var(--primary);"></i><p style="margin-top:8px;">Glutensiz tarif hazırlanıyor...</p></div>`;

      const apiKey = window.store.state.user.geminiApiKey;
      let recipe;
      try {
        if (apiKey) {
          recipe = await window.glutenEngine.generateRecipeWithGemini(
            apiKey,
            this.selectedPantry,
            window.store.state.user.profileType,
            window.store.state.user.extraAllergens
          );
        } else {
          recipe = window.glutenEngine.synthesizeChefRecipe(this.selectedPantry, window.store.state.user.profileType);
        }
      } catch (e) {
        recipe = window.glutenEngine.synthesizeChefRecipe(this.selectedPantry, window.store.state.user.profileType);
        this.toast('AI servisine ulaşılamadı, çevrimdışı Şef motoru kullanıldı.', 'warning');
      }

      window.lastGeneratedAiRecipe = recipe;
      out.innerHTML = `
        <div class="card" style="border:1.5px solid var(--primary);">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:8px;">
            <div>
              <span class="status-pill allergen" style="margin-bottom:6px;"><i class="ph ph-sparkle"></i> ${apiKey ? 'Gemini AI Tarifi' : 'Akıllı Şef Tarifi'}</span>
              <h3>${esc(recipe.name)}</h3>
              <small class="muted">${esc(recipe.prep_time)} • ${recipe.calories} kcal • P:${recipe.protein}g K:${recipe.carbs}g Y:${recipe.fat}g</small>
            </div>
            <button type="button" class="btn-primary btn-sm" onclick="app.saveGeneratedAiRecipe()"><i class="ph ph-bookmark-simple"></i> Kaydet</button>
          </div>
          <p class="muted" style="font-size:0.86rem; margin-bottom:10px;"><strong>İpucu:</strong> ${esc(recipe.chefTip)}</p>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:0.88rem;">
            ${(recipe.steps || []).map((s, i) => `<div><strong>${i + 1}.</strong> ${esc(s.text || s)}</div>`).join('')}
          </div>
        </div>`;
    },

    saveGeneratedAiRecipe() {
      const r = window.lastGeneratedAiRecipe;
      if (!r) return;
      if (!window.store.state.savedAiRecipes.some((x) => x.id === r.id)) {
        window.store.state.savedAiRecipes.unshift(r);
        window.store.toggleFavorite('recipes', r.id);
        this.handleReward(window.store.addPoints(10, 'AI Tarif'), '+10 XP — Tarif defterine kaydedildi!');
      } else {
        this.toast('Bu tarif zaten defterinde kayıtlı.');
      }
    },

    // ================= COOKING TIMER =================
    startTimer(minutes, label) {
      this.stopTimer();
      this.timerRemainingSec = Math.max(1, Math.round(minutes * 60));
      this.timerName = label || 'Zamanlayıcı';
      const pill = document.getElementById('timer-pill');
      const txt = document.getElementById('timer-pill-label');
      pill.classList.remove('hidden');

      const tick = () => {
        const m = String(Math.floor(this.timerRemainingSec / 60)).padStart(2, '0');
        const s = String(this.timerRemainingSec % 60).padStart(2, '0');
        txt.textContent = `${m}:${s}`;
        if (this.timerRemainingSec <= 0) {
          this.stopTimer();
          if (window.scanner) window.scanner.playTimerDoneSound();
          this.toast(`⏰ Süre doldu! (${this.timerName})`);
        } else {
          this.timerRemainingSec--;
        }
      };
      tick();
      this.timerInterval = setInterval(tick, 1000);
    },

    stopTimer() {
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.timerInterval = null;
      const pill = document.getElementById('timer-pill');
      if (pill) pill.classList.add('hidden');
    },

    // ================= SCANNER & LABEL LAB =================
    switchScannerTab(tab) {
      this.currentScanTab = tab;
      document.querySelectorAll('[data-scan-tab]').forEach((b) => b.classList.toggle('active', b.dataset.scanTab === tab));
      document.getElementById('scan-tab-barcode').classList.toggle('hidden', tab !== 'barcode');
      document.getElementById('scan-tab-lab').classList.toggle('hidden', tab !== 'lab');
      document.getElementById('scan-tab-dict').classList.toggle('hidden', tab !== 'dict');

      if (tab === 'barcode' && this.currentView === 'scanner') {
        if (window.scanner) window.scanner.start();
      } else {
        if (window.scanner) window.scanner.stop();
      }

      if (tab === 'lab') {
        const hint = document.getElementById('lab-engine-hint');
        if (hint) {
          hint.textContent = window.store.state.user.geminiApiKey
            ? 'Gemini Vision AI + Çölyak Kural Motoru aktif ✓'
            : 'Çevrimdışı OCR (Tesseract) + Çölyak Kural Motoru aktif';
        }
      }
      if (tab === 'dict') this.renderDictionary();
    },

    setScannerLookupState(active, barcode) {
      const bar = document.getElementById('scanner-lookup-state');
      const txt = document.getElementById('scanner-lookup-text');
      if (bar) bar.classList.toggle('hidden', !active);
      if (txt && barcode) txt.textContent = `${barcode} Open Food Facts'te aranıyor...`;
    },

    submitManualBarcode() {
      const input = document.getElementById('manual-barcode-input');
      const code = (input?.value || '').trim();
      if (!code) {
        this.toast('Lütfen barkod numarası gir.', 'warning');
        return;
      }
      if (window.scanner) window.scanner.handleScanResult(code);
    },

    quickTestBarcode(code) {
      const input = document.getElementById('manual-barcode-input');
      if (input) input.value = code;
      if (window.scanner) window.scanner.handleScanResult(code);
    },

    showScannerResult(product, source = 'local') {
      const u = window.store.state.user;
      const analysis = product.ingredients
        ? window.glutenEngine.analyzeIngredients(product.ingredients, u.profileType, u.extraAllergens)
        : null;

      const status = analysis
        ? (product.status === 'danger' || analysis.verdict === 'danger' ? 'danger'
          : (product.status === 'warning' || analysis.verdict === 'warning' ? 'warning' : 'safe'))
        : product.status;

      const score = analysis ? analysis.score : (status === 'safe' ? 96 : status === 'danger' ? 15 : 55);
      const reward = window.store.recordScan({
        barcode: product.barcode,
        name: product.name,
        brand: product.brand,
        status,
        score,
        source
      });

      const isFav = window.store.isFavorite('products', product.barcode);
      const statusLabel = status === 'safe' ? 'Güvenli' : status === 'danger' ? 'Riskli — Gluten!' : 'Dikkat Et';

      document.getElementById('scan-result-body').innerHTML = `
        <div class="lab-result-hero">
          ${window.glutenEngine.renderGaugeSvg(score, status)}
          <div style="flex:1; min-width:180px;">
            <span class="status-pill ${status}" style="margin-bottom:6px;">${statusLabel}</span>
            <h2 style="font-size:1.25rem;">${esc(product.name)}</h2>
            <p class="muted" style="font-size:0.86rem;">${esc(product.brand)} • <span class="mono">${esc(product.barcode)}</span></p>
            ${product.certification ? `<div style="margin-top:6px;"><span class="status-pill info"><i class="ph ph-seal-check"></i> ${esc(product.certification)}</span></div>` : ''}
            ${source === 'openfoodfacts' ? `<div style="margin-top:4px;"><small class="muted">Kaynak: Open Food Facts canlı veritabanı</small></div>` : ''}
          </div>
        </div>
        <p style="font-size:0.9rem; margin-bottom:12px;">${esc(product.description || (analysis && analysis.summary) || '')}</p>
        ${analysis ? `<div class="field-label">İçindekiler Röntgeni</div><div class="xray-box" style="margin-bottom:12px;">${analysis.highlightedHtml}</div>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
          <button type="button" class="btn-soft" style="flex:1;" onclick="app.sendProductToLab('${esc(product.barcode)}')"><i class="ph ph-magic-wand"></i> Lab'da Aç</button>
          <button type="button" class="btn-soft" onclick="app.toggleProductFav('${esc(product.barcode)}', this)"><i class="ph ${isFav ? 'ph-heart-fill' : 'ph-heart'}" style="color:${isFav ? 'var(--danger)' : 'inherit'};"></i></button>
          <button type="button" class="btn-primary" style="flex:1;" onclick="app.closeModal('scan-result-modal'); if(app.currentView==='scanner' && app.currentScanTab==='barcode' && window.scanner) window.scanner.start();">Tekrar Okut</button>
        </div>
      `;

      this.openModal('scan-result-modal');
      this.renderScanHistory();
      this.handleReward(reward, '+10 XP Tarama Puanı!');
    },

    sendProductToLab(barcode) {
      const prod = this.getAllProducts().find((p) => String(p.barcode) === String(barcode));
      this.closeModal('scan-result-modal');
      this.navigate('scanner', 'lab');
      const box = document.getElementById('lab-text-input');
      if (box && prod?.ingredients) {
        box.value = prod.ingredients;
        this.analyzeLabelText();
      }
    },

    toggleProductFav(barcode, btnEl) {
      const added = window.store.toggleFavorite('products', barcode);
      if (btnEl) {
        btnEl.innerHTML = `<i class="ph ${added ? 'ph-heart-fill' : 'ph-heart'}" style="color:${added ? 'var(--danger)' : 'inherit'};"></i>`;
      }
      this.toast(added ? 'Ürün favorilere eklendi.' : 'Favorilerden çıkarıldı.');
    },

    renderScanHistory() {
      const el = document.getElementById('scan-history-list');
      if (!el) return;
      const list = window.store.state.scanHistory || [];
      if (!list.length) {
        el.innerHTML = `<small class="muted">Henüz barkod taraması yok. Yukarıdaki hızlı test barkodlarını deneyebilirsin!</small>`;
        return;
      }
      el.innerHTML = list.slice(0, 8).map((item) => `
        <div class="log-item" style="cursor:pointer;" onclick="app.quickTestBarcode('${esc(item.barcode)}')">
          <div>
            <strong style="font-size:0.88rem;">${esc(item.name)}</strong>
            <div class="muted" style="font-size:0.76rem;">${esc(item.brand)} • <span class="mono">${esc(item.barcode)}</span></div>
          </div>
          <span class="status-pill ${item.status}">${item.status === 'safe' ? 'Güvenli' : item.status === 'danger' ? 'Riskli' : 'Dikkat'}</span>
        </div>`).join('');
    },

    openAddProductModal(barcode) {
      document.getElementById('unknown-barcode-label').textContent = barcode;
      document.getElementById('new-product-name').value = '';
      document.getElementById('new-product-brand').value = '';
      document.getElementById('new-product-ingredients').value = '';
      this.openModal('add-product-modal');
    },

    submitNewProduct() {
      const name = document.getElementById('new-product-name').value.trim();
      const brand = document.getElementById('new-product-brand').value.trim();
      const ingredients = document.getElementById('new-product-ingredients').value.trim();
      if (!name || !brand) {
        this.toast('Ürün adı ve markasını girmelisin.', 'warning');
        return;
      }
      const analysis = ingredients
        ? window.glutenEngine.analyzeIngredients(ingredients, window.store.state.user.profileType, window.store.state.user.extraAllergens)
        : null;

      const product = {
        id: `usr-${Date.now()}`,
        barcode: window.currentUnknownBarcode || String(Date.now()),
        name, brand, ingredients,
        category: 'diğer',
        status: analysis ? analysis.verdict : 'warning',
        allergens: [],
        description: analysis ? analysis.summary : 'Topluluk tarafından eklendi.'
      };
      window.store.state.customProducts.push(product);
      window.store.state.user.productsAdded = (window.store.state.user.productsAdded || 0) + 1;
      const reward = window.store.addPoints(20, 'Ürün Ekleme');

      this.closeModal('add-product-modal');
      this.handleReward(reward, `${brand} ${name} eklendi (+20 XP)!`);
      this.showScannerResult(product, 'community');
    },

    renderSampleLabels() {
      const el = document.getElementById('sample-labels-row');
      if (!el) return;
      el.innerHTML = (window.SAMPLE_LABELS || []).map((s) => `
        <button type="button" class="chip" onclick="app.loadSampleLabel('${esc(s.id)}')">
          ${s.tone === 'safe' ? '✅' : s.tone === 'danger' ? '⛔' : '⚠️'} ${esc(s.title)}
        </button>`).join('');
    },

    loadSampleLabel(id) {
      const sample = (window.SAMPLE_LABELS || []).find((s) => s.id === id);
      if (!sample) return;
      document.getElementById('lab-text-input').value = sample.text;
      this.analyzeLabelText();
    },

    analyzeLabelText(customText, metaNote) {
      const text = (customText !== undefined ? customText : document.getElementById('lab-text-input').value).trim();
      if (!text) {
        this.toast('Lütfen içindekiler metni yaz veya örnek etiket seç.', 'warning');
        return;
      }
      const u = window.store.state.user;
      const res = window.glutenEngine.analyzeIngredients(text, u.profileType, u.extraAllergens);
      u.analysesCount = (u.analysesCount || 0) + 1;
      const reward = window.store.addPoints(15, 'Etiket Analizi');
      this.renderLabResult({ ...res, poweredBy: metaNote || 'GlutenSıfır Çölyak Kural Motoru' });
      this.handleReward(reward, '+15 XP — Etiket analizi tamamlandı!');
    },

    async analyzeLabelImage(inputEl) {
      if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
      const file = inputEl.files[0];
      const loading = document.getElementById('lab-loading-box');
      const loadingTxt = document.getElementById('lab-loading-text');
      const out = document.getElementById('lab-result-container');

      out.innerHTML = '';
      loading.classList.remove('hidden');

      const u = window.store.state.user;
      try {
        if (u.geminiApiKey) {
          loadingTxt.textContent = 'Gemini Vision etiketi okuyor ve çölyak açısından denetliyor...';
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
          const res = await window.glutenEngine.analyzeWithGeminiVision(
            u.geminiApiKey, base64, file.type, u.profileType, u.extraAllergens
          );
          document.getElementById('lab-text-input').value = res.extractedText || '';
          u.analysesCount = (u.analysesCount || 0) + 1;
          const reward = window.store.addPoints(15, 'AI Etiket Analizi');
          this.renderLabResult(res);
          this.handleReward(reward, '+15 XP — Gemini Vision analizi tamam!');
        } else {
          loadingTxt.textContent = 'Çevrimdışı OCR motoru (Tesseract) yükleniyor...';
          if (typeof window.Tesseract === 'undefined') {
            await new Promise((resolve, reject) => {
              const s = document.createElement('script');
              s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
              s.onload = resolve;
              s.onerror = () => reject(new Error('OCR kütüphanesi indirilemedi (internet bağlantısı veya Gemini API anahtarı gerekli).'));
              document.head.appendChild(s);
            });
          }
          loadingTxt.textContent = 'Fotoğraftaki metin okunuyor (bu birkaç saniye sürebilir)...';
          const ocr = await window.Tesseract.recognize(file, 'tur+eng');
          const extracted = (ocr?.data?.text || '').trim();
          if (!extracted || extracted.length < 5) {
            throw new Error('Fotoğraftan okunabilir metin çıkarılamadı. Daha net çekmeyi veya metni yapıştırmayı dene.');
          }
          document.getElementById('lab-text-input').value = extracted;
          this.analyzeLabelText(extracted, 'Tesseract OCR + Çölyak Kural Motoru');
        }
      } catch (err) {
        this.toast(err.message || 'Fotoğraf analizi başarısız.', 'danger');
        out.innerHTML = `<div class="card" style="border-left:4px solid var(--danger);">
          <strong>Analiz Yapılamadı</strong>
          <p class="muted" style="font-size:0.86rem; margin-top:4px;">${esc(err.message)}</p>
        </div>`;
      } finally {
        loading.classList.add('hidden');
        inputEl.value = '';
      }
    },

    renderLabResult(res) {
      const el = document.getElementById('lab-result-container');
      const pillLabel = res.verdict === 'safe' ? 'Güvenli' : res.verdict === 'danger' ? 'Riskli!' : 'Dikkat';
      const allergenHtml = (res.allergenAlerts || []).length
        ? `<div class="card" style="background:var(--allergen-soft); border-color:var(--allergen); margin-top:12px;">
            <strong style="color:var(--allergen-ink);"><i class="ph ph-warning"></i> Kişisel Alerjen Uyarısı</strong>
            <div style="font-size:0.86rem; margin-top:4px; color:var(--allergen-ink);">
              ${res.allergenAlerts.map((a) => `<strong>${esc(a.label)}:</strong> ${esc(a.terms.join(', '))}`).join(' • ')}
            </div>
          </div>`
        : '';

      const findingsHtml = (res.findings || []).map((f) => `
        <div class="finding-item">
          <div>
            <strong>${esc(f.term)} <span class="muted" style="font-weight:500; font-size:0.78rem;">• ${esc(f.category)}</span></strong>
            <small>${esc(f.note)}</small>
          </div>
          <span class="status-pill ${f.level}">${f.level === 'safe' ? 'Güvenli' : f.level === 'danger' ? 'Gluten' : 'Dikkat'}</span>
        </div>`).join('');

      const aiNotes = [
        ...(res.aiRisks || []).map((r) => `<li>⛔ ${esc(r)}</li>`),
        ...(res.aiSafeNotes || []).map((n) => `<li>✅ ${esc(n)}</li>`)
      ].join('');

      el.innerHTML = `
        <div class="card" style="border-top:4px solid var(--${res.verdict === 'safe' ? 'primary' : res.verdict});">
          <div class="lab-result-hero">
            ${window.glutenEngine.renderGaugeSvg(res.score, res.verdict)}
            <div style="flex:1; min-width:200px;">
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap; margin-bottom:6px;">
                <span class="status-pill ${res.verdict}">${pillLabel}</span>
                <small class="muted">${esc(res.poweredBy || '')}</small>
              </div>
              <h2 style="font-size:1.3rem; margin-bottom:4px;">${esc(res.verdictLabel)}</h2>
              <p class="muted" style="font-size:0.9rem;">${esc(res.summary)}</p>
            </div>
          </div>

          <div class="field-label">Renkli İçerik Röntgeni</div>
          <div class="xray-box">${res.highlightedHtml}</div>

          ${allergenHtml}
          ${aiNotes ? `<ul style="padding-left:18px; margin-top:12px; font-size:0.86rem; line-height:1.6;">${aiNotes}</ul>` : ''}

          <div class="finding-list">${findingsHtml || '<small class="muted">Sözlükte özel bir eşleşme yok; ürün doğal görünüyor.</small>'}</div>
          <small class="muted" style="display:block; margin-top:14px; font-size:0.74rem;">ℹ️ Bu analiz bilgilendirme amaçlıdır; kesin tıbbi karar için ambalaj logosu ve hekim önerisi esastır.</small>
        </div>`;
    },

    setDictFilter(level) {
      this.currentDictLevel = level;
      document.querySelectorAll('[data-dict-level]').forEach((b) => b.classList.toggle('active', b.dataset.dictLevel === level));
      this.renderDictionary();
    },

    renderDictionary() {
      const el = document.getElementById('dict-results-grid');
      if (!el) return;
      const q = window.glutenEngine.foldAscii(document.getElementById('dict-search-input')?.value || '');
      const list = (window.GLUTEN_DICTIONARY || []).filter((d) => {
        if (this.currentDictLevel !== 'all' && d.level !== this.currentDictLevel) return false;
        if (q) {
          const blob = window.glutenEngine.foldAscii(`${d.term} ${d.category} ${d.note}`);
          if (!blob.includes(q)) return false;
        }
        return true;
      });
      el.innerHTML = list.length
        ? list.map((d) => `
          <div class="dict-card">
            <div class="dict-card-head">
              <strong style="text-transform:capitalize;">${esc(d.term)}</strong>
              <span class="status-pill ${d.level}">${d.level === 'safe' ? 'Güvenli' : d.level === 'danger' ? 'Gluten' : 'Dikkat'}</span>
            </div>
            <small class="muted" style="display:block; font-size:0.74rem; margin-bottom:4px;">${esc(d.category)}</small>
            <p style="font-size:0.82rem; color:var(--ink-muted);">${esc(d.note)}</p>
          </div>`).join('')
        : `<div class="card muted" style="grid-column:1/-1; text-align:center;">Aradığın içerik sözlükte bulunamadı.</div>`;
    },

    // ================= MAP & PLACES =================
    renderCityChips() {
      const el = document.getElementById('city-filter-chips');
      if (!el) return;
      const cities = ['Tümü', 'İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa'];
      el.innerHTML = cities.map((c) => `<button type="button" class="chip ${this.currentCityFilter === c ? 'active' : ''}" onclick="app.setCityFilter('${c}')">${c}</button>`).join('');
    },

    setCityFilter(city) {
      this.currentCityFilter = city;
      this.renderCityChips();
      this.renderPlacesView();
      if (this.mapInstance) {
        const centers = {
          'İstanbul': [41.0082, 28.9784, 11],
          'Ankara': [39.9035, 32.8200, 12],
          'İzmir': [38.4362, 27.1432, 11],
          'Antalya': [36.8600, 30.7000, 12],
          'Bursa': [40.2201, 28.9522, 12],
          'Tümü': [39.92, 30.2, 6]
        };
        const cfg = centers[city] || centers['Tümü'];
        this.mapInstance.setView([cfg[0], cfg[1]], cfg[2]);
      }
    },

    setPlaceFilter(filter) {
      this.currentPlaceFilter = filter;
      document.querySelectorAll('[data-place-filter]').forEach((b) => b.classList.toggle('active', b.dataset.placeFilter === filter));
      this.renderPlacesView();
    },

    toggleMapListMode() {
      this.mapListMode = !this.mapListMode;
      const mapWrap = document.getElementById('map-stage-wrap');
      const listWrap = document.getElementById('places-list-wrap');
      const btn = document.getElementById('map-mode-toggle');
      mapWrap.classList.toggle('hidden', this.mapListMode);
      listWrap.classList.toggle('hidden', !this.mapListMode);
      btn.innerHTML = this.mapListMode ? '<i class="ph ph-map-trifold"></i> Harita' : '<i class="ph ph-list"></i> Liste';
      if (!this.mapListMode) setTimeout(() => this.initOrUpdateMap(), 120);
      else this.renderPlacesView();
    },

    getFilteredPlaces() {
      const q = window.glutenEngine.foldAscii(document.getElementById('place-search-input')?.value || '');
      return this.getAllPlaces().filter((p) => {
        if (this.currentCityFilter !== 'Tümü' && p.city !== this.currentCityFilter) return false;
        if (this.currentPlaceFilter === '100gf' && p.type !== '100% GF') return false;
        if (this.currentPlaceFilter === 'fryer' && !p.checklist?.separateFryer) return false;
        if (this.currentPlaceFilter === 'fav' && !window.store.isFavorite('places', p.id)) return false;
        if (q && !window.glutenEngine.foldAscii(`${p.name} ${p.district} ${p.city} ${(p.specialties || []).join(' ')}`).includes(q)) return false;
        return true;
      });
    },

    renderPlacesView() {
      const filtered = this.getFilteredPlaces();
      const listWrap = document.getElementById('places-list-wrap');
      if (listWrap) {
        listWrap.innerHTML = filtered.length
          ? filtered.map((p) => this.buildPlaceCardHtml(p)).join('')
          : `<div class="card muted" style="grid-column:1/-1; text-align:center;">Bu filtreye uyan mekan bulunamadı.</div>`;
      }
      this.renderHomePlaces();
      this.updateMapMarkers(filtered);
    },

    initOrUpdateMap() {
      if (typeof window.L === 'undefined') {
        const container = document.getElementById('map-container');
        if (container) container.innerHTML = `<div style="display:flex; align-items:center; justify-content:center; height:100%; padding:20px; text-align:center;" class="muted">Harita çevrimdışı modda yüklenemedi. "Liste" görünümünü kullanabilirsin.</div>`;
        return;
      }
      if (!this.mapInstance) {
        this.mapInstance = window.L.map('map-container').setView([40.985, 29.025], 11);
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(this.mapInstance);
        this.mapMarkersLayer = window.L.layerGroup().addTo(this.mapInstance);
      } else {
        this.mapInstance.invalidateSize();
      }
      this.updateMapMarkers(this.getFilteredPlaces());
    },

    updateMapMarkers(places) {
      if (!this.mapInstance || !this.mapMarkersLayer || typeof window.L === 'undefined') return;
      this.mapMarkersLayer.clearLayers();
      places.forEach((p) => {
        const bg = p.safety === 'safe' ? '#0D7A5F' : '#D97706';
        const icon = window.L.divIcon({
          className: 'custom-gf-pin',
          html: `<div style="background:${bg}; color:#fff; font-family:'JetBrains Mono',monospace; font-weight:800; font-size:11px; padding:4px 7px; border-radius:99px; border:2px solid #fff; box-shadow:0 4px 10px rgba(0,0,0,0.3); white-space:nowrap;">${p.safetyScore}%</div>`,
          iconSize: [44, 26],
          iconAnchor: [22, 13]
        });
        window.L.marker([p.lat, p.lng], { icon })
          .addTo(this.mapMarkersLayer)
          .on('click', () => this.openPlaceDetail(p.id));
      });
    },

    locateUserOnMap() {
      if (!navigator.geolocation) {
        this.toast('Tarayıcın konum servisini desteklemiyor.', 'warning');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          if (this.mapInstance) {
            this.mapInstance.setView([this.userLocation.lat, this.userLocation.lng], 13);
            window.L.circleMarker([this.userLocation.lat, this.userLocation.lng], {
              radius: 8, color: '#2563EB', fillColor: '#3B82F6', fillOpacity: 0.9
            }).addTo(this.mapInstance).bindPopup('Konumun').openPopup();
          }
          this.renderPlacesView();
          this.toast('Konumun bulundu! Mesafeler hesaplandı.');
        },
        () => this.toast('Konum izni alınamadı.', 'warning')
      );
    },

    getDistanceLabel(place) {
      if (!this.userLocation) return '';
      const R = 6371;
      const dLat = ((place.lat - this.userLocation.lat) * Math.PI) / 180;
      const dLon = ((place.lng - this.userLocation.lng) * Math.PI) / 180;
      const a = Math.sin(dLat / 2) ** 2 +
        Math.cos((this.userLocation.lat * Math.PI) / 180) *
        Math.cos((place.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
      const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
    },

    openPlaceDetail(id) {
      const place = this.getAllPlaces().find((p) => String(p.id) === String(id));
      if (!place) return;
      const chk = place.checklist || {};
      const extraReviews = window.store.state.venueReviews[String(place.id)] || [];
      const reviews = [...extraReviews, ...(place.reviews || [])];
      const isFav = window.store.isFavorite('places', place.id);

      const chkItem = (ok, label) => `<div class="check-badge ${ok ? 'yes' : 'no'}"><i class="ph ${ok ? 'ph-check-circle-fill' : 'ph-minus-circle'}"></i> ${label}</div>`;

      document.getElementById('place-detail-title').textContent = place.name;
      document.getElementById('place-detail-body').innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <span class="score-chip ${place.safety === 'safe' ? 'safe' : 'warning'}">%${place.safetyScore} Güvenli</span>
            <span class="status-pill info">${esc(place.type)}</span>
            <span class="status-pill warning"><i class="ph ph-star-fill"></i> ${place.rating} (${reviews.length})</span>
          </div>
          <small class="muted">${esc(place.priceTier || '₺₺')} • ${esc(place.hours || '')}</small>
        </div>
        <p class="muted" style="font-size:0.88rem; margin-bottom:10px;"><i class="ph ph-map-pin"></i> ${esc(place.city)} / ${esc(place.district)}</p>

        <div class="field-label">Çapraz Bulaş Güvenlik Matrisi</div>
        <div class="checklist-grid">
          ${chkItem(chk.separateFryer, 'Ayrı Fritöz')}
          ${chkItem(chk.separateOven, 'Ayrı Fırın')}
          ${chkItem(chk.certifiedFlour, 'Sertifikalı Un')}
          ${chkItem(chk.trainedStaff, 'Eğitimli Personel')}
        </div>

        ${(place.specialties || []).length ? `<div class="chip-row" style="margin:12px 0;">${place.specialties.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>` : ''}

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin:14px 0;">
          <a href="https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}" target="_blank" rel="noopener" class="btn-primary" style="flex:1;"><i class="ph ph-navigation-arrow"></i> Yol Tarifi</a>
          <button type="button" class="btn-soft" onclick="app.openRateVenueModal('${esc(place.id)}')"><i class="ph ph-star"></i> Değerlendir</button>
          <button type="button" class="btn-soft" onclick="app.togglePlaceFav('${esc(place.id)}'); app.openPlaceDetail('${esc(place.id)}');"><i class="ph ${isFav ? 'ph-heart-fill' : 'ph-heart'}" style="color:${isFav ? 'var(--danger)' : 'inherit'};"></i></button>
        </div>

        <h4 style="margin:14px 0 8px;">Kullanıcı Yorumları</h4>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${reviews.length ? reviews.map((rv) => `
            <div class="card" style="padding:12px; background:var(--bg);">
              <div style="display:flex; justify-content:space-between; font-size:0.82rem; margin-bottom:4px;">
                <strong>${esc(rv.user)} ${rv.safeConfirm ? '<span class="status-pill safe" style="font-size:0.68rem;">Güvenli teyidi</span>' : ''}</strong>
                <span class="muted">${esc(rv.date)} • ${rv.rating}⭐</span>
              </div>
              <p style="font-size:0.86rem;">${esc(rv.text)}</p>
            </div>`).join('') : '<small class="muted">İlk yorumu sen bırak!</small>'}
        </div>`;
      this.openModal('place-detail-modal');
    },

    togglePlaceFav(id) {
      const added = window.store.toggleFavorite('places', id);
      this.toast(added ? 'Mekan favorilere eklendi.' : 'Favorilerden çıkarıldı.');
      this.renderPlacesView();
    },

    openRateVenueModal(placeId) {
      this.activeRatingPlaceId = placeId;
      this.activeRatingStars = 5;
      this.setRatingStar(5);
      const place = this.getAllPlaces().find((p) => String(p.id) === String(placeId));
      document.getElementById('rate-venue-title').textContent = place ? `${place.name} Değerlendir` : 'Değerlendir';
      document.getElementById('rate-review-text').value = '';
      this.openModal('rate-venue-modal');
    },

    setRatingStar(n) {
      this.activeRatingStars = n;
      document.querySelectorAll('#rate-stars-row .chip').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.star) === n);
      });
    },

    submitVenueRating() {
      const id = String(this.activeRatingPlaceId);
      const safetyVal = document.getElementById('rate-safety-select').value;
      const text = document.getElementById('rate-review-text').value.trim();
      if (!text) {
        this.toast('Lütfen kısa bir yorum yaz.', 'warning');
        return;
      }
      if (!window.store.state.venueReviews[id]) window.store.state.venueReviews[id] = [];
      window.store.state.venueReviews[id].unshift({
        user: window.store.state.user.name || 'GlutenSıfır Üyesi',
        date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
        rating: this.activeRatingStars,
        safeConfirm: safetyVal === 'safe',
        text
      });

      // Live safety score recalculation
      const place = this.getAllPlaces().find((p) => String(p.id) === id);
      if (place) {
        const delta = safetyVal === 'safe' ? 1 : safetyVal === 'warning' ? -3 : -10;
        place.safetyScore = Math.max(20, Math.min(100, place.safetyScore + delta));
        place.safety = place.safetyScore >= 80 ? 'safe' : 'warning';
      }

      window.store.state.user.venuesRated = (window.store.state.user.venuesRated || 0) + 1;
      const reward = window.store.addPoints(10, 'Mekan Değerlendirme');
      this.closeModal('rate-venue-modal');
      this.renderPlacesView();
      this.openPlaceDetail(id);
      this.handleReward(reward, 'Değerlendirmen eklendi (+10 XP)!');
    },

    openAddVenueModal() {
      document.getElementById('venue-name').value = '';
      document.getElementById('venue-district').value = '';
      this.openModal('add-venue-modal');
    },

    submitNewVenue() {
      const name = document.getElementById('venue-name').value.trim();
      const city = document.getElementById('venue-city').value;
      const type = document.getElementById('venue-type').value;
      const district = document.getElementById('venue-district').value.trim() || city;
      if (!name) {
        this.toast('Lütfen mekan adı gir.', 'warning');
        return;
      }
      const checklist = {
        separateFryer: document.getElementById('vchk-fryer').checked,
        separateOven: document.getElementById('vchk-oven').checked,
        certifiedFlour: document.getElementById('vchk-flour').checked,
        trainedStaff: document.getElementById('vchk-staff').checked
      };
      const baseCoords = {
        'İstanbul': [40.985, 29.028], 'Ankara': [39.908, 32.852],
        'İzmir': [38.436, 27.143], 'Antalya': [36.861, 30.715], 'Bursa': [40.215, 28.96]
      }[city] || [40.99, 29.03];

      const yesCount = Object.values(checklist).filter(Boolean).length;
      const score = type === '100% GF' ? 96 : Math.min(92, 60 + yesCount * 8);
      const newPlace = {
        id: `usrp-${Date.now()}`,
        name, city, district, type,
        safety: score >= 80 ? 'safe' : 'warning',
        safetyScore: score,
        rating: 5.0,
        reviewCount: 1,
        priceTier: '₺₺',
        hours: 'Bilgi bekleniyor',
        lat: baseCoords[0] + (Math.random() - 0.5) * 0.03,
        lng: baseCoords[1] + (Math.random() - 0.5) * 0.03,
        specialties: ['Topluluk Önerisi'],
        checklist,
        reviews: []
      };

      window.store.state.customPlaces.unshift(newPlace);
      window.store.state.user.venuesAdded = (window.store.state.user.venuesAdded || 0) + 1;
      const reward = window.store.addPoints(20, 'Mekan Önerisi');
      this.closeModal('add-venue-modal');
      this.renderPlacesView();
      this.handleReward(reward, `${name} haritaya eklendi (+20 XP)!`);
    },

    // ================= PROFILE, SYMPTOMS & LABS =================
    renderProfileView() {
      const u = window.store.state.user;
      const lvl = window.store.getLevelInfo();
      const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };

      setTxt('streak-count', u.streak || 0);
      setTxt('profile-display-name', u.name || 'Süper Çölyaklı');
      setTxt('profile-level-desc', `Seviye ${lvl.level} • ${lvl.title}`);
      setTxt('profile-points-pill', `${u.points || 0} XP`);
      setTxt('profile-xp-meta', `${u.points || 0} / ${lvl.nextMin} XP`);
      setTxt('profile-pro-status', u.isPro ? '👑 PRO Üye' : 'Standart Üye');

      const fill = document.getElementById('profile-xp-fill');
      if (fill) fill.style.width = `${lvl.progress}%`;

      // Badges
      const unlocked = new Set(u.unlockedBadges || []);
      const defs = window.BADGE_DEFINITIONS || [];
      setTxt('badges-progress-text', `${unlocked.size} / ${defs.length}`);
      const badgesGrid = document.getElementById('badges-grid');
      if (badgesGrid) {
        badgesGrid.innerHTML = defs.map((b) => `
          <div class="badge-tile ${unlocked.has(b.id) ? '' : 'locked'}">
            <i class="ph ${b.icon}" style="color:${b.color};"></i>
            <strong>${esc(b.name)}</strong>
            <small>${esc(b.desc)}</small>
          </div>`).join('');
      }

      // Settings inputs
      const nameIn = document.getElementById('settings-name');
      if (nameIn) nameIn.value = u.name || '';
      const profIn = document.getElementById('settings-profile');
      if (profIn) profIn.value = u.profileType || 'colyak';
      const keyIn = document.getElementById('gemini-api-key');
      if (keyIn) keyIn.value = u.geminiApiKey || '';
      const sndBtn = document.getElementById('sound-toggle-btn');
      if (sndBtn) sndBtn.innerHTML = u.soundEnabled === false ? '<i class="ph ph-speaker-slash"></i> Sesler: Kapalı' : '<i class="ph ph-speaker-high"></i> Sesler: Açık';

      const algRow = document.getElementById('settings-allergens-row');
      if (algRow && window.ALLERGEN_DICTIONARIES) {
        algRow.innerHTML = Object.entries(window.ALLERGEN_DICTIONARIES).map(([k, d]) => {
          const active = (u.extraAllergens || []).includes(k);
          return `<button type="button" class="chip allergen ${active ? 'active' : ''}" onclick="app.toggleProfileAllergen('${k}')"><i class="ph ${d.icon}"></i> ${esc(d.label)}</button>`;
        }).join('');
      }

      this.renderSymptomLogs();
      this.renderSymptomChart();
      this.renderLabResults();
      this.updateChromeCounters();
    },

    selectMood(btn) {
      document.querySelectorAll('#symptom-mood-row .mood-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      this.selectedMood = {
        status: btn.dataset.mood,
        severity: Number(btn.dataset.severity),
        color: btn.dataset.color
      };
    },

    saveSymptomEntry() {
      const trigger = document.getElementById('symptom-trigger').value;
      const note = document.getElementById('symptom-note').value.trim();
      const { reward } = window.store.recordSymptom({
        ...this.selectedMood,
        trigger,
        note
      });
      document.getElementById('symptom-note').value = '';
      const emerg = document.getElementById('emergency-protocol-card');
      if (emerg) emerg.classList.toggle('hidden', this.selectedMood.status !== 'Kaçak');
      this.renderProfileView();
      this.handleReward(reward, this.selectedMood.status === 'Kaçak'
        ? 'Geçmiş olsun! Acil toparlanma rehberi açıldı.'
        : 'Sağlık günlüğü kaydedildi (+5 XP)!');
    },

    renderSymptomLogs() {
      const el = document.getElementById('symptom-logs');
      if (!el) return;
      const logs = window.store.state.symptomLogs || [];
      if (!logs.length) {
        el.innerHTML = `<small class="muted" style="text-align:center;">Henüz sağlık kaydı yok.</small>`;
        return;
      }
      el.innerHTML = logs.slice(0, 12).map((l) => `
        <div class="log-item">
          <div>
            <strong style="color:${esc(l.color)};">${esc(l.status)}</strong>
            ${l.trigger ? `<span class="status-pill info" style="margin-left:6px; font-size:0.68rem;">${esc(l.trigger)}</span>` : ''}
            ${l.note ? `<div class="muted" style="font-size:0.78rem;">${esc(l.note)}</div>` : ''}
          </div>
          <small class="muted">${esc(l.displayDate)}</small>
        </div>`).join('');
    },

    renderSymptomChart() {
      const el = document.getElementById('symptom-trend-chart');
      if (!el) return;
      const logs = [...(window.store.state.symptomLogs || [])].slice(0, 14).reverse();
      if (logs.length < 2) {
        el.innerHTML = `<div class="muted" style="text-align:center; padding:26px 0; font-size:0.82rem;">Trend grafiği için en az 2 sağlık kaydı gir.</div>`;
        return;
      }
      const w = 420;
      const h = 130;
      const pad = 18;
      // Convert severity 1 (great) .. 5 (bad) to score 5 .. 1
      const pts = logs.map((l, i) => {
        const x = pad + (i / (logs.length - 1)) * (w - pad * 2);
        const wellness = 6 - (Number(l.severity) || 1);
        const y = h - pad - ((wellness - 1) / 4) * (h - pad * 2);
        return { x, y, l };
      });
      const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const area = `${pts[0].x.toFixed(1)},${h - pad} ${line} ${pts[pts.length - 1].x.toFixed(1)},${h - pad}`;
      el.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}">
        <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0D7A5F" stop-opacity="0.3"/><stop offset="100%" stop-color="#0D7A5F" stop-opacity="0"/></linearGradient></defs>
        <polygon points="${area}" fill="url(#sg)"/>
        <polyline points="${line}" fill="none" stroke="#0D7A5F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${esc(p.l.color)}" stroke="#fff" stroke-width="1.5"><title>${esc(p.l.displayDate)}: ${esc(p.l.status)}</title></circle>`).join('')}
      </svg>`;
    },

    addLabResult() {
      const date = document.getElementById('lab-date').value;
      const antiTtg = parseFloat(document.getElementById('lab-ttg').value);
      const ferritin = parseFloat(document.getElementById('lab-ferritin').value);
      const b12 = parseFloat(document.getElementById('lab-b12').value);
      const vitD = parseFloat(document.getElementById('lab-vitd').value);
      if (!date || Number.isNaN(antiTtg)) {
        this.toast('Tarih ve Anti-tTG IgA değerini girmelisin.', 'warning');
        return;
      }
      window.store.state.labResults.push({
        id: `lab-${Date.now()}`,
        date,
        antiTtg,
        ferritin: Number.isNaN(ferritin) ? null : ferritin,
        b12: Number.isNaN(b12) ? null : b12,
        vitD: Number.isNaN(vitD) ? null : vitD
      });
      window.store.state.labResults.sort((a, b) => a.date.localeCompare(b.date));
      window.store.save();
      ['lab-ttg', 'lab-ferritin', 'lab-b12', 'lab-vitd'].forEach((id) => { document.getElementById(id).value = ''; });
      this.renderLabResults();
      this.toast('Tahlil sonucu kaydedildi.');
    },

    deleteLabResult(id) {
      window.store.state.labResults = (window.store.state.labResults || []).filter((x) => x.id !== id);
      window.store.save();
      this.renderLabResults();
    },

    loadSampleLabData() {
      window.store.state.labResults = [
        { id: 'smp-1', date: '2026-01-15', antiTtg: 42.5, ferritin: 18, b12: 240, vitD: 19 },
        { id: 'smp-2', date: '2026-05-10', antiTtg: 19.2, ferritin: 31, b12: 315, vitD: 27 },
        { id: 'smp-3', date: '2026-09-04', antiTtg: 10.8, ferritin: 42, b12: 390, vitD: 34 },
        { id: 'smp-4', date: '2026-12-12', antiTtg: 5.4, ferritin: 54, b12: 430, vitD: 39 }
      ];
      window.store.save();
      this.renderLabResults();
      this.toast('Örnek iyileşme eğrisi yüklendi!');
    },

    renderLabResults() {
      const tbody = document.getElementById('lab-results-tbody');
      const chart = document.getElementById('lab-trend-chart');
      const list = window.store.state.labResults || [];
      if (tbody) {
        tbody.innerHTML = list.length ? [...list].reverse().map((r) => `
          <tr>
            <td class="mono">${esc(r.date)}</td>
            <td class="mono" style="font-weight:700; color:${r.antiTtg < 10 ? 'var(--primary)' : 'var(--danger)'};">${r.antiTtg}</td>
            <td class="mono">${r.ferritin ?? '-'}</td>
            <td class="mono">${r.b12 ?? '-'}</td>
            <td class="mono">${r.vitD ?? '-'}</td>
            <td class="no-print"><button type="button" class="section-link" style="color:var(--danger);" onclick="app.deleteLabResult('${esc(r.id)}')"><i class="ph ph-trash"></i></button></td>
          </tr>`).join('') : `<tr><td colspan="6" class="muted" style="text-align:center; padding:14px;">Henüz tahlil kaydı yok.</td></tr>`;
      }
      if (chart) {
        if (list.length < 2) {
          chart.innerHTML = `<div class="muted" style="text-align:center; padding:26px 0; font-size:0.82rem;">Grafik için en az 2 tahlil ekle veya "Örnek Veri"ye tıkla.</div>`;
          return;
        }
        const w = 420;
        const h = 130;
        const pad = 20;
        const maxVal = Math.max(15, ...list.map((x) => x.antiTtg)) * 1.1;
        const refY = h - pad - (10 / maxVal) * (h - pad * 2);
        const pts = list.map((r, i) => ({
          x: pad + (i / (list.length - 1)) * (w - pad * 2),
          y: h - pad - (r.antiTtg / maxVal) * (h - pad * 2),
          r
        }));
        const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        chart.innerHTML = `<svg class="chart-svg" viewBox="0 0 ${w} ${h}">
          <line x1="${pad}" y1="${refY.toFixed(1)}" x2="${w - pad}" y2="${refY.toFixed(1)}" stroke="#0D7A5F" stroke-dasharray="5 4" stroke-width="1.5"/>
          <text x="${w - pad}" y="${(refY - 5).toFixed(1)}" text-anchor="end" fill="#0D7A5F" font-size="10" font-weight="700">Normal &lt;10</text>
          <polyline points="${line}" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          ${pts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${p.r.antiTtg < 10 ? '#0D7A5F' : '#DC2626'}" stroke="#fff" stroke-width="1.5"><title>${esc(p.r.date)}: ${p.r.antiTtg} U/mL</title></circle>`).join('')}
        </svg>`;
      }
    },

    printDoctorReport() {
      window.print();
    },

    toggleProfileAllergen(key) {
      const arr = window.store.state.user.extraAllergens || [];
      const idx = arr.indexOf(key);
      if (idx === -1) arr.push(key);
      else arr.splice(idx, 1);
      window.store.state.user.extraAllergens = arr;
      window.store.save();
      this.renderProfileView();
    },

    saveProfileSettings() {
      const u = window.store.state.user;
      u.name = document.getElementById('settings-name').value.trim();
      u.profileType = document.getElementById('settings-profile').value;
      window.store.save();
      this.renderProfileView();
      this.renderHome();
      this.toast('Profil ayarların kaydedildi.');
    },

    saveGeminiKey() {
      const key = document.getElementById('gemini-api-key').value.trim();
      window.store.state.user.geminiApiKey = key;
      window.store.save();
      this.toast(key ? 'Gemini API anahtarı kaydedildi!' : 'API anahtarı temizlendi.');
    },

    async testGeminiKey() {
      const key = document.getElementById('gemini-api-key').value.trim() || window.store.state.user.geminiApiKey;
      this.toast('Gemini bağlantısı test ediliyor...');
      const res = await window.glutenEngine.testGeminiConnection(key);
      this.toast(res.message, res.ok ? 'success' : 'danger');
    },

    exportBackup() {
      const blob = new Blob([window.store.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `glutensifir-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.toast('Yedek dosyası indirildi!');
    },

    importBackup(input) {
      if (!input?.files?.[0]) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          window.store.importJson(String(reader.result));
          this.applyTheme(window.store.state.user.theme || 'light');
          this.refreshAllViews();
          this.toast('Yedek başarıyla geri yüklendi!');
        } catch (e) {
          this.toast(e.message || 'Yedek okunamadı.', 'danger');
        }
      };
      reader.readAsText(input.files[0]);
      input.value = '';
    },

    confirmResetAll() {
      this.openConfirm(
        'Tüm verileri sıfırla?',
        'Sağlık kayıtları, tahliller, favoriler ve rozetlerin bu cihazdan silinecek.',
        () => {
          window.store.resetAll();
          location.reload();
        }
      );
    },

    // ================= DINING PASSPORT =================
    openPassportModal() {
      const u = window.store.state.user;
      if (!u.passportOpened) {
        u.passportOpened = true;
        this.handleReward(window.store.addPoints(10, 'Şef Kartı'), '+10 XP — Dünya Gezgini rozeti!');
      }
      this.renderPassportLangRow();
      this.renderPassportCard();
      this.openModal('passport-modal');
    },

    closePassportModal() {
      this.stopSpeech();
      this.closeModal('passport-modal');
    },

    renderPassportLangRow() {
      const row = document.getElementById('passport-lang-row');
      if (!row) return;
      row.innerHTML = (window.DINING_PASSPORT_CARDS || []).map((c) => `
        <button type="button" class="chip ${this.activePassportLang === c.code ? 'active' : ''}" onclick="app.setPassportLang('${c.code}')">
          ${c.flag} ${esc(c.langName)}
        </button>`).join('');
    },

    setPassportLang(code) {
      this.stopSpeech();
      this.activePassportLang = code;
      this.renderPassportLangRow();
      this.renderPassportCard();
    },

    renderPassportCard() {
      const card = (window.DINING_PASSPORT_CARDS || []).find((c) => c.code === this.activePassportLang) || window.DINING_PASSPORT_CARDS[0];
      if (!card) return;
      const allergens = (window.store.state.user.extraAllergens || [])
        .map((k) => window.ALLERGEN_DICTIONARIES?.[k]?.label || k);

      document.getElementById('passport-card-render').innerHTML = `
        <div class="passport-card">
          <div class="passport-header">
            <div style="font-size:1.6rem; margin-bottom:2px;">${card.flag} ⚠️</div>
            <h2>${esc(card.title)}</h2>
            <p style="font-size:0.9rem; opacity:0.95; font-weight:600;">${esc(card.headline)}</p>
          </div>
          <div class="passport-body">
            <p style="margin-bottom:10px; font-weight:500;">${esc(card.body)}</p>
            ${allergens.length ? `<div class="passport-allergen-banner">🟣 Ek Alerjenler / Additional Allergies: ${esc(allergens.join(', '))}</div>` : ''}
            <strong style="color:#991B1B; font-size:0.86rem;">YASAK / FORBIDDEN:</strong>
            <ul class="passport-list">${card.forbidden.map((x) => `<li><span>⛔</span><span>${esc(x)}</span></li>`).join('')}</ul>
            <strong style="color:#92400E; font-size:0.86rem;">ÇAPRAZ BULAŞ / CROSS-CONTAMINATION:</strong>
            <ul class="passport-list">${card.crossContamination.map((x) => `<li><span>⚠️</span><span>${esc(x)}</span></li>`).join('')}</ul>
            <div class="passport-safe-box">✅ ${esc(card.safeNote)}</div>
            <p style="text-align:center; font-weight:700; color:#374151;">${esc(card.thanks)}</p>
          </div>
        </div>`;
    },

    speakPassport() {
      if (!('speechSynthesis' in window)) {
        this.toast('Bu tarayıcı sesli okumayı desteklemiyor.', 'warning');
        return;
      }
      const card = (window.DINING_PASSPORT_CARDS || []).find((c) => c.code === this.activePassportLang);
      if (!card) return;
      this.stopSpeech();
      const text = `${card.headline}. ${card.body}. ${card.safeNote}. ${card.thanks}`;
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = card.speechCode;
      utt.rate = 0.94;
      window.speechSynthesis.speak(utt);
    },

    stopSpeech() {
      try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
    },

    // ================= SHOPPING LIST =================
    openShoppingModal() {
      this.renderShoppingList();
      this.openModal('shopping-modal');
    },

    renderShoppingList() {
      const el = document.getElementById('shopping-list-body');
      const list = window.store.state.shoppingList || [];
      if (!el) return;
      if (!list.length) {
        el.innerHTML = `<div class="muted" style="text-align:center; padding:26px;">Alışveriş listen boş. Tariflerden tek tıkla ekleyebilirsin!</div>`;
        return;
      }
      el.innerHTML = list.map((item) => `
        <div class="shop-item ${item.checked ? 'checked' : ''}">
          <label style="display:flex; align-items:center; gap:10px; flex:1; cursor:pointer;">
            <input type="checkbox" ${item.checked ? 'checked' : ''} onchange="app.toggleShoppingItem('${esc(item.id)}')">
            <span><strong>${esc(item.name)}</strong> ${item.amount ? `<small class="muted">(${esc(item.amount)})</small>` : ''}</span>
          </label>
          <button type="button" class="section-link" style="color:var(--danger);" onclick="app.removeShoppingItem('${esc(item.id)}')"><i class="ph ph-x"></i></button>
        </div>`).join('');
    },

    addManualShoppingItem() {
      const input = document.getElementById('shop-add-input');
      const val = (input?.value || '').trim();
      if (!val) return;
      window.store.addShoppingItem(val, '', 'Manuel');
      input.value = '';
      this.renderShoppingList();
      this.updateChromeCounters();
    },

    toggleShoppingItem(id) {
      const item = window.store.state.shoppingList.find((x) => x.id === id);
      if (item) item.checked = !item.checked;
      window.store.save();
      this.renderShoppingList();
      this.updateChromeCounters();
    },

    removeShoppingItem(id) {
      window.store.state.shoppingList = window.store.state.shoppingList.filter((x) => x.id !== id);
      window.store.save();
      this.renderShoppingList();
      this.updateChromeCounters();
    },

    clearCheckedShopping() {
      window.store.state.shoppingList = window.store.state.shoppingList.filter((x) => !x.checked);
      window.store.save();
      this.renderShoppingList();
      this.updateChromeCounters();
    },

    copyShoppingList() {
      const lines = (window.store.state.shoppingList || [])
        .map((i) => `${i.checked ? '[x]' : '[ ]'} ${i.name}${i.amount ? ' (' + i.amount + ')' : ''}`);
      if (!lines.length) { this.toast('Liste boş.', 'warning'); return; }
      this.copyText(`GlutenSıfır Alışveriş Listesi:\n${lines.join('\n')}`, 'Alışveriş listesi kopyalandı!');
    },

    // ================= PRO & NOTIFICATIONS =================
    openProModal() {
      const btn = document.getElementById('pro-activate-btn');
      if (btn) btn.textContent = window.store.state.user.isPro ? 'PRO Modu Zaten Aktif ✓' : 'PRO Modunu Ücretsiz Aktif Et';
      this.openModal('pro-modal');
    },

    activateProLocal() {
      window.store.state.user.isPro = true;
      window.store.save();
      this.closeModal('pro-modal');
      this.renderDeals();
      this.renderHome();
      this.renderProfileView();
      this.toast('👑 GlutenSıfır PRO açıldı! Tüm özel kuponlara erişebilirsin.');
    },

    openNotificationsModal() {
      const list = window.store.state.notifications || [];
      list.forEach((n) => { n.read = true; });
      window.store.save();
      this.updateChromeCounters();
      document.getElementById('notifications-list-body').innerHTML = list.length
        ? list.map((n) => `
          <div class="log-item">
            <div style="display:flex; gap:10px; align-items:flex-start;">
              <i class="ph ${esc(n.icon)}" style="font-size:1.3rem; color:var(--primary); margin-top:2px;"></i>
              <div><strong style="font-size:0.88rem;">${esc(n.title)}</strong><div class="muted" style="font-size:0.8rem;">${esc(n.text)}</div></div>
            </div>
            <small class="muted">${esc(n.time)}</small>
          </div>`).join('')
        : `<small class="muted">Yeni bildirim yok.</small>`;
      this.openModal('notifications-modal');
    },

    // ================= UI UTILITIES =================
    openModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove('hidden');
    },

    closeModal(id) {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    },

    backdropClose(event, id) {
      if (event.target && event.target.id === id) {
        if (id === 'passport-modal') this.stopSpeech();
        this.closeModal(id);
      }
    },

    openConfirm(title, text, onYes) {
      document.getElementById('confirm-modal-title').textContent = title;
      document.getElementById('confirm-modal-text').textContent = text;
      this.confirmCallback = onYes;
      const yesBtn = document.getElementById('confirm-modal-yes');
      yesBtn.onclick = () => {
        this.closeModal('confirm-modal');
        if (typeof this.confirmCallback === 'function') this.confirmCallback();
      };
      this.openModal('confirm-modal');
    },

    handleReward(reward, baseMsg) {
      this.updateChromeCounters();
      if (baseMsg) this.toast(baseMsg);
      if (reward?.newlyUnlockedBadges?.length) {
        reward.newlyUnlockedBadges.forEach((b) => {
          this.toast(`🏅 Rozet kazanıldı: ${b.name}!`);
        });
      }
      if (reward?.levelUp) {
        this.toast(`🎉 Seviye atladın! Sv.${reward.newLevel.level} — ${reward.newLevel.title}`);
      }
    },

    copyText(text, okMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => this.toast(okMsg || 'Kopyalandı!')).catch(() => this.toast('Kopyalanamadı.', 'warning'));
      } else {
        this.toast('Panoya kopyalama bu ortamda desteklenmiyor.', 'warning');
      }
    },

    toast(message, tone = 'success') {
      const wrap = document.getElementById('toast-container');
      if (!wrap) return;
      const item = document.createElement('div');
      item.className = `toast-item ${tone}`;
      const icon = tone === 'danger' ? 'ph-x-circle' : tone === 'warning' ? 'ph-warning-circle' : 'ph-check-circle';
      const iconColor = tone === 'danger' ? 'var(--danger)' : tone === 'warning' ? 'var(--warning)' : 'var(--primary)';
      item.innerHTML = `<i class="ph ${icon}" style="color:${iconColor};"></i><span>${esc(message)}</span>`;
      wrap.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(-10px)';
        item.style.transition = 'all 0.2s ease';
        setTimeout(() => item.remove(), 220);
      }, 3200);
    }
  };

  window.app = app;
  document.addEventListener('DOMContentLoaded', () => app.init());
})();
