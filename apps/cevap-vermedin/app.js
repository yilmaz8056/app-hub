// State
let friends = JSON.parse(localStorage.getItem('cv_friends')) || [];
let activeFriendId = null; // For reminder
let levelChartInstance = null;
let timeChartInstance = null;

// Firebase Configuration (PLACEHOLDER - User must fill these)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

let db = null;
let currentUser = null;

if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        
        firebase.auth().onAuthStateChanged(user => {
            currentUser = user;
            if (user) {
                showToast("Bulut hesabına giriş yapıldı!");
                syncFromCloud();
            }
        });
    } catch(e) {
        console.error("Firebase Init Error:", e);
    }
}

// Service Worker Registration (PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => {
            console.log('SW registration failed: ', err);
        });
    });
}

// Request Notification Permission
if ("Notification" in window) {
    Notification.requestPermission();
}

// Initialize icons
feather.replace();

// Elements
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;
const tabBtns = document.querySelectorAll('.app-header .tab-btn');
const views = document.querySelectorAll('.view-section');
const friendsGrid = document.getElementById('friendsGrid');
const emptyState = document.getElementById('emptyState');
const addModal = document.getElementById('addModal');
const reminderModal = document.getElementById('reminderModal');
const addFriendForm = document.getElementById('addFriendForm');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const customMsgText = document.getElementById('customMsgText');

// Theme Management
const savedTheme = localStorage.getItem('cv_theme');
if (savedTheme === 'light') {
    html.classList.remove('dark');
    themeToggle.innerHTML = '<i data-feather="moon"></i>';
    feather.replace();
}

themeToggle.addEventListener('click', () => {
    html.classList.toggle('dark');
    const isDark = html.classList.contains('dark');
    localStorage.setItem('cv_theme', isDark ? 'dark' : 'light');
    themeToggle.innerHTML = isDark ? '<i data-feather="sun"></i>' : '<i data-feather="moon"></i>';
    feather.replace();
});

// Tab Navigation
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const targetId = btn.getAttribute('data-target');
        views.forEach(view => {
            view.classList.remove('active');
            if (view.id === targetId) {
                view.classList.add('active');
            }
        });
        
        if (targetId === 'statistics') {
            updateStatistics();
        }
    });
});

// Modal Management
document.getElementById('addFriendBtn').addEventListener('click', () => {
    document.getElementById('editFriendId').value = '';
    addFriendForm.reset();
    openModal('addModal');
});

document.querySelectorAll('.close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        closeModal(btn.getAttribute('data-modal'));
    });
});

function openModal(id) {
    document.getElementById(id).classList.add('active');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

// Add / Edit Friend
addFriendForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editFriendId').value;
    const name = document.getElementById('friendName').value;
    const avatar = document.getElementById('friendAvatar').value || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
    const date = document.getElementById('lastMessageDate').value;
    const time = document.getElementById('lastMessageTime').value;
    const note = document.getElementById('friendNote').value;
    
    const datetimeStr = `${date}T${time}`;
    const messageDate = new Date(datetimeStr);
    
    if (messageDate > new Date()) {
        showToast('Tarih gelecekte olamaz!');
        return;
    }
    
    const friendObj = {
        id: id || Date.now().toString(),
        name,
        avatar,
        lastMessageAt: messageDate.toISOString(),
        note,
        createdAt: new Date().toISOString()
    };
    
    if (id) {
        friends = friends.map(f => f.id === id ? friendObj : f);
        showToast('Arkadaş güncellendi!');
    } else {
        friends.push(friendObj);
        showToast('Arkadaş eklendi!');
    }
    
    saveFriends();
    closeModal('addModal');
    renderFriends();
});

function deleteFriend(id) {
    if (confirm('Bu arkadaşı silmek istediğine emin misin?')) {
        friends = friends.filter(f => f.id !== id);
        saveFriends();
        renderFriends();
        showToast('Silindi');
    }
}

function editFriend(id) {
    const friend = friends.find(f => f.id === id);
    if (friend) {
        document.getElementById('editFriendId').value = friend.id;
        document.getElementById('friendName').value = friend.name;
        document.getElementById('friendAvatar').value = friend.avatar;
        
        const dateObj = new Date(friend.lastMessageAt);
        document.getElementById('lastMessageDate').value = dateObj.toISOString().split('T')[0];
        document.getElementById('lastMessageTime').value = dateObj.toTimeString().substring(0, 5);
        document.getElementById('friendNote').value = friend.note || '';
        
        openModal('addModal');
    }
}

function saveFriends() {
    localStorage.setItem('cv_friends', JSON.stringify(friends));
    
    // Cloud Sync if logged in
    if (currentUser && db) {
        db.collection("users").doc(currentUser.uid).set({
            friends: friends
        }).catch(err => console.error("Cloud Sync Error:", err));
    }
}

function syncFromCloud() {
    if (currentUser && db) {
        db.collection("users").doc(currentUser.uid).get().then(doc => {
            if (doc.exists) {
                friends = doc.data().friends || [];
                saveFriends();
                renderFriends();
            }
        });
    }
}

// Cloud Login Button
document.getElementById('cloudBtn').addEventListener('click', () => {
    if (firebaseConfig.apiKey === "YOUR_API_KEY") {
        showToast("Lütfen app.js içerisine Firebase bilgilerinizi girin.");
        return;
    }
    
    if (currentUser) {
        firebase.auth().signOut().then(() => {
            currentUser = null;
            showToast("Çıkış yapıldı.");
        });
    } else {
        const provider = new firebase.auth.GoogleAuthProvider();
        firebase.auth().signInWithPopup(provider).catch(err => {
            console.error("Auth Error", err);
            showToast("Giriş başarısız oldu.");
        });
    }
});

// Ghosting Logic
function getGhostingData(messageDateStr) {
    const messageDate = new Date(messageDateStr);
    const now = new Date();
    const diffMs = now - messageDate;
    const diffHours = diffMs / (1000 * 60 * 60);
    const diffDays = diffHours / 24;
    
    let levelStr = "";
    let statusClass = "";
    let levelScore = 0;
    
    if (diffHours < 3) {
        levelStr = "Masum 😇";
        statusClass = "innocent";
        levelScore = 1;
    } else if (diffHours < 12) {
        levelStr = "Şüpheli 👀";
        statusClass = "";
        levelScore = 2;
    } else if (diffHours < 24) {
        levelStr = "Cevap bekliyoruz...";
        statusClass = "";
        levelScore = 3;
    } else if (diffDays < 3) {
        levelStr = "Ghosting başladı 👻";
        statusClass = "danger";
        levelScore = 4;
    } else if (diffDays < 7) {
        levelStr = "Profesyonel ghoster 🫥";
        statusClass = "danger";
        levelScore = 5;
    } else {
        levelStr = "Arkeolojik keşif gerekiyor 🏺";
        statusClass = "danger";
        levelScore = 6;
    }
    
    return { levelStr, statusClass, levelScore, diffMs };
}

function formatTimeDiff(diffMs) {
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;
    
    let parts = [];
    if (days > 0) parts.push(`${days}g`);
    if (hours > 0) parts.push(`${hours}s`);
    parts.push(`${minutes}dk`);
    
    return parts.join(' ');
}

// Rendering
function renderFriends() {
    let filtered = [...friends];
    
    // Search
    const q = searchInput.value.toLowerCase();
    if (q) {
        filtered = filtered.filter(f => f.name.toLowerCase().includes(q));
    }
    
    // Sort / Filter
    const filterVal = filterSelect.value;
    
    filtered.forEach(f => {
        const data = getGhostingData(f.lastMessageAt);
        f._levelScore = data.levelScore;
        f._diffMs = data.diffMs;
    });
    
    if (filterVal === 'longest') {
        filtered.sort((a, b) => b._diffMs - a._diffMs);
    } else if (filterVal === 'newest') {
        filtered.sort((a, b) => a._diffMs - b._diffMs);
    } else if (filterVal === 'level') {
        filtered.sort((a, b) => b._levelScore - a._levelScore);
    } else {
        // Default: Longest wait first
        filtered.sort((a, b) => b._diffMs - a._diffMs);
    }
    
    if (filtered.length === 0) {
        friendsGrid.innerHTML = '';
        if (friends.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
            friendsGrid.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-secondary);">Aramaya uygun sonuç bulunamadı.</p>';
        }
        return;
    }
    
    emptyState.classList.add('hidden');
    friendsGrid.innerHTML = '';
    
    filtered.forEach(friend => {
        const data = getGhostingData(friend.lastMessageAt);
        const timeStr = formatTimeDiff(data.diffMs);
        
        const card = document.createElement('div');
        card.className = 'friend-card glass';
        card.innerHTML = `
            <div class="card-header">
                <div class="user-info">
                    <img src="${friend.avatar}" alt="${friend.name}" class="avatar" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(friend.name)}'">
                    <div class="user-details">
                        <h3>${friend.name}</h3>
                        <span class="status-badge ${data.statusClass}">Cevap bekleniyor</span>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="action-icon edit-btn" data-id="${friend.id}" title="Düzenle"><i data-feather="edit-2"></i></button>
                    <button class="action-icon delete delete-btn" data-id="${friend.id}" title="Sil"><i data-feather="trash-2"></i></button>
                </div>
            </div>
            
            <div class="time-container">
                <p>Geçen Süre:</p>
                <div class="real-time time-display" data-date="${friend.lastMessageAt}">${timeStr}</div>
                <div class="ghosting-score">${data.levelStr}</div>
            </div>
            
            ${friend.note ? `<p style="font-size: 0.8rem; color: var(--text-secondary); text-align: center; margin-top: -0.5rem; font-style: italic;">"${friend.note}"</p>` : ''}
            
            <button class="remind-btn action-remind" data-id="${friend.id}">
                <i data-feather="bell"></i> Hatırlat
            </button>
        `;
        friendsGrid.appendChild(card);
    });
    
    feather.replace();
    
    // Attach events
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => deleteFriend(e.currentTarget.getAttribute('data-id')));
    });
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => editFriend(e.currentTarget.getAttribute('data-id')));
    });
    document.querySelectorAll('.action-remind').forEach(btn => {
        btn.addEventListener('click', (e) => openReminderModal(e.currentTarget.getAttribute('data-id')));
    });
}

searchInput.addEventListener('input', renderFriends);
filterSelect.addEventListener('change', renderFriends);

// Realtime Updates & Notifications
setInterval(() => {
    document.querySelectorAll('.time-display').forEach(el => {
        const dateStr = el.getAttribute('data-date');
        const diffMs = new Date() - new Date(dateStr);
        el.innerText = formatTimeDiff(diffMs);
    });
    
    // Check for push notifications (e.g., passing 24 hours)
    friends.forEach(f => {
        const diffMs = new Date() - new Date(f.lastMessageAt);
        const hours = diffMs / (1000 * 60 * 60);
        // If it just crossed 24 hours (between 24.0 and 24.016 hours roughly 1 min window)
        if (hours >= 24 && hours < 24.017) {
            if (Notification.permission === "granted") {
                new Notification("Profesyonel Ghoster Uyarısı 🚨", {
                    body: `${f.name} sana tam 24 saattir cevap vermiyor! Hemen bir ultimatom yolla!`,
                    icon: "https://cdn-icons-png.flaticon.com/512/3249/3249935.png"
                });
            }
        }
    });
}, 60000); // update every minute

// Reminder System & Tabs
const reminderTabs = document.querySelectorAll('.reminder-tabs .tab-btn');
const reminderTabContents = document.querySelectorAll('.reminder-tab');
const commonActionsArea = document.getElementById('commonActionsArea');

reminderTabs.forEach(btn => {
    btn.addEventListener('click', () => {
        reminderTabs.forEach(b => b.classList.remove('active'));
        reminderTabContents.forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
        
        // Hide common actions for Invoice and Ultimatum
        if (targetId === 'tab-invoice' || targetId === 'tab-ultimatum') {
            commonActionsArea.style.display = 'none';
        } else {
            commonActionsArea.style.display = 'block';
        }
    });
});

document.querySelectorAll('.msg-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.msg-btn').forEach(b => b.classList.remove('selected'));
        e.target.classList.add('selected');
        customMsgText.value = e.target.innerText;
    });
});

// Panic Button Logic
document.getElementById('generatePanicBtn').addEventListener('click', () => {
    const panicText = "🚨 ACİL! ÇOK ÖNEMLİ! LÜTFEN HEMEN BAK! 🚨\n\n\n\nŞaka şaka, sadece aylardır cevap vermeni bekliyorum. 🙃";
    customMsgText.value = panicText;
});

function openReminderModal(id) {
    activeFriendId = id;
    const friend = friends.find(f => f.id === id);
    if (!friend) return;
    
    // Reset Tabs
    reminderTabs[0].click();
    document.querySelectorAll('.msg-btn').forEach(b => b.classList.remove('selected'));
    customMsgText.value = '';
    
    // Prepare Invoice Data
    const data = getGhostingData(friend.lastMessageAt);
    const totalHours = Math.max(1, Math.floor(data.diffMs / (1000 * 60 * 60)));
    const totalAmount = totalHours * 10; // 10 TL per hour
    
    document.getElementById('invName').innerText = friend.name;
    document.getElementById('invTime').innerText = `${totalHours} saat`;
    document.getElementById('invAmount').innerText = totalAmount;
    document.getElementById('invNo').innerText = Math.floor(Math.random() * 90000) + 10000;
    
    // Prepare Ultimatum Link
    const baseUrl = window.location.href.split('index.html')[0].replace(/\/$/, "");
    document.getElementById('ultimatumLink').value = `${baseUrl}/ultimatum.html?user=${encodeURIComponent(friend.name)}`;
    
    openModal('reminderModal');
}

function getSelectedMessage() {
    return customMsgText.value.trim() || "Cevap vermedin?";
}

// Fallback clipboard function for file:/// protocol
function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => copyFallback(text, successMsg));
    } else {
        copyFallback(text, successMsg);
    }
}

function copyFallback(text, successMsg) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        showToast(successMsg);
    } catch (err) {
        showToast('Kopyalama başarısız oldu.');
    }
    document.body.removeChild(textArea);
}

document.getElementById('copyMsgBtn').addEventListener('click', () => {
    copyToClipboard(getSelectedMessage(), 'Kopyalandı!');
});

document.getElementById('waMsgBtn').addEventListener('click', () => {
    const text = encodeURIComponent(getSelectedMessage());
    window.open(`https://wa.me/?text=${text}`, '_blank');
});

document.getElementById('xMsgBtn').addEventListener('click', () => {
    const friend = friends.find(f => f.id === activeFriendId);
    const name = friend ? friend.name : 'Arkadaşım';
    
    let text = getSelectedMessage();
    // If it's a generic text, make it a public shaming text
    if (!customMsgText.value.trim()) {
        const data = getGhostingData(friend.lastMessageAt);
        const days = Math.max(1, Math.floor(data.diffMs / (1000 * 60 * 60 * 24)));
        text = `Bugün ${name} beni ghostlayalı tam ${days} gün oldu. Eğer bu tweet 10 like alırsa polise kayıp ilanında bulunacağım. 👻🚨`;
    }
    
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
});

// Ultimatum Copy
document.getElementById('copyUltimatumBtn').addEventListener('click', () => {
    const link = document.getElementById('ultimatumLink').value;
    copyToClipboard(link, 'Link kopyalandı! Şimdi ona gönderin.');
});

// Download Invoice as Image
document.getElementById('downloadInvoiceBtn').addEventListener('click', () => {
    const invoiceEl = document.getElementById('fakeInvoice');
    html2canvas(invoiceEl).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = imgData;
        a.download = "bekletme_faturasi.png";
        a.click();
        showToast('Fatura indirildi!');
    });
});

// Toast
function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Statistics
function updateStatistics() {
    document.getElementById('statTotalFriends').innerText = friends.length;
    document.getElementById('statWaitingCount').innerText = friends.length;
    
    if (friends.length === 0) {
        document.getElementById('statAvgTime').innerText = "0dk";
        document.getElementById('statTotalTime').innerText = "0dk";
        document.getElementById('statLongestWait').innerText = "-";
        return;
    }
    
    let totalMs = 0;
    let maxMs = 0;
    let maxName = "-";
    
    friends.forEach(f => {
        const diffMs = new Date() - new Date(f.lastMessageAt);
        totalMs += diffMs;
        if (diffMs > maxMs) {
            maxMs = diffMs;
            maxName = f.name;
        }
    });
    
    const avgMs = totalMs / friends.length;
    
    document.getElementById('statAvgTime').innerText = formatTimeDiff(avgMs);
    document.getElementById('statTotalTime').innerText = formatTimeDiff(totalMs);
    document.getElementById('statLongestWait').innerText = `${maxName} (${formatTimeDiff(maxMs)})`;
    
    renderCharts();
}

// Chart.js Rendering
function renderCharts() {
    if (friends.length === 0) return;
    
    const levels = { "Masum 😇": 0, "Şüpheli 👀": 0, "Cevap bekliyoruz...": 0, "Ghosting başladı 👻": 0, "Profesyonel ghoster 🫥": 0, "Arkeolojik keşif gerekiyor 🏺": 0 };
    const times = [];
    const labels = [];
    
    friends.forEach(f => {
        const data = getGhostingData(f.lastMessageAt);
        if (levels[data.levelStr] !== undefined) {
            levels[data.levelStr]++;
        }
        
        const hours = data.diffMs / (1000 * 60 * 60);
        times.push(Math.round(hours * 10) / 10);
        labels.push(f.name);
    });
    
    // Level Chart
    const ctxLevel = document.getElementById('levelChart');
    if (ctxLevel) {
        if (levelChartInstance) levelChartInstance.destroy();
        levelChartInstance = new Chart(ctxLevel, {
            type: 'doughnut',
            data: {
                labels: Object.keys(levels).filter(k => levels[k] > 0),
                datasets: [{
                    data: Object.values(levels).filter(v => v > 0),
                    backgroundColor: ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#000000']
                }]
            },
            options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: html.classList.contains('dark') ? '#fff' : '#000' } } } }
        });
    }
    
    // Time Chart
    const ctxTime = document.getElementById('timeChart');
    if (ctxTime) {
        if (timeChartInstance) timeChartInstance.destroy();
        timeChartInstance = new Chart(ctxTime, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Bekleme Süresi (Saat)',
                    data: times,
                    backgroundColor: '#8b5cf6',
                    borderRadius: 5
                }]
            },
            options: { responsive: true, scales: { y: { beginAtZero: true, ticks: { color: html.classList.contains('dark') ? '#fff' : '#000' } }, x: { ticks: { color: html.classList.contains('dark') ? '#fff' : '#000' } } }, plugins: { legend: { display: false } } }
        });
    }
}

// Ghosting Wrapped Modal
document.getElementById('openWrappedBtn').addEventListener('click', () => {
    if (friends.length === 0) {
        showToast("Önce arkadaş eklemelisin!");
        return;
    }
    
    let totalMs = 0;
    let maxMs = 0;
    let maxName = "Kimse";
    
    friends.forEach(f => {
        const diffMs = new Date() - new Date(f.lastMessageAt);
        totalMs += diffMs;
        if (diffMs > maxMs) {
            maxMs = diffMs;
            maxName = f.name;
        }
    });
    
    const totalHours = Math.floor(totalMs / (1000 * 60 * 60));
    
    document.getElementById('wrapTotalHours').innerText = `${totalHours} Saat`;
    document.getElementById('wrapTopGhoster').innerText = maxName;
    document.getElementById('wrapVictims').innerText = `${friends.length} Arkadaş`;
    
    openModal('wrappedModal');
});

document.getElementById('downloadWrappedBtn').addEventListener('click', () => {
    const cardEl = document.getElementById('wrappedCard');
    html2canvas(cardEl, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = imgData;
        a.download = "ghosting_wrapped_2026.png";
        a.click();
        showToast('Wrapped hikayesi indirildi!');
    });
});

// Initial Render
renderFriends();

// Add some demo users if empty for the first time
if (friends.length === 0 && !localStorage.getItem('cv_initialized')) {
    const now = new Date();
    
    const d1 = new Date(now.getTime() - (2 * 60 * 60 * 1000)); // 2 hours
    const d2 = new Date(now.getTime() - (25 * 60 * 60 * 1000)); // 25 hours
    const d3 = new Date(now.getTime() - (8 * 24 * 60 * 60 * 1000)); // 8 days
    
    friends = [
        { id: "1", name: "Ayşe", avatar: "https://ui-avatars.com/api/?name=Ayse&background=random", lastMessageAt: d1.toISOString(), note: "Film saatini sordum", createdAt: now.toISOString() },
        { id: "2", name: "Burak", avatar: "https://ui-avatars.com/api/?name=Burak&background=random", lastMessageAt: d2.toISOString(), note: "", createdAt: now.toISOString() },
        { id: "3", name: "Cem", avatar: "https://ui-avatars.com/api/?name=Cem&background=random", lastMessageAt: d3.toISOString(), note: "Borcunu öde 😅", createdAt: now.toISOString() }
    ];
    saveFriends();
    localStorage.setItem('cv_initialized', 'true');
    renderFriends();
}
