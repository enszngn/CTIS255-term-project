# Student Budget Manager: JS Sunum Rehberi

Satır satır ezberlemeyin. Önce **ortak akışı**, sonra **kendi dosyanızı** öğrenin.

## 1. Bütün uygulamanın akışı

> Kullanıcı tıklar → `appData` değişir → `saveData()` kaydeder → `refreshApp()` bütün ekranları yeniden çizer

Ekleme, düzenleme, silme, bütçe ve import hep böyle çalışır. `saveAndRefresh("mesaj")` son iki adımı birlikte yapar ve mesajı gösterir. Sadece silme ikisini ayrı çağırır, çünkü ekranı yenilemeden önce satırın solma animasyonunu bekler.

**Bilmeniz gereken 4 değişken:**

| Değişken | Ne tutar | Dosya |
|---|---|---|
| `appData` | Bütün işlemler ve bütçeler | `storage.js` |
| `selectedCurrency` | `"TRY"` veya `"USD"` | `storage.js` |
| `selectedMonth` | Dashboard ve Budget'ın ayı, ör. `"2026-12"` | `app.js` |
| `selectedYear` | Reports'un yılı, ör. `"2026"` | `app.js` |

## 2. Dosyalar (yüklenme sırasıyla)

| Dosya | Hocaya tek cümle |
|---|---|
| `storage.js` | Veriyi tutar, kontrol eder, `localStorage`'a kaydeder ve geri yükler. |
| `calc.js` | Hesaplar, sıralar ve biçimlendirir. Ekrana ve veriye dokunmaz, sadece sonuç döndürür. |
| `ui.js` | Birden çok ekranın kullandığı parçalar: çubuklar, hata yazısı, pencereler, toast. |
| `form.js` | İşlem ekleme ve düzenleme penceresi. |
| `dashboard.js` | Seçili ayın özeti. |
| `transactions.js` | İşlem listesi: arama, filtre, sıralama, silme. |
| `budget.js` | Aylık limit. |
| `reports.js` | Yıllık özet, grafik ve tablo. |
| `data.js` | JSON Export ve Import. |
| `app.js` | Menü, para birimi, ay seçimi, ekran yenileme ve başlatma. |

`app.js` en sondadır, çünkü uygulamayı başlatır ve o anda diğer bütün fonksiyonların yüklenmiş olması gerekir.

## 3. Kodu okurken

- Bir ekranı anlamak için onun `render...` fonksiyonunu yukarıdan aşağı okuyun. `// 1.`, `// 2.` yorumları adımları gösterir.
- Bir butonu anlamak için dosyada onun `addEventListener` bloğunu bulun. İşin tamamı genelde orada yazar.
- Aşağıdaki ortak fonksiyonların içini açmanız gerekmez, ne yaptıklarını bilmeniz yeter:

| Fonksiyon | Ne yapar |
|---|---|
| `getTransactionsIn(liste, "2026-12")` | O ayın (veya yılın) işlemlerini verir |
| `getTotals(liste)` | `{ income, expenses, net }` verir |
| `formatMoney(85.5)` | `₺85,50` yazısını verir |
| `createElement("p", "muted", "yazı")` | Yeni bir HTML elemanı verir |
| `setFieldError("amount", "mesaj")` | Alanın altına hata yazar, `""` hatayı siler |
| `openModal` / `closeModal` | Pencereyi açar / kapatır |
| `askConfirmation(soru, buton, işlem)` | Onay sorar, "evet" denirse işlemi yapar |

## 4. Önemli işler adım adım

**İşlem kaydetme** (`form.js`, `submit`)
1. Her alanın hatası bulunur.
2. Hatalar gösterilir, hata varsa durulur.
3. Yeni işlem eklenir veya eskisi değiştirilir. `editingId` `null` ise yeni işlemdir.
4. Pencere kapanır, `saveAndRefresh` çalışır.

**İşlem silme** (`transactions.js`, `transactionRows` click)
1. Onay sorulur.
2. `filter` ile o id dışındaki işlemler tutulur ve kaydedilir.
3. Satır 200 ms'de solar, sonra ekran yenilenir.

**Listeleme** (`transactions.js`, `renderTransactions`)
1. Arama ve bütün filtrelere uyanlar bulunur, sıralanır.
2. Her biri için bir tablo satırı oluşturulur.
3. Sonuç sayısı veya "No transactions found" gösterilir.

**Import** (`data.js`)
1. `FileReader` dosyayı okur, `parseData` baştan sona kontrol eder. Hata varsa `Invalid file` yazar ve veri değişmez.
2. Bütçelerin de değişip değişmeyeceği bulunur.
3. Onay sorulur, sonra veri değiştirilir.

**Bütçe durumu** (`calc.js`, `getBudgetStatus`): %80 altı `ok`, %80–100 `warning`, %100 üstü `over`.

## 5. Hocanın sorabileceği sorular

| Soru | Cevap |
|---|---|
| Neden `innerHTML` yok? | Kullanıcının yazdığı metin HTML olarak çalışabilir (XSS). `textContent` onu sadece yazı olarak gösterir. |
| Tarihler neden yazı olarak tutuluyor? | `Date` saat diliminden dolayı bir gün kayabilir. Yazı olunca ay `date.slice(0, 7)` ile alınır, sıralama da doğru çalışır. |
| `isRealDate` ne yapıyor? | JavaScript `2026-02-31`'i 3 Mart'a çevirir. Tarihi tekrar yazıya çevirip ilk haliyle karşılaştırırız; farklıysa tarih gerçek değildir. |
| Ortalama gider neden 12'ye bölünmüyor? | Yalnızca işlem olan aylara bölünür, yoksa yıl bitmeden ortalama düşük çıkar. |
| Dolar modunda veri bozulur mu? | Veri hep TL saklanır, gösterirken 50'ye bölünür. Dolar yuvarlandığı için geri çevirince tutar değişebilirdi (59,99 → 60). `getAmountToSave` yazı değişmediyse eski tutarı korur. |
| Kayıt başarısız olursa? | `saveData()` `false` döndürür ve `Could not save` yazar. |
| Event delegation nerede var? | Sonradan oluşturulan butonlarda: işlem satırları, kategori butonları, grafik ayları. Tek listener üst elemandadır, `event.target.closest("button")` tıklananı bulur. |
| `inert` ne işe yarar? | Pencere açıkken arkadaki sayfa tıklanamaz ve Tab ile gezilemez. |
| Neden birden çok JS dosyası var? | Her ekranın kodu kendi dosyasında durur, ortak olanlar `calc.js` ve `ui.js`'tedir. |
