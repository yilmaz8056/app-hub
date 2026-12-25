const DATA = {
  // 1. Genel Ayarlar
  CONFIG: {
    girlfriendName: "İLAYDA",
    myName: "Ben",
    anniversary: "01.01.2023",
    footerMessage: "Bu sitenin aslında çok basit bir amacı var:\nGünün kötü geçtiğinde yüzünde küçük de olsa bir gülümseme oluşturmak. ❤️",
    footerClosing: "İyi ki varsın."
  },

  // Ana sayfa karşılama mesajları (Rastgele değişecek)
  WELCOME_MESSAGES: [
    "Bugün de çok güzelsin.",
    "Kendine biraz iyi davranmayı unutma.",
    "Bu siteyi açtıysan sana sarılma borcum var.",
    "Bugün dünyadaki en tatlı insan yine sensin.",
    "Şimdi küçük bir mola verme zamanı. ☕",
    "Gülümsemen her şeyi güzelleştiriyor."
  ],

  // 1. "Bugün Neye İhtiyacın Var?" Bölümü
  NEEDS: {
    "sevgi": { icon: "🥰", label: "Sevgi", message: "Çok doğru bir karar. Şimdi 10 saniye boyunca hiçbir şey yapma ve sadece gülümse. Seni çok seviyorum! ❤️" },
    "kahkaha": { icon: "😂", label: "Kahkaha", message: "Aklına birlikte en çok güldüğümüz o anı getir... Getirdin mi? Harika! 😂" },
    "dinlenme": { icon: "😴", label: "Dinlenme", message: "Gözlerini kapat, derin bir nefes al ve her şeyi 5 dakikalığına unut. Buna hakkın var." },
    "motivasyon": { icon: "💪", label: "Motivasyon", message: "Senin yapamayacağın hiçbir şey yok. Dünyanın en yetenekli insanına bakıyorsun şu an!" },
    "kahve": { icon: "☕", label: "Kahve molası", message: "Hemen o kahveyi yapıyorsun, yanına da sevdiğin bir tatlı alıyorsun. Afiyet olsun! ☕" },
    "muzik": { icon: "🎵", label: "Müzik", message: "Hemen en sevdiğimiz şarkıyı aç ve sadece ritme odaklan. 🎶" },
    "tatli": { icon: "🍫", label: "Tatlı", message: "Kalori hesabı yok! Hemen gidip en sevdiğin çikolatayı alıyorsun. 🍫" }
  },

  // 2. "Beni Ne Kadar Tanıyorsun?" Quiz Soruları
  QUIZ_QUESTIONS: [
    {
      question: "En sevdiğim yemek ne?",
      options: ["Pizza", "Hamburger", "Makarna", "Kebap"],
      correct: 0
    },
    {
      question: "İlk tanıştığımızda benim hakkımda ne düşünmüş olabilirsin?",
      options: ["Çok tatlı biri", "Biraz tuhaf", "Çok konuşkan", "Havalı"],
      correct: 0
    },
    {
      question: "Birlikte yapmayı en çok sevdiğimiz şey ne?",
      options: ["Film izlemek", "Yemek yemek", "Gezmek", "Sohbet etmek"],
      correct: 2
    },
    {
      question: "En çok hangi kelimeyi kullanıyorum?",
      options: ["Aynen", "Yani", "Fark etmez", "Tabii ki"],
      correct: 1
    },
    {
      question: "Birlikte gitmek istediğimiz yer neresi?",
      options: ["İtalya", "Paris", "Kapadokya", "Karadeniz"],
      correct: 0
    }
  ],

  // 3. "Bugünün Görevi" Seçenekleri
  DAILY_TASKS: [
    "Bugün kendine sevdiğin bir içecek ısmarla.",
    "30 dakika telefondan uzaklaş.",
    "Sevdiğin bir şarkıyı son ses dinle.",
    "Aynada kendine gülümse.",
    "Bana bugün gördüğün en komik şeyi gönder.",
    "Kendine küçük bir ödül ver.",
    "Bugün en az bir kez sebepsiz yere dans et.",
    "Bugün su içmeyi unutma!"
  ],

  // 4. "Mutluluk Kutusu" İçerikleri
  SURPRISE_BOX: [
    "Bugün sana resmi olarak dünyanın en tatlı insanı olma görevini veriyorum. Başarıyla zaten yapıyorsun. ❤️",
    "Gülüşün dünyanın en güzel manzarası.",
    "Seni düşündüğümde her şey daha güzel oluyor.",
    "İyi ki hayatımdasın. Gerçekten, iyi ki.",
    "Bugün çok yorulmuş olabilirsin, ama benim için her zaman bir numarasıın."
  ],

  // 5. "Bizim Anılarımız"
  MEMORIES: [
    {
      title: "İlk Buluşmamız",
      date: "14 Şubat 2023",
      description: "Burada ikimiz de biraz heyecanlıydık ama belli etmemeye çalışıyorduk. 😄",
      image: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=400"
    },
    {
      title: "İlk Tatilimiz",
      date: "15 Ağustos 2023",
      description: "Beraber denize girip, saatlerce kumsalda oturduğumuz o güzel gün.",
      image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400"
    }
  ],

  // 6. "Birlikte Yapılacaklar" Listesi
  BUCKET_LIST: [
    { id: "b1", text: "🌊 Birlikte denize git" },
    { id: "b2", text: "🌅 Gün batımı izle" },
    { id: "b3", text: "🍕 Gece pizza ye" },
    { id: "b4", text: "🎬 Film gecesi yap" },
    { id: "b5", text: "✈️ Birlikte seyahat et" },
    { id: "b6", text: "📸 Birlikte fotoğraf çek" },
    { id: "b7", text: "🍳 Birlikte kahvaltı hazırla" }
  ],

  // 7. "Beni Aramak İçin Bahaneler"
  EXCUSES: [
    "Bence şu anda sesini duymam gerekiyor. Bu tamamen bilimsel bir ihtiyaç.",
    "Önemli bir konu var: Bugün beni ne kadar özledin?",
    "Telefonunu kontrol et. Belki sana mesaj atmışımdır. 😌",
    "Acil durum: Sesini duymazsam çalışamıyorum.",
    "Bir şarkı dinledim ve aklıma sen geldin, aramam gerekti.",
    "Sadece nefes alışını dinlemek için bile arayabilirim."
  ],

  // 9. "Ruh Halim" Butonları ve Cevapları
  MOODS: {
    "uyku": { icon: "😴", label: "Uykum var", response: "Hemen yatağa! Koca ayına sarılıp uyumaya başla. İyi uykular prensens." },
    "duygusal": { icon: "🥹", label: "Duygusalım", response: "Gel buraya... (Sanal bir kucaklama gönderildi). Ağlamak istersen omzum burada." },
    "mutlu": { icon: "😂", label: "Çok mutluyum", response: "Sen mutluysan ben bin kat daha mutluyum! Gülüşünü hayal edebiliyorum şu an." },
    "sinirli": { icon: "😤", label: "Sinirliyim", response: "Kimin canını okuyoruz? Sen söyle, ben hallederim. Şimdi derin bir nefes al ve o güzel yüzünü asma." },
    "tatli": { icon: "🍫", label: "Tatlı istiyorum", response: "Bu isteğine karşı koyamam. En kısa zamanda favori tatlınla kapındayım." },
    "ozlem": { icon: "❤️", label: "Seni özledim", response: "Ben de seni çok özledim! Keşke şu an yanında olsaydım... ❤️" }
  }
};
