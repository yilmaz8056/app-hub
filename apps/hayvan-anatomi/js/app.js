/* ==========================================================================
   app.js – Sahne, arayüz, etkileşim ve gerçek 3B müze taramaları (.glb)
   ========================================================================== */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const LAYERS = {
    skin: ['Deri / Tüy / Pul', 'Integumentum', '#d9a066'], muscle: ['Kas sistemi', 'Systema musculare', '#e0524d'],
    bone: ['İskelet', 'Systema skeletale', '#eadfc2'], organ: ['İç organlar', 'Viscera', '#e88fa0'],
    vessel: ['Damar sistemi', 'Systema cardiovasculare', '#3b82f6'], nerve: ['Sinir sistemi', 'Systema nervosum', '#facc15']
  };
  const ANIMALS = [
    { id: 'dog', em: '🐕', name: 'Köpek', latin: 'Canis lupus familiaris', cfg: QUAD.dog, build: () => buildQuadruped(QUAD.dog) },
    { id: 'cat', em: '🐈', name: 'Kedi', latin: 'Felis catus', cfg: QUAD.cat, build: () => buildQuadruped(QUAD.cat) },
    { id: 'horse', em: '🐎', name: 'At', latin: 'Equus ferus caballus', cfg: QUAD.horse, build: () => buildQuadruped(QUAD.horse) },
    { id: 'cow', em: '🐄', name: 'Sığır', latin: 'Bos taurus', cfg: QUAD.cow, build: () => buildQuadruped(QUAD.cow) },
    { id: 'eagle', em: '🦅', name: 'Kartal', latin: 'Aquila chrysaetos', cfg: BIRD, build: () => buildBird(BIRD) },
    { id: 'fish', em: '🐟', name: 'Alabalık', latin: 'Oncorhynchus mykiss', cfg: FISH, build: () => buildFish(FISH) }
  ];

  /* ---------- Gerçek 3B Müze Taramaları (Smithsonian Omurgalı Zoolojisi CC0 .glb) ---------- */
  const SCANS = [
    {
      id: 'scan_canis', scanKey: 'canis', isScan: true, em: '🐺', name: 'Köpekgil Kafatası', short: 'Canidae Osteoloji',
      latin: 'Canis (Smithsonian USNM 299765 3B Osteoloji)',
      docRot: [-0.6245772, 0.0981303, -0.0144845, 0.774638], ry: 0, scaleSize: 1.55, y0: .18,
      cfg: {
        view: { t: [0, .55, 0], d: 2.35 }, skinOpacity: .32,
        facts: [
          'Kaynak: Smithsonian Ulusal Doğa Tarihi Müzesi (USNM 299765) gerçek 3B lazer/fotogrametri taraması (CC0).',
          '150.000 üçgen yüksek çözünürlüklü ağ ve 1024×1024 PBR yüzey dokusu içerir.',
          'Köpekgillerin (Canidae) karakteristik uzun rostrumu, geniş zigomatik arkları, karnasiyal dişleri (P4) ve belirgin sagittal kristası birebir taranmıştır.'
        ]
      },
      zones: [
        { name: 'Üst Çene ve Kesici-Köpek Dişleri', latin: 'Os incisivum, maxilla et dentes canini', desc: 'Avı yakalamaya ve kavramaya yarayan güçlü üst köpek dişleri (canini) ile kesici diş arkı.', fn: (x, y, z) => (x > .68 || x < .24) && y < .56 },
        { name: 'Premolar ve Karnasiyal Diş Arkı', latin: 'Dentes premolares et sectorius (P4)', desc: 'Et ve kemik kırmaya özelleşmiş üst 4. premolar (karnasiyal) ve azı dişleri dizisi.', fn: (x, y, z) => x >= .24 && x <= .68 && y < .38 },
        { name: 'Nazal Kemik ve Rostrum Sırtı', latin: 'Os nasale et processus frontalis maxillae', desc: 'Koku alma epiteli (konkalar) ile dolu geniş burun boşluğunun üst kemik çatısı.', fn: (x, y, z) => (x > .52 || x < .38) && y >= .38 && z > .24 && z < .76 },
        { name: 'Zigomatik Ark (Elmacık Kemeri)', latin: 'Arcus zygomaticus', desc: 'Güçlü çiğneme kaslarının (m. masseter ve m. temporalis) geçtiği ve bağlandığı yan kemik kemerler.', fn: (x, y, z) => z <= .24 || z >= .76 },
        { name: 'Frontal, Parietal ve Sagittal Krista', latin: 'Os frontale, os parietale et crista sagittalis externa', desc: 'Beyin kutusunun (neurocranium) üst duvarı ve temporal kasların tutunduğu yüksek orta ibik.', fn: (x, y, z) => y >= .52 },
        { name: 'Oksipital Bölge ve Kraniyum Tabanı', latin: 'Os occipitale, condyli occipitales et basicranium', desc: 'Atlas omuruyla eklemleşen oksipital kondiller, foramen magnum ve timpanik bulla bölgesi.', fn: () => true }
      ]
    },
    {
      id: 'scan_cat', scanKey: 'cat', isScan: true, em: '🐅', name: 'Kedigil Kafatası', short: 'Felidae Osteoloji',
      latin: 'Feliformia (Smithsonian USNM 3B Osteoloji)',
      docRot: [-0.6401193, -0.1668486, -0.1451609, 0.7357562], ry: 0, scaleSize: 1.55, y0: .18,
      cfg: {
        view: { t: [0, .52, 0], d: 2.35 }, skinOpacity: .32,
        facts: [
          'Kaynak: Smithsonian Müzesi (USNM) gerçek 3B kafatası ve alt çene taraması (CC0).',
          'Kedigiller ve feliform etoburlara özgü kısa yüz (brakiokranik yapı), gelişmiş üst kanin dişler ve güçlü zigomatik kemer birebir taranmıştır.',
          'Bölgelere tıklayarak diş, çene, zigomatik kemer ve beyin kutusu bölümlerini ayrı ayrı inceleyebilirsiniz.'
        ]
      },
      zones: [
        { name: 'Üst Kanin Dişler ve Maksilla', latin: 'Maxilla et dentes canini superiores', desc: 'Uzamış, yanlardan yassı üst köpek dişleri ve bunların köklerini barındıran derin maksilla kemiği.', fn: (x, y, z) => (x < .32 || x > .68) && y >= .34 && y < .68 },
        { name: 'Alt Çene (Mandibula)', latin: 'Mandibula et corpus mandibulae', desc: 'Güçlü ısırma kolunu oluşturan alt çene gövdesi ve koronoid çıkıntı.', fn: (x, y, z) => y < .38 },
        { name: 'Orbita Çevresi ve Frontal Kemik', latin: 'Orbita et os frontale', desc: 'İleriye dönük dürbün görüşü (binoküler vizyon) sağlayan geniş göz çukuru ve alın kemiği.', fn: (x, y, z) => x >= .32 && x <= .68 && y >= .56 },
        { name: 'Zigomatik Ark (Çiğneme Kemeri)', latin: 'Arcus zygomaticus', desc: 'Kısa ve dışa kavisli elmacık kemeri; ısırma kuvvetini artıran masseter kasına geniş alan sağlar.', fn: (x, y, z) => z <= .24 || z >= .76 },
        { name: 'Nörokraniyum ve Sagittal Krista', latin: 'Neurocranium, os parietale et crista sagittalis', desc: 'Beyin yarımkürelerini koruyan kraniyum kubbesi ve temporal kas tutunma sırtı.', fn: (x, y, z) => y >= .48 },
        { name: 'Oksipital ve Bazikraniyum Bölgesi', latin: 'Os occipitale et os temporale', desc: 'Boyun kaslarının güçlü şekilde bağlandığı ense duvarı ve kafa tabanı.', fn: () => true }
      ]
    },
    {
      id: 'scan_cetacean', scanKey: 'cetacean', isScan: true, em: '🐬', name: 'Yunus / Balina', short: 'Cetacea Kafatası',
      latin: 'Globicephala melas (Smithsonian USNM VZ 20957)',
      docRot: [0, 0, 0, 1], ry: Math.PI / 2, scaleSize: 1.65, y0: .14,
      cfg: {
        view: { t: [0, .52, 0], d: 2.55 }, skinOpacity: .32,
        facts: [
          'Kaynak: Smithsonian Ulusal Doğa Tarihi Müzesi Omurgalı Zoolojisi (USNM VZ 20957) Deniz Memelileri Koleksiyonu gerçek 3B taraması (CC0).',
          'Dişli balina ve yunuslara (Odontoceti – Globicephala melas) özgü teleskopik kafatası, ekolokasyon kavunu (melon) yatağı, dorsal hava deliği (bony nares) ve homodont konik dişli alt çene birebir taranmıştır.'
        ]
      },
      zones: [
        { name: 'Rostrum (Maksilla ve Premaksilla)', latin: 'Rostrum (Os maxillare et os incisivum)', desc: 'Ekolokasyon organını (melon) destekleyen geniş ve yassı üst çene rostrumu.', fn: (x, y, z) => (x < .38 || x > .66) && y >= .34 && y < .68 },
        { name: 'Alt Çene ve Akustik Pencere (Mandibula)', latin: 'Mandibula et foramen mandibulare (Pan bone)', desc: 'Homodont konik dişleri taşıyan ve arka iç kısmındaki ince kemik duvarıyla (akustik pencere) sualtı seslerini orta kulağa ileten alt çene.', fn: (x, y, z) => y < .34 },
        { name: 'Dorsal Nazal Açıklık (Hava Deliği)', latin: 'Apertura nasi ossea dorsalis', desc: 'Deniz memelilerinde kafatasının tepe noktasına göç etmiş çift kemik burun açıklığı (blowhole).', fn: (x, y, z) => x >= .38 && x <= .66 && y >= .54 && z > .28 && z < .72 },
        { name: 'Supraorbital Kalkan ve Temporal Çukur', latin: 'Processus supraorbitalis ossis frontalis', desc: 'Göz çukurunu üstten koruyan genişlemiş frontal-maksiller kemik kanatlar.', fn: (x, y, z) => z <= .28 || z >= .72 },
        { name: 'Nörokraniyum Kubbesi ve Oksipital Kondiller', latin: 'Neurocranium, os supraoccipitale et condyli occipitales', desc: 'Teleskopik biçimde öne doğru sıkışmış yüksek beyin kutusu ve atlasla eklemleşen oksipital kondiller.', fn: () => true }
      ]
    },
    {
      id: 'scan_tortoise', scanKey: 'tortoise', isScan: true, em: '🐢', name: 'Kaplumbağa', short: 'Testudines İskelet',
      latin: 'Geochelone carbonaria (Smithsonian USNM 222486)',
      docRot: [-0.7071068, 0, 0, 0.7071068], ry: Math.PI / 2, scaleSize: 1.75, y0: .08,
      cfg: {
        view: { t: [0, .48, 0], d: 2.75 }, skinOpacity: .32,
        facts: [
          'Kaynak: Smithsonian Ulusal Doğa Tarihi Müzesi Herpetoloji / Omurgalı Zoolojisi Koleksiyonu (USNM 222486) gerçek 3B taraması (CC0).',
          'Testudines takımına özgü kaburgalar ve omurların dermal plaklarla kaynaşmasıyla oluşan üst kabuk (carapax), alt kabuk (plastron) ve göğüs kafesinin içinde yer alan omuz/kalça kemerleri birebir taranmıştır.'
        ]
      },
      zones: [
        { name: 'Dorsal Karapaks Kubbesi (Kaynaşmış Kaburga ve Omurlar)', latin: 'Carapax (Ossa costalia et neuralia)', desc: 'Torasik omurlar ve kaburgaların dermal kemik plaklarla birleşerek oluşturduğu koruyucu kubbe.', fn: (x, y, z) => y >= .52 && z > .22 && z < .78 },
        { name: 'Periferal (Marjinal) Kabuk Kemeri ve Köprü', latin: 'Ossa peripheralia et pons', desc: 'Üst karapaks ile alt plastronu yanlarda birbirine bağlayan marjinal kemik plaklar.', fn: (x, y, z) => z <= .22 || z >= .78 },
        { name: 'Ventral Plastron ve İç Kemer Yatağı', latin: 'Plastron, cingulum pectorale et pelvinum', desc: 'Göğüs kafesinin altında yer alan yassı plastron tabanı ve kaplumbağalara özgü olarak kaburgaların iç kısmında bulunan omuz-kalça kemeri.', fn: (x, y, z) => y < .36 },
        { name: 'Kraniyal Karapaks Açıklığı (Boyun ve Ön Bacak Çıkışı)', latin: 'Apertura carapacis cranialis (Nuchal bölge)', desc: 'Boyun omurlarının (S-biçimli retraksiyon) ve ön bacakların kabuk dışına çıktığı ön kemer.', fn: (x, y, z) => x < .35 },
        { name: 'Kaudal Karapaks ve Pelvik Açıklık', latin: 'Apertura carapacis caudalis (Pygale bölgesi)', desc: 'Arka ekstremiteler ve kuyruğun çıktığı arka kabuk açıklığı.', fn: () => true }
      ]
    },
    {
      id: 'scan_shark', scanKey: 'shark', isScan: true, em: '🦈', name: 'Köpekbalığı', short: 'Chondrichthyes',
      latin: 'Carcharhinus altimus (Smithsonian USNM 112589)',
      docRot: [0.4819899, 0.5186049, 0.4949704, -0.5037251], ry: 0, scaleSize: 1.5, y0: .12,
      cfg: {
        view: { t: [0, .58, 0], d: 2.75 }, skinOpacity: .32,
        facts: [
          'Kaynak: Smithsonian Ulusal Doğa Tarihi Müzesi (USNM 112589) kıkırdaklı balık osteoloji koleksiyonu gerçek 3B taraması (CC0).',
          'Köpekbalıklarına (Selachii) özgü kalsifiye kıkırdak çene kemerleri (palatoquadratum ve Meckel kıkırdağı) ile çok sıralı yenilenebilir üçgen diş dizileri birebir taranmıştır.'
        ]
      },
      zones: [
        { name: 'Üst Çene Kemeri (Palatoquadratum)', latin: 'Cartilago palatoquadrata', desc: 'Kafatasına bağlarla asılı olan ve testere kenarlı üst kesici diş sıralarını taşıyan üst çene kıkırdağı.', fn: (x, y, z) => y >= .52 && (x > .22 && x < .78) },
        { name: 'Alt Çene Kemeri (Meckel Kıkırdağı)', latin: 'Cartilago mandibularis (Meckel)', desc: 'Avı kavrayan ve güçlü ısırma kuvvetini ileten alt çene kıkırdak yayı.', fn: (x, y, z) => y < .42 && (x > .22 && x < .78) },
        { name: 'Çok Sıralı Aktif ve Yedek Diş Serisi', latin: 'Dentes selachii (konveyor diş dizisi)', desc: 'Öndeki dişler kırıldıkça arkadan öne doğru kayarak yerini alan çok sıralı yedek diş bataryası.', fn: (x, y, z) => y >= .42 && y < .52 && (x > .25 && x < .75) },
        { name: 'Sol Çene Eklemi (Kuadratomandibular Eklem)', latin: 'Articulatio quadratomandibularis sinistra', desc: 'Üst ve alt çene kıkırdaklarının birleştiği sol menteşe bölgesi ve bağ dokusu.', fn: (x, y, z) => x <= .25 },
        { name: 'Sağ Çene Eklemi (Kuadratomandibular Eklem)', latin: 'Articulatio quadratomandibularis dextra', desc: 'Üst ve alt çene kıkırdaklarının birleştiği sağ menteşe bölgesi.', fn: () => true }
      ]
    },
    {
      id: 'scan_diodon', scanKey: 'diodon', isScan: true, em: '🐡', name: 'Kirpi Balığı', short: 'Teleostei Osteoloji',
      latin: 'Diodon hystrix (Smithsonian USNM 195928 Osteoloji)',
      docRot: [-0.7071068, 0, 0, 0.7071068], ry: Math.PI, scaleSize: 1.65, y0: .18,
      cfg: {
        view: { t: [0, .48, 0], d: 2.35 }, skinOpacity: .32,
        facts: [
          'Kaynak: Smithsonian Müzesi (USNM 195928) Omurgalı Zoolojisi Balık Osteolojisi Koleksiyonu gerçek 3B taraması (CC0).',
          'Diodontidae ("iki dişli") familyasına adını veren kaynaşmış papağan gagası benzeri çene dişleri, geniş orbita ve kemik diken kökleri net olarak görülür.'
        ]
      },
      zones: [
        { name: 'Kaynaşmış Gaga Dişleri ve Çene Aparatı', latin: 'Premaxilla, dentale et lamina dentalis', desc: 'Kabuklu deniz canlılarını (yengeç, deniz kestanesi) kırmak için orta hatta birleşip tek bir gaga oluşturan güçlü diş plakaları.', fn: (x, y, z) => (x < .26 || x > .74) && y < .65 },
        { name: 'Nörokraniyum ve Geniş Orbita Çukuru', latin: 'Neurocranium, os frontale et orbita', desc: 'Büyük göz kürelerini barındıran kemik orbita çatısı ve beyni koruyan kraniyum.', fn: (x, y, z) => y >= .55 && (x < .46 || x > .54) },
        { name: 'Operkular Seri ve Solungaç Kemeri', latin: 'Operculum, preoperculum et arcus branchiales', desc: 'Solungaç odasını örten yan kapak kemikleri ve su pompalama mekanizması.', fn: (x, y, z) => z <= .24 || z >= .76 },
        { name: 'Omurga Sütunu ve Pektoral Kemer', latin: 'Columna vertebralis et cleithrum', desc: 'Gövde eksenini oluşturan omurlar ve göğüs yüzgeci kemeri.', fn: (x, y, z) => x >= .28 && x <= .72 && y >= .34 },
        { name: 'Bazikraniyum ve Dermal Diken Kökleri', latin: 'Basicranium et spinae dermales', desc: 'Alt kafa tabanı ve savunma amaçlı dikleşen üç köklü deri dikenlerinin kemik tabanları.', fn: () => true }
      ]
    }
  ];

  const st = { exp: 0, skinOp: .16, anim: true, wire: false, xray: false, theme: 'studio', pins: false, clinic: false, iso: false, sel: null, layers: { skin: false, muscle: false, bone: true, organ: true, vessel: true, nerve: true }, sect: { on: false, axis: 'z', pos: 0, inv: false } };
  const quiz = { on: false, mode: 'std', target: null, ok: 0, tot: 0, timer: null };
  const meas = { on: false, mode: 'dist', pts: [], items: [], tempSpheres: [] };
  const split = { on: false, rightId: 'scan_cat', root2: null, bbox2: new T.Box3(), size2: 1 };
  const draw = { on: false, tool: 'pen', color: '#ef4444', strokes: [], cur: null };
  const tour = { on: false, idx: 0, step: 0, auto: false, timer: null, list: [] };
  const bio = { on: false, spd: 1, amp: 1 };
  const morph = { skull: 0, bcs: 5, age: 1 };
  const sim = { on: false, idx: 0 };
  const rec = { on: false, mr: null, chunks: [], timer: null, sec: 0, prevAuto: false };
  const ausc = { on: false, playing: false, mode: 'normal', bpm: 84, ctx: null, nextBeat: 0, phase: 0, hist: new Array(180).fill(0) };
  const flow = { on: false, points: null, data: [] };
  const osteo = { on: false, frac: 'transverse', imp: 'plate', count: 0 };
  const block = { on: false, idx: 0, dose: 2.0, activeName: null };
  const usg = { on: false, preset: 'heart', doppler: false, gain: 65, pt: null };
  const surg = { on: false, idx: 0, suture: 'interrupted', activeName: null };

  // Bölgesel Sinir Bloğu ve Epidural Anestezi Protokolleri
  const NERVE_BLOCKS = {
    dog: [
      { title: 'Lumbosakral Epidural Anestezi (L7–S1)', name: 'Lumbosakral Epidural Anestezi (L7–S1)', nerve: 'Cauda equina & Pelvik/Siyatik sinir kökleri', pos: [.22, .69, .50], recMl: 4.0, maxMl: 6.0, maxDose: 6.0, agent: 'Bupivakain %0.5 + Morfin (0.2 mL/kg)', dur: '4–6 saat', area: 'Arka ekstremiteler, pelvis, perineum ve kaudal abdomen cerrahisi (TPLO, kalça, kastrasyon).' },
      { title: 'İnfraorbital Sinir Bloğu (Foramen infraorbitale)', name: 'İnfraorbital Sinir Bloğu (Foramen infraorbitale)', nerve: 'Nervus infraorbitalis (CN V2 – Maksiller dal)', pos: [.84, .68, .62], recMl: 1.0, maxMl: 1.5, maxDose: 1.5, agent: 'Lidokain %2 veya Bupivakain %0.5 (0.5–1.5 mL)', dur: '2–4 saat', area: 'Üst çene kesici, kanin ve premolar dişler (P1–P3), üst dudak ve burun sırtı analjezisi.' },
      { title: 'Mandibuler Alveolar Sinir Bloğu (Foramen mandibulare)', name: 'Mandibuler Alveolar Sinir Bloğu (Foramen mandibulare)', nerve: 'Nervus alveolaris inferior (CN V3)', pos: [.78, .58, .64], recMl: 1.0, maxMl: 1.5, maxDose: 1.5, agent: 'Bupivakain %0.5 (1.0–1.5 mL)', dur: '3–5 saat', area: 'Alt çene tüm dişleri (I1–M3), mandibula gövdesi ve alt dudak cerrahisi.' },
      { title: 'Brakiyal Pleksus Bloğu (Aksiller Yaklaşım)', name: 'Brakiyal Pleksus Bloğu (Aksiller Yaklaşım)', nerve: 'Plexus brachialis (C6–T2 kökleri: N. radialis, medianus, ulnaris)', pos: [.66, .52, .64], recMl: 3.5, maxMl: 5.0, maxDose: 5.0, agent: 'Bupivakain %0.5 + Lidokain %2 (3–5 mL)', dur: '4–6 saat', area: 'Dirsek eklemi ve distal ön ekstremite (radius/ulna kırıkları, karpal artrodez).' }
    ],
    cat: [
      { title: 'Sakrokoksigeal / Lumbosakral Epidural Blok', name: 'Sakrokoksigeal / Lumbosakral Epidural Blok', nerve: 'Cauda equina & N. pudendus (S1–Cd1)', pos: [.20, .66, .50], recMl: 0.8, maxMl: 1.5, maxDose: 1.5, agent: 'Lidokain %2 (0.1–0.2 mL/kg) veya Bupivakain', dur: '1.5–4 saat', area: 'FLUTD üretral tıkanıklık kateterizasyonu, perineal üretrostomi ve kuyruk ampütasyonu.' },
      { title: 'İnfraorbital & Maksiller Dental Blok', name: 'İnfraorbital & Maksiller Dental Blok', nerve: 'Nervus infraorbitalis (Kedi kısa infraorbital kanal)', pos: [.82, .66, .60], recMl: 0.3, maxMl: 0.5, maxDose: 0.5, agent: 'Bupivakain %0.5 (0.2–0.3 mL – Globus perforasyonuna dikkat!)', dur: '3–5 saat', area: 'Kedi FORL diş çekimleri, üst kanin ve premolar cerrahisi.' }
    ],
    horse: [
      { title: 'Palmar Dijital Sinir Bloğu (Bukağılık Altı)', name: 'Palmar Dijital Sinir Bloğu (Bukağılık Altı)', nerve: 'Nn. digitales palmares medialis et lateralis', pos: [.68, .12, .62], recMl: 2.0, maxMl: 3.0, maxDose: 3.0, agent: 'Mepivakain %2 (1.5–2 mL / nokta)', dur: '90–120 dk', area: 'Naviküler bursa, distal falanks (P3) tabanı ve topuk bölgesi topallık tanısı.' },
      { title: 'Abaksiyal Sesamoid Sinir Bloğu', name: 'Abaksiyal Sesamoid Sinir Bloğu', nerve: 'Palmar dijital sinirler + dorsal dallar (Proksimal sesamoid düzeyi)', pos: [.68, .20, .62], recMl: 2.5, maxMl: 4.0, maxDose: 4.0, agent: 'Mepivakain %2 (2–3 mL)', dur: '2 saat', area: 'Tüm toynak kapsülü, koroner bant, P1–P2–P3 falankslar ve bukağılık eklemi.' },
      { title: 'Paravertebral Torakolumbal Blok (T18–L2)', name: 'Paravertebral Torakolumbal Blok (T18–L2)', nerve: 'T18, L1 ve L2 spinal sinirlerin dorsal/ventral dalları', pos: [.42, .78, .66], recMl: 8.0, maxMl: 12.0, maxDose: 12.0, agent: 'Lidokain %2 (10–15 mL / segment)', dur: '90 dk', area: 'Ayakta sağ/sol açlık çukuru (fossa paralumbalis) laparotomisi ve sekum cerrahisi.' },
      { title: 'Kaudal Epidural Anestezi (Co1–Co2)', name: 'Kaudal Epidural Anestezi (Co1–Co2)', nerve: 'Kaudal sakral ve koksigeal sinirler', pos: [.14, .76, .50], recMl: 5.5, maxMl: 8.0, maxDose: 8.0, agent: 'Lidokain %2 + Ksilazin (5–8 mL)', dur: '2–3 saat', area: 'Perineum, rektum, vulva ve obstetrik müdahaleler (arka bacak motor kaybı olmadan).' }
    ],
    cow: [
      { title: 'Proksimal Paravertebral Sinir Bloğu (Farquharson – T13, L1, L2)', name: 'Proksimal Paravertebral Sinir Bloğu (Farquharson – T13, L1, L2)', nerve: 'T13, L1 ve L2 spinal sinirlerin dorsal ve ventral dalları', pos: [.38, .78, .66], recMl: 8.0, maxMl: 10.0, maxDose: 10.0, agent: 'Lidokain %2 (10–15 mL / her intertransvers aralık)', dur: '90–120 dk', area: 'Ayakta sol/sağ açlık çukuru (fossa paralumbalis) rumenotomi, abomasum deplasmanı (LDA/RDA) ve sezaryen cerrahisi.' },
      { title: 'Kornual Sinir Bloğu (Boynuz Kesimi Anestezisi)', name: 'Kornual Sinir Bloğu (Boynuz Kesimi Anestezisi)', nerve: 'Ramus zygomaticotemporalis (N. lacrimalis / CN V1 dalı)', pos: [.86, .84, .68], recMl: 5.0, maxMl: 8.0, maxDose: 8.0, agent: 'Lidokain %2 (5–10 mL, temporal sırtın hemen altı)', dur: '2 saat', area: 'Boynuz tabanı (processus cornualis) ve çevresindeki derinin desensitizasyonu (dehorning).' },
      { title: 'Kaudal Sakrokoksigeal Epidural Blok (S5–Cd1 / Cd1–Cd2)', name: 'Kaudal Sakrokoksigeal Epidural Blok (S5–Cd1 / Cd1–Cd2)', nerve: 'Sakral ve kaudal spinal sinirler (N. pudendus, nn. haemorrhoidales)', pos: [.14, .74, .50], recMl: 5.0, maxMl: 7.0, maxDose: 7.0, agent: 'Lidokain %2 (5–7 mL – Sığır ayakta kalır)', dur: '1.5–2.5 saat', area: 'Güç doğum (distosi) müdahaleleri, prolapsus uteri/vaginae redüksiyonu ve perineum cerrahisi.' },
      { title: 'Bier Bloğu (İntravenöz Rejyonel Dijital Anestezi – IVRA)', name: 'Bier Bloğu (İntravenöz Rejyonel Dijital Anestezi – IVRA)', nerve: 'Distal ekstremite tüm dijital sinir uçları (V. digitalis dorsalis communis)', pos: [.66, .14, .64], recMl: 8.0, maxMl: 10.0, maxDose: 10.0, agent: 'Adrenalinsiz Lidokain %2 (15–20 mL, turnike altında)', dur: 'Turnike süresince (maks 60 dk)', area: 'Çift tırnak (ungula) amputasyonu, solea ülseri ve interdijital nekrobasilloz cerrahisi.' }
    ],
    _default: [
      { title: 'Trigeminal / İnfraorbital Kraniyal Sinir Bloğu', name: 'Trigeminal / İnfraorbital Kraniyal Sinir Bloğu', nerve: 'Nervus trigeminus (CN V2/V3 dalları)', pos: [.72, .56, .62], recMl: 1.5, maxMl: 3.0, maxDose: 3.0, agent: 'Lidokain %2 veya Bupivakain %0.5', dur: '2–4 saat', area: 'Rostral çene, diş arkı ve kraniyal bölge rejyonel analjezisi.' },
      { title: 'Periferik Spinal / Epidural Blok', name: 'Periferik Spinal / Epidural Blok', nerve: 'Radices spinales & periferik pleksus', pos: [.32, .62, .54], recMl: 2.5, maxMl: 5.0, maxDose: 5.0, agent: 'Bupivakain %0.5', dur: '3–5 saat', area: 'Gövde ve kaudal segment rejyonel anestezisi.' }
    ]
  };

  // Operatif Cerrahi İnsizyon ve Sütür Protokolleri
  const SURG_DB = {
    dog: [
      { title: 'Ventral Mediyan Keliotomi (Linea Alba Laparotomisi)', name: 'Ventral Mediyan Keliotomi (Linea Alba Laparotomisi)', p1: [.56, .36, .50], p2: [.32, .36, .50], layers: 'Deri → Subkutan Doku → Linea Alba (M. rectus abdominis fasyası) → Falciform Yağ / Periton', recSuture: 'Linea alba: PDS II 2-0 (Basit Sürekli) · Subkutis: Monocryl 3-0 · Deri: Monofilament Naylon / Stapler', ind: 'Gastrotomi, splenektomi, enterotomi, sistotomi ve ovariohisterektomi için standart karın yaklaşımı.', notes: 'Gastrotomi, splenektomi, enterotomi, sistotomi ve ovariohisterektomi için standart karın yaklaşımı.' },
      { title: 'Sol 5. İnterkostal Lateral Torakotomi', name: 'Sol 5. İnterkostal Lateral Torakotomi', p1: [.62, .66, .74], p2: [.62, .40, .74], layers: 'Deri → M. latissimus dorsi → M. serratus ventralis → M. intercostalis externus/internus → Plevra', recSuture: 'Kaburga yaklaştırma: PDS II 0/1 (Sirkumkostal) · Kas katları: Vicryl/PDS 2-0 · Deri: Ford Kilitli / Basit Ayrı', ind: 'PDA ligasyonu, perikardiyektomi ve akciğer lobektomisi için standart göğüs kafesi yaklaşımı.', notes: 'PDA ligasyonu, perikardiyektomi ve akciğer lobektomisi için standart göğüs kafesi yaklaşımı.' },
      { title: 'Kraniolateral Femur Diyafiz & Kalça Yaklaşımı', name: 'Kraniolateral Femur Diyafiz & Kalça Yaklaşımı', p1: [.25, .64, .74], p2: [.25, .38, .74], layers: 'Deri → Fascia lata → M. biceps femoris (kaudale) ile M. vastus lateralis (kraniyale) arası septum', recSuture: 'Fascia lata: PDS II 2-0 (Sürekli/Ayrı) · Subkutis: Monocryl 3-0 · Deri: Basit Ayrı / Stapler', ind: 'Femur kırığı DCP plak/pin osteosentezi ve femur başı ostektomisi (FHO) yaklaşımı.', notes: 'Femur kırığı DCP plak/pin osteosentezi ve femur başı ostektomisi (FHO) yaklaşımı.' }
    ],
    cat: [
      { title: 'Ventral Mediyan Laparotomi (Ovariohisterektomi / Sistotomi)', name: 'Ventral Mediyan Laparotomi (Ovariohisterektomi / Sistotomi)', p1: [.52, .38, .50], p2: [.28, .38, .50], layers: 'Deri → Subkutis → Linea Alba → Periton', recSuture: 'Linea alba: PDS II 3-0 · İntradermal: Monocryl 4-0 gömülü sütür', ind: 'Kedilerde linea alba net ve ince olduğundan atravmatik kapatma uygulanır.', notes: 'Kedilerde linea alba net ve ince olduğundan atravmatik kapatma uygulanır.' },
      { title: 'Sol/Sağ Lateral Flank Ovariyektomi İnsizyonu', name: 'Sol/Sağ Lateral Flank Ovariyektomi İnsizyonu', p1: [.36, .58, .72], p2: [.36, .46, .72], layers: 'Deri → M. obliquus externus/internus/transversus abdominis (Künt kas ayırma)', recSuture: 'Kas fasyası: PDS/Monocryl 3-0 · Deri: 2–3 adet Basit Ayrı sütür', ind: 'Meme hiperplazisi olan kedilerde tercih edilen minimal invaziv paralumbal yaklaşım.', notes: 'Meme hiperplazisi olan kedilerde tercih edilen minimal invaziv paralumbal yaklaşım.' }
    ],
    horse: [
      { title: 'Sağ Fossa Paralumbalis (Açlık Çukuru) Flank Laparotomisi', name: 'Sağ Fossa Paralumbalis (Açlık Çukuru) Flank Laparotomisi', p1: [.36, .72, .76], p2: [.36, .50, .76], layers: 'Deri → Fascia trunci → M. obliquus externus → M. obliquus internus → M. transversus → Periton', recSuture: 'Kas katları: Vicryl/PDS No:1 · Deri: Supramid / Prolene No:1 (Ford Kilitli Dikiş)', ind: 'Ayakta sedasyon ve paravertebral blok altında sekum/kolon eksplorasyonu ve nefrosplenik girişimler.', notes: 'Ayakta sedasyon ve paravertebral blok altında sekum/kolon eksplorasyonu ve nefrosplenik girişimler.' },
      { title: 'Ventral Mediyan Kolik Keliotomisi', name: 'Ventral Mediyan Kolik Keliotomisi', p1: [.56, .38, .50], p2: [.32, .38, .50], layers: 'Deri → Tunica flava abdominis → Linea alba (10–15 mm kalın fibroz hat) → Periton', recSuture: 'Linea alba: USP No:2 veya Çift kat PDS (Basit Sürekli) · Deri: Cerrahi Stapler / Basit Ayrı', ind: 'Akut strangülasyon ve volvulus kolik cerrahisinde standart yaklaşım.', notes: 'Akut strangülasyon ve volvulus kolik cerrahisinde standart yaklaşım.' }
    ],
    cow: [
      { title: 'Sol Fossa Paralumbalis Laparotomisi & Rumenotomi (TRP Cerrahisi)', name: 'Sol Fossa Paralumbalis Laparotomisi & Rumenotomi (TRP Cerrahisi)', p1: [.36, .72, .78], p2: [.36, .48, .78], layers: 'Deri → Tunica flava → M. obliquus externus/internus → M. transversus abdominis → Periton → Rumen Dorsal Kesesi', recSuture: 'Rumen duvarı: Çift kat Lembert / Cushing (PDS No:1) · Kaslar: Sürekli Vicryl No:1 · Deri: Ford İnterlocking (Reverdin)', ind: 'Travmatik retiküloperitonitis (TRP / yabancı cisim), köpüklü timpani, sol abomasum deplasmanı (LDA) ve sezaryen yaklaşımı.', notes: 'Travmatik retiküloperitonitis (TRP / yabancı cisim), köpüklü timpani, sol abomasum deplasmanı (LDA) ve sezaryen yaklaşımı.' },
      { title: 'Sağ Fossa Paralumbalis Omasopeksi / Abomasopeksi İnsizyonu', name: 'Sağ Fossa Paralumbalis Omasopeksi / Abomasopeksi İnsizyonu', p1: [.38, .70, .22], p2: [.38, .48, .22], layers: 'Deri → Sağ paralumbal karın kasları → Periton → Omentum majus ("Sow ear" piloropeksi)', recSuture: 'Abomasopeksi: Poliamid No:2 · Karın duvarı: 3 kat sürekli PDS No:1 · Deri: Ford Kilitli Dikiş', ind: 'Sağ/Sol abomasum deplasmanı (LDA/RDA), abomasum volvulusu ve sekum dilatasyonu cerrahisi.', notes: 'Sağ/Sol abomasum deplasmanı (LDA/RDA), abomasum volvulusu ve sekum dilatasyonu cerrahisi.' }
    ],
    _default: [
      { title: 'Standart Anatomik & Operatif Kesi Yaklaşımı', name: 'Standart Anatomik & Operatif Kesi Yaklaşımı', p1: [.55, .45, .58], p2: [.35, .45, .58], layers: 'Yüzeyel Örtü → Fasiya / Kas Katmanı → Derin Anatomik Boşluk', recSuture: 'Derin katman: Emilimli Monofilament 2-0 · Yüzeyel: Basit Ayrı Naylon', ind: 'Bölgesel anatomik eksplorasyon ve cerrahi simülasyon kesisi.', notes: 'Bölgesel anatomik eksplorasyon ve cerrahi simülasyon kesisi.' }
    ]
  };

  // Türlere Göre Fizyolojik Kalp Atım Hızları (BPM)
  const SPECIES_BPM = { dog: 90, cat: 140, horse: 38, cow: 65, eagle: 180, fish: 54, scan_canis: 80, scan_cat: 110, scan_cetacean: 48, scan_tortoise: 34, scan_shark: 42, scan_diodon: 64 };

  // Veteriner Odontogram ve Dental Formül Veritabanı
  const DENTAL_DB = {
    dog: {
      formula: '2 × (I 3/3, C 1/1, P 4/4, M 2/3) = 42 Kalıcı Diş',
      sum: 'Köpeklerde heterodont, difiyodont ve brakiyodont (kısa taçlı, gelişmiş köklü) diş yapısı bulunur. Üst 4. premolar (108/208) ve alt 1. molar (309/409) et kesmeye özelleşmiş sektoryal (karnasiyal) dişlerdir.',
      upper: [
        { code: 'I1', tri: '101/201', name: '1. Üst Kesici Diş (Dens incisivus I)', roots: 1, erupt: '3–4 ay', path: 'Periodontal plak birikimi ve yaşa bağlı yonca yaprağı (fleur-de-lis) loblarının silinmesi (1.5–2.5 yaş).' },
        { code: 'I2', tri: '102/202', name: '2. Üst Kesici Diş (Dens incisivus II)', roots: 1, erupt: '4 ay', path: 'Orta kesici diş; tüberkül aşınması 3.5–4.5 yaş tahmininde kullanılır.' },
        { code: 'I3', tri: '103/203', name: '3. Üst Kesici Diş (Dens incisivus III)', roots: 1, erupt: '4–5 ay', path: 'Konik yan kesici diş; kırıklarında pulpa ekspozisyonu sık görülür.' },
        { code: 'C', tri: '104/204', name: 'Üst Kanin / Köpek Dişi (Dens caninus)', roots: 1, erupt: '5–6 ay', path: 'Oronazal fistül: Üst kanin kökünün periapikal enfeksiyonu nazal boşluğa açılarak kronik burun akıntısı yapar. Küçük ırklarda kalıcı süt kanin (persistent deciduous) sıktır.' },
        { code: 'P1', tri: '105/205', name: '1. Üst Premolar', roots: 1, erupt: '4–5 ay', path: 'Tek köklü küçük premolar; süt dişi öncülü yoktur.' },
        { code: 'P2', tri: '106/206', name: '2. Üst Premolar', roots: 2, erupt: '5–6 ay', path: 'Çift köklü premolar; furkasyon lezyonları açısından muayene edilir.' },
        { code: 'P3', tri: '107/207', name: '3. Üst Premolar', roots: 2, erupt: '5–6 ay', path: 'Karnasiyal dişin hemen önündeki çift köklü kesici premolar.' },
        { code: 'P4*', tri: '108/208', carn: true, name: '4. Üst Premolar – KARNASIYAL DİŞ', roots: 3, erupt: '4–5 ay', path: '⚠️ MALAR APSE & SLAB FRACTURE: 3 köklü (mesiobukkal, mezopalatinal, distal) en büyük üst diştir. Sert kemik ısırma sonucu taç kırığı ve göz altında şişlikle seyreden infraorbital (malar) apse oluşturur.' },
        { code: 'M1', tri: '109/209', name: '1. Üst Molar', roots: 3, erupt: '5–6 ay', path: '3 köklü öğütücü azı dişi; oklüzal yüzeyi geniş bunodont yapıdadır.' },
        { code: 'M2', tri: '110/210', name: '2. Üst Molar', roots: 3, erupt: '6–7 ay', path: 'Üst arkın en kaudalindeki 3 köklü küçük azı dişi.' }
      ],
      lower: [
        { code: 'I1', tri: '301/401', name: '1. Alt Kesici Diş', roots: 1, erupt: '3–4 ay', path: 'Alt orta kesici; 1.5 yaşında tüberkülü aşınır, mandibuler simfizis komşuluğundadır.' },
        { code: 'I2', tri: '302/402', name: '2. Alt Kesici Diş', roots: 1, erupt: '4 ay', path: '2.5 yaşında tüberkülü aşınır; periodontal cepler açısından hassastır.' },
        { code: 'I3', tri: '303/403', name: '3. Alt Kesici Diş', roots: 1, erupt: '4–5 ay', path: 'Yan kesici diş.' },
        { code: 'C', tri: '304/404', name: 'Alt Kanin / Köpek Dişi', roots: 1, erupt: '5–6 ay', path: 'Derin ve uzun kökü mandibula gövdesinin büyük bölümünü doldurur; çekim sırasında iatrojenik mandibula kırığı riskine dikkat edilmelidir.' },
        { code: 'P1', tri: '305/405', name: '1. Alt Premolar', roots: 1, erupt: '4–5 ay', path: 'Tek köklü birinci küçük azı.' },
        { code: 'P2', tri: '306/406', name: '2. Alt Premolar', roots: 2, erupt: '5–6 ay', path: 'Çift köklü premolar; foramen mentale bu dişin apeksi hizasındadır.' },
        { code: 'P3', tri: '307/407', name: '3. Alt Premolar', roots: 2, erupt: '5–6 ay', path: 'Çift köklü premolar.' },
        { code: 'P4', tri: '308/408', name: '4. Alt Premolar', roots: 2, erupt: '5–6 ay', path: 'Çift köklü büyük premolar.' },
        { code: 'M1*', tri: '309/409', carn: true, name: '1. Alt Molar – ALT KARNASIYAL DİŞ', roots: 2, erupt: '4–5 ay', path: '⚠️ Alt çenenin en büyük dişi (2 kalın kök). Üst P4 ile makas gibi çalışır; kök uçları mandibuler kanala (n. alveolaris inferior) çok yakındır.' },
        { code: 'M2', tri: '310/410', name: '2. Alt Molar', roots: 2, erupt: '5–6 ay', path: 'Çift köklü öğütücü molar.' },
        { code: 'M3', tri: '311/411', name: '3. Alt Molar', roots: 1, erupt: '6–7 ay', path: 'Tek köklü en arka alt azı dişi.' }
      ]
    },
    cat: {
      formula: '2 × (I 3/3, C 1/1, P 3/2, M 1/1) = 30 Kalıcı Diş',
      sum: 'Kediler zorunlu etobur (obligat karnivor) oldukları için öğütücü azı yüzeyleri körelmiş, tüm yan dişler jilet keskinliğinde sektoryal forma dönüşmüştür. Kedilerde P1/P2 (alt) ve P1 (üst) evrimsel olarak kaybolmuştur.',
      upper: [
        { code: 'I1', tri: '101/201', name: '1. Üst Kesici', roots: 1, erupt: '3.5 ay', path: 'Çok küçük kesici diş; tüy tımarlama (grooming) ve küçük et parçalarını sıyırmada görev alır.' },
        { code: 'I2', tri: '102/202', name: '2. Üst Kesici', roots: 1, erupt: '3.5–4 ay', path: 'Orta kesici diş.' },
        { code: 'I3', tri: '103/203', name: '3. Üst Kesici', roots: 1, erupt: '4–4.5 ay', path: 'Yan kesici diş.' },
        { code: 'C', tri: '104/204', name: 'Üst Kanin Dişi', roots: 1, erupt: '5 ay', path: 'Alveolar osteitis (kronik kemik genişlemesi) ve süpererüpsiyon (dişin dışarı doğru uzaması) kedilerde üst kaninlerde sık görülür; dikey olukları karakteristiktir.' },
        { code: 'P2', tri: '106/206', name: '2. Üst Premolar (105 yoktur)', roots: 1, erupt: '4.5–5 ay', path: 'Kedilerde üst 1. premolar (105/205) bulunmaz; ilk yan diş P2 (106/206) olup tek köklüdür.' },
        { code: 'P3', tri: '107/207', name: '3. Üst Premolar', roots: 2, erupt: '5–6 ay', path: '⚠️ FORL (Feline Odontoclastic Resorptive Lesion / Diş Rezorpsiyonu) lezyonlarının en sık başladığı dişlerden biridir.' },
        { code: 'P4*', tri: '108/208', carn: true, name: '4. Üst Premolar – KARNASIYAL DİŞ', roots: 3, erupt: '4–5 ay', path: '⚠️ 3 köklü üst karnasiyal diş. Tartar birikimi, feline kronik gingivostomatit (FCGS) ve infraorbital apse odağıdır.' },
        { code: 'M1', tri: '109/209', name: '1. Üst Molar', roots: 2, erupt: '4–5 ay', path: 'Karnasiyal dişin hemen arkasında gizlenmiş çok küçük, fonksiyonsuz sayılabilecek 1–2 köklü molar.' }
      ],
      lower: [
        { code: 'I1', tri: '301/401', name: '1. Alt Kesici', roots: 1, erupt: '3.5 ay', path: 'Vücuttaki en küçük diş; periodontal hastalıkta erken kaybedilir.' },
        { code: 'I2', tri: '302/402', name: '2. Alt Kesici', roots: 1, erupt: '3.5–4 ay', path: 'Orta alt kesici.' },
        { code: 'I3', tri: '303/403', name: '3. Alt Kesici', roots: 1, erupt: '4–4.5 ay', path: 'Yan alt kesici.' },
        { code: 'C', tri: '304/404', name: 'Alt Kanin Dişi', roots: 1, erupt: '5 ay', path: 'Üst kanin çekimi sonrası üst dudak alt kanine takılarak ülserleşebilir.' },
        { code: 'P3', tri: '307/407', name: '3. Alt Premolar (305/306 yoktur)', roots: 2, erupt: '5–6 ay', path: '⚠️ FORL BÖLGESİ: Kedilerde alt P1 ve P2 yoktur; kanin arkasındaki uzun dişsiz boşluktan (diastema) sonra gelen ilk diş 307/407 olup odontoklastik rezorpsiyonun (Tip 1 ve Tip 2 FORL) en sık görüldüğü diştir.' },
        { code: 'P4', tri: '308/408', name: '4. Alt Premolar', roots: 2, erupt: '5–6 ay', path: 'Çift köklü kesici premolar.' },
        { code: 'M1*', tri: '309/409', carn: true, name: '1. Alt Molar – ALT KARNASIYAL', roots: 2, erupt: '4–5 ay', path: '⚠️ Mezial kökü çok geniş, distal kökü çok ince olan alt karnasiyal diş; FCGS (stomatit) vakalarında tüm kaudal dişlerle birlikte çekimi gerekebilir.' }
      ]
    },
    horse: {
      formula: '2 × (I 3/3, C 0–1/0–1, P 3–4/3, M 3/3) = 40–42 Diş',
      sum: 'Atlarda dişler hipsodont (yüksek taçlı) olup yılda 2–3 mm sürerek aşınmayı dengeler. Kesici dişlerin çiğneme yüzeyindeki "kupa (infundibulum)" aşınması, yıldız izi ve üst I3 yanındaki "Galvayne Oluğu" (10–30 yaş) yaş tayininin temelidir.',
      upper: [
        { code: 'I1', tri: '101/201', name: 'Ön Kesici (Pinces)', roots: 1, erupt: '2.5 yaş', path: 'Kupa (infundibulum) 6 yaşında silinir; 8 yaşında diş yıldızı (dental star) belirir.' },
        { code: 'I2', tri: '102/202', name: 'Orta Kesici (Mitoyennes)', roots: 1, erupt: '3.5 yaş', path: 'Kupa 7 yaşında silinir.' },
        { code: 'I3', tri: '103/203', carn: true, name: 'Köşe Kesici (Coins) – Galvayne Oluğu', roots: 1, erupt: '4.5 yaş', path: '⚠️ YAŞ TAYİNİ: 7 ve 11 yaşlarında çengel (hook), 10 yaşında diş eti sınırında başlayan Galvayne Oluğu (15 yaşta yarıya, 20 yaşta uca ulaşır) bu dişte incelenir.' },
        { code: 'C', tri: '104/204', name: 'Kanin / Dizgin Dişi (Erkeklerde)', roots: 1, erupt: '4–5 yaş', path: 'Aygır ve iğdiş atlarda bulunur, kısraklarda genellikle yoktur veya rudimenterdir.' },
        { code: 'P1', tri: '105/205', carn: true, name: '1. Premolar – Kurt Dişi (Wolf Tooth)', roots: 1, erupt: '6–12 ay', path: '⚠️ kantarma/gem demirine çarparak baş sallama ve ağrı yaptığı için spor atlarında rutin olarak çekilir.' },
        { code: 'P2–P4', tri: '106–108', name: '2–4. Üst Premolar Bataryası', roots: 3, erupt: '2.5–4 yaş', path: 'Üst yan dişlerin bukkal (yanak) kenarlarında keskin mine sivrilikleri oluşur; düzenli diş törpüleme (raspalama / floating) gerektirir.' },
        { code: 'M1–M3', tri: '109–111', name: '1–3. Üst Molar Bataryası', roots: 3, erupt: '1–3.5 yaş', path: 'P4 ve M1–M3 kökleri maksiller sinüs içinde yer alır; kök enfeksiyonları sekonder sinüzite yol açar.' }
      ],
      lower: [
        { code: 'I1–I3', tri: '301–303', name: 'Alt Kesici Diş Arkı', roots: 1, erupt: '2.5–4.5 yaş', path: 'Çiğneme yüzeyi genç atlarda enine oval, orta yaşta yuvarlak, ileri yaşta üçgen ve boyuna oval şekil alır.' },
        { code: 'C', tri: '304/404', name: 'Alt Kanin Dişi', roots: 1, erupt: '4–5 yaş', path: 'İnterdental boşlukta (bars) yer alır; yoğun diş taşı birikebilir.' },
        { code: 'P2–P4', tri: '306–308', name: 'Alt Premolar Bataryası', roots: 2, erupt: '2.5–4 yaş', path: 'Alt yan dişlerde keskin mine uçları lingual (dil) tarafta gelişerek dil ülserlerine neden olur.' },
        { code: 'M1–M3', tri: '309–311', name: 'Alt Molar Bataryası', roots: 2, erupt: '1–3.5 yaş', path: 'Genç atlarda P2–P4 altında "boney swells (eruption cysts)" fizyolojik olarak görülür.' }
      ]
    },
    cow: {
      formula: '2 × (I 0/3, C 0/1, P 3/3, M 3/3) = 32 Kalıcı Diş (Üstte Pulvinus Dentalis)',
      sum: 'Sığırlarda (Ruminantia) üst kesici ve üst kanin dişler tamamen kaybolmuş, yerini sert keratinize Diş Yastığı (Pulvinus dentalis) almıştır. Alt kanin dişi kesici diş şeklini alarak 4. kesici (I4 / köşe kesici) olarak adlandırılır; selenodont (yarımay kıvrımlı) azılar geviş getirmeye özelleşmiştir.',
      upper: [
        { code: 'PAD*', tri: 'Pulvinus', carn: true, name: 'Üst Diş Yastığı (Pulvinus Dentalis – Üst I/C Yoktur)', roots: 0, erupt: 'Doğuşta', path: '⚠️ RÜMİNANT ÖZELLİĞİ: Üst çenede kesici ve kanin diş bulunmaz; dil ile kavranan otlar alt kesiciler ve bu fibröz-keratinize diş yastığı arasında sıkıştırılarak koparılır.' },
        { code: 'P2', tri: '106/206', name: '2. Üst Premolar (105 yoktur)', roots: 3, erupt: '2–2.5 yaş', path: 'Selenodont (yarımay) mine kıvrımlı ilk üst yan diş.' },
        { code: 'P3–P4', tri: '107–108', name: '3–4. Üst Premolar', roots: 3, erupt: '1.5–2.5 yaş', path: 'Geviş getirme (ruminasyon) sırasında yanlara doğru öğütme hareketi yapar.' },
        { code: 'M1–M3', tri: '109–111', name: '1–3. Üst Selenodont Molarlar', roots: 3, erupt: '5 ay – 2.5 yaş', path: 'Geniş maksiller sinüs tabanı ile komşudur.' }
      ],
      lower: [
        { code: 'I1', tri: '301/401', carn: true, name: '1. Alt Kesici (Ön Kesici / Pince) – Yaş Tayini', roots: 1, erupt: '1.5–2 yaş (2 Kapak)', path: '⚠️ Süt I1 düşüp kalıcı I1 çıktığında sığır "2 kapaklı" (18–24 aylık) olarak adlandırılır.' },
        { code: 'I2', tri: '302/402', name: '2. Alt Kesici (İç Orta)', roots: 1, erupt: '2.5–3 yaş (4 Kapak)', path: 'Sürmesiyle hayvan "4 kapaklı" (2.5–3 yaş) olur.' },
        { code: 'I3', tri: '303/403', name: '3. Alt Kesici (Dış Orta)', roots: 1, erupt: '3.5–4 yaş (6 Kapak)', path: 'Sürmesiyle hayvan "6 kapaklı" (3.5–4 yaş) olur.' },
        { code: 'I4 (C)', tri: '304/404', name: '4. Alt Kesici (İnsiziform Alt Kanin)', roots: 1, erupt: '4.5–5 yaş (8 Kapak)', path: 'Evrimsel olarak kesici diş sırasına katılmış alt kanindir; sürmesiyle ağız tamamlanır ("8 kapak").' },
        { code: 'P2–P4', tri: '306–308', name: '2–4. Alt Premolar Dizisi', roots: 2, erupt: '2–2.5 yaş', path: 'Uzun diastema (dişsiz bar) gerisinde yer alır; Actinomyces bovis (Lumpy Jaw) mandibula osteomiyeliti bu bölgede sıktır.' },
        { code: 'M1–M3', tri: '309–311', name: '1–3. Alt Selenodont Molarlar', roots: 2, erupt: '6 ay – 2.5 yaş', path: 'Kaba yem selüloz liflerini öğüten yüksek taçlı azı bataryası.' }
      ]
    }
  };
  DENTAL_DB.scan_canis = {
    formula: '2 × (I 3/3, C 1/1, P 4/4, M 2/3) = 42 Diş (Canidae Osteoloji)',
    sum: 'Köpekgil (Canidae) kafatasında P4 karnasiyal dişi ve M1 azıları kemik ve et kesmeye uyumlu masif ve kalın mineli yapıdadır.',
    upper: DENTAL_DB.dog.upper,
    lower: DENTAL_DB.dog.lower
  };
  DENTAL_DB.scan_cat = {
    formula: '2 × (I 3/3, C 1/1, P 2–3/2, M 1/1) = 28–30 Diş (Felidae Osteoloji)',
    sum: 'Kedigil (Feliformia) kafatasında üst kanin dişler uzamış ve tüm yan dişler hipersektoryal kesici bıçak sırtına dönüşmüştür.',
    upper: DENTAL_DB.cat.upper,
    lower: DENTAL_DB.cat.lower
  };
  DENTAL_DB.scan_cetacean = {
    formula: 'Homodont & Monofiyodont Konik Diş Dizisi (Her Çene Yarımında 8–12 Adet)',
    sum: 'Dişli balina ve yunuslarda (Odontoceti – Globicephala melas) dişler çiğneme yapmaz; kaygan balık ve kafadanbacaklıları yakalamaya yarayan birbirinin aynı (homodont) konik kazıklar halindedir.',
    upper: [
      { code: 'Rostral', tri: 'Maxilla', carn: true, name: 'Üst Rostral Homodont Konik Dişler', roots: 1, erupt: 'Monofiyodont', path: 'Yaşam boyu tek takım (monofiyodont) sürer; enine kesitlerindeki dentin büyüme katmanları (GLG) yaş tayininde kullanılır.' }
    ],
    lower: [
      { code: 'Mandibular', tri: 'Mandibula', carn: true, name: 'Alt Mandibuler Homodont Dişler & Akustik Pencere', roots: 1, erupt: 'Monofiyodont', path: 'Alt çenenin kaudal iç duvarı ("pan bone") çok incelerek sualtı ekolokasyon yankılarını mandibuler yağ yastığı üzerinden timpanik bullaya iletir.' }
    ]
  };
  DENTAL_DB.scan_tortoise = {
    formula: 'Dişsiz Keratinize Gaga (Rhamphotheca – Testudines)',
    sum: 'Kaplumbağalarda (Testudines) dişler tamamen kaybolmuş, premaksilla, maksilla ve dentale kemikleri keskin kenarlı keratin bir gaga (rhamphotheca) ile kaplanmıştır.',
    upper: [
      { code: 'Üst Gaga', tri: 'Maxilla', carn: true, name: 'Üst Tomium (Keratinize Maksiller Gaga)', roots: 0, erupt: 'Sürekli Uzayan Keratin', path: 'Lifli bitkileri kesmeye yarayan tırtıklı kemik-keratin kenar; uygun aşınma olmazsa aşırı uzama (maloklüzyon) görülür.' }
    ],
    lower: [
      { code: 'Alt Gaga', tri: 'Dentale', name: 'Alt Mandibuler Tomium', roots: 0, erupt: 'Sürekli Uzayan Keratin', path: 'Üst gaga oluğuna makas gibi oturan alt çene kesici kenarı.' }
    ]
  };

  // Gerçek biyolojik ölçek katsayıları (1 model birimi ≈ kaç cm)
  const SCALE_CM = { dog: 52, cat: 36, horse: 128, cow: 132, eagle: 46, fish: 32, scan_canis: 20.2, scan_cat: 14.5, scan_cetacean: 38.5, scan_tortoise: 28.0, scan_shark: 31, scan_diodon: 17.5 };

  // Morfometrik ve Osteometrik Radar Grafiği Profilleri [Kraniyal İndeks, Isırma Kuvveti, Ekstremite Oranı, Torasik Kapasite, Kortikal Yoğunluk, Nörokraniyal Oran]
  const MORPH_METRICS = {
    dog: [54, 68, 76, 78, 72, 74],
    cat: [78, 62, 72, 66, 68, 82],
    horse: [38, 52, 94, 92, 88, 64],
    cow: [44, 56, 82, 96, 92, 58],
    eagle: [64, 58, 86, 84, 42, 78],
    fish: [48, 44, 35, 62, 46, 45],
    scan_canis: [46, 94, 78, 82, 90, 72],
    scan_cat: [82, 98, 74, 72, 92, 76],
    scan_cetacean: [62, 74, 28, 95, 84, 94],
    scan_tortoise: [74, 66, 48, 88, 96, 46],
    scan_shark: [88, 99, 40, 70, 64, 52],
    scan_diodon: [90, 84, 32, 68, 78, 56]
  };

  // Klinik Vaka Sınavı Senaryoları
  const CLINIC_CASES = {
    dog: [
      { re: /mide|stomach/i, q: 'Vaka: Derin göğüslü Büyük Danua ırkı köpek yemekten 2 saat sonra verimsiz öğürme, hipersalivasyon ve timpanik karın şişliği (GDV) ile getirildi. Torsiyona uğrayan organı modelde seçin:' },
      { re: /kalp|heart/i, q: 'Vaka: 9 yaşında Cavalier King Charles Spaniel köpekte sol 5. interkostal aralıkta 4/6 derece sistolik üfürüm (MMVD) saptandı. Etkilenen ana organı seçin:' },
      { re: /femur/i, q: 'Vaka: Kalça displazisi (Ortolani pozitif) ve arka bacak topallığı olan köpekte asetabulum ile eklemleşen proksimal başa sahip uzun kemiği seçin:' },
      { re: /tibia/i, q: 'Vaka: Ön çapraz bağ (CCL) kopması olan köpekte kraniyal çekmece testinde femur karşısında öne doğru kayan ve TPLO osteotomisi uygulanan kemiği seçin:' },
      { re: /böbrek|kidney/i, q: 'Vaka: Üremi, poliüri/polidipsi ve izostenüri bulguları olan hastada retroperitoneal bölgede yer alan filtrasyon organını seçin:' }
    ],
    cat: [
      { re: /mesane|vesica/i, q: 'Vaka: 4 yaşında kısırlaştırılmış erkek kedi strangüri ve hematüri (FLUTD / üretral tıkaç) ile getirildi. Kaudal abdomende sert küre şeklinde palpe edilen ve sistosentez yapılan organı seçin:' },
      { re: /böbrek|kidney/i, q: 'Vaka: İleri yaşlı İran kedisinde polikistik böbrek hastalığı (PKD) ve azotemi saptandı. Lumbal omurların altında palpe edilen organı seçin:' },
      { re: /kalp|heart/i, q: 'Vaka: Maine Coon ırkı kedide parasternal oskültasyonda galop ritmi ve hipertrofik kardiyomiyopati (HCM) saptandı. İlgili organı seçin:' }
    ],
    horse: [
      { re: /sekum|cecum|bağırsak|kolon/i, q: 'Vaka: Şiddetli gaz koliği olan atta sağ açlık çukurunda (fossa paralumbalis dextra) aşırı timpanik ses alındı. Trokarizasyonla dekomprese edilen fermentasyon organını seçin:' },
      { re: /toynak|parmak|metakarpus/i, q: 'Vaka: Akut karbonhidrat yüklemesi sonrası ön ayaklarda şiddetli dijital nabız artışı ve laminitis (P3 rotasyonu) gelişen distal bölgeyi seçin:' },
      { re: /jugular|vena/i, q: 'Vaka: Atta boynun üst 1/3 seviyesinde sulcus jugularis içinde yer alan ve intravenöz kateterizasyon uygulanan damarı seçin:' }
    ],
    cow: [
      { re: /rumen|işkembe/i, q: 'Vaka: Baklagil merasında otlayan sığırda sol açlık çukurunda (fossa paralumbalis sinistra) şiddetli distansiyon ve asfiksi riski (akut köpüklü timpani) gelişti. Acil trokarizasyon yapılan dev fermantasyon odasını seçin:' },
      { re: /retikulum|börkenek/i, q: 'Vaka: Süt sığırında ani süt verimi düşüşü, kambur duruş ve ksifoid bölgede ağrı testi pozitifliği (Travmatik Retiküloperitonitis – TRP / yabancı cisim batması) saptandı. Diyafram ve kalbe en yakın ön mide odasını seçin:' },
      { re: /abomasum|şirden/i, q: 'Vaka: Doğum sonrası yüksek verimli Holstein inekte sol kaburgalar üzerinde oskültasyon-perküsyonda metalik "ping" sesi (Sol Abomasum Deplasmanı – LDA) duyuldu. Yer değiştiren bezli gerçek mideyi seçin:' }
    ]
  };

  /* ---------- Klinik Patoloji, Oskültasyon & Girişim Noktaları Veritabanı ---------- */
  const CLINIC_DB = {
    dog: [
      { pos: [.62, .52, .22], cat: '🩺 Oskültasyon', title: 'Mitral Kapak Oskültasyon Noktası', latin: 'Valva atrioventricularis sinistra (Sol 5. İKA)', desc: 'Sol 5. interkostal aralık, kostokondral birleşim düzeyi. Köpeklerde miksomatöz mitral kapak hastalığı (MMVD) sistolik üfürümlerinin en net duyulduğu apeks vurumu noktasıdır.', proc: 'Stetoskop diyaframı ve çanı ile hayvan ayaktayken sol göğüs duvarı alt 1/3 hattında dinlenir.' },
      { pos: [.66, .56, .24], cat: '🩺 Oskültasyon', title: 'Pulmoner ve Aortik Kapak Alanı', latin: 'Valva trunci pulmonalis et aortae (Sol 3-4. İKA)', desc: 'Sol 3. ve 4. interkostal aralık, omuz eklemi (art. humeri) yatay hizası. Subaortik stenoz, pulmoner stenoz ve PDA (Patent Ductus Arteriosus) makine üfürümü muayene noktasıdır.', proc: 'Sol ön bacak hafifçe öne çekilerek 3-4. kaburgalar arası bazal kalp bölgesinde oskültasyon yapılır.' },
      { pos: [.70, .28, .66], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Sefalik Ven IV Giriş Noktası', latin: 'Vena cephalica (Antebrachium kraniyal yüz)', desc: 'Ön kolun (antebrachium) kraniyo-dorsal yüzeyi. Köpek ve kedilerde standart intravenöz kateterizasyon, anestezi indüksiyonu ve kan örneği alma damarıdır.', proc: 'Dirsek ekleminin hemen distalinden turnike uygulanır, alkollü pamukla tüyler yatırılarak 20-22G kateter ile damara girilir.' },
      { pos: [.22, .45, .72], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Güvenli İM Enjeksiyon Bölgesi (Arka Bacak)', latin: 'M. semitendinosus / M. quadriceps femoris', desc: 'Femurun kaudalindeki hamstring grubu veya kraniyal kuadriseps kas kütlesi. Siyatik sinir (nervus ischiadicus) hasarını önlemek için iğne kaudo-lateral yönelimle uygulanmalıdır.', proc: 'Biseps femoris ve semitendinosus kas karnı palpe edilir, siyatik sinir oluğundan uzak durularak dikey açıyla girilir.' },
      { pos: [.25, .64, .68], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Koksofemoral Eklem & Kalça Displazisi', latin: 'Articulatio coxae (Caput femoris et acetabulum)', desc: 'Orta ve büyük ırk köpeklerde asetabulum sığlığı, femur başı subluksasyonu ve osteoartrit (koksartroz) gelişim bölgesi.', proc: 'Sedasyon altında Ortolani, Barlow ve Barden testleri ile eklem gevşekliği; ventrodorsal (VD) radyografi ile Norberg açısı ölçülür.' },
      { pos: [.26, .36, .68], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Ön Çapraz Bağ (CCL) & Patella Luksasyonu', latin: 'Articulatio genus (Lig. cruciatum craniale)', desc: 'Diz ekleminde kraniyal çapraz bağ rüptürü ve küçük ırklarda medial patella luksasyonu köpeklerde arka bacak topallığının en yaygın ortopedik nedenidir.', proc: 'Kraniyal çekmece (Cranial Drawer) testi ve Tibial Kompresyon testi ile tibiada öne kayma kontrol edilir; TPLO/TTA cerrahisi planlanır.' },
      { pos: [.48, .48, .65], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Mide Dilatasyon-Volvulus (GDV) Dekompresyon Alanı', latin: 'Ventriculus (Sağ/Sol parakondriyak bölge)', desc: 'Derin göğüslü ırklarda midenin gazla şişip kendi ekseni etrafında dönmesi (torsiyon). Akut şok ve dalak torsiyonuna yol açan acil cerrahi tablodur.', proc: 'Perküsyonda en timpanik (davul sesi veren) son kaburga gerisi noktadan 14-16G kateter ile perkütan trokarizasyon ve sağ gastropoksi uygulanır.' }
    ],
    cat: [
      { pos: [.63, .48, .42], cat: '🩺 Oskültasyon', title: 'Parasternal Kalp Oskültasyon Noktası', latin: 'Sternum yanı 4-6. İKA (Kedi HCM Muayenesi)', desc: 'Kedilerde kalp daha yatay konumlandığı için hipertrofik kardiyomiyopati (HCM) üfürümleri ve galop ritmi en iyi sternumun hemen yanından (parasternal) duyulur.', proc: 'Stetoskopun pediatrik/küçük tarafı ile sternumun sağ ve sol 4-6. kaburga aralıkları dikkatle dinlenir.' },
      { pos: [.24, .38, .66], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Medial Safen Ven & İM Enjeksiyon Bölgesi', latin: 'Vena saphena medialis / M. quadriceps', desc: 'Kedilerde arka bacak iç yüzündeki medial safen ven kan alma ve kateterizasyon için; epaksiyal bel kasları veya kuadriseps ise İM enjeksiyon için tercih edilir.', proc: 'FISS (Enjeksiyon bölgesi sarkomu) takibi açısından aşı uygulamalarında distal ekstremite protokollerine (AAFP) uyulmalıdır.' },
      { pos: [.32, .52, .50], cat: '🩺 Oskültasyon', title: 'Böbrek Palpasyon Alanı (KBY Muayenesi)', latin: 'Renes (Lumbal 2-4 omurlar altı)', desc: 'Kedilerde her iki böbrek karın duvarından kolayca palpe edilebilir. Kronik böbrek hastalığında (KBH) küçülmüş/düzensiz, PKD ve lenfomada büyümüş böbrek saptanır.', proc: 'İki el parmak uçları kosta arkının hemen gerisinde orta karın hattında birleştirilerek sağ ve sol böbrek boyutu değerlendirilir.' },
      { pos: [.22, .44, .50], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Mesane Palpasyonu ve FLUTD / Üretral Tıkanıklık', latin: 'Vesica urinaria (Kaudal abdomen)', desc: 'Erkek kedilerde alt üriner sistem hastalığı (FLUTD) ve üretral tıkaçlarda mesane sert, gergin bir küre şeklinde kaudal abdomende palpe edilir.', proc: 'Aşırı gergin mesanede rüptür riskine karşı nazik palpasyon yapılır; dekompresif sistosentez ve üretral kateterizasyon uygulanır.' }
    ],
    horse: [
      { pos: [.72, .68, .62], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Jugular Oluk (Sulcus Jugularis) IV Giriş', latin: 'Vena jugularis externa (Boyun üst 1/3)', desc: 'Atlarda m. brachiocephalicus ile m. sternocephalicus arasındaki jugular oluk. Boynun üst 1/3 bölümünde karotid arterle (a. carotis communis) arasında omohyoid kas bariyeri bulunur.', proc: 'Oluk alt kısmından başparmakla basılarak ven şişirilir; üst 1/3 seviyeden 14-18G iğne ile 45° açıyla girilerek arteriyel enjeksiyondan kaçınılır.' },
      { pos: [.34, .66, .74], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Sağ Açlık Çukuru & Sekum Trokarizasyon Noktası', latin: 'Fossa paralumbalis dextra (Caput ceci)', desc: 'Son kaburga, lumbal transvers çıkıntılar ve tuber coxae arasındaki sağ açlık çukuru. Sekum gaz koliği (tiflitis/timpani) oskültasyon ve acil trokarizasyon noktasıdır.', proc: 'Sağ fossa paralumbalis oskülte edilir (dakikada 1-3 sifon sesi normaldir); şiddetli timpanide aseptik hazırlıkla sekum tabanına trokar uygulanır.' },
      { pos: [.42, .56, .26], cat: '🩺 Oskültasyon', title: 'Sol Dorsal ve Ventral Kolon Oskültasyon Alanı', latin: 'Colon ascendens (Sol parakondriyak bölge)', desc: 'Pelvik fleksura impaksiyonu, kum koliği ve sol dorsal yer değiştirme (nefro-splenik tuzaklanma) vakalarında bağırsak motilitesinin değerlendirildiği alandır.', proc: 'Abdomen 4 kadranda (sağ/sol üst ve alt) en az 1-2 dakika boyunca borborigmi (bağırsak sesleri) açısından dinlenir.' },
      { pos: [.68, .06, .62], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Toynak Kapsülü: Laminitis ve Naviküler Bölge', latin: 'Phalanx distalis (P3) et os sesamoideum distale', desc: 'Ön ayaklarda palmar dijital sinir bloğu, laminitis (P3 rotasyonu) ve naviküler hastalık (podotroklozis) muayene noktası.', proc: 'Bukağılık düzeyinde palmar dijital arter nabzı kontrol edilir ve toynak pensi (hoof tester) ile taban duyarlılığı ölçülür.' }
    ],
    cow: [
      { pos: [.36, .66, .78], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Sol Açlık Çukuru (Fossa Paralumbalis Sinistra) – Rumen Trokarizasyon & Oskültasyon', latin: 'Saccus dorsalis ruminis (Sol paralumbal bölge)', desc: 'Sığırlarda rumen kontraksiyonlarının (2 dakikada 2–3 güçlü kontraksiyon) dinlendiği, akut timpanide trokar uygulanan ve rumenotomi yapılan ana klinik bölgedir.', proc: 'Son kaburga ile tuber coxae orta noktasında yumrukla bastırılıp stetoskopla rumen kontraksiyonları dinlenir; timpanide trokar karşı dirseğe (sağ olekranon) hedeflenerek batırılır.' },
      { pos: [.56, .42, .50], cat: '🩺 Oskültasyon', title: 'Retikulum & Ksifoid Ağrı Muayenesi (TRP / Yabancı Cisim Testi)', latin: 'Reticulum et cartilago xiphoidea (6–8. kaburga ventrali)', desc: 'Retikulum diyaframın hemen gerisinde, perikardın sadece 2–4 cm kaudalinde yer alır. Yutulan tel/çivi batması (TRP) travmatik perikardite yol açabilir.', proc: 'Ksifoid bölgeye alttan yumrukla basınç uygulanırken veya cidago derisi sıkılırken (Kalchschmidt testi) hayvanın inleme/solunum tutma yanıtı değerlendirilir; koruyucu rumen mıknatısı yutturulur.' },
      { pos: [.48, .54, .74], cat: '🩺 Oskültasyon', title: 'Sol/Sağ Abomasum Deplasmanı (LDA/RDA) "Ping" Oskültasyon Alanı', latin: 'Abomasum (Sol 9–13. interkostal aralık hattı)', desc: 'Doğum sonrası süt ineklerinde abomasumun gazla dolarak rumen ile sol karın duvarı arasına yükselmesi (LDA).', proc: 'Sol 9–13. kaburgalar üzerinde stetoskopla dinlenirken parmakla fiske vurularak (oskültasyon-perküsyon) karakteristik metalik su damlası ("ping") sesi aranır.' },
      { pos: [.14, .72, .50], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Koksigeal Ven (Kuyruk Damarı) Kan Alma & Kaudal Epidural Nokta', latin: 'Vena caudalis mediana (Cd3–Cd5 ventral oluğu)', desc: 'Sığırlarda rutin kan örneği alma noktası ve hemen kraniyalinde (S5–Cd1) obstetrik kaudal epidural anestezi aralığı.', proc: 'Kuyruk dikey olarak yukarı kaldırılır, 3–4. kuyruk omurları orta hattından 90° açıyla birkaç mm girilerek hemal arktan kan alınır.' }
    ],
    eagle: [
      { pos: [.55, .44, .58], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Pektoral Kas (Göğüs) İM Enjeksiyon ve Kondisyon', latin: 'Musculus pectoralis (Carina sterni yanı)', desc: 'Yırtıcı kuşlarda en güvenli intramüsküler enjeksiyon alanı ve göğüs kemiği (karina) keskinliğine göre kaşeksi/kondisyon skorlama bölgesidir.', proc: 'Karina sterninin 1-2 cm lateraline, göğüs kasının en kalın orta bölümüne 25G iğne ile dar açıyla girilir.' },
      { pos: [.62, .58, .82], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Bazilik (Kanat) Ven IV Giriş Noktası', latin: 'Vena ulnaris / Vena cutanea ulnaris superficialis', desc: 'Dirsek ekleminin ventral yüzünde deri altında net görülen kanat damarı. Kuşlarda kan alma ve İV sıvı/anestezi uygulaması için kullanılır.', proc: 'Hematom oluşumuna çok yatkın olduğu için iğne çıkarıldıktan sonra en az 2-3 dakika nazik tampon uygulanmalıdır.' },
      { pos: [.68, .62, .52], cat: '🩺 Oskültasyon', title: 'Kursak (Ingluvies) Muayene ve Gavaj Alanı', latin: 'Ingluvies (Boyun tabanı sağ/orta hat)', desc: 'Yırtıcı kuşlarda kursak stazı, kurşun zehirlenmesi paralizisi, trikomoniyazis ("frounce") plakları ve besleme sondası kontrol noktasıdır.', proc: 'Göğüs girişinin hemen önünde kursak doluluğu ve mukozası nazikçe palpe edilir.' }
    ],
    fish: [
      { pos: [.22, .46, .50], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Kaudal Damar (V. caudalis) Kan Alma Noktası', latin: 'Vena et arteria caudalis (Hemal ark içi)', desc: 'Anal yüzgecin gerisinde, kuyruk omurlarının ventral hemal kanalı içinde seyreden ana damar paketi. Balıklarda standart hematolojik örnekleme noktasıdır.', proc: 'Yanal çizginin (linea lateralis) hemen altından veya ventral orta hattan omurga gövdesine değene kadar ilerlenip hafif negatif basınçla kan alınır.' },
      { pos: [.54, .72, .54], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Dorsal Epaksiyal Kas Enjeksiyon & PIT Tag Alanı', latin: 'Musculi epaxiales (Dorsal yüzgeç tabanı yanı)', desc: 'Sırt yüzgecinin (pinna dorsalis) hemen yanındaki kalın epaksiyal kas dokusu. Balıklarda İM aşılama, antibiyotik uygulaması ve mikroçip (PIT) yerleştirme bölgesidir.', proc: 'Pulların yönüne paralel (arkadan öne yaklaşık 30-45° açıyla) girilerek doku kaybı ve sızıntı önlenir.' },
      { pos: [.78, .48, .62], cat: '🩺 Oskültasyon', title: 'Operkulum ve Solungaç Biyopsi Alanı', latin: 'Operculum et arcus branchiales', desc: 'Solungaç lamellerinin renk, mukus artışı, nekroz (Flavobacterium, KHV) ve parazit (Dactylogyrus, Ichthyophthirius) açısından incelendiği bölgedir.', proc: 'Operkulum atravmatik pensle kaldırılır, solungaç uçlarından çok küçük(1-2 mm) biyopsi alınarak mikroskopta ıslak preparat olarak incelenir.' }
    ],
    scan_canis: [
      { pos: [.50, .58, .50], cat: '🦷 Dental / Kraniometrik', title: 'Nasion & Frontal Sinüs Referans Noktası', latin: 'Nasion (Sutura nasofrontalis)', desc: 'Nazal ve frontal kemiklerin birleşim noktası. Köpekgil kraniometrisinde yüz uzunluğu (viscerocranium) ile beyin kutusu (neurocranium) oranını belirleyen ana referanstır.', proc: 'Dolikosefalik (uzun kafalı) kurt ve köpeklerde frontal sinüs trepanasyonu bu hattın kaudo-lateralinden yapılır.' },
      { pos: [.38, .28, .82], cat: '🦷 Dental / Kraniometrik', title: 'Üst 4. Premolar (Karnasiyal Diş - P4) ve Malar Apse Alanı', latin: 'Dens sectorius (Premolaris IV superior)', desc: 'Etoburlarda et ve tendon kesmeye özelleşmiş en büyük yan diş. Üç köklü bu dişin periapikal enfeksiyonu göz altında (infraorbital) fistülleşen malar apseye yol açar.', proc: 'Karnasiyal diş kırıklarında (slab fracture) infraorbital kanal ve maksiller sinüs radyografik olarak değerlendirilir.' },
      { pos: [.48, .88, .50], cat: '🦷 Dental / Kraniometrik', title: 'Dış Sagittal Krista (Crista Sagittalis Externa)', latin: 'Crista sagittalis externa et Bregma', desc: 'Parietal kemikler boyunca uzanan yüksek kemik ibik. Dev temporal kasların (m. temporalis) tutunma yüzeyini genişleterek kemik kırıcı ısırma kuvveti üretir.', proc: 'Kraniometrik ölçümlerde Inion–Bregma–Nasion hattı üzerinden kafatası kubbe profili ölçülür.' }
    ],
    scan_cat: [
      { pos: [.18, .42, .72], cat: '🦷 Dental / Kraniometrik', title: 'Üst Kanin Dişi ve Maksiller Alveol', latin: 'Dens caninus superior et jugum alveolare', desc: 'Avı yakalamaya özelleşmiş, yanlardan basık (komprese) ve derin köklü üst köpek dişi.', proc: 'Kök uzunluğu maksilla boyunca orbita ön sınırına kadar uzanır.' },
      { pos: [.22, .18, .66], cat: '🦷 Dental / Kraniometrik', title: 'Mandibula ve Foramen Mentale', latin: 'Mandibula et foramen mentale', desc: 'Alt çene sinirinin (n. alveolaris inferior) rostral çıkış noktası ve güçlü alt çene gövdesi.', proc: 'Temporomandibular eklem (TMJ) yalnızca menteşe hareketi yaparak karnasiyal dişlerin makas gibi kesmesini sağlar.' }
    ],
    scan_cetacean: [
      { pos: [.52, .72, .50], cat: '🦷 Dental / Kraniometrik', title: 'Dorsal Kemik Burun Açıklığı (Blowhole) & Asimetrik Nazal Geçit', latin: 'Apertura nasi ossea dorsalis', desc: 'Dişli balinalarda (Odontoceti) burun delikleri kafatasının tepe noktasına göç etmiş olup sağ-sol nazal kemikler ekolokasyon ses üretimi (fonik dudaklar) için belirgin şekilde asimetriktir.', proc: 'K्रaniometrik incelemede sol nazal geçit solunum, sağ geçit ise ultrasonik klik üretimi ile ilişkilendirilir.' },
      { pos: [.35, .52, .50], cat: '🦷 Dental / Kraniometrik', title: 'Premaxiller-Maxiller Melon (Ekolokasyon) Çukuru', latin: 'Fossa supracranialis (Melon yatağı)', desc: 'Rostrumun dorsal yüzündeki içbükey kemik çanak, canlı hayvanda akustik lens görevi gören yağ dokusunu (melon) barındırır.', proc: 'Alt çenenin kaudal iç duvarındaki ince akustik pencere ("pan bone") dönen ses dalgalarını timpanik bullaya iletir.' }
    ],
    scan_tortoise: [
      { pos: [.50, .82, .50], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Dorsal Karapaks Kubbesi & Kaynaşmış Kostal-Nöral Plaklar', latin: 'Carapax (Ossa costalia et neuralia)', desc: 'Kaplumbağalarda torasik omurlar ve kaburgalar dermal kemik plaklarla kaynaşarak dış iskelet kabuğunu oluşturur; skapula ve pelvis benzersiz şekilde kaburgaların İÇ kısmında yer alır.', proc: 'Travmatik kabuk kırıklarında epoksi/tel fiksasyonu veya ortopedik plaklama uygulanırken akciğerlerin hemen dorsal karapaks altında yer aldığı unutulmamalıdır.' },
      { pos: [.22, .42, .50], cat: '💉 Enjeksiyon / Damar Yolu', title: 'Kraniyal Karapaks Açıklığı & Juguler/Subkarapaksiyal Venöz Giriş', latin: 'Apertura carapacis cranialis (Sinus subcarapacialis)', desc: 'Boyun omurlarının dorsalinde, nuchal plağın hemen altındaki orta hat venöz sinüs.', proc: 'Baş kabuk içine çekildiğinde bile subkarapaksiyal sinüsten kan örneği alınabilir.' }
    ],
    scan_shark: [
      { pos: [.50, .46, .75], cat: '🦷 Dental / Kraniometrik', title: 'Konveyör Diş Bataryası (Polifiyodont Diş Dizisi)', latin: 'Dentes selachii (Aktif ve yedek sıralar)', desc: 'Köpekbalıklarında dişler çene kıkırdağına kemikle kaynaşmaz (akrodont değildir); kollajen lifli diş eti bandı üzerinde arkadan öne doğru yürüyen bant gibi yenilenir.', proc: 'Üst çene dişleri geniş ve testere kenarlı olup et kesmeye, alt çene dişleri ise daha dar ve sivri olup avı sabitlemeye yarar.' },
      { pos: [.14, .48, .42], cat: '⚠️ Ortopedik / Cerrahi Patoloji', title: 'Kuadratomandibular Çene Eklemi & Hyomandibula', latin: 'Articulatio quadratomandibularis (Çene süspansiyonu)', desc: 'Palatoquadratum (üst çene) ile Meckel kıkırdağının (alt çene) birleştiği menteşe. Isırma sırasında üst çenenin öne doğru fırlamasını (protrüzyon) sağlar.', proc: 'Mozaik kalsifiye kıkırdak prizmaları (tesserae) sayesinde kemik olmadığı halde yüksek ısırma stresine dayanır.' }
    ],
    scan_diodon: [
      { pos: [.18, .44, .50], cat: '🦷 Dental / Kraniometrik', title: 'Kaynaşmış Gaga Diş Plakası (Diodon Diş Aparatı)', latin: 'Lamina dentalis (Premaxilla et dentale)', desc: 'Üst ve alt çenede orta hatta dikişsiz kaynaşarak tek bir ezici gaga oluşturan diş plakası. Sert kabuklu yumuşakça ve deniz kestanesi kabuklarını kırar.', proc: 'Tetraodontidae (dört dişli balon balıkları) familyasından orta hattaki dikişin (sutura) bulunmamasıyla ayrılır.' }
    ]
  };

  /* ---------- Sahne ---------- */
  const canvas = $('#c'), stage = $('#stage');
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.localClippingEnabled = true;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, .02, 100);
  const controls = new T.OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = .08; controls.autoRotateSpeed = 1.2;

  // Profesyonel Stüdyo Softbox Ortam Yansıması (PMREM – Islak Seroza & Kemik Derinliği)
  (function buildStudioEnv() {
    try {
      const pmrem = new T.PMREMGenerator(renderer);
      const envScene = new T.Scene();
      envScene.background = new T.Color(0x161d29);
      const addPanel = (col, pos, sc) => {
        const p = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }));
        p.position.set(pos[0], pos[1], pos[2]); p.scale.set(sc[0], sc[1], 1); p.lookAt(0, 0, 0); envScene.add(p);
      };
      addPanel(0xfff6ea, [0, 6, 4], [8, 5]);
      addPanel(0x9ec8ff, [-6, 3, -4], [6, 5]);
      addPanel(0xffdfb8, [6, 1, 3], [5, 4]);
      addPanel(0x283244, [0, -5, 0], [10, 10]);
      const envRT = pmrem.fromScene(envScene, 0.04);
      scene.environment = envRT.texture;
      pmrem.dispose();
    } catch (e) {}
  })();

  scene.add(new T.HemisphereLight(0xdce7ff, 0x241c16, .48));
  const key = new T.DirectionalLight(0xfff8ee, 1.22); key.position.set(3, 5, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; scene.add(key);
  const rim = new T.DirectionalLight(0x7cc0ff, .55); rim.position.set(-4, 2.5, -3.5); scene.add(rim);
  const fill = new T.DirectionalLight(0xffddb8, .36); fill.position.set(-3, 1, 4); scene.add(fill);
  const ground = new T.Mesh(new T.CircleGeometry(6, 64), new T.ShadowMaterial({ opacity: .38 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const grid = new T.GridHelper(12, 48, 0x2f4160, 0x1a2436); grid.material.transparent = true; grid.material.opacity = .55; scene.add(grid);
  const plane = new T.Plane(V(0, 0, -1), 1e5);

  // Karşılaştırmalı İkili Görünüm (Split-Screen) için 2. Sahne ve Kamera
  const scene2 = new T.Scene();
  if (scene.environment) scene2.environment = scene.environment;
  const camera2 = new T.PerspectiveCamera(36, 1, .02, 100);
  scene2.add(new T.HemisphereLight(0xdce7ff, 0x241c16, .48));
  const key2 = new T.DirectionalLight(0xfff8ee, 1.22); key2.position.set(3, 5, 4); scene2.add(key2);
  const rim2 = new T.DirectionalLight(0x7cc0ff, .55); rim2.position.set(-4, 2.5, -3.5); scene2.add(rim2);
  const fill2 = new T.DirectionalLight(0xffddb8, .36); fill2.position.set(-3, 1, 4); scene2.add(fill2);
  const grid2 = new T.GridHelper(12, 48, 0x2f4160, 0x1a2436); grid2.material.transparent = true; grid2.material.opacity = .55; scene2.add(grid2);

  // 3B Ölçüm, Klinik, Sanal Enjeksiyon, Ortopedik Osteosentez, Akış, Sinir Bloğu, USG, Cerrahi ve Ontogenetik grupları
  const measGroup = new T.Group(); scene.add(measGroup);
  const clinicGroup = new T.Group(); scene.add(clinicGroup);
  const simGroup = new T.Group(); scene.add(simGroup);
  const osteoGroup = new T.Group(); scene.add(osteoGroup);
  const flowGroup = new T.Group(); scene.add(flowGroup);
  const blockGroup = new T.Group(); scene.add(blockGroup);
  const usgGroup = new T.Group(); scene.add(usgGroup);
  const surgGroup = new T.Group(); scene.add(surgGroup);
  const ageGroup = new T.Group(); scene.add(ageGroup);

  // Kesit düzlemi görsel kılavuz çerçevesi
  const sectGroup = new T.Group(); sectGroup.visible = false;
  const sectPlaneGeo = new T.PlaneGeometry(1, 1);
  const sectFill = new T.Mesh(sectPlaneGeo, new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false }));
  const sectBorder = new T.LineSegments(new T.EdgesGeometry(sectPlaneGeo), new T.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: .65 }));
  sectGroup.add(sectFill, sectBorder); scene.add(sectGroup);

  initMaterials();
  const xrayMat = new T.MeshPhysicalMaterial({ color: 0x67e8f9, emissive: 0x0e7490, emissiveIntensity: .55, roughness: .25, metalness: .08, transparent: true, opacity: .32, depthWrite: false, side: T.DoubleSide });
  const ctMat = new T.MeshPhysicalMaterial({ color: 0xfff3c4, emissive: 0xb45309, emissiveIntensity: .42, roughness: .32, metalness: .05, transparent: true, opacity: .78, side: T.DoubleSide });
  const thermalMats = {
    skin: new T.MeshPhysicalMaterial({ color: 0x3b0764, emissive: 0x4c1d95, emissiveIntensity: .4, transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide }),
    muscle: new T.MeshPhysicalMaterial({ color: 0xd946ef, emissive: 0x86198f, emissiveIntensity: .55, roughness: .35, side: T.DoubleSide }),
    bone: new T.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: .5, roughness: .3, side: T.DoubleSide }),
    organ: new T.MeshPhysicalMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: .65, roughness: .3, side: T.DoubleSide }),
    vessel: new T.MeshPhysicalMaterial({ color: 0xff2a55, emissive: 0xe11d48, emissiveIntensity: .85, roughness: .2, side: T.DoubleSide }),
    nerve: new T.MeshPhysicalMaterial({ color: 0xa3e635, emissive: 0x65a30d, emissiveIntensity: .85, roughness: .2, side: T.DoubleSide })
  };
  const allMats = () => { const s = new Set([xrayMat, ctMat, ...Object.values(thermalMats)]); Object.values(MAT).forEach(m => { if (m && m.isMaterial) s.add(m); }); (Anat.skinMats || []).forEach(m => s.add(m)); if (Anat.root) Anat.root.traverse(o => { if (o.material) s.add(o.material); if (o.userData && o.userData.orig) s.add(o.userData.orig); if (o.userData && o.userData.xOrig) s.add(o.userData.xOrig); }); return s; };

  const dc = $('#drawCanvas'), dctx = dc ? dc.getContext('2d') : null;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false);
    const effW = split.on ? (w * .5) : w;
    camera.aspect = effW / h;
    if (matchMedia('(max-width:820px)').matches && !split.on) camera.setViewOffset(w, h, 0, h * .1, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera2.aspect = effW / h; camera2.updateProjectionMatrix();
    if (dc) { dc.width = w; dc.height = h; redraw2D(); }
  }
  addEventListener('resize', resize); resize();

  /* ---------- GLTF + DRACO Yükleyici ---------- */
  const dracoLoader = new T.DRACOLoader();
  dracoLoader.setDecoderConfig({ type: 'js' });
  const gltfLoader = new T.GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  const scanCache = {};
  function b64ToBuf(b64) {
    const bin = atob(b64), len = bin.length, u8 = new Uint8Array(len);
    for (let i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
    return u8.buffer;
  }

  /* ---------- Müze taraması oluşturucu (anatomik bölgelere ayırarak) ---------- */
  function buildScan(gltf, a) {
    const holder = new T.Group();
    if (a.docRot) holder.quaternion.set(a.docRot[0], a.docRot[1], a.docRot[2], a.docRot[3]);
    holder.add(gltf.scene);
    const outer = new T.Group();
    if (a.ry) outer.rotation.y = a.ry;
    outer.add(holder);
    outer.updateMatrixWorld(true);

    const box = new T.Box3().setFromObject(outer), sz = box.getSize(V()), ctr = box.getCenter(V());
    const s = (a.scaleSize || 1.65) / Math.max(sz.x, sz.y, sz.z);
    const normMat = new T.Matrix4()
      .makeTranslation(0, a.y0 ?? .12, 0)
      .multiply(new T.Matrix4().makeScale(s, s, s))
      .multiply(new T.Matrix4().makeTranslation(-ctr.x, -box.min.y, -ctr.z));

    let srcMesh = null;
    gltf.scene.traverse(o => { if (o.isMesh && !srcMesh) srcMesh = o; });
    if (!srcMesh) { holder.remove(gltf.scene); return; }

    const geo = srcMesh.geometry.clone();
    geo.applyMatrix4(normMat.clone().multiply(srcMesh.matrixWorld));
    holder.remove(gltf.scene);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (geo.attributes.uv && !geo.attributes.uv2) geo.setAttribute('uv2', geo.attributes.uv);
    geo.computeBoundingBox();

    const baseMat = (Array.isArray(srcMesh.material) ? srcMesh.material[0] : srcMesh.material).clone();
    baseMat.side = T.DoubleSide;
    if (!baseMat.map) { baseMat.color.setHex(0xe3d4b6); baseMat.roughness = .68; baseMat.metalness = .04; }
    if (baseMat.aoMap) baseMat.aoMapIntensity = .82;

    const gb = geo.boundingBox, gmin = gb.min, gspan = gb.getSize(V());
    const pos = geo.attributes.position, idx = geo.index ? geo.index.array : null;
    const zones = a.zones || [{ name: a.name, latin: a.latin, desc: 'Gerçek 3B müze taraması.', fn: () => true }];
    const buckets = zones.map(() => []);
    const zBoxes = zones.map(() => new T.Box3());
    const p0 = V(), p1 = V(), p2 = V();

    const triCount = idx ? (idx.length / 3) : (pos.count / 3);
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
      p0.fromBufferAttribute(pos, i0); p1.fromBufferAttribute(pos, i1); p2.fromBufferAttribute(pos, i2);
      const nx = ((p0.x + p1.x + p2.x) / 3 - gmin.x) / (gspan.x || 1);
      const ny = ((p0.y + p1.y + p2.y) / 3 - gmin.y) / (gspan.y || 1);
      const nz = ((p0.z + p1.z + p2.z) / 3 - gmin.z) / (gspan.z || 1);
      let zi = zones.length - 1;
      for (let k = 0; k < zones.length; k++) { if (zones[k].fn(nx, ny, nz)) { zi = k; break; } }
      buckets[zi].push(i0, i1, i2);
      zBoxes[zi].expandByPoint(p0).expandByPoint(p1).expandByPoint(p2);
    }

    zones.forEach((z, zi) => {
      if (!buckets[zi].length) return;
      const subGeo = new T.BufferGeometry();
      Object.keys(geo.attributes).forEach(k => subGeo.setAttribute(k, geo.attributes[k]));
      subGeo.setIndex(buckets[zi]);
      subGeo.boundingBox = zBoxes[zi];
      subGeo.boundingSphere = zBoxes[zi].getBoundingSphere(new T.Sphere());
      const m = new T.Mesh(subGeo, baseMat.clone());
      m.userData.isScan = true;
      reg(m, 'bone', z.name, z.latin, z.desc);
    });
    Anat.meta = { ground: 0 };
  }

  /* ---------- Hayvan / Tarama yükleme ---------- */
  const bbox = new T.Box3(); let bodySize = 1, curAnimal = null;
  const layerOf = o => { while (o) { if (o.userData && o.userData.info) return o.userData.info.layer; o = o.parent; } return 'skin'; };
  const findItem = id => ANIMALS.find(x => x.id === id) || SCANS.find(x => x.id === id);

  function finalizeLoad(a, root, t0) {
    root.traverse(o => { if (o.isMesh) { const l = layerOf(o); o.castShadow = l !== 'skin' && l !== 'vessel' && l !== 'nerve'; o.receiveShadow = o.userData.isScan || false; } });
    scene.add(root);
    bbox.setFromObject(root); bodySize = bbox.getSize(V()).length() || 1;
    const ctr = bbox.getCenter(V());
    const fac = { skin: 1.7, muscle: 1.15, bone: .55, organ: .9, vessel: .35, nerve: .25 };
    Anat.parts.forEach(p => {
      const c = partCenter(p), d = c.clone().sub(ctr); d.x *= .65; d.z *= 1.3; if (d.lengthSq() < 1e-8) d.set(0, 1, 0);
      p.userData.base = p.position.clone(); p.userData.baseRot = p.rotation.clone(); p.userData.baseScale = p.scale.clone(); p.userData.c3d = c.clone();
      p.userData.dir = d.normalize(); p.userData.fac = fac[p.userData.info.layer] || 1;
    });
    assignBioRoles(a);
    Anat.anim.forEach(an => { an.base = an.obj.scale.clone(); });
    if (a.isScan) st.layers.bone = true;
    const sop = a.cfg.skinOpacity ?? .16; st.skinOp = sop; $('#rSkin').value = sop;
    const gy = Anat.meta.ground ?? 0; ground.position.y = gy; grid.position.y = gy; ground.visible = grid.visible = $('#cGrid').checked && a.id !== 'fish';
    resetMorph(false);
    refreshAll();
    setView('free');
    controls.minDistance = bodySize * .06; controls.maxDistance = bodySize * 6;
    key.position.set(bodySize * 1.2, bodySize * 1.8, bodySize * 1.4);
    const sc = key.shadow.camera; sc.left = sc.bottom = -bodySize; sc.right = sc.top = bodySize; sc.far = bodySize * 6; sc.updateProjectionMatrix();
    $('#tName').textContent = a.name; $('#tLatin').textContent = a.latin;
    exitIsolation(false);
    clearMeas();
    clearOsteo(false);
    clearGroup(blockGroup);
    clearGroup(usgGroup);
    clearGroup(surgGroup);
    clearGroup(ageGroup);
    ausc.bpm = SPECIES_BPM[a.id] || 84;
    if ($('#rAuscBpm')) $('#rAuscBpm').value = ausc.bpm;
    if ($('#oAuscBpm')) $('#oAuscBpm').textContent = ausc.bpm;
    showAnimalInfo(); updateStats(); rebuildPins(); rebuildClinic(); buildClinicListPanel(); buildToursForCurrent(); buildNavTree(); initSimTargets(); initBlockTargets(); initSurgApproaches();
    if (flow.on) rebuildFlowParticles();
    if (usg.on) placeUsgByPreset();
    if ($('#chartModal') && !$('#chartModal').classList.contains('hide')) updateChartModal();
    if ($('#dentalModal') && !$('#dentalModal').classList.contains('hide')) buildDentalChart();
    if ($('#reportModal') && !$('#reportModal').classList.contains('hide')) buildClinicalReport();
    if (split.on) {
      $('#cmpLeftTxt').textContent = 'Sol: ' + a.name;
      $('#splitTagL').textContent = 'Sol: ' + a.name;
    }
    if (quiz.on) nextQuestion();
    $('#search').value = ''; $('#results').innerHTML = '';
    console.log(a.name, 'oluşturuldu:', Anat.parts.length, 'parça,', Math.round(performance.now() - t0), 'ms');
    $('#loading').classList.add('hide');
  }

  function loadAnimal(id) {
    const a = findItem(id); if (!a) return;
    $('#loading').classList.remove('hide');
    $$('.animal').forEach(b => b.classList.toggle('on', b.dataset.id === id));
    setTimeout(() => {
      try {
        curAnimal = a;
        select(null);
        if (Anat.root) {
          scene.remove(Anat.root);
          Anat.root.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.userData && o.userData.isScan) {
              const m = o.userData.xOrig || o.userData.orig || o.material;
              if (m && m.dispose) m.dispose();
            }
          });
        }
        Anat.parts = []; Anat.anim = []; Anat.skinMats = []; Anat.layers = {};
        const root = new T.Group(); Anat.root = root;
        LAYER_NAMES.forEach(n => { const g = new T.Group(); g.name = n; Anat.layers[n] = g; root.add(g); });
        _seed = 7;
        const t0 = performance.now();
        if (a.scanKey) {
          if (scanCache[a.scanKey]) {
            buildScan(scanCache[a.scanKey], a);
            finalizeLoad(a, root, t0);
          } else {
            const buf = b64ToBuf(window.SCANS_B64[a.scanKey]);
            gltfLoader.parse(buf, '', gltf => {
              scanCache[a.scanKey] = gltf;
              buildScan(gltf, a);
              finalizeLoad(a, root, t0);
            }, err => { console.error(err); $('#loading').classList.add('hide'); });
          }
        } else {
          a.build();
          finalizeLoad(a, root, t0);
        }
      } catch (err) {
        console.error(err);
        $('#infoBody').innerHTML = '<p style="color:#f66">Model oluşturulurken hata: ' + err.message + '</p>';
        $('#loading').classList.add('hide');
      }
    }, 40);
  }

  /* ---------- Görünüm uygulamaları ---------- */
  function refreshAll() { applyLayers(); applySkin(); applyExplode(); applyClip(); applyXray(); applyWire(); }
  function applyLayers() { LAYER_NAMES.forEach(n => { if (Anat.layers[n]) Anat.layers[n].visible = st.layers[n]; }); $$('.layer').forEach(e => e.classList.toggle('on', st.layers[e.dataset.l])); rebuildPins(); }
  function applySkin() { (Anat.skinMats || []).forEach(m => { m.opacity = st.skinOp; m.visible = st.skinOp > .005; }); $('#oSkin').textContent = Math.round(st.skinOp * 100) + '%'; }
  function applyExplode() { const k = st.exp * bodySize * .22; Anat.parts.forEach(p => { p.position.copy(p.userData.base).addScaledVector(p.userData.dir, k * p.userData.fac); }); $('#oExp').textContent = Math.round(st.exp * 100) + '%'; }
  function applyClip() {
    const s = st.sect, ax = { x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1) }[s.axis], ctr = bbox.getCenter(V()), half = bbox.getSize(V());
    const c = ctr[s.axis] + s.pos * half[s.axis] * .5;
    if (!s.on) {
      plane.normal.set(0, 0, -1); plane.constant = 1e5;
      sectGroup.visible = false;
    } else {
      if (!s.inv) { plane.normal.copy(ax).negate(); plane.constant = c; }
      else { plane.normal.copy(ax); plane.constant = -c; }
      sectGroup.visible = true;
      sectGroup.position.copy(ctr);
      sectGroup.position[s.axis] = c;
      sectGroup.rotation.set(0, 0, 0);
      const pad = 1.12;
      if (s.axis === 'x') { sectGroup.rotation.y = Math.PI / 2; sectGroup.scale.set(half.z * pad || 1, half.y * pad || 1, 1); }
      else if (s.axis === 'y') { sectGroup.rotation.x = Math.PI / 2; sectGroup.scale.set(half.x * pad || 1, half.z * pad || 1, 1); }
      else { sectGroup.scale.set(half.x * pad || 1, half.y * pad || 1, 1); }
    }
    allMats().forEach(m => { if (!m.clippingPlanes || m.clippingPlanes[0] !== plane) { m.clippingPlanes = [plane]; m.needsUpdate = true; } });
  }
  function applyXray() {
    document.body.classList.toggle('atlas-light', st.theme === 'atlas');
    document.body.classList.toggle('theme-ct', st.theme === 'ct');
    document.body.classList.toggle('theme-thermal', st.theme === 'thermal');
    grid.material.opacity = st.theme === 'atlas' ? .22 : .55;
    $$('#themeSeg button').forEach(b => b.classList.toggle('on', b.dataset.th === st.theme));
    if ($('#btnTheme')) $('#btnTheme').classList.toggle('on', st.theme !== 'studio');
    if (!Anat.root) return;
    if (st.sel) setHL(st.sel, false);
    const useOverride = st.xray || st.theme === 'ct' || st.theme === 'thermal';
    Anat.root.traverse(m => {
      if (!m.isMesh) return;
      if (useOverride) {
        if (!m.userData.xOrig) m.userData.xOrig = m.material;
        const l = layerOf(m);
        m.material = st.xray ? xrayMat : (st.theme === 'ct' ? ctMat : (thermalMats[l] || thermalMats.bone));
      } else if (m.userData.xOrig) {
        m.material = m.userData.xOrig;
        m.userData.xOrig = null;
      }
    });
    if (st.sel) setHL(st.sel, true);
    applyClip();
    applyWire();
  }
  function setTheme(th) {
    st.theme = th;
    if (th === 'ct' || th === 'thermal') { st.xray = false; if ($('#btnXray')) $('#btnXray').classList.remove('on'); }
    applyXray();
  }
  function applyWire() { allMats().forEach(m => { if (m !== MAT.hl) m.wireframe = st.wire; }); }
  function exitIsolation(restore = true) {
    st.iso = false;
    if ($('#isoBar')) $('#isoBar').classList.add('hide');
    if (restore) {
      Anat.parts.forEach(q => q.visible = true);
      $$('#navTree .nVis').forEach(b => b.classList.remove('off'));
    }
  }

  /* ---------- 3B Anatomik Etiketler (Callout Pins) ---------- */
  let pinItems = [];
  function rebuildPins() {
    const box = $('#pins'); if (!box) return;
    box.innerHTML = ''; pinItems = [];
    if (!st.pins || !Anat.parts.length) return;
    const vis = Anat.parts.filter(p => {
      const l = p.userData.info.layer;
      return st.layers[l] && p.visible !== false && (l !== 'skin' || Anat.parts.length <= 8);
    });
    if (!vis.length) return;
    const seen = new Set(), uniq = [];
    vis.forEach(p => { if (!seen.has(p.userData.info.name)) { seen.add(p.userData.info.name); uniq.push(p); } });
    const maxPins = Math.min(10, uniq.length), step = uniq.length / maxPins;
    for (let i = 0; i < maxPins; i++) {
      const p = uniq[Math.floor(i * step)], inf = p.userData.info, L = LAYERS[inf.layer];
      const el = document.createElement('div');
      el.className = 'pin' + (st.sel === p ? ' on' : '');
      el.innerHTML = `<i class="dot" style="background:${L[2]}"></i><span>${inf.name}</span>`;
      el.onclick = ev => { ev.stopPropagation(); select(p); flyTo(partCenter(p), p); };
      box.appendChild(el);
      pinItems.push({ p, el });
    }
  }
  const _pinV = V();
  function deoverlapPins(visList) {
    visList.sort((a, b) => a.y - b.y);
    for (let i = 0; i < visList.length; i++) {
      for (let j = i + 1; j < visList.length; j++) {
        const a = visList[i], b = visList[j];
        if (Math.abs(a.x - b.x) < 105 && Math.abs(b.y - a.y) < 23) {
          b.y = a.y + 23;
        }
      }
    }
    visList.forEach(v => {
      v.el.style.left = v.x + 'px';
      v.el.style.top = clamp(v.y, 70, stage.clientHeight - 78) + 'px';
    });
  }
  function updatePins() {
    if (!st.pins || !pinItems.length) return;
    const w = split.on ? (stage.clientWidth * .5) : stage.clientWidth, h = stage.clientHeight;
    const vis = [];
    pinItems.forEach(it => {
      const p = it.p;
      if (!p.visible || !Anat.layers[p.userData.info.layer].visible) { it.el.style.display = 'none'; return; }
      const pt = partCenter(p);
      if (st.sect.on && plane.distanceToPoint(pt) < 0) { it.el.style.display = 'none'; return; }
      _pinV.copy(pt).project(camera);
      if (_pinV.z > 1 || _pinV.z < -1) { it.el.style.display = 'none'; return; }
      const x = (_pinV.x * .5 + .5) * w, y = (-_pinV.y * .5 + .5) * h;
      if (split.on && x > w - 10) { it.el.style.display = 'none'; return; }
      it.el.style.display = 'inline-flex';
      it.el.classList.toggle('on', st.sel === p);
      vis.push({ el: it.el, x, y });
    });
    if (vis.length) deoverlapPins(vis);
  }

  /* ---------- 🩺 Klinik Patoloji, Oskültasyon & Girişim Noktaları ---------- */
  let clinicItems = [], activeClinic = null;
  const clinicSphereGeo = new T.SphereGeometry(1, 14, 14);
  const clinicSphereMat = new T.MeshBasicMaterial({ color: 0xf43f5e, depthTest: false, transparent: true, opacity: .9 });
  function focusClinicLandmark(c) {
    if (!curAnimal || !c) return;
    const pt = V(
      lerp(bbox.min.x, bbox.max.x, c.pos[0]),
      lerp(bbox.min.y, bbox.max.y, c.pos[1]),
      lerp(bbox.min.z, bbox.max.z, c.pos[2])
    );
    activeClinic = c;
    clinicItems.forEach(x => x.el.classList.toggle('on', x.c === c));
    showClinicInfo(c);
    flyTo(pt, null);
    if (/oskültasyon/i.test(c.cat) && ausc.on) {
      if (/mitral/i.test(c.title)) $('#auscMode').value = 'murmur';
      else if (/aort|pulmoner|pda/i.test(c.title)) $('#auscMode').value = 'pda';
      else if (/kedi|parasternal/i.test(c.title)) $('#auscMode').value = 'gallop';
      else $('#auscMode').value = 'normal';
      ausc.mode = $('#auscMode').value;
      updateAuscText();
    }
    if (matchMedia('(max-width:820px)').matches) openPanel('right');
  }
  function buildClinicListPanel() {
    const box = $('#clinicListPanel'); if (!box || !curAnimal) return;
    const list = CLINIC_DB[curAnimal.id] || [];
    box.innerHTML = '';
    list.forEach(c => {
      const d = document.createElement('div');
      d.className = 'cListItem';
      d.innerHTML = `<b>${c.cat.split(' ')[0]} ${c.title}</b><small>${c.latin}</small>`;
      d.onclick = () => {
        if (!st.clinic) {
          st.clinic = true;
          if ($('#btnClinic')) $('#btnClinic').classList.add('on');
          if ($('#cClinicPin')) $('#cClinicPin').checked = true;
          rebuildClinic();
        }
        focusClinicLandmark(c);
      };
      box.appendChild(d);
    });
  }
  function rebuildClinic() {
    const box = $('#clinicPins'); if (!box) return;
    box.innerHTML = ''; clinicItems = []; activeClinic = null;
    if ($('#cClinicPin')) $('#cClinicPin').checked = st.clinic;
    while (clinicGroup.children.length) clinicGroup.remove(clinicGroup.children[0]);
    if (!st.clinic || !curAnimal) return;
    const list = CLINIC_DB[curAnimal.id] || [
      { pos: [.5, .55, .55], cat: '🔬 Anatomik İnceleme', title: curAnimal.name + ' – Merkez Anatomik Odak', latin: curAnimal.latin, desc: 'Yüklenen model üzerinde genel anatomik ve osteometrik değerlendirme noktası.', proc: '3B cetvel (📏) ile kemik/organ boyutlarını ölçebilir, çizim aracıyla (✏️) çalışma kartı oluşturabilirsiniz.' }
    ];
    const r = Math.max(bodySize * .009, .012);
    list.forEach((c, idx) => {
      const pt = V(
        lerp(bbox.min.x, bbox.max.x, c.pos[0]),
        lerp(bbox.min.y, bbox.max.y, c.pos[1]),
        lerp(bbox.min.z, bbox.max.z, c.pos[2])
      );
      const sp = new T.Mesh(clinicSphereGeo, clinicSphereMat);
      sp.position.copy(pt); sp.scale.setScalar(r); sp.renderOrder = 95;
      clinicGroup.add(sp);
      const el = document.createElement('div');
      el.className = 'cPin';
      el.innerHTML = `<i class="pulse"></i><span>${c.title}</span>`;
      el.onclick = ev => {
        ev.stopPropagation();
        focusClinicLandmark(c);
      };
      box.appendChild(el);
      clinicItems.push({ c, pt, el, sp });
    });
  }
  function showClinicInfo(c) {
    $('#infoBody').innerHTML = `<span class="badge" style="background:#f43f5e;color:#fff">${c.cat}</span>
      <h3>${c.title}</h3><em>${c.latin}</em><p>${c.desc}</p>
      <div class="clinicBox"><b>💉 Klinik Uygulama & Muayene Protokolü</b>${c.proc}</div>`;
  }
  function updateClinicPins() {
    if (!st.clinic || !clinicItems.length) return;
    const w = split.on ? (stage.clientWidth * .5) : stage.clientWidth, h = stage.clientHeight;
    const vis = [];
    clinicItems.forEach(it => {
      if (st.sect.on && plane.distanceToPoint(it.pt) < 0) { it.el.style.display = 'none'; it.sp.visible = false; return; }
      it.sp.visible = true;
      _pinV.copy(it.pt).project(camera);
      if (_pinV.z > 1 || _pinV.z < -1) { it.el.style.display = 'none'; return; }
      const x = (_pinV.x * .5 + .5) * w, y = (-_pinV.y * .5 + .5) * h;
      if (split.on && x > w - 10) { it.el.style.display = 'none'; return; }
      it.el.style.display = 'inline-flex';
      vis.push({ el: it.el, x, y });
    });
    if (vis.length) deoverlapPins(vis);
  }

  /* ---------- Çakışan Tıklama Modlarını Otomatik Kapatıcı ---------- */
  function clearGroup(g) {
    if (!g) return;
    while (g.children.length) {
      const o = g.children[0];
      o.traverse(m => {
        if (m.geometry && m.geometry !== measDotGeo && m.geometry !== clinicSphereGeo) m.geometry.dispose();
        if (m.material && m.material.dispose) m.material.dispose();
      });
      g.remove(o);
    }
  }
  function closeOtherClickModes(keep) {
    if (keep !== 'meas' && meas.on) toggleMeas(false);
    if (keep !== 'sim' && sim.on) toggleSim(false);
    if (keep !== 'quiz' && quiz.on) stopQuiz();
    if (keep !== 'osteo' && osteo.on) toggleOsteo(false);
    if (keep !== 'draw' && draw.on) toggleDraw(false);
    if (keep !== 'block' && block.on) toggleBlock(false);
    if (keep !== 'usg' && usg.on) toggleUsg(false);
    if (keep !== 'surg' && surg.on) toggleSurg(false);
    if (keep !== 'tour' && tour.on) toggleTour(false);
    if (keep !== 'bio' && bio.on) toggleBio(false);
    if (keep !== 'ausc' && ausc.on) toggleAusc(false);
    if (keep !== 'split' && split.on) toggleSplit(false);
  }

  /* ---------- 📏 3B Osteometrik Cetvel ve Açı Ölçüm Aracı ---------- */
  const measDotGeo = new T.SphereGeometry(1, 14, 14);
  const measDotMat = new T.MeshBasicMaterial({ color: 0xfacc15, depthTest: false });
  const measLineMat = new T.LineBasicMaterial({ color: 0xfacc15, depthTest: false, linewidth: 2 });
  function toggleMeas(on) {
    meas.on = on !== undefined ? on : !meas.on;
    if (meas.on) closeOtherClickModes('meas');
    if ($('#btnMeas')) $('#btnMeas').classList.toggle('on', meas.on);
    if ($('#measBar')) $('#measBar').classList.toggle('hide', !meas.on);
    meas.pts = [];
    updateMeasStatus();
  }
  function updateMeasStatus(txt) {
    if (!$('#mStatus')) return;
    if (txt) { $('#mStatus').textContent = txt; return; }
    if (meas.mode === 'dist') {
      $('#mStatus').textContent = meas.pts.length === 0 ? 'Model üzerinde 1. noktaya tıklayın' : '2. noktaya tıklayın (Mesafe hesaplanacak)';
    } else {
      const n = meas.pts.length;
      $('#mStatus').textContent = n === 0 ? 'Açı başlangıcı (1. nokta) için tıklayın' : (n === 1 ? 'Açı köşesi (2. tepe noktası) için tıklayın' : '3. noktaya tıklayın (Açı hesaplanacak)');
    }
  }
  function clearMeas() {
    meas.pts = []; meas.items = [];
    while (measGroup.children.length) {
      const o = measGroup.children[0];
      if (o.geometry && o.geometry !== measDotGeo) o.geometry.dispose();
      measGroup.remove(o);
    }
    if ($('#measPins')) $('#measPins').innerHTML = '';
    updateMeasStatus();
  }
  function pickSurface(ev) {
    const r = canvas.getBoundingClientRect();
    const effW = split.on ? (r.width * .5) : r.width;
    mouse.set((ev.clientX - r.left) / effW * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const vis = LAYER_NAMES.filter(n => Anat.layers[n] && Anat.layers[n].visible).map(n => Anat.layers[n]);
    const hits = ray.intersectObjects(vis, true);
    for (const h of hits) {
      if (st.sect.on && plane.distanceToPoint(h.point) < 0) continue;
      let o = h.object, ok = true; while (o && !(o.userData && o.userData.info)) { if (o.visible === false) ok = false; o = o.parent; }
      if (!o || !ok || o.visible === false) continue;
      if (h.object.material && h.object.material.visible === false) continue;
      return h.point.clone();
    }
    return null;
  }
  function addMeasPoint(pt) {
    const dot = new T.Mesh(measDotGeo, measDotMat);
    dot.position.copy(pt); dot.scale.setScalar(Math.max(bodySize * .008, .01)); dot.renderOrder = 99;
    measGroup.add(dot);
    meas.pts.push(pt);
    if (meas.mode === 'dist') {
      if (meas.pts.length === 2) {
        const [p1, p2] = meas.pts;
        const lGeo = new T.BufferGeometry().setFromPoints([p1, p2]);
        const line = new T.Line(lGeo, measLineMat); line.renderOrder = 98;
        measGroup.add(line);
        const rawDist = p1.distanceTo(p2), scale = SCALE_CM[curAnimal && curAnimal.id] || 45;
        const cm = rawDist * scale;
        const label = cm >= 100 ? `${(cm / 100).toFixed(2)} m (${cm.toFixed(0)} cm)` : `${cm.toFixed(1)} cm (${(cm * 10).toFixed(0)} mm)`;
        const mid = p1.clone().add(p2).multiplyScalar(.5);
        const el = document.createElement('div'); el.className = 'mTag'; el.textContent = '📏 ' + label;
        $('#measPins').appendChild(el);
        meas.items.push({ pt: mid, el, label: '📏 ' + label });
        meas.pts = [];
        updateMeasStatus('✓ Ölçüldü: ' + label + ' (Yeni ölçüm için 1. noktaya tıklayın)');
      } else updateMeasStatus();
    } else {
      if (meas.pts.length === 2) {
        const lGeo = new T.BufferGeometry().setFromPoints([meas.pts[0], meas.pts[1]]);
        const line = new T.Line(lGeo, measLineMat); line.renderOrder = 98;
        measGroup.add(line);
        updateMeasStatus();
      } else if (meas.pts.length === 3) {
        const [p1, p2, p3] = meas.pts;
        const lGeo = new T.BufferGeometry().setFromPoints([p2, p3]);
        const line = new T.Line(lGeo, measLineMat); line.renderOrder = 98;
        measGroup.add(line);
        const v1 = p1.clone().sub(p2).normalize(), v2 = p3.clone().sub(p2).normalize();
        const deg = (Math.acos(clamp(v1.dot(v2), -1, 1)) * 180 / Math.PI).toFixed(1) + '°';
        const el = document.createElement('div'); el.className = 'mTag'; el.textContent = '📐 ' + deg;
        $('#measPins').appendChild(el);
        meas.items.push({ pt: p2.clone(), el, label: '📐 ' + deg });
        meas.pts = [];
        updateMeasStatus('✓ Açı Ölçüldü: ' + deg + ' (Yeni açı için tıklayın)');
      } else updateMeasStatus();
    }
  }
  function updateMeasPins() {
    if (!meas.items.length) return;
    const w = split.on ? (stage.clientWidth * .5) : stage.clientWidth, h = stage.clientHeight;
    meas.items.forEach(it => {
      _pinV.copy(it.pt).project(camera);
      if (_pinV.z > 1 || _pinV.z < -1) { it.el.style.display = 'none'; return; }
      const x = (_pinV.x * .5 + .5) * w, y = (-_pinV.y * .5 + .5) * h;
      it.el.style.display = 'block';
      it.el.style.left = x + 'px';
      it.el.style.top = y + 'px';
    });
  }

  /* ---------- ⚖️ Karşılaştırmalı İkili Görünüm (Split-Screen) ---------- */
  function populateCmpSelect() {
    const sel = $('#cmpSelect'); if (!sel) return;
    sel.innerHTML = `<optgroup label="🏛️ Gerçek 3B Müze Taramaları">` +
      SCANS.map(s => `<option value="${s.id}">${s.em} ${s.name} (${s.short})</option>`).join('') +
      `</optgroup><optgroup label="🐾 Katmanlı Modeller">` +
      ANIMALS.map(a => `<option value="${a.id}">${a.em} ${a.name}</option>`).join('') +
      `</optgroup>`;
    sel.value = split.rightId;
  }
  function buildIntoSecondary(id, done) {
    const a = findItem(id); if (!a) return;
    if (split.root2) {
      scene2.remove(split.root2);
      split.root2.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      split.root2 = null;
    }
    const finish = builder => {
      // Ana Anat durumunu koruyarak ikinci modeli oluştur
      const bak = { root: Anat.root, parts: Anat.parts, anim: Anat.anim, skinMats: Anat.skinMats, layers: Anat.layers, meta: Anat.meta };
      const r2 = new T.Group();
      Anat.root = r2; Anat.parts = []; Anat.anim = []; Anat.skinMats = []; Anat.layers = {};
      LAYER_NAMES.forEach(n => { const g = new T.Group(); g.name = n; Anat.layers[n] = g; r2.add(g); });
      _seed = 7;
      builder();
      Anat.skinMats.forEach(m => { m.opacity = .28; });
      Anat.layers.muscle.visible = false; Anat.layers.vessel.visible = false; Anat.layers.nerve.visible = false;
      split.root2 = r2;
      scene2.add(r2);
      split.bbox2.setFromObject(r2);
      split.size2 = split.bbox2.getSize(V()).length() || 1;
      grid2.position.y = Anat.meta.ground ?? 0;
      grid2.visible = $('#cGrid').checked && a.id !== 'fish';
      // Ana Anat durumunu geri yükle
      Anat.root = bak.root; Anat.parts = bak.parts; Anat.anim = bak.anim; Anat.skinMats = bak.skinMats; Anat.layers = bak.layers; Anat.meta = bak.meta;
      $('#splitTagR').textContent = 'Sağ: ' + a.name;
      if (done) done();
    };
    if (a.scanKey) {
      if (scanCache[a.scanKey]) finish(() => buildScan(scanCache[a.scanKey], a));
      else {
        const buf = b64ToBuf(window.SCANS_B64[a.scanKey]);
        gltfLoader.parse(buf, '', gltf => { scanCache[a.scanKey] = gltf; finish(() => buildScan(gltf, a)); });
      }
    } else finish(() => a.build());
  }
  function toggleSplit(on) {
    split.on = on !== undefined ? on : !split.on;
    if (split.on) closeOtherClickModes('split');
    if ($('#btnSplit')) $('#btnSplit').classList.toggle('on', split.on);
    if ($('#cmpBar')) $('#cmpBar').classList.toggle('hide', !split.on);
    if ($('#splitOverlay')) $('#splitOverlay').classList.toggle('hide', !split.on);
    if (split.on) {
      if (curAnimal && split.rightId === curAnimal.id) {
        split.rightId = curAnimal.id === 'scan_canis' ? 'scan_cat' : 'scan_canis';
      }
      populateCmpSelect();
      if (curAnimal) {
        $('#cmpLeftTxt').textContent = 'Sol: ' + curAnimal.name;
        $('#splitTagL').textContent = 'Sol: ' + curAnimal.name;
      }
      buildIntoSecondary(split.rightId);
    } else {
      renderer.setScissorTest(false);
    }
    resize();
  }

  /* ---------- ✏️ Ekran Üzeri Çizim ve 📄 Çalışma Kartı Rapor Çıktısı ---------- */
  function toggleDraw(on) {
    draw.on = on !== undefined ? on : !draw.on;
    if (draw.on) closeOtherClickModes('draw');
    if ($('#btnDraw')) $('#btnDraw').classList.toggle('on', draw.on);
    if ($('#drawBar')) $('#drawBar').classList.toggle('hide', !draw.on);
    updateDrawCursor();
  }
  function updateDrawCursor() {
    if (!dc) return;
    dc.classList.toggle('active', draw.on && draw.tool !== 'orbit');
  }
  function drawArrow(ctx, x1, y1, x2, y2, col) {
    const head = 14, ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - Math.PI / 6), y2 - head * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(ang + Math.PI / 6), y2 - head * Math.sin(ang + Math.PI / 6));
    ctx.closePath(); ctx.fill();
  }
  function redraw2D() {
    if (!dctx || !dc) return;
    dctx.clearRect(0, 0, dc.width, dc.height);
    const all = draw.cur ? [...draw.strokes, draw.cur] : draw.strokes;
    all.forEach(s => {
      if (s.type === 'pen' && s.pts.length > 1) {
        dctx.strokeStyle = s.color; dctx.lineWidth = 3.2; dctx.lineCap = 'round'; dctx.lineJoin = 'round';
        dctx.beginPath(); dctx.moveTo(s.pts[0].x, s.pts[0].y);
        for (let i = 1; i < s.pts.length; i++) dctx.lineTo(s.pts[i].x, s.pts[i].y);
        dctx.stroke();
      } else if (s.type === 'arrow' && s.pts.length >= 2) {
        const p0 = s.pts[0], p1 = s.pts[s.pts.length - 1];
        drawArrow(dctx, p0.x, p0.y, p1.x, p1.y, s.color);
      }
    });
  }
  if (dc) {
    dc.addEventListener('pointerdown', e => {
      if (!draw.on || draw.tool === 'orbit') return;
      const r = dc.getBoundingClientRect(), pt = { x: e.clientX - r.left, y: e.clientY - r.top };
      draw.cur = { type: draw.tool, color: draw.color, pts: [pt] };
      dc.setPointerCapture(e.pointerId);
      redraw2D();
    });
    dc.addEventListener('pointermove', e => {
      if (!draw.cur) return;
      const r = dc.getBoundingClientRect(), pt = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (draw.cur.type === 'arrow') draw.cur.pts = [draw.cur.pts[0], pt];
      else draw.cur.pts.push(pt);
      redraw2D();
    });
    dc.addEventListener('pointerup', () => {
      if (draw.cur) { draw.strokes.push(draw.cur); draw.cur = null; redraw2D(); }
    });
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = (text || '').split(' '); let line = '';
    for (let n = 0; n < words.length; n++) {
      const test = line + words[n] + ' ';
      if (ctx.measureText(test).width > maxWidth && n > 0) {
        ctx.fillText(line, x, y); line = words[n] + ' '; y += lineHeight;
      } else line = test;
    }
    if (line) { ctx.fillText(line, x, y); y += lineHeight; }
    return y;
  }

  function exportStudySheet() {
    renderSceneFrame();
    const W = 1600, H = 960, sideW = 460, viewW = W - sideW;
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const ctx = out.getContext('2d');
    // Sahne arka planı
    const grad = ctx.createRadialGradient(viewW * .5, H * .4, 50, viewW * .5, H * .5, viewW * .7);
    grad.addColorStop(0, '#1c2638'); grad.addColorStop(1, '#0b0f16');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, viewW, H);

    // 3B WebGL görüntüsünü çiz
    const sw = canvas.width, sh = canvas.height;
    const scale = Math.min(viewW / sw, H / sh);
    const dw = sw * scale, dh = sh * scale, dx = (viewW - dw) * .5, dy = (H - dh) * .5;
    ctx.drawImage(canvas, dx, dy, dw, dh);

    // 2B Çizim katmanını ekle
    if (dc) ctx.drawImage(dc, dx, dy, dw, dh);

    // Aktif 3B etiketleri, klinik noktaları ve ölçümleri rapor üzerine işle
    const sx = dw / stage.clientWidth, sy = dh / stage.clientHeight;
    const drawBadge = (x, y, txt, bg, border, fg) => {
      ctx.font = 'bold 13px "Segoe UI", sans-serif';
      const tw = ctx.measureText(txt).width + 18;
      ctx.fillStyle = bg; ctx.strokeStyle = border; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(dx + x * sx - tw / 2, dy + y * sy - 26, tw, 24, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = fg; ctx.fillText(txt, dx + x * sx - tw / 2 + 9, dy + y * sy - 10);
    };
    if (st.pins) pinItems.forEach(it => {
      if (it.el.style.display === 'none') return;
      drawBadge(parseFloat(it.el.style.left), parseFloat(it.el.style.top), it.p.userData.info.name, 'rgba(12,17,27,0.9)', '#27d3c3', '#e6ebf5');
    });
    if (st.clinic) clinicItems.forEach(it => {
      if (it.el.style.display === 'none') return;
      drawBadge(parseFloat(it.el.style.left), parseFloat(it.el.style.top), '🩺 ' + it.c.title, 'rgba(35,12,20,0.92)', '#f43f5e', '#ffe4e6');
    });
    meas.items.forEach(it => {
      if (it.el.style.display === 'none') return;
      drawBadge(parseFloat(it.el.style.left), parseFloat(it.el.style.top), it.label, 'rgba(15,20,32,0.95)', '#facc15', '#fef08a');
    });

    // Sağ Bilgi Kartı Paneli
    ctx.fillStyle = '#121823'; ctx.fillRect(viewW, 0, sideW, H);
    ctx.strokeStyle = '#263046'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(viewW, 0); ctx.lineTo(viewW, H); ctx.stroke();

    let y = 44; const padX = viewW + 28, maxW = sideW - 56;
    ctx.fillStyle = '#27d3c3'; ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.fillText('⚕ ANATOMİLAB 3D – VETERİNER ÇALIŞMA KARTI', padX, y); y += 34;

    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px "Segoe UI", sans-serif';
    ctx.fillText(curAnimal ? curAnimal.name : 'Anatomi Modeli', padX, y); y += 24;
    ctx.fillStyle = '#27d3c3'; ctx.font = 'italic 16px "Segoe UI", sans-serif';
    ctx.fillText(curAnimal ? curAnimal.latin : '', padX, y); y += 28;

    ctx.strokeStyle = '#263046'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padX, y); ctx.lineTo(W - 28, y); ctx.stroke(); y += 26;

    // Seçili parça veya Klinik nokta veya Genel bilgi
    if (st.sel) {
      const inf = st.sel.userData.info, L = LAYERS[inf.layer];
      ctx.fillStyle = L[2]; ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.fillText('● SEÇİLİ YAPI (' + L[0].toUpperCase() + ')', padX, y); y += 26;
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px "Segoe UI", sans-serif';
      y = wrapText(ctx, inf.name, padX, y, maxW, 28);
      ctx.fillStyle = '#27d3c3'; ctx.font = 'italic 15px "Segoe UI", sans-serif';
      y = wrapText(ctx, inf.latin, padX, y, maxW, 22); y += 8;
      ctx.fillStyle = '#c5cee0'; ctx.font = '14.5px "Segoe UI", sans-serif';
      y = wrapText(ctx, inf.desc, padX, y, maxW, 22); y += 18;
    } else if (activeClinic) {
      ctx.fillStyle = '#f43f5e'; ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.fillText(activeClinic.cat.toUpperCase(), padX, y); y += 26;
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px "Segoe UI", sans-serif';
      y = wrapText(ctx, activeClinic.title, padX, y, maxW, 26);
      ctx.fillStyle = '#27d3c3'; ctx.font = 'italic 14px "Segoe UI", sans-serif';
      y = wrapText(ctx, activeClinic.latin, padX, y, maxW, 20); y += 8;
      ctx.fillStyle = '#c5cee0'; ctx.font = '14px "Segoe UI", sans-serif';
      y = wrapText(ctx, activeClinic.desc, padX, y, maxW, 21); y += 10;
      ctx.fillStyle = '#fecdd3'; ctx.font = '13.5px "Segoe UI", sans-serif';
      y = wrapText(ctx, 'Uygulama: ' + activeClinic.proc, padX, y, maxW, 20); y += 16;
    } else if (curAnimal && curAnimal.cfg.facts) {
      ctx.fillStyle = '#8c98b0'; ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.fillText('ANATOMİK ÖZELLİKLER', padX, y); y += 22;
      ctx.fillStyle = '#c5cee0'; ctx.font = '14px "Segoe UI", sans-serif';
      curAnimal.cfg.facts.forEach(f => { y = wrapText(ctx, '• ' + f, padX, y, maxW, 21); y += 6; });
      y += 10;
    }

    // Ölçüm listesi varsa yazdır
    if (meas.items.length) {
      ctx.strokeStyle = '#263046'; ctx.beginPath(); ctx.moveTo(padX, y); ctx.lineTo(W - 28, y); ctx.stroke(); y += 24;
      ctx.fillStyle = '#facc15'; ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.fillText('📏 OSTEOMETRİK ÖLÇÜMLER', padX, y); y += 22;
      ctx.fillStyle = '#fef08a'; ctx.font = '14px "Segoe UI", sans-serif';
      meas.items.slice(0, 6).forEach((m, idx) => { ctx.fillText(`${idx + 1}. ${m.label}`, padX, y); y += 20; });
      y += 10;
    }

    // Aktif katmanlar özeti
    ctx.strokeStyle = '#263046'; ctx.beginPath(); ctx.moveTo(padX, y); ctx.lineTo(W - 28, y); ctx.stroke(); y += 24;
    ctx.fillStyle = '#8c98b0'; ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.fillText('AKTİF ANATOMİK SİSTEMLER', padX, y); y += 22;
    LAYER_NAMES.forEach(n => {
      if (!st.layers[n]) return;
      ctx.fillStyle = LAYERS[n][2]; ctx.fillText('●', padX, y);
      ctx.fillStyle = '#d5def0'; ctx.font = '13.5px "Segoe UI", sans-serif';
      ctx.fillText(`${LAYERS[n][0]} (${LAYERS[n][1]})`, padX + 18, y); y += 20;
    });

    // Alt bilgi
    ctx.fillStyle = '#6c7890'; ctx.font = '12px "Segoe UI", sans-serif';
    ctx.fillText('AnatomiLab 3D Atlası · ' + new Date().toLocaleDateString('tr-TR'), padX, H - 22);

    const link = document.createElement('a');
    link.download = (curAnimal ? curAnimal.name : 'anatomi') + '-calisma-karti.png';
    link.href = out.toDataURL('image/png');
    link.click();
  }

  /* ---------- 🎬 Rehberli Kamera Turları ve Otomatik Diseksiyon ---------- */
  function findPartRe(re) {
    return Anat.parts.find(p => re.test(p.userData.info.name + ' ' + p.userData.info.latin));
  }
  function buildToursForCurrent() {
    tour.list = [];
    if (!curAnimal) return;
    if (curAnimal.isScan) {
      // 1. Osteolojik Bölgeler Turu
      const steps1 = Anat.parts.map(p => ({
        title: p.userData.info.name,
        desc: `<b>${p.userData.info.name}</b> <i>(${p.userData.info.latin})</i>: ${p.userData.info.desc}`,
        part: p, layers: ['bone'], exp: 0
      }));
      if (steps1.length) tour.list.push({ name: '🏛️ Osteolojik Bölgeler Diseksiyonu', steps: steps1 });
      // 2. Patlatılmış Morfoloji ve Kraniometri Turu
      const clList = CLINIC_DB[curAnimal.id] || [];
      if (clList.length) {
        tour.list.push({
          name: '🦷 Kraniometrik & Klinik Odaklar Turu',
          steps: clList.map((c, idx) => ({
            title: c.title,
            desc: `<b>${c.title}</b> <i>(${c.latin})</i>: ${c.desc} — <b>Uygulama:</b> ${c.proc}`,
            clinicIdx: idx, layers: ['bone'], exp: idx === clList.length - 1 ? .25 : 0
          }))
        });
      }
    } else {
      const cvSteps = [
        { re: /kalp|heart|ventrikül/i, l: ['bone', 'organ', 'vessel'], op: .15, exp: 0, note: 'Dolaşım sisteminin merkez pompası; perikard kesesi içinde göğüs boşluğunda yer alır.' },
        { re: /akciğer|lung|solungaç|gill|hava kesesi/i, l: ['bone', 'organ'], op: .18, exp: .08, note: 'Oksijen-karbondioksit gaz alışverişinin gerçekleştiği solunum parankimi.' },
        { re: /aort|arteria|vena|damar/i, l: ['bone', 'vessel', 'organ'], op: .12, exp: 0, note: 'Kalpten çıkan ana arteriyel hat ve dokulardan dönen venöz sistem.' },
        { re: /trakea|soluk|operkulum|bronş/i, l: ['bone', 'organ'], op: .22, exp: 0, note: 'Üst solunum yolundan gaz değişim yüzeyine uzanan iletim hattı.' }
      ].map(s => { const p = findPartRe(s.re); return p ? { title: p.userData.info.name, desc: `<b>${p.userData.info.name}</b> <i>(${p.userData.info.latin})</i>: ${s.note}`, part: p, layers: s.l, skinOp: s.op, exp: s.exp } : null; }).filter(Boolean);
      if (cvSteps.length) tour.list.push({ name: '🫀 Kardiyovasküler & Solunum Diseksiyonu', steps: cvSteps });

      const giSteps = [
        { re: /rumen|mide|kursak|stomach|taşlık/i, l: ['bone', 'organ'], op: .15, exp: 0, note: 'Besinlerin kimyasal, mikrobiyal ve mekanik sindiriminin başladığı ana sindirim odası.' },
        { re: /retikulum|omasum|abomasum|karaciğer|liver/i, l: ['bone', 'organ'], op: .15, exp: .12, note: 'Diyaframın hemen gerisinde yer alan ön mide bölmeleri ve karaciğer metabolizma merkezi.' },
        { re: /dalak|pankreas|spleen/i, l: ['bone', 'organ', 'vessel'], op: .15, exp: .15, note: 'Eritrosit depolama, bağışıklık yanıtı ve sindirim enzimleri salgılama merkezi.' },
        { re: /bağırsak|kolon|sekum|intestin/i, l: ['bone', 'organ'], op: .15, exp: .05, note: 'Besin emilimi, fermantasyon ve su geri kazanımının gerçekleştiği intestinal kanal.' },
        { re: /böbrek|mesane|kidney/i, l: ['bone', 'organ', 'vessel'], op: .15, exp: .1, note: 'Retroperitoneal bölgede kanı süzen böbrekler ve üriner boşaltım sistemi.' }
      ].map(s => { const p = findPartRe(s.re); return p ? { title: p.userData.info.name, desc: `<b>${p.userData.info.name}</b> <i>(${p.userData.info.latin})</i>: ${s.note}`, part: p, layers: s.l, skinOp: s.op, exp: s.exp } : null; }).filter(Boolean);
      if (giSteps.length) tour.list.push({ name: '🍽️ Sindirim ve Üriner Sistem Turu', steps: giSteps });

      const neuroSteps = [
        { re: /kafatası|cranium/i, l: ['bone', 'nerve'], op: .12, exp: 0, note: 'Merkezi sinir sistemini ve duyu organlarını koruyan kraniyum çatısı.' },
        { re: /beyin|serebrum|serebellum|brain/i, l: ['bone', 'nerve'], op: .1, exp: .18, note: 'Kafatası boşluğu içindeki serebral yarımküreler, beyincik ve beyin sapı.' },
        { re: /omurilik|spinal|brakiyal|siyatik/i, l: ['bone', 'nerve'], op: .1, exp: 0, note: 'Omurga kanalı boyunca uzanan medulla spinalis ve ekstremitelere giden periferik sinir ağları.' },
        { re: /skapula|humerus|pektoral/i, l: ['bone', 'muscle'], op: .15, exp: .12, note: 'Ön ekstremite / kanat kemeri kemik ve lokomotor kas grubu.' },
        { re: /pelvis|femur|tibia|kuadriseps|gluteal/i, l: ['bone', 'muscle'], op: .15, exp: .12, note: 'İtici hareket kuvvetini üreten arka ekstremite ve pelvis kemeri.' }
      ].map(s => { const p = findPartRe(s.re); return p ? { title: p.userData.info.name, desc: `<b>${p.userData.info.name}</b> <i>(${p.userData.info.latin})</i>: ${s.note}`, part: p, layers: s.l, skinOp: s.op, exp: s.exp } : null; }).filter(Boolean);
      if (neuroSteps.length) tour.list.push({ name: '🦴 Lokomotor & Sinir Sistemi Turu', steps: neuroSteps });
    }
    const sel = $('#tourSelect');
    if (sel) {
      sel.innerHTML = tour.list.map((t, i) => `<option value="${i}">${t.name}</option>`).join('');
      tour.idx = 0; tour.step = 0;
      if (tour.on) runTourStep();
    }
  }
  function toggleTour(on) {
    tour.on = on !== undefined ? on : !tour.on;
    if (tour.on) closeOtherClickModes('tour');
    if ($('#btnTour')) $('#btnTour').classList.toggle('on', tour.on);
    if ($('#tourBar')) $('#tourBar').classList.toggle('hide', !tour.on);
    if (tour.on) {
      if (!tour.list.length) buildToursForCurrent();
      tour.step = 0;
      runTourStep();
    } else {
      stopTourAuto();
    }
  }
  function runTourStep() {
    const curT = tour.list[tour.idx];
    if (!curT || !curT.steps.length) return;
    tour.step = (tour.step + curT.steps.length) % curT.steps.length;
    const s = curT.steps[tour.step];
    exitIsolation(true);
    if (s.layers) {
      LAYER_NAMES.forEach(n => st.layers[n] = s.layers.includes(n));
      applyLayers();
    }
    if (s.skinOp !== undefined) { st.skinOp = s.skinOp; $('#rSkin').value = st.skinOp; applySkin(); }
    if (s.exp !== undefined) { st.exp = s.exp; $('#rExp').value = st.exp; applyExplode(); }
    if (s.part) {
      select(s.part);
      flyTo(partCenter(s.part), s.part);
    } else if (s.clinicIdx !== undefined) {
      if (!st.clinic) { st.clinic = true; if ($('#btnClinic')) $('#btnClinic').classList.add('on'); rebuildClinic(); }
      const ci = clinicItems[s.clinicIdx];
      if (ci) { activeClinic = ci.c; showClinicInfo(ci.c); flyTo(ci.pt, null); }
    }
    if ($('#tourStepTxt')) $('#tourStepTxt').textContent = `${tour.step + 1} / ${curT.steps.length}`;
    if ($('#tourDesc')) $('#tourDesc').innerHTML = s.desc;
  }
  function stepTour(dir) {
    tour.step += dir;
    runTourStep();
  }
  function stopTourAuto() {
    tour.auto = false;
    if (tour.timer) { clearInterval(tour.timer); tour.timer = null; }
    if ($('#tAuto')) $('#tAuto').classList.remove('on');
  }
  function toggleTourAuto() {
    if (tour.auto) stopTourAuto();
    else {
      tour.auto = true;
      if ($('#tAuto')) $('#tAuto').classList.add('on');
      tour.timer = setInterval(() => stepTour(1), 4200);
    }
  }

  /* ---------- 🦴 3B Biyomekanik Hareket & Çene Isırma Simülasyonu ---------- */
  function assignBioRoles(a) {
    const gmin = bbox.min, gspan = bbox.getSize(V());
    Anat.parts.forEach(p => {
      const inf = p.userData.info, txt = (inf.name + ' ' + inf.latin).toLocaleLowerCase('tr');
      const c = p.userData.c3d;
      const nx = (c.x - gmin.x) / (gspan.x || 1), ny = (c.y - gmin.y) / (gspan.y || 1), nz = (c.z - gmin.z) / (gspan.z || 1);
      let role = 'none', pivot = c.clone();
      if (a.id === 'scan_canis' || a.id === 'scan_cat' || a.id === 'scan_cetacean' || a.id === 'scan_shark' || a.id === 'scan_diodon') {
        if (/alt çene|mandibul|meckel|dentale|gaga/i.test(txt) || ny < .42) {
          role = 'jaw_lower';
          pivot = V(lerp(gmin.x, bbox.max.x, .35), lerp(gmin.y, bbox.max.y, .45), c.z);
        } else {
          role = 'jaw_upper';
          pivot = V(lerp(gmin.x, bbox.max.x, .35), lerp(gmin.y, bbox.max.y, .52), c.z);
        }
      } else if (a.id === 'fish') {
        role = 'fish_swim';
      } else if (a.id === 'eagle') {
        if (/humerus|radius|ulna|karpometakarpus|kanat|uçuş/i.test(txt)) {
          role = nz >= .5 ? 'wing_l' : 'wing_r';
          pivot = V(c.x, lerp(gmin.y, bbox.max.y, .62), lerp(gmin.z, bbox.max.z, .5));
        } else if (/kuyruk|rektri/i.test(txt)) {
          role = 'tail_wag';
        }
      } else {
        // Dört ayaklılar (dog, cat, horse, cow) ve kaplumbağa iskeleti (scan_tortoise)
        if (/alt çene|mandibul/i.test(txt)) {
          role = 'jaw_lower';
          pivot = V(c.x - gspan.x * .08, c.y + gspan.y * .05, c.z);
        } else if (/kafatası|cranium|boyun|rostral|boynuz|cornu|göz|kulak|beyin/i.test(txt)) {
          role = 'head_nod';
          pivot = V(lerp(gmin.x, bbox.max.x, .62), lerp(gmin.y, bbox.max.y, .65), c.z);
        } else if (/kuyruk|kaudal/i.test(txt)) {
          role = 'tail_wag';
          pivot = V(lerp(gmin.x, bbox.max.x, .18), lerp(gmin.y, bbox.max.y, .68), c.z);
        } else if (/skapula|humerus|radius|ulna|karpus|metakarpus|ön parmak|ön ekstremite|biseps|triseps|deltoid|brakiyal|toynak.*ön/i.test(txt)) {
          role = nz >= .5 ? 'limb_fl' : 'limb_fr';
          pivot = V(c.x, lerp(gmin.y, bbox.max.y, .58), c.z);
        } else if (/femur|tibia|fibula|patella|tarsus|kalkaneus|metatarsus|arka parmak|arka bacak|arka ekstremite|kuadriseps|hamstring|gluteal|gastroknemius|siyatik/i.test(txt)) {
          role = nz >= .5 ? 'limb_hl' : 'limb_hr';
          pivot = V(c.x, lerp(gmin.y, bbox.max.y, .60), c.z);
        }
      }
      p.userData.bioRole = role;
      p.userData.bioPivot = pivot;
      p.userData.bioNx = nx;
    });
    if ($('#bioModeTxt')) {
      const isSkull = a.id === 'scan_canis' || a.id === 'scan_cat' || a.id === 'scan_cetacean' || a.id === 'scan_shark' || a.id === 'scan_diodon';
      $('#bioModeTxt').textContent = isSkull ? '🦷 Temporomandibular Çene Isırma Kinematiği' : (a.id === 'eagle' ? '🦅 Kanat Çırpma & Uçuş Kinematiği' : (a.id === 'fish' ? '🐟 Karangiform Yüzme Dalga Kinematiği' : '🐾 Dört Ayaklı Yürüyüş & Eklem Kinematiği'));
    }
  }
  function toggleBio(on) {
    bio.on = on !== undefined ? on : !bio.on;
    if (bio.on) closeOtherClickModes('bio');
    if ($('#btnBio')) $('#btnBio').classList.toggle('on', bio.on);
    if ($('#bioBar')) $('#bioBar').classList.toggle('hide', !bio.on);
    if (!bio.on) {
      Anat.parts.forEach(p => {
        if (p.userData.baseRot) p.rotation.copy(p.userData.baseRot);
      });
      applyExplode();
    }
  }
  function updateBiomechanics(t) {
    if (!bio.on || !Anat.parts.length) return;
    const w = t * 2.8 * bio.spd, A = bio.amp, kExp = st.exp * bodySize * .22;
    const bite = Math.max(0, Math.sin(w)) * .32 * A;
    const gait = Math.sin(w) * .22 * A;
    Anat.parts.forEach(p => {
      const r = p.userData.bioRole;
      p.position.copy(p.userData.base).addScaledVector(p.userData.dir, kExp * p.userData.fac);
      p.rotation.copy(p.userData.baseRot);
      if (!r || r === 'none') return;
      if (r === 'jaw_lower') {
        p.rotation.z = p.userData.baseRot.z - bite;
        p.position.y -= bite * bodySize * .065;
      } else if (r === 'jaw_upper') {
        p.rotation.z = p.userData.baseRot.z + bite * .15;
        p.position.y += bite * bodySize * .015;
      } else if (r === 'head_nod') {
        p.position.y += Math.sin(w * 2) * bodySize * .012 * A;
        p.rotation.z = p.userData.baseRot.z + Math.sin(w) * .045 * A;
      } else if (r === 'tail_wag') {
        p.rotation.y = p.userData.baseRot.y + Math.sin(w * 1.8) * .18 * A;
        p.position.z += Math.sin(w * 1.8) * bodySize * .025 * A;
      } else if (r === 'limb_fl' || r === 'limb_hr') {
        p.rotation.z = p.userData.baseRot.z + gait;
        p.position.x += gait * bodySize * .045;
      } else if (r === 'limb_fr' || r === 'limb_hl') {
        p.rotation.z = p.userData.baseRot.z - gait;
        p.position.x -= gait * bodySize * .045;
      } else if (r === 'wing_l') {
        const flap = Math.sin(w * 1.4) * .28 * A;
        p.rotation.x = p.userData.baseRot.x + flap;
        p.position.y += flap * bodySize * .08;
      } else if (r === 'wing_r') {
        const flap = Math.sin(w * 1.4) * .28 * A;
        p.rotation.x = p.userData.baseRot.x - flap;
        p.position.y += flap * bodySize * .08;
      } else if (r === 'fish_swim') {
        const wave = Math.sin(w * 1.8 - p.userData.bioNx * 4.5) * bodySize * .032 * A * (1.15 - p.userData.bioNx * .6);
        p.position.z += wave;
        p.rotation.y = p.userData.baseRot.y + wave * 1.8;
      }
    });
  }

  /* ---------- 🔖 Kişisel Ders Notları ve Yer İmi (Bookmark) Kaydetme ---------- */
  const BMK_KEY = 'anat_bookmarks_v1';
  let bookmarks = [];
  function loadBookmarks() {
    try {
      const raw = localStorage.getItem(BMK_KEY);
      if (raw) bookmarks = JSON.parse(raw);
    } catch (e) { bookmarks = []; }
    if (!bookmarks || !bookmarks.length) {
      bookmarks = [
        {
          id: 1, title: '🐄 Sığır – 4 Bölmeli Ruminant Mide & Rumen', note: 'Sol karın boşluğunun tamamını dolduran rumen, diyafram komşuluğundaki retikulum (TRP bölgesi), omasum ve abomasum komşuluğu.',
          animalId: 'cow', animalName: 'Sığır', em: '🐄',
          camPos: [0.55, 0.88, 1.85], camTgt: [0, 0.58, 0],
          layers: { skin: true, muscle: false, bone: true, organ: true, vessel: true, nerve: false },
          skinOp: 0.14, exp: 0, sect: { on: false, axis: 'z', pos: 0, inv: false }, theme: 'studio', xray: false,
          selName: 'İşkembe (Rumen – 1. Mide Bölmesi)', strokes: []
        },
        {
          id: 2, title: '🐕 Köpek – Toraks ve Kalp İncelemesi', note: 'Sol 4–6. interkostal aralık düzeyinde kalp ve akciğer loblarının komşuluğu.',
          animalId: 'dog', animalName: 'Köpek', em: '🐕',
          camPos: [0.65, 0.92, 1.55], camTgt: [0.05, 0.52, 0],
          layers: { skin: false, muscle: false, bone: true, organ: true, vessel: true, nerve: false },
          skinOp: 0.15, exp: 0, sect: { on: false, axis: 'z', pos: 0, inv: false }, theme: 'studio', xray: false,
          selName: 'Kalp', strokes: []
        }
      ];
      saveBookmarksToStorage();
    }
    renderBookmarks();
  }
  function saveBookmarksToStorage() {
    try { localStorage.setItem(BMK_KEY, JSON.stringify(bookmarks)); } catch (e) {}
  }
  function renderBookmarks() {
    const box = $('#bmkList'); if (!box) return;
    if (!bookmarks.length) {
      box.innerHTML = '<small style="color:var(--mut);padding:4px">Henüz kaydedilmiş ders notu yok.</small>';
      return;
    }
    box.innerHTML = '';
    bookmarks.forEach(b => {
      const el = document.createElement('div');
      el.className = 'bmkItem';
      el.innerHTML = `<div class="bTxt"><b>${b.em || '📌'} ${b.title}</b><small>${b.animalName} · ${b.note || 'Görünüm kaydı'}</small></div><button class="bDel" title="Sil">✕</button>`;
      el.querySelector('.bTxt').onclick = () => applyBookmark(b);
      el.querySelector('.bDel').onclick = ev => {
        ev.stopPropagation();
        bookmarks = bookmarks.filter(x => x.id !== b.id);
        saveBookmarksToStorage();
        renderBookmarks();
      };
      box.appendChild(el);
    });
  }
  function saveBookmark() {
    if (!curAnimal) return;
    const titleIn = $('#bmkTitle'), noteIn = $('#bmkNote');
    const title = (titleIn && titleIn.value.trim()) || (st.sel ? `${curAnimal.name} – ${st.sel.userData.info.name}` : `${curAnimal.name} Görünümü`);
    const note = (noteIn && noteIn.value.trim()) || (st.sel ? st.sel.userData.info.desc : 'Kaydedilmiş 3B çalışma görünümü.');
    const item = {
      id: Date.now(), title, note,
      animalId: curAnimal.id, animalName: curAnimal.name, em: curAnimal.em,
      camPos: camera.position.toArray(), camTgt: controls.target.toArray(),
      layers: { ...st.layers }, skinOp: st.skinOp, exp: st.exp,
      sect: { ...st.sect }, theme: st.theme, xray: st.xray,
      selName: st.sel ? st.sel.userData.info.name : null,
      strokes: JSON.parse(JSON.stringify(draw.strokes))
    };
    bookmarks.unshift(item);
    saveBookmarksToStorage();
    renderBookmarks();
    if (titleIn) titleIn.value = '';
    if (noteIn) noteIn.value = '';
  }
  function applyBookmark(b) {
    const restoreState = () => {
      Object.assign(st.layers, b.layers || {});
      st.skinOp = b.skinOp ?? .32; $('#rSkin').value = st.skinOp;
      st.exp = b.exp ?? 0; $('#rExp').value = st.exp;
      if (b.sect) {
        Object.assign(st.sect, b.sect);
        $('#cSect').checked = st.sect.on;
        $('#rSect').value = st.sect.pos;
        $('#cInv').checked = st.sect.inv;
        $$('#axis button').forEach(x => x.classList.toggle('on', x.dataset.axis === st.sect.axis));
      }
      st.theme = b.theme || 'studio';
      st.xray = !!b.xray;
      if ($('#btnXray')) $('#btnXray').classList.toggle('on', st.xray);
      refreshAll();
      if (b.camPos && b.camTgt) {
        camera.position.fromArray(b.camPos);
        controls.target.fromArray(b.camTgt);
        controls.update();
        flyGoal = null;
      }
      draw.strokes = b.strokes ? JSON.parse(JSON.stringify(b.strokes)) : [];
      redraw2D();
      if (b.selName) {
        const found = Anat.parts.find(p => p.userData.info.name === b.selName);
        if (found) select(found);
      }
      if (b.note) {
        $('#infoBody').innerHTML += `<div class="clinicBox" style="border-left-color:var(--acc);background:rgba(39,211,195,.1);color:var(--txt)"><b>🔖 Kayıtlı Ders Notu: ${b.title}</b>${b.note}</div>`;
      }
    };
    if (!curAnimal || curAnimal.id !== b.animalId) {
      loadAnimal(b.animalId);
      setTimeout(restoreState, 320);
    } else restoreState();
  }
  function exportBookmarks() {
    const blob = new Blob([JSON.stringify(bookmarks, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.download = 'anatomilab-ders-notlari.json';
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function importBookmarks(file) {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const arr = JSON.parse(rd.result);
        if (Array.isArray(arr)) {
          bookmarks = [...arr, ...bookmarks];
          saveBookmarksToStorage();
          renderBookmarks();
        }
      } catch (err) { alert('JSON dosyası okunamadı: ' + err.message); }
    };
    rd.readAsText(file);
  }

  /* ---------- 🐕‍🦺 Irk Morfolojisi, BCS (1–9) & Ontogenetik Gelişim Evresi ---------- */
  function resetMorph(apply = true) {
    morph.skull = 0; morph.bcs = 5; morph.age = 1;
    if ($('#rMorphSkull')) $('#rMorphSkull').value = 0;
    if ($('#rMorphBcs')) $('#rMorphBcs').value = 5;
    if ($('#rMorphAge')) $('#rMorphAge').value = 1;
    clearGroup(ageGroup);
    if (apply) applyMorph();
    else {
      if ($('#oMorphSkull')) $('#oMorphSkull').textContent = 'Mezosefalik (0)';
      if ($('#oMorphBcs')) $('#oMorphBcs').textContent = 'BCS 5/9 (İdeal)';
      if ($('#oMorphAge')) $('#oMorphAge').textContent = 'Yetişkin (1.0)';
    }
  }
  function applyMorph() {
    const sk = morph.skull, bcs = morph.bcs, age = morph.age ?? 1;
    const skLbl = sk < -.25 ? `Brakisefalik (${sk.toFixed(2)})` : (sk > .25 ? `Dolikosefalik (+${sk.toFixed(2)})` : `Mezosefalik (${sk.toFixed(2)})`);
    const bcsTags = { 1: 'Kaşektik', 2: 'Çok Zayıf', 3: 'Zayıf', 4: 'Hafif İnce', 5: 'İdeal', 6: 'Hafif Kilolu', 7: 'Ağır', 8: 'Obez', 9: 'Morbid Obez' };
    const ageLbl = age < .85 ? `Yavru / Pediatrik (${age.toFixed(2)} · Açık Epifiz)` : (age > 1.15 ? `Geriatrik / Senil (${age.toFixed(2)} · Osteofit & Sarkopeni)` : `Yetişkin (${age.toFixed(2)})`);
    if ($('#oMorphSkull')) $('#oMorphSkull').textContent = skLbl;
    if ($('#oMorphBcs')) $('#oMorphBcs').textContent = `BCS ${bcs}/9 (${bcsTags[Math.round(bcs)] || 'İdeal'})`;
    if ($('#oMorphAge')) $('#oMorphAge').textContent = ageLbl;
    if (!Anat.parts.length) return;
    const bcsDelta = (bcs - 5) / 4; // -1 .. +1
    const juv = clamp(1 - age, 0, 1); // 0..1 (Pediatrik oran)
    const ger = clamp(age - 1, 0, 1); // 0..1 (Geriatrik oran)
    clearGroup(ageGroup);

    const epiphysealPlates = [];
    const geriatricJoints = [];

    Anat.parts.forEach(p => {
      if (!p.userData.baseScale) p.userData.baseScale = p.scale.clone();
      const bs = p.userData.baseScale;
      const inf = p.userData.info, txt = (inf.name + ' ' + inf.latin).toLocaleLowerCase('tr');
      const isHead = /kafatası|cranium|çene|mandibul|maksil|rostral|nazal|kesici|kanin|premolar|molar|karnasiyal|orbita|zigomatik|gaga|beyin|göz|kulak|burun|dil/i.test(txt) || (curAnimal && (curAnimal.id === 'scan_canis' || curAnimal.id === 'scan_cat' || curAnimal.id === 'scan_cetacean' || curAnimal.id === 'scan_shark' || curAnimal.id === 'scan_diodon'));
      const isLongBone = inf.layer === 'bone' && /femur|tibia|humerus|radius|ulna|metakarp|metatars/i.test(txt);
      const isSpineOrJoint = inf.layer === 'bone' && /omur|vertebr|sakrum|pelvis|kalça|femur|skapula/i.test(txt);
      let sx = 1, sy = 1, sz = 1;
      if (isHead && Math.abs(sk) > .01) {
        sx *= (1 + sk * .32);
        sz *= (1 - sk * .18);
        sy *= (1 - sk * .06);
      }
      if (Math.abs(bcsDelta) > .01) {
        if (inf.layer === 'skin') {
          sy *= (1 + bcsDelta * .22);
          sz *= (1 + bcsDelta * .28);
        } else if (inf.layer === 'muscle') {
          sy *= (1 + bcsDelta * .14);
          sz *= (1 + bcsDelta * .18);
        } else if (inf.layer === 'organ') {
          sy *= (1 + bcsDelta * .06);
          sz *= (1 + bcsDelta * .08);
        }
      }
      // Ontogenetik gelişim ölçeklemesi (Pediatrik allometri & Geriatrik sarkopeni)
      if (juv > .05) {
        if (isHead) { sx *= (1 + juv * .14); sy *= (1 + juv * .16); sz *= (1 + juv * .16); }
        else if (isLongBone) { sy *= (1 - juv * .18); sx *= (1 - juv * .08); }
        else if (inf.layer === 'muscle') { sy *= (1 - juv * .12); sz *= (1 - juv * .12); }
        if (isLongBone && epiphysealPlates.length < 10) epiphysealPlates.push(p);
      } else if (ger > .05) {
        if (inf.layer === 'muscle') { sy *= (1 - ger * .16); sz *= (1 - ger * .18); }
        if (isSpineOrJoint && geriatricJoints.length < 10) geriatricJoints.push(p);
      }
      p.scale.set(bs.x * sx, bs.y * sy, bs.z * sz);
    });

    // Pediatrik açık epifiz büyüme plakları (Cartilago physialis - mavi-turkuaz halka)
    if (juv > .12 && epiphysealPlates.length) {
      const plateMat = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: clamp(.35 + juv * .5, .35, .85), depthTest: false, side: T.DoubleSide });
      const r = Math.max(bodySize * .018, .018);
      epiphysealPlates.forEach(p => {
        const b = new T.Box3().setFromObject(p), c = b.getCenter(V()), sz = b.getSize(V());
        [-0.36, 0.36].forEach(off => {
          const ring = new T.Mesh(new T.TorusGeometry(r, r * .24, 10, 22), plateMat.clone());
          ring.position.set(c.x, c.y + off * sz.y, c.z);
          ring.rotation.x = Math.PI / 2;
          ring.renderOrder = 93;
          ageGroup.add(ring);
        });
      });
    }
    // Geriatrik spondiloz & osteoartrit osteofit odakları (kehribar-turuncu nodüller)
    if (ger > .12 && geriatricJoints.length) {
      const ostMat = new T.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: clamp(.35 + ger * .5, .35, .88), depthTest: false });
      const r = Math.max(bodySize * .014, .014);
      geriatricJoints.forEach(p => {
        const c = partCenter(p);
        const sp = new T.Mesh(new T.DodecahedronGeometry(r, 0), ostMat.clone());
        sp.position.copy(c);
        sp.renderOrder = 93;
        ageGroup.add(sp);
      });
    }

    Anat.anim.forEach(an => { if (an.obj) an.base = an.obj.scale.clone(); });
  }

  /* ---------- 🌳 Hiyerarşik Nomina Anatomica Veterinaria (NAV) Ağacı ---------- */
  function buildNavTree() {
    const box = $('#navTree'); if (!box) return;
    box.innerHTML = '';
    LAYER_NAMES.forEach(l => {
      const parts = Anat.parts.filter(p => p.userData.info.layer === l);
      if (!parts.length) return;
      const L = LAYERS[l];
      const det = document.createElement('details');
      det.className = 'navSys';
      if (l === 'bone' || l === 'organ') det.open = true;
      const sum = document.createElement('summary');
      sum.innerHTML = `<i class="dot" style="background:${L[2]}"></i><span>${L[0]} <small style="color:var(--mut);font-weight:400">(${L[1]})</small></span><span class="cnt">${parts.length}</span>`;
      det.appendChild(sum);
      const list = document.createElement('div');
      list.className = 'navItems';
      parts.forEach((p, idx) => {
        const inf = p.userData.info;
        const row = document.createElement('div');
        row.className = 'navRow' + (st.sel === p ? ' on' : '');
        row.dataset.pidx = Anat.parts.indexOf(p);
        row.innerHTML = `<button class="nVis ${p.visible === false ? 'off' : ''}" title="Gizle / Göster">👁</button><span class="nName" title="${inf.name} (${inf.latin})">${inf.name} <i>(${inf.latin})</i></span>`;
        const visBtn = row.querySelector('.nVis');
        visBtn.onclick = ev => {
          ev.stopPropagation();
          p.visible = !p.visible;
          visBtn.classList.toggle('off', !p.visible);
          rebuildPins();
        };
        row.onclick = () => {
          st.layers[l] = true;
          p.visible = true;
          visBtn.classList.remove('off');
          applyLayers();
          select(p);
          flyTo(partCenter(p), p);
        };
        list.appendChild(row);
      });
      det.appendChild(list);
      box.appendChild(det);
    });
  }
  function syncNavTreeSelection() {
    const box = $('#navTree'); if (!box) return;
    const selIdx = st.sel ? Anat.parts.indexOf(st.sel) : -1;
    box.querySelectorAll('.navRow').forEach(r => {
      r.classList.toggle('on', +r.dataset.pidx === selIdx);
    });
  }

  /* ---------- 💉 İnteraktif Sanal Enjeksiyon, Ponksiyon & Trokar Simülatörü ---------- */
  function initSimTargets() {
    const sel = $('#simSelect'); if (!sel || !curAnimal) return;
    const list = CLINIC_DB[curAnimal.id] || [];
    sel.innerHTML = list.map((c, i) => `<option value="${i}">${c.cat.split(' ')[0]} ${c.title}</option>`).join('');
    sim.idx = 0;
    while (simGroup.children.length) simGroup.remove(simGroup.children[0]);
    updateSimDesc();
  }
  function updateSimDesc() {
    if (!curAnimal) return;
    const list = CLINIC_DB[curAnimal.id] || [];
    const c = list[sim.idx];
    if (!c) {
      if ($('#simDesc')) $('#simDesc').textContent = 'Bu model için tanımlı girişim noktası bulunmuyor.';
      return;
    }
    if ($('#simDesc')) $('#simDesc').innerHTML = `<b>Hedef: ${c.title}</b> <i>(${c.latin})</i> — ${c.proc}`;
    if ($('#simFeed')) {
      $('#simFeed').textContent = 'Model üzerinde girişim yapmak istediğiniz anatomik noktaya tıklayın.';
      $('#simFeed').className = 'simFeed';
    }
  }
  function toggleSim(on) {
    sim.on = on !== undefined ? on : !sim.on;
    if (sim.on) closeOtherClickModes('sim');
    if ($('#btnSim')) $('#btnSim').classList.toggle('on', sim.on);
    if ($('#simBar')) $('#simBar').classList.toggle('hide', !sim.on);
    if (sim.on) {
      initSimTargets();
    } else {
      while (simGroup.children.length) simGroup.remove(simGroup.children[0]);
    }
  }
  function guideSimTarget() {
    if (!curAnimal) return;
    const list = CLINIC_DB[curAnimal.id] || [];
    const c = list[sim.idx]; if (!c) return;
    if (!st.clinic) { st.clinic = true; if ($('#btnClinic')) $('#btnClinic').classList.add('on'); rebuildClinic(); }
    const pt = V(lerp(bbox.min.x, bbox.max.x, c.pos[0]), lerp(bbox.min.y, bbox.max.y, c.pos[1]), lerp(bbox.min.z, bbox.max.z, c.pos[2]));
    showClinicInfo(c);
    flyTo(pt, null);
  }
  function createSyringeMesh(len, col) {
    const g = new T.Group();
    // İğne ucu (metal kanül)
    const needle = new T.Mesh(new T.CylinderGeometry(len * .018, len * .006, len * .45, 10), new T.MeshStandardMaterial({ color: 0xe2e8f0, metalness: .85, roughness: .2, depthTest: false }));
    needle.position.y = len * .225;
    // Enjektör gövdesi (şeffaf hazne)
    const barrel = new T.Mesh(new T.CylinderGeometry(len * .07, len * .07, len * .42, 14), new T.MeshPhysicalMaterial({ color: col, transparent: true, opacity: .78, roughness: .15, depthTest: false }));
    barrel.position.y = len * .66;
    // Piston
    const plunger = new T.Mesh(new T.CylinderGeometry(len * .09, len * .045, len * .22, 12), new T.MeshStandardMaterial({ color: 0x38bdf8, roughness: .4, depthTest: false }));
    plunger.position.y = len * .96;
    g.add(needle, barrel, plunger);
    g.renderOrder = 99;
    return g;
  }
  function trySimPuncture(ev) {
    if (!sim.on || !curAnimal) return;
    const list = CLINIC_DB[curAnimal.id] || [];
    const targetC = list[sim.idx]; if (!targetC) return;
    const r = canvas.getBoundingClientRect();
    const effW = split.on ? (r.width * .5) : r.width;
    mouse.set((ev.clientX - r.left) / effW * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const allGroups = LAYER_NAMES.map(n => Anat.layers[n]).filter(Boolean);
    const hits = ray.intersectObjects(allGroups, true);
    if (!hits.length) return;
    const h0 = hits[0], entryPt = h0.point.clone();
    // İğne hattı boyunca geçilen katmanları belirle
    const passedLayers = [];
    hits.slice(0, 6).forEach(h => {
      const l = layerOf(h.object);
      const lName = LAYERS[l] ? LAYERS[l][0] : 'Doku';
      if (!passedLayers.includes(lName)) passedLayers.push(lName);
    });
    const idealPt = V(
      lerp(bbox.min.x, bbox.max.x, targetC.pos[0]),
      lerp(bbox.min.y, bbox.max.y, targetC.pos[1]),
      lerp(bbox.min.z, bbox.max.z, targetC.pos[2])
    );
    const scale = SCALE_CM[curAnimal.id] || 45;
    const errCm = entryPt.distanceTo(idealPt) * scale;
    const surfNormal = h0.face ? h0.face.normal.clone().transformDirection(h0.object.matrixWorld).normalize() : ray.ray.direction.clone().negate();
    const incidenceDeg = Math.round(90 - Math.acos(clamp(Math.abs(surfNormal.dot(ray.ray.direction.clone().negate())), 0, 1)) * 180 / Math.PI);

    while (simGroup.children.length) simGroup.remove(simGroup.children[0]);
    const isOk = errCm <= 4.5, isWarn = errCm > 4.5 && errCm <= 10.5;
    const col = isOk ? 0x10b981 : (isWarn ? 0xf59e0b : 0xef4444);
    const syr = createSyringeMesh(Math.max(bodySize * .22, .18), col);
    syr.position.copy(entryPt);
    const outDir = ray.ray.direction.clone().negate().normalize();
    syr.quaternion.setFromUnitVectors(V(0, 1, 0), outDir);
    simGroup.add(syr);

    // İdeal hedefe kılavuz çizgisi
    const lGeo = new T.BufferGeometry().setFromPoints([entryPt, idealPt]);
    const line = new T.Line(lGeo, new T.LineBasicMaterial({ color: col, depthTest: false }));
    simGroup.add(line);

    const feed = $('#simFeed');
    if (feed) {
      const statusTxt = isOk ? '✓ BAŞARILI GİRİŞİM (Tam İsabet!)' : (isWarn ? '⚠️ YAKIN MESAFE (Kısmi Sapma)' : '✗ HATALI BÖLGE (Komplikasyon Riski)');
      feed.className = 'simFeed ' + (isOk ? 'ok' : (isWarn ? 'warn' : 'err'));
      feed.innerHTML = `${statusTxt} · Hedefe sapma: <b>${errCm.toFixed(1)} cm</b> (${(errCm * 10).toFixed(0)} mm) · Giriş açısı: <b>${incidenceDeg}°</b> · Geçilen katmanlar: <b>${passedLayers.join(' → ')}</b>`;
    }
  }

  /* ---------- 📊 3B Karşılaştırmalı Osteometrik Tablo & Morfometri Radar Grafiği ---------- */
  function toggleChartModal(on) {
    const m = $('#chartModal'); if (!m) return;
    const show = on !== undefined ? on : m.classList.contains('hide');
    m.classList.toggle('hide', !show);
    if (show) {
      const sel = $('#chartCmpSel');
      if (sel && !sel.options.length) {
        const all = [...ANIMALS, ...SCANS];
        sel.innerHTML = all.map(x => `<option value="${x.id}">${x.em} ${x.name}</option>`).join('');
        sel.value = curAnimal && curAnimal.id === 'scan_cat' ? 'scan_canis' : 'scan_cat';
      }
      updateChartModal();
    }
  }
  function updateChartModal() {
    if (!curAnimal) return;
    const sel = $('#chartCmpSel');
    const cmpId = (sel && sel.value) || 'scan_cat';
    const cmpItem = findItem(cmpId) || SCANS[0];
    const m1 = MORPH_METRICS[curAnimal.id] || [65, 65, 65, 65, 65, 65];
    const m2 = MORPH_METRICS[cmpItem.id] || [70, 70, 70, 70, 70, 70];
    drawRadarChart(m1, m2, curAnimal.name, cmpItem.name);

    const sz = bbox.getSize(V());
    const sc1 = SCALE_CM[curAnimal.id] || 45, sc2 = SCALE_CM[cmpItem.id] || 45;
    const len1 = (sz.x * sc1).toFixed(1), h1 = (sz.y * sc1).toFixed(1), w1 = (sz.z * sc1).toFixed(1);
    const len2 = (1.65 * sc2).toFixed(1), h2 = (1.12 * sc2).toFixed(1), w2 = (0.78 * sc2).toFixed(1);
    const tbl = $('#morphTable');
    if (tbl) {
      const rows = [
        ['Kraniokaudal Uzunluk', `${len1} cm`, `${len2} cm`],
        ['Dorsoventral Yükseklik', `${h1} cm`, `${h2} cm`],
        ['Mediolateral Genişlik', `${w1} cm`, `${w2} cm`],
        ['Sefalik / Kraniyal İndeks', `${m1[0]} / 100`, `${m2[0]} / 100`],
        ['Isırma Kuvveti İndeksi (BFQ)', `${m1[1]} / 100`, `${m2[1]} / 100`],
        ['Ekstremite / Lokomotor Oran', `${m1[2]} / 100`, `${m2[2]} / 100`],
        ['Torasik & Vital Kapasite', `${m1[3]} / 100`, `${m2[3]} / 100`],
        ['Kortikal Kemik Yoğunluğu', `${m1[4]} / 100`, `${m2[4]} / 100`],
        ['Nörokraniyal Hacim Oranı', `${m1[5]} / 100`, `${m2[5]} / 100`]
      ];
      tbl.innerHTML = `<table class="mTable"><thead><tr><th>Osteometrik / Morfometrik Parametre</th><th class="c1">${curAnimal.em} ${curAnimal.name}</th><th class="c2">${cmpItem.em} ${cmpItem.name}</th></tr></thead><tbody>` +
        rows.map(r => `<tr><td>${r[0]}</td><td class="c1">${r[1]}</td><td class="c2">${r[2]}</td></tr>`).join('') +
        `</tbody></table>`;
    }
  }
  function drawRadarChart(m1, m2, name1, name2) {
    const cv = $('#radarCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W * .5, cy = H * .5 + 8, R = Math.min(W, H) * .33;
    const labels = ['Kraniyal İndeks', 'Isırma Kuvveti', 'Ekstremite Oranı', 'Torasik Kapasite', 'Kortikal Yoğunluk', 'Nörokraniyal Oran'];
    const N = labels.length;

    // Izgara halkaları
    [0.25, 0.5, 0.75, 1].forEach(f => {
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI / N);
        const x = cx + Math.cos(a) * R * f, y = cy + Math.sin(a) * R * f;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(140,152,176,0.22)'; ctx.lineWidth = 1; ctx.stroke();
    });

    // Eksen çizgileri ve etiketler
    ctx.font = 'bold 11.5px "Segoe UI", sans-serif';
    ctx.fillStyle = '#c5cee0';
    for (let i = 0; i < N; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI / N);
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(140,152,176,0.28)'; ctx.stroke();
      const lx = cx + Math.cos(a) * (R + 24), ly = cy + Math.sin(a) * (R + 20);
      ctx.textAlign = Math.abs(Math.cos(a)) < .2 ? 'center' : (Math.cos(a) > 0 ? 'left' : 'right');
      ctx.fillText(labels[i], lx, ly + 4);
    }

    const drawPoly = (vals, strokeCol, fillCol) => {
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI / N);
        const v = clamp((vals[i] || 50) / 100, .05, 1);
        const x = cx + Math.cos(a) * R * v, y = cy + Math.sin(a) * R * v;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = fillCol; ctx.fill();
      ctx.strokeStyle = strokeCol; ctx.lineWidth = 2.4; ctx.stroke();
    };
    drawPoly(m2, '#f59e0b', 'rgba(245,158,11,0.22)');
    drawPoly(m1, '#27d3c3', 'rgba(39,211,195,0.28)');

    // Lejant
    ctx.textAlign = 'left'; ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.fillStyle = '#27d3c3'; ctx.fillText('● ' + name1, 16, 22);
    ctx.fillStyle = '#f59e0b'; ctx.fillText('● ' + name2, 16 + ctx.measureText('● ' + name1).width + 22, 22);
  }

  /* ---------- 🎥 WebM 360° Sunum Videosu Kaydedici ---------- */
  function toggleRecordVideo() {
    const btn = $('#btnRec');
    if (rec.on) {
      if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop();
      return;
    }
    if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
      alert('Tarayıcınız WebGL video kaydını (MediaRecorder) desteklemiyor.');
      return;
    }
    try {
      const stream = canvas.captureStream(30);
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
      const mr = new MediaRecorder(stream, { mimeType: mime });
      rec.chunks = [];
      rec.on = true;
      rec.prevAuto = controls.autoRotate;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 6.0; // 6 saniyede tam 360° dönüş
      mr.ondataavailable = e => { if (e.data && e.data.size > 0) rec.chunks.push(e.data); };
      mr.onstop = () => {
        rec.on = false;
        if (rec.timer) { clearInterval(rec.timer); rec.timer = null; }
        controls.autoRotate = rec.prevAuto;
        controls.autoRotateSpeed = 1.2;
        if (btn) { btn.classList.remove('rec'); btn.textContent = '🎥 360°'; }
        const blob = new Blob(rec.chunks, { type: 'video/webm' });
        const a = document.createElement('a');
        a.download = (curAnimal ? curAnimal.name : 'anatomi') + '-360-sunum.webm';
        a.href = URL.createObjectURL(blob);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      };
      rec.mr = mr;
      rec.sec = 6;
      if (btn) { btn.classList.add('rec'); btn.textContent = '⏺ 6s'; }
      mr.start();
      rec.timer = setInterval(() => {
        rec.sec--;
        if (rec.sec <= 0) {
          if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop();
        } else if (btn) {
          btn.textContent = `⏺ ${rec.sec}s`;
        }
      }, 1000);
    } catch (err) {
      console.error(err);
      alert('Video kaydı başlatılamadı: ' + err.message);
    }
  }

  /* ---------- 🔊 Kalp & Akciğer Oskültasyon Ses Sentezleyicisi (Web Audio Stetoskopu) ---------- */
  const AUSC_DESC = {
    normal: '<b>Normal Kalp Sesleri (S1–S2):</b> S1 (mitral ve triküspit kapakların kapanışı, düşük frekanslı "Lub") ve S2 (aort ve pulmoner kapakların kapanışı, keskin "Dub") fizyolojik sinüs ritminde.',
    murmur: '<b>Miksomatöz Mitral Kapak Hastalığı (MMVD):</b> S1 ile S2 arasında sol apeks (5. İKA) üzerinde duyulan yüksek frekanslı <b>holosistolik plato üfürümü</b> (regürjitasyon jet akımı).',
    gallop: '<b>Kedi Hipertrofik Kardiyomiyopatisi (HCM – S3 Galop Ritmi):</b> S1 ve S2 ardından sertleşmiş sol ventriküle hızlı diyastolik doluş sırasında duyulan patolojik 3. kalp sesi (<b>S1–S2–S3</b>).',
    pda: '<b>Patent Ductus Arteriosus (PDA):</b> Sol bazal (3–4. İKA) odakta hem sistol hem diyastolde devam eden ve S2 civarında zirve yapan karakteristik <b>sürekli makine üfürümü</b>.',
    lung: '<b>Veziküler & Bronşiyal Solunum Sesi:</b> İnspirasyon boyunca yumuşak türbülanslı hava akışı ve ekspirasyon başında duyulan normal trakeobronşiyal/veziküler akciğer oskültasyonu.'
  };
  function updateAuscText() {
    if ($('#auscDesc')) $('#auscDesc').innerHTML = AUSC_DESC[ausc.mode] || AUSC_DESC.normal;
  }
  function ensureAudioCtx() {
    if (!ausc.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ausc.ctx = new AC();
    }
    if (ausc.ctx && ausc.ctx.state === 'suspended') ausc.ctx.resume();
    return ausc.ctx;
  }
  function synthThump(ctx, t0, freq, dur, gainVal) {
    const osc = ctx.createOscillator(), g = ctx.createGain(), flt = ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.35, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * .65, t0 + dur);
    flt.type = 'lowpass'; flt.frequency.value = 180;
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(gainVal, t0 + dur * .18);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(flt); flt.connect(g); g.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + .01);
  }
  function synthNoiseBurst(ctx, t0, dur, centerFreq, qVal, peakGain) {
    const sr = ctx.sampleRate, len = Math.max(1, Math.floor(sr * dur));
    const buf = ctx.createBuffer(1, len, sr), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = centerFreq; flt.Q.value = qVal;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(peakGain, t0 + dur * .35);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(t0); src.stop(t0 + dur + .01);
  }
  function triggerAuscCycle() {
    if (!ausc.on || !ausc.playing) return;
    const ctx = ensureAudioCtx(); if (!ctx) return;
    const now = ctx.currentTime;
    const beatDur = 60 / clamp(ausc.bpm, 30, 240);
    if (ausc.mode === 'lung') {
      synthNoiseBurst(ctx, now, beatDur * .52, 340, 1.4, 0.16);
      synthNoiseBurst(ctx, now + beatDur * .58, beatDur * .34, 240, 1.8, 0.09);
    } else {
      // S1 (Lub)
      synthThump(ctx, now, 56, 0.095, 0.42);
      // S2 (Dub)
      const s2Offset = clamp(beatDur * .34, 0.12, 0.32);
      synthThump(ctx, now + s2Offset, 84, 0.07, 0.32);
      if (ausc.mode === 'murmur') {
        synthNoiseBurst(ctx, now + 0.04, s2Offset - 0.02, 320, 2.2, 0.22);
      } else if (ausc.mode === 'gallop') {
        synthThump(ctx, now + s2Offset + 0.095, 46, 0.075, 0.28);
      } else if (ausc.mode === 'pda') {
        synthNoiseBurst(ctx, now + 0.02, beatDur * .78, 380, 1.6, 0.24);
      }
    }
  }
  function toggleAusc(on) {
    ausc.on = on !== undefined ? on : !ausc.on;
    if (ausc.on) closeOtherClickModes('ausc');
    if ($('#btnAusc')) $('#btnAusc').classList.toggle('on', ausc.on);
    if ($('#auscBar')) $('#auscBar').classList.toggle('hide', !ausc.on);
    if (ausc.on) {
      ausc.playing = true;
      if ($('#auscPlay')) $('#auscPlay').classList.add('on');
      ensureAudioCtx();
      ausc.nextBeat = performance.now();
      updateAuscText();
    } else {
      ausc.playing = false;
    }
  }
  function updateAuscAndPcg(t) {
    if (!ausc.on) return;
    const nowMs = performance.now();
    const intervalMs = (60 / clamp(ausc.bpm, 30, 240)) * 1000;
    if (ausc.playing && nowMs >= ausc.nextBeat) {
      triggerAuscCycle();
      ausc.nextBeat = nowMs + intervalMs;
    }
    const ph = ((nowMs % intervalMs) / intervalMs);
    let sample = 0;
    if (ausc.mode === 'lung') {
      sample = (ph < .52 ? Math.sin(ph / .52 * Math.PI) * .65 : (ph > .58 && ph < .9 ? Math.sin((ph - .58) / .32 * Math.PI) * .35 : 0)) * (Math.random() * 2 - 1);
    } else {
      const s1 = Math.exp(-Math.pow((ph - .08) * 28, 2)) * Math.sin(ph * 190) * .95;
      const s2 = Math.exp(-Math.pow((ph - .38) * 34, 2)) * Math.sin(ph * 240) * .72;
      let extra = 0;
      if (ausc.mode === 'murmur' && ph > .09 && ph < .37) extra = (Math.random() * 2 - 1) * .45;
      else if (ausc.mode === 'gallop') extra = Math.exp(-Math.pow((ph - .52) * 32, 2)) * Math.sin(ph * 160) * .58;
      else if (ausc.mode === 'pda' && ph < .82) extra = (Math.random() * 2 - 1) * (.22 + .35 * Math.exp(-Math.pow((ph - .38) * 6, 2)));
      sample = s1 + s2 + extra;
    }
    ausc.hist.push(clamp(sample, -1, 1));
    if (ausc.hist.length > 180) ausc.hist.shift();
    const cv = $('#pcgCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(39,211,195,0.16)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, H * .5); ctx.lineTo(W, H * .5); ctx.stroke();
    ctx.strokeStyle = '#27d3c3'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < ausc.hist.length; i++) {
      const x = (i / (ausc.hist.length - 1)) * W;
      const y = H * .5 - ausc.hist[i] * (H * .42);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  /* ---------- 🩸 Canlı Hemodinamik Kan Akışı & Sinir İmpulsu Partikülleri ---------- */
  function rebuildFlowParticles() {
    while (flowGroup.children.length) {
      const o = flowGroup.children[0];
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
      flowGroup.remove(o);
    }
    flow.points = null; flow.data = [];
    if (!flow.on || !Anat.parts.length) return;
    const N = 260;
    const positions = new Float32Array(N * 3);
    const colors = new Float32Array(N * 3);
    const bmin = bbox.min, bmax = bbox.max, ctr = bbox.getCenter(V());
    for (let i = 0; i < N; i++) {
      const kind = i % 3; // 0: arteriyel (kırmızı), 1: venöz (mavi), 2: nöral impuls (sarı-yeşil)
      const col = kind === 0 ? new T.Color(0xff2a55) : (kind === 1 ? new T.Color(0x38bdf8) : new T.Color(0xa3e635));
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
      flow.data.push({
        kind,
        phase: Math.random(),
        laneY: lerp(bmin.y + (bmax.y - bmin.y) * .25, bmax.y - (bmax.y - bmin.y) * .18, Math.random()),
        laneZ: lerp(bmin.z * .55, bmax.z * .55, Math.random()),
        spd: (kind === 2 ? 1.45 : .75) * (.8 + Math.random() * .4)
      });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(positions, 3));
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    const mat = new T.PointsMaterial({
      size: Math.max(bodySize * .018, .022),
      vertexColors: true,
      transparent: true,
      opacity: .92,
      blending: T.AdditiveBlending,
      depthTest: false
    });
    const pts = new T.Points(geo, mat);
    pts.renderOrder = 94;
    flowGroup.add(pts);
    flow.points = pts;
    updateFlowParticles(0);
  }
  function toggleFlow(on) {
    flow.on = on !== undefined ? on : !flow.on;
    if ($('#btnFlow')) $('#btnFlow').classList.toggle('on', flow.on);
    if ($('#cFlow')) $('#cFlow').checked = flow.on;
    if (flow.on) {
      st.layers.vessel = true; st.layers.nerve = true;
      applyLayers();
    }
    rebuildFlowParticles();
  }
  function updateFlowParticles(t) {
    if (!flow.on || !flow.points) return;
    const pos = flow.points.geometry.attributes.position.array;
    const bmin = bbox.min, bmax = bbox.max, spanX = (bmax.x - bmin.x) || 1, spanY = (bmax.y - bmin.y) || 1;
    const bpmMul = clamp(ausc.bpm / 84, .5, 2.2);
    for (let i = 0; i < flow.data.length; i++) {
      const d = flow.data[i];
      const u = (d.phase + t * .28 * d.spd * bpmMul) % 1;
      // Arteriyel ve sinir akışı kraniyal/merkezden perifere, venöz akış periferden kalbe
      const dirU = d.kind === 1 ? (1 - u) : u;
      const x = lerp(bmin.x + spanX * .12, bmax.x - spanX * .12, dirU);
      const arch = Math.sin(dirU * Math.PI) * spanY * (d.kind === 2 ? .18 : .08);
      const pulse = Math.sin(t * 6 * bpmMul + dirU * 10) * spanY * .018;
      pos[i * 3] = x;
      pos[i * 3 + 1] = d.laneY + arch + pulse;
      pos[i * 3 + 2] = d.laneZ * Math.sin(dirU * Math.PI * .9 + .15);
    }
    flow.points.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------- 🔩 Kırık (Fraktür) & Ortopedik Plak/Pin Osteosentez Simülatörü ---------- */
  function toggleOsteo(on) {
    osteo.on = on !== undefined ? on : !osteo.on;
    if (osteo.on) closeOtherClickModes('osteo');
    if ($('#btnOsteo')) $('#btnOsteo').classList.toggle('on', osteo.on);
    if ($('#osteoBar')) $('#osteoBar').classList.toggle('hide', !osteo.on);
    if (osteo.on) {
      st.layers.bone = true;
      applyLayers();
    }
  }
  function clearOsteo(resetMsg = true) {
    while (osteoGroup.children.length) {
      const o = osteoGroup.children[0];
      o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) m.material.dispose(); });
      osteoGroup.remove(o);
    }
    osteo.count = 0;
    if (resetMsg && $('#osteoStatus')) {
      $('#osteoStatus').innerHTML = 'Model üzerinde herhangi bir <b>kemiğe</b> tıklayarak kırık hattı oluşturun ve seçili ortopedik implantı yerleştirin.';
    }
  }
  function applyOsteoOnPart(p, hitPt) {
    if (!p) return;
    const box = new T.Box3().setFromObject(p), sz = box.getSize(V()), ctr = hitPt ? hitPt.clone() : box.getCenter(V());
    const maxDim = Math.max(sz.x, sz.y, sz.z, bodySize * .08);
    const rBone = clamp(Math.min(sz.x, sz.y, sz.z) * .35, bodySize * .012, bodySize * .045);
    // Kemiğin ana uzanım ekseni
    const axis = sz.y >= sz.x && sz.y >= sz.z ? V(0, 1, 0) : (sz.x >= sz.z ? V(1, 0, 0) : V(0, 0, 1));
    const g = new T.Group();
    g.position.copy(ctr);
    g.quaternion.setFromUnitVectors(V(0, 1, 0), axis);

    // 1. Kırık Hattı (Fraktür diski / hematom halkası)
    const fracMat = new T.MeshBasicMaterial({ color: 0xdc2626, side: T.DoubleSide, depthTest: false, transparent: true, opacity: .88 });
    const fracRing = new T.Mesh(new T.CylinderGeometry(rBone * 1.18, rBone * 1.18, rBone * .18, 20), fracMat);
    if (osteo.frac === 'oblique') fracRing.rotation.z = Math.PI / 5;
    else if (osteo.frac === 'comminuted') {
      const frag = new T.Mesh(new T.DodecahedronGeometry(rBone * .55, 0), new T.MeshStandardMaterial({ color: 0xfef08a, roughness: .4, depthTest: false }));
      frag.position.set(rBone * .6, rBone * .2, 0);
      g.add(frag);
    }
    fracRing.renderOrder = 96;
    g.add(fracRing);

    // 2. Ortopedik İmplant (DCP Plak / İM Pin / Eksternal Fiksatör)
    const metalMat = new T.MeshStandardMaterial({ color: 0xdbeafe, metalness: .88, roughness: .18, depthTest: false });
    const screwMat = new T.MeshStandardMaterial({ color: 0x38bdf8, metalness: .9, roughness: .15, depthTest: false });
    const L = clamp(maxDim * .58, bodySize * .09, bodySize * .28);

    if (osteo.imp === 'plate') {
      const plate = new T.Mesh(new T.BoxGeometry(rBone * .22, L, rBone * .58), metalMat);
      plate.position.x = rBone * .95;
      plate.renderOrder = 97;
      g.add(plate);
      for (let i = -2.5; i <= 2.5; i += 1) {
        if (Math.abs(i) < .6) continue;
        const sc = new T.Mesh(new T.CylinderGeometry(rBone * .11, rBone * .08, rBone * 1.8, 10), screwMat);
        sc.rotation.z = Math.PI / 2;
        sc.position.set(rBone * .3, (i / 3) * L, 0);
        sc.renderOrder = 98;
        g.add(sc);
      }
    } else if (osteo.imp === 'pin') {
      const pin = new T.Mesh(new T.CylinderGeometry(rBone * .18, rBone * .14, L * 1.25, 14), metalMat);
      pin.renderOrder = 97;
      g.add(pin);
      [-1, 1].forEach(s => {
        const wire = new T.Mesh(new T.TorusGeometry(rBone * 1.05, rBone * .06, 8, 24), screwMat);
        wire.rotation.x = Math.PI / 2;
        wire.position.y = s * L * .18;
        wire.renderOrder = 98;
        g.add(wire);
      });
    } else if (osteo.imp === 'exfix') {
      const bar = new T.Mesh(new T.CylinderGeometry(rBone * .18, rBone * .18, L * 1.15, 12), screwMat);
      bar.position.x = rBone * 2.1;
      bar.renderOrder = 97;
      g.add(bar);
      [-0.42, -0.18, 0.18, 0.42].forEach(f => {
        const kpin = new T.Mesh(new T.CylinderGeometry(rBone * .09, rBone * .09, rBone * 2.4, 10), metalMat);
        kpin.rotation.z = Math.PI / 2;
        kpin.position.set(rBone * 1.0, f * L, 0);
        kpin.renderOrder = 98;
        g.add(kpin);
      });
    }

    osteoGroup.add(g);
    osteo.count++;
    select(p);

    const fracNames = { transverse: 'Transvers Kırık', oblique: 'Oblik/Spiral Kırık', comminuted: 'Parçalı (Komminütif) Kırık', salter: 'Salter-Harris Tip II Epifiz Kırığı' };
    const impNames = { none: 'İmplantsız (Stabil Değil)', plate: 'DCP/LCP Plak + 6 Kortikal Vida (Eğilme, Rotasyon ve Aksiyel Yüklenmeye Tam Direnç – %96 Stabilite)', pin: 'İntramedüller Steinmann Pini + Çift Serklaj Teli (Eğilmeye Dirençli – %78 Stabilite)', exfix: 'Tip Ia Eksternal İskelet Fiksatörü (Açık/Enfekte Kırıklara Uygun – %88 Stabilite)' };
    const msg = `✓ <b>${p.userData.info.name}</b> üzerinde <b>${fracNames[osteo.frac]}</b> oluşturuldu · Uygulanan: <b>${impNames[osteo.imp]}</b>`;
    if ($('#osteoStatus')) $('#osteoStatus').innerHTML = msg;
    $('#infoBody').innerHTML += `<div class="clinicBox" style="border-left-color:#38bdf8;background:rgba(56,189,248,.1);color:var(--txt)"><b>🔩 Ortopedik Osteosentez Raporu</b>${msg}</div>`;
  }

  /* ---------- 🦷 İnteraktif Veteriner Dental Formül & Odontogram ---------- */
  function toggleDentalModal(on) {
    const m = $('#dentalModal'); if (!m) return;
    const show = on !== undefined ? on : m.classList.contains('hide');
    m.classList.toggle('hide', !show);
    if (show) buildDentalChart();
  }
  function buildDentalChart() {
    if (!curAnimal) return;
    const db = DENTAL_DB[curAnimal.id] || {
      formula: curAnimal.id === 'eagle' ? 'Dişsiz Keratin Gaga (Rhamphotheca – Kuşlarda dişler evrimsel olarak kaybolmuştur)' : (curAnimal.id === 'scan_shark' ? 'Polifiyodont Konveyör Diş Dizisi (Sürekli Yenilenen Kıkırdak Çene Dişleri)' : '2 × (I 3/3, C 1/1, P 4/4, M 2/3) = Tür Dental Profili'),
      sum: `${curAnimal.name} (${curAnimal.latin}) çene ve diş aparatı biyomekaniği.`,
      upper: DENTAL_DB.dog.upper.slice(0, 6),
      lower: DENTAL_DB.dog.lower.slice(0, 6)
    };
    if ($('#dentalFormulaTxt')) $('#dentalFormulaTxt').textContent = db.formula;
    if ($('#dentalSummary')) $('#dentalSummary').textContent = db.sum;
    const renderRow = (arr, boxId) => {
      const box = $(boxId); if (!box) return;
      box.innerHTML = '';
      arr.forEach(t => {
        const b = document.createElement('button');
        b.className = 'toothBtn' + (t.carn ? ' carn' : '');
        b.innerHTML = `<span class="tIcon">${t.carn ? '🦷' : '▫️'}</span><span class="tCode">${t.code}</span><span class="tTri">#${t.tri}</span>`;
        b.onclick = () => {
          $$('#dentalModal .toothBtn').forEach(x => x.classList.remove('on'));
          b.classList.add('on');
          if ($('#dentalDetail')) {
            $('#dentalDetail').innerHTML = `<b>🦷 ${t.name} (Modifiye Triadan: #${t.tri})</b>
              Kök Sayısı: <b>${t.roots} kök</b> · Sürme (Erüpsiyon) Yaşı: <b>${t.erupt}</b><br>
              <span style="color:#fef08a">Klinik Patoloji & Muayene:</span> ${t.path}`;
          }
        };
        box.appendChild(b);
      });
    };
    renderRow(db.upper, '#dentalUpper');
    renderRow(db.lower, '#dentalLower');
  }
  function focusDentition() {
    toggleDentalModal(false);
    st.layers.bone = true; applyLayers();
    const p = Anat.parts.find(x => /diş|karnasiyal|kanin|kesici|çene|mandibul|kafatası|gaga/i.test(x.userData.info.name + ' ' + x.userData.info.latin));
    if (p) { select(p); flyTo(partCenter(p), p); }
  }

  /* ---------- 🖨️ 3B Yazıcı İçin .STL Cerrahi Model Dışa Aktarıcı ---------- */
  function exportSTL() {
    if (!Anat.root || !curAnimal) return;
    const targets = [];
    if (st.sel) {
      st.sel.traverse(m => { if (m.isMesh && m.geometry) targets.push(m); });
    } else {
      Anat.root.traverse(m => {
        if (!m.isMesh || !m.geometry) return;
        const l = layerOf(m);
        if (st.layers[l] && m.visible !== false) targets.push(m);
      });
    }
    if (!targets.length) return;
    const lines = ['solid AnatomiLab3D'];
    const vA = V(), vB = V(), vC = V(), cb = V(), ab = V();
    targets.forEach(m => {
      m.updateMatrixWorld(true);
      const geo = m.geometry, pos = geo.attributes.position, idx = geo.index ? geo.index.array : null;
      if (!pos) return;
      const triCount = idx ? (idx.length / 3) : (pos.count / 3);
      for (let t = 0; t < triCount; t++) {
        const i0 = idx ? idx[t * 3] : t * 3, i1 = idx ? idx[t * 3 + 1] : t * 3 + 1, i2 = idx ? idx[t * 3 + 2] : t * 3 + 2;
        vA.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld);
        vB.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld);
        vC.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
        cb.subVectors(vC, vB); ab.subVectors(vA, vB); cb.cross(ab).normalize();
        lines.push(`facet normal ${cb.x.toFixed(5)} ${cb.y.toFixed(5)} ${cb.z.toFixed(5)}\nouter loop\nvertex ${vA.x.toFixed(5)} ${vA.y.toFixed(5)} ${vA.z.toFixed(5)}\nvertex ${vB.x.toFixed(5)} ${vB.y.toFixed(5)} ${vB.z.toFixed(5)}\nvertex ${vC.x.toFixed(5)} ${vC.y.toFixed(5)} ${vC.z.toFixed(5)}\nendloop\nendfacet`);
      }
    });
    lines.push('endsolid AnatomiLab3D');
    const blob = new Blob([lines.join('\n')], { type: 'model/stl' });
    const a = document.createElement('a');
    const suffix = st.sel ? ('-' + st.sel.userData.info.name.replace(/\s+/g, '-')) : '-3B-Model';
    a.download = curAnimal.name + suffix + '.stl';
    a.href = URL.createObjectURL(blob);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }

  /* ---------- Alt HUD Biyolojik Ölçek Çubuğu & Anatomik Yönelim Pusulası ---------- */
  function updateScaleBar() {
    const el = $('#scaleBarTxt'); if (!el || !curAnimal) return;
    const dist = camera.position.distanceTo(controls.target) || 1;
    const worldHeight = 2 * dist * Math.tan((camera.fov * Math.PI) / 360);
    const barWorld = worldHeight * (68 / Math.max(stage.clientHeight, 200));
    const cm = barWorld * (SCALE_CM[curAnimal.id] || 45);
    el.textContent = cm >= 100 ? `${(cm / 100).toFixed(1)} m` : (cm < 1 ? `${(cm * 10).toFixed(0)} mm` : `${cm.toFixed(1)} cm`);
  }
  function setAnatCompassView(dir) {
    if (!curAnimal) return;
    const cfg = curAnimal.cfg.view, t = V(cfg.t[0], cfg.t[1], cfg.t[2]), d = cfg.d * Math.max(1, .72 / camera.aspect);
    const map = {
      cranial: V(1, .06, 0),
      caudal: V(-1, .06, 0),
      dorsal: V(.001, 1, .001),
      ventral: V(.001, -1, .001),
      left: V(0, .06, 1),
      right: V(0, .06, -1)
    };
    const v = map[dir] || map.left;
    camera.position.copy(t).addScaledVector(v.clone().normalize(), d);
    controls.target.copy(t);
    controls.update();
    flyGoal = null;
  }

  /* ---------- 🧊 Bölgesel Sinir Bloğu & Epidural Anestezi Yayılım Simülatörü ---------- */
  function initBlockTargets() {
    const sel = $('#blockSelect'); if (!sel || !curAnimal) return;
    const list = NERVE_BLOCKS[curAnimal.id] || NERVE_BLOCKS._default;
    sel.innerHTML = list.map((b, i) => `<option value="${i}">${b.title}</option>`).join('');
    block.idx = 0;
    const b0 = list[0];
    if (b0) {
      block.dose = b0.recMl;
      if ($('#rBlockDose')) $('#rBlockDose').value = block.dose;
      if ($('#oBlockDose')) $('#oBlockDose').textContent = block.dose.toFixed(1) + ' mL';
    }
    clearGroup(blockGroup);
    if (block.on) applyNerveBlock(false);
  }
  function toggleBlock(on) {
    block.on = on !== undefined ? on : !block.on;
    if (block.on) closeOtherClickModes('block');
    if ($('#btnBlock')) $('#btnBlock').classList.toggle('on', block.on);
    if ($('#blockBar')) $('#blockBar').classList.toggle('hide', !block.on);
    if (block.on) {
      if (!curAnimal.isScan) { st.layers.nerve = true; st.layers.bone = true; applyLayers(); }
      initBlockTargets();
      applyNerveBlock(true);
    } else {
      clearGroup(blockGroup);
    }
  }
  function applyNerveBlock(focusCam = true) {
    if (!curAnimal) return;
    const list = NERVE_BLOCKS[curAnimal.id] || NERVE_BLOCKS._default;
    const b = list[block.idx] || list[0];
    if (!b) return;
    clearGroup(blockGroup);
    const pt = V(
      lerp(bbox.min.x, bbox.max.x, b.pos[0]),
      lerp(bbox.min.y, bbox.max.y, b.pos[1]),
      lerp(bbox.min.z, bbox.max.z, b.pos[2])
    );
    const ratio = clamp(block.dose / Math.max(b.recMl, .5), .25, 3.0);
    const rCore = clamp(bodySize * .038 * Math.cbrt(ratio), bodySize * .02, bodySize * .14);
    const isOver = block.dose > b.maxMl;
    const isUnder = block.dose < b.recMl * .55;
    const colHex = isOver ? 0xf59e0b : (isUnder ? 0x38bdf8 : 0x10b981);

    // İç yüksek konsantrasyonlu lokal anestezik çekirdeği
    const coreMat = new T.MeshPhysicalMaterial({ color: colHex, emissive: colHex, emissiveIntensity: .45, transparent: true, opacity: .52, roughness: .15, depthTest: false, side: T.DoubleSide });
    const core = new T.Mesh(new T.SphereGeometry(rCore, 22, 18), coreMat);
    core.position.copy(pt);
    core.renderOrder = 95;
    blockGroup.add(core);

    // Dış perineural difüzyon halesi
    const haloMat = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .24, wireframe: false, depthTest: false, side: T.DoubleSide });
    const halo = new T.Mesh(new T.SphereGeometry(rCore * 1.65, 22, 18), haloMat);
    halo.position.copy(pt);
    halo.renderOrder = 94;
    blockGroup.add(halo);

    // Sinir bloğu iğnesi
    const syr = createSyringeMesh(Math.max(bodySize * .2, .16), colHex);
    syr.position.copy(pt);
    syr.quaternion.setFromUnitVectors(V(0, 1, 0), V(.25, .88, .4).normalize());
    blockGroup.add(syr);

    const statusBadge = isOver
      ? `<span style="color:#fbbf24;font-weight:700">⚠️ YÜKSEK HACİM / SİSTEMİK TOKSİSİTE RİSKİ (Maks: ${b.maxMl} mL)</span>`
      : (isUnder ? `<span style="color:#38bdf8;font-weight:700">ℹ️ DÜŞÜK HACİM / KISMİ BLOK (Önerilen: ${b.recMl} mL)</span>` : `<span style="color:#34d399;font-weight:700">✓ OPTİMAL PERİNÖRAL YAYILIM (${block.dose.toFixed(1)} mL)</span>`);

    if ($('#blockDesc')) {
      $('#blockDesc').innerHTML = `${statusBadge} · <b>Hedef:</b> ${b.nerve} · <b>Ajan:</b> ${b.agent}<br><b>Desensitize Alan & Endikasyon:</b> ${b.area}`;
    }
    if (focusCam) flyTo(pt, null);
  }

  /* ---------- 📡 Sanal Ultrasonografi (USG) Probu & Gerçek Zamanlı B-Mod / Doppler ---------- */
  function toggleUsg(on) {
    usg.on = on !== undefined ? on : !usg.on;
    if (usg.on) closeOtherClickModes('usg');
    if ($('#btnUsg')) $('#btnUsg').classList.toggle('on', usg.on);
    if ($('#usgBar')) $('#usgBar').classList.toggle('hide', !usg.on);
    if (usg.on) {
      placeUsgByPreset();
    } else {
      clearGroup(usgGroup);
    }
  }
  function createUsgProbeMesh(sz) {
    const g = new T.Group();
    const head = new T.Mesh(new T.BoxGeometry(sz * .36, sz * .12, sz * .22), new T.MeshStandardMaterial({ color: 0x0ea5e9, roughness: .25, metalness: .3, depthTest: false }));
    head.position.y = sz * .06;
    const grip = new T.Mesh(new T.CylinderGeometry(sz * .08, sz * .11, sz * .48, 16), new T.MeshStandardMaterial({ color: 0x1e293b, roughness: .4, metalness: .2, depthTest: false }));
    grip.position.y = sz * .34;
    // Akustik fan düzlemi (3B sahne içinde yarı saydam ultrason huzmesi)
    const fanGeo = new T.ConeGeometry(sz * .55, sz * .75, 24, 1, true);
    const fanMat = new T.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: .22, side: T.DoubleSide, depthTest: false });
    const fan = new T.Mesh(fanGeo, fanMat);
    fan.position.y = -sz * .36;
    g.add(head, grip, fan);
    g.renderOrder = 98;
    return g;
  }
  function placeUsgByPreset() {
    if (!curAnimal) return;
    const mapPos = {
      heart: [.66, .46, .58],
      liver: [.54, .48, .54],
      kidney: [.38, .66, .55],
      bladder: [.25, .38, .50],
      bone: [.68, .28, .58]
    };
    const rel = mapPos[usg.preset] || mapPos.heart;
    const pt = V(
      lerp(bbox.min.x, bbox.max.x, rel[0]),
      lerp(bbox.min.y, bbox.max.y, rel[1]),
      lerp(bbox.min.z, bbox.max.z, rel[2])
    );
    placeUsgProbe(pt, false);
  }
  function placeUsgProbe(pt, detectOrgan = true) {
    if (!curAnimal || !pt) return;
    usg.pt = pt.clone();
    clearGroup(usgGroup);
    const probe = createUsgProbeMesh(Math.max(bodySize * .2, .18));
    probe.position.copy(pt);
    probe.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, .45, .89).normalize());
    usgGroup.add(probe);

    if (detectOrgan) {
      const nx = (pt.x - bbox.min.x) / ((bbox.max.x - bbox.min.x) || 1);
      const ny = (pt.y - bbox.min.y) / ((bbox.max.y - bbox.min.y) || 1);
      if (curAnimal.isScan || ny < .32) usg.preset = 'bone';
      else if (nx > .58 && ny < .62) usg.preset = 'heart';
      else if (nx > .45 && nx <= .58) usg.preset = 'liver';
      else if (ny >= .58 && nx <= .48) usg.preset = 'kidney';
      else usg.preset = 'bladder';
      if ($('#usgPreset')) $('#usgPreset').value = usg.preset;
    }
    updateUsgDesc();
  }
  const USG_DESC = {
    heart: '<b>Sağ Parasternal 4-Boşluk Ekokardiyografi (8.5 MHz Phased-Array):</b> Sol ventrikül (LV), sağ ventrikül (RV), interventriküler septum ve mitral kapak yaprakçıklarının gerçek zamanlı sistolik/diyastolik hareketi.',
    liver: '<b>Subksifoid Hepatobiliyer Pencere (6.5 MHz Mikrokonveks):</b> Homojen orta-ekoik karaciğer parankimi içinde anekoik (siyah) lümenli safra kesesi ve hiperekoik duvarlı portal ven dalları.',
    kidney: '<b>Sol/Sağ Параlumbal Renal Uzun Eksen (7.5 MHz):</b> Hiperekoik renal kapsül, hipoekoik renal korteks, anekoik medüller piramitler ve merkezde hiperekoik renal pelvis yağ dokusu.',
    bladder: '<b>Kaudal Abdominal Sistosentez Penceresi (7.5 MHz):</b> İnce hiperekoik duvarlı, tamamen anekoik (siyah) idrar dolu mesane lümeni ve derininde <b>distal akustik güçlenme (enhancement)</b> artefaktı.',
    bone: '<b>Yüzeyel Kas-İskelet & Kortikal Kemik (12 MHz Lineer):</b> Kas fasiyaları altında keskin <b>hiperekoik (parlak beyaz) kemik korteksi</b> ve ses dalgalarının tam yansımasına bağlı <b>distal akustik gölgelenme (shadowing)</b>.'
  };
  function updateUsgDesc() {
    if ($('#usgDesc')) $('#usgDesc').innerHTML = USG_DESC[usg.preset] || USG_DESC.heart;
  }
  function drawUsgFrame(t) {
    if (!usg.on) return;
    const cv = $('#usgCanvas'); if (!cv) return;
    const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    ctx.fillStyle = '#03070e';
    ctx.fillRect(0, 0, W, H);

    const ox = W * .5, oy = 14, rMin = 18, rMax = H - 22;
    const a0 = Math.PI * .26, a1 = Math.PI * .74;
    const gainMul = clamp(usg.gain / 72, .45, 1.55);

    ctx.save();
    // Sektör konisi kırpma maskesi
    ctx.beginPath();
    ctx.arc(ox, oy, rMax, a0, a1, false);
    ctx.arc(ox, oy, rMin, a1, a0, true);
    ctx.closePath();
    ctx.clip();

    // Arka plan yumuşak doku ekojenitesi
    const bgGrad = ctx.createRadialGradient(ox, oy, rMin, ox, oy, rMax);
    const g0 = Math.round(42 * gainMul), g1 = Math.round(26 * gainMul), g2 = Math.round(14 * gainMul);
    bgGrad.addColorStop(0, `rgb(${g0},${g0 + 6},${g0 + 10})`);
    bgGrad.addColorStop(0.55, `rgb(${g1},${g1 + 4},${g1 + 8})`);
    bgGrad.addColorStop(1, `rgb(${g2},${g2 + 2},${g2 + 5})`);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const bpm = clamp(ausc.bpm || 84, 40, 220);
    const beat = Math.sin(t * (bpm / 60) * Math.PI * 2);

    // Seçili organ / pencere anatomik B-Mod simülasyonu
    if (usg.preset === 'heart') {
      const lvR = 32 - beat * 7.5;
      const rvR = 18 - beat * 4.0;
      // Miyokard duvarı (hiperekoik/orta ekoik halka)
      ctx.fillStyle = `rgba(195,210,225,${clamp(.48 * gainMul, .2, .9)})`;
      ctx.beginPath(); ctx.ellipse(ox + 6, oy + 96, lvR + 11, (lvR + 9) * .78, .12, 0, Math.PI * 2); ctx.fill();
      // Sol ventrikül lümeni (anekoik kan boşluğu)
      ctx.fillStyle = '#040810';
      ctx.beginPath(); ctx.ellipse(ox + 8, oy + 96, lvR, lvR * .72, .12, 0, Math.PI * 2); ctx.fill();
      // Sağ ventrikül lümeni
      ctx.beginPath(); ctx.ellipse(ox - 28, oy + 76, rvR, rvR * .58, -.2, 0, Math.PI * 2); ctx.fill();
      // Mitral kapak yaprakçıkları (hareketli hiperekoik çizgiler)
      const mvOpen = Math.max(0, -beat) * 12;
      ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ox - 8, oy + 92); ctx.lineTo(ox + 4, oy + 86 - mvOpen);
      ctx.moveTo(ox + 24, oy + 98); ctx.lineTo(ox + 12, oy + 90 + mvOpen * .6);
      ctx.stroke();
    } else if (usg.preset === 'liver') {
      // Karaciğer parankim dokusu + Safra kesesi (anekoik armut şekilli kese)
      const br = Math.sin(t * 1.8) * 3;
      ctx.fillStyle = `rgba(155,172,188,${clamp(.32 * gainMul, .15, .75)})`;
      ctx.beginPath(); ctx.arc(ox, oy + 95 + br, 58, 0, Math.PI * 2); ctx.fill();
      // Safra kesesi lümeni (anekoik) + duvarı
      ctx.fillStyle = '#03060c';
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ox + 14, oy + 88 + br, 24, 17, .3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Distal akustik güçlenme (safra kesesi arkasında parlak kolon)
      ctx.fillStyle = 'rgba(226,232,240,0.18)';
      ctx.fillRect(ox - 4, oy + 106 + br, 34, 48);
    } else if (usg.preset === 'kidney') {
      const br = Math.sin(t * 1.6) * 2.5;
      // Renal kapsül ve korteks
      ctx.fillStyle = `rgba(165,180,198,${clamp(.42 * gainMul, .2, .8)})`;
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(ox, oy + 94 + br, 46, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Renal medulla (hipoekoik/anekoik odaklar)
      ctx.fillStyle = '#08101c';
      [-22, -7, 8, 22].forEach(dx => {
        ctx.beginPath(); ctx.arc(ox + dx, oy + 94 + br, 6.5, 0, Math.PI * 2); ctx.fill();
      });
      // Renal pelvis (merkezde parlak hiperekoik çizgi)
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(ox - 24, oy + 94 + br); ctx.lineTo(ox + 24, oy + 94 + br); ctx.stroke();
    } else if (usg.preset === 'bladder') {
      // Distal akustik güçlenme hüzmesi
      ctx.fillStyle = `rgba(226,232,240,${clamp(.24 * gainMul, .1, .5)})`;
      ctx.beginPath(); ctx.moveTo(ox - 34, oy + 95); ctx.lineTo(ox + 34, oy + 95); ctx.lineTo(ox + 48, rMax); ctx.lineTo(ox - 48, rMax); ctx.closePath(); ctx.fill();
      // Geniş anekoik idrar kesesi
      ctx.fillStyle = '#020408';
      ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(ox, oy + 86, 44, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (usg.preset === 'bone') {
      // Kemik korteksi altında tam akustik gölgelenme (simsiyah gölge)
      ctx.fillStyle = '#010204';
      ctx.fillRect(ox - 70, oy + 78, 140, rMax - 70);
      // Parlak hiperekoik kemik periost/korteks yayı
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(ox, oy + 125, 52, -Math.PI * .78, -Math.PI * .22); ctx.stroke();
    }

    // Renkli Doppler (CFM) akım penceresi
    if (usg.doppler && usg.preset !== 'bone') {
      ctx.strokeStyle = 'rgba(56,189,248,0.75)';
      ctx.lineWidth = 1;
      ctx.strokeRect(ox - 34, oy + 62, 68, 56);
      const isSys = beat > 0;
      const dopCol = isSys ? 'rgba(239,68,68,0.68)' : 'rgba(59,130,246,0.68)';
      const jetCol = (ausc.mode === 'murmur' || ausc.mode === 'pda') && isSys ? 'rgba(250,204,21,0.78)' : dopCol;
      ctx.fillStyle = dopCol;
      ctx.beginPath(); ctx.ellipse(ox + 4, oy + 90, 16 + Math.abs(beat) * 8, 11 + Math.abs(beat) * 5, .2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = jetCol;
      ctx.beginPath(); ctx.ellipse(ox - 6, oy + 88, 9 + Math.abs(beat) * 5, 6, -.3, 0, Math.PI * 2); ctx.fill();
    }

    // Ultrasonik beneklenme (Speckle Noise) ve tarama çizgileri
    for (let i = 0; i < 140; i++) {
      const rx = ox + (Math.random() - .5) * 190;
      const ry = oy + 20 + Math.random() * (rMax - 24);
      const br = Math.floor(Math.random() * 145 * gainMul);
      ctx.fillStyle = `rgba(${br},${br + 12},${br + 18},0.28)`;
      ctx.fillRect(rx, ry, 2, 1.5);
    }

    // Sektör kenar çizgisi
    ctx.strokeStyle = 'rgba(39,211,195,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ox, oy, rMax, a0, a1, false);
    ctx.arc(ox, oy, rMin, a1, a0, true);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Derinlik ölçek cetveli (cm) ve B-Mod/Doppler üst bilgi yazısı
    ctx.fillStyle = '#27d3c3';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.fillText(`B-MOD 7.5MHz · GN ${usg.gain}dB`, 8, 14);
    if (usg.doppler) {
      ctx.fillStyle = '#ef4444'; ctx.fillRect(W - 58, 6, 10, 7);
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(W - 58, 14, 10, 7);
      ctx.fillStyle = '#cbd5e1'; ctx.fillText('CFM', W - 44, 16);
    }
    ctx.fillStyle = '#8c98b0';
    for (let cm = 2; cm <= 10; cm += 2) {
      const y = oy + (cm / 11) * (rMax - rMin);
      ctx.fillRect(W - 26, y, 6, 1);
      ctx.fillText(`${cm}cm`, W - 18, y + 3);
    }
  }

  /* ---------- 🔪 Operatif Cerrahi İnsizyon (Kesi) & Sütür (Dikiş) Hattı Planlayıcı ---------- */
  function initSurgApproaches() {
    const sel = $('#surgApproach'); if (!sel || !curAnimal) return;
    const list = SURG_DB[curAnimal.id] || SURG_DB._default;
    sel.innerHTML = list.map((s, i) => `<option value="${i}">${s.title}</option>`).join('');
    surg.idx = 0;
    clearGroup(surgGroup);
    if (surg.on) applySurgicalIncision();
  }
  function toggleSurg(on) {
    surg.on = on !== undefined ? on : !surg.on;
    if (surg.on) closeOtherClickModes('surg');
    if ($('#btnSurg')) $('#btnSurg').classList.toggle('on', surg.on);
    if ($('#surgBar')) $('#surgBar').classList.toggle('hide', !surg.on);
    if (surg.on) {
      initSurgApproaches();
      applySurgicalIncision();
    } else {
      clearGroup(surgGroup);
    }
  }
  function applySurgicalIncision(customPt) {
    if (!curAnimal) return;
    const list = SURG_DB[curAnimal.id] || SURG_DB._default;
    const s = list[surg.idx] || list[0];
    if (!s) return;
    clearGroup(surgGroup);

    const p1 = customPt
      ? customPt.clone().add(V(-bodySize * .06, 0, 0))
      : V(lerp(bbox.min.x, bbox.max.x, s.p1[0]), lerp(bbox.min.y, bbox.max.y, s.p1[1]), lerp(bbox.min.z, bbox.max.z, s.p1[2]));
    const p2 = customPt
      ? customPt.clone().add(V(bodySize * .06, 0, 0))
      : V(lerp(bbox.min.x, bbox.max.x, s.p2[0]), lerp(bbox.min.y, bbox.max.y, s.p2[1]), lerp(bbox.min.z, bbox.max.z, s.p2[2]));

    const mid = p1.clone().add(p2).multiplyScalar(.5);
    const dir = p2.clone().sub(p1);
    const len = Math.max(dir.length(), bodySize * .09);
    const unit = dir.clone().normalize();
    const perp = Math.abs(unit.y) > .75 ? V(1, 0, 0) : V(0, 1, 0);
    const side = new T.Vector3().crossVectors(unit, perp).normalize();
    const w = Math.max(bodySize * .011, .012);

    // 1. Cerrahi insizyon oluğu (deri/fasiya kesi hattı)
    const incGeo = new T.CylinderGeometry(w * .48, w * .48, len, 14);
    const incMat = new T.MeshBasicMaterial({ color: 0xe11d48, depthTest: false, transparent: true, opacity: .9 });
    const incMesh = new T.Mesh(incGeo, incMat);
    incMesh.position.copy(mid);
    incMesh.quaternion.setFromUnitVectors(V(0, 1, 0), unit);
    incMesh.renderOrder = 96;
    surgGroup.add(incMesh);

    // 2. Ekarte edilmiş yara dudakları (sol ve sağ pembe-kırmızı kesi kenarı)
    [-1, 1].forEach(sgn => {
      const lip = new T.Mesh(new T.CylinderGeometry(w * .24, w * .24, len * .96, 10), new T.MeshBasicMaterial({ color: 0xfda4af, depthTest: false }));
      lip.position.copy(mid).addScaledVector(side, sgn * w * .72);
      lip.quaternion.setFromUnitVectors(V(0, 1, 0), unit);
      lip.renderOrder = 96;
      surgGroup.add(lip);
    });

    // 3. Seçili Sütür Tekniğine Göre 3B Dikiş İplikleri / Zımbalar
    const sutCol = surg.suture === 'staple' ? 0xe2e8f0 : 0x38bdf8;
    const sutMat = new T.MeshStandardMaterial({ color: sutCol, metalness: surg.suture === 'staple' ? .88 : .15, roughness: .25, depthTest: false });
    const knotMat = new T.MeshBasicMaterial({ color: 0xfacc15, depthTest: false });
    const N = 7;

    for (let i = 0; i < N; i++) {
      const u = (i + .5) / N;
      const pt = p1.clone().lerp(p2, u);
      const a = pt.clone().addScaledVector(side, -w * 1.45);
      const b = pt.clone().addScaledVector(side, w * 1.45);
      const stLen = a.distanceTo(b);
      const stMesh = new T.Mesh(new T.CylinderGeometry(w * .14, w * .14, stLen, 8), sutMat);
      stMesh.position.copy(pt);
      stMesh.quaternion.setFromUnitVectors(V(0, 1, 0), side);
      stMesh.renderOrder = 98;
      surgGroup.add(stMesh);

      if (surg.suture === 'interrupted' || surg.suture === 'lembert') {
        const knot = new T.Mesh(new T.SphereGeometry(w * .26, 8, 8), knotMat);
        knot.position.copy(surg.suture === 'lembert' ? a : pt);
        knot.renderOrder = 99;
        surgGroup.add(knot);
      } else if ((surg.suture === 'continuous' || surg.suture === 'ford') && i < N - 1) {
        const ptNext = p1.clone().lerp(p2, (i + 1.5) / N);
        const diagA = b;
        const diagB = surg.suture === 'ford' ? ptNext.clone().addScaledVector(side, w * 1.45) : ptNext.clone().addScaledVector(side, -w * 1.45);
        const dVec = diagB.clone().sub(diagA);
        const dMesh = new T.Mesh(new T.CylinderGeometry(w * .12, w * .12, dVec.length(), 8), sutMat);
        dMesh.position.copy(diagA).add(diagB).multiplyScalar(.5);
        dMesh.quaternion.setFromUnitVectors(V(0, 1, 0), dVec.clone().normalize());
        dMesh.renderOrder = 98;
        surgGroup.add(dMesh);
      }
    }

    const sutNames = {
      interrupted: 'Basit Ayrı (Interrupted) Sütür — 2-0 Polidioksanon / Naylon',
      continuous: 'Basit Sürekli (Continuous) Sütür — Hızlı Fasiya & Linea Alba Kapama',
      ford: 'Ford İnterlocking (Reverdin) Kilitli Sütür — Sığır/At Deri Kapama',
      lembert: 'Lembert İnvertör Sütür — İçi Boş Organ (Mide/Rumen/Uterus) Sero-Müsküler Kapama',
      staple: 'Paslanmaz Çelik Cerrahi Deri Stapleri (35W) — Hızlı Operatif Kapama'
    };
    if ($('#surgDesc')) {
      $('#surgDesc').innerHTML = `<b>Yaklaşım:</b> ${s.title} · <b>Katmanlar:</b> ${s.layers}<br><b>Endikasyon:</b> ${s.ind} · <b>Uygulanan Kapama:</b> <span style="color:#38bdf8">${sutNames[surg.suture]}</span>`;
    }
    if (!customPt) flyTo(mid, null);
  }

  /* ---------- 📄 Tek Tıkla Yazdırılabilir A4 Klinik Muayene, Operasyon ve Epikriz Raporu ---------- */
  function toggleReportModal(on) {
    const m = $('#reportModal'); if (!m) return;
    const show = on !== undefined ? on : m.classList.contains('hide');
    m.classList.toggle('hide', !show);
    if (show) buildClinicalReport();
  }
  function buildClinicalReport() {
    const box = $('#reportContent'); if (!box || !curAnimal) return;
    renderSceneFrame();
    const snapUrl = canvas.toDataURL('image/png');
    const nowStr = new Date().toLocaleString('tr-TR');
    const sz = bbox.getSize(V()), sc = SCALE_CM[curAnimal.id] || 45;
    const dimStr = `${(sz.x * sc).toFixed(1)} × ${(sz.y * sc).toFixed(1)} × ${(sz.z * sc).toFixed(1)} cm`;
    const skTxt = $('#oMorphSkull') ? $('#oMorphSkull').textContent : 'Mezosefalik';
    const bcsTxt = $('#oMorphBcs') ? $('#oMorphBcs').textContent : 'BCS 5/9';
    const ageTxt = $('#oMorphAge') ? $('#oMorphAge').textContent : 'Yetişkin';
    const selTxt = st.sel ? `${st.sel.userData.info.name} (${st.sel.userData.info.latin} · ${LAYERS[st.sel.userData.info.layer][0]})` : 'Genel Sistemik / Tüm Vücut İncelemesi';

    const measRows = meas.items.length
      ? meas.items.map((it, i) => `<li><b>Ölçüm #${i + 1}:</b> ${it.el ? it.el.textContent : ''}</li>`).join('')
      : '<li>Aktif 3B osteometrik cetvel veya eklem açısı ölçümü kaydedilmedi.</li>';

    const blkList = NERVE_BLOCKS[curAnimal.id] || NERVE_BLOCKS._default;
    const curBlk = blkList[block.idx] || blkList[0];
    const surgList = SURG_DB[curAnimal.id] || SURG_DB._default;
    const curSurg = surgList[surg.idx] || surgList[0];

    box.innerHTML = `
      <div class="repHead">
        <div>
          <h2>🏥 VETERİNER KLİNİK ANATOMİ, MUAYENE VE OPERASYON EPİKRİZ RAPORU</h2>
          <small>3B İnteraktif Veteriner Anatomi Atlası & Klinik Simülasyon Laboratuvarı · Otomatik Oluşturulan Rapor</small>
        </div>
        <div style="text-align:right;font-size:12px">
          <b>Tarih / Saat:</b> ${nowStr}<br>
          <b>Protokol No:</b> VET-${Math.floor(100000 + Math.random() * 900000)}
        </div>
      </div>
      <div class="repGrid">
        <div class="repBox">
          <h4>🐾 Hasta / Tür ve Morfometrik Profil</h4>
          <p>
            <b>Tür / Model:</b> ${curAnimal.em} ${curAnimal.name} <i>(${curAnimal.latin})</i><br>
            <b>Biyolojik Boyut (U×Y×G):</b> ${dimStr}<br>
            <b>Kafatası İndeksi:</b> ${skTxt}<br>
            <b>Vücut Kondisyon Skoru:</b> ${bcsTxt}<br>
            <b>Ontogenetik Yaş Evresi:</b> ${ageTxt}<br>
            <b>Odaklanılan Anatomik Yapı:</b> ${selTxt}
          </p>
        </div>
        <div class="repBox">
          <h4>🔊 Kardiyopulmoner Oskültasyon & USG Bulguları</h4>
          <p>
            <b>Kalp / Solunum Frekansı:</b> ${ausc.bpm} atım/dk (BPM)<br>
            <b>Oskültasyon Paterni:</b> ${$('#auscMode') ? $('#auscMode').options[$('#auscMode').selectedIndex].text : 'Normal S1-S2'}<br>
            <b>Ultrasonografi (USG) Penceresi:</b> ${$('#usgPreset') ? $('#usgPreset').options[$('#usgPreset').selectedIndex].text : 'Sağ Parasternal Eko'} (Kazanç: ${usg.gain} dB · Doppler: ${usg.doppler ? 'Açık' : 'Kapalı'})
          </p>
        </div>
        <div class="repBox">
          <h4>🧊 Bölgesel Anestezi & 🔪 Operatif Cerrahi Plan</h4>
          <p>
            <b>Lokal / Bölgesel Sinir Bloğu:</b> ${curBlk ? curBlk.title : '-'} (${block.dose.toFixed(1)} mL · ${curBlk ? curBlk.agent : ''})<br>
            <b>Cerrahi İnsizyon Yaklaşımı:</b> ${curSurg ? curSurg.title : '-'}<br>
            <b>Katmanlar & Sütür:</b> ${curSurg ? curSurg.layers : '-'} · Sütür: ${$('#surgSuture') ? $('#surgSuture').options[$('#surgSuture').selectedIndex].text : 'Basit Ayrı'}<br>
            <b>Ortopedik Osteosentez:</b> ${osteo.count > 0 ? ($('#osteoStatus') ? $('#osteoStatus').textContent : 'Uygulandı') : 'Kırık / İmplant simülasyonu uygulanmadı'}
          </p>
        </div>
        <div class="repBox">
          <h4>📏 3B Osteometrik Ölçümler & Klinik Notlar</h4>
          <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.5">${measRows}</ul>
        </div>
      </div>
      <div class="repSnap">
        <img src="${snapUrl}" alt="3B Klinik Anatomi Görünümü" />
        <div style="font-size:11.5px;color:#475569;margin-top:4px">Şekil 1: ${curAnimal.name} (${curAnimal.latin}) — Aktif 3B Anatomik Görünüm ve İşaretlemeler</div>
      </div>
    `;
  }
  function copyClinicalReportText() {
    const box = $('#reportContent'); if (!box) return;
    const txt = box.innerText || box.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        const b = $('#btnCopyRep');
        if (b) { const orig = b.textContent; b.textContent = '✓ Kopyalandı!'; setTimeout(() => b.textContent = orig, 1800); }
      });
    }
  }

  /* ---------- İnteraktif Anatomi Sınavı (Quiz Modu & Klinik Vaka Modu) ---------- */
  function startQuiz() {
    closeOtherClickModes('quiz');
    quiz.on = true; quiz.ok = 0; quiz.tot = 0;
    $('#btnQuiz').classList.add('on');
    $('#quizBar').classList.remove('hide');
    exitIsolation(true);
    select(null);
    nextQuestion();
  }
  function stopQuiz() {
    quiz.on = false; quiz.target = null;
    if (quiz.timer) { clearTimeout(quiz.timer); quiz.timer = null; }
    $('#btnQuiz').classList.remove('on');
    $('#quizBar').classList.add('hide');
  }
  function nextQuestion() {
    if (!quiz.on) return;
    if (quiz.timer) { clearTimeout(quiz.timer); quiz.timer = null; }
    let pool = Anat.parts.filter(p => st.layers[p.userData.info.layer] && p.visible !== false && p.userData.info.layer !== 'skin');
    if (!pool.length) pool = Anat.parts.filter(p => st.layers[p.userData.info.layer] && p.visible !== false);
    if (!pool.length) { st.layers.bone = true; applyLayers(); pool = Anat.parts; }
    $('#qScore').textContent = `Skor: ${quiz.ok} / ${quiz.tot}`;
    $('#qFeed').textContent = ''; $('#qFeed').className = 'qFeed';

    if (quiz.mode === 'case') {
      const cases = (curAnimal && CLINIC_CASES[curAnimal.id]) || [];
      const matched = [];
      cases.forEach(c => {
        const p = Anat.parts.find(x => c.re.test(x.userData.info.name + ' ' + x.userData.info.latin));
        if (p) matched.push({ p, q: c.q });
      });
      if (matched.length) {
        const pickC = matched[Math.floor(Math.random() * matched.length)];
        quiz.target = pickC.p;
        st.layers[quiz.target.userData.info.layer] = true; applyLayers();
        $('#qPrompt').innerHTML = `🩺 <b>${pickC.q}</b>`;
        return;
      }
      quiz.target = pool[Math.floor(Math.random() * pool.length)];
      const i = quiz.target.userData.info, L = LAYERS[i.layer];
      $('#qPrompt').innerHTML = `🩺 <b>Klinik Fonksiyon Sorusu (${L[0]}):</b> "${i.desc}" — Tanımlanan anatomik yapıyı model üzerinde seçin:`;
    } else {
      quiz.target = pool[Math.floor(Math.random() * pool.length)];
      const i = quiz.target.userData.info, L = LAYERS[i.layer];
      $('#qPrompt').innerHTML = `Hedef yapıyı model üzerinde bulun: <b>${i.name}</b> <em>(${i.latin} · ${L[0]})</em>`;
    }
  }
  function answerQuiz(p) {
    if (!quiz.on || !quiz.target || !p) return;
    const ok = p.userData.info.name === quiz.target.userData.info.name;
    quiz.tot++;
    if (ok) {
      quiz.ok++;
      $('#qScore').textContent = `Skor: ${quiz.ok} / ${quiz.tot}`;
      $('#qFeed').textContent = `✓ Doğru! ${p.userData.info.name}`;
      $('#qFeed').className = 'qFeed ok';
      select(p);
      quiz.timer = setTimeout(nextQuestion, 1300);
    } else {
      $('#qScore').textContent = `Skor: ${quiz.ok} / ${quiz.tot}`;
      $('#qFeed').textContent = `✗ Yanlış (${p.userData.info.name} seçildi). Tekrar deneyin veya İpucu'na basın.`;
      $('#qFeed').className = 'qFeed err';
      select(p);
    }
  }

  /* ---------- Seçim ---------- */
  function setHL(obj, on) {
    obj.traverse(m => {
      if (!m.isMesh) return;
      if (on) {
        if (!m.userData.orig) {
          m.userData.orig = m.material;
          if (m.userData.isScan && !st.xray && st.theme !== 'ct' && st.theme !== 'thermal' && m.material && m.material.clone) {
            const hm = m.material.clone();
            if (hm.emissive) { hm.emissive.setHex(0x00b4ff); hm.emissiveIntensity = .42; }
            hm.clippingPlanes = [plane]; hm.wireframe = st.wire;
            m.material = hm;
          } else {
            m.material = MAT.hl; MAT.hl.clippingPlanes = [plane];
          }
        }
      } else if (m.userData.orig) {
        if (m.userData.isScan && m.material && m.material !== MAT.hl && m.material !== m.userData.orig && m.material.dispose) m.material.dispose();
        m.material = m.userData.orig; m.userData.orig = null;
      }
    });
  }
  function select(p) {
    if (st.sel) setHL(st.sel, false);
    st.sel = p;
    const pill = $('#tSelPill');
    if (p) {
      activeClinic = null; setHL(p, true); showPartInfo(p);
      if (pill) { pill.textContent = p.userData.info.name; pill.classList.remove('hide'); }
    } else {
      showAnimalInfo();
      if (pill) pill.classList.add('hide');
    }
    syncNavTreeSelection();
  }
  function showPartInfo(p) {
    const i = p.userData.info, L = LAYERS[i.layer];
    $('#infoBody').innerHTML = `<span class="badge" style="background:${L[2]}">${L[0]}</span><h3>${i.name}</h3><em>${i.latin}</em><p>${i.desc}</p>
      <div class="acts"><button id="aIso">Yalnızca bunu göster</button><button id="aAll">Tümünü göster</button><button id="aFoc">Odaklan</button></div>`;
    $('#aIso').onclick = () => {
      Anat.parts.forEach(q => q.visible = (q === p));
      st.layers[i.layer] = true; st.iso = true;
      if ($('#isoBar')) $('#isoBar').classList.remove('hide');
      applyLayers();
    };
    $('#aAll').onclick = () => exitIsolation(true);
    $('#aFoc').onclick = () => flyTo(partCenter(p), p);
  }
  function showAnimalInfo() {
    const a = curAnimal; if (!a) return;
    const dlHtml = a.scanKey ? `<button class="dlBtn" id="btnDlGlb">💾 Orijinal .GLB Dosyasını İndir</button>` : '';
    $('#infoBody').innerHTML = `<h3>${a.em} ${a.name}</h3><em>${a.latin}</em><p>Bir parçaya tıklayarak adını, Latince terimini ve işlevini görün. Sol panelden sistemleri açıp kapatın; kesit ve patlatma kontrollerini kullanın.</p><ul>${(a.cfg.facts || []).map(f => `<li>${f}</li>`).join('')}</ul>${dlHtml}`;
    if (a.scanKey && $('#btnDlGlb')) {
      $('#btnDlGlb').onclick = () => {
        const buf = b64ToBuf(window.SCANS_B64[a.scanKey]);
        const blob = new Blob([buf], { type: 'model/gltf-binary' });
        const link = document.createElement('a');
        link.download = a.id + '.glb';
        link.href = URL.createObjectURL(blob);
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 2000);
      };
    }
  }
  function updateStats() {
    const c = {}; Anat.parts.forEach(p => c[p.userData.info.layer] = (c[p.userData.info.layer] || 0) + 1);
    $('#stats').innerHTML = `<b>${Anat.parts.length}</b> adlandırılmış anatomik yapı<br>` + LAYER_NAMES.map(n => `<span style="color:${LAYERS[n][2]}">●</span> ${LAYERS[n][0]}: <b>${c[n] || 0}</b>`).join('<br>');
  }

  /* ---------- Kamera ---------- */
  let flyGoal = null;
  function flyTo(pt, obj) { const sz = obj ? new T.Box3().setFromObject(obj).getSize(V()).length() : bodySize * .2; flyGoal = { t: pt.clone(), d: clamp(sz * 2.4, bodySize * .12, bodySize * 1.2) }; }
  function setView(v) {
    const cfg = curAnimal.cfg.view, t = V(cfg.t[0], cfg.t[1], cfg.t[2]), d = cfg.d * Math.max(1, .72 / camera.aspect);
    const dirs = { side: V(0, .08, 1), front: V(1, .08, 0), top: V(.001, 1, .001), free: V(.55, .3, .8) };
    camera.position.copy(t).addScaledVector(dirs[v].clone().normalize(), d); controls.target.copy(t); controls.update(); flyGoal = null;
  }

  /* ---------- Etkileşim ---------- */
  const ray = new T.Raycaster(), mouse = new T.Vector2();
  function pick(ev) {
    const r = canvas.getBoundingClientRect();
    const effW = split.on ? (r.width * .5) : r.width;
    mouse.set((ev.clientX - r.left) / effW * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const vis = LAYER_NAMES.filter(n => Anat.layers[n] && Anat.layers[n].visible).map(n => Anat.layers[n]);
    const hits = ray.intersectObjects(vis, true), skinHit = [];
    for (const h of hits) {
      if (st.sect.on && plane.distanceToPoint(h.point) < 0) continue;
      let o = h.object, ok = true; while (o && !(o.userData && o.userData.info)) { if (o.visible === false) ok = false; o = o.parent; }
      if (!o || !ok || o.visible === false) continue;
      if (h.object.material && h.object.material.visible === false) continue;
      if (o.userData.info.layer === 'skin') { skinHit.push(o); continue; }
      return o;
    }
    return skinHit[0] || null;
  }
  let down = null; const tip = $('#tip');
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; flyGoal = null; });
  canvas.addEventListener('pointerup', e => {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 4) {
      if (sim.on) {
        trySimPuncture(e);
      } else if (usg.on) {
        const pt = pickSurface(e);
        if (pt) placeUsgProbe(pt, true);
      } else if (surg.on) {
        const pt = pickSurface(e);
        if (pt) applySurgicalIncision(pt);
      } else if (osteo.on) {
        const p = pick(e);
        const pt = pickSurface(e);
        if (p) applyOsteoOnPart(p, pt);
      } else if (meas.on) {
        const pt = pickSurface(e);
        if (pt) addMeasPoint(pt);
      } else {
        const p = pick(e);
        if (quiz.on && p) answerQuiz(p);
        else select(p);
      }
    }
    down = null;
  });
  let lastMove = 0;
  canvas.addEventListener('pointermove', e => {
    const n = performance.now(); if (n - lastMove < 60 || down) return; lastMove = n;
    const p = pick(e);
    if (p) {
      tip.style.display = 'block'; tip.style.left = e.clientX + 14 + 'px'; tip.style.top = e.clientY + 12 + 'px';
      tip.textContent = sim.on ? '💉 Enjeksiyon / Ponksiyon için tıklayın'
        : (usg.on ? '📡 USG probunu bu bölgeye yerleştirmek için tıklayın'
        : (surg.on ? '🔪 Cerrahi kesi & sütür hattını buraya uygulamak için tıklayın'
        : (osteo.on ? '🔩 Kırık & İmplant için kemiğe tıklayın'
        : (meas.on ? '📏 Nokta eklemek için tıklayın'
        : (quiz.on ? '❓ Bu yapıyı seç' : p.userData.info.name)))));
      canvas.style.cursor = (sim.on || usg.on || surg.on || osteo.on || meas.on) ? 'crosshair' : 'pointer';
    } else { tip.style.display = 'none'; canvas.style.cursor = 'default'; }
  });
  canvas.addEventListener('pointerleave', () => tip.style.display = 'none');

  /* ---------- Arayüz kurulumu ---------- */
  $('#animals').innerHTML = ANIMALS.map((a, i) => `<button class="animal" data-id="${a.id}"><span class="em">${a.em}</span><span><b>${a.name}</b><i>${a.latin}</i></span><kbd>${i + 1}</kbd></button>`).join('');
  if ($('#scans')) {
    $('#scans').innerHTML = SCANS.map(s => `<button class="animal scanBtn" data-id="${s.id}" title="${s.name} – ${s.latin}"><span class="em">${s.em}</span><span><b>${s.name}</b><i>${s.short}</i></span></button>`).join('');
  }
  $$('.animal').forEach(b => b.onclick = () => { if (!curAnimal || curAnimal.id !== b.dataset.id) loadAnimal(b.dataset.id); });
  $('#layers').innerHTML = LAYER_NAMES.map(n => `<div class="layer" data-l="${n}"><i class="dot" style="background:${LAYERS[n][2]}"></i><span>${LAYERS[n][0]}<br><small>${LAYERS[n][1]}</small></span><i class="eye"></i></div>`).join('');
  $$('.layer').forEach(e => e.onclick = () => { st.layers[e.dataset.l] = !st.layers[e.dataset.l]; exitIsolation(true); applyLayers(); });
  const PRE = { skeleton: ['bone'], muscle: ['muscle', 'bone'], organ: ['organ', 'bone', 'skin'], nerve: ['vessel', 'nerve', 'bone'], all: LAYER_NAMES, skin: ['skin'] };
  $$('.presets button').forEach(b => b.onclick = () => {
    const on = PRE[b.dataset.preset]; LAYER_NAMES.forEach(n => st.layers[n] = on.includes(n)); exitIsolation(true);
    if (b.dataset.preset === 'skin') st.skinOp = .95; else if (st.skinOp > .8) st.skinOp = curAnimal.cfg.skinOpacity ?? .32;
    $('#rSkin').value = st.skinOp; applyLayers(); applySkin();
  });
  $('#rSkin').oninput = e => { st.skinOp = +e.target.value; applySkin(); };
  $('#rExp').oninput = e => { st.exp = +e.target.value; applyExplode(); };
  $('#cSect').onchange = e => { st.sect.on = e.target.checked; applyClip(); };
  $('#rSect').oninput = e => { st.sect.pos = +e.target.value; if (!st.sect.on) { st.sect.on = true; $('#cSect').checked = true; } applyClip(); };
  $('#cInv').onchange = e => { st.sect.inv = e.target.checked; applyClip(); };
  $$('#axis button').forEach(b => b.onclick = () => { st.sect.axis = b.dataset.axis; $$('#axis button').forEach(x => x.classList.toggle('on', x === b)); applyClip(); });
  $('#cAnim').onchange = e => st.anim = e.target.checked;
  $('#cGrid').onchange = e => { ground.visible = grid.visible = e.target.checked && curAnimal.id !== 'fish'; grid2.visible = e.target.checked; };
  $$('#toolbar [data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
  $('#btnAuto').onclick = e => { controls.autoRotate = !controls.autoRotate; e.currentTarget.classList.toggle('on', controls.autoRotate); };
  if ($('#btnTour')) $('#btnTour').onclick = () => toggleTour();
  if ($('#tourSelect')) $('#tourSelect').onchange = e => { tour.idx = +e.target.value; tour.step = 0; runTourStep(); };
  if ($('#tPrev')) $('#tPrev').onclick = () => stepTour(-1);
  if ($('#tNext')) $('#tNext').onclick = () => stepTour(1);
  if ($('#tAuto')) $('#tAuto').onclick = () => toggleTourAuto();
  if ($('#tClose')) $('#tClose').onclick = () => toggleTour(false);

  if ($('#btnBio')) $('#btnBio').onclick = () => toggleBio();
  if ($('#rBioSpd')) $('#rBioSpd').oninput = e => { bio.spd = +e.target.value; };
  if ($('#rBioAmp')) $('#rBioAmp').oninput = e => { bio.amp = +e.target.value; };
  if ($('#bioClose')) $('#bioClose').onclick = () => toggleBio(false);

  if ($('#btnPins')) $('#btnPins').onclick = e => { st.pins = !st.pins; e.currentTarget.classList.toggle('on', st.pins); rebuildPins(); };
  if ($('#btnClinic')) $('#btnClinic').onclick = e => { st.clinic = !st.clinic; e.currentTarget.classList.toggle('on', st.clinic); rebuildClinic(); };
  if ($('#btnMeas')) $('#btnMeas').onclick = () => toggleMeas();
  $$('#measBar .mMode').forEach(b => b.onclick = () => {
    meas.mode = b.dataset.m; meas.pts = [];
    $$('#measBar .mMode').forEach(x => x.classList.toggle('on', x === b));
    updateMeasStatus();
  });
  if ($('#mClear')) $('#mClear').onclick = () => clearMeas();
  if ($('#mClose')) $('#mClose').onclick = () => toggleMeas(false);

  if ($('#btnSplit')) $('#btnSplit').onclick = () => toggleSplit();
  if ($('#cmpSelect')) $('#cmpSelect').onchange = e => { split.rightId = e.target.value; buildIntoSecondary(split.rightId); };
  if ($('#cmpClose')) $('#cmpClose').onclick = () => toggleSplit(false);

  if ($('#btnDraw')) $('#btnDraw').onclick = () => toggleDraw();
  $$('#drawBar .dTool').forEach(b => b.onclick = () => {
    draw.tool = b.dataset.dtool;
    $$('#drawBar .dTool').forEach(x => x.classList.toggle('on', x === b));
    updateDrawCursor();
  });
  $$('#drawBar .cSw').forEach(b => b.onclick = () => {
    draw.color = b.dataset.col;
    $$('#drawBar .cSw').forEach(x => x.classList.toggle('on', x === b));
  });
  if ($('#dUndo')) $('#dUndo').onclick = () => { draw.strokes.pop(); redraw2D(); };
  if ($('#dClear')) $('#dClear').onclick = () => { draw.strokes = []; redraw2D(); };
  if ($('#btnSheet')) $('#btnSheet').onclick = () => exportStudySheet();
  if ($('#dClose')) $('#dClose').onclick = () => toggleDraw(false);

  if ($('#btnXray')) $('#btnXray').onclick = e => { st.xray = !st.xray; e.currentTarget.classList.toggle('on', st.xray); applyXray(); };
  const THEMES = ['studio', 'atlas', 'ct', 'thermal'];
  if ($('#btnTheme')) $('#btnTheme').onclick = () => {
    const next = THEMES[(THEMES.indexOf(st.theme) + 1) % THEMES.length];
    setTheme(next);
  };
  $$('#themeSeg button').forEach(b => b.onclick = () => setTheme(b.dataset.th));

  if ($('#btnSaveBmk')) $('#btnSaveBmk').onclick = () => saveBookmark();
  if ($('#btnExpBmk')) $('#btnExpBmk').onclick = () => exportBookmarks();
  if ($('#bmkFileIn')) $('#bmkFileIn').onchange = e => { if (e.target.files[0]) importBookmarks(e.target.files[0]); e.target.value = ''; };
  loadBookmarks();

  if ($('#rMorphSkull')) $('#rMorphSkull').oninput = e => { morph.skull = +e.target.value; applyMorph(); };
  if ($('#rMorphBcs')) $('#rMorphBcs').oninput = e => { morph.bcs = +e.target.value; applyMorph(); };
  if ($('#rMorphAge')) $('#rMorphAge').oninput = e => { morph.age = +e.target.value; applyMorph(); };
  if ($('#btnMorphReset')) $('#btnMorphReset').onclick = () => resetMorph(true);

  // Sağ Panel Denetçi Sekmeleri (Inspector Tabs)
  $$('#rTabs button').forEach(b => b.onclick = () => {
    const t = b.dataset.rtab;
    $$('#rTabs button').forEach(x => x.classList.toggle('on', x === b));
    $$('.rTabPane').forEach(p => p.classList.toggle('on', p.dataset.pane === t));
  });
  if ($('#btnShowAllParts')) $('#btnShowAllParts').onclick = () => exitIsolation(true);
  if ($('#cClinicPin')) $('#cClinicPin').onchange = e => {
    st.clinic = e.target.checked;
    if ($('#btnClinic')) $('#btnClinic').classList.toggle('on', st.clinic);
    rebuildClinic();
  };

  // Sanal Enjeksiyon & Ponksiyon Simülatörü
  if ($('#btnSim')) $('#btnSim').onclick = () => toggleSim();
  if ($('#qBtnSim')) $('#qBtnSim').onclick = () => toggleSim(true);
  if ($('#simSelect')) $('#simSelect').onchange = e => { sim.idx = +e.target.value; while (simGroup.children.length) simGroup.remove(simGroup.children[0]); updateSimDesc(); };
  if ($('#simGuide')) $('#simGuide').onclick = () => guideSimTarget();
  if ($('#simClose')) $('#simClose').onclick = () => toggleSim(false);

  // Sanal Stetoskop & PCG Ses Sentezleyicisi
  if ($('#btnAusc')) $('#btnAusc').onclick = () => toggleAusc();
  if ($('#qBtnAusc')) $('#qBtnAusc').onclick = () => toggleAusc(true);
  if ($('#auscMode')) $('#auscMode').onchange = e => { ausc.mode = e.target.value; updateAuscText(); };
  if ($('#auscPlay')) $('#auscPlay').onclick = e => {
    ausc.playing = !ausc.playing;
    e.currentTarget.classList.toggle('on', ausc.playing);
    if (ausc.playing) { ensureAudioCtx(); ausc.nextBeat = performance.now(); }
  };
  if ($('#rAuscBpm')) $('#rAuscBpm').oninput = e => {
    ausc.bpm = +e.target.value;
    if ($('#oAuscBpm')) $('#oAuscBpm').textContent = ausc.bpm;
  };
  if ($('#auscClose')) $('#auscClose').onclick = () => toggleAusc(false);

  // Canlı Hemodinamik Kan Akışı & Sinir İmpulsu
  if ($('#btnFlow')) $('#btnFlow').onclick = () => toggleFlow();
  if ($('#cFlow')) $('#cFlow').onchange = e => toggleFlow(e.target.checked);

  // Ortopedik Kırık & Plak/Pin Osteosentez Simülatörü
  if ($('#btnOsteo')) $('#btnOsteo').onclick = () => toggleOsteo();
  if ($('#qBtnOsteo')) $('#qBtnOsteo').onclick = () => toggleOsteo(true);
  if ($('#osteoFrac')) $('#osteoFrac').onchange = e => { osteo.frac = e.target.value; if (st.sel && osteo.count > 0) { clearOsteo(false); applyOsteoOnPart(st.sel); } };
  if ($('#osteoImp')) $('#osteoImp').onchange = e => { osteo.imp = e.target.value; if (st.sel && osteo.count > 0) { clearOsteo(false); applyOsteoOnPart(st.sel); } };
  if ($('#osteoClear')) $('#osteoClear').onclick = () => clearOsteo(true);
  if ($('#osteoClose')) $('#osteoClose').onclick = () => toggleOsteo(false);

  // Morfometrik Radar Grafiği & Veteriner Dental Formül Modalları
  if ($('#btnChart')) $('#btnChart').onclick = () => toggleChartModal();
  if ($('#chartCmpSel')) $('#chartCmpSel').onchange = () => updateChartModal();
  if ($('#chartClose')) $('#chartClose').onclick = () => toggleChartModal(false);

  if ($('#btnDental')) $('#btnDental').onclick = () => toggleDentalModal();
  if ($('#qBtnDental')) $('#qBtnDental').onclick = () => toggleDentalModal(true);
  if ($('#dentalFocusBtn')) $('#dentalFocusBtn').onclick = () => focusDentition();
  if ($('#dentalClose')) $('#dentalClose').onclick = () => toggleDentalModal(false);

  // Bölgesel Sinir Bloğu & Epidural Anestezi Simülatörü
  if ($('#btnBlock')) $('#btnBlock').onclick = () => toggleBlock();
  if ($('#qBtnBlock')) $('#qBtnBlock').onclick = () => toggleBlock(true);
  if ($('#blockSelect')) $('#blockSelect').onchange = e => {
    block.idx = +e.target.value;
    const list = NERVE_BLOCKS[curAnimal.id] || NERVE_BLOCKS._default;
    if (list[block.idx]) {
      block.dose = list[block.idx].recMl;
      if ($('#rBlockDose')) $('#rBlockDose').value = block.dose;
      if ($('#oBlockDose')) $('#oBlockDose').textContent = block.dose.toFixed(1) + ' mL';
    }
    applyNerveBlock(true);
  };
  if ($('#rBlockDose')) $('#rBlockDose').oninput = e => {
    block.dose = +e.target.value;
    if ($('#oBlockDose')) $('#oBlockDose').textContent = block.dose.toFixed(1) + ' mL';
    applyNerveBlock(false);
  };
  if ($('#blockApply')) $('#blockApply').onclick = () => applyNerveBlock(true);
  if ($('#blockClose')) $('#blockClose').onclick = () => toggleBlock(false);

  // Sanal Ultrasonografi (USG) Probu & Ekojenite Kesiti
  if ($('#btnUsg')) $('#btnUsg').onclick = () => toggleUsg();
  if ($('#qBtnUsg')) $('#qBtnUsg').onclick = () => toggleUsg(true);
  if ($('#usgPreset')) $('#usgPreset').onchange = e => { usg.preset = e.target.value; placeUsgByPreset(); };
  if ($('#usgDoppler')) $('#usgDoppler').onclick = e => {
    usg.doppler = !usg.doppler;
    e.currentTarget.classList.toggle('on', usg.doppler);
  };
  if ($('#rUsgGain')) $('#rUsgGain').oninput = e => {
    usg.gain = +e.target.value;
    if ($('#oUsgGain')) $('#oUsgGain').textContent = usg.gain + ' dB';
  };
  if ($('#usgClose')) $('#usgClose').onclick = () => toggleUsg(false);

  // Operatif Cerrahi İnsizyon & Sütür Planlayıcı
  if ($('#btnSurg')) $('#btnSurg').onclick = () => toggleSurg();
  if ($('#qBtnSurg')) $('#qBtnSurg').onclick = () => toggleSurg(true);
  if ($('#surgApproach')) $('#surgApproach').onchange = e => { surg.idx = +e.target.value; applySurgicalIncision(); };
  if ($('#surgSuture')) $('#surgSuture').onchange = e => { surg.suture = e.target.value; applySurgicalIncision(); };
  if ($('#surgApply')) $('#surgApply').onclick = () => applySurgicalIncision();
  if ($('#surgClear')) $('#surgClear').onclick = () => clearGroup(surgGroup);
  if ($('#surgClose')) $('#surgClose').onclick = () => toggleSurg(false);

  // Tek Tıkla Yazdırılabilir A4 Klinik Muayene & Operasyon Epikriz Raporu
  if ($('#btnReport')) $('#btnReport').onclick = () => toggleReportModal();
  if ($('#qBtnReport')) $('#qBtnReport').onclick = () => toggleReportModal(true);
  if ($('#btnPrintRep')) $('#btnPrintRep').onclick = () => window.print();
  if ($('#btnCopyRep')) $('#btnCopyRep').onclick = () => copyClinicalReportText();
  if ($('#reportClose')) $('#reportClose').onclick = () => toggleReportModal(false);

  // 3B Yazıcı (.STL) & 360° Sunum Videosu (.WebM)
  if ($('#btnStl')) $('#btnStl').onclick = () => exportSTL();
  if ($('#btnQuickStl')) $('#btnQuickStl').onclick = () => exportSTL();
  if ($('#btnRec')) $('#btnRec').onclick = () => toggleRecordVideo();

  // Alt HUD Anatomik Yönelim Pusulası
  $$('#anatCompass button').forEach(b => b.onclick = () => setAnatCompassView(b.dataset.dir));

  $('#btnWire').onclick = e => { st.wire = !st.wire; e.currentTarget.classList.toggle('on', st.wire); applyWire(); };
  if ($('#btnQuiz')) $('#btnQuiz').onclick = () => { quiz.on ? stopQuiz() : startQuiz(); };
  $$('#quizBar .qMode').forEach(b => b.onclick = () => {
    quiz.mode = b.dataset.qm;
    $$('#quizBar .qMode').forEach(x => x.classList.toggle('on', x === b));
    nextQuestion();
  });
  if ($('#qHint')) $('#qHint').onclick = () => { if (quiz.target) flyTo(partCenter(quiz.target), quiz.target); };
  if ($('#qSkip')) $('#qSkip').onclick = () => nextQuestion();
  if ($('#qClose')) $('#qClose').onclick = () => stopQuiz();
  if ($('#btnIsoExit')) $('#btnIsoExit').onclick = () => exitIsolation(true);
  $('#btnFull').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
  $('#btnShot').onclick = () => { renderSceneFrame(); const a = document.createElement('a'); a.download = curAnimal.name + '-anatomi.png'; a.href = canvas.toDataURL('image/png'); a.click(); };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return; const i = +e.key;
    if (i >= 1 && i <= ANIMALS.length) loadAnimal(ANIMALS[i - 1].id);
    if (e.key === 'Escape') { exitIsolation(true); select(null); toggleChartModal(false); toggleDentalModal(false); toggleReportModal(false); }
    if (e.key === 'r') setView('free');
  });
  $('#search').oninput = e => {
    const q = e.target.value.trim().toLocaleLowerCase('tr'), box = $('#results'); if (q.length < 2) { box.innerHTML = ''; return; }
    const seen = new Set(), res = [];
    Anat.parts.forEach(p => { const i = p.userData.info; if ((i.name + ' ' + i.latin).toLocaleLowerCase('tr').includes(q) && !seen.has(i.name)) { seen.add(i.name); res.push(p); } });
    box.innerHTML = ''; res.slice(0, 60).forEach(p => {
      const b = document.createElement('button'); b.innerHTML = `<i class="dot" style="background:${LAYERS[p.userData.info.layer][2]}"></i>${p.userData.info.name}`;
      b.onclick = () => { st.layers[p.userData.info.layer] = true; exitIsolation(true); applyLayers(); select(p); flyTo(partCenter(p), p); }; box.appendChild(b);
    });
    if (!res.length) box.innerHTML = '<small style="color:#8c98b0;padding:6px">Sonuç yok</small>';
  };

  /* ---------- Sahne Çizimi & Döngü ---------- */
  function renderSceneFrame() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!split.on) {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, w, h);
      renderer.render(scene, camera);
    } else {
      const hw = Math.floor(w * .5);
      renderer.setScissorTest(true);
      // Sol yarı: Ana model
      renderer.setViewport(0, 0, hw, h);
      renderer.setScissor(0, 0, hw, h);
      renderer.render(scene, camera);
      // Sağ yarı: Karşılaştırma modeli (senkronize kamera açısıyla)
      const dir = camera.position.clone().sub(controls.target);
      const ratio = (split.size2 || 1) / (bodySize || 1);
      const ctr2 = split.bbox2.getCenter(V());
      camera2.position.copy(ctr2).add(dir.multiplyScalar(ratio));
      camera2.lookAt(ctr2);
      renderer.setViewport(hw, 0, w - hw, h);
      renderer.setScissor(hw, 0, w - hw, h);
      renderer.render(scene2, camera2);
      renderer.setScissorTest(false);
    }
  }
  const clock = new T.Clock();
  function loop() {
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    if (st.anim) Anat.anim.forEach(a => {
      if (!a.base) return; let k = 1;
      if (a.type === 'heart') { const ph = (t * 1.6) % 1; k = 1 + .09 * Math.exp(-Math.pow((ph - .12) * 12, 2)) + .05 * Math.exp(-Math.pow((ph - .38) * 14, 2)); }
      else k = 1 + .05 * (a.k || 1) * Math.sin(t * 1.9);
      a.obj.scale.copy(a.base).multiplyScalar(k);
    });
    updateBiomechanics(t);
    updateAuscAndPcg(t);
    updateFlowParticles(t);
    drawUsgFrame(t);
    if (flyGoal) {
      const d = flyGoal.t.clone().sub(controls.target).multiplyScalar(.12); controls.target.add(d); camera.position.add(d);
      const dir = camera.position.clone().sub(controls.target), cur = dir.length(); dir.setLength(lerp(cur, flyGoal.d, .1)); camera.position.copy(controls.target).add(dir);
      if (d.length() < 1e-4 && Math.abs(cur - flyGoal.d) < 1e-3) flyGoal = null;
    }
    controls.update();
    updatePins(); updateClinicPins(); updateMeasPins(); updateScaleBar();
    renderSceneFrame();
  }
  /* ---------- Dışarıdan gerçek 3B model yükleme (.glb / .gltf) ---------- */
  const KW = [
    ['nerve', /nerv|sinir|brain|beyin|spinal.?cord|omurilik|ganglion|plexus/i],
    ['vessel', /arter|\bvein|vena|vessel|damar|aorta|capillar|jugular|carotid/i],
    ['bone', /bone|skelet|skull|cranium|vertebra|\brib|femur|tibia|humerus|scapula|radius|ulna|pelvi|sternum|mandible|maxilla|phalan|carpal|tarsal|metacarp|metatars|kemik|kafatas|omur|kaburga|fibula|patella|clavicle|sacrum|coccyx|tooth|teeth|\bdi[sş]|calcaneus|talus|ilium|ischium|pubis|atlas|axis|hyoid|tail_?vert|spine/i],
    ['muscle', /muscl|muscul|\bkas\b|tendon|ligament|biceps|triceps|gluteus|deltoid|pector|latissimus|masseter|temporalis|sartorius|semiten|semimemb|vastus|gastrocn|trapez|oblique|rectus|flexor|extensor|brachi/i],
    ['organ', /heart|kalp|lung|akci[gğ]er|liver|karaci[gğ]er|kidney|b[oö]brek|stomach|mide|intestin|ba[gğ]irsak|colon|spleen|dalak|bladder|mesane|pancreas|pankreas|trachea|esophag|eye|g[oö]z|tongue|\bdil\b|gill|solunga[cç]|crop|gizzard|organ|uterus|ovary|testis|diaphragm|diyafram|cec[au]m|rumen|bowel|gut|viscera|bile|swim.?bladder/i],
    ['skin', /skin|\bderi\b|\bfur\b|hair|k[uü]rk|t[uü]y|feather|coat|surface|hoof|toynak|claw|pen[cç]e|\bbody\b|mane|shell|scale/i]
  ];
  function guessLayer(txt) { for (const [l, re] of KW) if (re.test(txt)) return l; return 'bone'; }
  function prettyName(n) { n = (n || 'Parça').replace(/[_.\-]+/g, ' ').replace(/\s+\d+$/, '').trim(); return n.charAt(0).toUpperCase() + n.slice(1); }
  function buildCustom(gltf) {
    const g = gltf.scene, box = new T.Box3().setFromObject(g), sz = box.getSize(V()), ctr = box.getCenter(V());
    const s = 2 / Math.max(sz.x, sz.y, sz.z); g.scale.multiplyScalar(s); g.position.set(-ctr.x * s, -box.min.y * s, -ctr.z * s); g.updateMatrixWorld(true);
    const meshes = []; g.traverse(o => { if (o.isMesh) meshes.push(o); });
    meshes.forEach(m => {
      let nm = m.name; if (!nm || /^(mesh|object|node|cube|sphere|plane|geometry|group|default)[_.\s\d]*$/i.test(nm) || /^[\d_.\s]+$/.test(nm)) nm = (m.parent && m.parent.name) || nm || 'Parça';
      const matName = m.material && m.material.name || '', layer = guessLayer(nm + ' ' + matName + ' ' + (m.parent ? m.parent.name : ''));
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const cl = mats.map(x => { const c = x.clone(); c.side = T.DoubleSide; return c; });
      if (layer === 'skin') { m.material = newSkin(cl[0].color ? cl[0].color.getHex() : 0xccaa88, cl[0].map || null); }
      else m.material = Array.isArray(m.material) ? cl : cl[0];
      m.userData.isScan = true;
      Anat.layers[layer].attach(m);
      reg(m, layer, prettyName(nm), 'Yüklenen model', `Model dosyasındaki "${m.name || nm}" nesnesi. Katman, ada göre otomatik "${LAYERS[layer][0]}" olarak atandı.`);
    });
    Anat.meta = { ground: 0 };
  }
  function loadFile(file) {
    const rd = new FileReader();
    rd.onload = () => {
      $('#loading').classList.remove('hide');
      gltfLoader.parse(rd.result, '', gltf => {
        const i = ANIMALS.findIndex(a => a.id === 'custom'); if (i >= 0) ANIMALS.splice(i, 1);
        const nm = file.name.replace(/\.(glb|gltf)$/i, '');
        ANIMALS.push({ id: 'custom', isScan: true, em: '🧬', name: nm, latin: 'Yüklenen gerçek 3B model', cfg: { view: { t: [0, .9, 0], d: 4.2 }, facts: ['Model dosyasından yüklendi: ' + file.name, 'Parça adlarına göre katmanlar otomatik atanır; yanlış katmana düşen parçaları arama ile bulup inceleyebilirsiniz.'], skinOpacity: .35 }, build: () => buildCustom(gltf) });
        if ($('#scans')) {
          let cb = $('#scans [data-id="custom"]');
          if (!cb) { cb = document.createElement('button'); cb.className = 'animal scanBtn'; cb.dataset.id = 'custom'; cb.onclick = () => loadAnimal('custom'); $('#scans').appendChild(cb); }
          cb.innerHTML = `<span class="em">🧬</span><span><b>${nm}</b><i>Özel .GLB</i></span>`;
        }
        loadAnimal('custom');
      }, err => { $('#loading').classList.add('hide'); alert('Model okunamadı: ' + (err && err.message || err)); console.error(err); });
    };
    rd.readAsArrayBuffer(file);
  }
  $('#fileIn').onchange = e => { if (e.target.files[0]) loadFile(e.target.files[0]); e.target.value = ''; };
  ['dragover', 'dragenter'].forEach(ev => stage.addEventListener(ev, e => { e.preventDefault(); stage.classList.add('drop'); }));
  ['dragleave', 'drop'].forEach(ev => stage.addEventListener(ev, e => { e.preventDefault(); stage.classList.remove('drop'); }));
  stage.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f && /\.(glb|gltf)$/i.test(f.name)) loadFile(f); });

  // Mobil alt çubuk: hayvan seçimi + paneller
  const mbar = document.createElement('div'); mbar.id = 'mbar';
  mbar.innerHTML = ANIMALS.map(a => `<button data-id="${a.id}" title="${a.name}">${a.em}</button>`).join('') + '<button class="t" data-p="left">Sistemler</button><button class="t" data-p="right">Bilgi</button>';
  document.body.appendChild(mbar);
  const panel = p => $(p === 'left' ? '#left' : '#right'), isMobile = () => matchMedia('(max-width:820px)').matches;
  function openPanel(p) { const el = panel(p), was = el.classList.contains('open'); ['left', 'right'].forEach(x => panel(x).classList.remove('open')); if (p && !was) el.classList.add('open'); mbar.querySelectorAll('.t').forEach(b => b.classList.toggle('on', panel(b.dataset.p).classList.contains('open'))); }
  mbar.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.p) openPanel(b.dataset.p); else { loadAnimal(b.dataset.id); openPanel(null); } });
  $$('.animal').forEach(b => b.addEventListener('click', () => { mbar.querySelectorAll('[data-id]').forEach(x => x.classList.toggle('on', x.dataset.id === b.dataset.id)); if (isMobile()) openPanel(null); }));
  const _loadA = loadAnimal; loadAnimal = function (id) { mbar.querySelectorAll('[data-id]').forEach(x => x.classList.toggle('on', x.dataset.id === id)); _loadA(id); };
  canvas.addEventListener('pointerup', () => { setTimeout(() => { if (isMobile() && st.sel) openPanel('right'); }, 0); });
  const qs = new URLSearchParams(location.hash.slice(1));
  loadAnimal(qs.get('a') || 'dog'); loop();
  if (qs.get('p')) setTimeout(() => openPanel(qs.get('p')), 600);
  if (qs.get('l') || qs.get('v')) setTimeout(() => {
    if (qs.get('l')) { LAYER_NAMES.forEach(n => st.layers[n] = qs.get('l').split(',').includes(n)); applyLayers(); }
    if (qs.get('v')) setView(qs.get('v'));
    if (qs.get('e')) { st.exp = +qs.get('e'); applyExplode(); }
  }, 400);
  window.__anat = { st, loadAnimal, ANIMALS, SCANS, setView, renderer, scene, camera, controls, applyLayers, applyExplode, select };
})();
