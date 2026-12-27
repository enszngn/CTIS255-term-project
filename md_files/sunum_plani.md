# Sunum Planı (15 Dakika — 3 Kişi)

> **Ekip:** Enes Zengin · Denizalp Sağlık · Ege Karaer
> Rolleri (Kişi 1 / 2 / 3) aranızda paylaşın.

---

## Dağılım (Birbirine Bağlı Dosyalara Göre)

Dosyaları satır sayısına göre değil, **birbiriyle konuşan parçalara göre** böldük. Böylece sunum sırasında sürekli başka kişinin dosyasına atlamak zorunda kalmazsınız.

| Kişi | Dosyalar | Neden Birlikte? | Süre |
|---|---|---|---:|
| **Açılış** *(Kişi 1)* | *(Genel bakış)* | Proje amacı ve tek cümlelik akış | ~45 sn |
| **Kişi 1** — Arayüz, Özet & Bütçe | `app.js`, `dashboard.js`, `budget.js` | Ortak yönetim, tüm panelleri yenileme ve seçili ay ekranları | ~2.5 dk |
| **Kişi 2** — İşlem Yönetimi & Ortak UI | `form.js`, `transactions.js`, `ui.js` | Ekle/düzenle (`form`) ↔ listele/ara/sil (`transactions`) + kullandıkları modal/toast/hata/bar yardımcıları (`ui`) | ~2.5 dk |
| **Kişi 3** — Veri, Hesaplama & Raporlar | `storage.js`, `calc.js`, `data.js`, `reports.js` | `parseData` ↔ `calc` doğrulama/hesaplama ↔ JSON yedekleme & yıllık grafik | ~3 dk |
| **Kapanış** *(Kişi 3)* | *(Kısa özet)* | Toparlama ve soru almaya geçiş | ~30 sn |
| **Soru-Cevap** *(Hepimiz)* | — | Hoca soruları ve küçük canlı değişiklik | ~5.5 dk |

---

## Ortak Hızlı Referans (Herkes Bilsin)

**4 temel değişken:**

| Değişken | Ne tutar | Dosya |
|---|---|---|
| `appData` | Bütün işlemler ve bütçeler | [storage.js](../js/storage.js#L14) |
| `selectedCurrency` | `"TRY"` veya `"USD"` | [storage.js](../js/storage.js#L15) |
| `selectedMonth` | Dashboard ve Budget'ın ayı, ör. `"2026-12"` | [app.js](../js/app.js#L6) |
| `selectedYear` | Reports'un yılı, ör. `"2026"` | [app.js](../js/app.js#L7) |

**İçini açmadan bilinmesi gereken ortak fonksiyonlar:**

| Fonksiyon | Ne yapar |
|---|---|
| `getTransactionsIn(liste, "2026-12")` | O ayın (veya yılın `"2026"`) işlemlerini verir ([calc.js](../js/calc.js#L18)) |
| `getTotals(liste)` | `{ income, expenses, net }` döndürür ([calc.js](../js/calc.js#L35)) |
| `formatMoney(85.5)` | Seçili kura göre `₺85,50` (veya `$1.71`) yazısını verir ([calc.js](../js/calc.js#L169)) |
| `createElement("p", "muted", "yazı")` | `textContent` ile güvenli yeni HTML elemanı üretir ([ui.js](../js/ui.js#L12)) |
| `setFieldError("amount", "mesaj")` | Alanın altına hata yazar, `""` hatayı temizler ([ui.js](../js/ui.js#L22)) |
| `openModal` / `closeModal` | Modal pencereyi açar / kapatır ([ui.js](../js/ui.js#L90-L109)) |
| `askConfirmation(soru, buton, işlem)` | Onay penceresi açar, kırmızı butona basılırsa işlemi çalıştırır ([ui.js](../js/ui.js#L116)) |

---

## Sunumdan 5 Dakika Önce

- [ ] `index.html` dosyasını **çift tıklayarak (`file://`)** açın (`file://` ve Live Server'ın `localStorage`'ı ayrıdır).
- [ ] **Data → Import** ile `data/sample.json` dosyasını yükleyin (2025–2026 arası 24 ay, 392 işlem, bütçe aşımı olan aylar hazır).
- [ ] Sayfayı yenileyip (`F5`) verinin kaldığını kontrol edin.
- [ ] VS Code'da kendi dosyalarınızı sekmelerde açık tutun.
- [ ] Tarayıcıda DevTools (`F12`) telefon görünümünü (`375px`) hazır edin.

---

## Açılış — Kişi 1 (~45 sn)

**Anlatılacak 3 kısa madde:**
1. Projemiz **Student Budget Manager** (Enes Zengin, Denizalp Sağlık, Ege Karaer). Öğrencilerin gelir/giderini, aylık bütçesini ve yıllık raporunu tek yerde takip etmesini sağlar.
2. Sadece **HTML, CSS, vanilla JS ve DOM API** kullandık. Framework, CDN, `fetch` veya ES module yok; çift tıklayınca (`file://`) direkt çalışıyor, veriler `localStorage`'da tutuluyor.
3. **Bütün uygulamanın tek akışı:**
   > Kullanıcı tıklar → `appData` değişir → `saveData()` kaydeder → `refreshApp()` tüm ekranları yeniler.

---

## Kişi 1 — Arayüz, Özet & Bütçe (~2.5 dk)

**Dosyalar:** [app.js](../js/app.js) · [dashboard.js](../js/dashboard.js) · [budget.js](../js/budget.js)

### Demoda Göster
1. **Dashboard (`Dec 2026`):** Yeşil kart (net, `↑` gelir, `↓` gider, bütçe çubuğu), **Categories** barları, sağdaki son 4 işlem (**Recent**).
2. **Ay Seçici:** `‹ ›` oklarıyla 1 ay ileri/geri git. Sonra ortadaki ay adına tıkla → açılır pencereden `2025 → Sep` (bütçe aşımı) ve `2025 → Aug` (limitsiz) seç.
3. **Budget Paneli:** Aynı ayın senkron geldiğini göster:
   - `2025-08` → limit yok (`Set a budget`)
   - `2026-12` → normal (<%80)
   - `2026-08` → sarı uyarı (%80–100)
   - `2026-09` → kırmızı aşım (>%100)
4. **Kur & Mobil:** Sol alttan `Currency (₺)` → `$ USD` yap, tüm rakamların anında değiştiğini göster (sonra `₺ TRY`'ye dön). Ekranı daraltıp alt menü, `More` ve sabit `+ Expense` butonunu göster.

### Kodda Kısa Bakılacak Yerler
- `app.js`: [refreshApp()](../js/app.js#L14-L26), [saveAndRefresh()](../js/app.js#L29-L33) ve `#app` üzerindeki tek **Event Delegation** ([L165-L200](../js/app.js#L165-L200)).
- `dashboard.js`: Kategoriye tıklayınca Transactions'a filtreli gitme, Recent'a tıklayınca düzenleme açma.
- `budget.js`: [renderBudget()](../js/budget.js#L6-L29) (4 bütçe durumu) ve onaylı limit silme.

> **Kişi 2'ye geçiş:** *"Ana ekran, menü ve bütçe böyle çalışıyor. Şimdi işlem ekleme, düzenleme, arama, filtre, silme ve ortak arayüz parçalarını (modal, toast, barlar) [Kişi 2] gösterecek."*

---

## Kişi 2 — İşlem Yönetimi & Ortak UI (~2.5 dk)

**Dosyalar:** [form.js](../js/form.js) · [transactions.js](../js/transactions.js) · [ui.js](../js/ui.js)

### Demoda Göster
1. **Doğrulama:** `+ Expense` → boşken `Save` bas → 4 alanda kırmızı kenarlık ve hata mesajı. Yazmaya başlayınca hatanın hemen silindiğini göster.
2. **Tip Değişimi:** `Income` / `Expense` arasında geç → kategori butonlarının değiştiğini göster (9 gider / 4 gelir).
3. **Ekleme:** Expense → `Food` → tutar `150` → açıklama `"Işık kahve"` → `Enter` ile kaydet (`Expense added`).
4. **Düzenleme:** Eklediğin kayda tıkla, tutarı değiştirip kaydet (yeni kayıt eklenmez, aynı ID güncellenir).
5. **Türkçe Arama & Filtre:** Transactions'ta aramaya `"isik"` yaz → `"Işık kahve"` bulunsun. Tip/kategori/ay filtresi ve tarih/tutar sıralamasını dene. Olmayan bir şey yazıp `No transactions found` + `Clear filters` göster.
6. **Onaylı Silme:** Eklediğin test kaydında `Delete` → onay penceresi → kırmızı `Delete` → satırın solarak kaybolması.

### Kodda Kısa Bakılacak Yerler
- `form.js`: Tek modal hem ekleme hem düzenleme (`editingId === null` kontrolü — [openTransactionForm()](../js/form.js#L17-L43)) ve `submit` içindeki 4 adım ([L103-L149](../js/form.js#L103-L149)).
- `transactions.js`: [renderTransactions()](../js/transactions.js#L74-L119) (4 filtre + Türkçe arama + sıralama), `#transactionRows` **Event Delegation** ve silme animasyonu ([L123-L148](../js/transactions.js#L123-L148)).
- `ui.js`: Birden çok ekranın ortak kullandığı yardımcılar — [createElement()](../js/ui.js#L12-L19) (`textContent` ile XSS güvenliği), [setFieldError()](../js/ui.js#L22-L26), [updateBudgetBar()](../js/ui.js#L41-L45), [renderCategoryBars()](../js/ui.js#L48-L72) (Dashboard ve Reports'ta ortak), [showToast()](../js/ui.js#L77-L85), [openModal() / closeModal() / askConfirmation()](../js/ui.js#L90-L121).

> **Kişi 3'e geçiş:** *"Gördüğünüz işlemlerin nasıl saklandığını, doğrulandığını, dolar dönüşümü dahil tüm hesaplamaları ve yıllık raporları şimdi [Kişi 3] anlatacak."*

---

## Kişi 3 — Veri, Hesaplama & Raporlar (~3 dk)

**Dosyalar:** [storage.js](../js/storage.js) · [calc.js](../js/calc.js) · [data.js](../js/data.js) · [reports.js](../js/reports.js)

### Demoda Göster
1. **Kalıcılık:** *"Tüm değişiklikler `localStorage`'a otomatik kaydediliyor, sayfa yenilense de gitmiyor."* (İstersen kısaca `F5` at.)
2. **Reports (`2026`):** Yıllık net/gelir/gider, `Avg expenses`, `Highest expenses: Sep (...)`, yan yana gelir/gider bar grafiği, aylık tablo + `Total` satırı ve ortak kategori barları.
3. **Kısayol:** Grafikte veya tabloda bir aya (ör. `Jul`) tıkla → o ayın Dashboard'u açılsın.
4. **Boş Yıl:** Oklarla `2024` veya `2027`'ye geç → `NaN` / `Infinity` yok.
5. **Data Paneli:** `Export` ile JSON indir. `Import` ile geçerli bir dosyada onay sorusunu (`Replace 392 transactions with ...`) göster; bozuk dosyada `"Invalid file"` deyip mevcut veriye dokunmadığını söyle.
6. **Team Paneli:** Ekip isimlerini kısaca göster.

### Kodda Kısa Bakılacak Yerler
- `storage.js`: Tek `appData` nesnesi ve kategoriler ([L6-L15](../js/storage.js#L6-L15)), `try/catch`'li `saveData()`/`loadData()` ([L33-L55](../js/storage.js#L33-L55)) ve JSON doğrulayan 3 adımlı [parseData()](../js/storage.js#L69-L121).
- `calc.js`: Ekrana dokunmayan saf fonksiyonlar:
  - [roundMoney()](../js/calc.js#L13-L15) — ondalık sapmayı önler
  - [getBudgetStatus()](../js/calc.js#L65-L75) — `<%80` / `%80–100` / `>%100`
  - [getYearReport()](../js/calc.js#L79-L108) — ortalama için **işlem olan ay sayısına** (`activeMonths`) böler
  - [isRealDate()](../js/calc.js#L153-L159) — `2026-02-31` gibi sahte tarihleri yakalar
  - [formatMoney()](../js/calc.js#L169-L179) & [getAmountToSave()](../js/calc.js#L251-L257) — `USD_RATE = 50`; veriler hep TL saklanır
  - [normalizeText()](../js/calc.js#L262-L275) — Türkçe karakter duyarsız arama
- `data.js`: Export (`Blob` — [L8-L24](../js/data.js#L8-L24)) ve Import (`FileReader` + `parseData` — [L29-L73](../js/data.js#L29-L73)).
- `reports.js`: [renderMonthChart()](../js/reports.js#L23-L56) (`tallest === 0` `NaN` koruması) ve aya tıklayınca Dashboard açma ([L91-L98](../js/reports.js#L91-L98)).

---

## Kapanış — Kişi 3 (~30 sn)

> "Özetle; projemiz tüm gereksinimleri, çift tıklayarak (`file://`) çalışma şartını ve ders kapsamını karşılıyor. Veri (`storage`), hesaplama (`calc`), ortak arayüz (`ui`) ve her ekran kendi dosyasında olduğu için okuması ve değiştirmesi kolay. **Dinlediğiniz için teşekkürler, sorularınızı alabiliriz.**"

---

## Hızlı Soru-Cevap Kartı

| Hoca Sorarsa | Kısa Cevap | Kim? |
|---|---|---|
| Neden `innerHTML` yok? | XSS güvenliği; `createElement` + `textContent` kullanıcı metnini düz yazı olarak basar. | Kişi 2 |
| Ekranlar yenilemesiz nasıl güncelleniyor? | `saveAndRefresh()` kaydedip `refreshApp()` ile 4 paneli birden tekrar çizer. | Kişi 1 |
| Event Delegation nerede var? | Kategori butonları (`form`, `dashboard`), tablo satırları (`transactions`), rapor ayları (`reports`) ve ortak butonlar (`app`) üst kapsayıcıda tek listener ile dinlenir. | Kişi 1 / 2 |
| Tarihler neden `"YYYY-MM-DD"` string? | Saat dilimi kayması olmasın, ay filtreleme (`date.slice(0, 7)`) ve sıralama kolay olsun diye. | Kişi 2 / 3 |
| Türkçe arama nasıl çalışıyor? | `normalizeText()` hem aramayı hem açıklamayı düz küçük harfe (`I/ı/İ → i`, `Ş/ş → s`...) çevirir. | Kişi 2 / 3 |
| Ortalama gider neden 12'ye bölünmüyor? | Eksik aylar ortalamayı düşürür; sadece işlemi olan ay sayısına (`activeMonths`) bölünüyor. | Kişi 3 |
| Dolar modunda veri bozuluyor mu? | Hayır, hep TL tutulur (`USD_RATE = 50`). Dolar yuvarlandığı için geri çevirince tutar değişebilirdi (`59,99 → 60`); `getAmountToSave()` yazı değişmediyse eski TL tutarını aynen korur. | Kişi 3 |
| Bozuk JSON yüklenirse ne olur? | `parseData()` `null` döner, `"Invalid file"` yazar, mevcut veriye dokunmaz. | Kişi 3 |
| `script` sırası neden böyle? | ES module yok; önce temel katmanlar (`storage`, `calc`, `ui`), sonra paneller, en son `app.js` yüklenir. | Kişi 1 |
| Kayıt başarısız olursa ne olur? | `saveData()` `try/catch` içinde `false` döndürür; `saveAndRefresh()` de toast olarak `"Could not save"` gösterir. | Kişi 3 |
| `isRealDate()` tam olarak ne yapıyor? | JavaScript `2026-02-31`'i 3 Mart'a çevirir. Tarihi tekrar yazıya (`toDateText`) çevirip ilk hâliyle karşılaştırırız; farklıysa gerçek tarih değildir. | Kişi 3 |

---

## Canlı Küçük Değişiklik Hızlı Tablosu

| İstenirse | Dosya & Satır | Değişecek Yer |
|---|---|---|
| Dolar kurunu değiştir | [calc.js:3](../js/calc.js#L3) | `const USD_RATE = 50;` |
| Sarı uyarı eşiği (%80 → %75) | [calc.js:71](../js/calc.js#L71) | `if (percent >= 80)` |
| Recent işlem sayısı (4 → 6) | [dashboard.js:3](../js/dashboard.js#L3) | `const RECENT_COUNT = 4;` |
| Toast süresi (2.5 sn → 4 sn) | [ui.js:3](../js/ui.js#L3) | `const TOAST_TIME = 2500;` |
| Yeni gider kategorisi ekle | [storage.js:6-10](../js/storage.js#L6-L10) | `EXPENSE_CATEGORIES` dizisi (form + filtre otomatik güncellenir) |
| Ana yeşil rengi değiştir | [style.css:4](../css/style.css#L4) | `--brand: #1F5C43;` |
| Silme animasyon süresi | [transactions.js:10](../js/transactions.js#L10) | `const ROW_LEAVE_TIME = 200;` |

> **Küçük not:** [ui.js:94](../js/ui.js#L94) ve [L105](../js/ui.js#L105)'te `inert = true/false` var; hoca sorarsa *"modal açıkken arka planı tıklamaya ve `Tab` ile geçmeye kilitliyor"* diye cevaplayın.
