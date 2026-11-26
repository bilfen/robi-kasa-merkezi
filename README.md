# Robi · Kasa Merkezi

4. sınıf **Bilgisayar Bilimcisi** dersi (3–4. hafta) için 3B etkinlik.
Öğrenci gerçekçi açık bir bilgisayar kasasının içine bakar; her parçaya tıklayınca
**o parçayı öğreten ayrı bir mini oyun** açılır. Amaç parçaların görevini oynayarak öğretmek.

## Parça → oyun

| Parça | Oyun | Ne öğretir |
|---|---|---|
| İşlemci | Komut Akışı (refleks uçuşu) | Komutları sırayla yürütür |
| RAM | Hafıza Masası (sıra hatırlama) | Çalışma verisi geçicidir, elektrik kesilince boşalır |
| Depolama | Arşiv Sandığı (bilgi yarışması) | Kaydedilen dosya kalıcıdır |
| Anakart | Veri Yolu (boru bulmacası) | Parçalar arasındaki bağlantıyı kurar |
| Güç Kaynağı | Güç Dengesi (denge oyunu) | Parçalara elektrik verir, kesinti RAM'i boşaltır |

Beş parça bitince 6 soruluk final değerlendirmesi ve indirilebilir `.txt` öğrenci raporu açılır.

## Kullanım

- Fareyle sürükle: kasayı döndür · Tekerlek: yakınlaş
- Parçaya veya etiketine tıkla: oyunu aç
- `Esc`: genel görünüme dön

## Geliştirme

```bash
bun install
bun run dev     # http://127.0.0.1:5173
bun run build   # dist/
```

Statik çıktı `dist/` içindedir; harici CDN kullanılmaz (okulda çevrimdışı çalışır).
GitHub Pages için `.github/workflows/pages.yml` hazırdır: `main` dalına push edince site yayınlanır.
