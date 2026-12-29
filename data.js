window.APPHUB_DEFAULTS = {
  profile: {
    name: 'Kişisel App Studio',
    subtitle: 'Uygulamalarım, canlı linkler, görevler ve fikir havuzu',
    bio: 'Günlük problemleri oyunlaştırılmış, hızlı ve erişilebilir PWA uygulamalarıyla çözen kişisel üretim atölyesi.'
  },
  categories: [
    { id: 'vet', label: 'Veterinerlik & Hayvan', icon: '🐾', color: '#10b981' },
    { id: 'edu', label: 'Eğitim & Koçluk', icon: '🎓', color: '#6366f1' },
    { id: 'game', label: 'Oyun & Eğlence', icon: '🎮', color: '#f59e0b' },
    { id: 'life', label: 'Yaşam & Kişisel', icon: '✨', color: '#ec4899' },
    { id: 'auto', label: 'Otomasyon & Akıllı Ev', icon: '⚡', color: '#06b6d4' }
  ],
  statuses: [
    { id: 'live', label: 'Yayında', color: '#10b981' },
    { id: 'active', label: 'Geliştiriliyor', color: '#6366f1' },
    { id: 'done', label: 'Tamamlandı', color: '#06b6d4' },
    { id: 'proto', label: 'Prototip', color: '#f59e0b' },
    { id: 'archived', label: 'Arşiv', color: '#64748b' }
  ],
  apps: [
    {
      id: 'code-adventure',
      name: 'Code Adventure',
      folder: 'code-adventure',
      localPath: './apps/code-adventure/',
      liveUrl: '',
      repoUrl: 'https://github.com/yilmaz8056/code-adventure/releases/latest',
      icon: '🚀',
      accent: '#4f46e5',
      category: 'edu',
      status: 'live',
      pwa: true,
      favorite: true,
      createdAt: '2026-12-26',
      updatedAt: '2026-12-26',
      version: 'v1.0',
      description: '6-14 yaş arası çocuklar için 5 dünya, 25 bölüm, Scratch blok motoru, canlı Python/Dart önizleme, Bilge Baykuş AI, Bölüm Atölyesi ve Ebeveyn Paneli sunan Flutter kodlama oyunu.',
      tags: ['Flutter', 'PWA', 'APK', 'Kodlama', 'AI', 'Eğitim'],
      tasks: [
        { id: 't1', text: '5 dünya ve 25 bölüm 3 yıldızlı çözüm testleriyle tamamlandı', done: true },
        { id: 't2', text: 'Android APK (v1.0.0) derlendi ve GitHub Release olarak yayınlandı', done: true },
        { id: 't3', text: 'AppHub içine gömülerek mobil PWA olarak canlıya alındı', done: true }
      ],
      notes: [
        { date: '2026-12-26', text: 'Android APK indir: https://github.com/yilmaz8056/code-adventure/releases/download/v1.0.0/CodeAdventure-v1.0.0.apk' }
      ]
    },
    {
      id: 'kampus-patileri-3d',
      name: 'Kampüs Patileri 3D',
      folder: 'kampus-patileri-3d',
      localPath: './apps/kampus-patileri-3d/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '🐈‍⬛',
      accent: '#10b981',
      category: 'vet',
      status: 'live',
      pwa: true,
      favorite: true,
      createdAt: '2026-12-25',
      updatedAt: '2026-12-25',
      version: 'v1.0',
      description: 'Kampüs Patileri için 3D etkileşimli kedi dünyası ve deneyim uygulaması.',
      tags: ['PWA', '3D', 'BUHAY', 'Oyun'],
      tasks: [
        { id: 't1', text: '3D sahne ve PWA kurulumu tamamlandı', done: true }
      ],
      notes: [
        { date: '2026-12-25', text: 'AppHub içine gömülerek canlıya alındı.' }
      ]
    },
    {
      id: 'kampus-kedileri',
      name: 'Kampüs Patileri',
      folder: 'kampus-kedileri',
      localPath: './apps/kampus-kedileri/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '🐱',
      accent: '#10b981',
      category: 'vet',
      status: 'active',
      pwa: true,
      favorite: true,
      createdAt: '2026-12-17',
      updatedAt: '2026-12-21',
      version: 'v1.2',
      description: 'Boğaziçi (BUHAY) kampüsündeki can dostların sağlık durumlarını, besleme rehberini ve konumlarını takip eden PWA.',
      tags: ['PWA', 'BUHAY', 'Harita', 'Hayvan Sağlığı'],
      tasks: [
        { id: 't1', text: 'Kedi profilleri ve fotoğraf arşivi eklendi', done: true },
        { id: 't2', text: 'Besleme rehberi modülü eklendi', done: true },
        { id: 't3', text: 'Canlı gönüllü besleme işaretlemesi (backend) bağla', done: false }
      ],
      notes: [
        { date: '2026-12-21', text: 'Kampüs verileri ve görseller güncellendi.' }
      ]
    },
    {
      id: 'kampus-besleme-oyunu',
      name: 'Pati Şef • Besleme Oyunu',
      folder: 'kampus-besleme-oyunu',
      localPath: './apps/kampus-besleme-oyunu/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '🐟',
      accent: '#14b8a6',
      category: 'vet',
      status: 'done',
      pwa: true,
      favorite: true,
      createdAt: '2026-12-17',
      updatedAt: '2026-12-17',
      version: 'v1.0',
      description: 'Kampüs Patileri (BUHAY) ile uyumlu, yüksek etkileşimli 2D kedi besleme ve bakım oyunu.',
      tags: ['PWA', '2D Oyun', 'Canvas', 'Ses Efektli'],
      tasks: [
        { id: 't1', text: 'Ses motoru ve 2D oyun döngüsü tamamlandı', done: true },
        { id: 't2', text: 'Offline service worker desteği ekle', done: false }
      ],
      notes: [
        { date: '2026-12-17', text: 'İlk oynanabilir sürüm tamamlandı.' }
      ]
    },
    {
      id: 'kampus-patileri-3d',
      name: 'Kampüs Patileri 3D',
      folder: 'kampus-patileri-3d',
      localPath: 'http://127.0.0.1:4173/',
      liveUrl: '',
      repoUrl: '',
      icon: '🐾',
      accent: '#ff8c42',
      category: 'game',
      status: 'done',
      pwa: true,
      favorite: true,
      createdAt: '2026-12-23',
      updatedAt: '2026-12-23',
      version: 'v2.0',
      description: 'Kampüs Patileri ile tam uyumlu, gerçek kampüs kedileri ve Boğaziçi atmosferiyle 3B açık dünya kedi macerası.',
      tags: ['3D Oyun', 'Three.js', 'BUHAY', 'PBR'],
      tasks: [
        { id: 't1', text: 'Boğaziçi 3B dünya ve gerçek kampüs kedileri tamamlandı', done: true }
      ],
      notes: [
        { date: '2026-12-23', text: 'Gerçekçi grafik motoru ve kısayol entegrasyonu eklendi.' }
      ]
    },
    {
      id: 'vetassist-deploy',
      name: 'VetAssist Pro',
      folder: 'vetassist-deploy',
      localPath: './apps/vetassist-deploy/index.html',
      liveUrl: 'https://vetassist-pro-beta.vercel.app/',
      repoUrl: 'https://github.com/yilmaz8056/vetassist-pro',
      icon: '🩺',
      accent: '#0e7c7b',
      category: 'vet',
      status: 'live',
      pwa: true,
      favorite: true,
      createdAt: '2026-12-09',
      updatedAt: '2026-12-26',
      version: 'v3.5',
      description: 'Veteriner hekimler ve öğrenciler için kurulabilir mobil PWA (Android & iOS), tam ekran EKG monitörü, Wake Lock CPR, ICU akış tahtası, Web Audio kalp sesi sentezleyici, kan gazı analizörü ve ilaç etkileşim kontrolcüsü.',
      tags: ['Vercel', 'Mobil PWA', 'ICU', 'EKG', 'Klinik', 'Veterinerlik'],
      tasks: [
        { id: 't1', text: 'VetAssist Pro v3.0 (ICU, Canlı EKG, Kalp Sesleri, Kan Gazı) tamamlandı', done: true },
        { id: 't2', text: 'Offline PWA manifest, PNG ikonlar ve service worker eklendi', done: true },
        { id: 't3', text: 'Standalone GitHub deposu ve Vercel canlı yayını açıldı', done: true },
        { id: 't4', text: 'VetAssist Pro v3.5 native mobil arayüz, bottom dock, iOS kurulum rehberi ve tam ekran EKG eklendi', done: true }
      ],
      notes: [
        { date: '2026-12-26', text: 'v3.5 Native Mobile & Installable PWA sürümü yayınlandı: https://vetassist-pro-beta.vercel.app/' },
        { date: '2026-12-26', text: 'VetAssist Pro v3.0 yükseltmesi tamamlandı ve AppHub ile senkronize edildi.' }
      ]
    },
    {
      id: 'hayvan-anatomi',
      name: 'AnatomiLab 3D',
      folder: 'hayvan-anatomi',
      localPath: './apps/hayvan-anatomi/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '🦴',
      accent: '#3b82f6',
      category: 'vet',
      status: 'active',
      pwa: false,
      favorite: true,
      createdAt: '2026-11-26',
      updatedAt: '2026-12-09',
      version: 'v1.1',
      description: 'Veteriner anatomi ve klinik simülasyon stüdyosu — etkileşimli 3D öğrenme deneyimi.',
      tags: ['3D', 'Anatomi', 'Simülasyon', 'Eğitim'],
      tasks: [
        { id: 't1', text: '3D sahne ve anatomi katmanları kuruldu', done: true },
        { id: 't2', text: 'Kısa quiz / etiketleme modu ekle', done: false }
      ],
      notes: [
        { date: '2026-12-09', text: 'Zip dağıtım arşivi alındı.' }
      ]
    },
    {
      id: 'mystery-ai-studio',
      name: 'Mystery AI Studio',
      folder: 'mystery-ai-studio',
      localPath: '',
      liveUrl: '',
      repoUrl: '',
      icon: '🎬',
      accent: '#8b5cf6',
      category: 'auto',
      status: 'active',
      pwa: false,
      favorite: true,
      createdAt: '2026-11-26',
      updatedAt: '2026-11-26',
      version: 'v1.0',
      description: 'Her gün 1 Türkçe + 1 İngilizce gizem videosunu araştıran, yazan, seslendiren, kurgulayan ve YouTube\'a yükleyen otomasyon stüdyosu.',
      tags: ['AI', 'YouTube', 'FFmpeg', 'Otomasyon', 'TR+EN'],
      tasks: [
        { id: 't1', text: 'Araştırma → Senaryo → Ses → Kurgu hattı kuruldu', done: true },
        { id: 't2', text: 'Günlük zamanlayıcı ve QC raporunu izle', done: false }
      ],
      notes: [
        { date: '2026-11-26', text: 'Tam otomatik video üretim pipeline\'ı oluşturuldu.' }
      ]
    },
    {
      id: 'akilli-ev-tv',
      name: 'Salon Komuta Merkezi (TV)',
      folder: 'akilli-ev-tv',
      localPath: './apps/akilli-ev-tv/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '📺',
      accent: '#06b6d4',
      category: 'auto',
      status: 'done',
      pwa: false,
      favorite: false,
      createdAt: '2026-11-17',
      updatedAt: '2026-11-17',
      version: 'v1.0',
      description: 'Samsung UE43AU8000 (Tizen OS 6.0) televizyon için kumanda ile kontrol edilebilen tam ekran akıllı ev paneli.',
      tags: ['Tizen OS', 'Samsung TV', 'Akıllı Ev', 'Kumanda UI'],
      tasks: [
        { id: 't1', text: 'D-pad kumanda navigasyonu tamamlandı', done: true }
      ],
      notes: [
        { date: '2026-11-17', text: 'Samsung TV için tam ekran arayüz hazırlandı.' }
      ]
    },
    {
      id: 'cevap-vermedin',
      name: 'Cevap Vermedin 😶',
      folder: 'cevap-vermedin',
      localPath: './apps/cevap-vermedin/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '😶',
      accent: '#f43f5e',
      category: 'life',
      status: 'done',
      pwa: true,
      favorite: false,
      createdAt: '2026-09-12',
      updatedAt: '2026-09-12',
      version: 'v1.0',
      description: 'Mesajlarına hâlâ cevap vermeyenleri takip et, bekleme süresini ölç ve eğlenceli hatırlatmalar gönder.',
      tags: ['PWA', 'Sosyal', 'Takip', 'Eğlence'],
      tasks: [
        { id: 't1', text: 'Takip listesi ve ultimatum sayfası tamamlandı', done: true }
      ],
      notes: []
    },
    {
      id: 'aura-glide',
      name: 'Aura Glide',
      folder: 'aura-glide',
      localPath: './apps/aura-glide/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '✨',
      accent: '#a855f7',
      category: 'game',
      status: 'done',
      pwa: false,
      favorite: false,
      createdAt: '2026-09-08',
      updatedAt: '2026-09-08',
      version: 'v1.0',
      description: 'Akıcı görsellere ve Python test botuna sahip arcade web oyunu.',
      tags: ['Arcade', 'Web Oyunu', 'Python Bot'],
      tasks: [
        { id: 't1', text: 'Oyun mekaniği ve test botu hazırlandı', done: true }
      ],
      notes: []
    },
    {
      id: 'for-ilos',
      name: 'Sana Özel ❤️ (for iloş)',
      folder: 'for iloş',
      localPath: './apps/for-ilos/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '❤️',
      accent: '#ec4899',
      category: 'life',
      status: 'done',
      pwa: false,
      favorite: true,
      createdAt: '2026-09-06',
      updatedAt: '2026-09-06',
      version: 'v1.0',
      description: 'Sevgiliye özel olarak tasarlanmış kişisel sürpriz web deneyimi.',
      tags: ['Kişisel', 'Sürpriz', 'Özel'],
      tasks: [
        { id: 't1', text: 'Sürpriz sayfası tamamlandı', done: true }
      ],
      notes: []
    },
    {
      id: 'gluten-sifir',
      name: 'GlutenSıfır PRO',
      folder: 'gluten-sifir',
      localPath: './apps/gluten-sifir/index.html',
      liveUrl: 'https://glutensifir.vercel.app/',
      repoUrl: 'https://github.com/yilmaz8056/glutensifir',
      icon: '🌾',
      accent: '#0D7A5F',
      category: 'life',
      status: 'active',
      pwa: true,
      favorite: true,
      createdAt: '2026-05-05',
      updatedAt: '2026-12-26',
      version: 'v2.0 Pro',
      description: 'Çölyak & glutensiz yaşam işletim sistemi — barkod + Open Food Facts, etiket & AI risk röntgeni, 130+ E-kodu sözlüğü, 5 şehir güvenli mekan haritası, 7 dilde sesli şef kartı, buzdolabı şefi, semptom & antikor takibi.',
      tags: ['PWA', 'Sağlık', 'Glutensiz', 'AI', 'Rehber'],
      tasks: [
        { id: 't1', text: 'Ürün ve mekan rehberi verileri eklendi', done: true },
        { id: 't2', text: 'Kamera ile içindekiler etiketi tarama ve AI risk röntgeni eklendi', done: true },
        { id: 't3', text: '7 dilde sesli Restoran Şef Kartı ve 130+ E-kodu sözlüğü eklendi', done: true },
        { id: 't4', text: 'Semptom trend grafiği, kan/antikor takibi ve yazdırılabilir doktor raporu eklendi', done: true },
        { id: 't5', text: 'Buzdolabı AI Şefi, porsiyon ölçekleyici ve alışveriş listesi eklendi', done: true }
      ],
      notes: []
    },
    {
      id: 'ders-kocu',
      name: 'Ders Koçu AI',
      folder: 'ders-kocu',
      localPath: './apps/ders-kocu/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '🧠',
      accent: '#6366f1',
      category: 'edu',
      status: 'done',
      pwa: true,
      favorite: false,
      createdAt: '2026-04-27',
      updatedAt: '2026-04-29',
      version: 'v1.0',
      description: '5–8. sınıf ortaokul öğrencileri için yapay zeka destekli premium eğitim ve başarı platformu.',
      tags: ['PWA', 'Eğitim', 'AI', 'Ortaokul'],
      tasks: [
        { id: 't1', text: 'Çalışma planı ve başarı paneli tamamlandı', done: true }
      ],
      notes: []
    },
    {
      id: 'akilli-ders-arkadasim',
      name: 'ADA | Akıllı Ders Arkadaşım',
      folder: 'akilli-ders-arkadasim',
      localPath: './apps/akilli-ders-arkadasim/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '📚',
      accent: '#818cf8',
      category: 'edu',
      status: 'done',
      pwa: true,
      favorite: false,
      createdAt: '2026-04-19',
      updatedAt: '2026-04-22',
      version: 'v1.0',
      description: '6. sınıf öğrencileri için oyunlaştırılmış başarı, ödev ve çalışma takip paneli.',
      tags: ['PWA', 'Gamification', '6. Sınıf'],
      tasks: [
        { id: 't1', text: 'Oyunlaştırılmış puan sistemi kuruldu', done: true }
      ],
      notes: []
    },
    {
      id: 'ask-uygulamasi',
      name: 'Ethereal | Bizim Dünyamız',
      folder: 'ask-uygulamasi',
      localPath: './apps/ask-uygulamasi/index.html?v=6.0',
      liveUrl: '',
      repoUrl: '',
      icon: '💞',
      accent: '#e2b478',
      category: 'life',
      status: 'live',
      pwa: true,
      favorite: true,
      createdAt: '2026-04-15',
      updatedAt: '2026-12-29',
      version: 'v6.0',
      description: 'Şampanya Noir couture tasarımlı, canlı etkileşimli yıldız küresi, iki parmak buluşması, 3D mum mühürlü zarf, sürpriz aşk linkleri (#gift=), gece nefes ritüeli, kaydırmalı Polaroid deste ve astronomik yıldız haritalı Ethereal v6.0.',
      tags: ['PWA', 'Couture', 'Yıldız Haritası', 'Web Audio', '3D Zarf'],
      tasks: [
        { id: 't1', text: 'v5.0 Yıldız Haritası, Hikâye Sineması, Çift Quizi ve Mikser tamamlandı', done: true },
        { id: 't2', text: 'v6.0 Şampanya Noir tasarım, Canlı Küre, İki Parmak Buluşması ve 3D Zarf eklendi', done: true },
        { id: 't3', text: 'Sürpriz aşk linkleri (#gift=), Gece Ritüeli ve Kaydırmalı Polaroid Deste eklendi', done: true }
      ],
      notes: [
        { date: '2026-12-29', text: 'Ethereal v6.0 Haute-Couture imza yeniden tasarımı tamamlandı ve her iki Vercel reposuna yayınlandı.' }
      ]
    },
    {
      id: 'tas-kagit-makas',
      name: 'Taş Kağıt Makas',
      folder: 'tas-kagit-makas',
      localPath: './apps/tas-kagit-makas/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '✊',
      accent: '#f59e0b',
      category: 'game',
      status: 'done',
      pwa: true,
      favorite: false,
      createdAt: '2026-04-11',
      updatedAt: '2026-04-11',
      version: 'v1.0',
      description: 'Modern arayüzlü, akıcı animasyonlu premium Taş Kağıt Makas PWA oyunu.',
      tags: ['PWA', 'Mini Oyun'],
      tasks: [
        { id: 't1', text: 'Oyun döngüsü ve skor takibi tamamlandı', done: true }
      ],
      notes: []
    },
    {
      id: 'dice-roller',
      name: 'Sihirli Zar 3D',
      folder: 'dice-roller',
      localPath: './apps/dice-roller/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '🎲',
      accent: '#ea580c',
      category: 'game',
      status: 'done',
      pwa: true,
      favorite: false,
      createdAt: '2026-04-10',
      updatedAt: '2026-04-10',
      version: 'v1.0',
      description: 'Android uyumlu, telefonu salla-at özellikli 3 boyutlu zar simülatörü.',
      tags: ['PWA', '3D', 'Sensör', 'Android'],
      tasks: [
        { id: 't1', text: '3D zar animasyonu ve salla-at sensörü tamamlandı', done: true }
      ],
      notes: []
    },
    {
      id: 'flight-finder',
      name: 'AeroFinder',
      folder: 'flight-finder',
      localPath: './apps/flight-finder/index.html',
      liveUrl: '',
      repoUrl: '',
      icon: '✈️',
      accent: '#0284c7',
      category: 'life',
      status: 'proto',
      pwa: false,
      favorite: false,
      createdAt: '2026-04-10',
      updatedAt: '2026-04-10',
      version: 'v0.9',
      description: 'Premium arayüzlü uçuş arama ve fiyat karşılaştırma prototipi.',
      tags: ['Seyahat', 'Prototip', 'UI'],
      tasks: [
        { id: 't1', text: 'Arama ve filtreleme arayüzü kuruldu', done: true },
        { id: 't2', text: 'Gerçek uçuş API entegrasyonu ekle', done: false }
      ],
      notes: []
    }
  ],
  ideas: [
    {
      id: 'idea-vetcase',
      title: 'VetCase — Klinik Vaka & Nöbet Simülatörü',
      category: 'vet',
      priority: 'high',
      description: 'VetAssist + AnatomiLab + Ders Koçu birleşimi: Gerçekçi veteriner vakaları üzerinden oyunlaştırılmış tanı, tetkik ve doz hesabı simülasyonu.',
      createdAt: '2026-12-21'
    },
    {
      id: 'idea-buhay-live',
      title: 'BUHAY Canlı Gönüllü Nöbet & Besleme Paneli',
      category: 'vet',
      priority: 'high',
      description: 'Kampüs Patileri uygulamasını çok kullanıcılı hale getir: "Bugün beslendi" harita işareti, mama stoğu bildirimi, aşı & kısırlaştırma takvimi.',
      createdAt: '2026-12-21'
    },
    {
      id: 'idea-gluten-ai',
      title: 'GlutenSıfır AI — Etiket Tarayıcı & Tarif Asistanı',
      category: 'life',
      priority: 'medium',
      description: 'Kamera ile ürün içindekiler fotoğrafından gizli gluten ve çapraz bulaş riski analizi + eldeki malzemelerle glutensiz tarif üretici.',
      createdAt: '2026-12-21'
    }
  ]
};
