/* ===================================================
   VetAssist Pro v2.0 – Lab Parameters Database
   Includes numericRange & critical limits for Analyzer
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
    numericRange: {
      'Köpek': [5.5, 8.5], 'Kedi': [5.0, 10.0], 'At': [6.8, 12.9], 'Sığır': [5.0, 10.0]
    },
    critical: { low: 3.0, high: 14.0 },
    description: 'Birim hacimdeki kırmızı kan hücresi sayısı. Oksijen taşıma kapasitesini yansıtır.',
    high: 'Polisitemi (dehidrasyon, eritrositoz, kardiyopulmoner hastalık)',
    low: 'Anemi (kan kaybı, hemoliz, kemik iliği baskılanması)',
    clinical: 'HGB ve HCT ile birlikte anemi tipini sınıflandırmada kullanılır.'
  },
  {
    id: 'lab2', category: 'Hematoloji', name: 'WBC', fullName: 'Lökosit Sayısı',
    unit: '×10³/µL',
    refRange: {
      'Köpek': '6.0–17.0', 'Kedi': '5.5–19.5', 'At': '5.5–12.5', 'Sığır': '4.0–12.0'
    },
    numericRange: {
      'Köpek': [6.0, 17.0], 'Kedi': [5.5, 19.5], 'At': [5.5, 12.5], 'Sığır': [4.0, 12.0]
    },
    critical: { low: 2.5, high: 35.0 },
    description: 'Toplam beyaz kan hücresi. Bağışıklık yanıtını ve inflamasyon/enfeksiyonu yansıtır.',
    high: 'Lökositoz: Bakteriyel enfeksiyon, stres, kortikosteroid, lösemi, inflamasyon',
    low: 'Lökopeni: Viral enfeksiyon (parvovirus, FeLV), kemik iliği baskılanması, septik şok',
    clinical: 'Diferansiyel sayım ile birlikte değerlendirilmelidir.'
  },
  {
    id: 'lab3', category: 'Hematoloji', name: 'HGB', fullName: 'Hemoglobin',
    unit: 'g/dL',
    refRange: {
      'Köpek': '12.0–18.0', 'Kedi': '8.0–15.0', 'At': '11.0–19.0', 'Sığır': '8.0–15.0'
    },
    numericRange: {
      'Köpek': [12.0, 18.0], 'Kedi': [8.0, 15.0], 'At': [11.0, 19.0], 'Sığır': [8.0, 15.0]
    },
    critical: { low: 6.5, high: 22.0 },
    description: 'Eritrositlerde oksijen taşıyan protein. Anemi ve polisitemi tanısında kritik.',
    high: 'Polisitemi, dehidrasyon',
    low: 'Anemi: hemolitik, aplastik, demir eksikliği, kronik hastalık anemisi',
    clinical: 'Transfüzyon eşiği klinik duruma göre köpekte genelde 7 g/dL, kedide 6 g/dL.'
  },
  {
    id: 'lab4', category: 'Hematoloji', name: 'HCT', fullName: 'Hematokrit (PCV)',
    unit: '%',
    refRange: {
      'Köpek': '37–55', 'Kedi': '24–45', 'At': '32–53', 'Sığır': '24–46'
    },
    numericRange: {
      'Köpek': [37, 55], 'Kedi': [24, 45], 'At': [32, 53], 'Sığır': [24, 46]
    },
    critical: { low: 20, high: 65 },
    description: 'Kan hacminin yüzde kaçının eritrositlerden oluştuğunu gösterir.',
    high: 'Polisitemi, dehidrasyon, dalak kasılması',
    low: 'Anemi (tüm tipler)',
    clinical: 'PCV <20% ciddi anemi göstergesidir; transfüzyon ihtiyacı değerlendirilmelidir.'
  },
  {
    id: 'lab5', category: 'Hematoloji', name: 'PLT', fullName: 'Trombosit Sayısı',
    unit: '×10³/µL',
    refRange: {
      'Köpek': '175–500', 'Kedi': '175–600', 'At': '100–350', 'Sığır': '100–800'
    },
    numericRange: {
      'Köpek': [175, 500], 'Kedi': [175, 600], 'At': [100, 350], 'Sığır': [100, 800]
    },
    critical: { low: 50, high: 900 },
    description: 'Kanama kontrolünde görevli kan pulcukları. Hemostaz için kritik.',
    high: 'Reaktif trombositoz, inflamasyon, demir eksikliği',
    low: 'Trombositopeni: IMTP, Ehrlichia, parvovirus, DIC',
    clinical: '<50×10³ kanama riski, <20×10³ spontan kanama riski.'
  },
  {
    id: 'lab6', category: 'Hematoloji', name: 'MCV', fullName: 'Ortalama Eritrosit Hacmi',
    unit: 'fL',
    refRange: {
      'Köpek': '60–77', 'Kedi': '39–55', 'At': '37–59', 'Sığır': '40–60'
    },
    numericRange: {
      'Köpek': [60, 77], 'Kedi': [39, 55], 'At': [37, 59], 'Sığır': [40, 60]
    },
    description: 'Ortalama eritrosit boyutunu gösterir. Anemi sınıflandırmasında önemli.',
    high: 'Makrositoz: Rejeneratif anemi, B12/folat eksikliği, FeLV',
    low: 'Mikrositoz: Demir eksikliği, portosistemik şant',
    clinical: 'MCHC ile birlikte anemi morfolojisini belirler.'
  },

  // --- Biyokimya ---
  {
    id: 'lab7', category: 'Biyokimya', name: 'ALT', fullName: 'Alanin Aminotransferaz',
    unit: 'U/L',
    refRange: {
      'Köpek': '10–100', 'Kedi': '12–130', 'At': '3–23'
    },
    numericRange: {
      'Köpek': [10, 100], 'Kedi': [12, 130], 'At': [3, 23]
    },
    critical: { high: 500 },
    description: 'Karaciğer spesifik enzim (köpek ve kedi). Hepatosit hasarının göstergesi.',
    high: 'Hepatit, hepatik lipidoz, hepatotoksisite, safra yolu hastalığı',
    low: 'Klinik önemi yok',
    clinical: '>3-5× artış anlamlı hepatoselüler hasar düşündürür.'
  },
  {
    id: 'lab8', category: 'Biyokimya', name: 'ALP', fullName: 'Alkalen Fosfataz',
    unit: 'U/L',
    refRange: {
      'Köpek': '23–212', 'Kedi': '14–111', 'At': '143–395'
    },
    numericRange: {
      'Köpek': [23, 212], 'Kedi': [14, 111], 'At': [143, 395]
    },
    critical: { high: 800 },
    description: 'Kolestaz, kemik ve (köpekte) steroid indüklenebilir izoenzim.',
    high: 'Kolestaz, Cushing (köpek), hepatik lipidoz (kedi), kemik büyümesi',
    low: 'Klinik önemi yok',
    clinical: 'Kedide ALP yüksekliği daima klinik olarak anlamlıdır.'
  },
  {
    id: 'lab9', category: 'Biyokimya', name: 'BUN', fullName: 'Kan Üre Azotu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '7–27', 'Kedi': '16–36', 'At': '10–24', 'Sığır': '10–26'
    },
    numericRange: {
      'Köpek': [7, 27], 'Kedi': [16, 36], 'At': [10, 24], 'Sığır': [10, 26]
    },
    critical: { high: 100 },
    description: 'Protein metabolizması ürünü. Renal atılımla düzenlenir.',
    high: 'Prerenal/renal/postrenal azotemi, GI kanama, yüksek protein diyeti',
    low: 'Hepatik yetmezlik, düşük protein diyeti, aşırı sıvı',
    clinical: 'BUN/Kreatinin >20:1 prerenal eğilimi destekler.'
  },
  {
    id: 'lab10', category: 'Biyokimya', name: 'Kreatinin', fullName: 'Kreatinin',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '0.5–1.5', 'Kedi': '0.6–2.4', 'At': '0.9–1.9', 'Sığır': '1.0–2.0'
    },
    numericRange: {
      'Köpek': [0.5, 1.5], 'Kedi': [0.6, 2.4], 'At': [0.9, 1.9], 'Sığır': [1.0, 2.0]
    },
    critical: { high: 5.0 },
    description: 'Kas kitlesiyle ilişkili metabolit. GFR göstergesi.',
    high: 'Böbrek yetmezliği (prerenal/renal/postrenal), dehidrasyon',
    low: 'Kaheksi, düşük kas kitlesi',
    clinical: 'IRIS 2023 KBH evrelemesinde temel parametredir.'
  },
  {
    id: 'lab11', category: 'Biyokimya', name: 'Glukoz', fullName: 'Kan Glukozu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '70–138', 'Kedi': '74–159', 'At': '60–100', 'Sığır': '45–75'
    },
    numericRange: {
      'Köpek': [70, 138], 'Kedi': [74, 159], 'At': [60, 100], 'Sığır': [45, 75]
    },
    critical: { low: 50, high: 350 },
    description: 'Enerji metabolizmasının temel göstergesi.',
    high: 'Diyabetes mellitus, stres (kedi), steroid, Cushing',
    low: 'Hipoglisemi: sepsis, insülinoma, neonatal, ksilitol',
    clinical: '<50 mg/dL ACİL müdahale gerektirir.'
  },
  {
    id: 'lab12', category: 'Biyokimya', name: 'Total Protein', fullName: 'Total Protein',
    unit: 'g/dL',
    refRange: {
      'Köpek': '5.2–8.2', 'Kedi': '5.7–8.9', 'At': '5.7–8.5', 'Sığır': '6.7–8.6'
    },
    numericRange: {
      'Köpek': [5.2, 8.2], 'Kedi': [5.7, 8.9], 'At': [5.7, 8.5], 'Sığır': [6.7, 8.6]
    },
    critical: { low: 3.5, high: 11.0 },
    description: 'Albümin + globülinler toplamı.',
    high: 'Dehidrasyon, hiperglobulinemi (FIP, enfeksiyon, neoplazi)',
    low: 'Malnütrisyon, hepatik yetmezlik, PLE/PLN',
    clinical: 'Albümin/Globülin oranı ile birlikte değerlendirilmelidir.'
  },
  {
    id: 'lab13', category: 'Biyokimya', name: 'Albumin', fullName: 'Albumin',
    unit: 'g/dL',
    refRange: {
      'Köpek': '2.3–3.9', 'Kedi': '2.1–3.3', 'At': '2.7–4.1'
    },
    numericRange: {
      'Köpek': [2.3, 3.9], 'Kedi': [2.1, 3.3], 'At': [2.7, 4.1]
    },
    critical: { low: 1.8 },
    description: 'Karaciğerde sentezlenen temel onkotik protein.',
    high: 'Dehidrasyon (rölatif)',
    low: 'Karaciğer yetmezliği, PLN/PLE, şiddetli inflamasyon',
    clinical: '<2.0 g/dL ödem ve efüzyon riski.'
  },
  {
    id: 'lab14', category: 'Biyokimya', name: 'Fosfor', fullName: 'Serum Fosforu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '2.5–6.8', 'Kedi': '2.4–8.2', 'At': '1.8–4.5', 'Sığır': '5.6–6.5'
    },
    numericRange: {
      'Köpek': [2.5, 6.8], 'Kedi': [2.4, 8.2], 'At': [1.8, 4.5], 'Sığır': [5.6, 6.5]
    },
    critical: { high: 10.0 },
    description: 'Kemik metabolizması ve renal fonksiyonla ilişkili mineral.',
    high: 'Böbrek yetmezliği, D vitamini toksisitesi',
    low: 'Malnütrisyon, hiperparatiroidizm, refeeding sendromu',
    clinical: 'KBH\'da fosfat kontrolü yaşam süresini doğrudan etkiler.'
  },

  // --- İdrar ---
  {
    id: 'lab15', category: 'İdrar Analizi', name: 'İdrar Özgül Ağırlığı', fullName: 'Urine Specific Gravity (USG)',
    unit: '',
    refRange: {
      'Köpek': '>1.030 (konsantre)', 'Kedi': '>1.035 (konsantre)',
      'Değerlendirme': '1.001–1.007 hipostenürik; 1.008–1.012 izostenürik'
    },
    numericRange: {
      'Köpek': [1.030, 1.055], 'Kedi': [1.035, 1.060]
    },
    description: 'Böbrek konsantrasyon yeteneğinin göstergesi.',
    high: 'Dehidrasyon, glikozüri',
    low: 'KBH, Cushing, diyabetes insipidus',
    clinical: 'Azotemi ile izostenüri birlikteliği renal yetmezliği gösterir.'
  },
  {
    id: 'lab16', category: 'Biyokimya', name: 'T4 (Total)', fullName: 'Tiroksin – Total T4',
    unit: 'µg/dL',
    refRange: {
      'Köpek': '1.0–4.0', 'Kedi': '0.8–4.0',
      'Not': 'Geriatrik köpeklerde alt sınırda olabilir'
    },
    numericRange: {
      'Köpek': [1.0, 4.0], 'Kedi': [0.8, 4.0]
    },
    description: 'Tiroid bezi hormonu.',
    high: 'Hipertiroidizm (kedi)',
    low: 'Hipotiroidizm (köpek), ötiroid hasta sendromu',
    clinical: 'Kedide hipertiroidizm taramasında birincil testtir.'
  },
  {
    id: 'lab17', category: 'Biyokimya', name: 'Lipaz', fullName: 'Pankreas Spesifik Lipaz (PLI)',
    unit: 'µg/L (Spec cPL/fPL)',
    refRange: {
      'Köpek (Spec cPL)': '<200 normal; 200–400 şüpheli; >400 pankreatit',
      'Kedi (Spec fPL)': '<3.5 normal; 3.5–5.3 şüpheli; >5.3 pankreatit'
    },
    numericRange: {
      'Köpek': [0, 200], 'Kedi': [0, 3.5]
    },
    description: 'Pankreatit tanısında en spesifik biyomarker.',
    high: 'Akut veya kronik pankreatit',
    low: 'Klinik önemi yok',
    clinical: 'Abdominal USG ile birlikte yorumlanmalıdır.'
  },

  // --- Elektrolitler ---
  {
    id: 'lab18', category: 'Elektrolitler', name: 'Sodyum (Na+)', fullName: 'Serum Sodyumu',
    unit: 'mEq/L',
    refRange: {
      'Köpek': '141–152', 'Kedi': '150–165', 'At': '132–146', 'Sığır': '132–152'
    },
    numericRange: {
      'Köpek': [141, 152], 'Kedi': [150, 165], 'At': [132, 146], 'Sığır': [132, 152]
    },
    critical: { low: 125, high: 175 },
    description: 'Temel ekstrasellüler katyon.',
    high: 'Hipernatremi: Dehidrasyon, diyabetes insipidus, tuz toksisitesi',
    low: 'Hiponatremi: Addison, sıvı kaybı, kalp yetmezliği',
    clinical: 'Na/K oranı <27 hipoadrenokortisizm (Addison) şüphesi yaratır.'
  },
  {
    id: 'lab19', category: 'Elektrolitler', name: 'Potasyum (K+)', fullName: 'Serum Potasyumu',
    unit: 'mEq/L',
    refRange: {
      'Köpek': '3.9–5.1', 'Kedi': '3.5–5.8', 'At': '2.4–4.7'
    },
    numericRange: {
      'Köpek': [3.9, 5.1], 'Kedi': [3.5, 5.8], 'At': [2.4, 4.7]
    },
    critical: { low: 2.8, high: 6.5 },
    description: 'Kardiyak iletim ve nöromüsküler fonksiyon için kritik intrasellüler katyon.',
    high: 'Hiperkalemi: Üretral tıkanıklık (kedi), Addison, asidoz',
    low: 'Hipokalemi: Kusma/ishal, diüretik, anoreksi, ventrofleksiyon (kedi)',
    clinical: '>6.5 mEq/L acil EKG ve kardiyoprotektif tedavi gerektirir!'
  },
  {
    id: 'lab20', category: 'Elektrolitler', name: 'Kalsiyum (Ca)', fullName: 'Total Serum Kalsiyumu',
    unit: 'mg/dL',
    refRange: {
      'Köpek': '9.0–11.3', 'Kedi': '8.0–11.8', 'At': '11.2–13.4', 'Sığır': '8.0–10.0'
    },
    numericRange: {
      'Köpek': [9.0, 11.3], 'Kedi': [8.0, 11.8], 'At': [11.2, 13.4], 'Sığır': [8.0, 10.0]
    },
    critical: { low: 6.5, high: 14.0 },
    description: 'Total serum kalsiyumu.',
    high: 'Hiperkalsemi: Lenfoma, hiperparatiroidizm, D vitamini toksisitesi',
    low: 'Hipokalsemi: Eklampsi, süt humması (sığır), hipoparatiroidizm',
    clinical: 'Düzeltilmiş Ca = Ölçülen Ca − Albümin + 3.5.'
  }
];
