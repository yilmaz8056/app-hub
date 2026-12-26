(function (root) {
  'use strict';

  const MOCK_DEALS = [
    {
      id: 1,
      title: 'Wefood Glutensiz Un Karışımı',
      discount: '%40 İndirim',
      market: 'A101',
      badge: 'Flaş Fırsat',
      code: 'GLUTEN40',
      expiresHours: 14,
      isPro: false,
      icon: 'ph-storefront',
      color: '#0D7A5F',
      note: 'Tüm A101 Kapıda ve seçili şubelerde 500g ve 1kg paketlerde geçerlidir.'
    },
    {
      id: 2,
      title: 'Schär Maestro Ekmek Serisi',
      discount: '1 Alana 1 Bedava',
      market: 'Migros',
      badge: 'Stok Sınırlı',
      code: 'SCHAR2X',
      expiresHours: 28,
      isPro: true,
      icon: 'ph-shopping-cart',
      color: '#D97706',
      note: 'Money Club kart ile Migros Sanal Market ve 5M şubelerinde.'
    },
    {
      id: 3,
      title: 'Karabuğday Patlağı (Tuzsuz)',
      discount: '24,90 ₺',
      market: 'BİM',
      badge: 'Yeni Stok',
      code: 'MAGAZADA',
      expiresHours: 72,
      isPro: false,
      icon: 'ph-tag',
      color: '#2563EB',
      note: 'Aktüel rafında glutensiz köşesinde yer alıyor.'
    },
    {
      id: 4,
      title: 'Barilla Glutensiz Makarna (3\'lü)',
      discount: '%35 İndirim',
      market: 'CarrefourSA',
      badge: 'Sepet Fırsatı',
      code: 'PASTA35',
      expiresHours: 36,
      isPro: true,
      icon: 'ph-bag',
      color: '#7C3AED',
      note: 'Spagetti, Penne ve Fusilli çeşitlerinde kombine kampanya.'
    },
    {
      id: 5,
      title: 'Eti Pronot Glutensiz Atıştırmalık',
      discount: '%25 İndirim',
      market: 'Getir',
      badge: 'Hızlı Teslimat',
      code: 'PRONOT25',
      expiresHours: 9,
      isPro: false,
      icon: 'ph-lightning',
      color: '#059669',
      note: 'Bisküvi, kurabiye ve kraker paketlerinde minimum sepetsiz.'
    },
    {
      id: 6,
      title: 'Guru Moda Çölyak Menü Kuponu',
      discount: '%20 İndirim',
      market: 'Guru Moda',
      badge: 'Pro Kupon',
      code: 'GSIFIR20',
      expiresHours: 120,
      isPro: true,
      icon: 'ph-fork-knife',
      color: '#DB2777',
      note: 'Kadıköy Moda şubesinde %100 glutensiz pizza ve tatlılarda geçerli.'
    }
  ];

  const MOCK_PRODUCTS = [
    // === SAFE (Certified / Naturally GF) ===
    { id: 1, name: 'Mix B Ekmeklik Glutensiz Un', brand: 'Schär', category: 'un', status: 'safe', barcode: '8008698001234', certification: 'Çapraz Başak Sertifikalı (<20 ppm)', ingredients: 'Mısır nişastası, pirinç unu, bitkisel lif (psyllium, bambu), tam pirinç unu, mercimek unu, dekstroz, kıvam artırıcı: hidroksipropil metilselüloz, tuz.', allergens: [], description: 'Ekmek, poğaça ve pide yapımı için yüksek kabarma performanslı glutensiz un karışımı.' },
    { id: 2, name: 'Glutensiz Spagetti', brand: 'Barilla', category: 'makarna', status: 'safe', barcode: '8076802085738', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Beyaz mısır unu (%60), sarı mısır unu (%29,5), pirinç unu (%10), su, emülgatör: yağ asitlerinin mono ve digliseritleri.', allergens: [], description: 'Klasik al dente dokusunu koruyan mısır ve pirinç bazlı spagetti.' },
    { id: 3, name: 'Glutensiz Penne Rigate', brand: 'Barilla', category: 'makarna', status: 'safe', barcode: '8076802085745', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Beyaz mısır unu, sarı mısır unu, pirinç unu, su, emülgatör (E471).', allergens: [], description: 'Sosları iyi tutan, dağılmayan glutensiz kalem makarna.' },
    { id: 4, name: 'Glutensiz Sade Bisküvi', brand: 'Eti Pronot', category: 'atıştırmalık', status: 'safe', barcode: '8690526090012', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Pirinç unu, şeker, bitkisel yağ, mısır nişastası, yumurta, kabartma tozu, tuz, doğal vanilya aroması.', allergens: ['yumurta'], description: 'Türkiye\'de üretilen, çay saatlerinin klasik çölyak dostu bisküvisi.' },
    { id: 5, name: 'Glutensiz Bebek Bisküvisi', brand: 'Eti Pronot', category: 'atıştırmalık', status: 'safe', barcode: '8690526090029', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Pirinç unu, mısır unu, elma suyu konsantresi, süt, tereyağı, mineraller, vitaminler.', allergens: ['laktoz'], description: 'Katkısız, vitamin takviyeli glutensiz bebek ve çocuk bisküvisi.' },
    { id: 6, name: 'Glutensiz Kakaolu Kurabiye', brand: 'Eti Pronot', category: 'tatlı', status: 'safe', barcode: '8690526090036', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Pirinç unu, şeker, kakao (%8), mısır nişastası, bitkisel yağ, yumurta, sodyum bikarbonat.', allergens: ['yumurta'], description: 'Çölyaklıların favorisi, kıtır kakaolu kurabiye.' },
    { id: 7, name: 'Salted Kraker', brand: 'Schär', category: 'atıştırmalık', status: 'safe', barcode: '8008698002222', certification: 'Çapraz Başak Sertifikalı (<20 ppm)', ingredients: 'Mısır nişastası, mısır unu, bitkisel margarin, maltodekstrin, pirinç şurubu, modifiye tapyoka nişastası, soya unu, tuz (%2), maya.', allergens: ['soya'], description: 'Çıtır ve tuzlu, ara öğünler için ideal glutensiz kraker.' },
    { id: 8, name: 'Maestro Classic Dilimli Ekmek', brand: 'Schär', category: 'ekmek', status: 'safe', barcode: '8008698003333', certification: 'Çapraz Başak Sertifikalı (<20 ppm)', ingredients: 'Su, mısır nişastası, pirinç unu, bitkisel lif (psyllium, narenciye), kıvam artırıcı (E464), ayçiçek yağı, maya, tuz.', allergens: [], description: 'Taze ve yumuşak dokulu hazır dilimlenmiş glutensiz ekmek.' },
    { id: 9, name: 'Glutensiz Grissini', brand: 'Schär', category: 'atıştırmalık', status: 'safe', barcode: '8008698003340', certification: 'Çapraz Başak Sertifikalı (<20 ppm)', ingredients: 'Patates nişastası, pirinç unu, mısır unu, zeytinyağı, maya, tuz, biberiye.', allergens: [], description: 'Çorba ve kahvaltılıkların yanına çıtır İtalyan grissini.' },
    { id: 10, name: 'Çikolata Parçacıklı Kurabiye', brand: 'Schär', category: 'tatlı', status: 'safe', barcode: '8008698004444', certification: 'Çapraz Başak Sertifikalı (<20 ppm)', ingredients: 'Mısır nişastası, şeker, bitter çikolata (%14), bitkisel yağ, pirinç unu, yumurta, kakao tozu.', allergens: ['yumurta', 'soya'], description: 'Bitter damla çikolatalı, koruyucusuz glutensiz kurabiye.' },
    { id: 11, name: 'Glutensiz Pizza Tabanı', brand: 'Schär', category: 'hazır_ürün', status: 'safe', barcode: '8008698005555', certification: 'Çapraz Başak Sertifikalı (<20 ppm)', ingredients: 'Su, pirinç unu, mısır nişastası, patates nişastası, bitkisel lif, maya, zeytinyağı, tuz.', allergens: [], description: '10 dakikada fırında hazır, ince kenarlı 2\'li pizza tabanı.' },
    { id: 12, name: 'Glutensiz Lavaş', brand: 'Feel Free', category: 'ekmek', status: 'safe', barcode: '8691234567890', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Pirinç unu, mısır nişastası, tapyoka nişastası, psyllium, zeytinyağı, su, tuz.', allergens: [], description: 'Dürüm ve quesadilla için kırılmayan esnek glutensiz lavaş.' },
    { id: 13, name: 'Glutensiz Hamburger Ekmeği', brand: 'Feel Free', category: 'ekmek', status: 'safe', barcode: '8691234567897', certification: 'Glutensiz Sertifikalı (<20 ppm)', ingredients: 'Mısır nişastası, pirinç unu, su, maya, susam, zeytinyağı, ksantan gam (E415).', allergens: ['kuruyemis'], description: 'Susamlı, yumuşacık hamburger ve sandviç ekmeği.' },
    { id: 14, name: 'Glutensiz Yulaf Ezmesi', brand: 'Wefood', category: 'kahvaltılık', status: 'safe', barcode: '8681863001015', certification: 'Çölyak Dostu Glutensiz Yulaf (<20 ppm)', ingredients: '%100 Glutensiz yulaf ezmesi (kontaminasyonsuz özel hat üretimi).', allergens: ['yulaf'], description: 'Ayrı tarım ve üretim hattında hazırlanmış sertifikalı yulaf ezmesi.' },
    { id: 15, name: 'Organik Karabuğday Unu', brand: 'Wefood', category: 'un', status: 'safe', barcode: '8681863001022', certification: 'Doğal Glutensiz & Organik', ingredients: '%100 Organik çiğ karabuğday unu (greçka).', allergens: [], description: 'Yüksek proteinli ve düşük glisemik indeksli krep, ekmek ve kurabiye unu.' },
    { id: 16, name: 'Beyaz Kinoa', brand: 'Wefood', category: 'tahıl', status: 'safe', barcode: '8681863001039', certification: 'Doğal Glutensiz', ingredients: '%100 Beyaz kinoa tohumu.', allergens: [], description: 'Salata ve pilavlar için tam protein kaynağı süper tahıl.' },
    { id: 17, name: 'Glutensiz Granola (Orman Meyveli)', brand: 'Züber', category: 'kahvaltılık', status: 'safe', barcode: '8690000000001', certification: 'Glutensiz Sertifikalı', ingredients: 'Glutensiz yulaf, hurma özü, badem, fındık, dondurularak kurutulmuş frambuaz ve yaban mersini.', allergens: ['yulaf', 'kuruyemis'], description: 'İlave şekersiz, rafine katkısız glutensiz kahvaltılık granola.' },
    { id: 18, name: 'Çikolatalı Fındıklı Meyve Bar', brand: 'Züber', category: 'atıştırmalık', status: 'safe', barcode: '8690000000018', certification: 'Glutensiz', ingredients: 'Hurma, fındık (%25), kakao tozu, hindiba kökü lifi.', allergens: ['kuruyemis'], description: 'Sadece 4 doğal malzemeden oluşan temiz içerikli enerji barı.' },
    { id: 19, name: 'Glutensiz Kakaolu Kek Karışımı', brand: 'Dr. Oetker', category: 'hazır_karışım', status: 'safe', barcode: '8690632000001', certification: 'Glutensiz Sertifikalı', ingredients: 'Pirinç unu, şeker, mısır nişastası, kakao tozu (%9), kabartma tozu (sodyum bikarbonat), ksantan gam (E415).', allergens: [], description: 'Evde hızlı ve kabaran glutensiz kek için hazır toz karışım.' },
    { id: 20, name: 'Glutensiz Vanilyalı Puding', brand: 'Dr. Oetker', category: 'tatlı', status: 'safe', barcode: '8690632000018', certification: 'Glutensiz', ingredients: 'Mısır nişastası, şeker, tuz, doğal vanilya aroması, renklendirici (beta karoten).', allergens: [], description: 'Süt veya bitkisel süt ile 5 dakikada hazır tatlı.' },
    { id: 21, name: 'Pirinç Noodle (Kahverengi Pirinç)', brand: 'King Soba', category: 'makarna', status: 'safe', barcode: '5031412000000', certification: 'Organik Glutensiz', ingredients: 'Organik kahverengi pirinç unu (%99), su.', allergens: [], description: 'Asya mutfağı ve wok yemekleri için 4 dakikada haşlanan noodle.' },
    { id: 22, name: 'Pirinç Unu', brand: 'Bağdat', category: 'un', status: 'safe', barcode: '8693333333333', certification: 'Doğal Glutensiz', ingredients: '%100 Pirinç unu.', allergens: [], description: 'Muhallebi, sütlaç ve glutensiz börek sosları için ince öğütülmüş.' },
    { id: 23, name: 'Fırınlanmış Mısır Unu', brand: 'Bağdat', category: 'un', status: 'safe', barcode: '8694444444444', certification: 'Doğal Glutensiz', ingredients: '%100 Mısır unu.', allergens: [], description: 'Kuymak, mıhlama ve mısır ekmeği için aromatik taş değirmen unu.' },
    { id: 24, name: 'Saf Susam Tahini', brand: 'Koska', category: 'kahvaltılık', status: 'safe', barcode: '8695555555555', certification: 'Doğal Glutensiz', ingredients: '%100 Kavrulmuş susam.', allergens: ['kuruyemis'], description: 'Katkısız, tek içerikli kahvaltılık tahin.' },
    { id: 25, name: 'Üzüm Pekmezi', brand: 'Koska', category: 'kahvaltılık', status: 'safe', barcode: '8696666666666', certification: 'Doğal Glutensiz', ingredients: '%100 Üzüm suyu konsantresi.', allergens: [], description: 'Demir açısından zengin doğal enerji kaynağı.' },
    { id: 26, name: 'Çiğ Badem Unu', brand: 'Nar', category: 'un', status: 'safe', barcode: '8697111000221', certification: 'Doğal Glutensiz', ingredients: '%100 İnce öğütülmüş kabuksuz badem.', allergens: ['kuruyemis'], description: 'Düşük karbonhidratlı kurabiye, kek ve makaron unu.' },
    { id: 27, name: 'Glutensiz Galeta (Zeytinyağlı)', brand: 'Glutensiz Ada', category: 'ekmek', status: 'safe', barcode: '8698880001112', certification: 'Çölyak Vakfı Destekli (<20 ppm)', ingredients: 'Pirinç unu, mısır nişastası, zeytinyağı, susam, çörek otu, kaya tuzu.', allergens: ['kuruyemis'], description: 'Çölyak güvenliğinde üretilmiş yerli çıtır galeta.' },
    { id: 28, name: 'Glutensiz Soya Sosu (Tamari)', brand: 'Kikkoman', category: 'sos', status: 'safe', barcode: '8715035110908', certification: 'Glutensiz Sertifikalı (Yeşil Kapak)', ingredients: 'Su, soya fasulyesi, tuz, alkol sirkesi (glutensiz).', allergens: ['soya'], description: 'Klasik soya sosunun aksine buğday içermez. Yeşil kapaklı şişeyi tercih edin.' },
    { id: 29, name: 'Domates Ketçabı', brand: 'Tat', category: 'sos', status: 'safe', barcode: '8690504001012', certification: 'Üretici Beyanı Glutensiz', ingredients: 'Domates salçası, su, şeker, sirke (üzüm), tuz, baharat özleri.', allergens: [], description: 'Klasik sofralık ketçap; üretim serisinde gluten alerjeni içermez.' },
    { id: 30, name: 'Glutensiz Nohut Cipsi', brand: 'Fellas', category: 'atıştırmalık', status: 'safe', barcode: '8681907002214', certification: 'Glutensiz', ingredients: 'Nohut unu (%45), pirinç unu, zeytinyağı, deniz tuzu, biberiye.', allergens: [], description: 'Kızartılmamış, yüksek proteinli fırınlanmış atıştırmalık.' },
    { id: 31, name: 'Glutensiz Fındık Kreması', brand: 'Patiswiss', category: 'kahvaltılık', status: 'safe', barcode: '8681425004411', certification: 'Glutensiz', ingredients: 'Fındık (%35), hurma, kakao, süt tozu, ayçiçek lesitini (E322).', allergens: ['kuruyemis', 'laktoz'], description: 'Palmiye yağsız, yoğun fındıklı glutensiz kahvaltılık krema.' },
    { id: 32, name: 'Glutensiz Kepekli Yulaf', brand: 'Natura', category: 'kahvaltılık', status: 'safe', barcode: '8698765432101', certification: 'Glutensiz Yulaf (<20 ppm)', ingredients: 'Kontamine edilmemiş glutensiz yulaf ezmesi.', allergens: ['yulaf'], description: 'Sıcak porridge ve smoothie bowl tarifleri için uygun.' },

    // === WARNING (Cross-Contamination / Verify Source) ===
    { id: 33, name: 'Klasik Tuzlu Patates Cipsi', brand: 'Lay\'s', category: 'atıştırmalık', status: 'warning', barcode: '8697777777777', certification: null, ingredients: 'Patates, bitkisel yağ, tuz. (Eser miktarda gluten/buğday içerebilir.)', allergens: [], description: 'Ana içerikte gluten olmasa da bazı paketlerde çapraz bulaşma uyarısı bulunur. Parti etiketini mutlaka okuyun.' },
    { id: 34, name: 'Nesquik Kakaolu Mısır Gevreği', brand: 'Nestlé', category: 'kahvaltılık', status: 'warning', barcode: '8691111111111', certification: null, ingredients: 'Tam tahıllı mısır, şeker, pirinç unu, kakao, vitaminler. Eser miktarda gluten içerebilir.', allergens: [], description: 'Türkiye\'deki bazı partiler çapraz bulaşma riski taşır. Çölyaklıların glutensiz logolu seriyi kontrol etmesi gerekir.' },
    { id: 35, name: 'Sütlü Kare Çikolata', brand: 'Ülker', category: 'tatlı', status: 'warning', barcode: '8692222222222', certification: null, ingredients: 'Şeker, tam yağlı süt tozu, kakao yağı, kakao kitlesi, soya lesitini, aroma verici. Eser miktarda gluten ve fındık içerebilir.', allergens: ['laktoz', 'soya'], description: 'Ortak üretim hatları nedeniyle eser miktarda gluten riski taşıyabilir.' },
    { id: 36, name: 'Taco Baharatlı Mısır Cipsi', brand: 'Doritos', category: 'atıştırmalık', status: 'warning', barcode: '8690624103322', certification: null, ingredients: 'Mısır, bitkisel yağ, taco çeşnisi (maltodekstrin, doğal aroma, baharat karışımı, modifiye nişasta, E621). Aynı hatta buğday işlenir.', allergens: [], description: 'Baharat çeşnisindeki modifiye nişasta ve ortak üretim hattı çölyak açısından risklidir.' },
    { id: 37, name: 'Altın Ayıcık Yumuşak Şeker', brand: 'Haribo', category: 'tatlı', status: 'warning', barcode: '8691216011124', certification: null, ingredients: 'Glikoz şurubu, şeker, jelatin, dekstroz, sitrik asit (E330). Eser miktarda buğday ve süt içerebilir.', allergens: [], description: 'Glikoz şurubu ve eser miktarda buğday uyarısı nedeniyle ambalaj bazlı kontrol önerilir.' },
    { id: 38, name: 'Klasik Meyveli Dondurma', brand: 'Algida', category: 'tatlı', status: 'warning', barcode: '8690637882211', certification: null, ingredients: 'Su, şeker, glikoz şurubu, süt tozu, doğal aroma, stabilizatör. Eser miktarda gluten içerebilir.', allergens: ['laktoz'], description: 'Aynı tesiste külahlı ürünler üretildiğinden çapraz bulaşma riski olabilir.' },

    // === DANGER (Contains Definite Gluten) ===
    { id: 39, name: 'Klasik Soya Sosu (Kırmızı Kapak)', brand: 'Kikkoman', category: 'sos', status: 'danger', barcode: '8715035110106', certification: null, ingredients: 'Su, soya fasulyesi, buğday, tuz.', allergens: ['soya'], description: 'Fermentasyon sürecinde buğday kullanılır! Çölyaklılar yeşil kapaklı Glutensiz Tamari tercih etmelidir.' },
    { id: 40, name: 'Pötibör Bisküvi', brand: 'Ülker', category: 'atıştırmalık', status: 'danger', barcode: '8690504012345', certification: null, ingredients: 'Buğday unu, şeker, bitkisel yağ, invert şeker şurubu, yağsız süt tozu, kabartıcılar, arpa maltı ekstraktı.', allergens: ['laktoz'], description: 'Ana bileşeni buğday unudur ve arpa maltı ekstraktı içerir. Kesinlikle tüketilmemelidir.' },
    { id: 41, name: 'Hazır Kremalı Tavuk Çorbası', brand: 'Knorr', category: 'hazır_ürün', status: 'danger', barcode: '8690637015522', certification: null, ingredients: 'Buğday unu, mısır nişastası, peynir altı suyu tozu, iyotlu tuz, maya özütü, aroma vericiler, tavuk eti tozu.', allergens: ['laktoz'], description: 'Kıvam verici olarak buğday unu içerir. Evde pirinç unlu versiyonu güvenle yapılabilir.' },
    { id: 42, name: 'Hazır Noodle (Tavuklu)', brand: 'Indomie', category: 'makarna', status: 'danger', barcode: '8994963001122', certification: null, ingredients: 'Buğday unu, palm yağı, tapyoka nişastası, tuz, soya sosu, şeker, monosodyum glutamat (E621).', allergens: ['soya'], description: 'Hem erişte hamuru buğday unludur hem de sos paketinde soya sosu bulunur.' }
  ];

  const MOCK_PLACES = [
    // === İSTANBUL ===
    {
      id: 1, name: 'Guru Glutensiz Moda', city: 'İstanbul', district: 'Kadıköy / Moda',
      type: '100% GF', safety: 'safe', safetyScore: 99, rating: 4.9, reviewCount: 142, priceTier: '₺₺',
      lat: 40.9840, lng: 29.0250, hours: '09:00 – 22:00',
      specialties: ['Pizza', 'Ekşi Mayalı Ekmek', 'Cheesecake', 'Kahvaltı'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Selin Y.', date: '18 Ara', rating: 5, safeConfirm: true, text: 'Tamamen %100 glutensiz mutfak. Çölyaklı olarak pizza yerken sıfır endişe yaşadım!' },
        { user: 'Mert K.', date: '02 Ara', rating: 5, safeConfirm: true, text: 'San Sebastian cheesecake ve sıcak simitleri efsane. Personel çok bilgili.' }
      ]
    },
    {
      id: 2, name: 'd’Amalfi Senza Glutine', city: 'İstanbul', district: 'Kadıköy / Bağdat Cd.',
      type: '100% GF', safety: 'safe', safetyScore: 98, rating: 4.8, reviewCount: 98, priceTier: '₺₺₺',
      lat: 40.9650, lng: 29.0650, hours: '11:00 – 23:00',
      specialties: ['Taze İtalyan Makarna', 'Focaccia', 'Tiramisu', 'Napoli Pizza'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Ayşe T.', date: '14 Ara', rating: 5, safeConfirm: true, text: 'İtalya\'daki glutensiz pizzalardan farksız. Şef bizzat masaya gelip bilgi verdi.' }
      ]
    },
    {
      id: 3, name: 'Mona Mina Suadiye', city: 'İstanbul', district: 'Kadıköy / Suadiye',
      type: '100% GF', safety: 'safe', safetyScore: 100, rating: 4.9, reviewCount: 116, priceTier: '₺₺',
      lat: 40.9610, lng: 29.0830, hours: '08:30 – 21:00',
      specialties: ['Fırın Ürünleri', 'Börek', 'Baklava', 'Sandviç'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Deniz A.', date: '21 Ara', rating: 5, safeConfirm: true, text: 'Çölyaklıların kutsal mekanı! Ispanaklı börek ve fıstıklı baklava harika.' }
      ]
    },
    {
      id: 4, name: 'Tatlı Fırın Cadde', city: 'İstanbul', district: 'Kadıköy / Caddebostan',
      type: '100% GF', safety: 'safe', safetyScore: 95, rating: 4.7, reviewCount: 74, priceTier: '₺₺',
      lat: 40.9570, lng: 29.0910, hours: '09:00 – 20:30',
      specialties: ['Profiterol', 'Ekler', 'Tuzlu Kurabiye', 'Doğum Günü Pastası'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Canan B.', date: '09 Ara', rating: 5, safeConfirm: true, text: 'Doğum günü pastamızı güvenle buradan sipariş ettik.' }
      ]
    },
    {
      id: 5, name: 'Tatlı Fırın Ataköy', city: 'İstanbul', district: 'Bakırköy / Ataköy',
      type: '100% GF', safety: 'safe', safetyScore: 94, rating: 4.6, reviewCount: 63, priceTier: '₺₺',
      lat: 40.9850, lng: 28.8450, hours: '09:00 – 20:00',
      specialties: ['Yaş Pasta', 'Poğaça', 'Brownie', 'Baget Ekmek'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Burak E.', date: '11 Ara', rating: 4, safeConfirm: true, text: 'Avrupa yakasında güvenilir ender %100 glutensiz fırınlardan.' }
      ]
    },
    {
      id: 6, name: 'Glutensiz.com Etiler', city: 'İstanbul', district: 'Beşiktaş / Etiler',
      type: '100% GF', safety: 'safe', safetyScore: 99, rating: 4.9, reviewCount: 89, priceTier: '₺₺₺',
      lat: 41.0820, lng: 29.0320, hours: '09:00 – 21:00',
      specialties: ['Market + Kafe', 'Taze Mantı', 'Lahmacun', 'Börek'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Zeynep Ö.', date: '20 Ara', rating: 5, safeConfirm: true, text: 'Hem alışveriş yapıp hem sıcak glutensiz mantı yemek paha biçilemez.' }
      ]
    },
    {
      id: 7, name: 'Rolla GlutenFree', city: 'İstanbul', district: 'Kadıköy / Moda',
      type: '100% GF', safety: 'safe', safetyScore: 97, rating: 4.8, reviewCount: 81, priceTier: '₺₺',
      lat: 40.9880, lng: 29.0210, hours: '10:00 – 22:00',
      specialties: ['Artisan Ekmek', 'Kruvasan', 'Sıcak Kase', 'Smoothie'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Ece D.', date: '16 Ara', rating: 5, safeConfirm: true, text: 'Glutensiz kruvasanı çıtır çıtır, hafta sonu kahvaltısı için mükemmel.' }
      ]
    },
    {
      id: 8, name: 'Vegan Dükkan Lokanta', city: 'İstanbul', district: 'Beyoğlu / Cihangir',
      type: 'Ayrı Hazırlık', safety: 'safe', safetyScore: 86, rating: 4.6, reviewCount: 54, priceTier: '₺₺',
      lat: 41.0310, lng: 28.9810, hours: '12:00 – 21:00',
      specialties: ['Kinoa Kase', 'Zeytinyağlılar', 'Glutensiz Burger'],
      checklist: { separateFryer: true, separateOven: false, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Kaan M.', date: '05 Ara', rating: 4, safeConfirm: true, text: 'Menüde tüm alerjenler net yazıyor. Çölyak olduğunu belirtince özen gösteriyorlar.' }
      ]
    },
    {
      id: 9, name: 'Cafe Amedros', city: 'İstanbul', district: 'Fatih / Sultanahmet',
      type: 'Seçenek Sunar', safety: 'warning', safetyScore: 68, rating: 4.3, reviewCount: 47, priceTier: '₺₺',
      lat: 41.0080, lng: 28.9770, hours: '10:00 – 23:00',
      specialties: ['Izgara Çeşitleri', 'Glutensiz Makarna'],
      checklist: { separateFryer: false, separateOven: false, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Elif G.', date: '01 Ara', rating: 4, safeConfirm: false, text: 'Makarna için ayrı su kullanıyorlar ama fırın ve kızartma ortamı ortak.' }
      ]
    },
    {
      id: 10, name: 'Arch Bistro', city: 'İstanbul', district: 'Fatih / Sultanahmet',
      type: 'Seçenek Sunar', safety: 'warning', safetyScore: 72, rating: 4.5, reviewCount: 38, priceTier: '₺₺',
      lat: 41.0050, lng: 28.9760, hours: '11:00 – 23:30',
      specialties: ['Güveçler', 'Glutensiz Ekmek Servisi'],
      checklist: { separateFryer: false, separateOven: false, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Onur S.', date: '28 Kas', rating: 4, safeConfirm: false, text: 'Hassasiyeti olanlar için iyi ama ağır çölyaklılar şefe tekrar teyit etsin.' }
      ]
    },
    {
      id: 11, name: 'Suad Restaurant', city: 'İstanbul', district: 'Kadıköy / Suadiye',
      type: 'Seçenek Sunar', safety: 'warning', safetyScore: 67, rating: 4.4, reviewCount: 29, priceTier: '₺₺₺',
      lat: 40.9620, lng: 29.0800, hours: '12:00 – 23:00',
      specialties: ['Salatalar', 'Balık & Izgara'],
      checklist: { separateFryer: false, separateOven: false, certifiedFlour: false, trainedStaff: true },
      reviews: [
        { user: 'İrem N.', date: '19 Kas', rating: 4, safeConfirm: false, text: 'Izgara seçenekleri temiz ama sosları sormakta fayda var.' }
      ]
    },
    {
      id: 12, name: 'Zencefil Restaurant', city: 'İstanbul', district: 'Beyoğlu / Taksim',
      type: 'Seçenek Sunar', safety: 'warning', safetyScore: 75, rating: 4.3, reviewCount: 44, priceTier: '₺₺',
      lat: 41.0360, lng: 28.9800, hours: '12:00 – 22:00',
      specialties: ['Sebze Yemekleri', 'Karabuğday Salata'],
      checklist: { separateFryer: true, separateOven: false, certifiedFlour: false, trainedStaff: true },
      reviews: [
        { user: 'Seda P.', date: '12 Ara', rating: 4, safeConfirm: false, text: 'Doğal sebze yemekleri lezzetli; ekmek sepeti ayrı masada tutulmalı.' }
      ]
    },
    // === ANKARA ===
    {
      id: 13, name: 'Tunalı Glutensiz Fırın', city: 'Ankara', district: 'Çankaya / Tunalı',
      type: '100% GF', safety: 'safe', safetyScore: 98, rating: 4.9, reviewCount: 84, priceTier: '₺₺',
      lat: 39.9035, lng: 32.8602, hours: '08:30 – 21:00',
      specialties: ['Ankara Simidi', 'Su Böreği', 'Pide', 'Baklava'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Alper Y.', date: '19 Ara', rating: 5, safeConfirm: true, text: 'Yıllar sonra gerçek Ankara simidi yemek harika hissettirdi!' }
      ]
    },
    {
      id: 14, name: 'Çayyolu Celiac Kitchen', city: 'Ankara', district: 'Çankaya / Çayyolu',
      type: '100% GF', safety: 'safe', safetyScore: 96, rating: 4.8, reviewCount: 52, priceTier: '₺₺',
      lat: 39.8878, lng: 32.6881, hours: '10:00 – 22:00',
      specialties: ['Ev Yemekleri', 'Glutensiz Mantı', 'Lahmacun', 'Kek'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Gülşen D.', date: '10 Ara', rating: 5, safeConfirm: true, text: 'Aile ortamı, %100 güvenli üretim. Çocuklarım bayılıyor.' }
      ]
    },
    {
      id: 15, name: 'Bahçelievler Sağlıklı Kase', city: 'Ankara', district: 'Çankaya / Bahçelievler',
      type: 'Ayrı Hazırlık', safety: 'safe', safetyScore: 84, rating: 4.5, reviewCount: 39, priceTier: '₺₺',
      lat: 39.9195, lng: 32.8256, hours: '11:00 – 22:00',
      specialties: ['Kinoa Bowl', 'Tavuklu Salata', 'Şekersiz Tatlı'],
      checklist: { separateFryer: true, separateOven: false, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Emre K.', date: '03 Ara', rating: 4, safeConfirm: true, text: 'Öğle arasında hızlı ve temiz öğün için ilk tercihim.' }
      ]
    },
    // === İZMİR ===
    {
      id: 16, name: 'Alsancak Glutensiz Mutfak', city: 'İzmir', district: 'Konak / Alsancak',
      type: '100% GF', safety: 'safe', safetyScore: 99, rating: 4.9, reviewCount: 108, priceTier: '₺₺',
      lat: 38.4362, lng: 27.1432, hours: '08:30 – 21:30',
      specialties: ['Glutensiz Boyoz', 'Gevrek', 'İzmir Bomba', 'Kumru'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Pınar Ç.', date: '22 Ara', rating: 5, safeConfirm: true, text: 'Glutensiz boyoz ve İzmir bomba yapan tek yer. Kesinlikle uğrayın!' }
      ]
    },
    {
      id: 17, name: 'Bostanlı Karabuğday Kafe', city: 'İzmir', district: 'Karşıyaka / Bostanlı',
      type: '100% GF', safety: 'safe', safetyScore: 95, rating: 4.7, reviewCount: 64, priceTier: '₺₺',
      lat: 38.4561, lng: 27.0938, hours: '09:00 – 22:00',
      specialties: ['Karabuğday Krep', 'Granola', 'Glutensiz Pasta'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Cemre A.', date: '15 Ara', rating: 5, safeConfirm: true, text: 'Sahile yakın, kahvesi ve tatlıları çok taze.' }
      ]
    },
    {
      id: 18, name: 'Urla Organik Fırın', city: 'İzmir', district: 'Urla',
      type: 'Ayrı Hazırlık', safety: 'safe', safetyScore: 87, rating: 4.6, reviewCount: 41, priceTier: '₺₺',
      lat: 38.3228, lng: 26.7647, hours: '09:00 – 19:30',
      specialties: ['Ekşi Mayalı GF Ekmek', 'Zeytinli Galeta'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: false },
      reviews: [
        { user: 'Hakan V.', date: '08 Ara', rating: 4, safeConfirm: true, text: 'Ayrı taş fırın günleri var; gitmeden önce telefonla teyit etmek güzel oluyor.' }
      ]
    },
    // === ANTALYA ===
    {
      id: 19, name: 'Lara Glutensiz Bistro', city: 'Antalya', district: 'Muratpaşa / Lara',
      type: '100% GF', safety: 'safe', safetyScore: 97, rating: 4.8, reviewCount: 72, priceTier: '₺₺',
      lat: 36.8548, lng: 30.7615, hours: '09:30 – 22:30',
      specialties: ['Pizza', 'Hamburger', 'Kahvaltı Tabağı', 'Waffle'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Melis F.', date: '17 Ara', rating: 5, safeConfirm: true, text: 'Tatil boyunca her gün burada yedik. Waffle hamuru efsane!' }
      ]
    },
    {
      id: 20, name: 'Konyaaltı Fit Mutfak', city: 'Antalya', district: 'Konyaaltı',
      type: 'Seçenek Sunar', safety: 'warning', safetyScore: 76, rating: 4.4, reviewCount: 33, priceTier: '₺',
      lat: 36.8669, lng: 30.6335, hours: '10:00 – 21:00',
      specialties: ['Protein Kase', 'Izgara Somon', 'Smoothie'],
      checklist: { separateFryer: true, separateOven: false, certifiedFlour: false, trainedStaff: true },
      reviews: [
        { user: 'Tarık O.', date: '06 Ara', rating: 4, safeConfirm: false, text: 'Temiz protein kaseleri var, sos seçeneklerini sormak gerek.' }
      ]
    },
    // === BURSA ===
    {
      id: 21, name: 'Nilüfer Glutensiz Fırın', city: 'Bursa', district: 'Nilüfer / Özlüce',
      type: '100% GF', safety: 'safe', safetyScore: 96, rating: 4.8, reviewCount: 58, priceTier: '₺',
      lat: 40.2201, lng: 28.9522, hours: '08:00 – 20:30',
      specialties: ['Cantık', 'Tahinli Pide', 'Ekmek', 'Bisküvi'],
      checklist: { separateFryer: true, separateOven: true, certifiedFlour: true, trainedStaff: true },
      reviews: [
        { user: 'Derya Ş.', date: '13 Ara', rating: 5, safeConfirm: true, text: 'Glutensiz tahinli pide ve cantık bulabileceğiniz tek yer!' }
      ]
    },
    {
      id: 22, name: 'Enjoy Cafe & Bakery', city: 'İstanbul', district: 'Beyoğlu / Cihangir',
      type: 'Seçenek Sunar', safety: 'warning', safetyScore: 63, rating: 4.2, reviewCount: 31, priceTier: '₺',
      lat: 41.0380, lng: 28.9830, hours: '09:00 – 21:30',
      specialties: ['Kahvaltı', 'Salata', 'Glütensiz Kek Dilimi'],
      checklist: { separateFryer: false, separateOven: false, certifiedFlour: true, trainedStaff: false },
      reviews: [
        { user: 'Buse K.', date: '04 Ara', rating: 4, safeConfirm: false, text: 'Ayrı paketli kek seçeneği var; açık mutfakta çapraz bulaşmaya dikkat.' }
      ]
    }
  ];

  const MOCK_RECIPES = [
    {
      id: 1, name: 'Klasik Menemen', category: 'kahvaltı', prep_time: '15 dk', prep_minutes: 15, difficulty: 'Kolay',
      calories: 230, serving: 2, protein: 11, carbs: 9, fat: 16,
      tags: ['hızlı', 'düşük karbonhidrat', 'doğal gf'],
      chefTip: 'Yanında ekmek yerine ev yapımı karabuğday krep veya mısır patlağı tercih edebilirsin.',
      ingredients: [
        { amount: 3, unit: 'adet', item: 'yumurta', group: 'Protein' },
        { amount: 2, unit: 'adet', item: 'olgun domates', group: 'Sebze' },
        { amount: 2, unit: 'adet', item: 'yeşil sivri biber', group: 'Sebze' },
        { amount: 1.5, unit: 'yk', item: 'zeytinyağı', group: 'Yağ & Baharat' },
        { amount: 1, unit: 'çk', item: 'tuz & karabiber', group: 'Yağ & Baharat' }
      ],
      steps: [
        { text: 'Biberleri ince halkalar halinde doğra ve zeytinyağında orta ateşte yumuşayana kadar kavur.', timerMinutes: 4 },
        { text: 'Kabukları soyulmuş küp domatesleri ekle, suyunu hafif çekene dek pişir.', timerMinutes: 6 },
        { text: 'Yumurtaları kırıp beyazları hafifçe dağıtarak karıştır, tuz ve baharatla servis et.', timerMinutes: 3 }
      ]
    },
    {
      id: 2, name: 'Karabuğdaylı Puf Krep', category: 'kahvaltı', prep_time: '15 dk', prep_minutes: 15, difficulty: 'Kolay',
      calories: 265, serving: 2, protein: 10, carbs: 32, fat: 10,
      tags: ['kahvaltılık', 'pratik', 'lifli'],
      chefTip: 'Karabuğday isminde "buğday" geçse de gerçek bir tahıl değildir; %100 doğal glutensizdir.',
      ingredients: [
        { amount: 1, unit: 'sb', item: 'karabuğday unu', group: 'Kuru' },
        { amount: 1, unit: 'sb', item: 'süt veya badem sütü', group: 'Sıvı' },
        { amount: 1, unit: 'adet', item: 'yumurta', group: 'Protein' },
        { amount: 1, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 0.5, unit: 'çk', item: 'tuz', group: 'Baharat' }
      ],
      steps: [
        { text: 'Tüm malzemeleri pürüzsüz boza kıvamına gelene kadar çırp ve 5 dakika dinlendir.', timerMinutes: 5 },
        { text: 'Isıtılmış yapışmaz tavaya kepçeyle dök ve iki yüzünü altın rengi alana dek pişir.', timerMinutes: 3 },
        { text: 'Peynir, avokado veya tahin-pekmezle sıcak servis et.', timerMinutes: 0 }
      ]
    },
    {
      id: 3, name: 'Avokadolu Poşe Yumurta Tabağı', category: 'kahvaltı', prep_time: '12 dk', prep_minutes: 12, difficulty: 'Orta',
      calories: 320, serving: 1, protein: 13, carbs: 14, fat: 24,
      tags: ['laktozsuz', 'yüksek protein', 'hızlı'],
      chefTip: 'Poşe suyuna ekleyeceğin sirkenin elma veya üzüm sirkesi olduğundan (malt sirkesi değil) emin ol.',
      ingredients: [
        { amount: 2, unit: 'adet', item: 'yumurta', group: 'Protein' },
        { amount: 0.5, unit: 'adet', item: 'olgun avokado', group: 'Sebze' },
        { amount: 1, unit: 'dilim', item: 'glutensiz ekmek', group: 'Tahıl' },
        { amount: 1, unit: 'yk', item: 'elma sirkesi', group: 'Sos' },
        { amount: 1, unit: 'çk', item: 'pul biber & limon', group: 'Baharat' }
      ],
      steps: [
        { text: 'Küçük tencerede suyu hafif kaynama noktasına getir, elma sirkesi ekle ve kaşıkla girdap oluştur.', timerMinutes: 3 },
        { text: 'Yumurtaları girdabın ortasına bırak ve akları katılaşana kadar pişir.', timerMinutes: 3 },
        { text: 'Kızarmış glutensiz ekmek üzerine ezilmiş avokado, yumurta ve pul biber koy.', timerMinutes: 0 }
      ]
    },
    {
      id: 4, name: 'Lokanta Usulü Mercimek Çorbası', category: 'çorba', prep_time: '30 dk', prep_minutes: 30, difficulty: 'Kolay',
      calories: 190, serving: 4, protein: 10, carbs: 29, fat: 4,
      tags: ['laktozsuz', 'ekonomik', 'klasik'],
      chefTip: 'Hazır bulyon ve kıvam için buğday unu kesinlikle ekleme; patates ve havuç doğal bağlayıcıdır.',
      ingredients: [
        { amount: 1, unit: 'sb', item: 'kırmızı mercimek', group: 'Bakliyat' },
        { amount: 1, unit: 'adet', item: 'kuru soğan', group: 'Sebze' },
        { amount: 1, unit: 'adet', item: 'havuç', group: 'Sebze' },
        { amount: 1, unit: 'adet', item: 'küçük patates', group: 'Sebze' },
        { amount: 2, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 6, unit: 'sb', item: 'sıcak su', group: 'Sıvı' }
      ],
      steps: [
        { text: 'Soğan, havuç ve patatesi iri doğrayıp zeytinyağında 4 dakika sotele.', timerMinutes: 4 },
        { text: 'İyi yıkanmış mercimeği ve sıcak suyu ekle, sebzeler dağılana kadar haşla.', timerMinutes: 22 },
        { text: 'El blenderından geçir, tuz ve kimyon ekleyip sıcak servis et.', timerMinutes: 2 }
      ]
    },
    {
      id: 5, name: 'Pirinç Unlu Yayla Çorbası', category: 'çorba', prep_time: '25 dk', prep_minutes: 25, difficulty: 'Kolay',
      calories: 175, serving: 4, protein: 7, carbs: 24, fat: 6,
      tags: ['hafif', 'klasik'],
      chefTip: 'Geleneksel terbiyedeki buğday unu yerine pirinç unu kullandığımızda hem glutensiz hem daha ipeksi olur.',
      ingredients: [
        { amount: 0.5, unit: 'çb', item: 'baldo pirinç', group: 'Tahıl' },
        { amount: 1, unit: 'sb', item: 'süzme yoğurt', group: 'Süt' },
        { amount: 1.5, unit: 'yk', item: 'pirinç unu', group: 'Kıvam' },
        { amount: 1, unit: 'adet', item: 'yumurta sarısı', group: 'Protein' },
        { amount: 1, unit: 'tk', item: 'kuru nane', group: 'Baharat' },
        { amount: 5, unit: 'sb', item: 'su', group: 'Sıvı' }
      ],
      steps: [
        { text: 'Pirinci suda yumuşayana kadar haşla.', timerMinutes: 15 },
        { text: 'Yoğurt, pirinç unu ve yumurta sarısını çırp; çorba suyundan ekleyerek ılıtıp tencereye dök.', timerMinutes: 5 },
        { text: 'Üzerine zeytinyağında yakılmış kuru nane gezdirerek servis et.', timerMinutes: 2 }
      ]
    },
    {
      id: 6, name: 'Fırında Baharatlı Tavuk & Kök Sebze', category: 'ana_yemek', prep_time: '45 dk', prep_minutes: 45, difficulty: 'Kolay',
      calories: 380, serving: 4, protein: 34, carbs: 18, fat: 19,
      tags: ['laktozsuz', 'yüksek protein', 'meal prep'],
      chefTip: 'Baharat karışımlarının tek içerikli olmasına dikkat et; hazır paket tavuk çeşnileri gluten içerebilir.',
      ingredients: [
        { amount: 600, unit: 'g', item: 'tavuk kalça veya göğüs', group: 'Protein' },
        { amount: 2, unit: 'adet', item: 'patates', group: 'Sebze' },
        { amount: 2, unit: 'adet', item: 'havuç', group: 'Sebze' },
        { amount: 1, unit: 'adet', item: 'kabak', group: 'Sebze' },
        { amount: 3, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 1, unit: 'tk', item: 'kekik, toz kırmızı biber, sarımsak', group: 'Baharat' }
      ],
      steps: [
        { text: 'Fırını 200°C\'ye ısıt. Tüm sebze ve tavukları eşit lokmalık küpler halinde doğra.', timerMinutes: 0 },
        { text: 'Zeytinyağı, tuz ve baharatlarla harmanlayıp yağlı kağıt serili tepsiye yay.', timerMinutes: 0 },
        { text: 'Üzeri kızarana dek fırında pişir, ortasında bir kez karıştır.', timerMinutes: 35 }
      ]
    },
    {
      id: 7, name: 'Fırında Karnıyarık', category: 'ana_yemek', prep_time: '50 dk', prep_minutes: 50, difficulty: 'Orta',
      calories: 390, serving: 4, protein: 20, carbs: 12, fat: 26,
      tags: ['laktozsuz', 'klasik'],
      chefTip: 'Patlıcanları dışarıdaki ortak fritöz yerine fırında zeytinyağıyla közlemek daha hafif ve tamamen güvenlidir.',
      ingredients: [
        { amount: 4, unit: 'adet', item: 'kemer patlıcan', group: 'Sebze' },
        { amount: 300, unit: 'g', item: 'orta yağlı kıyma', group: 'Protein' },
        { amount: 1, unit: 'adet', item: 'kuru soğan', group: 'Sebze' },
        { amount: 2, unit: 'adet', item: 'domates', group: 'Sebze' },
        { amount: 1, unit: 'yk', item: 'domates salçası', group: 'Sos' }
      ],
      steps: [
        { text: 'Alacalı soyulmuş patlıcanları zeytinyağıyla fırça sürüp 200°C fırında yumuşat.', timerMinutes: 25 },
        { text: 'Tavada soğan ve kıymayı kavur, doğranmış domates ve baharatları ekle.', timerMinutes: 12 },
        { text: 'Patlıcanları yarıp harçla doldur, salçalı su ekleyip fırında 20 dakika pişir.', timerMinutes: 20 }
      ]
    },
    {
      id: 8, name: 'Zeytinyağlı Taze Fasulye', category: 'ana_yemek', prep_time: '35 dk', prep_minutes: 35, difficulty: 'Kolay',
      calories: 215, serving: 4, protein: 5, carbs: 22, fat: 11,
      tags: ['laktozsuz', 'vegan', 'doğal gf'],
      chefTip: 'Soğuk veya ılık olarak servis edilebilir; ertesi gün lezzeti daha da oturur.',
      ingredients: [
        { amount: 500, unit: 'g', item: 'taze fasulye', group: 'Sebze' },
        { amount: 2, unit: 'adet', item: 'domates', group: 'Sebze' },
        { amount: 1, unit: 'adet', item: 'soğan', group: 'Sebze' },
        { amount: 4, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 1, unit: 'çk', item: 'tuz & şeker', group: 'Baharat' }
      ],
      steps: [
        { text: 'Yemeklik doğranmış soğanı zeytinyağında pembeleşene kadar çevir.', timerMinutes: 4 },
        { text: 'Ayıklanmış fasulyeleri ve rendelenmiş domatesi ekle.', timerMinutes: 3 },
        { text: 'Kısık ateşte kendi suyunda yumuşayana kadar pişir.', timerMinutes: 28 }
      ]
    },
    {
      id: 9, name: 'Sulu Nohut Yemeği', category: 'ana_yemek', prep_time: '40 dk', prep_minutes: 40, difficulty: 'Kolay',
      calories: 320, serving: 4, protein: 14, carbs: 46, fat: 8,
      tags: ['laktozsuz', 'vegan', 'lifli'],
      chefTip: 'Kuru nohutu pişirmeden önce çapraz bulaşmaya karşı süzgeçte bol suyla yıka.',
      ingredients: [
        { amount: 2, unit: 'sb', item: 'haşlanmış nohut', group: 'Bakliyat' },
        { amount: 1, unit: 'adet', item: 'kuru soğan', group: 'Sebze' },
        { amount: 1, unit: 'yk', item: 'biber/domates salçası', group: 'Sos' },
        { amount: 2, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 3, unit: 'sb', item: 'sıcak su', group: 'Sıvı' }
      ],
      steps: [
        { text: 'Soğanı zeytinyağında kavurup salçanın kokusu çıkana dek çevir.', timerMinutes: 5 },
        { text: 'Nohutları ekleyip 2 dakika harmanla, sıcak suyu ve tuzu ilave et.', timerMinutes: 2 },
        { text: 'Kısık ateşte özleşene kadar pişir, kimyonla servis et.', timerMinutes: 25 }
      ]
    },
    {
      id: 10, name: 'Fırında Somon & Kinoa Kasesi', category: 'ana_yemek', prep_time: '25 dk', prep_minutes: 25, difficulty: 'Kolay',
      calories: 460, serving: 2, protein: 35, carbs: 28, fat: 22,
      tags: ['laktozsuz', 'yüksek protein', 'omega-3'],
      chefTip: 'Somon sosuna klasik soya sosu yerine mutlaka yeşil kapaklı Glutensiz Tamari ekle.',
      ingredients: [
        { amount: 300, unit: 'g', item: 'somon fileto', group: 'Protein' },
        { amount: 0.75, unit: 'sb', item: 'beyaz kinoa', group: 'Tahıl' },
        { amount: 1, unit: 'adet', item: 'salatalık', group: 'Sebze' },
        { amount: 0.5, unit: 'adet', item: 'avokado', group: 'Sebze' },
        { amount: 1, unit: 'yk', item: 'glutensiz tamari sos', group: 'Sos' },
        { amount: 1, unit: 'yk', item: 'zeytinyağı & limon', group: 'Sos' }
      ],
      steps: [
        { text: 'Kinoayı süzgeçte iyice yıkayıp 1.5 su bardağı suda suyunu çekene kadar haşla.', timerMinutes: 15 },
        { text: 'Somonu zeytinyağı ve tamariyle fırçalayıp 200°C fırında pişir.', timerMinutes: 14 },
        { text: 'Kaseye kinoa, doğranmış sebzeler ve somonu yerleştirip limon sık.', timerMinutes: 0 }
      ]
    },
    {
      id: 11, name: 'Un Olmadan Mercimek Ekmeği', category: 'ekmek_atistirmalik', prep_time: '45 dk', prep_minutes: 45, difficulty: 'Kolay',
      calories: 185, serving: 6, protein: 11, carbs: 19, fat: 7,
      tags: ['unsuz', 'yüksek protein', 'ekmek'],
      chefTip: 'Baton kalıbını yağlı kağıtla kapla ki glutensiz hamur yapışmadan kolayca çıksın.',
      ingredients: [
        { amount: 1, unit: 'sb', item: 'kırmızı mercimek (ıslatılmış)', group: 'Bakliyat' },
        { amount: 2, unit: 'adet', item: 'yumurta', group: 'Protein' },
        { amount: 3, unit: 'yk', item: 'yoğurt', group: 'Süt' },
        { amount: 3, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 1, unit: 'paket', item: 'kabartma tozu (glutensiz)', group: 'Kuru' },
        { amount: 1, unit: 'yk', item: 'çörek otu & susam', group: 'Süs' }
      ],
      steps: [
        { text: 'Geceden veya 3 saat suda beklemiş mercimeği süz ve tüm malzemelerle rondoda pürüzsüz çek.', timerMinutes: 3 },
        { text: 'Karışımı yağlı kağıtlı kalıba dök, üzerine çörek otu ve susam serp.', timerMinutes: 0 },
        { text: 'Önceden ısıtılmış 180°C fırında kürdan temiz çıkana kadar pişir.', timerMinutes: 35 }
      ]
    },
    {
      id: 12, name: 'Tavada Karabuğday Lavaş', category: 'ekmek_atistirmalik', prep_time: '20 dk', prep_minutes: 20, difficulty: 'Kolay',
      calories: 170, serving: 4, protein: 6, carbs: 28, fat: 3,
      tags: ['vegan', 'laktozsuz', 'hızlı'],
      chefTip: 'Çatlamaması için pişen lavaşları hemen temiz bir mutfak havlusuna sar.',
      ingredients: [
        { amount: 1.5, unit: 'sb', item: 'karabuğday unu', group: 'Kuru' },
        { amount: 1, unit: 'sb', item: 'ılık su', group: 'Sıvı' },
        { amount: 1, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 1, unit: 'yk', item: 'karnıyarık otu (psyllium)', group: 'Bağlayıcı' },
        { amount: 0.5, unit: 'çk', item: 'tuz', group: 'Baharat' }
      ],
      steps: [
        { text: 'Malzemeleri karıştırıp yumuşak hamur elde et ve 10 dakika dinlendir.', timerMinutes: 10 },
        { text: '4 bezeye bölüp yağlı kağıt arasında ince aç.', timerMinutes: 0 },
        { text: 'Kızgın kuru tavada her iki yüzünü kabarınca çevirerek pişir.', timerMinutes: 2 }
      ]
    },
    {
      id: 13, name: 'Baharatlı Çıtır Nohut Atıştırmalığı', category: 'ekmek_atistirmalik', prep_time: '30 dk', prep_minutes: 30, difficulty: 'Kolay',
      calories: 195, serving: 3, protein: 9, carbs: 26, fat: 6,
      tags: ['vegan', 'laktozsuz', 'atıştırmalık'],
      chefTip: 'Cips yerine TV karşısında mükemmel ve %100 güvenli çıtır alternatif!',
      ingredients: [
        { amount: 2, unit: 'sb', item: 'haşlanmış nohut (kurulanmış)', group: 'Bakliyat' },
        { amount: 1.5, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 1, unit: 'tk', item: 'toz kırmızı biber', group: 'Baharat' },
        { amount: 0.5, unit: 'tk', item: 'kimyon & sarımsak tozu', group: 'Baharat' }
      ],
      steps: [
        { text: 'Nohutları kağıt havluyla iyice kurula, ne kadar kuru olursa o kadar çıtır olur.', timerMinutes: 0 },
        { text: 'Zeytinyağı ve baharatlarla harmanlayıp tepsiye tek kat diz.', timerMinutes: 0 },
        { text: '200°C fırında sallayarak altın çıtırlığına gelene dek fırınla.', timerMinutes: 25 }
      ]
    },
    {
      id: 14, name: 'Fırın Sütlaç', category: 'tatlı', prep_time: '40 dk', prep_minutes: 40, difficulty: 'Orta',
      calories: 255, serving: 6, protein: 6, carbs: 41, fat: 6,
      tags: ['klasik', 'sütlü tatlı'],
      chefTip: 'Bağlayıcı olarak buğday nişastası yerine mutlaka mısır veya pirinç nişastası kullan.',
      ingredients: [
        { amount: 1, unit: 'lt', item: 'süt', group: 'Süt' },
        { amount: 0.5, unit: 'sb', item: 'pirinç', group: 'Tahıl' },
        { amount: 1, unit: 'sb', item: 'toz şeker', group: 'Tatlı' },
        { amount: 2, unit: 'yk', item: 'mısır nişastası', group: 'Kıvam' },
        { amount: 1, unit: 'paket', item: 'glutensiz vanilin', group: 'Aroma' }
      ],
      steps: [
        { text: 'Pirinci 2 bardak suda iyice yumuşayıp suyunu çekene kadar haşla.', timerMinutes: 15 },
        { text: 'Süt, şeker ve suda açılmış nişastayı ekleyip koyulaşana dek karıştır.', timerMinutes: 12 },
        { text: 'Güveç kaplarına bölüp tepsiye su koyarak üst ızgarada üzeri kızarana dek pişir.', timerMinutes: 10 }
      ]
    },
    {
      id: 15, name: 'Unsuz Muzlu Kakaolu Kek', category: 'tatlı', prep_time: '30 dk', prep_minutes: 30, difficulty: 'Kolay',
      calories: 210, serving: 6, protein: 6, carbs: 26, fat: 9,
      tags: ['şekersiz', 'unsuz', 'hızlı'],
      chefTip: 'Olgun benekli muz kullanırsan ilave şekere hiç ihtiyaç kalmaz.',
      ingredients: [
        { amount: 2, unit: 'adet', item: 'olgun muz', group: 'Meyve' },
        { amount: 2, unit: 'adet', item: 'yumurta', group: 'Protein' },
        { amount: 3, unit: 'yk', item: 'kakao tozu', group: 'Kuru' },
        { amount: 0.5, unit: 'sb', item: 'çekilmiş ceviz veya badem', group: 'Kuru' },
        { amount: 1, unit: 'çk', item: 'karbonat', group: 'Kabartıcı' }
      ],
      steps: [
        { text: 'Muzları çatalla ezip yumurta, kakao ve karbonatla çırp.', timerMinutes: 3 },
        { text: 'Cevizi ekleyip yağlı kağıt serili küçük kalıba dök.', timerMinutes: 0 },
        { text: '180°C fırında pişirip ılınarak dilimle.', timerMinutes: 25 }
      ]
    },
    {
      id: 16, name: 'Tahinli Badem Unlu Kurabiye', category: 'tatlı', prep_time: '20 dk', prep_minutes: 20, difficulty: 'Kolay',
      calories: 165, serving: 8, protein: 5, carbs: 14, fat: 10,
      tags: ['laktozsuz', 'az malzemeli', 'hızlı'],
      chefTip: 'Fırından çıktığında yumuşak görünür; soğudukça mükemmel kıtırlığa ulaşır.',
      ingredients: [
        { amount: 1, unit: 'sb', item: 'badem unu', group: 'Kuru' },
        { amount: 0.5, unit: 'sb', item: 'tahin', group: 'Yağ' },
        { amount: 4, unit: 'yk', item: 'pekmez veya bal', group: 'Tatlı' },
        { amount: 1, unit: 'çk', item: 'tarçın', group: 'Baharat' }
      ],
      steps: [
        { text: 'Tüm malzemeleri bir kapta spatula ile birleştirip ele yapışmayan hamur yap.', timerMinutes: 3 },
        { text: 'Ceviz büyüklüğünde yuvarlayıp hafifçe bastır.', timerMinutes: 0 },
        { text: '175°C fırında kenarları kızarana kadar pişir ve tepside soğut.', timerMinutes: 12 }
      ]
    },
    {
      id: 17, name: 'Glutensiz Islak Brownie Kek', category: 'tatlı', prep_time: '40 dk', prep_minutes: 40, difficulty: 'Orta',
      calories: 315, serving: 8, protein: 5, carbs: 38, fat: 16,
      tags: ['tatlı', 'özel gün'],
      chefTip: 'Mısır nişastası ve pirinç unu karışımı keki kurutmadan nemli tutar.',
      ingredients: [
        { amount: 3, unit: 'adet', item: 'yumurta', group: 'Protein' },
        { amount: 0.75, unit: 'sb', item: 'pirinç unu', group: 'Kuru' },
        { amount: 0.5, unit: 'sb', item: 'mısır nişastası', group: 'Kuru' },
        { amount: 1, unit: 'sb', item: 'süt', group: 'Sıvı' },
        { amount: 0.75, unit: 'sb', item: 'toz şeker', group: 'Tatlı' },
        { amount: 4, unit: 'yk', item: 'kakao', group: 'Kuru' }
      ],
      steps: [
        { text: 'Yumurta ve şekeri köpürene kadar çırp, sıvıları ve elenmiş kuru malzemeleri ekle.', timerMinutes: 5 },
        { text: '180°C fırında pişir.', timerMinutes: 28 },
        { text: 'Ilık kekin üzerine süt-kakao sosu döküp dinlendir.', timerMinutes: 10 }
      ]
    },
    {
      id: 18, name: 'Sarımsaklı Yoğurtlu Kabak Mezesi', category: 'salata_meze', prep_time: '15 dk', prep_minutes: 15, difficulty: 'Kolay',
      calories: 145, serving: 2, protein: 6, carbs: 10, fat: 9,
      tags: ['hızlı', 'hafif', 'düşük karbonhidrat'],
      chefTip: 'Üzerine kavrulmuş ceviz ve dereotu eklersen sofralık restoran sunumu olur.',
      ingredients: [
        { amount: 2, unit: 'adet', item: 'yeşil kabak', group: 'Sebze' },
        { amount: 1, unit: 'kase', item: 'süzme yoğurt', group: 'Süt' },
        { amount: 1, unit: 'diş', item: 'sarımsak', group: 'Aroma' },
        { amount: 2, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 2, unit: 'yk', item: 'ceviz içi', group: 'Kuru' }
      ],
      steps: [
        { text: 'Kabakları iri rendeleyip zeytinyağında suyunu salıp çekene kadar sotele.', timerMinutes: 8 },
        { text: 'Soğuyan kabağı sarımsaklı yoğurtla karıştır.', timerMinutes: 0 },
        { text: 'Zeytinyağlı ceviz gezdirip servis et.', timerMinutes: 0 }
      ]
    },
    {
      id: 19, name: 'Kinoalı Narlı Akdeniz Salatası', category: 'salata_meze', prep_time: '20 dk', prep_minutes: 20, difficulty: 'Kolay',
      calories: 270, serving: 2, protein: 9, carbs: 30, fat: 13,
      tags: ['vegan', 'laktozsuz', 'ferah'],
      chefTip: 'Nar ekşisi alırken glikoz şurubu ve aroma içermeyen %100 doğal nar ekşisi seç.',
      ingredients: [
        { amount: 0.75, unit: 'sb', item: 'beyaz kinoa', group: 'Tahıl' },
        { amount: 0.5, unit: 'sb', item: 'nar tanesi', group: 'Meyve' },
        { amount: 1, unit: 'demet', item: 'roka & maydanoz', group: 'Yeşillik' },
        { amount: 1, unit: 'adet', item: 'salatalık', group: 'Sebze' },
        { amount: 2, unit: 'yk', item: 'zeytinyağı & nar ekşisi', group: 'Sos' }
      ],
      steps: [
        { text: 'Kinoayı 1.5 su bardağı suda haşlayıp tamamen soğut.', timerMinutes: 15 },
        { text: 'İnce kıyılmış yeşillik, salatalık ve nar tanelerini karıştır.', timerMinutes: 0 },
        { text: 'Soğuk kinoa ve zeytinyağlı nar ekşisi sosuyla buluştur.', timerMinutes: 0 }
      ]
    },
    {
      id: 20, name: 'Şehriyesiz Tereyağlı Pirinç Pilavı', category: 'ana_yemek', prep_time: '25 dk', prep_minutes: 25, difficulty: 'Kolay',
      calories: 215, serving: 4, protein: 4, carbs: 39, fat: 5,
      tags: ['klasik', 'ekonomik'],
      chefTip: 'Asla arpa şehriye veya tel şehriye ekleme! Yerine bir avuç haşlanmış nohut ekleyebilirsin.',
      ingredients: [
        { amount: 1.5, unit: 'sb', item: 'baldo pirinç', group: 'Tahıl' },
        { amount: 1.5, unit: 'yk', item: 'tereyağı', group: 'Yağ' },
        { amount: 1, unit: 'yk', item: 'zeytinyağı', group: 'Yağ' },
        { amount: 2.5, unit: 'sb', item: 'sıcak su', group: 'Sıvı' },
        { amount: 1, unit: 'çk', item: 'tuz', group: 'Baharat' }
      ],
      steps: [
        { text: 'Pirinci ılık tuzlu suda 10 dakika bekletip nişastası gidene kadar yıka ve süz.', timerMinutes: 10 },
        { text: 'Yağlarda pirinçler saydamlaşana kadar orta ateşte kavur.', timerMinutes: 4 },
        { text: 'Sıcak su ve tuzu ekleyip kısık ateşte pişir, 10 dakika demlendir.', timerMinutes: 15 }
      ]
    }
  ];

  // Compound expressions that MUST be masked as safe before evaluating single-word danger terms
  const SAFE_COMPOUND_EXCLUSIONS = [
    { term: 'glutensiz buğday nişastası', note: 'Özel işlemden geçirilmiş (<20 ppm) sertifikalı nişasta. Çölyaklılarda sertifika logosu aranmalıdır.' },
    { term: 'gluten-free wheat starch', note: 'Özel sertifikalı glutensiz buğday nişastası.' },
    { term: 'glutensiz soya sosu', note: 'Buğdaysız fermente edilmiş güvenli soya sosu (Tamari).' },
    { term: 'gluten-free soy sauce', note: 'Buğdaysız fermente edilmiş güvenli soya sosu.' },
    { term: 'glutensiz yulaf ezmesi', note: 'Kontaminasyonsuz özel hatlarda üretilmiş sertifikalı yulaf.' },
    { term: 'glutensiz yulaf', note: 'Kontaminasyonsuz özel hatlarda üretilmiş sertifikalı yulaf.' },
    { term: 'gluten-free oats', note: 'Kontaminasyonsuz sertifikalı yulaf.' },
    { term: 'gluten içermez', note: 'Etiket beyanı: ürün glutensiz olarak belirtilmiş.' },
    { term: 'gluten icermez', note: 'Etiket beyanı: ürün glutensiz olarak belirtilmiş.' },
    { term: 'gluten free', note: 'Etiket beyanı: ürün glutensiz olarak belirtilmiş.' },
    { term: 'gluten-free', note: 'Etiket beyanı: ürün glutensiz olarak belirtilmiş.' },
    { term: 'glutensizdir', note: 'Etiket beyanı: ürün glutensizdir.' },
    { term: 'glutensiz', note: 'Ürün/içerik glutensiz olarak işaretlenmiş.' },
    { term: 'karabuğday unu', note: 'Buğday değildir! Doğal glutensiz psödotahıldır (greçka).' },
    { term: 'karabuğday', note: 'İsminde "buğday" geçmesine rağmen %100 doğal glutensizdir.' },
    { term: 'karabugday', note: 'İsminde "buğday" geçmesine rağmen %100 doğal glutensizdir.' },
    { term: 'mısır nişastası', note: 'Doğal glutensiz kıvam artırıcı.' },
    { term: 'pirinç nişastası', note: 'Doğal glutensiz nişasta.' },
    { term: 'patates nişastası', note: 'Doğal glutensiz nişasta.' },
    { term: 'tapyoka nişastası', note: 'Doğal glutensiz nişasta (manyok kökünden).' },
    { term: 'modifiye mısır nişastası', note: 'Mısır kaynaklı modifiye nişasta; doğal glutensizdir.' },
    { term: 'modifiye tapyoka nişastası', note: 'Tapyoka kaynaklı modifiye nişasta; glutensizdir.' },
    { term: 'modifiye patates nişastası', note: 'Patates kaynaklı modifiye nişasta; glutensizdir.' },
    { term: 'mısır irmiği', note: 'Buğday irmiği değil, mısır kaynaklıdır — doğal glutensizdir.' },
    { term: 'pirinç irmiği', note: 'Buğday irmiği değil, pirinç kaynaklıdır — doğal glutensizdir.' },
    { term: 'elma sirkesi', note: 'Doğal glutensiz sirke.' },
    { term: 'üzüm sirkesi', note: 'Doğal glutensiz sirke.' },
    { term: 'pirinç sirkesi', note: 'Doğal glutensiz sirke.' },
    { term: 'balzamik sirke', note: 'Genellikle doğal glutensizdir (katkılı aroma kontrol edilmelidir).' }
  ];

  // Comprehensive Gluten & Additives Dictionary (135+ entries)
  const GLUTEN_DICTIONARY = [
    // --- DANGER (Definite Gluten) ---
    { term: 'buğday unu', level: 'danger', category: 'Tahıl', note: 'Temel gluten kaynağıdır. Kesinlikle tüketilmemelidir.' },
    { term: 'tam buğday', level: 'danger', category: 'Tahıl', note: 'Yüksek miktarda gluten içerir.' },
    { term: 'durum buğdayı', level: 'danger', category: 'Tahıl', note: 'Makarna ve irmikte kullanılan glutenli buğday türü.' },
    { term: 'kılçıksız buğday', level: 'danger', category: 'Tahıl', note: 'Spelt/antik buğday; gluten içerir.' },
    { term: 'buğday nişastası', level: 'danger', category: 'Nişasta', note: 'Sertifikalı "glutensiz" ibaresi yoksa gluten kalıntısı içerir.' },
    { term: 'buğday proteini', level: 'danger', category: 'Protein', note: 'Doğrudan konsantre gluten kaynağıdır.' },
    { term: 'buğday rüşeymi', level: 'danger', category: 'Tahıl', note: 'Buğday türevidir, gluten içerir.' },
    { term: 'buğday kepeği', level: 'danger', category: 'Tahıl', note: 'Buğday türevidir, yüksek gluten içerir.' },
    { term: 'buğday', level: 'danger', category: 'Tahıl', note: 'Birincil gluten kaynağı. Çölyak için kesin yasaktır.' },
    { term: 'siyez', level: 'danger', category: 'Tahıl', note: 'Antik buğday türüdür; az da olsa gluten içerir, çölyakta yasaktır!' },
    { term: 'kavılca', level: 'danger', category: 'Tahıl', note: 'Atalık buğday türüdür; gluten içerir.' },
    { term: 'kamut', level: 'danger', category: 'Tahıl', note: 'Horasan buğdayıdır; gluten içerir.' },
    { term: 'spelt', level: 'danger', category: 'Tahıl', note: 'Avrupa kökenli glutenli buğday türü.' },
    { term: 'arpa maltı ekstraktı', level: 'danger', category: 'Malt', note: 'Geveze kahvaltılık ve bisküvilerde gizli gluten kaynağı!' },
    { term: 'arpa maltı', level: 'danger', category: 'Malt', note: 'Gluten içerir.' },
    { term: 'arpa unu', level: 'danger', category: 'Tahıl', note: 'Gluten içerir.' },
    { term: 'arpa', level: 'danger', category: 'Tahıl', note: 'Hordein proteini (gluten) içerir.' },
    { term: 'malt ekstraktı', level: 'danger', category: 'Malt', note: 'Genellikle arpadan üretilir; gluten içerir.' },
    { term: 'malt özü', level: 'danger', category: 'Malt', note: 'Arpa kaynaklı gizli gluten.' },
    { term: 'malt sirkesi', level: 'danger', category: 'Malt', note: 'Arpa maltından yapılır; çölyak için güvensizdir.' },
    { term: 'malt aroması', level: 'danger', category: 'Malt', note: 'Arpa maltı türevi olabilir, riskli.' },
    { term: 'malt', level: 'danger', category: 'Malt', note: 'Özel olarak glutensiz belirtilmedikçe arpa kaynaklıdır.' },
    { term: 'çavdar unu', level: 'danger', category: 'Tahıl', note: 'Sekalin (gluten) içerir.' },
    { term: 'çavdar', level: 'danger', category: 'Tahıl', note: 'Glutenli ana tahıllardan biridir.' },
    { term: 'tritikale', level: 'danger', category: 'Tahıl', note: 'Buğday ve çavdar melezidir; kesin gluten içerir.' },
    { term: 'irmik', level: 'danger', category: 'Tahıl', note: 'Mısır/pirinç belirtilmediyse durum buğdayı irmiğidir.' },
    { term: 'bulgur', level: 'danger', category: 'Tahıl', note: 'Kırılmış buğdaydır; kesinlikle gluten içerir.' },
    { term: 'kuskus', level: 'danger', category: 'Tahıl', note: 'Buğday irmiğinden yapılır; gluten içerir.' },
    { term: 'firik', level: 'danger', category: 'Tahıl', note: 'Tütsülenmiş yeşil buğdaydır; gluten içerir.' },
    { term: 'tarhana', level: 'danger', category: 'Tahıl', note: 'Geleneksel tarhana buğday unuyla fermente edilir.' },
    { term: 'erişte', level: 'danger', category: 'Makarna', note: 'Buğday unu içerir.' },
    { term: 'şehriye', level: 'danger', category: 'Makarna', note: 'Arpa/tel şehriye buğdaydan yapılır.' },
    { term: 'galeta unu', level: 'danger', category: 'Tahıl', note: 'Kızartma kaplamasında gizli gluten kaynağı.' },
    { term: 'makarna', level: 'danger', category: 'Makarna', note: 'Glutensiz ibaresi yoksa buğday kaynaklıdır.' },
    { term: 'seitan', level: 'danger', category: 'Protein', note: 'Saf buğday gluteninden yapılır!' },
    { term: 'vital gluten', level: 'danger', category: 'Protein', note: 'Konsantre buğday gluteni.' },
    { term: 'soya sosu', level: 'danger', category: 'Sos', note: 'Klasik soya sosu buğdayla fermente edilir. Tamari kullanın.' },
    { term: 'teriyaki', level: 'danger', category: 'Sos', note: 'Çoğunlukla klasik soya sosu içerir.' },
    { term: 'worcestershire', level: 'danger', category: 'Sos', note: 'Malt sirkesi içerebilir.' },
    { term: 'bira mayası', level: 'danger', category: 'Maya', note: 'Arpa/malt yan ürünüdür; yüksek gluten riski taşır.' },
    { term: 'wheat starch', level: 'danger', category: 'Tahıl', note: 'Buğday nişastası (İngilizce).' },
    { term: 'wheat', level: 'danger', category: 'Tahıl', note: 'Buğday (İngilizce).' },
    { term: 'barley', level: 'danger', category: 'Tahıl', note: 'Arpa (İngilizce).' },
    { term: 'rye', level: 'danger', category: 'Tahıl', note: 'Çavdar (İngilizce).' },
    { term: 'semolina', level: 'danger', category: 'Tahıl', note: 'Buğday irmiği (İngilizce).' },
    { term: 'farro', level: 'danger', category: 'Tahıl', note: 'Antik buğday (İngilizce).' },
    { term: 'couscous', level: 'danger', category: 'Tahıl', note: 'Kuskus (İngilizce).' },
    { term: 'soy sauce', level: 'danger', category: 'Sos', note: 'Klasik soya sosu (İngilizce).' },
    { term: 'brewer\'s yeast', level: 'danger', category: 'Maya', note: 'Bira mayası (İngilizce).' },
    { term: 'gluten', level: 'danger', category: 'Protein', note: 'Doğrudan gluten proteini ifadesi tespit edildi.' },

    // --- WARNING (Hidden Risk / Trace / Verify Source) ---
    { term: 'eser miktarda gluten', level: 'warning', category: 'Çapraz Bulaş', note: 'Ortak üretim hattı riski! Çölyak hastaları için tüketilmemesi önerilir.' },
    { term: 'iz miktarda gluten', level: 'warning', category: 'Çapraz Bulaş', note: 'Çapraz bulaşma riski taşır.' },
    { term: 'eser miktarda buğday', level: 'warning', category: 'Çapraz Bulaş', note: 'Üretim hattında buğday bulaşma ihtimali vardır.' },
    { term: 'aynı hatta', level: 'warning', category: 'Çapraz Bulaş', note: 'Glutenli ürünlerle ortak hat uyarısı.' },
    { term: 'çapraz bulaş', level: 'warning', category: 'Çapraz Bulaş', note: 'Çölyaklılar için ciddi risk uyarısı.' },
    { term: 'gluten içerebilir', level: 'warning', category: 'Çapraz Bulaş', note: 'Üretici çapraz bulaş garantisi vermiyor.' },
    { term: 'may contain gluten', level: 'warning', category: 'Çapraz Bulaş', note: 'Gluten içerebilir uyarısı.' },
    { term: 'traces of wheat', level: 'warning', category: 'Çapraz Bulaş', note: 'Eser miktarda buğday uyarısı.' },
    { term: 'yulaf ezmesi', level: 'warning', category: 'Tahıl', note: 'Normal yulaf tarla/değirmen aşamasında buğdayla kontamine olur.' },
    { term: 'yulaf unu', level: 'warning', category: 'Tahıl', note: 'Sertifikalı "glutensiz yulaf" değilse çapraz bulaş riski yüksektir.' },
    { term: 'yulaf', level: 'warning', category: 'Tahıl', note: 'Sadece sertifikalı glutensiz yulaf çölyaklılar için güvenlidir.' },
    { term: 'oats', level: 'warning', category: 'Tahıl', note: 'Sertifikasız yulaf kontaminasyon riski taşır.' },
    { term: 'modifiye gıda nişastası', level: 'warning', category: 'Nişasta', note: 'Kaynağı (mısır/patates mi yoksa buğday mı) üreticiye sorulmalı.' },
    { term: 'modifiye nişasta', level: 'warning', category: 'Nişasta', note: 'Genellikle mısırdır ama buğday ihtimaline karşı kaynak teyit edilmeli.' },
    { term: 'nişasta', level: 'warning', category: 'Nişasta', note: 'Bitki kaynağı belirtilmediği için buğday olup olmadığı kontrol edilmeli.' },
    { term: 'hidrolize bitkisel protein', level: 'warning', category: 'Katkı', note: 'Buğday kaynaklı olabilir; cips ve hazır soslarda sık bulunur.' },
    { term: 'hvp', level: 'warning', category: 'Katkı', note: 'Hydrolyzed Vegetable Protein — kaynak belirtilmediyse risklidir.' },
    { term: 'maya özütü', level: 'warning', category: 'Katkı', note: 'Arpa maltı yan ürünü olarak üretilmiş olabilir.' },
    { term: 'maya ekstraktı', level: 'warning', category: 'Katkı', note: 'Çapraz bulaş ve arpa kaynağı kontrol edilmeli.' },
    { term: 'yeast extract', level: 'warning', category: 'Katkı', note: 'Maya özütü (İngilizce).' },
    { term: 'glikoz-fruktoz şurubu', level: 'warning', category: 'Şeker', note: 'AB standartlarında çoğunlukla güvenli sayılsa da kaynak kontrolü iyidir.' },
    { term: 'glikoz şurubu', level: 'warning', category: 'Şeker', note: 'Buğdaydan türetilmişse çok hassas bireylerde kontrol önerilir.' },
    { term: 'maltodekstrin', level: 'warning', category: 'Katkı', note: 'Çoğu ülkede mısırdandır ancak Türkiye\'de kaynak beyanı önerilir.' },
    { term: 'dekstrin', level: 'warning', category: 'Katkı', note: 'Nişasta türevidir; kaynağı sorulmalıdır.' },
    { term: 'dekstroz', level: 'warning', category: 'Şeker', note: 'Genellikle mısırdandır; nadiren buğday kaynaklı olabilir.' },
    { term: 'karamel', level: 'warning', category: 'Renklendirici', note: 'Karamel renklendirici (E150) üretim hammaddesi teyit edilmeli.' },
    { term: 'e150a', level: 'warning', category: 'E-Kodu', note: 'Sade karamel; nadiren malt/buğday şurubundan yapılabilir.' },
    { term: 'e150b', level: 'warning', category: 'E-Kodu', note: 'Kostik sülfit karamel; kaynak teyidi önerilir.' },
    { term: 'e150c', level: 'warning', category: 'E-Kodu', note: 'Amonyak karamel; kaynak teyidi önerilir.' },
    { term: 'e150d', level: 'warning', category: 'E-Kodu', note: 'Sülfit amonyak karamel (kola/soslarda); kaynak kontrolü iyi olur.' },
    { term: 'e1400', level: 'warning', category: 'E-Kodu', note: 'Dekstrin — nişasta kaynağı belirtilmelidir.' },
    { term: 'e1401', level: 'warning', category: 'E-Kodu', note: 'Asit işlem görmüş nişasta.' },
    { term: 'e1402', level: 'warning', category: 'E-Kodu', note: 'Alkali işlem görmüş nişasta.' },
    { term: 'e1404', level: 'warning', category: 'E-Kodu', note: 'Okside nişasta — kaynağı kontrol edilmeli.' },
    { term: 'e1412', level: 'warning', category: 'E-Kodu', note: 'Dinişasta fosfat.' },
    { term: 'e1414', level: 'warning', category: 'E-Kodu', note: 'Asetillenmiş dinişasta fosfat.' },
    { term: 'e1420', level: 'warning', category: 'E-Kodu', note: 'Asetillenmiş nişasta.' },
    { term: 'e1422', level: 'warning', category: 'E-Kodu', note: 'Asetillenmiş dinişasta adipat.' },
    { term: 'e1440', level: 'warning', category: 'E-Kodu', note: 'Hidroksipropil nişasta.' },
    { term: 'e1442', level: 'warning', category: 'E-Kodu', note: 'Hidroksipropil dinişasta fosfat.' },
    { term: 'e1450', level: 'warning', category: 'E-Kodu', note: 'Nişasta sodyum oktenil süksinat.' },
    { term: 'e1451', level: 'warning', category: 'E-Kodu', note: 'Asetillenmiş okside nişasta.' },
    { term: 'e621', level: 'warning', category: 'E-Kodu', note: 'Monosodyum glutamat (MSG) — gluten içermez ancak aroma taşıyıcısına dikkat.' },
    { term: 'e627', level: 'warning', category: 'E-Kodu', note: 'Disodyum guanilat — maya özütü kaynaklı olabilir.' },
    { term: 'e631', level: 'warning', category: 'E-Kodu', note: 'Disodyum inosinat — baharat taşıyıcısına dikkat.' },
    { term: 'doğal aroma', level: 'warning', category: 'Aroma', note: 'Aroma taşıyıcısı olarak alkol/buğday türevi kullanılabilir.' },
    { term: 'aroma verici', level: 'warning', category: 'Aroma', note: 'İçeriği gizli kaldığı için firmaya danışılması önerilir.' },
    { term: 'baharat karışımı', level: 'warning', category: 'Baharat', note: 'Topaklanmayı önlemek için buğday unu karıştırılmış olabilir.' },
    { term: 'tütsü aroması', level: 'warning', category: 'Aroma', note: 'Arpa maltı türevi taşıyıcı içerebilir.' },
    { term: 'alkol sirkesi', level: 'warning', category: 'Sos', note: 'Tahıl kaynaklı distilasyon riski için etiket teyidi önerilir.' },
    { term: 'bitkisel protein', level: 'warning', category: 'Protein', note: 'Soya mı bezelye mi yoksa buğday mı olduğu belirtilmeli.' },
    { term: 'sirke', level: 'warning', category: 'Sos', note: 'Üzüm/elma sirkesi güvenlidir; malt sirkesi yasaktır.' },

    // --- SAFE (Naturally Gluten-Free / Safe Additives) ---
    { term: 'kinoa', level: 'safe', category: 'Tahıl', note: 'Tam protein içeren doğal glutensiz süper tahıl.' },
    { term: 'pirinç unu', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz un.' },
    { term: 'pirinç', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz temel tahıl.' },
    { term: 'mısır unu', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz (değirmen bulaşına dikkat).' },
    { term: 'nohut unu', level: 'safe', category: 'Bakliyat', note: 'Doğal glutensiz ve yüksek proteinli.' },
    { term: 'mercimek unu', level: 'safe', category: 'Bakliyat', note: 'Doğal glutensiz ve lifli.' },
    { term: 'badem unu', level: 'safe', category: 'Kuruyemiş', note: 'Doğal glutensiz, düşük karbonhidratlı.' },
    { term: 'hindistan cevizi unu', level: 'safe', category: 'Meyve Unu', note: 'Doğal glutensiz un.' },
    { term: 'keçiboynuzu unu', level: 'safe', category: 'Doğal', note: 'Doğal glutensiz ve tatlı.' },
    { term: 'teff', level: 'safe', category: 'Tahıl', note: 'Demir zengini doğal glutensiz Etiyopya tahılı.' },
    { term: 'amarant', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz psödotahıl.' },
    { term: 'darı', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz.' },
    { term: 'sorgum', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz.' },
    { term: 'chia', level: 'safe', category: 'Tohum', note: 'Omega-3 zengini doğal glutensiz tohum.' },
    { term: 'keten tohumu', level: 'safe', category: 'Tohum', note: 'Doğal glutensiz bağlayıcı.' },
    { term: 'karnıyarık otu', level: 'safe', category: 'Lif', note: 'Psyllium husk — glutensiz ekmekte mükemmel esneklik sağlar.' },
    { term: 'psyllium', level: 'safe', category: 'Lif', note: 'Glutensiz hamur bağlayıcı doğal lif.' },
    { term: 'ksantan gam', level: 'safe', category: 'E-Kodu', note: 'E415 — glutensiz hamurda kıvam verici olarak tamamen güvenlidir.' },
    { term: 'e415', level: 'safe', category: 'E-Kodu', note: 'Ksantan gam — glutensiz ve güvenli.' },
    { term: 'guar gam', level: 'safe', category: 'E-Kodu', note: 'E412 — baklagil kaynaklı, doğal glutensiz.' },
    { term: 'e412', level: 'safe', category: 'E-Kodu', note: 'Guar gam — glutensiz.' },
    { term: 'e440', level: 'safe', category: 'E-Kodu', note: 'Pektin — meyve kaynaklı doğal kıvam artırıcı.' },
    { term: 'pektin', level: 'safe', category: 'E-Kodu', note: 'Meyve lifinden üretilir, glutensizdir.' },
    { term: 'e322', level: 'safe', category: 'E-Kodu', note: 'Lesitin (genellikle ayçiçeği veya soya) — glutensizdir.' },
    { term: 'lesitin', level: 'safe', category: 'Emülgatör', note: 'Glutensiz doğal emülgatör.' },
    { term: 'e330', level: 'safe', category: 'E-Kodu', note: 'Sitrik asit — limon asidi, glutensizdir.' },
    { term: 'sitrik asit', level: 'safe', category: 'Asitlik', note: 'Tamamen glutensiz.' },
    { term: 'e300', level: 'safe', category: 'E-Kodu', note: 'Askorbik asit (C vitamini) — glutensiz.' },
    { term: 'askorbik asit', level: 'safe', category: 'Vitamin', note: 'C vitamini — glutensiz.' },
    { term: 'e500', level: 'safe', category: 'E-Kodu', note: 'Sodyum bikarbonat (karbonat) — glutensiz.' },
    { term: 'sodyum bikarbonat', level: 'safe', category: 'Kabartıcı', note: 'Güvenli karbonat.' },
    { term: 'e464', level: 'safe', category: 'E-Kodu', note: 'Hidroksipropil metilselüloz — glutensiz ekmeklerde yaygın ve güvenli.' },
    { term: 'e471', level: 'safe', category: 'E-Kodu', note: 'Mono ve digliseritler — glutensiz emülgatör.' },
    { term: 'tamari', level: 'safe', category: 'Sos', note: 'Buğdaysız Japon soya sosu (etiketi yine de kontrol edin).' },
    { term: 'tapyoka', level: 'safe', category: 'Nişasta', note: 'Manyok kökünden elde edilen doğal glutensiz nişasta.' },
    { term: 'kakao', level: 'safe', category: 'Doğal', note: 'Saf kakao tozu doğal glutensizdir.' },
    { term: 'zeytinyağı', level: 'safe', category: 'Yağ', note: 'Doğal glutensiz.' },
    { term: 'tereyağı', level: 'safe', category: 'Yağ', note: 'Doğal glutensiz (laktoz/süt proteini içerir).' },
    { term: 'patates', level: 'safe', category: 'Sebze', note: 'Doğal glutensiz.' },
    { term: 'mısır', level: 'safe', category: 'Tahıl', note: 'Doğal glutensiz.' }
  ];

  const ALLERGEN_DICTIONARIES = {
    laktoz: {
      label: 'Laktoz / Süt',
      icon: 'ph-drop',
      terms: ['laktoz', 'süt tozu', 'süt', 'peynir altı suyu', 'peynir', 'tereyağı', 'krema', 'yoğurt', 'kazein', 'whey', 'milk', 'lactose']
    },
    yulaf: {
      label: 'Yulaf Hassasiyeti',
      icon: 'ph-grains',
      terms: ['yulaf ezmesi', 'yulaf unu', 'yulaf kepeği', 'yulaf', 'avenin', 'oats', 'glutensiz yulaf']
    },
    soya: {
      label: 'Soya',
      icon: 'ph-plant',
      terms: ['soya lesitini', 'soya fasulyesi', 'soya sosu', 'soya unu', 'soya', 'tofu', 'tamari', 'soy']
    },
    kuruyemis: {
      label: 'Kuruyemiş / Susam',
      icon: 'ph-nut',
      terms: ['fındık', 'badem', 'ceviz', 'yer fıstığı', 'antep fıstığı', 'fıstık', 'kaju', 'susam', 'tahin', 'hazelnut', 'almond', 'peanut']
    },
    yumurta: {
      label: 'Yumurta',
      icon: 'ph-egg',
      terms: ['yumurta sarısı', 'yumurta beyazı', 'yumurta akı', 'yumurta', 'albümin', 'egg']
    }
  };

  const SAMPLE_LABELS = [
    {
      id: 'safe_buckwheat',
      title: 'Karabuğdaylı Kraker (Tuzak Testi)',
      badge: 'Güvenli',
      tone: 'safe',
      text: 'İçindekiler: %100 Glutensiz karabuğday unu, mısır nişastası, zeytinyağı, chia tohumu, deniz tuzu, ksantan gam (E415).'
    },
    {
      id: 'danger_biscuit',
      title: 'Klasik Paket Bisküvi',
      badge: 'Riskli',
      tone: 'danger',
      text: 'İçindekiler: Buğday unu, şeker, bitkisel yağ, invert şeker şurubu, yağsız süt tozu, kabartıcılar (E500), arpa maltı ekstraktı, soya lesitini (E322).'
    },
    {
      id: 'warning_chips',
      title: 'Baharatlı Cips Paketi',
      badge: 'Dikkat',
      tone: 'warning',
      text: 'İçindekiler: Mısır, bitkisel yağ, taco baharat karışımı (maltodekstrin, modifiye nişasta, doğal aroma, E621, karamel E150d). Eser miktarda gluten içerebilir.'
    },
    {
      id: 'danger_asian',
      title: 'Klasik Soya Sosu',
      badge: 'Riskli',
      tone: 'danger',
      text: 'İçindekiler: Su, soya fasulyesi, buğday, tuz, alkol sirkesi.'
    }
  ];

  const DINING_PASSPORT_CARDS = [
    {
      code: 'tr', flag: '🇹🇷', langName: 'Türkçe', speechCode: 'tr-TR',
      title: 'Çölyak & Glutensiz Şef Kartı',
      headline: 'Ciddi Çölyak Hastalığım Var — Sıfır Gluten Gereklidir',
      body: 'Buğday, arpa, çavdar veya bunların çok küçük kırıntıları bile bende ciddi sağlık sorunlarına yol açar. Yemeğimi hazırlarken lütfen aşağıdaki kurallara uyun:',
      forbidden: ['Buğday unu, ekmek, galeta unu, bulgur, şehriye, irmik', 'Arpa, çavdar, malt, klasik soya sosu, hazır bulyon', 'Aynı yağda kızartılan patates veya hamur işleri'],
      crossContamination: ['Temiz tava, bıçak, kesme tahtası ve eldiven kullanın', 'Glutensiz ürünü aynı tost makinesi veya fırın ızgarasına değdirmeyin'],
      safeNote: 'Doğal ızgara et/balık/tavuk, sade pirinç, patates, taze sebze ve zeytinyağı-limon benim için güvenlidir.',
      thanks: 'Özeniniz ve anlayışınız için çok teşekkür ederim! 🙏'
    },
    {
      code: 'en', flag: '🇬🇧', langName: 'English', speechCode: 'en-US',
      title: 'Celiac & Gluten-Free Chef Card',
      headline: 'I Have Celiac Disease — Strict Zero Gluten Required',
      body: 'I cannot eat any wheat, barley, rye, or regular oats. Even trace crumbs or shared cooking oil will make me seriously ill.',
      forbidden: ['Wheat flour, bread, breadcrumbs, bulgur, pasta, semolina', 'Barley, rye, malt, regular soy sauce, stock cubes, thickening flour', 'Food cooked in a shared deep fryer'],
      crossContamination: ['Please use clean pans, knives, cutting boards, and gloves', 'Do not touch gluten-free food with shared tongs or toasters'],
      safeNote: 'Plain grilled meat/fish, steamed rice, boiled/baked potatoes, fresh vegetables, olive oil and lemon are safe.',
      thanks: 'Thank you so much for keeping me safe! 🙏'
    },
    {
      code: 'it', flag: '🇮🇹', langName: 'Italiano', speechCode: 'it-IT',
      title: 'Scheda Celiachia per lo Chef',
      headline: 'Sono Celiaco — Dieta Rigorosamente Senza Glutine',
      body: 'Non posso assumere grano, orzo, segale o tracce di glutine. Anche la minima contaminazione mi fa stare molto male.',
      forbidden: ['Farina di grano, pane, pangrattato, pasta normale, semolino', 'Orzo, segale, malto, salsa di soia classica', 'Cibi fritti nello stesso olio di alimenti con glutine'],
      crossContamination: ['Usare pentole, coltelli e taglieri puliti', 'Evitare il contatto con piani infarinati o forni contaminati'],
      safeNote: 'Carne e pesce alla griglia semplici, riso, patate, verdure fresche e olio extravergine sono sicuri.',
      thanks: 'Grazie mille per la vostra attenzione! 🙏'
    },
    {
      code: 'de', flag: '🇩🇪', langName: 'Deutsch', speechCode: 'de-DE',
      title: 'Zöliakie-Hinweis für die Küche',
      headline: 'Ich habe Zöliakie — Absolut Glutenfrei Notwendig',
      body: 'Ich darf keinerlei Weizen, Gerste, Roggen, Dinkel oder Spuren von Gluten essen. Schon kleinste Krümel schaden meiner Gesundheit.',
      forbidden: ['Weizenmehl, Brot, Paniermehl, normale Nudeln, Couscous', 'Gerste, Roggen, Malz, normale Sojasauce, gebundene Soßen', 'Speisen aus einer gemeinsam genutzten Fritteuse'],
      crossContamination: ['Bitte saubere Pfannen, Bretter, Messer und Handschuhe verwenden', 'Kontakt mit glutenhaltigen Lebensmitteln strikt vermeiden'],
      safeNote: 'Naturbelassenes gegrilltes Fleisch/Fisch, Reis, Kartoffeln, frisches Gemüse und Olivenöl sind sicher.',
      thanks: 'Vielen herzlichen Dank für Ihre Mühe! 🙏'
    },
    {
      code: 'fr', flag: '🇫🇷', langName: 'Français', speechCode: 'fr-FR',
      title: 'Carte Maladie Cœliaque — Chef',
      headline: 'Je Suis Cœliaque — Zéro Gluten Obligatoire',
      body: 'Je ne peux manger ni blé, ni orge, ni seigle, ni aucune trace de gluten. La moindre contamination croisée me rend très malade.',
      forbidden: ['Farine de blé, pain, chapelure, pâtes classiques, semoule', 'Orge, seigle, malt, sauce soja classique, bouillons en cube', 'Aliments cuits dans une friteuse partagée'],
      crossContamination: ['Merci d\'utiliser des ustensiles, poêles et planches propres', 'Éviter tout contact avec la farine ou le pain'],
      safeNote: 'Viandes et poissons grillés nature, riz, pommes de terre, légumes frais et huile d\'olive sont sans danger.',
      thanks: 'Merci infiniment pour votre compréhension ! 🙏'
    },
    {
      code: 'es', flag: '🇪🇸', langName: 'Español', speechCode: 'es-ES',
      title: 'Tarjeta Celíaca para el Chef',
      headline: 'Tengo Enfermedad Celíaca — Sin Gluten Estricto',
      body: 'No puedo consumir trigo, cebada, centeno ni trazas de gluten. Incluso una miga o aceite compartido puede enfermarme gravemente.',
      forbidden: ['Harina de trigo, pan, pan rallado, pasta normal, cuscús', 'Cebada, centeno, malta, salsa de soja común, caldos', 'Alimentos fritos en la misma freidora que productos con gluten'],
      crossContamination: ['Por favor utilice sartenes, cuchillos y tablas limpias', 'Evite el contacto cruzado con otros alimentos'],
      safeNote: 'Carnes y pescados a la plancha sin rebozar, arroz, patatas, verduras frescas y aceite de oliva son seguros.',
      thanks: '¡Muchas gracias por cuidar mi salud! 🙏'
    },
    {
      code: 'ja', flag: '🇯🇵', langName: '日本語', speechCode: 'ja-JP',
      title: 'セリアック病・グルテンフリーカード',
      headline: '私はセリアック病です。完全なグルテンフリーが必要です',
      body: '小麦、大麦、ライ麦、通常の醤油は微量でも重い症状が出ます。調理の際は以下の点にご配慮ください。',
      forbidden: ['小麦粉、パン、パン粉、通常の麺類・パスタ', '大麦、ライ麦、モルト、通常の醤油・テリヤキソース', '小麦製品と同じ油で揚げた料理'],
      crossContamination: ['清潔なフライパン・まな板・包丁をご使用ください', '同じトングや調理器具での混入を避けてください'],
      safeNote: 'シンプルな焼き魚・焼き肉、白米、じゃがいも、生野菜、塩、オリーブオイルは安全です。',
      thanks: 'ご配慮いただきありがとうございます！🙏'
    }
  ];

  const LEVEL_THRESHOLDS = [
    { level: 1, min: 0, title: 'Yeni Başlayan' },
    { level: 2, min: 100, title: 'Etiket Okuyucusu' },
    { level: 3, min: 250, title: 'Çölyak Kaşifi' },
    { level: 4, min: 500, title: 'Güvenli Yaşam Ustası' },
    { level: 5, min: 900, title: 'GlutenSıfır Efsanesi' }
  ];

  const BADGE_DEFINITIONS = [
    { id: 'hos_geldin', name: 'İlk Adım', desc: 'GlutenSıfır PRO\'ya katıldın', icon: 'ph-sparkle', color: '#0D7A5F' },
    { id: 'ilk_tarama', name: 'İlk Tarama', desc: 'İlk barkodunu okuttun', icon: 'ph-barcode', color: '#2563EB' },
    { id: 'tarama_ustasi', name: 'Bilinçli Tüketici', desc: '5+ barkod taraması yaptın', icon: 'ph-scan', color: '#059669' },
    { id: 'etiket_uzmani', name: 'Etiket Dedektifi', desc: 'İlk etiket/AI analizini yaptın', icon: 'ph-magic-wand', color: '#7C3AED' },
    { id: 'mekan_kasifi', name: 'Mekan Kaşifi', desc: 'Bir mekanı değerlendirdin veya önerdin', icon: 'ph-map-pin-line', color: '#D97706' },
    { id: 'seri_3', name: '3 Günlük Seri', desc: 'Üst üste 3 gün sağlık kaydı girdin', icon: 'ph-fire', color: '#EA580C' },
    { id: 'katkici', name: 'Topluluk Kahramanı', desc: 'Yeni bir ürün veya mekan ekledin', icon: 'ph-users-three', color: '#0891B2' },
    { id: 'sef_karti', name: 'Dünya Gezgini', desc: 'Restoran Şef Kartını açtın', icon: 'ph-globe-hemisphere-west', color: '#DB2777' }
  ];

  const PANTRY_INGREDIENTS = [
    'Yumurta', 'Pirinç', 'Mercimek', 'Nohut', 'Kinoa', 'Tavuk', 'Kıyma', 'Somon',
    'Patates', 'Kabak', 'Domates', 'Havuç', 'Patlıcan', 'Taze Fasulye', 'Avokado',
    'Yoğurt', 'Süt', 'Zeytinyağı', 'Tereyağı', 'Karabuğday Unu', 'Pirinç Unu',
    'Badem Unu', 'Mısır Nişastası', 'Muz', 'Kakao', 'Tahin', 'Pekmez', 'Ceviz', 'Nar'
  ];

  const exported = {
    MOCK_DEALS,
    MOCK_PRODUCTS,
    MOCK_PLACES,
    MOCK_RECIPES,
    SAFE_COMPOUND_EXCLUSIONS,
    GLUTEN_DICTIONARY,
    ALLERGEN_DICTIONARIES,
    SAMPLE_LABELS,
    DINING_PASSPORT_CARDS,
    LEVEL_THRESHOLDS,
    BADGE_DEFINITIONS,
    PANTRY_INGREDIENTS
  };

  Object.keys(exported).forEach((k) => { root[k] = exported[k]; });
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
