# Python Kod Editörü ve Oyunlaştırma Platformu

Vanilla JS + Pyodide ile tarayıcıda çalışan Python editörü. Görev tabanlı puanlama, seviye ve görev haritası içerir.

## Özellikler
- Pyodide ile gerçek Python çalışma zamanı
- Görevler (`tasks.json`) üzerinden dinamik yükleme
- Çalıştır / Sıfırla / İpucu butonları, klavye kısayolları (Ctrl+Enter, Ctrl+R)
- Doğru/yanlış çıktı karşılaştırma, konfeti animasyonu
- Puan ve seviye sistemi (+ seviye rozeti)
- Günlük deneme/başarı istatistikleri (localStorage)
- Görev haritası (kategori bazlı grid + genel ilerleme yüzdesi)
- Koyu/açık tema
- Loglama ve JSON olarak dışa aktarma

## Kurulum & Çalıştırma
1. Depoyu indirin veya proje klasörüne girin.
2. Basit bir HTTP sunucusu başlatın:
   ```bash
   # Python 3 ile
   python3 -m http.server 8080
   ```
3. Tarayıcıdan açın: `http://localhost:8080`

> Not: Pyodide CDN üzerinden yüklendiği için ilk açılışta 10-30 sn sürebilir.

## Kullanım
- Sol panelden görev seçin, örnek kod editöre otomatik gelir.
- "Çalıştır" ile kodu çalıştırın, sağ panelde çıktıyı görün.
- Çıktı doğruysa puan kazanır, görev tamamlanır ve konfeti oynar.
- "🗺️ Harita" ile görev haritasını açabilir, kategorilere göre gezebilirsiniz.
- "📥 Log İndir" ile görev denemelerini JSON olarak indirebilirsiniz.

## Proje Yapısı
```
editor/
├─ index.html
├─ style.css
├─ script.js               # type="module"
├─ tasks.json
├─ modules/
│  ├─ stats.js             # günlük istatistik yardımcıları
│  ├─ logging.js           # görev loglama ve export
│  └─ progress.js          # seviye ve ilerleme hesapları
└─ animations/
   └─ README.md
```

## Geliştirme Notları
- Editör şu an `textarea` tabanlıdır. CodeMirror entegrasyonu için ileride `editor/` bileşeni ayrıştırılabilir.
- Karşılaştırma şu an birebir eşitlik ile yapılır. İsterseniz whitespace normalizasyonu, büyük/küçük harf duyarsızlık gibi opsiyonlar eklenebilir.
- Aynı görevi tekrar çözmede puan verilmez (tamamlanmış görev listesi kontrolü).

## Yayınlama (GitHub Pages)
1. Bu klasörü bir GitHub reposuna gönderin.
2. İki popüler yöntem:
   - "docs" klasörü yöntemi:
     - Kökte `docs/` oluşturup tüm dosyaları buraya kopyalayın ya da build script ile taşıyın
     - Repo ayarlarından Pages kaynak olarak `main` branch / `docs` klasörünü seçin
   - `gh-pages` branch yöntemi:
     - `gh-pages` branch'ine statik dosyaları atın
     - Repo ayarlarından Pages kaynak olarak `gh-pages` branch'ini seçin
3. Jekyll devre dışı bırakmak için isterseniz köke `.nojekyll` dosyası ekleyin.

## Lisans
Proje sahibi tarafından belirlenecek.