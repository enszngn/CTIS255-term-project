// storage.js: holds the data, checks it, and saves and loads it with localStorage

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

// getCategories("income") gives the income list, "expense" gives the expense list
function getCategories(type) {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}

// Returns the transaction with this id, or null if there is none
function findTransactionById(id) {
  for (let i = 0; i < appData.transactions.length; i++) {
    if (appData.transactions[i].id === id) {
      return appData.transactions[i];
    }
  }
  return null;
}

/* ---------- Save and load ---------- */

// Returns false if localStorage is blocked or full, so the user can be told
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    return true;
  } catch (error) {
    return false;
  }
}

function loadData() {
  try {
    const savedData = parseData(localStorage.getItem(STORAGE_KEY));
    if (savedData !== null) {
      appData = savedData;
    }
    if (localStorage.getItem(CURRENCY_KEY) === "USD") {
      selectedCurrency = "USD";
    }
  } catch (error) {
    // localStorage is blocked, so the app starts empty
  }
}

function saveCurrency() {
  try {
    localStorage.setItem(CURRENCY_KEY, selectedCurrency);
  } catch (error) {
    // localStorage is blocked, so the choice is lost when the page closes
  }
}

/* ---------- Check the data ---------- */

// Turns JSON text into a clean data object. Returns null if anything in it is wrong.
// Used when the app starts and when a file is imported.
function parseData(text) {
  try {
    const data = JSON.parse(text);

    // 1. There must be a transaction list and a budgets object
    if (!Array.isArray(data.transactions) || Array.isArray(data.budgets)
      || typeof data.budgets !== "object" || data.budgets === null) {
      return null;
    }

    // 2. Check every transaction and copy only the fields we know
    const transactions = [];
    const usedIds = [];
    for (let i = 0; i < data.transactions.length; i++) {
      const item = data.transactions[i];
      const isValid = typeof item.id === "string" && item.id.trim() !== ""
        && (item.type === "income" || item.type === "expense")
        && isValidAmount(item.amount)
        && getCategories(item.type).includes(item.category)
        && isRealDate(item.date)
        && typeof item.description === "string" && item.description.trim() !== "";
      // Edit and delete find a transaction by its id, so two must never share one
      if (!isValid || usedIds.includes(item.id.trim())) {
        return null;
      }
      usedIds.push(item.id.trim());
      transactions.push({
        id: item.id.trim(),
        type: item.type,
        amount: item.amount,
        category: item.category,
        date: item.date,
        description: item.description.trim()
      });
    }

    // 3. Check every budget: the key is a month and the value is an amount
    const budgets = {};
    const months = Object.keys(data.budgets);
    for (let i = 0; i < months.length; i++) {
      const limit = data.budgets[months[i]];
      if (!isRealDate(months[i] + "-01") || !isValidAmount(limit)) {
        return null;
      }
      budgets[months[i]] = limit;
    }

    return { transactions: transactions, budgets: budgets };
  } catch (error) {
    // The text is not JSON, or something in it is null
    return null;
  }
}
