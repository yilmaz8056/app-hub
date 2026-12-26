/* ===================================================
   VetAssist – Notes Module
   =================================================== */

const Notes = {
  render(container, params = {}) {
    const user = DB.users.getCurrentUser();
    const notes = DB.notes.getByUser(user?.id || '');
    const tags = [...new Set(notes.flatMap(n => n.tags || []))];

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Notlar</h1>
          <p class="page-subtitle">${notes.length} kayıtlı not</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="Notes.showAddModal()">
            <i data-lucide="plus"></i>Yeni Not
          </button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <i data-lucide="search"></i>
          <input type="text" id="notes-search" placeholder="Not ara..." oninput="Notes.filter(this.value)" />
        </div>
      </div>

      ${tags.length > 0 ? `
        <div class="disease-filter-chips" style="margin-bottom: var(--space-4);" id="notes-tags">
          <button class="chip active" onclick="Notes.filterTag('', this)">Tümü</button>
          ${tags.map(t => `<button class="chip" onclick="Notes.filterTag('${t}', this)">${t}</button>`).join('')}
        </div>
      ` : ''}

      <div id="notes-grid" class="notes-grid">
        ${this.renderNoteCards(notes)}
      </div>
    `;
    UI.refreshIcons(container);
  },

  renderNoteCards(notes) {
    if (notes.length === 0) {
      return UI.emptyState('notebook-pen', 'Henüz Not Yok', 'İlk notunuzu ekleyin.',
        '<button class="btn btn-primary" onclick="Notes.showAddModal()"><i data-lucide="plus"></i>Yeni Not</button>');
    }

    return notes.map(n => `
      <div class="note-card ${n.color || ''}" onclick="Notes.showDetail('${n.id}')">
        <div class="note-card-header">
          <div class="note-title">${n.title}</div>
          <button class="btn btn-ghost btn-icon btn-sm" onclick="event.stopPropagation(); Notes.deleteNote('${n.id}')" title="Sil">
            <i data-lucide="trash-2"></i>
          </button>
        </div>
        <div class="note-content">${n.content.length > 120 ? n.content.slice(0, 120) + '...' : n.content}</div>
        <div class="note-footer">
          <span class="note-date">${UI.relativeTime(n.updatedAt || n.createdAt)}</span>
          <div style="display: flex; gap: 4px; flex-wrap: wrap;">
            ${(n.tags || []).map(t => `<span class="badge-tag muted">${t}</span>`).join('')}
          </div>
        </div>
      </div>
    `).join('');
  },

  filter(query) {
    const user = DB.users.getCurrentUser();
    let notes = DB.notes.getByUser(user?.id || '');
    if (query) {
      const q = query.toLowerCase();
      notes = notes.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    }
    document.getElementById('notes-grid').innerHTML = this.renderNoteCards(notes);
    UI.refreshIcons(document.getElementById('notes-grid'));
  },

  filterTag(tag, btn) {
    document.querySelectorAll('#notes-tags .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const user = DB.users.getCurrentUser();
    let notes = DB.notes.getByUser(user?.id || '');
    if (tag) notes = notes.filter(n => n.tags?.includes(tag));
    document.getElementById('notes-grid').innerHTML = this.renderNoteCards(notes);
    UI.refreshIcons(document.getElementById('notes-grid'));
  },

  showAddModal() {
    const colors = [
      { id: '', label: 'Varsayılan' },
      { id: 'note-blue', label: 'Mavi' },
      { id: 'note-green', label: 'Yeşil' },
      { id: 'note-yellow', label: 'Sarı' },
      { id: 'note-pink', label: 'Pembe' },
      { id: 'note-purple', label: 'Mor' },
    ];

    const body = `
      <form style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div class="form-group">
          <label>Not Başlığı *</label>
          <input type="text" id="note-title" placeholder="Not başlığı..." required />
        </div>
        <div class="form-group">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <label>İçerik</label>
            <button type="button" class="btn btn-ghost btn-sm voice-btn" onclick="UI.startDictation('note-content', this)"><i data-lucide="mic"></i>Sesle Yaz</button>
          </div>
          <textarea id="note-content" rows="6" placeholder="Not içeriği..." style="width:100%; resize: vertical; padding: 0.75rem; border: 1.5px solid var(--border); border-radius: var(--radius); font-family: inherit; font-size: var(--font-size-sm); outline: none; background: var(--surface);"></textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Etiket</label>
            <input type="text" id="note-tags" placeholder="Anatomi, ilaç, klinik... (virgülle ayırın)" />
          </div>
          <div class="form-group">
            <label>Renk</label>
            <select id="note-color">
              ${colors.map(c => `<option value="${c.id}">${c.label}</option>`).join('')}
            </select>
          </div>
        </div>
      </form>
    `;
    UI.openModal('Yeni Not', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Notes.saveNote()">
        <i data-lucide="save"></i>Kaydet
      </button>
    `);
  },

  saveNote() {
    const title = document.getElementById('note-title')?.value.trim();
    const content = document.getElementById('note-content')?.value.trim();
    if (!title) { UI.showToast('Not başlığı gerekli', 'error'); return; }

    const user = DB.users.getCurrentUser();
    const tags = document.getElementById('note-tags')?.value.split(',').map(t => t.trim()).filter(Boolean) || [];

    DB.notes.save({
      id: DB.generateId(),
      userId: user?.id,
      title,
      content: content || '',
      tags,
      color: document.getElementById('note-color')?.value || '',
    });

    UI.closeModal();
    UI.showToast('Not kaydedildi', 'success');
    Notes.render(document.getElementById('page-content'));
  },

  showDetail(noteId) {
    const note = DB.notes.getById(noteId);
    if (!note) return;

    const body = `
      <div>
        <div class="form-group" style="margin-bottom: var(--space-4);">
          <label>Başlık</label>
          <input type="text" id="edit-note-title" value="${note.title}" style="width: 100%; padding: 0.75rem; border: 1.5px solid var(--border); border-radius: var(--radius); font-family: inherit; background: var(--surface);" />
        </div>
        <div class="form-group">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <label>İçerik</label>
            <button type="button" class="btn btn-ghost btn-sm voice-btn" onclick="UI.startDictation('edit-note-content', this)"><i data-lucide="mic"></i>Sesle Yaz</button>
          </div>
          <textarea id="edit-note-content" rows="8" style="width:100%; resize: vertical; padding: 0.75rem; border: 1.5px solid var(--border); border-radius: var(--radius); font-family: inherit; font-size: var(--font-size-sm); outline: none; background: var(--surface);">${note.content}</textarea>
        </div>
        <div style="margin-top: var(--space-3); font-size: 11px; color: var(--text-muted);">
          Son güncelleme: ${UI.formatDate(note.updatedAt || note.createdAt)}
          ${note.tags?.length ? ' · Etiketler: ' + note.tags.join(', ') : ''}
        </div>
      </div>
    `;
    UI.openModal(`📝 ${note.title}`, body, `
      <button class="btn btn-ghost" onclick="closeModal()">Kapat</button>
      <button class="btn btn-danger btn-sm" onclick="Notes.deleteNote('${noteId}')">
        <i data-lucide="trash-2"></i>Sil
      </button>
      <button class="btn btn-primary" onclick="Notes.updateNote('${noteId}')">
        <i data-lucide="save"></i>Kaydet
      </button>
    `);
  },

  updateNote(noteId) {
    const note = DB.notes.getById(noteId);
    if (!note) return;
    note.title = document.getElementById('edit-note-title')?.value.trim() || note.title;
    note.content = document.getElementById('edit-note-content')?.value || note.content;
    note.updatedAt = new Date().toISOString();
    DB.notes.save(note);
    UI.closeModal();
    UI.showToast('Not güncellendi', 'success');
    Notes.render(document.getElementById('page-content'));
  },

  deleteNote(noteId) {
    UI.confirm('Notu Sil', 'Bu notu silmek istediğinizden emin misiniz?', () => {
      DB.notes.delete(noteId);
      UI.showToast('Not silindi', 'success');
      UI.closeModal();
      Notes.render(document.getElementById('page-content'));
    });
  }
};

/* ===================================================
   VetAssist – Reminders Module
   =================================================== */

const Reminders = {
  render(container, params = {}) {
    const user = DB.users.getCurrentUser();
    const reminders = DB.reminders.getByUser(user?.id || '');

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title">Hatırlatıcılar</h1>
          <p class="page-subtitle">${reminders.length} hatırlatıcı</p>
        </div>
        <div class="page-header-right">
          <button class="btn btn-primary" onclick="Reminders.showAddModal()">
            <i data-lucide="plus"></i>Yeni Hatırlatıcı
          </button>
        </div>
      </div>

      <div id="reminders-list">
        ${this.renderList(reminders)}
      </div>
    `;
    UI.refreshIcons(container);
  },

  renderList(reminders) {
    if (reminders.length === 0) {
      return UI.emptyState('bell', 'Hatırlatıcı Yok', 'Aşı tarihi, kontrol, ilaç hatırlatıcı ekleyin.',
        '<button class="btn btn-primary" onclick="Reminders.showAddModal()"><i data-lucide="plus"></i>Ekle</button>');
    }

    const today = new Date();
    const past = reminders.filter(r => new Date(r.date) < today && !r.done).sort((a, b) => a.date.localeCompare(b.date));
    const upcoming = reminders.filter(r => new Date(r.date) >= today && !r.done).sort((a, b) => a.date.localeCompare(b.date));
    const done = reminders.filter(r => r.done);

    const renderSection = (title, items, icon, color) => `
      <div style="margin-bottom: var(--space-5);">
        <div style="font-size: var(--font-size-sm); font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: var(--space-3);">
          <i data-lucide="${icon}" style="width: 14px; height: 14px; display: inline-block; vertical-align: middle; margin-right: 4px; color: var(--${color});"></i>${title}
        </div>
        <div class="item-list">
          ${items.map(r => `
            <div class="list-item ${r.done ? 'opacity-50' : ''}">
              <div style="width: 40px; height: 40px; background: var(--${color}-ghost); color: var(--${color}); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <i data-lucide="${(r.type === 'vaccine' || r.type === 'vaccination') ? 'syringe' : r.type === 'appointment' ? 'calendar' : r.type === 'medication' ? 'pill' : 'bell'}"></i>
              </div>
              <div class="list-item-body">
                <div class="list-item-title">${r.message}</div>
                <div class="list-item-sub">${UI.formatDate(r.date)} ${r.patientName ? '· ' + r.patientName : ''}</div>
              </div>
              <div style="display: flex; gap: var(--space-2);">
                ${!r.done ? `<button class="btn btn-success btn-sm" onclick="Reminders.markDone('${r.id}')">
                  <i data-lucide="check"></i>Tamam
                </button>` : ''}
                <button class="btn btn-ghost btn-icon btn-sm" onclick="Reminders.deleteReminder('${r.id}')">
                  <i data-lucide="x"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    return `
      ${past.length > 0 ? renderSection(`Geçmiş (${past.length})`, past, 'alert-circle', 'danger') : ''}
      ${upcoming.length > 0 ? renderSection(`Yaklaşan (${upcoming.length})`, upcoming, 'clock', 'accent') : ''}
      ${done.length > 0 ? renderSection(`Tamamlanan (${done.length})`, done, 'check-circle', 'success') : ''}
    `;
  },

  showAddModal() {
    const patients = DB.patients.getAll();
    const body = `
      <form style="display: flex; flex-direction: column; gap: var(--space-4);">
        <div class="form-group">
          <label>Hatırlatıcı Türü</label>
          <select id="rem-type">
            <option value="general">Genel</option>
            <option value="vaccine">Aşı</option>
            <option value="appointment">Randevu</option>
            <option value="medication">İlaç Hatırlatıcı</option>
            <option value="control">Kontrol</option>
          </select>
        </div>
        <div class="form-group">
          <label>Mesaj *</label>
          <input type="text" id="rem-message" placeholder="Hatırlatıcı açıklaması..." required />
        </div>
        <div class="form-group">
          <label>Tarih *</label>
          <input type="date" id="rem-date" required value="${new Date().toISOString().split('T')[0]}" />
        </div>
        ${patients.length > 0 ? `
          <div class="form-group">
            <label>İlgili Hasta (İsteğe bağlı)</label>
            <select id="rem-patient">
              <option value="">Hasta seçin (isteğe bağlı)</option>
              ${patients.map(p => `<option value="${p.id}">${p.name} (${p.species})</option>`).join('')}
            </select>
          </div>
        ` : ''}
      </form>
    `;
    UI.openModal('Yeni Hatırlatıcı', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="Reminders.saveReminder()">
        <i data-lucide="save"></i>Kaydet
      </button>
    `);
  },

  saveReminder() {
    const message = document.getElementById('rem-message')?.value.trim();
    const date = document.getElementById('rem-date')?.value;
    if (!message || !date) { UI.showToast('Mesaj ve tarih gerekli', 'error'); return; }

    const user = DB.users.getCurrentUser();
    const patientId = document.getElementById('rem-patient')?.value || null;
    const patient = patientId ? DB.patients.getById(patientId) : null;

    DB.reminders.save({
      id: DB.generateId(),
      userId: user?.id,
      type: document.getElementById('rem-type')?.value || 'general',
      message,
      date,
      patientId: patientId || null,
      patientName: patient?.name || null,
      done: false,
    });

    UI.closeModal();
    UI.showToast('Hatırlatıcı kaydedildi', 'success');
    UI.updateReminderBadge();
    Reminders.render(document.getElementById('page-content'));
  },

  markDone(reminderId) {
    const r = DB.reminders.getById(reminderId);
    if (!r) return;
    r.done = true;
    DB.reminders.save(r);
    UI.showToast('Tamamlandı olarak işaretlendi', 'success');
    UI.updateReminderBadge();
    Reminders.render(document.getElementById('page-content'));
  },

  deleteReminder(reminderId) {
    DB.reminders.delete(reminderId);
    UI.showToast('Hatırlatıcı silindi', 'success');
    UI.updateReminderBadge();
    Reminders.render(document.getElementById('page-content'));
  }
};
