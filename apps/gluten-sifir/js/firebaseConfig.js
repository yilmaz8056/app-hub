// Optional Firebase Configuration
// Gerçek Firebase projesi bağlamak için aşağıdaki değerleri doldurun.
const firebaseConfig = {
  apiKey: "SENIN_API_ANAHTARIN_BURAYA",
  authDomain: "proje-adi.firebaseapp.com",
  projectId: "proje-adi",
  storageBucket: "proje-adi.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

window.firebaseEnabled = false;
window.firebaseDb = null;
window.firebaseAuth = null;
window.firebaseApp = null;

(function initOptionalFirebase() {
  const isPlaceholder = !firebaseConfig.apiKey ||
    firebaseConfig.apiKey.startsWith('SENIN_') ||
    firebaseConfig.projectId === 'proje-adi';

  if (isPlaceholder || typeof firebase === 'undefined') {
    // Local-first mod aktif; konsol hatası üretmeden yerel veritabanı kullanılır.
    return;
  }

  try {
    const appInstance = firebase.initializeApp(firebaseConfig);
    window.firebaseApp = appInstance;
    window.firebaseDb = firebase.firestore();
    window.firebaseAuth = firebase.auth();
    window.firebaseEnabled = true;
  } catch (err) {
    console.warn('Firebase başlatılamadı, yerel mod kullanılıyor:', err && err.message);
    window.firebaseEnabled = false;
  }
})();
