# Student Budget Manager — JS Sunum ve Kod Anlatım Rehberi

Bu rehber, projedeki 8 JavaScript dosyasını `index.html` sonundaki **yüklenme sırasına** göre özetler. Amaç, satır satır ezberlemek yerine **her dosyanın rolünü, ana fonksiyonlarını ve dosya bittiğinde elimizde ne olduğunu** hocaya net biçimde anlatabilmektir.

```mermaid
flowchart LR
  S["1. storage.js"] --> C["2. calc.js"]
  C --> F["3. form.js"]
  F --> D["4. dashboard.js"]
  D --> T["5. transactions.js"]
  T --> B["6. budget.js"]
  B --> R["7. reports.js"]
  R --> A["8. app.js"]
```

> **Neden bu sıra önemli?** Projede ES module (`import`/`export`) kullanılmadığı için tüm dosyalar tek bir global alanı paylaşır. Önce **veri** (`storage.js`) ve **hesaplama** (`calc.js`) yüklenir, ardından **paneller** (`form` → `reports`) tanımlanır, en son **orkestra şefi** olan `app.js` yüklenip `loadData()`, `loadCurrency()` ve `showPanel("dashboard")` çağırarak uygulamayı başlatır.

---

## 1. [storage.js](js/storage.js) — Veri Deposu, Doğrulama ve JSON Yedekleme

**Hocaya 1 cümle:** *"Uygulamanın tek veri kaynağını (`appData`) tutar, `localStorage`'a kaydeder/okur ve JSON dışa/içe aktarma sırasında dosyanın bozuk olup olmadığını baştan sona kontrol eder."*

### Temel Durum ve Sabitler
- `appData = { transactions: [], budgets: {} }`: Tüm panellerin okuduğu tek merkezi veri nesnesi ([L14](js/storage.js#L14)).
- `selectedCurrency = "TRY"`: Seçili para birimi (`"TRY"` veya `"USD"`), `appData`'dan ayrı anahtarla saklanır ([L15](js/storage.js#L15)).
- `EXPENSE_CATEGORIES` (9 kategori) ve `INCOME_CATEGORIES` (4 kategori) + `getCategories(type)` ([L6-L19](js/storage.js#L6-L19)).

### En Önemli Fonksiyonlar
- **`saveData()` / `loadData()` & `saveCurrency()` / `loadCurrency()`** ([L23-L59](js/storage.js#L23-L59)): Veriyi `JSON.stringify` ile `localStorage`'a yazar; sayfa açılınca `parseData` üzerinden doğrulayarak geri yükler. Depolama hatasına karşı `try/catch` ile korunur.
- **`parseData(text)` → `isValidData(data)` → `copyCleanData(data)`** ([L64-L120](js/storage.js#L64-L120)): Gelen JSON metnini ayrıştırır, her işlemin alanlarını (`isValidTransaction`), ID benzersizliğini (`hasUniqueIds`) ve bütçe aylarını kontrol eder. Geçerliyse beklenmeyen ekstra alanları ayıklayarak temiz bir kopya döndürür; bozuksa `null` döner.
- **`isValidAmount(amount)` & `isRealDate(text)`** ([L149-L176](js/storage.js#L149-L176)): Tutarın pozitif, geçerli ve en fazla 2 ondalıklı sayı olduğunu; tarihin ise RegExp kullanmadan `YYYY-MM-DD` formatında **gerçek** bir takvim günü olduğunu (ör. `2026-02-31`'i reddederek) doğrular.
- **`exportData()` & `importFile(file)`** ([L180-L214](js/storage.js#L180-L214)): `Blob` + `URL.createObjectURL` ile JSON indirir; `FileReader` ile yüklenen dosyayı okuyup geçerliyse `askConfirmation(...)` ile onay aldıktan sonra veriyi değiştirir.

### Bu dosya bittiğinde elimizde ne var?
- Merkezi ve güvenli bir **veri katmanı** (`appData`, `selectedCurrency`).
- Sabit kategori listeleri, tarih/tutar doğrulama kuralları ve hazır **localStorage + JSON Import/Export** altyapısı. *(Henüz hiçbir hesaplama yapılmıyor ve ekrana hiçbir şey çizilmiyor.)*

---

## 2. [calc.js](js/calc.js) — Hesaplama ve Biçimlendirme Motoru

**Hocaya 1 cümle:** *"Saf matematik ve metin formatlama dosyasıdır; hiçbir DOM elemanına veya `appData`'ya dokunmaz, sadece veri alır ve sonuç döndürür."*

### Sabitler
- `USD_RATE = 50` ([L3](js/calc.js#L3)): Dolar modu için sabit dönüşüm kuru (veriler hep TL saklanır, gösterimde bölünür).
- `MONTH_NAMES` ([L5-L8](js/calc.js#L5-L8)): Ay isimleri dizisi (`January`–`December`).

### En Önemli Fonksiyonlar
- **`roundMoney(amount)`** ([L13-L15](js/calc.js#L13-L15)): JS ondalık sapmalarını (`0.1 + 0.2`) engellemek için 2 basamağa (kuruş/cent) yuvarlar.
- **`getTransactionsIn(transactions, period)` & `getTotals(transactions)`** ([L18-L41](js/calc.js#L18-L41)): `period` hem ay (`"2026-12"`) hem yıl (`"2026"`) olabilir; tarihlerin başını `slice` ile karşılaştırır ve `{ income, expenses, net }` döndürür.
- **`getCategoryTotals(transactions)`** ([L44-L59](js/calc.js#L44-L59)): Yalnızca harcama olan gider kategorilerinin toplamını ve yüzdesini hesaplar, büyükten küçüğe sıralar (`0`'a bölme / `NaN` engellenir).
- **`getBudgetStatus(spent, limit)`** ([L63-L73](js/calc.js#L63-L73)): Kullanım yüzdesine göre 3 seviyeden birini döndürür: `"ok"` (<%80), `"warning"` (%80–100), `"over"` (>%100) + ekranda yazacak kısa mesaj.
- **`getYearReport(transactions, year)`** ([L77-L105](js/calc.js#L77-L105)): 12 ayın tamamını döngüyle hesaplar; yıllık toplamları, **işlem olan ay sayısına bölünmüş** ortalama aylık gideri (`activeMonths`), en çok harcama yapılan ayı (`highestMonth`) ve yıllık kategori dağılımını tek nesnede döndürür.
- **Tarih ve Para Biçimlendirme (`getToday`, `shiftMonth`, `toDisplayAmount`, `toStoredAmount`, `formatMoney`, `formatMonth`, `formatDate`)** ([L109-L162](js/calc.js#L109-L162)): Tüm projedeki para çıktıları tek `formatMoney()` fonksiyonundan geçer (`TRY` → `₺1.200` / `₺85,50`, `USD` → `$24` / `$1.71`).
- **`parseAmount(text)` & `normalizeText(text)`** ([L170-L212](js/calc.js#L170-L212)): Kullanıcıdan gelen virgüllü/noktalı tutarı doğrular; Türkçe harfleri (`I, ı, İ, ş, ğ, ü, ö, ç...`) düz ASCII'ye çevirerek canlı aramayı büyük/küçük harf ve Türkçe karakter duyarsız yapar.

### Bu dosya bittiğinde elimizde ne var?
- Uygulamanın **tüm beyni (iş mantığı)** hazır: toplamlar, net bakiye, kategori yüzdeleri, bütçe durumları, 12 aylık yıllık rapor, kur dönüşümü, tarih kaydırma ve Türkçe arama normalizasyonu.
- Panellerin hiçbirinde hesaplama kodu yazmaya gerek kalmaz; paneller sadece `calc.js`'i çağırıp sonucu DOM'a yazar.

---

## 3. [form.js](js/form.js) — İşlem Ekleme / Düzenleme Modalı

**Hocaya 1 cümle:** *"Hem yeni işlem ekleme hem mevcut işlemi düzenleme için tek bir modal formu yönetir, tüm alanları doğrular ve geçerliyse kaydeder."*

### Temel Durum
- `editingId`: `null` ise yeni kayıt ekleniyor, doluysa o ID'li kayıt güncelleniyor ([L9](js/form.js#L9)).
- `formType` (`"expense"` / `"income"`) ve `formCategory` ([L10-L11](js/form.js#L10-L11)).

### En Önemli Fonksiyonlar
- **`openAddForm(type)` & `openEditForm(id)`** ([L15-L56](js/form.js#L15-L56)): Eklemede alanları temizleyip tarihi bugüne (`getToday()`) ayarlar; düzenlemede kaydı `findTransactionById` ile bulur, tutarı seçili para birimine (`toDisplayAmount`) çevirip alanlara doldurur ve modalı `amountInput` odaklı açar.
- **`setFormType(type)` & `renderCategoryButtons()`** ([L67-L91](js/form.js#L67-L91)): Gelir/gider seçimine göre kategori butonlarını (gider 3×3, gelir 2×2) DOM API ile dinamik üretir.
- **`validateTransactionForm()` & `setFieldError(field, message)`** ([L103-L133](js/form.js#L103-L133)): Tutar, kategori, tarih ve açıklamayı kontrol eder; hatalı alana `.invalid` sınıfı (kırmızı kenarlık) ve altına hata mesajı yazar. Kullanıcı alana tekrar yazmaya başladığında (`input` eventi) hata anında temizlenir.
- **`saveTransactionForm()`** ([L137-L159](js/form.js#L137-L159)): Girilen tutarı `toStoredAmount` ile TL'ye çevirir, yeni kayıtsa `createTransactionId()` ile benzersiz ID verip `push` eder, düzenlemeyse `map` ile günceller; sonra standart üçlüyü çalıştırır: `saveData()` → `closeModal()` → `refreshApp()` + `showToast()`.

### Bu dosya bittiğinde elimizde ne var?
- Veri tabanımıza güvenli ve doğrulanmış şekilde **gelir/gider ekleme ve düzenleme** mekanizması tamamlandı.
- Ayrıca `setFieldError()` ve `getAmountError()` fonksiyonları ileride `budget.js` tarafından da ortak kullanılır.

---

## 4. [dashboard.js](js/dashboard.js) — Aylık Özet ve Ortak Kategori Barları

**Hocaya 1 cümle:** *"Seçili ayın yeşil özet kartını, kategori harcama çubuklarını ve son 4 işlemi çizer; tıklamalarla diğer panellere kısayol sağlar."*

### En Önemli Fonksiyonlar
- **`renderDashboard()`** ([L5-L16](js/dashboard.js#L5-L16)): `selectedMonth` işlemlerini alır, net bakiye, gelir (`↑`) ve gider (`↓`) sayılarını basar; ardından bütçe çubuğunu, kategori barlarını ve son işlemleri günceller.
- **`renderBalanceBudget(spent)`** ([L18-L36](js/dashboard.js#L18-L36)): Seçili ayda bütçe yoksa `Set a budget` butonunu gösterir; varsa `updateBudgetBar` ile çubuğu günceller ve aşım durumunda yeşil zemin üstünde okunabilir beyaz kutulu uyarı (`.over-label`) gösterir.
- **`renderCategoryBars(container, categories, isClickable)`** ([L41-L65](js/dashboard.js#L41-L65)): **Ortak bileşen!** Dashboard'da satırları tıklanabilir `<button>` olarak, `reports.js`'te ise sadece okuma amaçlı `<div>` olarak üretir. Bar genişliği JS'ten `fill.style.width = category.percent + "%"` ile atanır.
- **`renderRecent(transactions)`** ([L69-L88](js/dashboard.js#L69-L88)): Seçili ayın en yeni 4 işlemini (`RECENT_COUNT = 4`) listeler; birine tıklanınca `openEditForm(id)` açar.
- **Event Delegation** ([L92-L113](js/dashboard.js#L92-L113)): Kategori satırına tıklanınca `openTransactions(...)` ile o kategori+ay filtreli Transactions ekranını açar; `View all` o ayın tüm işlemlerini açar; `Set a budget` Budget panelini form açık hâlde getirir.

### Bu dosya bittiğinde elimizde ne var?
- Uygulamanın ana giriş ekranı (**Dashboard**) ve **Reports ile paylaşılan kategori çubuğu bileşeni** hazır.

---

## 5. [transactions.js](js/transactions.js) — İşlem Geçmişi, Filtreler, Arama ve Silme

**Hocaya 1 cümle:** *"Tüm işlemlerin listelendiği, canlı Türkçe aramalı, 4 kriterli filtreleme/sıralamalı ve onaylı silme destekli ekranı yönetir."*

### En Önemli Fonksiyonlar
- **`openTransactions(filters)` / `resetTransactionFilters()`** ([L15-L31](js/transactions.js#L15-L31)): Başka bir panelden (ör. Dashboard'dan) hazır filtrelerle bu ekrana geçmeyi veya filtreleri sıfırlamayı (`All months`, en yeni üstte) sağlar.
- **`renderFilterOptions()` & `fillSelect(...)`** ([L34-L86](js/transactions.js#L34-L86)): Kategori ve ay `<select>` kutularını güncel veriye göre dinamik doldurur ve mevcut seçimi kaybetmeden korur.
- **`getVisibleTransactions()` & `sortTransactions(transactions, order)`** ([L90-L117](js/transactions.js#L90-L117)): Tip, kategori, ay (`date.slice(0, 7)`) ve `normalizeText()` ile canlı açıklama aramasını **birlikte** uygular, sonra tarih veya tutara göre iki yönlü sıralar (`sortTransactions` aynı zamanda Dashboard'daki `renderRecent` tarafından da kullanılır).
- **`renderTransactions()` / `renderTransactionList()` & `createTransactionRow()`** ([L121-L162](js/transactions.js#L121-L162)): Tablo satırlarını DOM ile oluşturur (CSS sayesinde mobilde her satır karta dönüşür), sonuç sayısını yazar (`2 results`), sonuç yoksa boş durum + `Clear filters` gösterir. Canlı aramada (`input`) yalnızca `renderTransactionList()` çalışır, `<select>` listesi boşa yeniden çizilmez.
- **`deleteTransaction(row)` & Event Delegation** ([L166-L198](js/transactions.js#L166-L198)): `Edit` ve `Delete` butonları tablo gövdesinde (`#transactionRows`) tek listener ile yakalanır. Silme onaylanınca kayıt silinip kaydedilir, satır butonları devre dışı bırakılır, `.leaving` sınıfıyla 200 ms fade-out animasyonu oynatılır ve `setTimeout(refreshApp, 200)` ile ekran yenilenir.

### Bu dosya bittiğinde elimizde ne var?
- Masaüstünde tablo, mobilde kart olarak çalışan **tam kapsamlı işlem geçmişi**, Türkçe karakter duyarsız canlı arama, çoklu filtreleme/sıralama ve animasyonlu güvenli silme akışı hazır.

---

## 6. [budget.js](js/budget.js) — Aylık Bütçe Limiti

**Hocaya 1 cümle:** *"Dashboard ile ortak seçili ayın harcama limitini belirler, günceller, kaldırır ve kullanım durumunu renkli progress bar ile gösterir."*

### En Önemli Fonksiyonlar
- **`renderBudget()`** ([L6-L29](js/budget.js#L6-L29)): Seçili ayda harcanan tutarı ve limiti alır. Limit yoksa barı gizleyip `Set a budget` butonunu gösterir; varsa `getBudgetStatus` sonucuna göre kalan/aşım metnini ve progress barı günceller.
- **`updateBudgetBar(bar, budgetStatus)`** ([L32-L36](js/budget.js#L32-L36)): **Ortak bileşen!** Hem Budget paneli hem Dashboard tarafından kullanılır. `.warning` (amber) ve `.over` (kırmızı/beyaz) sınıflarını yönetir ve doluluk genişliğini (`%`) ayarlar.
- **`openBudgetForm()` / `submit` / `removeBudget`** ([L40-L91](js/budget.js#L40-L91)): Mevcut limiti seçili kurda (`toDisplayAmount`) inputa yazar, `getAmountError` ile doğrular, kaydederken `toStoredAmount` ile TL'ye çevirip `appData.budgets[selectedMonth]` içine yazar; kaldırmada `askConfirmation` ile onay ister.

### Bu dosya bittiğinde elimizde ne var?
- Her ay için limit belirleme/düzenleme/silme, 4 farklı bütçe görünümü (<%80, %80–100, >%100, limitsiz) ve Dashboard ile ortak progress bar mekanizması tamamlandı.

---

## 7. [reports.js](js/reports.js) — Yıllık Raporlar

**Hocaya 1 cümle:** *"Seçili yılın özetini, 12 aylık yan yana gelir/gider grafiğini, aylık toplam tablosunu ve yıllık kategori dağılımını çizer."*

### En Önemli Fonksiyonlar
- **`renderReports()` & `renderReportSummary(report)`** ([L3-L19](js/reports.js#L3-L19)): `calc.js`'ten `getYearReport(appData.transactions, selectedYear)` sonucunu alır; yıllık net bakiye, gelir, gider, ortalama aylık gider ve en yüksek gider ayını (`Highest Sep`) yazar.
- **`renderMonthChart(report)` & `createChartColumn()` / `createChartBar()`** ([L23-L61](js/reports.js#L23-L61)): Yılın en yüksek tek bar değerini (`tallest`) bulur; her ayın gelir ve gider bar yüksekliklerini buna oranlayarak `%` cinsinden çizer (`tallest === 0` ise `0`, `NaN` önlenir). En yüksek harcama ayı `.highest` ile vurgulanır; mobilde ay isimlerinin sadece baş harfi görünür.
- **`renderReportTable(report)`** ([L65-L91](js/reports.js#L65-L91)): 12 ayın `Month / Income / Expenses / Net` satırlarını ve en alta `Total` satırını (`<tfoot>`) oluşturur. Yıllık kategoriler için de Dashboard'daki ortak `renderCategoryBars(..., false)` çağrılır.
- **Event Delegation** ([L95-L101](js/reports.js#L95-L101)): Grafikteki veya tablodaki herhangi bir aya (`[data-month]`) tıklanınca `selectedMonth` güncellenir ve doğrudan o ayın **Dashboard**'u açılır.

### Bu dosya bittiğinde elimizde ne var?
- Grafik + tablo + kategori dağılımlı tam **Yıllık Rapor** ekranı ve raporlardan doğrudan ilgili ayın Dashboard'una atlama özelliği hazır.

---

## 8. [app.js](js/app.js) — Uygulama Yöneticisi (Orkestra Şefi)

**Hocaya 1 cümle:** *"En son yüklenir; ortak uygulama durumunu tutar, paneller arası geçişi, modalları, toast bildirimlerini, ay/yıl seçiciyi, kur menüsünü yönetir ve uygulamayı başlatır."*

### Ortak Durumlar
- `selectedMonth` (`"YYYY-MM"`), `selectedYear` (`"YYYY"`), `pickerYear`, `activeMonthTrigger`, `toastTimer`, `confirmAction`, `modalOpener` ([L5-L12](js/app.js#L5-L12)).

### En Önemli Fonksiyonlar
- **`refreshApp()`** ([L17-L26](js/app.js#L17-L26)): Veri, ay, yıl veya para birimi değiştiğinde çağrılan **tek merkezi yenileme fonksiyonu**; ay etiketlerini, kur menüsünü ve tüm 4 dinamik paneli (`renderDashboard`, `renderTransactions`, `renderBudget`, `renderReports`) sayfa yenilemeden günceller.
- **`showPanel(panelId)`** ([L28-L47](js/app.js#L28-L47)): Yalnızca seçilen paneli görünür yapar, aktif menü butonunu `.active` ile işaretler, açık açılır menüleri kapatır, üst başlığı günceller ve `refreshApp()` çağırır.
- **`createElement(tag, className, text)` & `replayNumberAnimation()`** ([L79-L96](js/app.js#L79-L96)): Tüm dosyaların ortak DOM üretim yardımcısı (`textContent` ile güvenli!) ve ay/yıl/kur değişiminde büyük sayı animasyonunu yeniden tetikleyen yardımcı.
- **Kur Menüsü (`renderCurrencyMenu`, `setCurrency`, `closeCurrencyMenu`)** ([L59-L77](js/app.js#L59-L77)): `TRY` / `USD` değişimini `saveCurrency()` + `refreshApp()` + `showToast()` ile anında tüm uygulamaya yansıtır.
- **Ortak Ay/Yıl Seçici (`openMonthPicker`, `renderMonthPicker`, `closeMonthPicker`)** ([L100-L132](js/app.js#L100-L132)): Dashboard veya Budget'ta ortadaki ay adına tıklanınca `#monthPicker` kutusunu o seçicinin altına taşır (`append`), 12 ayı ve `‹ yıl ›` kontrollerini çizer, `This month` ile bugünün ayına döner.
- **Modallar ve Toast (`openModal`, `closeModal`, `askConfirmation`, `showToast`)** ([L136-L176](js/app.js#L136-L176)): Ekleme/düzenleme ve silme/import onay diyaloglarını tek merkezden açıp kapatır, `Escape` tuşunu dinler ve 2.5 sn sonra `setTimeout` ile kapanan bildirim gösterir.
- **Merkezi Event Delegation ve Başlatma** ([L180-L323](js/app.js#L180-L323)): `#menu`, `#app` (`+ Expense`, `+ Income`, `‹ ›` ay/yıl okları, `.month-trigger`), `#monthPicker`, `#currencyPopover`, dışarı tıklama, `Escape`, `Export` ve `Import` olaylarını bağlar. En alttaki **3 satır** uygulamayı başlatır:
  ```js
  loadData();
  loadCurrency();
  showPanel("dashboard");
  ```

### Bu dosya bittiğinde elimizde ne var?
- Baştan sona çalışan, tüm panelleri birbiriyle senkron, kur ve ay seçicili, çift tıklayarak (`file://`) açılan **tamamlanmış Student Budget Manager uygulaması**!

---

## Sunumda Hocanın Sorabileceği Kritik Sorular (Hızlı Kart)

| Soru | Kısa ve Net Cevap |
|---|---|
| **Neden `innerHTML` kullanmadınız?** | Kullanıcı açıklaması gibi veriler `innerHTML` ile yazılırsa XSS riski oluşur; tüm metinleri `textContent` ve `createElement` ile güvenli basıyoruz. |
| **Neden tarihleri `Date` nesnesi yerine `"YYYY-MM-DD"` string tutuyorsunuz?** | `Date` saat dilimi (UTC) farkından 1 gün kayma yapabiliyor. String tutunca ay filtreleme (`date.slice(0, 7)`) ve tarih sıralama doğrudan ve hatasız oluyor. |
| **Ortalama aylık gideri neden 12'ye bölmediniz?** | Yılın henüz ilk 3 ayında veri varsa 12'ye bölmek ortalamayı yapay düşürür; `calc.js`'te yalnızca işlemi olan ay sayısına (`activeMonths`) bölüyoruz. |
| **Dolar modunda veriler bozuluyor mu?** | Hayır. Tüm işlemler ve bütçeler `appData` içinde her zaman TL tutulur. Dolar modunda `USD_RATE = 50` ile gösterimde bölünür (`toDisplayAmount`), formda kaydedilirken çarpılır (`toStoredAmount`). |
| **Neden 8 ayrı JS dosyası var, tek dosya değil?** | Modülerlik ve ekip bölüşümü için: her dosya tek iş yapar (veri, hesaplama, paneller, yönetim) ve bir veri değiştiğinde tüm paneller tek `refreshApp()` ile güncellenir. |
| **Event Delegation nerede kullanıldı?** | Dinamik oluşturulan kategori butonları (`form.js`, `dashboard.js`), işlem satırları (`transactions.js`), grafik/tablo ayları (`reports.js`), menü ve ay/kur seçiciler (`app.js`) üst kapsayıcıda tek listener ile dinlenir. |
| **Kullanıcı bozuk bir JSON dosyası yüklerse ne olur?** | `storage.js` içindeki `parseData` → `isValidData` her kaydı (tip, tutar, kategori, gerçek tarih, benzersiz ID) kontrol eder; hata varsa `"Invalid file"` yazar ve mevcut veriye hiç dokunmaz. |
