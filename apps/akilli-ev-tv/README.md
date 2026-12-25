# Samsung TV (Tizen OS) Akıllı Ev Paneli

Bu uygulama **Samsung UE43AU8000** (Tizen OS 6.0) televizyonunuz için özel olarak tasarlanmış, kumanda ile kontrol edilebilen tam ekran akıllı ev arayüzüdür.

---

## 📁 Proje Dosyaları

* [config.xml](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/config.xml): Tizen TV uygulama yapılandırması ve izinleri.
* [index.html](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/index.html): 1920x1080 (1080p/4K) ekran tasarım ve bileşenleri.
* [app.css](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/app.css): Koyu tema, glassmorphism kartlar ve kumanda odak (focus) stilleri.
* [app.js](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/app.js): Kumanda yön tuşları uzamsal gezinme motoru, senaryolar ve cihaz kontrolleri.
* [icon.png](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/icon.png): Televizyon ana menü simgesi.
* [package.js](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/package.js): Uygulamayı Tizen `.wgt` paketine dönüştüren script.
* [akilli-ev.wgt](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/akilli-ev.wgt): Televizyona yüklenecek hazır uygulama paketi.
* [tvye-yukle.bat](file:///c:/Users/yilma/OneDrive/Masaüstü/deneme/akilli-ev-tv/tvye-yukle.bat): Çift tıklayarak TV'ye otomatik gönderici.

---

## 📺 Televizyona Yükleme Adımları

1. **TV'de Geliştirici Modunu Açın (Zaten açtıysanız 2. adıma geçin):**
   * TV kumandasında **Apps** menüsüne gidin.
   * `1 2 3 4 5` tuşlayın.
   * Developer Mode'u **On** yapın ve Host PC IP olarak `192.168.1.150` girin.
   * TV'nin güç tuşuna basılı tutarak yeniden başlatın.

2. **Uygulamayı Gönderin:**
   * Klasördeki **`tvye-yukle.bat`** dosyasına çift tıklayın.
   * Araç otomatik olarak yerel ağdaki Samsung TV'nizi bulacaktır.
   * Yön tuşlarıyla TV'nizi ve ardından **`akilli-ev.wgt`** dosyasını seçin.
   * Gerekirse tarayıcıda Samsung hesabınıza bir defalık giriş yapmanız istenir; araç sertifikayı kendisi oluşturur ve uygulamayı TV'ye yükler.

---

## 🎮 Kumanda Kontrolleri

* **▲ ▼ ◄ ► (Yön Tuşları):** Kartlar ve düğmeler arasında gezinir.
* **OK / SEÇ:** Seçili cihazı açar/kapatır veya senaryoyu etkinleştirir.
* **GERİ:** Uygulamadan çıkar.
