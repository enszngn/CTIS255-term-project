// app.js: starts the app and controls the menu, the dialogs, the toast and screen updates

const TOAST_TIME = 2500;

let selectedMonth = getToday().slice(0, 7);
let selectedYear = getToday().slice(0, 4);
let pickerYear = Number(selectedMonth.slice(0, 4));
let activeMonthTrigger = null;
let toastTimer = null;
let confirmAction = null;
// The button that opened the dialog gets the focus back when it closes
let modalOpener = null;

/* ---------- Screen updates ---------- */

// Called after every change of the data, the month or the panel
function refreshApp() {
  document.querySelectorAll(".month-label").forEach(function (label) {
    label.textContent = formatMonth(selectedMonth);
  });
  renderCurrencyMenu();
  renderDashboard();
  renderTransactions();
  renderBudget();
  renderReports();
}

function showPanel(panelId) {
  document.querySelectorAll(".panel").forEach(function (panel) {
    panel.hidden = panel.id !== panelId;
  });
  document.querySelectorAll("#menu [data-panel]").forEach(function (button) {
    const isCurrent = button.dataset.panel === panelId;
    button.classList.toggle("active", isCurrent);
    if (isCurrent) {
      document.getElementById("panelTitle").textContent = button.textContent;
    }
  });
  // On phones Data and Team are inside More, so More shows that one of them is open
  document.getElementById("moreButton").classList.toggle("active", panelId === "data" || panelId === "team");
  setMoreMenuOpen(false);
  closeCurrencyMenu();
  closeMonthPicker();
  document.getElementById("topBar").hidden = panelId === "dashboard";
  showImportError("");
  window.scrollTo(0, 0);
  refreshApp();
}

// Only has an effect on phones. On desktop Data and Team are always visible.
function setMoreMenuOpen(isOpen) {
  document.getElementById("moreMenu").classList.toggle("open", isOpen);
  if (!isOpen) {
    closeCurrencyMenu();
  }
}

/* ---------- Currency menu ---------- */

function renderCurrencyMenu() {
  const symbol = selectedCurrency === "USD" ? "$" : "₺";
  document.getElementById("currencyButton").textContent = "Currency (" + symbol + ")";
  document.querySelectorAll("#currencyPopover button").forEach(function (button) {
    button.classList.toggle("active", button.dataset.currency === selectedCurrency);
  });
}

function closeCurrencyMenu() {
  document.getElementById("currencyPopover").hidden = true;
}

function setCurrency(currency) {
  selectedCurrency = currency;
  saveCurrency();
  closeCurrencyMenu();
  setMoreMenuOpen(false);
  refreshApp();
  replayNumberAnimation();
  showToast("Currency: " + currency);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// Main numbers are not created again when the month changes, so their animation
// is restarted by hand: remove the class, make the browser notice, add it back.
function replayNumberAnimation() {
  document.querySelectorAll(".main-number").forEach(function (number) {
    number.classList.remove("fade-in");
    number.getBoundingClientRect();
    number.classList.add("fade-in");
  });
}

/* ---------- Month picker ---------- */

function openMonthPicker(trigger) {
  const picker = document.getElementById("monthPicker");
  closeMonthPicker();
  pickerYear = Number(selectedMonth.slice(0, 4));
  activeMonthTrigger = trigger;
  trigger.parentElement.append(picker);
  renderMonthPicker();
  picker.hidden = false;
}

function closeMonthPicker() {
  const picker = document.getElementById("monthPicker");
  picker.hidden = true;
  if (activeMonthTrigger !== null) {
    activeMonthTrigger = null;
  }
}

function renderMonthPicker() {
  document.getElementById("pickerYearLabel").textContent = pickerYear;
  const container = document.getElementById("pickerMonths");
  container.textContent = "";
  for (let i = 0; i < MONTH_NAMES.length; i++) {
    const monthNumber = padTwo(i + 1);
    const fullMonth = pickerYear + "-" + monthNumber;
    const button = createElement("button", "month-picker-option", MONTH_NAMES[i].slice(0, 3));
    button.type = "button";
    button.dataset.pickerMonth = monthNumber;
    button.classList.toggle("selected", fullMonth === selectedMonth);
    container.append(button);
  }
}

/* ---------- Dialogs ---------- */

function openModal(modalId, focusTarget) {
  closeMonthPicker();
  closeCurrencyMenu();
  modalOpener = document.activeElement;
  document.getElementById(modalId).classList.add("open");
  focusTarget.focus();
}

function closeModal() {
  const modal = document.querySelector(".modal.open");
  if (!modal) {
    return;
  }
  modal.classList.remove("open");
  if (modalOpener && !modalOpener.disabled && document.body.contains(modalOpener)) {
    modalOpener.focus();
  }
}

function isModalOpen(modalId) {
  return document.getElementById(modalId).classList.contains("open");
}

function askConfirmation(message, buttonText, action) {
  document.getElementById("confirmMessage").textContent = message;
  document.getElementById("confirmYes").textContent = buttonText;
  confirmAction = action;
  openModal("confirmModal", document.getElementById("confirmNo"));
}

/* ---------- Toast ---------- */

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, TOAST_TIME);
}

/* ---------- Events ---------- */

document.getElementById("moreButton").addEventListener("click", function () {
  const isOpen = document.getElementById("moreMenu").classList.contains("open");
  setMoreMenuOpen(!isOpen);
});

// A click outside the menu or month picker closes them
document.addEventListener("click", function (event) {
  if (!event.target.closest("#menu")) {
    setMoreMenuOpen(false);
  }
  if (!event.target.closest("#currencyMenu")) {
    closeCurrencyMenu();
  }
  if (!event.target.closest("#monthPicker") && !event.target.closest(".month-trigger")) {
    closeMonthPicker();
  }
});

document.getElementById("currencyButton").addEventListener("click", function () {
  const popover = document.getElementById("currencyPopover");
  popover.hidden = !popover.hidden;
});

document.getElementById("currencyPopover").addEventListener("click", function (event) {
  const button = event.target.closest("[data-currency]");
  if (button) {
    setCurrency(button.dataset.currency);
  }
});

document.getElementById("monthPicker").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }
  if (button.dataset.pickerYearStep) {
    const nextYear = pickerYear + Number(button.dataset.pickerYearStep);
    if (nextYear >= 1000 && nextYear <= 9999) {
      pickerYear = nextYear;
      renderMonthPicker();
    }
    return;
  }
  if (button.dataset.pickerMonth) {
    selectedMonth = pickerYear + "-" + button.dataset.pickerMonth;
    closeMonthPicker();
    refreshApp();
    replayNumberAnimation();
    return;
  }
  if (button.id === "pickerThisMonth") {
    selectedMonth = getToday().slice(0, 7);
    closeMonthPicker();
    refreshApp();
    replayNumberAnimation();
  }
});

document.getElementById("menu").addEventListener("click", function (event) {
  const button = event.target.closest("[data-panel]");
  if (!button) {
    return;
  }
  if (button.dataset.panel === "transactions") {
    resetTransactionFilters();
  }
  showPanel(button.dataset.panel);
});

// The add, month and year buttons are on several panels, so one listener handles them all
document.getElementById("app").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }
  if (button.dataset.add) {
    openAddForm(button.dataset.add);
  }
  if (button.classList.contains("month-trigger")) {
    if (activeMonthTrigger === button) {
      closeMonthPicker();
    } else {
      openMonthPicker(button);
    }
  }
  if (button.dataset.monthStep) {
    closeMonthPicker();
    selectedMonth = shiftMonth(selectedMonth, Number(button.dataset.monthStep));
    refreshApp();
    replayNumberAnimation();
  }
  if (button.dataset.yearStep) {
    const nextYear = Number(selectedYear) + Number(button.dataset.yearStep);
    if (nextYear >= 1000 && nextYear <= 9999) {
      selectedYear = String(nextYear);
      refreshApp();
      replayNumberAnimation();
    }
  }
});

document.querySelectorAll("[data-close]").forEach(function (button) {
  button.addEventListener("click", closeModal);
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeModal();
    closeMonthPicker();
    closeCurrencyMenu();
    setMoreMenuOpen(false);
  }
});

document.getElementById("confirmYes").addEventListener("click", function () {
  // The dialog stays visible while it fades out, so a second click must do nothing
  if (isModalOpen("confirmModal")) {
    closeModal();
    confirmAction();
  }
});

document.getElementById("exportButton").addEventListener("click", exportData);

document.getElementById("importButton").addEventListener("click", function () {
  document.getElementById("importFile").click();
});

document.getElementById("importFile").addEventListener("change", function (event) {
  showImportError("");
  if (event.target.files.length > 0) {
    importFile(event.target.files[0]);
  }
  // Without this, choosing the same file again would not fire "change"
  event.target.value = "";
});

/* ---------- Start ---------- */

loadData();
loadCurrency();
showPanel("dashboard");
