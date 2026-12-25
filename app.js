(() => {
  const STORAGE_KEY = 'apphub_state_v1';
  const THEME_KEY = 'apphub_theme_v1';

  const defaults = window.APPHUB_DEFAULTS;
  let state = loadState();

  const ui = {
    tab: 'apps',
    category: 'all',
    status: 'all',
    sort: 'updated',
    search: '',
    view: 'grid',
    portfolio: false,
    activeAppId: null
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.apps)) {
          const defaultById = new Map(defaults.apps.map((a) => [a.id, a]));
          const existingIds = new Set(parsed.apps.map((a) => a.id));

          // Migrate old ../ local paths and refresh entries with newer defaults
          parsed.apps.forEach((app) => {
            const def = defaultById.get(app.id);
            if (!def) return;
            if (def.localPath && (!app.localPath || app.localPath.startsWith('../'))) {
              app.localPath = def.localPath;
            }
            const defNewer = def.updatedAt && (
              !app.updatedAt ||
              def.updatedAt > app.updatedAt ||
              (def.version && def.version !== app.version && def.updatedAt >= app.updatedAt)
            );
            if (defNewer) {
              const wasOlderDate = !app.updatedAt || def.updatedAt > app.updatedAt;
              app.version = def.version;
              app.updatedAt = def.updatedAt;
              app.description = def.description;
              app.tags = structuredClone(def.tags);
              app.status = def.status;
              if (def.localPath) app.localPath = def.localPath;
              if (wasOlderDate) {
                app.tasks = structuredClone(def.tasks);
                app.notes = structuredClone(def.notes);
              }
            }
          });

          // Add any newly bundled default apps (e.g. kampus-patileri-3d)
          defaults.apps.forEach((def) => {
            if (!existingIds.has(def.id)) {
              parsed.apps.unshift(structuredClone(def));
            }
          });

          return {
            profile: parsed.profile || defaults.profile,
            apps: parsed.apps,
            ideas: Array.isArray(parsed.ideas) ? parsed.ideas : defaults.ideas
          };
        }
      }
    } catch (e) {
      console.warn('State yüklenemedi, varsayılan kullanılıyor:', e);
    }
    return structuredClone({
      profile: defaults.profile,
      apps: defaults.apps,
      ideas: defaults.ideas
    });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('State kaydedilemedi:', e);
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function getCategory(id) {
    return defaults.categories.find((c) => c.id === id) || defaults.categories[0];
  }

  function getStatus(id) {
    return defaults.statuses.find((s) => s.id === id) || defaults.statuses[0];
  }

  function getProgress(app) {
    const tasks = app.tasks || [];
    if (!tasks.length) return app.status === 'done' || app.status === 'live' ? 100 : 0;
    const done = tasks.filter((t) => t.done).length;
    return Math.round((done / tasks.length) * 100);
  }

  function showToast(msg) {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  // Theme
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
    document.getElementById('themeToggleBtn').textContent = saved === 'dark' ? '🌙' : '☀️';
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    document.getElementById('themeToggleBtn').textContent = next === 'dark' ? '🌙' : '☀️';
  }

  // Populate Select Controls
  function populateSelects() {
    const statusFilter = document.getElementById('statusFilter');
    const editStatus = document.getElementById('editStatus');
    const newAppStatus = document.getElementById('newAppStatus');
    const editCategory = document.getElementById('editCategory');
    const newAppCategory = document.getElementById('newAppCategory');
    const ideaCategory = document.getElementById('ideaCategory');

    statusFilter.innerHTML = '<option value="all">Tüm Durumlar</option>' +
      defaults.statuses.map((s) => `<option value="${s.id}">${s.label}</option>`).join('');

    const statusOpts = defaults.statuses.map((s) => `<option value="${s.id}">${s.label}</option>`).join('');
    editStatus.innerHTML = statusOpts;
    newAppStatus.innerHTML = statusOpts;
    newAppStatus.value = 'active';

    const catOpts = defaults.categories.map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join('');
    editCategory.innerHTML = catOpts;
    newAppCategory.innerHTML = catOpts;
    ideaCategory.innerHTML = catOpts;
  }

  // Stats
  function renderStats() {
    const total = state.apps.length;
    const liveOrActive = state.apps.filter((a) => a.status === 'live' || a.status === 'active').length;
    const pwaCount = state.apps.filter((a) => a.pwa).length;
    const openTasks = state.apps.reduce((sum, a) => sum + (a.tasks || []).filter((t) => !t.done).length, 0);
    const ideaCount = state.ideas.length;

    document.getElementById('navAppsCount').textContent = total;
    document.getElementById('navIdeasCount').textContent = ideaCount;

    const cards = [
      { label: 'Toplam Uygulama', value: total, icon: '🚀' },
      { label: 'Aktif & Yayında', value: liveOrActive, icon: '🟢' },
      { label: 'PWA Hazır', value: pwaCount, icon: '📱' },
      { label: 'Açık Görev', value: openTasks, icon: '✅' },
      { label: 'Fikir Havuzu', value: ideaCount, icon: '💡' }
    ];

    document.getElementById('statsGrid').innerHTML = cards.map((c) => `
      <div class="stat-card">
        <div>
          <div class="stat-label">${c.label}</div>
          <div class="stat-value">${c.value}</div>
        </div>
        <div class="stat-icon">${c.icon}</div>
      </div>
    `).join('');
  }

  // Category Bar
  function renderCategoryBar() {
    const favCount = state.apps.filter((a) => a.favorite).length;
    const items = [
      { id: 'all', icon: '🗂️', label: 'Tümü', count: state.apps.length },
      { id: 'fav', icon: '⭐', label: 'Favoriler', count: favCount },
      ...defaults.categories.map((c) => ({
        id: c.id,
        icon: c.icon,
        label: c.label,
        count: state.apps.filter((a) => a.category === c.id).length
      }))
    ];

    document.getElementById('categoryBar').innerHTML = items.map((item) => `
      <button class="cat-pill ${ui.category === item.id ? 'active' : ''}" data-cat="${item.id}">
        <span>${item.icon}</span>
        <span>${item.label}</span>
        <span style="opacity:.72">(${item.count})</span>
      </button>
    `).join('');
  }

  // Filtered & Sorted Apps
  function getVisibleApps() {
    const q = ui.search.trim().toLowerCase();
    let list = state.apps.filter((app) => {
      if (ui.category === 'fav' && !app.favorite) return false;
      if (ui.category !== 'all' && ui.category !== 'fav' && app.category !== ui.category) return false;
      if (ui.status !== 'all' && app.status !== ui.status) return false;
      if (q) {
        const hay = [
          app.name,
          app.folder,
          app.description,
          ...(app.tags || [])
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (ui.sort === 'favorite') {
        if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        return (b.updatedAt || '').localeCompare(a.updatedAt || '');
      }
      if (ui.sort === 'progress') return getProgress(b) - getProgress(a);
      if (ui.sort === 'name') return a.name.localeCompare(b.name, 'tr');
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });

    return list;
  }

  // Render Apps
  function renderApps() {
    const container = document.getElementById('appsContainer');
    container.className = `apps-grid ${ui.view === 'list' ? 'list-view' : ''}`;
    const list = getVisibleApps();

    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Sonuç bulunamadı</h3>
          <p>Arama filtreni temizleyebilir veya yeni bir uygulama ekleyebilirsin.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map((app) => {
      const cat = getCategory(app.category);
      const st = getStatus(app.status);
      const progress = getProgress(app);
      const launchHref = app.liveUrl || app.localPath;
      const launchLabel = app.liveUrl ? '🌐 Canlı Aç' : (launchHref ? '▶ Aç' : '');

      return `
        <article class="app-card" style="--card-accent: ${esc(app.accent || cat.color)}" data-app-id="${esc(app.id)}">
          <div class="app-card-top">
            <div class="app-identity">
              <div class="app-icon">${esc(app.icon || '🚀')}</div>
              <div style="min-width:0">
                <h3 class="app-title">${esc(app.name)}</h3>
                <div class="app-folder">${esc(app.folder || app.version || '')}</div>
              </div>
            </div>
            <button class="fav-btn ${app.favorite ? 'active' : ''}" data-fav="${esc(app.id)}" title="Favori">
              ${app.favorite ? '★' : '☆'}
            </button>
          </div>

          <p class="app-desc">${esc(app.description)}</p>

          <div class="app-badges">
            <span class="pill">
              <span class="status-dot" style="background:${st.color}"></span>
              ${st.label}
            </span>
            <span class="pill">${cat.icon} ${cat.label}</span>
            ${app.pwa ? '<span class="pill pill-accent">PWA</span>' : ''}
          </div>

          <div class="app-progress">
            <div class="progress-track">
              <div class="progress-fill" style="width:${progress}%"></div>
            </div>
            <span>${progress}%</span>
          </div>

          <div class="app-card-footer">
            <span class="app-date">🕒 ${esc(app.updatedAt || app.createdAt || '')}</span>
            <div class="card-actions">
              ${launchHref ? `<a class="btn btn-primary btn-sm" href="${esc(launchHref)}" target="_blank" rel="noopener" data-stop>${launchLabel}</a>` : ''}
              <button class="btn btn-secondary btn-sm" data-open="${esc(app.id)}">Detay</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Render Ideas
  function renderIdeas() {
    const priorityMap = {
      high: { label: '🔥 Yüksek', color: '#ef4444' },
      medium: { label: '⚡ Orta', color: '#f59e0b' },
      low: { label: '🌱 Düşük', color: '#10b981' }
    };

    document.getElementById('ideasSubtitle').textContent = `${state.ideas.length} fikir bekliyor`;
    const listEl = document.getElementById('ideasList');

    if (!state.ideas.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>Fikir havuzu boş</h3>
          <p>Yeni bir uygulama fikri yakalayıp sol taraftan ekleyebilirsin.</p>
        </div>
      `;
      return;
    }

    listEl.innerHTML = state.ideas.map((idea) => {
      const cat = getCategory(idea.category);
      const pr = priorityMap[idea.priority] || priorityMap.medium;
      return `
        <div class="idea-card">
          <div class="app-badges">
            <span class="pill">${cat.icon} ${cat.label}</span>
            <span class="pill" style="color:${pr.color}">${pr.label}</span>
          </div>
          <h4>${esc(idea.title)}</h4>
          <p>${esc(idea.description || 'Açıklama eklenmemiş.')}</p>
          <div class="idea-footer">
            <span class="app-date">📅 ${esc(idea.createdAt || '')}</span>
            <div class="card-actions edit-only">
              <button class="btn btn-primary btn-sm" data-promote="${esc(idea.id)}">🚀 Projeye Dönüştür</button>
              <button class="btn btn-ghost btn-sm" data-del-idea="${esc(idea.id)}" title="Sil">🗑️</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render Analytics
  function renderAnalytics() {
    // 1. Timeline (Months in 2026)
    const months = [
      { key: '2026-04', label: 'Nis' },
      { key: '2026-05', label: 'May' },
      { key: '2026-06', label: 'Haz' },
      { key: '2026-07', label: 'Tem' },
      { key: '2026-08', label: 'Ağu' },
      { key: '2026-09', label: 'Eyl' },
      { key: '2026-10', label: 'Eki' },
      { key: '2026-11', label: 'Kas' },
      { key: '2026-12', label: 'Ara' }
    ];

    const counts = months.map((m) => ({
      ...m,
      count: state.apps.filter((a) => (a.createdAt || '').startsWith(m.key)).length
    }));
    const maxCount = Math.max(...counts.map((c) => c.count), 1);

    document.getElementById('timelineChart').innerHTML = counts.map((c) => {
      const pct = Math.max(Math.round((c.count / maxCount) * 100), c.count > 0 ? 12 : 3);
      return `
        <div class="bar-col">
          <span class="bar-value">${c.count || ''}</span>
          <div class="bar-rect" style="height:${pct}%; opacity:${c.count ? 1 : 0.22}"></div>
          <span class="bar-label">${c.label}</span>
        </div>
      `;
    }).join('');

    // 2. Category Breakdown
    const total = Math.max(state.apps.length, 1);
    document.getElementById('categoryChart').innerHTML = defaults.categories.map((cat) => {
      const count = state.apps.filter((a) => a.category === cat.id).length;
      const pct = Math.round((count / total) * 100);
      return `
        <div class="breakdown-row">
          <div class="breakdown-head">
            <span>${cat.icon} ${cat.label}</span>
            <span>${count} uygulama (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%; background:${cat.color}"></div>
          </div>
        </div>
      `;
    }).join('');

    // 3. Open Tasks across all apps
    const openItems = [];
    state.apps.forEach((app) => {
      (app.tasks || []).forEach((t) => {
        if (!t.done) openItems.push({ appId: app.id, appName: app.name, appIcon: app.icon, text: t.text });
      });
    });

    const openListEl = document.getElementById('openTasksList');
    if (!openItems.length) {
      openListEl.innerHTML = '<p class="muted">Harika! Tüm görevler tamamlanmış 🎉</p>';
    } else {
      openListEl.innerHTML = openItems.map((item) => `
        <div class="open-task-item" data-open="${esc(item.appId)}">
          <span>${esc(item.appIcon)} <strong>${esc(item.appName)}:</strong> ${esc(item.text)}</span>
          <span class="pill">Aç →</span>
        </div>
      `).join('');
    }

    // 4. Technical Health
    const pwaPct = Math.round((state.apps.filter((a) => a.pwa).length / total) * 100);
    const liveCount = state.apps.filter((a) => Boolean(a.liveUrl)).length;
    const avgProgress = Math.round(state.apps.reduce((s, a) => s + getProgress(a), 0) / total);
    const favCount = state.apps.filter((a) => a.favorite).length;

    document.getElementById('healthSummary').innerHTML = `
      <div class="health-box">
        <strong>%${pwaPct}</strong>
        <span class="muted">PWA Uyumlu Oranı</span>
      </div>
      <div class="health-box">
        <strong>${liveCount} / ${state.apps.length}</strong>
        <span class="muted">Canlı URL Ekli</span>
      </div>
      <div class="health-box">
        <strong>%${avgProgress}</strong>
        <span class="muted">Ortalama Tamamlanma</span>
      </div>
      <div class="health-box">
        <strong>${favCount}</strong>
        <span class="muted">Vitrin Favorisi</span>
      </div>
    `;
  }

  // Detail Drawer
  function openDetail(appId) {
    const app = state.apps.find((a) => a.id === appId);
    if (!app) return;
    ui.activeAppId = appId;

    const cat = getCategory(app.category);
    const st = getStatus(app.status);

    document.getElementById('detailIcon').textContent = app.icon || '🚀';
    document.getElementById('detailTitle').textContent = app.name;
    document.getElementById('detailFavBtn').textContent = app.favorite ? '★' : '☆';
    document.getElementById('detailMeta').innerHTML = `
      <span class="pill"><span class="status-dot" style="background:${st.color}"></span> ${st.label}</span>
      <span class="pill">${cat.icon} ${cat.label}</span>
      <span class="pill">${esc(app.version || 'v1.0')}</span>
    `;

    // Launch buttons
    const launchBtns = [];
    if (app.liveUrl) {
      launchBtns.push(`<a class="btn btn-primary" href="${esc(app.liveUrl)}" target="_blank" rel="noopener">🌐 Canlı Uygulamayı Aç</a>`);
    }
    if (app.localPath) {
      launchBtns.push(`<a class="btn btn-primary" href="${esc(app.localPath)}" target="_blank" rel="noopener">▶ Uygulamayı Aç</a>`);
    }
    if (app.repoUrl) {
      launchBtns.push(`<a class="btn btn-ghost" href="${esc(app.repoUrl)}" target="_blank" rel="noopener">💻 Repo</a>`);
    }
    if (!launchBtns.length) {
      launchBtns.push('<span class="muted">Henüz canlı veya yerel başlatma bağlantısı yok — aşağıdan ekleyebilirsin.</span>');
    }
    document.getElementById('detailLaunchBar').innerHTML = launchBtns.join('');

    // Form fields
    document.getElementById('editDesc').value = app.description || '';
    document.getElementById('editStatus').value = app.status;
    document.getElementById('editCategory').value = app.category;
    document.getElementById('editVersion').value = app.version || 'v1.0';
    document.getElementById('editLiveUrl').value = app.liveUrl || '';
    document.getElementById('editLocalPath').value = app.localPath || '';
    document.getElementById('editRepoUrl').value = app.repoUrl || '';
    document.getElementById('editTags').value = (app.tags || []).join(', ');
    document.getElementById('editPwa').checked = Boolean(app.pwa);

    // Disable inputs in portfolio mode
    const inputs = document.querySelectorAll('#detailModal input, #detailModal select, #detailModal textarea');
    inputs.forEach((el) => { el.disabled = ui.portfolio; });

    renderDetailTasks(app);
    renderDetailNotes(app);

    document.getElementById('detailModal').classList.remove('hidden');
  }

  function renderDetailTasks(app) {
    const progress = getProgress(app);
    document.getElementById('detailProgressBadge').textContent = `${progress}%`;
    document.getElementById('detailProgressBar').style.width = `${progress}%`;

    const ul = document.getElementById('detailTasksList');
    const tasks = app.tasks || [];
    if (!tasks.length) {
      ul.innerHTML = '<li class="muted">Henüz görev eklenmedi.</li>';
      return;
    }

    ul.innerHTML = tasks.map((t) => `
      <li class="${t.done ? 'done' : ''}">
        <label>
          <input type="checkbox" data-toggle-task="${esc(t.id)}" ${t.done ? 'checked' : ''} ${ui.portfolio ? 'disabled' : ''} />
          <span>${esc(t.text)}</span>
        </label>
        <button class="btn btn-ghost btn-sm edit-only" data-del-task="${esc(t.id)}" title="Sil">✕</button>
      </li>
    `).join('');
  }

  function renderDetailNotes(app) {
    const ul = document.getElementById('detailNotesList');
    const notes = app.notes || [];
    if (!notes.length) {
      ul.innerHTML = '<li class="muted" style="border-left-color:var(--border)">Henüz sürüm notu yok.</li>';
      return;
    }
    ul.innerHTML = notes.map((n) => `
      <li>
        <small>📅 ${esc(n.date)}</small>
        <div>${esc(n.text)}</div>
      </li>
    `).join('');
  }

  function closeDetail() {
    ui.activeAppId = null;
    document.getElementById('detailModal').classList.add('hidden');
  }

  function renderAll() {
    renderStats();
    renderCategoryBar();
    renderApps();
    renderIdeas();
    renderAnalytics();
  }

  // Event Wiring
  function bindEvents() {
    // Tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.tab = btn.dataset.tab;
        document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${ui.tab}`));
      });
    });

    // Search & Filters
    document.getElementById('searchInput').addEventListener('input', (e) => {
      ui.search = e.target.value;
      renderApps();
    });

    document.getElementById('statusFilter').addEventListener('change', (e) => {
      ui.status = e.target.value;
      renderApps();
    });

    document.getElementById('sortSelect').addEventListener('change', (e) => {
      ui.sort = e.target.value;
      renderApps();
    });

    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.view = btn.dataset.view;
        document.querySelectorAll('.view-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderApps();
      });
    });

    // Category Pills
    document.getElementById('categoryBar').addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-pill');
      if (!btn) return;
      ui.category = btn.dataset.cat;
      renderCategoryBar();
      renderApps();
    });

    // Apps Container Delegation
    document.getElementById('appsContainer').addEventListener('click', (e) => {
      if (e.target.closest('[data-stop]')) return;

      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        e.stopPropagation();
        const app = state.apps.find((a) => a.id === favBtn.dataset.fav);
        if (app) {
          app.favorite = !app.favorite;
          saveState();
          renderAll();
        }
        return;
      }

      const openBtn = e.target.closest('[data-open]');
      const card = e.target.closest('.app-card');
      const id = openBtn ? openBtn.dataset.open : card?.dataset.appId;
      if (id) openDetail(id);
    });

    // Open task click in Analytics
    document.getElementById('openTasksList').addEventListener('click', (e) => {
      const item = e.target.closest('[data-open]');
      if (item) openDetail(item.dataset.open);
    });

    // Detail Drawer Actions
    document.getElementById('closeDetailBtn').addEventListener('click', closeDetail);
    document.getElementById('detailModal').addEventListener('click', (e) => {
      if (e.target.id === 'detailModal') closeDetail();
    });

    document.getElementById('detailFavBtn').addEventListener('click', () => {
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      if (!app) return;
      app.favorite = !app.favorite;
      saveState();
      openDetail(app.id);
      renderAll();
    });

    document.getElementById('saveDetailBtn').addEventListener('click', () => {
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      if (!app) return;
      app.description = document.getElementById('editDesc').value.trim();
      app.status = document.getElementById('editStatus').value;
      app.category = document.getElementById('editCategory').value;
      app.version = document.getElementById('editVersion').value.trim() || 'v1.0';
      app.liveUrl = document.getElementById('editLiveUrl').value.trim();
      app.localPath = document.getElementById('editLocalPath').value.trim();
      app.repoUrl = document.getElementById('editRepoUrl').value.trim();
      app.tags = document.getElementById('editTags').value.split(',').map((s) => s.trim()).filter(Boolean);
      app.pwa = document.getElementById('editPwa').checked;
      app.updatedAt = todayISO();

      saveState();
      renderAll();
      openDetail(app.id);
      showToast('✅ Değişiklikler kaydedildi');
    });

    // Checklist actions
    document.getElementById('detailTasksList').addEventListener('change', (e) => {
      const cb = e.target.closest('[data-toggle-task]');
      if (!cb) return;
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      const task = app?.tasks?.find((t) => t.id === cb.dataset.toggleTask);
      if (task) {
        task.done = cb.checked;
        app.updatedAt = todayISO();
        saveState();
        renderDetailTasks(app);
        renderAll();
      }
    });

    document.getElementById('detailTasksList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-task]');
      if (!btn) return;
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      if (!app) return;
      app.tasks = (app.tasks || []).filter((t) => t.id !== btn.dataset.delTask);
      saveState();
      renderDetailTasks(app);
      renderAll();
    });

    document.getElementById('addTaskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newTaskInput');
      const text = input.value.trim();
      if (!text) return;
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      if (!app) return;
      app.tasks = app.tasks || [];
      app.tasks.push({ id: 't-' + Date.now(), text, done: false });
      app.updatedAt = todayISO();
      input.value = '';
      saveState();
      renderDetailTasks(app);
      renderAll();
    });

    // Notes
    document.getElementById('addNoteForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newNoteInput');
      const text = input.value.trim();
      if (!text) return;
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      if (!app) return;
      app.notes = app.notes || [];
      app.notes.unshift({ date: todayISO(), text });
      app.updatedAt = todayISO();
      input.value = '';
      saveState();
      renderDetailNotes(app);
      renderAll();
      showToast('📝 Sürüm notu eklendi');
    });

    // Delete App
    document.getElementById('deleteAppBtn').addEventListener('click', () => {
      const app = state.apps.find((a) => a.id === ui.activeAppId);
      if (!app) return;
      if (!confirm(`"${app.name}" projesini AppHub'dan kaldırmak istediğine emin misin? (Yerel dosyaların silinmez.)`)) return;
      state.apps = state.apps.filter((a) => a.id !== app.id);
      saveState();
      closeDetail();
      renderAll();
      showToast('🗑️ Proje listeden kaldırıldı');
    });

    // Add New App Modal
    const addModal = document.getElementById('addAppModal');
    const closeAdd = () => addModal.classList.add('hidden');
    document.getElementById('addAppBtn').addEventListener('click', () => addModal.classList.remove('hidden'));
    document.getElementById('closeAddModalBtn').addEventListener('click', closeAdd);
    document.getElementById('cancelAddModalBtn').addEventListener('click', closeAdd);
    addModal.addEventListener('click', (e) => { if (e.target === addModal) closeAdd(); });

    document.getElementById('addAppForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newAppName').value.trim();
      if (!name) return;
      const folder = document.getElementById('newAppFolder').value.trim();
      const id = 'app-' + Date.now();
      const newApp = {
        id,
        name,
        folder,
        localPath: folder ? (folder.includes('/') ? folder : `../${folder}/index.html`) : '',
        liveUrl: document.getElementById('newAppLiveUrl').value.trim(),
        repoUrl: '',
        icon: document.getElementById('newAppIcon').value.trim() || '🚀',
        accent: document.getElementById('newAppAccent').value || '#6366f1',
        category: document.getElementById('newAppCategory').value,
        status: document.getElementById('newAppStatus').value,
        pwa: document.getElementById('newAppPwa').checked,
        favorite: false,
        createdAt: todayISO(),
        updatedAt: todayISO(),
        version: 'v0.1',
        description: document.getElementById('newAppDesc').value.trim() || 'Yeni proje.',
        tags: document.getElementById('newAppTags').value.split(',').map((s) => s.trim()).filter(Boolean),
        tasks: [{ id: 't1', text: 'İlk prototipi oluştur', done: false }],
        notes: [{ date: todayISO(), text: 'Proje AppHub üzerinde başlatıldı.' }]
      };

      state.apps.unshift(newApp);
      saveState();
      e.target.reset();
      document.getElementById('newAppIcon').value = '🚀';
      document.getElementById('newAppAccent').value = '#6366f1';
      closeAdd();
      renderAll();
      showToast(`🚀 "${name}" eklendi`);
    });

    // Idea Lab
    document.getElementById('ideaForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('ideaTitle').value.trim();
      if (!title) return;
      state.ideas.unshift({
        id: 'idea-' + Date.now(),
        title,
        category: document.getElementById('ideaCategory').value,
        priority: document.getElementById('ideaPriority').value,
        description: document.getElementById('ideaDesc').value.trim(),
        createdAt: todayISO()
      });
      saveState();
      e.target.reset();
      renderAll();
      showToast('💡 Fikir havuza eklendi');
    });

    document.getElementById('ideasList').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-del-idea]');
      if (delBtn) {
        state.ideas = state.ideas.filter((i) => i.id !== delBtn.dataset.delIdea);
        saveState();
        renderAll();
        showToast('🗑️ Fikir silindi');
        return;
      }

      const promoteBtn = e.target.closest('[data-promote]');
      if (promoteBtn) {
        const idea = state.ideas.find((i) => i.id === promoteBtn.dataset.promote);
        if (!idea) return;
        const cat = getCategory(idea.category);
        const slug = idea.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 28);
        const newApp = {
          id: 'app-' + Date.now(),
          name: idea.title,
          folder: slug,
          localPath: '',
          liveUrl: '',
          repoUrl: '',
          icon: cat.icon,
          accent: cat.color,
          category: idea.category,
          status: 'proto',
          pwa: true,
          favorite: true,
          createdAt: todayISO(),
          updatedAt: todayISO(),
          version: 'v0.1',
          description: idea.description || 'Fikir havuzundan dönüştürüldü.',
          tags: ['PWA', 'Yeni'],
          tasks: [
            { id: 't1', text: 'Temel ekranları tasarla', done: false },
            { id: 't2', text: 'MVP sürümünü yayınla', done: false }
          ],
          notes: [{ date: todayISO(), text: 'Fikir Havuzundan projeye dönüştürüldü.' }]
        };
        state.apps.unshift(newApp);
        state.ideas = state.ideas.filter((i) => i.id !== idea.id);
        saveState();
        renderAll();
        document.querySelector('.nav-tab[data-tab="apps"]').click();
        openDetail(newApp.id);
        showToast('🎉 Fikir projeye dönüştürüldü!');
      }
    });

    // Portfolio Mode
    const togglePortfolio = () => {
      ui.portfolio = !ui.portfolio;
      document.body.classList.toggle('portfolio-mode', ui.portfolio);
      document.getElementById('portfolioBanner').classList.toggle('hidden', !ui.portfolio);
      showToast(ui.portfolio ? '✨ Portfolyo vitrin modu açıldı' : '🛠️ Düzenleme moduna dönüldü');
    };
    document.getElementById('portfolioToggleBtn').addEventListener('click', togglePortfolio);
    document.getElementById('exitPortfolioBtn').addEventListener('click', togglePortfolio);

    // Theme
    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);

    // Export / Import JSON
    document.getElementById('exportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `apphub-yedek-${todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('⬇️ JSON yedeği indirildi');
    });

    const importInput = document.getElementById('importFileInput');
    document.getElementById('importBtn').addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.apps)) throw new Error('Geçersiz format');
          state = {
            profile: parsed.profile || defaults.profile,
            apps: parsed.apps,
            ideas: Array.isArray(parsed.ideas) ? parsed.ideas : []
          };
          saveState();
          renderAll();
          showToast('⬆️ Yedek başarıyla yüklendi');
        } catch {
          showToast('❌ Geçersiz JSON yedek dosyası');
        }
      };
      reader.readAsText(file);
      importInput.value = '';
    });

    // Keyboard Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDetail();
        closeAdd();
      }
    });
  }

  // PWA Install Prompt & Mobile Guide
  let deferredInstallPrompt = null;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  function showInstallUI() {
    if (isStandalone) return;
    document.getElementById('installTopBtn')?.classList.remove('hidden');
    if (sessionStorage.getItem('apphub_install_dismissed') !== '1') {
      document.getElementById('installBanner')?.classList.remove('hidden');
    }
  }

  function hideInstallUI() {
    document.getElementById('installTopBtn')?.classList.add('hidden');
    document.getElementById('installBanner')?.classList.add('hidden');
  }

  function openInstallGuide() {
    const body = document.getElementById('installGuideBody');
    if (isIOS) {
      body.innerHTML = `
        <p class="muted" style="margin:0">iPhone / iPad'de AppHub'ı gerçek uygulama gibi ana ekranına eklemek için:</p>
        <div class="install-step"><span class="install-step-num">1</span><div>Safari'nin alt çubuğundaki <strong>Paylaş (⬆️)</strong> butonuna dokun.</div></div>
        <div class="install-step"><span class="install-step-num">2</span><div>Aşağı kaydırıp <strong>"Ana Ekrana Ekle"</strong> seçeneğine dokun ve <strong>Ekle</strong>'ye bas.</div></div>
      `;
    } else {
      body.innerHTML = `
        <p class="muted" style="margin:0">Android'de AppHub'ı uygulama olarak kurmak için (Chrome önerilir):</p>
        <div class="install-step"><span class="install-step-num">1</span><div>Tarayıcının sağ üstündeki <strong>⋮</strong> (üç nokta) menüsüne dokun.</div></div>
        <div class="install-step"><span class="install-step-num">2</span><div><strong>"Uygulamayı yükle"</strong> veya <strong>"Ana ekrana ekle"</strong> seçeneğine dokun.</div></div>
        <p class="muted" style="margin:0; font-size:0.8rem">Not: WhatsApp veya Instagram içi tarayıcıdan açtıysan önce <strong>"Chrome'da aç"</strong> demen gerekir.</p>
      `;
    }
    document.getElementById('installGuideModal').classList.remove('hidden');
  }

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      if (outcome === 'accepted') {
        hideInstallUI();
        showToast('🎉 AppHub telefonuna yükleniyor!');
      }
    } else {
      openInstallGuide();
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const sub = document.getElementById('installBannerSub');
    if (sub) sub.textContent = 'Tek dokunuşla kur — ana ekranında uygulama gibi açılsın.';
    showInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    hideInstallUI();
    showToast('✅ AppHub telefonuna kuruldu!');
  });

  document.getElementById('installTopBtn')?.addEventListener('click', triggerInstall);
  document.getElementById('installBannerBtn')?.addEventListener('click', triggerInstall);
  document.getElementById('dismissInstallBtn')?.addEventListener('click', () => {
    sessionStorage.setItem('apphub_install_dismissed', '1');
    document.getElementById('installBanner')?.classList.add('hidden');
  });
  document.getElementById('closeInstallGuideBtn')?.addEventListener('click', () => {
    document.getElementById('installGuideModal').classList.add('hidden');
  });
  document.getElementById('installGuideModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'installGuideModal') {
      document.getElementById('installGuideModal').classList.add('hidden');
    }
  });

  if (isMobile && !isStandalone) {
    showInstallUI();
  }

  // Init
  initTheme();
  populateSelects();
  bindEvents();
  renderAll();

  // Smooth Splash Dismiss
  const splash = document.getElementById('appSplash');
  if (splash) {
    requestAnimationFrame(() => {
      setTimeout(() => splash.classList.add('fade-out'), 180);
    });
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
