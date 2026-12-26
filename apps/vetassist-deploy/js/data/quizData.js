/* ===================================================
   VetAssist Pro v2.0 – Quiz Questions Database (46 Qs)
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
      explanation: 'Kedilerde enrofloksasin 5 mg/kg\'dan yüksek dozları retinal dejenerasyona ve körlüğe yol açabilir.'
    },
    {
      q: 'Furosemid hangi mekanizmayla etki gösterir?',
      options: ['Proksimal tübülde Na+ blokajı', 'Henle kulpunda Na-K-2Cl kotransportörü inhibisyonu', 'ADH antagonizması', 'Aldosteron blokajı'],
      correct: 1,
      explanation: 'Furosemid (loop diüretik) Henle kulpunun kalın çıkan kolunda Na-K-2Cl kotransportörünü inhibe eder.'
    },
    {
      q: 'Maropitant\'ın etki mekanizması hangisidir?',
      options: ['Dopamin D2 antagonizması', 'H1 antihistaminik', 'Nörokinin-1 (NK1) reseptör antagonizması', 'Serotonin 5-HT3 antagonizması'],
      correct: 2,
      explanation: 'Maropitant, NK1 reseptör antagonistidir ve Substans P\'yi bloke ederek güçlü antiemetik etki sağlar.'
    },
    {
      q: 'Fenobarbitalin uzun süreli kullanımında en önemli monitörizasyon nedir?',
      options: ['Böbrek fonksiyon testleri', 'Karaciğer enzim testleri ve serum düzeyi', 'Tiroid fonksiyon testleri', 'Kan basıncı'],
      correct: 1,
      explanation: 'Fenobarbital hepatik enzim indüksiyonu ve hepatotoksisite yapabilir; periyodik KC enzimleri ve serum düzeyi izlenir.'
    },
    {
      q: 'Karprofenin köpekte hangi sistemde dikkatle izlenmesi gerekir?',
      options: ['Kardiyovasküler sistem', 'Karaciğer ve böbrek fonksiyonları', 'Tiroid bezi', 'Pankreas'],
      correct: 1,
      explanation: 'Karprofen COX-2 selektif NSAID\'dir; uzun dönemde hepatotoksisite ve nefrotoksisite izlemi gerekir.'
    },
    {
      q: 'NSAID ve kortikosteroidlerin birlikte kullanılması en çok hangi komplikasyona yol açar?',
      options: ['Hipertansiyon', 'GI ülser ve perforasyon', 'Bradikardi', 'Retinal ayrılma'],
      correct: 1,
      explanation: 'Prostaglandin korumasının tamamen kalkması nedeniyle şiddetli GI ülser ve perforasyon riski oluşur.'
    },
    {
      q: 'Tavşanlarda oral penisilin/amoksisilin kullanımı neden kontrendikedir?',
      options: ['Böbrek taşı oluşturur', 'Ölümcül GI disbiyozis ve enterotoksemi', 'Körlük yapar', 'Hipoglisemiye neden olur'],
      correct: 1,
      explanation: 'Tavşanlarda normal gram-pozitif bağırsak florasını yok ederek Clostridium kaynaklı ölümcül enterotoksemiye yol açar.'
    },
    {
      q: 'Köpeklerde insan sıvı gabapentin formlarındaki hangi madde ölümcül olabilir?',
      options: ['Laktoz', 'Ksilitol', 'Sitrik asit', 'Sodyum'],
      correct: 1,
      explanation: 'Ksilitol köpeklerde şiddetli insülin salınımı, ağır hipoglisemi ve akut karaciğer yetmezliği yapar.'
    }
  ],
  anatomy: [
    {
      q: 'Köpekte pilor sfinkteri hangi organa geçişi düzenler?',
      options: ['Mide – Duodenum', 'Özefagus – Mide', 'Duodenum – Jejunum', 'İleum – Çekum'],
      correct: 0,
      explanation: 'Pilor sfinkteri mideden duodenuma geçişi düzenler.'
    },
    {
      q: 'Kalbin hangi odacığı en kalın miyokard duvarına sahiptir?',
      options: ['Sağ atrium', 'Sol atrium', 'Sağ ventrikül', 'Sol ventrikül'],
      correct: 3,
      explanation: 'Sol ventrikül sistemik dolaşıma yüksek basınçla kan pompaladığı için en kalın duvara sahiptir.'
    },
    {
      q: 'Köpekte karaciğer kaç lobdan oluşur?',
      options: ['4', '5', '6', '3'],
      correct: 2,
      explanation: 'Köpek karaciğeri 6 lobdan oluşur.'
    },
    {
      q: 'Erkek kedinin üretrasının en dar kısmı nerededir?',
      options: ['Mesane boynu', 'Prostatik üretra', 'Penil üretra ucu (glans)', 'Pelvik üretra'],
      correct: 2,
      explanation: 'Üretral tıkanmalar en sık penil üretra ucunda görülür.'
    },
    {
      q: 'Hangi sinir diyaframı innerve eder?',
      options: ['Vagus siniri', 'Frenik sinir', 'Radyal sinir', 'Femoral sinir'],
      correct: 1,
      explanation: 'Frenik sinir (C5-C7) diyaframın motor siniridir.'
    },
    {
      q: 'Ruminantlarda gerçek enzimatik mide bölmesi hangisidir?',
      options: ['Rumen', 'Retikulum', 'Omazum', 'Abomazum'],
      correct: 3,
      explanation: 'Abomazum HCl ve sindirim enzimlerinin salgılandığı gerçek midedir.'
    }
  ],
  physiology: [
    {
      q: 'Köpeklerde normal vücut ısısı aralığı nedir?',
      options: ['36.5–37.5°C', '37.5–39.2°C', '39.5–41.0°C', '36.0–37.0°C'],
      correct: 1,
      explanation: 'Köpeklerde normal rektal sıcaklık 37.5–39.2°C arasındadır.'
    },
    {
      q: 'Köpekte sinüs aritmisi nedir?',
      options: ['Patolojik ritim bozukluğu', 'Solunumla ilişkili fizyolojik ritim değişikliği', 'Atriyal fibrilasyon', 'Ventriküler ekstrasistol'],
      correct: 1,
      explanation: 'Köpekte vagal tonusla ilişkili fizyolojik bir bulgudur.'
    },
    {
      q: 'Kreatinin yaklaşık hangi oranda nefron kaybında yükselmeye başlar?',
      options: ['%25', '%50', '%75', '%90'],
      correct: 2,
      explanation: 'Kreatinin ~%75 nefron kaybında yükselir; SDMA ise ~%40 kayıpta yükselir.'
    },
    {
      q: 'Kedilerde normal kalp atım hızı (KTA) aralığı hangisidir?',
      options: ['60–100 at/dk', '90–130 at/dk', '140–220 at/dk', '240–300 at/dk'],
      correct: 2,
      explanation: 'Klinik muayenede kedilerin normal kalp hızı 140–220 at/dk arasındadır.'
    },
    {
      q: 'Atların normal istirahat kalp hızı aralığı nedir?',
      options: ['28–44 at/dk', '60–90 at/dk', '100–130 at/dk', '140–180 at/dk'],
      correct: 0,
      explanation: 'Erişkin atlarda normal kalp hızı 28–44 at/dk arasındadır.'
    }
  ],
  microbiology: [
    {
      q: 'Parvoviral enteritte en kritik hematolojik bulgu nedir?',
      options: ['Lökositoz', 'Lökopeni (nötropeni)', 'Eritrositoz', 'Trombositoz'],
      correct: 1,
      explanation: 'CPV-2 kemik iliğini baskılayarak şiddetli lökopeni ve nötropeni oluşturur.'
    },
    {
      q: 'Feline herpesvirus 1 (FHV-1) hangi özelliğe sahiptir?',
      options: ['Vücuttan tamamen temizlenir', 'Latent kalır, stresle reaktive olur', 'RNA virüsüdür', 'Sadece deri tutulumu yapar'],
      correct: 1,
      explanation: 'FHV-1 trigeminal ganglionda latent kalır ve stresle reaktive olur.'
    },
    {
      q: 'Lyme hastalığında ilk seçenek antibiyotik hangisidir?',
      options: ['Amoksisilin', 'Doksisiklin', 'Enrofloksasin', 'Sefadroksil'],
      correct: 1,
      explanation: 'Doksisiklin 10 mg/kg/gün PO 4 hafta ilk seçenektir.'
    },
    {
      q: 'Aşağıdaki hastalıklardan hangisi zorunlu bildirime tabi bir zoonozdur?',
      options: ['Parvovirus', 'Kuduz', 'HKM', 'Feline Astım'],
      correct: 1,
      explanation: 'Kuduz (Rabies) ölümcül bir zoonoz olup ihbarı mecburidir.'
    }
  ],
  pathology: [
    {
      q: 'Köpekte hangi kardiyomiyopati daha yaygındır?',
      options: ['Hipertrofik (HKM)', 'Dilate (DKM)', 'Restriktif KM', 'Eşit sıklıkta'],
      correct: 1,
      explanation: 'Köpekte DKM daha sık; kedide ise HKM en sık görülür.'
    },
    {
      q: 'İnsülinoma nedir?',
      options: ['Ekzokrin pankreas kanseri', 'Beta hücrelerinden insülin salgılayan tümör', 'İnsülin direnci', 'Adrenal bez tümörü'],
      correct: 1,
      explanation: 'Pankreas beta hücre tümörü aşırı insülin salgılayarak hipoglisemi yapar.'
    },
    {
      q: 'Kedide "zambak (Lilium)" zehirlenmesi öncelikle hangi organı etkiler?',
      options: ['Karaciğer', 'Böbrek', 'Akciğer', 'Pankreas'],
      correct: 1,
      explanation: 'Zambak yaprakları ve polenleri kedilerde akut tübüler nekroz ve ölümcül böbrek yetmezliğine yol açar.'
    },
    {
      q: 'Süt humması (doğum felci) olan inekte temel patoloji nedir?',
      options: ['Hiperkalemi', 'Hipokalsemi', 'Hiperglisemi', 'Hipernatremi'],
      correct: 1,
      explanation: 'Laktasyon başlangıcında hızlı kalsiyum tüketimine bağlı akut hipokalsemi gelişir.'
    }
  ],
  internal: [
    {
      q: 'IRIS 2023\'e göre köpekte KBH Evre 2 kreatinin aralığı nedir?',
      options: ['<1.4 mg/dL', '1.4–2.0 mg/dL', '2.1–5.0 mg/dL', '>5.0 mg/dL'],
      correct: 1,
      explanation: 'Köpekte IRIS Evre 2: 1.4–2.0 mg/dL kreatinin.'
    },
    {
      q: 'Kedilerde hipertiroidizm en sık hangi yaş grubunda görülür?',
      options: ['1-3 yaş', '4-7 yaş', '>8 yaş', 'Tüm yaşlarda eşit'],
      correct: 2,
      explanation: 'Yaşlı kedilerde (>8-10 yaş) en sık endokrin hastalıktır.'
    },
    {
      q: 'Köpekte Cushing hastalığı tarama testi hangisidir?',
      options: ['Tek serum kortizol', 'LDDST veya idrar kortizol/kreatinin oranı', 'TSH ölçümü', 'Lipaz testi'],
      correct: 1,
      explanation: 'LDDST (0.01 mg/kg deksametazon IV) altın standart tarama testlerinden biridir.'
    },
    {
      q: 'Na/K oranının 27\'nin altında olması hangi hastalığı kuvvetle düşündürür?',
      options: ['Cushing', 'Addison (Hipoadrenokortisizm)', 'Hipertiroidizm', 'Diyabetes Mellitus'],
      correct: 1,
      explanation: 'Aldosteron eksikliği sonucu hiponatremi ve hiperkalemi gelişerek Na/K oranı düşer.'
    },
    {
      q: 'Köpeklerde GDV için en tanısal radyografi pozisyonu hangisidir?',
      options: ['Ventrodorsal', 'Sağ lateral', 'Sol lateral', 'Dorsoventral'],
      correct: 1,
      explanation: 'Sağ lateral grafide gaz dolu pilorun dorsale yer değiştirmesi ("double bubble") tanısaldır.'
    }
  ],
  parasitology: [
    {
      q: 'Dirofilaria immitis hangi vektörle bulaşır?',
      options: ['Kene', 'Sivrisinek', 'Kum sineği', 'Bit'],
      correct: 1,
      explanation: 'Kalp kurdu sivrisinekler aracılığıyla bulaşır.'
    },
    {
      q: 'Toxoplasma gondii\'nin kesin konakçısı hangisidir?',
      options: ['Köpek', 'İnsan', 'Kedi (Felidae)', 'Fare'],
      correct: 2,
      explanation: 'Eşeyli üreme yalnızca kedigillerin bağırsak epitelinde gerçekleşir.'
    },
    {
      q: 'Leishmania infantum hangi vektörle bulaşır?',
      options: ['Pire', 'Kum sineği (Phlebotomus)', 'Kene', 'Sivrisinek'],
      correct: 1,
      explanation: 'Leishmania kum sinekleri (yakarca) ile bulaşır.'
    },
    {
      q: 'Genç köpeklerde inatçı yağlı/mukuslu ishalde en sık araştırılan protozoal etken hangisidir?',
      options: ['Giardia', 'Eimeria', 'Babesia', 'Theileria'],
      correct: 0,
      explanation: 'Giardia duodenalis kist veya ELISA antijen testiyle saptanır.'
    }
  ],
  surgery: [
    {
      q: 'RECOVER CPR kılavuzuna göre önerilen göğüs kompresyon hızı nedir?',
      options: ['60–80 / dk', '100–120 / dk', '140–160 / dk', '40–60 / dk'],
      correct: 1,
      explanation: 'Köpek ve kedilerde göğüs kompresyonları 100–120/dk hızında ve her 2 dakikada uygulayıcı değiştirilerek yapılır.'
    },
    {
      q: 'GDV cerrahisinde nüksü önlemek için uygulanan prosedür nedir?',
      options: ['Splenektomi', 'Gastropeksi', 'Enterotomi', 'Sistotomi'],
      correct: 1,
      explanation: 'Sağ abdominal duvara yapılan insizyonel gastropeksi nüks riskini %5\'in altına indirir.'
    },
    {
      q: 'Operasyon sonrası yara iyileşmesinin ilk fazı hangisidir?',
      options: ['Matürasyon', 'İnflamasyon (Hemostaz)', 'Proliferasyon', 'Remodeling'],
      correct: 1,
      explanation: 'Yara iyileşmesi inflamasyon → proliferasyon → matürasyon (remodeling) sırasıyla ilerler.'
    }
  ],
  gynecology: [
    {
      q: 'Kapalı serviks pyometrada altın standart tedavi nedir?',
      options: ['Tek başına antibiyotik', 'IV stabilizasyon ve acil ovariohisterektomi', 'Gözlem', 'Sadece NSAID'],
      correct: 1,
      explanation: 'Uterus rüptürü ve septik şok riski nedeniyle acil ovariohisterektomi (OHE) uygulanır.'
    },
    {
      q: 'Kedilerde ovülasyon tipi nedir?',
      options: ['Spontan ovülatör', 'İndüklenmiş (uyarılmış) ovülatör', 'Mevsimsiz poliestrik', 'Anöstrus yok'],
      correct: 1,
      explanation: 'Kedilerde çiftleşme uyarısıyla LH dalgası oluşarak ovülasyon gerçekleşir.'
    }
  ],
  nutrition: [
    {
      q: 'Kedilerde eksikliğinde dilate kardiyomiyopati ve retinal dejenerasyon gelişen esansiyel amino asit hangisidir?',
      options: ['Lizin', 'Taurin', 'Glisin', 'Alanin'],
      correct: 1,
      explanation: 'Kediler taurini yeterli miktarda sentezleyemez; mutlaka diyetle alınmalıdır.'
    },
    {
      q: 'RER (İstirahat Enerji İhtiyacı) hesaplamasında kullanılan yaygın allometrik formül hangisidir?',
      options: ['70 × kg^0.75', '30 × kg + 100', '100 × kg', '50 × kg^0.5'],
      correct: 0,
      explanation: 'RER = 70 × (Vücut Ağırlığı kg)^0.75 kcal/gün formülü tüm ağırlıklarda geçerlidir.'
    },
    {
      q: 'Köpeklerde çikolata zehirlenmesinde hangi düzeyden itibaren kardiyotoksik etki (taşikardi/aritmi) beklenir?',
      options: ['5 mg/kg', '10 mg/kg', '40 mg/kg', '150 mg/kg'],
      correct: 2,
      explanation: 'Metilksantin (teobromin + kafein) 20 mg/kg üzerinde GI belirtiler, 40 mg/kg üzerinde kardiyotoksisite ve >60 mg/kg üzerinde nöbet riski oluşturur.'
    },
    {
      q: 'Erkek kedide üretral obstrüksiyona bağlı K+ >6.5 mEq/L hiperkalemide ilk tercih kardiyoprotektif ajan hangisidir?',
      options: ['Furosemid', 'Kalsiyum Glukonat %10 IV', 'Amoksisilin', 'Meloksikam'],
      correct: 1,
      explanation: 'Kalsiyum glukonat %10 (0.5–1.0 mL/kg yavaş IV, EKG eşliğinde) potasyumu düşürmese de miyokard zar potansiyelini stabilize ederek arresti önler.'
    }
  ]
};
