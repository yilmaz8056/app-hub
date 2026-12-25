/* ===================================================
   VetAssist – UI Utility Functions
   =================================================== */

const UI = {
  // Toast notifications
  showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toast-container');
    const icons = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i data-lucide="${icons[type] || 'info'}"></i><span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons({ nodes: [toast] });
    setTimeout(() => {
      toast.style.animation = 'toastIn 0.3s ease reverse';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // Modal
  openModal(title, bodyHTML, footerHTML = '', size = '') {
    const modal = document.getElementById('generic-modal');
    const box = document.getElementById('modal-box');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('modal-footer').innerHTML = footerHTML;
    box.className = `modal-box ${size}`;
    modal.classList.remove('hidden');
    lucide.createIcons({ nodes: [document.getElementById('modal-body'), document.getElementById('modal-footer')] });
  },

  closeModal() {
    document.getElementById('generic-modal').classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
    document.getElementById('modal-footer').innerHTML = '';
  },

  // Confirm dialog
  confirm(title, message, onConfirm, confirmText = 'Onayla', confirmClass = 'btn-danger') {
    const body = `<p style="color: var(--text-secondary); line-height: 1.6;">${message}</p>`;
    const footer = `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn ${confirmClass}" onclick="UI._confirmAction()">${confirmText}</button>
    `;
    this._confirmCallback = onConfirm;
    this.openModal(title, body, footer);
  },

  _confirmAction() {
    if (this._confirmCallback) {
      this._confirmCallback();
      this._confirmCallback = null;
    }
    this.closeModal();
  },

  // Loading state
  setLoading(container, loading) {
    if (loading) {
      container.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;padding:4rem;flex-direction:column;gap:1rem;">
          <div class="spinner"></div>
          <p style="color:var(--text-muted);font-size:0.85rem;">Yükleniyor...</p>
        </div>
      `;
    }
  },

  // Empty state
  emptyState(icon, title, desc, actionHTML = '') {
    return `
      <div class="empty-state">
        <div class="empty-icon"><i data-lucide="${icon}"></i></div>
        <h3 class="empty-title">${title}</h3>
        <p class="empty-desc">${desc}</p>
        ${actionHTML}
      </div>
    `;
  },

  // Format date
  formatDate(dateStr, opts = {}) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (isNaN(date)) return '—';
    return date.toLocaleDateString('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric', ...opts
    });
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (isNaN(date)) return '—';
    return date.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' })
      + ' ' + date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  },

  // Relative time
  relativeTime(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} saat önce`;
    if (days < 7) return `${days} gün önce`;
    return this.formatDate(dateStr);
  },

  // Calculate age
  calcAge(birthDate) {
    if (!birthDate) return '—';
    const birth = new Date(birthDate);
    const now = new Date();
    const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    const years = Math.floor(months / 12);
    const remMonths = months % 12;
    if (years === 0) return `${remMonths} aylık`;
    if (remMonths === 0) return `${years} yaş`;
    return `${years} yaş ${remMonths} aylık`;
  },

  // Species emoji
  speciesEmoji(species) {
    const map = {
      'Köpek': '🐕', 'Kedi': '🐈', 'At': '🐎', 'Sığır': '🐄',
      'Koyun': '🐑', 'Keçi': '🐐', 'Kanatlı': '🐓', 'Tavşan': '🐇',
      'Kuş': '🦜', 'Hamster': '🐹', 'Balık': '🐠', 'Sürüngen': '🦎',
      'Diğer': '🐾'
    };
    return map[species] || '🐾';
  },

  // Species color class
  speciesBgColor(species) {
    const map = {
      'Köpek': 'background: linear-gradient(135deg, #fef3c7, #fde68a);',
      'Kedi': 'background: linear-gradient(135deg, #ede9fe, #ddd6fe);',
      'At': 'background: linear-gradient(135deg, #d1fae5, #a7f3d0);',
      'Sığır': 'background: linear-gradient(135deg, #fee2e2, #fecaca);',
      'Koyun': 'background: linear-gradient(135deg, #e0e7ff, #c7d2fe);',
      'Keçi': 'background: linear-gradient(135deg, #fce7f3, #fbcfe8);',
    };
    return map[species] || 'background: linear-gradient(135deg, #f0f9ff, #e0f2fe);';
  },

  // Status badge
  statusBadge(status) {
    const map = {
      'open': { class: 'warning', label: 'Açık' },
      'closed': { class: 'muted', label: 'Kapalı' },
      'confirmed': { class: 'success', label: 'Onaylı' },
      'pending': { class: 'warning', label: 'Bekliyor' },
      'cancelled': { class: 'danger', label: 'İptal' },
      'completed': { class: 'success', label: 'Tamamlandı' },
    };
    const s = map[status] || { class: 'muted', label: status || '—' };
    return `<span class="badge-tag ${s.class}">${s.label}</span>`;
  },

  // Highlight search text
  highlight(text, query) {
    if (!query || !text) return text || '';
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark>$1</mark>');
  },

  // Render icons after DOM update
  refreshIcons(container) {
    if (container) {
      lucide.createIcons({ nodes: [container] });
    } else {
      lucide.createIcons();
    }
  },

  // Update reminder badge
  updateReminderBadge() {
    const user = DB.users.getCurrentUser();
    if (!user) return;
    const pending = DB.reminders.getPending(user.id);
    const badge = document.getElementById('reminder-badge');
    if (badge) {
      if (pending.length > 0) {
        badge.textContent = pending.length;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }
  },

  // Accordion toggle
  toggleAccordion(trigger) {
    const isOpen = trigger.classList.contains('open');
    const content = trigger.nextElementSibling;
    trigger.classList.toggle('open', !isOpen);
    content?.classList.toggle('open', !isOpen);
  }
};

// Global helpers
function closeModal() { UI.closeModal(); }
function openGlobalSearch() {
  navigateTo('search');
  setTimeout(() => document.getElementById('global-search-input')?.focus(), 200);
}
function closeGlobalSearch() {
  // No-op - search is a full page now
}

// Keyboard shortcut for search
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    openGlobalSearch();
  }
  if (e.key === 'Escape') {
    closeGlobalSearch();
    UI.closeModal();
  }
});
