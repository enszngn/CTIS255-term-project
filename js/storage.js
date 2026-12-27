// storage.js: holds the data, checks it, and saves, loads, exports and imports it

const STORAGE_KEY = "studentBudgetManager";
const CURRENCY_KEY = "studentBudgetCurrency";

const EXPENSE_CATEGORIES = [
  "Food", "Transportation", "Housing",
  "Subscriptions", "Education", "Entertainment",
  "Health", "Shopping", "Other"
];
const INCOME_CATEGORIES = ["Scholarship", "Family Support", "Part-time Job", "Other"];

// The single data object that every panel reads from
let appData = { transactions: [], budgets: {} };
let selectedCurrency = "TRY";

function getCategories(type) {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

/* ---------- Save and load ---------- */

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
  } catch (error) {
    // Ignore storage errors if localStorage is blocked or full
  }
}

function loadData() {
  try {
    const savedData = parseData(localStorage.getItem(STORAGE_KEY));
    if (savedData !== null) {
      appData = savedData;
    }
  } catch (error) {
    // Keep default empty data if localStorage is unavailable
  }
}

function saveCurrency() {
  try {
    localStorage.setItem(CURRENCY_KEY, selectedCurrency);
  } catch (error) {
    // Ignore storage errors if localStorage is blocked or full
  }
}

function loadCurrency() {
  try {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (saved === "TRY" || saved === "USD") {
      selectedCurrency = saved;
    }
  } catch (error) {
    // Keep default TRY if localStorage is unavailable
  }
}

/* ---------- Validation ---------- */

// Returns a clean data object, or null if the text is not valid data
function parseData(text) {
  try {
    const data = JSON.parse(text);
    return isValidData(data) ? copyCleanData(data) : null;
  } catch (error) {
    // JSON.parse throws an error when the text is not JSON
    return null;
  }
}

function copyCleanData(data) {
  const cleanTransactions = data.transactions.map(function (transaction) {
    return {
      id: transaction.id.trim(),
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      date: transaction.date,
      description: transaction.description.trim()
    };
  });
  const cleanBudgets = {};
  const months = Object.keys(data.budgets);
  for (let i = 0; i < months.length; i++) {
    cleanBudgets[months[i]] = data.budgets[months[i]];
  }
  return { transactions: cleanTransactions, budgets: cleanBudgets };
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidData(data) {
  if (!isPlainObject(data) || !Array.isArray(data.transactions) || !isPlainObject(data.budgets)) {
    return false;
  }
  for (let i = 0; i < data.transactions.length; i++) {
    if (!isValidTransaction(data.transactions[i])) {
      return false;
    }
  }
  if (!hasUniqueIds(data.transactions)) {
    return false;
  }
  const months = Object.keys(data.budgets);
  for (let i = 0; i < months.length; i++) {
    const month = months[i];
    if (!isRealDate(month + "-01") || !isValidAmount(data.budgets[month])) {
      return false;
    }
  }
  return true;
}

function isValidTransaction(transaction) {
  return isPlainObject(transaction)
    && typeof transaction.id === "string"
    && transaction.id.trim() !== ""
    && (transaction.type === "income" || transaction.type === "expense")
    && isValidAmount(transaction.amount)
    && getCategories(transaction.type).includes(transaction.category)
    && isRealDate(transaction.date)
    && typeof transaction.description === "string"
    && transaction.description.trim() !== "";
}

// Edit and delete find a transaction by its id, so two must never share one
function hasUniqueIds(transactions) {
  const seen = [];
  for (let i = 0; i < transactions.length; i++) {
    const id = transactions[i].id.trim();
    if (seen.includes(id)) {
      return false;
    }
    seen.push(id);
  }
  return true;
}

function isDigits(text) {
  if (text.length === 0) {
    return false;
  }
  for (let i = 0; i < text.length; i++) {
    if (text[i] < "0" || text[i] > "9") {
      return false;
    }
  }
  return true;
}

function isValidAmount(amount) {
  return typeof amount === "number"
    && !isNaN(amount)
    && amount !== Infinity
    && amount > 0
    && roundMoney(amount) === amount;
}

// JavaScript turns 2026-02-31 into 3 March, so the parts are compared again
function isRealDate(text) {
  if (typeof text !== "string" || text.length !== 10) {
    return false;
  }
  if (text[4] !== "-" || text[7] !== "-") {
    return false;
  }
  const yearText = text.slice(0, 4);
  const monthText = text.slice(5, 7);
  const dayText = text.slice(8, 10);
  if (!isDigits(yearText) || !isDigits(monthText) || !isDigits(dayText)) {
    return false;
  }
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year
    && date.getMonth() === month - 1
    && date.getDate() === day;
}

/* ---------- Export and import ---------- */

function exportData() {
  const file = new Blob([JSON.stringify(appData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "budget-" + getToday() + ".json";
  link.click();
  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
  showToast("Data exported");
}

function importFile(file) {
  const reader = new FileReader();
  reader.addEventListener("load", function () {
    const newData = parseData(reader.result);
    if (newData === null) {
      showImportError("Invalid file");
      return;
    }
    askConfirmation(getImportQuestion(newData), "Replace", function () {
      appData = newData;
      saveData();
      refreshApp();
      showToast("Data imported");
    });
  });
  reader.addEventListener("error", function () {
    showImportError("Invalid file");
  });
  reader.readAsText(file);
}

function getImportQuestion(newData) {
  const question = "Replace " + formatCount(appData.transactions.length, "transaction")
    + " with " + newData.transactions.length;
  return haveSameBudgets(appData.budgets, newData.budgets)
    ? question + "?"
    : question + ", and all budgets?";
}

function haveSameBudgets(first, second) {
  const months = Object.keys(first);
  if (months.length !== Object.keys(second).length) {
    return false;
  }
  for (let i = 0; i < months.length; i++) {
    if (first[months[i]] !== second[months[i]]) {
      return false;
    }
  }
  return true;
}

function showImportError(message) {
  document.getElementById("importError").textContent = message;
}
