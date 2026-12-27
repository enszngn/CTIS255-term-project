// app.js: starts the app and controls the menu, the currency, the selected month and screen updates

const currencyPopover = document.getElementById("currencyPopover");
const monthPicker = document.getElementById("monthPicker");

let selectedMonth = getToday().slice(0, 7);
let selectedYear = getToday().slice(0, 4);
// The year shown in the month picker
let pickerYear = Number(selectedYear);

/* ---------- Screen updates ---------- */

// Draws every panel again. Called after every change of the data, month, year, currency or panel.
function refreshApp() {
  document.querySelectorAll(".month-label").forEach(function (label) {
    label.textContent = formatMonth(selectedMonth);
  });
  document.getElementById("currencyButton").textContent = "Currency (" + (selectedCurrency === "USD" ? "$" : "₺") + ")";
  currencyPopover.querySelectorAll("button").forEach(function (button) {
    button.classList.toggle("active", button.dataset.currency === selectedCurrency);
  });
  renderDashboard();
  renderTransactions();
  renderBudget();
  renderReports();
}

// Called after appData changes. The message is shown only if the data was really saved.
function saveAndRefresh(message) {
  const isSaved = saveData();
  refreshApp();
  showToast(isSaved ? message : "Could not save");
}

// Shows one panel and hides the others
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
  document.getElementById("topBar").hidden = panelId === "dashboard";
  importError.textContent = "";
  closeMenus();
  window.scrollTo(0, 0);
  refreshApp();
}

/* ---------- Menu ---------- */

// Closes everything that opens over the page: More, the currency menu and the month picker
function closeMenus() {
  document.getElementById("moreMenu").classList.remove("open");
  currencyPopover.hidden = true;
  monthPicker.hidden = true;
}

document.getElementById("menu").addEventListener("click", function (event) {
  const button = event.target.closest("[data-panel]");
  if (!button) {
    return;
  }
  if (button.dataset.panel === "transactions") {
    openTransactions("all", "all", "all");
  } else {
    showPanel(button.dataset.panel);
  }
});

// Only visible on phones
document.getElementById("moreButton").addEventListener("click", function () {
  document.getElementById("moreMenu").classList.toggle("open");
  currencyPopover.hidden = true;
});

// A click outside a menu closes it
document.addEventListener("click", function (event) {
  if (!event.target.closest("#menu")) {
    document.getElementById("moreMenu").classList.remove("open");
  }
  if (!event.target.closest("#currencyMenu")) {
    currencyPopover.hidden = true;
  }
  if (!event.target.closest("#monthPicker") && !event.target.closest(".month-trigger")) {
    monthPicker.hidden = true;
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeModal();
    closeMenus();
  }
});

/* ---------- Currency ---------- */

document.getElementById("currencyButton").addEventListener("click", function () {
  currencyPopover.hidden = !currencyPopover.hidden;
});

currencyPopover.addEventListener("click", function (event) {
  const button = event.target.closest("[data-currency]");
  if (button) {
    selectedCurrency = button.dataset.currency;
    saveCurrency();
    closeMenus();
    refreshApp();
    replayNumberAnimation();
    showToast("Currency: " + selectedCurrency);
  }
});

/* ---------- Month and year ---------- */

// Changes the month of Dashboard and Budget. month is text like "2026-12".
function setMonth(month) {
  selectedMonth = month;
  monthPicker.hidden = true;
  refreshApp();
  replayNumberAnimation();
}

// Draws the year and the 12 month buttons of the month picker
function renderMonthPicker() {
  document.getElementById("pickerYearLabel").textContent = pickerYear;
  const container = document.getElementById("pickerMonths");
  container.textContent = "";
  for (let i = 0; i < MONTH_NAMES.length; i++) {
    const button = createElement("button", "month-picker-option", MONTH_NAMES[i].slice(0, 3));
    button.type = "button";
    button.dataset.pickerMonth = padTwo(i + 1);
    button.classList.toggle("selected", pickerYear + "-" + padTwo(i + 1) === selectedMonth);
    container.append(button);
  }
}

monthPicker.addEventListener("click", function (event) {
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
  } else if (button.dataset.pickerMonth) {
    setMonth(pickerYear + "-" + button.dataset.pickerMonth);
  } else {
    // The only other button is "This month"
    setMonth(getToday().slice(0, 7));
  }
});

// The add, month and year buttons are on several panels, so one listener handles them all
document.getElementById("app").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }
  // + Expense and + Income
  if (button.dataset.add) {
    openTransactionForm(button.dataset.add, null);
  }
  // The month name opens the picker under itself, a second click closes it
  if (button.classList.contains("month-trigger")) {
    if (monthPicker.hidden) {
      pickerYear = Number(selectedMonth.slice(0, 4));
      renderMonthPicker();
      button.parentElement.append(monthPicker);
      monthPicker.hidden = false;
    } else {
      monthPicker.hidden = true;
    }
  }
  // ‹ and › of the month
  if (button.dataset.monthStep) {
    setMonth(shiftMonth(selectedMonth, Number(button.dataset.monthStep)));
  }
  // ‹ and › of the year in Reports
  if (button.dataset.yearStep) {
    const nextYear = Number(selectedYear) + Number(button.dataset.yearStep);
    if (nextYear >= 1000 && nextYear <= 9999) {
      selectedYear = String(nextYear);
      refreshApp();
      replayNumberAnimation();
    }
  }
});

/* ---------- Start ---------- */

loadData();
showPanel("dashboard");
