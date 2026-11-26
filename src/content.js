/* ==========================================================================
   DERS İÇERİĞİ — 4. Sınıf "Robi ile Bilgisayarın İçine Yolculuk" (3–4. Hafta)
   Her parçanın kendi mini oyunu var; asıl amaç parçaların görevini öğretmek.
   ========================================================================== */

export const SIRA = ['cpu', 'ram', 'storage', 'motherboard', 'psu'];

export const PARCALAR = {
  cpu: {
    ad: 'İşlemci',
    alt: 'CPU · Merkezi İşlem Birimi',
    ikon: '◆',
    renk: '#4fe3ff',
    gorev: 'Komutları yürütür',
    maddeler: [
      'Komutları sırayla yürütür: topla, karşılaştır, aç, kaydet.',
      '“3 + 4” ve “12 ile 18’i karşılaştır” gibi işleri o yapar.',
      'Fotoğrafın piksellerini karşılaştıran da işlemcidir.',
      'Saniyede milyarlarca komut yürütebilir.',
    ],
    benzetme: 'Orkestra şefi gibidir: her komutu sırayla yönetir.',
    gercek: 'İşlemci insan gibi düşünmez. Kendisine verilen komutları çok hızlı uygular.',
    oyun: {
      ad: 'Komut Akışı',
      tur: 'Refleks uçuşu',
      aciklama: 'Robi ile komut kapılarından geç. Her kapı bir komuttur; 8 komutu yürüt.',
      kazanim: 'İşlemci, kendisine verilen komutları arka arkaya yürütür.',
    },
  },
  ram: {
    ad: 'RAM',
    alt: 'Geçici çalışma belleği',
    ikon: '▤',
    renk: '#ffb454',
    gorev: 'Çalışma verisini geçici tutar',
    maddeler: [
      'Açık fotoğrafın çalışma kopyasını tutar.',
      'İşlemci hızlı erişsin diye veriyi hazır bekletir.',
      'Elektrik kesilince içindeki veri silinir.',
      'Masa gibidir: üzerinde çalışırsın, kaldırınca toplanır.',
    ],
    benzetme: 'Çalışma masası gibidir: iş bitince üzerindekiler toplanır.',
    gercek: 'RAM ne kadar büyükse, aynı anda o kadar çok program ve fotoğraf açık tutulabilir.',
    oyun: {
      ad: 'Hafıza Masası',
      tur: 'Hafıza oyunu',
      aciklama: 'Veri kartlarının sırasını hatırla ve tekrarla. Sonunda elektrik kesilince ne olduğunu gör.',
      kazanim: 'RAM çalışma verisini geçici tutar; elektrik gidince boşalır.',
    },
  },
  storage: {
    ad: 'Depolama',
    alt: 'SSD · Kalıcı arşiv',
    ikon: '▣',
    renk: '#58e6a3',
    gorev: 'Kaydedilmiş dosyaları korur',
    maddeler: [
      'Kaydedilen dosyaları saklar.',
      'Elektrik kesilse de dosyalar burada kalır.',
      'Dolap gibidir: kapatınca içindekiler durur.',
      'Dosyayı açtığında kopyası RAM’e gelir.',
    ],
    benzetme: 'Dolap gibidir: kapağı kapatsan da içindekiler yerinde durur.',
    gercek: 'Depolama yavaştır ama kalıcıdır. RAM hızlıdır ama geçicidir. İkisi bu yüzden birlikte çalışır.',
    oyun: {
      ad: 'Arşiv Sandığı',
      tur: 'Bilgi yarışması',
      aciklama: 'Doğru cevapla sandıkları aç ve dosyaları arşive kilitle. Yanlışta açıklamayı oku.',
      kazanim: 'Kaydetmek, veriyi kalıcı depolamaya yazmaktır; kesinti dosyayı silmez.',
    },
  },
  motherboard: {
    ad: 'Anakart',
    alt: 'Bağlantı yolu',
    ikon: '▦',
    renk: '#a3b8c8',
    gorev: 'Parçaları birbirine bağlar',
    maddeler: [
      'İşlemci, RAM ve depolamayı birbirine bağlar.',
      'Verinin bir parçadan diğerine gitmesini sağlar.',
      'Kendi başına hesaplama yapmaz; yolu açar.',
      'Otobüs gibidir: herkesin geçtiği güzergâh.',
    ],
    benzetme: 'Şehirdeki yollar gibidir: parçalar arasında veri taşır.',
    gercek: 'Anakart olmasa parçalar birbirini duyamazdı. Ama anakartın kendisi fotoğrafı işlemez.',
    oyun: {
      ad: 'Veri Yolu',
      tur: 'Bağlantı bulmacası',
      aciklama: 'Boru parçalarını döndürerek işlemciyi RAM’e ve SSD’ye bağla. Veri yolu tamamlanınca veri akar.',
      kazanim: 'Anakart, parçalar arasındaki veri yolunu kurar; hesaplamayı yapmaz.',
    },
  },
  psu: {
    ad: 'Güç Kaynağı',
    alt: 'PSU · Elektrik',
    ikon: '⚡',
    renk: '#ff8f6b',
    gorev: 'Parçalara elektrik verir',
    maddeler: [
      'Elektriği parçaların kullanabileceği hâle getirir.',
      'Elektrik kesilince bilgisayar durur.',
      'RAM’deki çalışma verisi bu anda kaybolur.',
      'Depolamadaki dosyalar elektriksiz de durur.',
    ],
    benzetme: 'Kalp gibidir: tüm parçalara enerji pompalar.',
    gercek: 'Güç kaynağı veriyi saklamaz; yalnızca enerji verir. Veri saklamak depolamanın görevidir.',
    oyun: {
      ad: 'Güç Dengesi',
      tur: 'Denge oyunu',
      aciklama: 'Elektrik dalgalanırken gücü yeşil bölgede tut. 25 saniye kesintisiz dayan.',
      kazanim: 'Güç kaynağı tüm parçalara elektrik verir; kesinti RAM’i boşaltır.',
    },
  },
};

/* ------------------------------------ depolama oyunu: sandık yarışması soruları */
export const DEPOLAMA_SORULARI = [
  {
    soru: 'Kaydettiğimiz uzay fotoğrafı elektrik kesilince ne olur?',
    secenekler: ['Depolamada korunur', 'RAM’e taşınır', 'Silinir', 'İşlemcide bekler'],
    dogru: 0,
    aciklama: 'Depolama kalıcıdır. Kaydedilmiş dosya elektrik kesilse de SSD’de kalır.',
  },
  {
    soru: 'Dün kaydettiğimiz fotoğrafı bugün açtığımızda dosya ilk olarak nereden okunur?',
    secenekler: ['RAM’den', 'Depolamadan (SSD)', 'İşlemciden', 'Güç kaynağından'],
    dogru: 1,
    aciklama: 'Dosya depolamada durur. Açıldığında çalışma kopyası RAM’e gelir.',
  },
  {
    soru: '“Kaydet” demek ne demektir?',
    secenekler: ['Ekranı kapatmak', 'Veriyi kalıcı depolamaya yazmak', 'Fotoğrafı büyütmek', 'RAM’i boşaltmak'],
    dogru: 1,
    aciklama: 'Kaydetmek, çalışma verisini depolamaya yazmaktır. Böylece elektrik kesilse de korunur.',
  },
  {
    soru: 'RAM ile SSD arasındaki en önemli fark nedir?',
    secenekler: ['RAM kalıcı, SSD geçicidir', 'İkisi de aynıdır', 'RAM geçici, SSD kalıcıdır', 'SSD yalnızca oyun içindir'],
    dogru: 2,
    aciklama: 'RAM hızlı ama geçicidir; SSD kalıcıdır. Çalışırken RAM, kaydederken depolama kullanılır.',
  },
  {
    soru: '“Kaydet” komutunu kim yürütür, dosya nereye yazılır?',
    secenekler: ['İşlemci yürütür, depolamaya yazılır', 'Depolama yürütür, işlemciye yazılır', 'RAM yürütür, anakarta yazılır', 'Güç kaynağı yazar'],
    dogru: 0,
    aciklama: 'Kaydetme bir komuttur: işlemci yürütür, dosya depolamaya yazılır.',
  },
  {
    soru: 'Neden anlamlı bir dosya adı kullanırız?',
    secenekler: ['Dosya daha hızlı açılsın diye', 'Sonra dosyayı kolay bulmak için', 'Depolama büyüsün diye', 'RAM boşalsın diye'],
    dogru: 1,
    aciklama: 'Anlamlı ad, kaydettiğin dosyayı sonra kolayca bulmanı sağlar.',
  },
];

/* ------------------------------------------------------ final değerlendirme */
export const FINAL_TEST = [
  {
    soru: 'Fotoğrafın üzerinde çalışırken yaptığımız değişiklikler, kaydetmeden önce nerede durur?',
    secenekler: ['RAM’de', 'SSD’de', 'Anakartta', 'Güç kaynağında'],
    dogru: 0,
    aciklama: 'Kaydedilmemiş çalışma verisi RAM’de tutulur; bu yüzden elektrik kesilirse kaybolur.',
  },
  {
    soru: '“12 ile 18’i karşılaştır” komutunu hangi parça yürütür?',
    secenekler: ['İşlemci', 'RAM', 'Depolama', 'Güç kaynağı'],
    dogru: 0,
    aciklama: 'Karşılaştırma bir komuttur; komutları işlemci yürütür.',
  },
  {
    soru: 'Anakartın görevi nedir?',
    secenekler: ['Fotoğrafı işler', 'Parçaları birbirine bağlar ve veri yolunu sağlar', 'Dosyaları saklar', 'Elektrik üretir'],
    dogru: 1,
    aciklama: 'Anakart parçalar arasındaki bağlantıyı kurar. Hesaplamayı işlemci, saklamayı depolama yapar.',
  },
  {
    soru: 'Elektrik kesildiğinde hangisi kaybolur?',
    secenekler: ['SSD’deki kayıtlı dosya', 'RAM’deki kaydedilmemiş çalışma', 'Anakart', 'Güç kaynağı'],
    dogru: 1,
    aciklama: 'RAM geçicidir. Kaydedilmemiş çalışma elektrik kesilince silinir.',
  },
  {
    soru: 'Güç kaynağı veriyi saklar mı?',
    secenekler: ['Evet, tüm dosyaları saklar', 'Hayır; yalnızca parçalara elektrik verir', 'Yalnızca fotoğrafları saklar', 'RAM yerine çalışır'],
    dogru: 1,
    aciklama: 'Güç kaynağı enerji verir, veri saklamaz. Veri depolamada tutulur.',
  },
  {
    soru: 'Fotoğrafı işlerken sırasıyla hangi iki parça birlikte çalışır?',
    secenekler: ['İşlemci komutu yürütür, RAM veriyi tutar', 'Depolama komutu yürütür, RAM saklar', 'Anakart hesaplar, PSU saklar', 'Güç kaynağı işler, SSD karşılaştırır'],
    dogru: 0,
    aciklama: 'İşlemci komutları yürütür; çalışma verisi RAM’de bekletilir.',
  },
];

export const FINAL_GECME = 4;
