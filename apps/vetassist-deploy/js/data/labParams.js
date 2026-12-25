/* ===================================================
   VetAssist – Lab Parameters Database
   =================================================== */

const LAB_PARAMS_DB = [
  // --- Hematoloji ---
  {
    id: 'lab1', category: 'Hematoloji', name: 'RBC', fullName: 'Eritrosit Sayısı',
    unit: '×10⁶/µL',
    refRange: {
      'Köpek': '5.5–8.5', 'Kedi': '5.0–10.0', 'At': '6.8–12.9',
      'Sığır': '5.0–10.0', 'Koyun': '9.0–15.0'
    },
    description: 'Birim hacimdeki kırmızı kan hücresi sayısı. Oksijen taşıma kapasitesini yansıtır.',
    high: 'Polisitemi (dehidrasyon, eritrositoz, kardiyopulmoner hastalık, yer yüksekliği)',
    low: 'Anemi (kan kaybı, hemoliz, kemik iliği baskılanması, beslenme eksikliği)',
    clinical: 'HGB ve HCT ile birlikte anemi tipini sınıflandırmada kullanılır.'
  },
  {
    id: 'lab2', category: 'Hematoloji', name: 'WBC', fullName: 'Lökosit Sayısı',
    unit: '×10³/µL',
    refRange: {
      'Köpek': '6.0–17.0', 'Kedi': '5.5–19.5', 'At': '5.5–12.5',
      'Sığır': '4.0–12.0'
    },
    description: 'Toplam beyaz kan hücresi. Bağışıklık yanıtını ve enflamasyon/enfeksiyonu yansıtır.',
    high: 'Lökositoz: Bakteriyel enfeksiyon, stres, kortikosteroid, lösemi, inflamasyon',
    low: 'Lökopeni: Viral enfeksiyon (parvovirus, FeLV), kemik iliği baskılanması, septik şok',
    clinical: 'Diferansiyel sayım ile birlikte değerlendirilmelidir.'
  },
  {
    id: 'lab3', category: 'Hematoloji', name: 'HGB', fullName: 'Hemoglobin',
    unit: 'g/dL',
    refRange: {
      'Köpek': '12.0–18.0', 'Kedi': '8.0–15.0', 'At': '11.0–19.0',
      'Sığır': '8.0–15.0'
    },
    description: 'Eritrositlerde oksijen taşıyan protein. Anemi ve polisitemi tanısında kritik.',
    high: 'Polisitemi, dehidrasyon',
    low: 'Anemi: hemolitik, aplastik, demir eksikliği, kronik hastalık anemisi',
    clinical: 'Klinik semptomlara bağlı transfüzyon eşiği köpekte genellikle 7 g/dL, kedide 6 g/dL.'
  },
  {
    id: 'lab4', category: 'Hematoloji', name: 'HCT', fullName: 'Hematokrit (PCV)',
    unit: '%',
    refRange: {
      'Köpek': '37–55', 'Kedi': '24–45', 'At': '32–53',
      'Sığır': '24–46'
    },
    description: 'Kan hacminin yüzde kaçının eritrositlerden oluştuğunu gösterir.',
    high: 'Polisitemi, dehidrasyon, dalak kasılması (at)',
    low: 'Anemi (her türlü), hiperproteinemia ile görünürde yüksek olabilir',
    clinical: 'PCV (<15% ciddi anemi, <20% dikkat), transfüzyon gerekebilir.'
  },
  {
    id: 'lab5', category: 'Hematoloji', name: 'PLT', fullName: 'Trombosit Sayısı',
    unit: '×10³/µL',
    refRange: {
      'Köpek': '175–500', 'Kedi': '175–600', 'At': '100–350',
      'Sığır': '100–800'
    },
    description: 'Kanama kontrolünde görevli kan pulcukları. Hemostaz için kritik.',
    high: 'Trombositoz: İnflamasyon, demir eksikliği anemisi (reaktif), neoplazi',
    low: 'Trombositopeni: İmmün-aracılı (IMTP), kemik iliği baskılanması, DIC, enfeksiyon (Ehrlichia, parvovirus)',
    clinical: '<50×10³ kanama riski, <20×10³ spontan kanama. Sahte trombositopeni EDTA artifaktı olabilir (kedi).'
  },
  {
    id: 'lab6', category: 'Hematoloji', name: 'MCV', fullName: 'Ortalama Eritrosit Hacmi',
    unit: 'fL',
    refRange: {
      'Köpek': '60–77', 'Kedi': '39–55', 'At': '37–59',
      'Sığır': '40–60'
    },
    description: 'Ortalama eritrosit boyutunu gösterir. Anemi sınıflandırmasında önemli.',
    high: 'Makrositoz: Rejeneratif anemi (retikülosit artışı), folik asit/B12 eksikliği, FeLV (kedi)',
    low: 'Mikrositoz: Demir eksikliği, portosistemik şant (köpek), kronik hastalık',
    clinical: 'MCHC ve MCH ile birlikte anemi tipini (normositik/mikrositik/makrositik) belirlemede kullanılır.'
  },

  // --- Biyokimya ---
  {
    id: 'lab7', category: 'Biyokimya', name: 'ALT', fullName: 'Alanin Aminotransferaz',
    unit: 'U/L',
    refRange: {
      'Köpek': '10–100', 'Kedi': '12–130', 'At': '3–23'
    },
    description: 'Karaciğer spesifik enzim (köpek ve kedi). Hepatosit hasarının göstergesi.',
    high: 'Hepatit, karaciğer yağlanması, hepatotoksisite (ilaç, toksin), safra yolu hastalığı, kas hasarı (yüksek doz)',
    low: 'Klinik önemi yok',
    clinical: 'Köpek ve kedide karaciğer spesifiktir. >5× artış önemli hepatosit hasarı. Steroidal hepatopati (köpek) steroid kaynaklı artış yapabilir. Atta hepatik değil.'
  },
  {
    id: 'lab8', category: 'Biyokimya', name: 'ALP', fullName: 'Alkalen Fosfataz',
    unit: 'U/L',
    refRange: {
      'Köpek': '23–212', 'Kedi': '14–111', 'At': '143–395'
    },
    description: 'Karaciğer, kemik, bağırsak ve kortizol kaynaklı izoenzimler. Kolestaz göstergesi.',
    high: 'Kolestaz, hepatopati, kemik hastalığı, Hiperadrenokortisizm (köpek-spesifik izoenzim), büyüme (genç hayvan)',
    low: 'Klinik önemi yok',
    clinical: 'Kedide çok yüksek ALP değerleri hepatik lipidoz veya kolangitis düşündürür. Köpekte steroid ve kortizol ALP artışı yapar.'
  },
  {
    id: 'lab9', category: 'Biyokimya', name: 'BUN', fullName: 'Kan Üre Azotu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '7–27', 'Kedi': '16–36', 'At': '10–24', 'Sığır': '10–26'
    },
    description: 'Protein metabolizması ürünü. Renal atılımla düzenlenir.',
    high: 'Azotemi: Prerenal (dehidrasyon), renal (KBH, ABH), postrenal (tıkanma). Yüksek protein diyeti.',
    low: 'Hepatik yetmezlik (üre döngüsü bozulur), düşük protein diyeti, PU (aşırı sulandırma)',
    clinical: 'BUN/kreatinin oranı prerenal/renal ayrımına yardımcı olur. >20:1 → prerenal eğilim.'
  },
  {
    id: 'lab10', category: 'Biyokimya', name: 'Kreatinin', fullName: 'Kreatinin',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '0.5–1.5', 'Kedi': '0.6–2.4', 'At': '0.9–1.9',
      'Sığır': '1.0–2.0'
    },
    description: 'Kas kitlesiyle ilişkili metabolit. GFR (glomerüler filtrasyon hızı) göstergesi.',
    high: 'Böbrek yetmezliği (prerenal/renal/postrenal), artmış kas kitlesi, dehidrasyon',
    low: 'Düşük kas kitlesi (kaheksi, yaşlı, malnütrisyon), aşırı sıvı',
    clinical: 'Kreatinin %75 nefron kaybında yükselmeye başlar. SDMA daha erken göstergedir (IRIS 2023). Kas kitlesiyle orantılı olduğundan yorumlama dikkat gerektirir.'
  },
  {
    id: 'lab11', category: 'Biyokimya', name: 'Glukoz', fullName: 'Kan Glukozu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '70–138', 'Kedi': '74–159', 'At': '60–100',
      'Sığır': '45–75'
    },
    description: 'Kan şekeri. Enerji metabolizmasının temel göstergesi.',
    high: 'Diyabetes mellitus, stres hiperglisemisi (özellikle kedi), kortikosteroid, akromegali, pankreatik tümör',
    low: 'Hipoglisemi: insülinoma, hepatik yetmezlik, sepsis, neonatal, insulinaşırı doz',
    clinical: 'Kedide stres hiperglisemisi >300 mg/dL\'ye çıkabilir; fruktosamin ile ayırt edilir. <50 mg/dL acil müdahale gerektirir.'
  },
  {
    id: 'lab12', category: 'Biyokimya', name: 'Total Protein', fullName: 'Total Protein',
    unit: 'g/dL',
    refRange: {
      'Köpek': '5.2–8.2', 'Kedi': '5.7–8.9', 'At': '5.7–8.5',
      'Sığır': '6.7–8.6'
    },
    description: 'Albumin + globülinler toplamı. Protein metabolizması ve karaciğer fonksiyonu göstergesi.',
    high: 'Dehidrasyon, hiperglobulinemi (inflamasyon, neoplazi, infeksiyon)',
    low: 'Malnütrisyon, hepatik yetmezlik, GI kayıp (protein kaybettiren enteropati), renal kayıp (nefropati)',
    clinical: 'Albumin/globülin oranı ve albumin ayrı değerlendirilmelidir. Düşük albumin (<2.0 g/dL) ödem, asit riski.'
  },
  {
    id: 'lab13', category: 'Biyokimya', name: 'Albumin', fullName: 'Albumin',
    unit: 'g/dL',
    refRange: {
      'Köpek': '2.3–3.9', 'Kedi': '2.1–3.3', 'At': '2.7–4.1'
    },
    description: 'Karaciğer yapımı en önemli plazma proteini. Onkotik basıncı düzenler.',
    high: 'Dehidrasyon (rölatif)',
    low: 'Karaciğer yetmezliği, protein kaybettiren nefropati/enteropati, malnütrisyon, kronik inflamasyon',
    clinical: '<2.0 g/dL: Ödem, asit, kavitadaki sıvı riski. Onkotik baskı düşer.'
  },
  {
    id: 'lab14', category: 'Biyokimya', name: 'Fosfor', fullName: 'Serum Fosforu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '2.5–6.8', 'Kedi': '2.4–8.2', 'At': '1.8–4.5',
      'Sığır': '5.6–6.5'
    },
    description: 'Kemik metabolizması ve renal fonksiyonla ilgili mineral.',
    high: 'Hiperfosfatemi: Böbrek yetmezliği, hipoparatiroidizm, vitamin D toksisitesi',
    low: 'Hipofosfatemi: Beslenme yetersizliği, hiperparatiroidizm, malabsorbsiyon, iyileşme dönemi',
    clinical: 'KBH\'da yüksek fosfor kalsiyum × fosfor çarpımı ile renal mineralizasyona yol açar. Fosfat kısıtlayıcı diyet kritik.'
  },

  // --- İdrar ---
  {
    id: 'lab15', category: 'İdrar Analizi', name: 'İdrar Özgül Ağırlığı', fullName: 'Urine Specific Gravity (USG)',
    unit: '',
    refRange: {
      'Köpek': '>1.030 (konsantre)', 'Kedi': '>1.035 (konsantre)',
      'Değerlendirme': '1.001–1.007 hipostenürik; 1.008–1.012 izosthenürik'
    },
    description: 'İdrardaki çözünmüş madde konsantrasyonunu gösterir. Böbrek konsantrasyon yeteneğinin göstergesi.',
    high: 'Dehidrasyon, diyabetes mellitus (glikozüri)',
    low: 'Böbrek yetmezliği, diyabetes insipidus, hiperadrenokortisizm, aşırı su içimi',
    clinical: 'İdrar özgül ağırlığı serum kreatinin ile birlikte yorumlanmalıdır. PU/PD\'de izostenüri → böbrek sorununu düşündürür.'
  },
  {
    id: 'lab16', category: 'Biyokimya', name: 'T4 (Total)', fullName: 'Tiroksin – Total T4',
    unit: 'µg/dL',
    refRange: {
      'Köpek': '1.0–4.0', 'Kedi': '0.8–4.0',
      'Not': 'Geriatrik köpeklerde düşme normaldir'
    },
    description: 'Tiroid bezi tarafından salgılanan iyotlu hormon. Metabolizma regülasyonu.',
    high: 'Hipertiroidizm (özellikle kedi), tiroid tümörü. DM, nefropati ile birlikte olabilir.',
    low: 'Hipotiroidizm (köpek – çoğunlukla idiyopatik). Non-tiroid illness sendromu (hastalık baskılaması).',
    clinical: 'Kedide hipertiroidizm en sık endokrin hastalık. Köpekte hipotiroidizm yaygın. cTSH ile birlikte yorumlanmalı.'
  },
  {
    id: 'lab17', category: 'Biyokimya', name: 'Lipaz', fullName: 'Pankreas Spesifik Lipaz (PLI)',
    unit: 'µg/L (Spec cPL/fPL)',
    refRange: {
      'Köpek (Spec cPL)': '<200 normal; 200–400 şüpheli; >400 pankreatit',
      'Kedi (Spec fPL)': '<3.5 normal; 3.5–5.3 şüpheli; >5.3 pankreatit'
    },
    description: 'Pankreastan salgılanan yağ sindirimi enzimi. Pankreatit tanısında altın standart.',
    high: 'Pankreatit, pankreas neoplazmı, idiyopatik (yüksek yağlı diyet sonrası)',
    low: 'Klinik önemi yok',
    clinical: 'Spec cPL (SNAP cPL) köpekte en sensitif pankreatit göstergesi. USG ile birlikte değerlendirilmeli.'
  },

  // --- Elektrolitler ---
  {
    id: 'lab18', category: 'Elektrolitler', name: 'Sodyum (Na+)', fullName: 'Serum Sodyumu',
    unit: 'mEq/L',
    refRange: {
      'Köpek': '141–152', 'Kedi': '150–165', 'At': '132–146',
      'Sığır': '132–152'
    },
    description: 'Temel ekstrasellüler katyon. Sıvı dengesi ve osmolalite düzenlemesi.',
    high: 'Hipernatremi: Dehidrasyon, diyabetes insipidus, aşırı tuz alımı',
    low: 'Hiponatremi: Addison hastalığı, kardiyak yetmezlik, aşırı sıvı, uygunsuz ADH',
    clinical: 'Na/K oranı <27 → hipoadrenokortisizm (Addison) düşündürür.'
  },
  {
    id: 'lab19', category: 'Elektrolitler', name: 'Potasyum (K+)', fullName: 'Serum Potasyumu',
    unit: 'mEq/L',
    refRange: {
      'Köpek': '3.9–5.1', 'Kedi': '3.5–5.8', 'At': '2.4–4.7'
    },
    description: 'Temel intrasellüler katyon. Kardiyak iletim ve nöromüsküler fonksiyon.',
    high: 'Hiperkalemi: Üriner tıkanma (özellikle erkek kedi!), Addison, asidoz, ACE inhibitör',
    low: 'Hipokalemi: Anoreksiya, kusma-ishal, diüretik, insulin, alkaloz. Kasda güçsüzlük.',
    clinical: '⚠️ >7.0 mEq/L kardiyak arrest riski – EKG izlemi! Erkek kedilerde üriner tıkanmada hiperkalemi acil!'
  },
  {
    id: 'lab20', category: 'Elektrolitler', name: 'Kalsiyum (Ca)', fullName: 'Total Serum Kalsiyumu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '9.0–11.3', 'Kedi': '8.0–11.8', 'At': '11.2–13.4',
      'Sığır': '8.0–10.0'
    },
    description: 'İyonize ve proteine bağlı kalsiyum toplamı. Albümin düzeyiyle düzeltilmeli.',
    high: 'Hiperkalsemi: Lenfoma (köpek), hiperparatiroidizm, D vitamini toksisitesi, granülomatöz hastalık',
    low: 'Hipokalsemi: Eklampsi (emziren dişi!), hipoparatiroidizm, D vitamini eksikliği, malabsorbsiyon',
    clinical: 'Düzeltilmiş Ca = Ölçülen Ca – Albumin (g/dL) + 3.5. İyonize kalsiyum daha doğru.'
  }
];
