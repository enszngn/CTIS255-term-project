// calc.js: all calculations and text formats. Nothing here changes the page or the data.

const USD_RATE = 50;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

/* ---------- Totals ---------- */

// Adding decimals can give 0.30000000000000004, so results are rounded to kuruş
function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

// period is a month ("2026-12") or a year ("2026"), because dates start with both
function getTransactionsIn(transactions, period) {
  const prefix = period + "-";
  return transactions.filter(function (transaction) {
    return transaction.date.slice(0, prefix.length) === prefix;
  });
}

function sumByType(transactions, type) {
  let total = 0;
  transactions.forEach(function (transaction) {
    if (transaction.type === type) {
      total += transaction.amount;
    }
  });
  return roundMoney(total);
}

function getTotals(transactions) {
  const income = sumByType(transactions, "income");
  const expenses = sumByType(transactions, "expense");
  return {
    income: income,
    expenses: expenses,
    net: roundMoney(income - expenses)
  };
}

// Returns only categories with expenses, highest first
function getCategoryTotals(transactions) {
  const allExpenses = sumByType(transactions, "expense");
  const categories = [];
  EXPENSE_CATEGORIES.forEach(function (name) {
    const inCategory = transactions.filter(function (transaction) {
      return transaction.category === name;
    });
    const total = sumByType(inCategory, "expense");
    if (total > 0) {
      categories.push({ name: name, total: total, percent: total / allExpenses * 100 });
    }
  });
  return categories.sort(function (a, b) {
    return b.total - a.total;
  });
}

/* ---------- Budget ---------- */

function getBudgetStatus(spent, limit) {
  const percent = spent / limit * 100;
  const remaining = roundMoney(limit - spent);
  if (percent > 100) {
    return { level: "over", percent: 100, remaining: remaining, text: "Over budget by " + formatMoney(-remaining) };
  }
  if (percent >= 80) {
    return { level: "warning", percent: percent, remaining: remaining, text: "Only " + formatMoney(remaining) + " left" };
  }
  return { level: "ok", percent: percent, remaining: remaining, text: formatMoney(remaining) + " left" };
}

/* ---------- Year report ---------- */

function getYearReport(transactions, year) {
  const inYear = getTransactionsIn(transactions, year);
  const months = [];
  let activeMonths = 0;
  let highest = null;

  for (let number = 1; number <= 12; number++) {
    const month = year + "-" + padTwo(number);
    const inMonth = getTransactionsIn(inYear, month);
    const totals = getTotals(inMonth);
    months.push({ month: month, totals: totals });

    if (inMonth.length > 0) {
      activeMonths++;
    }
    if (totals.expenses > 0 && (highest === null || totals.expenses > highest.totals.expenses)) {
      highest = months[months.length - 1];
    }
  }

  const yearTotals = getTotals(inYear);
  return {
    months: months,
    totals: yearTotals,
    average: activeMonths === 0 ? 0 : Math.round(yearTotals.expenses / activeMonths),
    highestMonth: highest === null ? null : highest.month,
    highestExpenses: highest === null ? 0 : highest.totals.expenses,
    categories: getCategoryTotals(inYear)
  };
}

/* ---------- Sort ---------- */

// order is "date-desc", "date-asc", "amount-desc" or "amount-asc". Returns a new list.
function sortTransactions(transactions, order) {
  const parts = order.split("-");
  const field = parts[0];
  const direction = parts[1] === "asc" ? 1 : -1;
  // Copied in reverse, so on the same date the last added one comes first
  const copy = [];
  for (let i = transactions.length - 1; i >= 0; i--) {
    copy.push(transactions[i]);
  }
  return copy.sort(function (a, b) {
    if (a[field] === b[field]) {
      return 0;
    }
    return a[field] > b[field] ? direction : -direction;
  });
}

/* ---------- Dates ---------- */

// padTwo(5) gives "05"
function padTwo(number) {
  return String(number).padStart(2, "0");
}

// Gives a Date object as "2026-12-05"
function toDateText(date) {
  return String(date.getFullYear()).padStart(4, "0") + "-" + padTwo(date.getMonth() + 1) + "-" + padTwo(date.getDate());
}

function getToday() {
  return toDateText(new Date());
}

// shiftMonth("2026-12", 1) gives "2027-01"
function shiftMonth(month, step) {
  const date = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + step, 1);
  return toDateText(date).slice(0, 7);
}

// JavaScript turns 2026-02-31 into 3 March, so the date is written back and compared
function isRealDate(text) {
  if (typeof text !== "string" || text.length !== 10) {
    return false;
  }
  const date = new Date(Number(text.slice(0, 4)), Number(text.slice(5, 7)) - 1, Number(text.slice(8)));
  return !isNaN(date) && toDateText(date) === text;
}

/* ---------- Formats ---------- */

// Data is always stored in lira. Gives the amount in the currency on the screen.
function toDisplayAmount(amount) {
  return selectedCurrency === "USD" ? roundMoney(amount / USD_RATE) : amount;
}

// 1200 gives ₺1.200 (or $24 in USD) and 85.5 gives ₺85,50 (or $1.71 in USD)
function formatMoney(amount) {
  const isUsd = selectedCurrency === "USD";
  const value = toDisplayAmount(amount);
  const decimals = Math.floor(value) === value ? 0 : 2;
  const text = Math.abs(value).toLocaleString(isUsd ? "en-US" : "tr-TR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return (value < 0 ? "−" : "") + (isUsd ? "$" : "₺") + text;
}

// Income gives +₺85,50 and an expense gives −₺85,50
function formatSignedAmount(transaction) {
  const sign = transaction.type === "income" ? "+" : "−";
  return sign + formatMoney(transaction.amount);
}

// "2026-12" gives "December 2026"
function formatMonth(month) {
  return MONTH_NAMES[Number(month.slice(5, 7)) - 1] + " " + month.slice(0, 4);
}

// "2026-12" gives "Dec"
function getShortMonthName(month) {
  return MONTH_NAMES[Number(month.slice(5, 7)) - 1].slice(0, 3);
}

// "2026-12-05" gives "5 Dec 2026"
function formatDate(date) {
  return Number(date.slice(8)) + " " + getShortMonthName(date) + " " + date.slice(0, 4);
}

// formatCount(1, "result") gives "1 result", formatCount(2, "result") gives "2 results"
function formatCount(count, word) {
  return count + " " + word + (count === 1 ? "" : "s");
}

/* ---------- Amount inputs ---------- */

// Turns typed text into a number. Accepts 85.50 and 85,50. Anything else gives NaN,
// including 1.200, because it could mean either 1200 or 1.2.
function parseAmount(text) {
  const normalized = text.trim().replace(",", ".");
  for (let i = 0; i < normalized.length; i++) {
    if (!"0123456789.".includes(normalized[i])) {
      return NaN;
    }
  }
  const parts = normalized.split(".");
  const hasWrongDecimals = parts.length === 2 && (parts[1] === "" || parts[1].length > 2);
  if (parts[0] === "" || parts.length > 2 || hasWrongDecimals) {
    return NaN;
  }
  return Number(normalized);
}

// An amount is a number above 0 with at most 2 decimals
function isValidAmount(amount) {
  return typeof amount === "number"
    && !isNaN(amount)
    && amount !== Infinity
    && amount > 0
    && roundMoney(amount) === amount;
}

// Returns the error message for the typed amount, or "" if it is valid
function getAmountError(text) {
  if (isValidAmount(parseAmount(text))) {
    return "";
  }
  return "Enter an amount like " + (selectedCurrency === "USD" ? "12.50" : "85,50");
}

// The text written into an amount input: 85.5 gives "85,5" (or "1.71" in USD)
function getAmountInputText(amount) {
  const text = String(toDisplayAmount(amount));
  return selectedCurrency === "USD" ? text : text.replace(".", ",");
}

// Turns the typed amount into lira for saving. oldAmount is undefined for a new entry.
// Dollars are rounded, so converting them back can change the amount: 59.99 would become 60.
// If the user did not change the text, the old amount is kept as it is.
function getAmountToSave(text, oldAmount) {
  if (oldAmount !== undefined && text === getAmountInputText(oldAmount)) {
    return oldAmount;
  }
  const amount = parseAmount(text);
  return selectedCurrency === "USD" ? roundMoney(amount * USD_RATE) : amount;
}

/* ---------- Search ---------- */

// Makes IŞIK, ışık and isik the same text, so search finds all of them
function normalizeText(text) {
  const turkish = "IıİşŞğĞüÜöÖçÇâÂîÎûÛ";
  const plain = "iiissgguuooccaaiiuu";
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\u0307") {
      continue;
    }
    const index = turkish.indexOf(ch);
    result += index !== -1 ? plain[index] : ch.toLowerCase();
  }
  return result;
}
