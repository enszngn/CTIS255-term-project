# CTIS 255 Project Scope (`scope.md`)

Bu dosya, Student Budget Manager projesinde **hangi HTML, CSS, JavaScript ve DOM API yapılarının kullanılabileceğini** ve **hangilerinin kapsam dışı olduğunu** netleştirir. Amaç, tüm kodun CTIS 255 müfredatı içinde kalması ve 3 ekip üyesinin de her satırı rahatça açıklayabilmesidir.

> **Öncelik Kuralı:** Lab örneklerinde görülen bazı pratikler (ör. kullanıcı verisi için `innerHTML`, `<style>` etiketi, FontAwesome/Google Fonts CDN, `alert()`) `PROJECT_GUIDE.md` tarafından yasaklanmıştır. Çakışma olduğunda **her zaman `PROJECT_GUIDE.md` kuralları geçerlidir**.

---

## 1. Kapsam İçi (Kullanılabilir Yapılar)

### HTML (Hafta 1–2)
- Semantik yapı etiketleri (`header`, `nav`, `main`, `section`, `table`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td`, `ul`, `li`, `fieldset`, `legend`).
- Form elemanları (`form`, `label`, `input` [text, number, date, search, checkbox, radio, file], `select`, `option`, `button`).
- Özel veri öznitelikleri: `data-*` (Lab 14).
- **Modal kuralı:** `<dialog>` kullanılmaz; modallar `<div>` overlay olarak yapılır.

### CSS (Hafta 3–6 & Lab 14–17)
- Kutu modeli (`margin`, `padding`, `border`, `border-radius`, `box-sizing`), konumlandırma (`relative`, `absolute`, `fixed`, `z-index`).
- Layout: **Flexbox** (`display: flex`, `flex-direction`, `flex-wrap`, `justify-content`, `align-items`, `flex`, `gap`) ve `@media` ile 768px responsive tasarım.
- CSS değişkenleri (`:root` ve `var(--...)` — `PROJECT_GUIDE.md` gereği).
- Temel geçiş ve animasyonlar (`transition`, `@keyframes`, `transform`) — yalnızca gerekliyse ve sade tutularak.
- Seçiciler ve durumlar (`:hover`, `:focus`, `:disabled`, `:first-of-type`, `:nth-of-type()`, `::before`/`::after`).

### JavaScript Temelleri (Hafta 7–8 & Lab 14–17)
- `const`, `let`, fonksiyonlar, arrow fonksiyonlar, varsayılan parametreler, `??` (nullish coalescing — Lab 14).
- Kontrol yapıları (`if/else`, döngüler), temel nesneler ve diziler.
- Dizi metotları: `forEach`, `map`, `filter`, `push`, `join`, `Array.from()` (Lab 14), `sort`.
- Yerleşik nesneler: `Math` (`floor`, `trunc`, `random`, `max`), `String` (`trim`, `toUpperCase`, `toLowerCase`, `padStart`, `slice`, `includes`), `Date`, `parseInt`, `parseFloat`, `Number`, `isNaN`.
- Şablon dizeleri (template literals `` `${...}` ``).

### DOM API, Depolama ve Zamanlayıcılar (Hafta 9–11 & Lab 14–15)
- Eleman seçme: `document.getElementById`, `document.querySelector`, `document.querySelectorAll`.
- DOM oluşturma ve gezme: `document.createElement`, `append`, `insertBefore`, `remove`, `parentElement`, `children`.
- İçerik ve özellik yönetimi: `textContent` (kullanıcı verisi için zorunlu), `classList` (`add`, `remove`, `toggle`, `contains`), `dataset`, `value`, `checked`, `disabled`, `src`.
- Stil ve ölçümler: `getComputedStyle`, `getBoundingClientRect`, `clientWidth`, `offsetLeft`, `window.scrollTo`. *(Not: `PROJECT_GUIDE.md` gereği JS'ten `.style` yalnızca bar genişliği gibi hesaplanan değerlerde kullanılır.)*
- Depolama: `localStorage.getItem`, `localStorage.setItem`, `JSON.parse`, `JSON.stringify` (Lab 14).
- Zamanlayıcılar: `setTimeout`, `setInterval`, `clearInterval` (Lab 15 — ör. toast bildirimi kapatmak için `setTimeout`).

### Event Handling (Hafta 12–13 & Lab 16–17)
- `addEventListener`, `e.target`, `e.currentTarget`, `e.preventDefault()`, `e.stopPropagation()`.
- **Event Delegation:** Dinamik eklenen liste/tablo/kategori butonları için üst kapsayıcıda tek listener (Lab 16).
- Fare ve klavye olayları: `click`, `mousedown`, `mouseup`, `mouseenter`, `mouseleave`, `keydown` (`e.key` ile `Enter`, `Escape`, ok tuşları).
- Form olayları: `input`, `change`, `focus`, `blur`, `submit` (Lab 17).
- CSS olayları: `transitionend`, `animationstart`, `animationend` (Lab 15–16).

### Canvas API (Hafta 14 — Opsiyonel)
- Yıllık grafik için `<canvas>` kullanılabilir; ancak ay tıklama etkileşimi nedeniyle DOM + Flexbox barlar tercih edilir.

---

## 2. Proje Zorunluluğu İstisnaları (Müfredat Dışı Ama Gerekli)

Aşağıdaki yapılar lablarda geçmese de `CTIS 255_Project_26.pdf` ve `PROJECT_GUIDE.md` gereksinimleri için en yalın hâliyle kullanılır:
- **JSON Export:** `new Blob([JSON.stringify(...)], { type: "application/json" })` ve `URL.createObjectURL` ile dosya indirme.
- **JSON Import:** `FileReader` (`readAsText`, `onload`) + `JSON.parse` ve `try/catch` ile dosya doğrulama.
- **Para Formatı:** `toLocaleString("tr-TR")` ile `₺` gösterimi.

---

## 3. Kapsam Dışı (Kullanılmayacak Yapılar)

Sunumda açıklamayı zorlaştıran veya proje kurallarına aykırı olan şu yapılar **kullanılmaz**:
- **Kütüphane / Çerçeve / CDN:** React, Vue, jQuery, Bootstrap, Tailwind, Chart.js, FontAwesome, Google Fonts `@import`.
- **Modül / Ağ:** `fetch`, `XMLHttpRequest`, ES Modules (`import`/`export`), `async`/`await`, `Promise`.
- **İleri JS / Web API:** `Map`, `Set`, `Symbol`, `Proxy`, `WeakMap`, karmaşık RegExp (Türkçe karakter araması basit `String` metotlarıyla yapılır), `History API`, `IntersectionObserver`, `ResizeObserver`, `MutationObserver`, `<dialog>` API, `Web Workers`, `IndexedDB`.
- **CSS / HTML:** CSS Grid (yalnızca Flexbox kullanılır), inline `style=""`, `<style>` bloğu, inline `onclick=""` veya `style` ile gereksiz karmaşık `@property` animasyonları.
- **Güvenlik:** Kullanıcı metnini `innerHTML` ile DOM'a basmak (her zaman `textContent` kullanılır).

---

## 4. AI Denetim / Düzeltme Kuralı

Bu dosya `PROJECT_GUIDE.md` ile birlikte okunur. Mevcut kodda **Bölüm 3 (Kapsam Dışı)** listesindeki bir yapı tespit edilirse, davranışını bozmadan **Bölüm 1 (Kapsam İçi)** karşılığıyla sadeleştirilir.