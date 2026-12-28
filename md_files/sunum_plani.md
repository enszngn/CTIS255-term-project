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

---

## Tüm Tuşlar → Kod Kısayolları

Sunumda *"şu tuşa basınca hangi kod çalışıyor?"* diye aramamak için panel panel tüm butonlar ve ilgili satırlar:

### Menü & Genel
| Tuş | HTML | JS Kodu |
|---|---|---|
| `Dashboard` / `Transactions` / `Budget` / `Reports` / `Data` / `Team` | [index.html:14-21](../index.html#L14-L21) | [app.js:65-75](../js/app.js#L65-L75) |
| `More` *(mobil)* | [index.html:30](../index.html#L30) | [app.js:78-81](../js/app.js#L78-L81) |
| `Currency (₺ / $)` | [index.html:27](../index.html#L27) | [app.js:105-107](../js/app.js#L105-L107) |
| `₺ TRY` / `$ USD` | [index.html:24-25](../index.html#L24-L25) | [app.js:109-119](../js/app.js#L109-L119) |
| `+ Expense` / `+ Income` *(tüm paneller + mobil sabit)* | [index.html:38](../index.html#L38), [L60-L61](../index.html#L60-L61), [L250](../index.html#L250) | [app.js:171-173](../js/app.js#L171-L173) |
| `‹` / `›` *(Ay değiştir — Dashboard & Budget)* | [index.html:44](../index.html#L44), [L46](../index.html#L46), [L138](../index.html#L138), [L140](../index.html#L140) | [app.js:186-188](../js/app.js#L186-L188) |
| Ortadaki ay adı *(Ay seçiciyi aç/kapat)* | [index.html:45](../index.html#L45), [L139](../index.html#L139) | [app.js:175-184](../js/app.js#L175-L184) |
| Ay seçici `‹` / `›` *(Yıl değiştir)* | [index.html:256](../index.html#L256), [L258](../index.html#L258) | [app.js:150-155](../js/app.js#L150-L155) |
| Ay seçici `Jan–Dec` | *(JS ile üretilir)* | [app.js:156-157](../js/app.js#L156-L157) |
| Ay seçici `This month` | [index.html:262](../index.html#L262) | [app.js:158-161](../js/app.js#L158-L161) |
| `Escape` *(Modal ve menüleri kapat)* | — | [app.js:96-101](../js/app.js#L96-L101) |

### Dashboard
| Tuş | HTML | JS Kodu |
|---|---|---|
| `Set a budget` *(limit yokken)* | [index.html:59](../index.html#L59) | [dashboard.js:72-75](../js/dashboard.js#L72-L75) |
| Kategori barı *(filtreli Transactions açar)* | *(JS ile üretilir)* | [dashboard.js:54-59](../js/dashboard.js#L54-L59) |
| `Recent` işlem satırı *(düzenleme açar)* | *(JS ile üretilir)* | [dashboard.js:61-66](../js/dashboard.js#L61-L66) |
| `View all` | [index.html:73](../index.html#L73) | [dashboard.js:68-70](../js/dashboard.js#L68-L70) |

### Transactions
| Tuş / Kontrol | HTML | JS Kodu |
|---|---|---|
| `Search` kutusu *(canlı arama)* | [index.html:84](../index.html#L84) | [transactions.js:154](../js/transactions.js#L154) |
| `Filter` *(mobil)* | [index.html:86](../index.html#L86) | [transactions.js:162-164](../js/transactions.js#L162-L164) |
| `Type` / `Category` / `Month` / `Sort` | [index.html:91-107](../index.html#L91-L107) | [transactions.js:155](../js/transactions.js#L155) |
| `Edit` *(satır/kart)* | *(JS ile üretilir)* | [transactions.js:131-134](../js/transactions.js#L131-L134) |
| `Delete` *(satır/kart)* | *(JS ile üretilir)* | [transactions.js:136-149](../js/transactions.js#L136-L149) |
| `Clear filters` | [index.html:132](../index.html#L132) | [transactions.js:157-159](../js/transactions.js#L157-L159) |

### Budget
| Tuş | HTML | JS Kodu |
|---|---|---|
| `Set a budget` | [index.html:162](../index.html#L162) | [budget.js:49](../js/budget.js#L49) → [openBudgetForm](../js/budget.js#L33-L40) |
| `Edit` | [index.html:163](../index.html#L163) | [budget.js:50](../js/budget.js#L50) → [openBudgetForm](../js/budget.js#L33-L40) |
| `Remove` | [index.html:164](../index.html#L164) | [budget.js:67-72](../js/budget.js#L67-L72) |
| `Save` *(limit formu)* | [index.html:173](../index.html#L173) | [budget.js:57-65](../js/budget.js#L57-L65) |
| `Cancel` *(limit formu)* | [index.html:174](../index.html#L174) | [budget.js:51](../js/budget.js#L51) → [closeBudgetForm](../js/budget.js#L42-L45) |

### Reports
| Tuş | HTML | JS Kodu |
|---|---|---|
| `‹` / `›` *(Yıl değiştir)* | [index.html:182](../index.html#L182), [L184](../index.html#L184) | [app.js:190-197](../js/app.js#L190-L197) |
| Grafik sütunu / Tablo ay adı *(Dashboard açar)* | *(JS ile üretilir)* | [reports.js:92-98](../js/reports.js#L92-L98) |

### Data
| Tuş | HTML | JS Kodu |
|---|---|---|
| `Export` | [index.html:231](../index.html#L231) | [data.js:8-24](../js/data.js#L8-L24) |
| `Import` *(gizli dosya seçiciyi açar)* | [index.html:232](../index.html#L232), [L235](../index.html#L235) | [data.js:29-73](../js/data.js#L29-L73) |

### Modallar (`formModal` & `confirmModal`)
| Tuş | HTML | JS Kodu |
|---|---|---|
| `− Expense` / `+ Income` *(tip seçimi)* | [index.html:271-272](../index.html#L271-L272) | [form.js:69-74](../js/form.js#L69-L74) |
| Kategori butonları *(9 gider / 4 gelir)* | *(JS ile üretilir)* | [form.js:76-85](../js/form.js#L76-L85) |
| `Save` *(işlem formu, `Enter` dahil)* | [index.html:295](../index.html#L295) | [form.js:103-149](../js/form.js#L103-L149) |
| Onay kırmızı butonu (`Delete` / `Replace` / `Remove`) | [index.html:306](../index.html#L306) | [ui.js:123-129](../js/ui.js#L123-L129) |
| `Cancel` *(iki modalda da)* | [index.html:296](../index.html#L296), [L307](../index.html#L307) | [ui.js:131-133](../js/ui.js#L131-L133) |

> **Küçük not:** [ui.js:94](../js/ui.js#L94) ve [L105](../js/ui.js#L105)'te `inert = true/false` var; hoca sorarsa *"modal açıkken arka planı tıklamaya ve `Tab` ile geçmeye kilitliyor"* diye cevaplayın.
