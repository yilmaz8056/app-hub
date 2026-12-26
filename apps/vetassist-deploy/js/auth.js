/* ===================================================
   VetAssist Pro v2.0 – Authentication Module
   =================================================== */

const Auth = {
  _bound: false,

  init() {
    if (this._bound) return;
    this._bound = true;

    document.getElementById('login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.login();
    });

    document.getElementById('register-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.register();
    });
  },

  login() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    if (!email || !password) {
      this.showError(errorEl, 'Lütfen tüm alanları doldurun.');
      return;
    }

    const user = DB.users.findByEmail(email);
    if (!user || user.password !== btoa(password)) {
      this.showError(errorEl, 'E-posta veya şifre hatalı.');
      return;
    }

    DB.users.setCurrentUser(user);
    DB.initDemoData();
    App.launch(user);
  },

  register() {
    const firstName = document.getElementById('register-firstname').value.trim();
    const lastName = document.getElementById('register-lastname').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    const errorEl = document.getElementById('register-error');

    if (!firstName || !lastName || !email || !password) {
      this.showError(errorEl, 'Lütfen tüm alanları doldurun.');
      return;
    }
    if (password.length < 6) {
      this.showError(errorEl, 'Şifre en az 6 karakter olmalıdır.');
      return;
    }
    if (DB.users.findByEmail(email)) {
      this.showError(errorEl, 'Bu e-posta adresi zaten kayıtlı.');
      return;
    }

    const user = {
      id: DB.generateId(),
      name: `${firstName} ${lastName}`,
      firstName, lastName, email,
      password: btoa(password),
      role,
      preferences: { theme: 'light', notifications: true },
      createdAt: new Date().toISOString()
    };

    DB.users.save(user);
    DB.users.setCurrentUser(user);
    DB.initDemoData();
    App.launch(user);
  },

  demoLogin(role = 'vet') { showDemo(role); },

  logout() {
    DB.users.clearCurrentUser();
    App.showAuth();
    UI.showToast('Başarıyla çıkış yapıldı', 'success');
  },

  showError(el, msg) {
    el.textContent = msg;
    el.classList.remove('hidden');
    setTimeout(() => el.classList.add('hidden'), 4000);
  }
};

function selectRole(role, btn) {
  document.querySelectorAll('.role-card').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('register-role').value = role;
}

function showView(viewId) {
  document.querySelectorAll('.auth-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById(viewId)?.classList.remove('hidden');
  document.querySelectorAll('.form-error').forEach(e => e.classList.add('hidden'));
  lucide.createIcons();
}

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  btn.innerHTML = isPassword ? '<i data-lucide="eye-off"></i>' : '<i data-lucide="eye"></i>';
  lucide.createIcons();
}

function showDemo(role = 'vet') {
  const demoEmail = 'demo@vetassist.com';
  let demo = DB.users.findByEmail(demoEmail);
  if (!demo) {
    demo = {
      id: 'demo',
      name: role === 'student' ? 'Selin Yılmaz' : 'Dr. Demo Kullanıcı',
      firstName: role === 'student' ? 'Selin' : 'Demo',
      lastName: role === 'student' ? 'Yılmaz' : 'Kullanıcı',
      email: demoEmail,
      password: btoa('demo123'),
      role,
      preferences: { theme: 'light', notifications: true },
      createdAt: new Date().toISOString()
    };
    DB.users.save(demo);
  } else {
    demo = { ...demo, role };
    DB.users.save(demo);
  }
  DB.users.setCurrentUser(demo);
  DB.initDemoData();
  App.launch(demo);
}
