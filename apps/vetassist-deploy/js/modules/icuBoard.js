/* ===================================================
   VetAssist Pro v3.0 – Hospitalization / ICU Flowsheet
   =================================================== */

const ICUBoard = {
  showDischarged: false,

  render(container) {
    const all = DB.icu.getAll();
    const list = this.showDischarged ? all : all.filter(r => r.status !== 'discharged');
    const active = all.filter(r => r.status !== 'discharged');
    const criticalCount = active.filter(r => r.status === 'kritik').length;
    const slots = DB.icu.SLOTS;

    let pendingTasks = 0;
    active.forEach(r => {
      (r.orders || []).forEach(o => {
        (o.slots || []).forEach(s => {
          if (!(o.checks && o.checks[s])) pendingTasks++;
        });
      });
    });

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-left">
          <h1 class="page-title" style="display:flex;align-items:center;gap:8px;">
            <span style="color:var(--accent);display:inline-flex;"><i data-lucide="bed-double"></i></span>
            Yatış & Yoğun Bakım (ICU) Akış Tahtası
          </h1>
          <p class="page-subtitle">24 saatlik tedavi çizelgesi, kafes durumları ve vital/ağrı takibi</p>
        </div>
        <div class="page-header-right" style="flex-wrap:wrap;">
          <button class="btn ${this.showDischarged ? 'btn-secondary' : 'btn-outline'} btn-sm" onclick="ICUBoard.toggleDischarged()">
            <i data-lucide="archive"></i>${this.showDischarged ? 'Sadece Aktifler' : 'Taburcuları Göster'}
          </button>
          <button class="btn btn-primary btn-sm" onclick="ICUBoard.showAdmitModal()">
            <i data-lucide="plus"></i>Hasta Yatışı Aç
          </button>
        </div>
      </div>

      <!-- Ward KPI Strip -->
      <div class="dashboard-grid" style="margin-bottom:var(--space-5);">
        <div class="stat-card">
          <div class="stat-card-header"><div class="stat-card-icon accent"><i data-lucide="bed-double"></i></div></div>
          <div class="stat-card-value">${active.length}</div>
          <div class="stat-card-label">Aktif Yatış</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header"><div class="stat-card-icon danger"><i data-lucide="alert-triangle"></i></div></div>
          <div class="stat-card-value" style="color:${criticalCount > 0 ? 'var(--emergency)' : 'inherit'};">${criticalCount}</div>
          <div class="stat-card-label">Kritik Gözlem</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header"><div class="stat-card-icon warning"><i data-lucide="clock"></i></div></div>
          <div class="stat-card-value">${pendingTasks}</div>
          <div class="stat-card-label">Bekleyen Uygulama</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header"><div class="stat-card-icon success"><i data-lucide="check-circle-2"></i></div></div>
          <div class="stat-card-value">${all.filter(r => r.status === 'hazir').length}</div>
          <div class="stat-card-label">Taburcu Hazır</div>
        </div>
      </div>

      ${list.length === 0 ? UI.emptyState('bed-double', 'Aktif Yatış Yok', 'Kafes/yoğun bakım takibi başlatmak için yeni bir hasta yatışı açın.', '<button class="btn btn-primary" onclick="ICUBoard.showAdmitModal()"><i data-lucide="plus"></i>Hasta Yatışı Aç</button>') : list.map(rec => this.renderWardCard(rec, slots)).join('')}
    `;
    UI.refreshIcons(container);
  },

  toggleDischarged() {
    this.showDischarged = !this.showDischarged;
    this.render(document.getElementById('page-content'));
  },

  renderWardCard(rec, slots) {
    const patient = DB.patients.getById(rec.patientId);
    const statusMap = {
      kritik: { label: 'KRİTİK', cls: 'danger' },
      stabil: { label: 'STABİL', cls: 'accent' },
      hazir: { label: 'TABURCU HAZIR', cls: 'success' },
      discharged: { label: 'TABURCU', cls: 'muted' }
    };
    const st = statusMap[rec.status] || statusMap.stabil;
    const latest = (rec.vitals || [])[0] || null;

    return `
      <div class="icu-ward-card icu-${rec.status || 'stabil'}">
        <div class="icu-ward-header">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="icu-cage-badge mono">${rec.cage || 'Kafes'}</div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:20px;">${UI.speciesEmoji(patient?.species)}</span>
                <strong style="font-size:var(--font-size-lg);cursor:pointer;" onclick="navigateTo('patient-detail',{patientId:'${rec.patientId}'})">${patient?.name || 'Bilinmeyen Hasta'}</strong>
                <span class="badge-tag ${st.cls}">${st.label}</span>
              </div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
                ${patient?.species || ''} · ${patient?.weight || '—'} kg · <strong>${rec.diagnosis || '—'}</strong>
              </div>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${rec.fluidPlan ? `<span class="badge-tag info mono"><i data-lucide="droplets"></i>${rec.fluidPlan}</span>` : ''}
            <select class="filter-select" style="padding:0.35rem 0.6rem;font-size:11px;" onchange="ICUBoard.changeStatus('${rec.id}', this.value)">
              <option value="kritik" ${rec.status === 'kritik' ? 'selected' : ''}>Kritik</option>
              <option value="stabil" ${rec.status === 'stabil' ? 'selected' : ''}>Stabil</option>
              <option value="hazir" ${rec.status === 'hazir' ? 'selected' : ''}>Taburcu Hazır</option>
              <option value="discharged" ${rec.status === 'discharged' ? 'selected' : ''}>Taburcu Edildi</option>
            </select>
            <button class="btn btn-outline btn-sm" onclick="ICUBoard.showVitalModal('${rec.id}')"><i data-lucide="activity"></i>Vital</button>
            <button class="btn btn-outline btn-sm" onclick="ICUBoard.showAddOrderModal('${rec.id}')"><i data-lucide="plus"></i>Emir</button>
            <button class="btn btn-ghost btn-sm" onclick="ICUBoard.printSheet('${rec.id}')" title="Kafes Çizelgesi Yazdır"><i data-lucide="printer"></i></button>
          </div>
        </div>

        <!-- Latest Vitals Strip -->
        <div class="icu-vitals-strip">
          ${latest ? `
            <span class="icu-v-pill mono"><strong>Son:</strong> ${latest.time}</span>
            <span class="icu-v-pill mono"><strong>Ateş:</strong> ${latest.temp || '—'}°C</span>
            <span class="icu-v-pill mono"><strong>KTA:</strong> ${latest.hr || '—'}</span>
            <span class="icu-v-pill mono"><strong>SS:</strong> ${latest.rr || '—'}</span>
            <span class="icu-v-pill mono"><strong>CRT:</strong> ${latest.crt || '—'}</span>
            <span class="icu-v-pill mono ${Number(latest.pain) >= 5 ? 'warn' : ''}"><strong>Ağrı:</strong> ${latest.pain ?? 0}/10</span>
            ${latest.note ? `<span style="font-size:11px;color:var(--text-secondary);">· ${latest.note}</span>` : ''}
          ` : `<span style="font-size:12px;color:var(--text-muted);">Henüz vital kaydı yok.</span>`}
        </div>

        <!-- 24-Hour Treatment Flowsheet -->
        <div class="crash-table-wrap">
          <table class="icu-flow-table">
            <thead>
              <tr>
                <th style="min-width:220px;text-align:left;">Tedavi / İzlem Emri</th>
                ${slots.map(s => `<th class="mono">${s}</th>`).join('')}
                <th style="width:40px;"></th>
              </tr>
            </thead>
            <tbody>
              ${(rec.orders || []).length === 0 ? `<tr><td colspan="${slots.length + 2}" style="text-align:center;color:var(--text-muted);padding:16px;">Henüz tedavi emri eklenmedi.</td></tr>` : rec.orders.map(o => `
                <tr>
                  <td style="text-align:left;font-weight:600;color:var(--text-primary);">${o.label}</td>
                  ${slots.map(s => {
                    const scheduled = (o.slots || []).includes(s);
                    const done = o.checks && o.checks[s];
                    if (!scheduled) return `<td class="icu-slot-na">—</td>`;
                    return `
                      <td>
                        <button type="button" class="icu-slot-btn ${done ? 'done' : 'pending'}" onclick="ICUBoard.toggleSlot('${rec.id}', '${o.id}', '${s}')" title="${done ? `Uygulandı: ${done.doneAt} (${done.by})` : 'Uygulandı olarak işaretle'}">
                          ${done ? `<span>✓</span><small class="mono">${done.doneAt}</small>` : `<span>Planlı</span>`}
                        </button>
                      </td>
                    `;
                  }).join('')}
                  <td><button class="btn btn-ghost btn-sm" style="color:var(--danger);padding:4px;" onclick="ICUBoard.removeOrder('${rec.id}', '${o.id}')"><i data-lucide="x"></i></button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${rec.notes ? `<div style="padding:10px 16px;font-size:12px;color:var(--text-secondary);background:var(--surface);border-top:1px solid var(--border-light);"><strong>Not:</strong> ${rec.notes}</div>` : ''}
      </div>
    `;
  },

  toggleSlot(icuId, orderId, slot) {
    const user = DB.users.getCurrentUser();
    const initials = (user?.name || 'VH').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    DB.icu.toggleTreatment(icuId, orderId, slot, initials);
    if (typeof PWA !== 'undefined') PWA.haptic('success');
    UI.showToast(`Saat ${slot} güncellendi`, 'success', 1400);
    this.render(document.getElementById('page-content'));
  },

  changeStatus(icuId, status) {
    const rec = DB.icu.getById(icuId);
    if (!rec) return;
    rec.status = status;
    DB.icu.save(rec);
    if (typeof App !== 'undefined') App.updateMobileICUBadge();
    UI.showToast(status === 'discharged' ? 'Hasta taburcu edildi' : 'Durum güncellendi', 'success');
    this.render(document.getElementById('page-content'));
  },

  removeOrder(icuId, orderId) {
    const rec = DB.icu.getById(icuId);
    if (!rec) return;
    rec.orders = (rec.orders || []).filter(o => o.id !== orderId);
    DB.icu.save(rec);
    this.render(document.getElementById('page-content'));
  },

  showAdmitModal() {
    const patients = DB.patients.getAll();
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-row">
          <div class="form-group"><label>Hasta *</label>
            <select id="icu-patient" required>
              <option value="">Seçin</option>
              ${patients.map(p => `<option value="${p.id}">${UI.speciesEmoji(p.species)} ${p.name} (${p.species}, ${p.weight || '—'} kg)</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Kafes / Ünite *</label><input type="text" id="icu-cage" placeholder="Kafes #2" value="Kafes #2" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Durum</label>
            <select id="icu-status"><option value="stabil">Stabil</option><option value="kritik">Kritik</option><option value="hazir">Taburcu Hazır</option></select>
          </div>
          <div class="form-group"><label>Sıvı Planı</label><input type="text" id="icu-fluid" placeholder="Ringer Laktat · 40 mL/saat" /></div>
        </div>
        <div class="form-group"><label>Yatış Tanısı / Nedeni *</label><input type="text" id="icu-diag" placeholder="Örn: Post-op gözlem, pankreatit..." /></div>
        <div class="form-group"><label>Not</label><input type="text" id="icu-notes" placeholder="Özel gözlem talimatı..." /></div>
      </form>
    `;
    UI.openModal('Yeni Hasta Yatışı (ICU)', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="ICUBoard.saveAdmit()"><i data-lucide="save"></i>Yatış Aç</button>
    `);
  },

  saveAdmit() {
    const patientId = document.getElementById('icu-patient')?.value;
    const diagnosis = document.getElementById('icu-diag')?.value.trim();
    if (!patientId || !diagnosis) { UI.showToast('Hasta ve tanı zorunludur', 'error'); return; }
    DB.icu.save({
      id: DB.generateId(), patientId,
      cage: document.getElementById('icu-cage')?.value.trim() || 'Kafes',
      status: document.getElementById('icu-status')?.value || 'stabil',
      fluidPlan: document.getElementById('icu-fluid')?.value.trim() || '',
      diagnosis,
      notes: document.getElementById('icu-notes')?.value.trim() || '',
      admittedAt: new Date().toISOString(),
      orders: [
        { id: DB.generateId(), label: 'Vital & Sıvı Akış Kontrolü', slots: ['08:00', '12:00', '16:00', '20:00', '00:00', '04:00'], checks: {} }
      ],
      vitals: []
    });
    UI.closeModal();
    if (typeof App !== 'undefined') App.updateMobileICUBadge();
    UI.showToast('Hasta yatışı açıldı', 'success');
    this.render(document.getElementById('page-content'));
  },

  showAddOrderModal(icuId) {
    const slots = DB.icu.SLOTS;
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div class="form-group"><label>Tedavi / İzlem Emri *</label><input type="text" id="ord-label" placeholder="Örn: Maropitant 1 mg/kg IV" /></div>
        <div class="form-group">
          <label>Uygulama Saatleri</label>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px;">
            ${slots.map(s => `
              <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid var(--border);border-radius:var(--radius-sm);cursor:pointer;font-size:12px;">
                <input type="checkbox" class="ord-slot-cb" value="${s}" ${s === '08:00' || s === '20:00' ? 'checked' : ''} style="accent-color:var(--accent);" />
                <span class="mono">${s}</span>
              </label>
            `).join('')}
          </div>
        </div>
      </form>
    `;
    UI.openModal('Tedavi Emri Ekle', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="ICUBoard.saveOrder('${icuId}')"><i data-lucide="plus"></i>Ekle</button>
    `);
  },

  saveOrder(icuId) {
    const label = document.getElementById('ord-label')?.value.trim();
    const slots = [...document.querySelectorAll('.ord-slot-cb:checked')].map(el => el.value);
    if (!label || slots.length === 0) { UI.showToast('Emir ve en az bir saat seçin', 'error'); return; }
    const rec = DB.icu.getById(icuId);
    if (!rec) return;
    rec.orders = rec.orders || [];
    rec.orders.push({ id: DB.generateId(), label, slots, checks: {} });
    DB.icu.save(rec);
    UI.closeModal();
    UI.showToast('Tedavi emri eklendi', 'success');
    this.render(document.getElementById('page-content'));
  },

  showVitalModal(icuId) {
    const body = `
      <form style="display:flex;flex-direction:column;gap:var(--space-4);">
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
          <div class="form-group"><label>Ateş (°C)</label><input type="number" step="0.1" id="iv-temp" placeholder="38.5" class="mono" /></div>
          <div class="form-group"><label>KTA (at/dk)</label><input type="number" id="iv-hr" placeholder="95" class="mono" /></div>
          <div class="form-group"><label>SS (/dk)</label><input type="number" id="iv-rr" placeholder="24" class="mono" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>CRT</label><select id="iv-crt"><option>&lt;2 sn</option><option>2 sn</option><option>2–3 sn</option><option>&gt;3 sn</option></select></div>
          <div class="form-group"><label>Ağrı Skoru (0–10)</label><input type="number" min="0" max="10" value="1" id="iv-pain" class="mono" /></div>
        </div>
        <div class="form-group"><label>Gözlem Notu</label><input type="text" id="iv-note" placeholder="Örn: Sakin, idrar çıkışı iyi" /></div>
      </form>
    `;
    UI.openModal('Vital & Ağrı Kaydet', body, `
      <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="ICUBoard.saveVital('${icuId}')"><i data-lucide="save"></i>Kaydet</button>
    `);
  },

  saveVital(icuId) {
    DB.icu.addVital(icuId, {
      temp: document.getElementById('iv-temp')?.value || '',
      hr: document.getElementById('iv-hr')?.value || '',
      rr: document.getElementById('iv-rr')?.value || '',
      crt: document.getElementById('iv-crt')?.value || '<2 sn',
      pain: parseInt(document.getElementById('iv-pain')?.value || '0', 10),
      note: document.getElementById('iv-note')?.value.trim() || ''
    });
    UI.closeModal();
    UI.showToast('Vital kaydı eklendi', 'success');
    this.render(document.getElementById('page-content'));
  },

  printSheet(icuId) {
    const rec = DB.icu.getById(icuId);
    if (!rec) return;
    const p = DB.patients.getById(rec.patientId);
    const clinic = DB.clinic.get();
    const slots = DB.icu.SLOTS;
    const win = window.open('', '_blank');
    if (!win) { UI.showToast('Açılır pencere engellendi', 'warning'); return; }
    win.document.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/><title>ICU Çizelgesi - ${p?.name || ''}</title>
      <style>body{font-family:Arial,sans-serif;padding:28px;color:#111}h1{margin:0;color:#1a3a5c;font-size:20px}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:12px}th,td{border:1px solid #999;padding:8px;text-align:center}th{background:#eef2f7}@media print{.no-print{display:none}}</style></head><body>
      <h1>${clinic.name} — 24 Saatlik Yatış / ICU Çizelgesi</h1>
      <p><strong>Kafes:</strong> ${rec.cage} | <strong>Hasta:</strong> ${p?.name || '—'} (${p?.species || ''}, ${p?.weight || '—'} kg) | <strong>Tanı:</strong> ${rec.diagnosis} | <strong>Sıvı:</strong> ${rec.fluidPlan || '—'}</p>
      <table><thead><tr><th style="text-align:left;">Tedavi / İzlem Emri</th>${slots.map(s => `<th>${s}</th>`).join('')}</tr></thead>
      <tbody>${(rec.orders || []).map(o => `<tr><td style="text-align:left;"><strong>${o.label}</strong></td>${slots.map(s => {
        if (!(o.slots || []).includes(s)) return '<td>—</td>';
        const d = o.checks && o.checks[s];
        return `<td>${d ? `✓ ${d.doneAt}<br><small>${d.by}</small>` : '☐'}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table>
      <p style="margin-top:18px;"><strong>Not:</strong> ${rec.notes || '—'}</p>
      <button class="no-print" onclick="window.print()" style="margin-top:14px;padding:8px 18px;background:#0e7c7b;color:#fff;border:none;border-radius:6px;cursor:pointer;">Yazdır</button>
      </body></html>`);
    win.document.close();
  }
};
