/* ===================================================
   VetAssist – Quiz Questions Database
   =================================================== */

const QUIZ_DB = {
  pharmacology: [
    {
      q: 'Köpeklerde amoksisilin oral biyoyararlanımı nasıldır?',
      options: ['İyi (%70-80)', 'Zayıf (%5-10)', 'Sadece IV formülasyonu mevcuttur', 'Hiç emilmez'],
      correct: 0,
      explanation: 'Amoksisilin köpeklerde oral biyoyararlanımı iyidir (%70-80). Kedi ve atlarda ise değişkendir.'
    },
    {
      q: 'Kedilerde enrofloksasin yüksek dozunun bilinen toksik etkisi nedir?',
      options: ['Hepatotoksisite', 'Nefrotoksisite', 'Retinotoksisite', 'Kardiyotoksisite'],
      correct: 2,
      explanation: 'Kedilerde enrofloksasin 5 mg/kg\'dan yüksek dozları retinal dejenerasyona (retinotoksisite) ve körlüğe yol açabilir.'
    },
    {
      q: 'Furosemid hangi mekanizmayla etki gösterir?',
      options: ['Proksimal tübülde Na+ blokajı', 'Henle kulpunda Na-K-2Cl kotransportörü inhibisyonu', 'ADH antagonizması', 'Aldosteron blokajı'],
      correct: 1,
      explanation: 'Furosemid (loop diüretik) Henle kulpunun kalın çıkan kolunda Na-K-2Cl kotransportörünü inhibe ederek güçlü diürez sağlar.'
    },
    {
      q: 'Maropitant\'ın etki mekanizması hangisidir?',
      options: ['Dopamin D2 antagonizması', 'H1 antihistaminik', 'Nörokinin-1 (NK1) reseptör antagonizması', 'Serotonin 5-HT3 antagonizması'],
      correct: 2,
      explanation: 'Maropitant, NK1 (nörokinin-1) reseptör antagonistidir. Kusma merkezindeki substans P\'yi bloke eder. En güçlü veteriner antiemetiği olarak kabul edilir.'
    },
    {
      q: 'Fenobarbitalin uzun süreli kullanımında en önemli monitörizasyon nedir?',
      options: ['Böbrek fonksiyon testleri', 'Karaciğer enzim testleri ve kan düzeyi', 'Tiroid fonksiyon testleri', 'Kan basıncı'],
      correct: 1,
      explanation: 'Fenobarbital hepatik enzim indüksiyonu yapar ve uzun süreli kullanımda hepatotoksisite gelişebilir. Periyodik KC enzimleri ve serum fenobarbital düzeyi izlenmelidir.'
    },
    {
      q: 'Karprofenin köpekte hangi sistemde dikkatle izlenmesi gerekir?',
      options: ['Kardiyovasküler sistem', 'Karaciğer ve böbrek fonksiyonları', 'Tiroid bezi', 'Pankreas'],
      correct: 1,
      explanation: 'Karprofen COX-2 selektif NSAIDdir. Uzun süreli kullanımda hepatotoksisite ve nefrotoksisite gelişebileceğinden karaciğer ve böbrek fonksiyon testleri periyodik olarak yapılmalıdır.'
    }
  ],
  anatomy: [
    {
      q: 'Köpekte pilor sfinkteri hangi organa geçişi düzenler?',
      options: ['Mide – Duodenum', 'Özefagus – Mide', 'Duodenum – Jejunum', 'İleum – Çekum'],
      correct: 0,
      explanation: 'Pilor sfinkteri mideden duodenuma geçişi düzenler. Hipertrofik pilor stenozu bu bölgeyi etkiler.'
    },
    {
      q: 'Kalbin hangi odacığı en kalın miyokard duvarına sahiptir?',
      options: ['Sağ atrium', 'Sol atrium', 'Sağ ventrikül', 'Sol ventrikül'],
      correct: 3,
      explanation: 'Sol ventrikül aortaya kan pompalar ve yüksek basınca karşı çalışır; bu nedenle en kalın miyokard duvarına sahiptir.'
    },
    {
      q: 'Köpekte karaciğer kaç lobdan oluşur?',
      options: ['4', '5', '6', '3'],
      correct: 2,
      explanation: 'Köpek karaciğeri 6 lobdan oluşur: sol lateral, sol medial, sağ lateral, sağ medial, kaudal ve safra kesesi fossası içinde kaudat lob.'
    },
    {
      q: 'Kedinin erkek üretrasının en dar kısmı nerededir?',
      options: ['Mesane boynu', 'Prostatik üretra', 'Penil üretra ucu (glans)', 'Pelvik üretra'],
      correct: 2,
      explanation: 'Erkek kedide üretranın en dar bölümü penil üretra ucudur (glans penis). Bu nedenle üriner tıkanıklar çoğunlukla bu bölgede oluşur.'
    },
    {
      q: 'Hangi sinir diyaframa innerve eder?',
      options: ['Vagus siniri', 'Frenik sinir', 'Radyal sinir', 'Femoral sinir'],
      correct: 1,
      explanation: 'Frenik sinir (C5-C7 kökleri) diyaframı innerve eder. Torasik hasarda frenik sinir etkilenirse solunum felci gelişebilir.'
    }
  ],
  physiology: [
    {
      q: 'Köpeklerde normal vücut ısısı aralığı nedir?',
      options: ['36.5–37.5°C', '37.5–39.2°C', '39.5–41.0°C', '36.0–37.0°C'],
      correct: 1,
      explanation: 'Köpekte normal vücut ısısı 37.5–39.2°C\'dir. >39.5°C ateş; >41°C hipertermi (ısı çarpması/patolojik) olarak kabul edilir.'
    },
    {
      q: 'Köpekte sinüs aritmisi nedir?',
      options: ['Patolojik kalp ritmi bozukluğu', 'Solunum ile ilişkili fizyolojik ritim değişikliği', 'Atriyal fibrilasyon türü', 'Ventriküler ekstrasistol'],
      correct: 1,
      explanation: 'Köpekte sinüs aritmisi fizyolojik bir bulgudur. İnspirasyon sırasında KTA artar, ekspirasyon sırasında azalır. Vagal tonusla ilişkilidir.'
    },
    {
      q: 'GFR (glomerüler filtrasyon hızı) hangi böbrek hasarında yükselmeye başlar?',
      options: ['%25 nefron kaybı', '%50 nefron kaybı', '%75 nefron kaybı', '%90 nefron kaybı'],
      correct: 2,
      explanation: 'Kreatinin, fosfor gibi biyomarkörler yaklaşık %75 nefron kaybında yükselir. Bu nedenle KBH tanısı geç konulabilir. SDMA daha erken (%40 nefron kaybında) yükselir.'
    }
  ],
  microbiology: [
    {
      q: 'Parvoviral enteritte en kritik hematolojik bulgu nedir?',
      options: ['Lökositoz', 'Lökopeni (nötropeni)', 'Eritrositoz', 'Trombositoz'],
      correct: 1,
      explanation: 'Canine parvovirus kemik iliği hücrelerini etkiler ve lökopeni (özellikle nötropeni) oluşturur. Lökopeni şiddetiyle prognoz ilişkilidir.'
    },
    {
      q: 'Feline herpesvirus 1 (FHV-1) hangi özelliğe sahiptir?',
      options: ['Tam iyileşme sonrası vücuttan temizlenir', 'Latent kalır, stres ile reaktive olur', 'RNA virüsüdür', 'Sadece deri tutulumu yapar'],
      correct: 1,
      explanation: 'FHV-1 iyileşme sonrası trigeminal sinir ganglionunda latent kalır. Stres, hastalık veya immunsüpresyon durumlarında reaktivasyon olur.'
    },
    {
      q: 'Lyme hastalığında hangi antibiyotik ilk seçenektir?',
      options: ['Amoksisilin', 'Doksisiklin', 'Enrofloksasin', 'Sefadroksil'],
      correct: 1,
      explanation: 'Doksisiklin (10 mg/kg/gün, 4 hafta) Lyme borreliosis tedavisinde ilk seçenektir. Borrelia burgdorferi\'ye karşı etkili ve iyi doku penetrasyonuna sahiptir.'
    }
  ],
  pathology: [
    {
      q: 'Köpekte hipertrofik kardiyomiyopati mi dilate kardiyomiyopati mi daha yaygındır?',
      options: ['Hipertrofik (HKM)', 'Dilate (DKM)', 'Aritmojenik sağ ventrikül KM', 'İkisi eşit sıklıkta'],
      correct: 1,
      explanation: 'Köpekte dilate kardiyomiyopati (DKM) daha yaygındır. Büyük ırklarda (Doberman, Boxer, İrlanda Setteri) görülür. Kedi\'de ise HKM en sık kardiyomiyopatidir.'
    },
    {
      q: 'İnsülinoma nedir?',
      options: ['Pankreas dış salgı bölümünün kanseri', 'Beta hücrelerinden kaynaklanan insülin salgılayan tümör', 'İnsülin direncine yol açan durum', 'Adrenal bez tümörü'],
      correct: 1,
      explanation: 'İnsülinoma pankreas ada hücresinin (Langerhans) beta hücrelerinden kaynaklanan, aşırı insülin salgılayan tümördür. Hipoglisemiye yol açar.'
    }
  ],
  internal: [
    {
      q: 'IRIS sınıflamasında Evre 2 KBH için köpekte kreatinin aralığı hangisidir?',
      options: ['<1.4 mg/dL', '1.4–2.0 mg/dL', '2.1–5.0 mg/dL', '>5.0 mg/dL'],
      correct: 1,
      explanation: 'IRIS 2023: Köpekte KBH Evre 2: Kreatinin 1.4–2.0 mg/dL ve/veya SDMA 18–35 µg/dL. Evre 1: <1.4, Evre 3: 2.1–5.0, Evre 4: >5.0 mg/dL.'
    },
    {
      q: 'Kedilerde hipertiroidizm hangi yaşta daha sık görülür?',
      options: ['1-3 yaş', '4-7 yaş', '> 8 yaş', 'Tüm yaşlarda eşit'],
      correct: 2,
      explanation: 'Kedilerde hipertiroidizm tipik olarak orta yaş ve ileri yaşlarda (> 8-10 yaş) görülür. Genç kedilerde oldukça nadirdir.'
    },
    {
      q: 'Köpekte hiperadrenokortisizm (Cushing) tarama testi nedir?',
      options: ['Serum kortizol ölçümü', 'Düşük doz deksametazon baskılama testi (LDDST) veya idrar kortizol:kreatinin oranı', 'ACTH testi', 'BK ve CB ile tanı konur'],
      correct: 1,
      explanation: 'LDDST (0.01 mg/kg deksametazon IV) veya idrar kortizol:kreatinin oranı Cushing tarama testleridir. ACTH uyarı testi ise iatrojenik Cushing ve Addison ayrımında kullanılır.'
    }
  ],
  parasitology: [
    {
      q: 'Dirofilaria immitis hangi vektörle bulaşır?',
      options: ['Kene', 'Sivrisinek', 'Kum sineği', 'Bit'],
      correct: 1,
      explanation: 'Kalp kurdu (Dirofilaria immitis) sivrisinekler aracılığıyla bulaşır. L3 larvalar sivrisinek ısırmasıyla bulaşır ve köpek/kedi kalbine ve pulmoner arterlere yerleşir.'
    },
    {
      q: 'Toxoplasma gondii\'nin kesin konakçısı hangisidir?',
      options: ['Köpek', 'İnsan', 'Kedi', 'Fare'],
      correct: 2,
      explanation: 'Toxoplasma gondii\'nin kesin konakçısı (sexual üreme yeri) kedi ailesidir (Felidae). Diğer memeliler ara konak. İnsanlara bulaşı çiğ et veya kedi dışkısıyla temas yoluyla olur.'
    }
  ]
};
