# 🌍 Öğren · Öğret · Kazan (Learn · Teach · Earn)

**Düşük bağlantılı ve gelişmekte olan bölgeler için, akran eğitmen yetiştiren, ölçülebilir ve çıktıya bağlı ödeme yapan çevrimdışı öncelikli eğitim platformu — çalışan demo.**

> **Canlı demo:** _GitHub Pages yayınlandıktan sonra buraya link eklenecek._

## Problem
Gelişmekte olan bölgelerde nitelikli eğitime erişim sınırlı, internet kesintili ve eğitmen sayısı yetersiz. Mevcut çözümler ya sürekli internet gerektirir ya da eğitim kalitesini ölçemez.

## Çözüm
Gönüllülerle başlayan **“eğit, eğitmen ol, kazan”** döngüsü:

1. **Öğren:** Video modüller ve sınavlarla temel beceriler (dijital okuryazarlık, temel sağlık).
2. **Doğrulan:** Modül sınavları, pratik görev (mentör onaylı) ve gözetimli final sınavı.
3. **Öğret:** Doğrulanmış kişiler eğitmen olur ve kendi öğrenci gruplarını eğitir.
4. **Kazan:** Ödeme, beğeniye değil **ölçülmüş öğrenme çıktısına** bağlıdır.

### Seviyeler
| Seviye | Koşul |
|---|---|
| 1. Öğrenen | Kayıt |
| 2. Sertifikalı Asistan | En az 3 modül sınavı ≥ %80 |
| 3. Eğitmen | Tüm modüller + onaylı pratik görevler + gözetimli final |
| 4. Kıdemli Eğitmen / Mentör | Puan ≥ 85 ve ≥ 25 öğrenci |
| 5. Bölge Lideri | Yönetici ataması |

### Şeffaf puanlama (ağırlıklar yönetici panelinden değiştirilebilir)
| Bileşen | Varsayılan ağırlık |
|---|---|
| Modül sınavları | %30 |
| Pratik görev | %20 |
| Öğrencilerin sınav başarısı | %30 |
| Devam / tamamlama | %10 |
| Öğrenci geri bildirimi | %10 |

Ödeme uygunluğu: eğitmen seviyesi + puan eşiği + en az öğrenci sayısı + tüm kayıtların merkezle senkronize olması.

## Çevrimdışı öncelikli (offline-first)
- Videolar cihaza yüklenir (IndexedDB) ve internetsiz oynar.
- Sınavlar ve görevler çevrimdışı yapılır, sonuçlar cihazda birikir (**store-and-forward**).
- Bağlantı gelince **Senkronize et** ile merkeze gönderilir; bekleyen kayıtlar ödemeyi ve mentör görünürlüğünü etkiler.
- Service worker uygulama kabuğunu önbelleğe alır.

## Demoyu deneme (3 dakika)
1. **Öğrenen:** Bir modülü aç → “Videoyu izledim” (isteğe bağlı kendi videonu yükle) → sınava gir.
2. **Çevrimdışı:** Üstten “Çevrimdışı”ya geç, bir görev gönder → senkronize edene kadar mentörde görünmediğini gör.
3. **Mentör:** Pratik görevi puanla, gözetimli finali onayla.
4. **Eğitmen:** Puan dağılımını, “ödemeye X puan kaldı” göstergesini ve öğrenci grubunu incele.
5. **Yönetici:** Ağırlıkları oynat, ödeme uygunluğunu ve onay akışını gör.

Hızlı yol: **⚡ Hızlı demo** tüm eğitimi tamamlanmış bir eğitmen profili yükler.

## Demoda simüle edilenler (dürüst sınırlar)
- Gerçek ödeme yapılmaz (yerel mobil para entegrasyonu planlanır).
- Gözetimli final ve mentör, aynı kişinin farklı rolleri olarak simüle edilir.
- Çoklu kullanıcı senkronizasyonu yoktur; veriler yalnızca bu tarayıcıda tutulur.
- Yüklenen videolar başka cihazlara gitmez.

## Teknoloji
Saf HTML, CSS ve JavaScript (derleme adımı yok). `localStorage`, `IndexedDB`, Service Worker.

## Yerelde çalıştırma
Herhangi bir statik sunucu yeterlidir:
```
python -m http.server 8000
```
Sonra `http://localhost:8000` adresini aç.

## Yol haritası
- Sunucu tarafı senkronizasyon ve çoklu kullanıcı
- Yerel mini sunucu (LAN) ile merkezlerde internetsiz dağıtım
- Mobil para ile gerçek ödeme
- Daha fazla konu ve dil, yerel dublaj
- Sahtecilik önleme: imzalı sonuçlar, rastgele soru havuzu, gözetimli sınav

## Etki
BM Sürdürülebilir Kalkınma Hedefleri: **SDG 4** (nitelikli eğitim) ve **SDG 8** (insana yakışır iş).

## Lisans
MIT
