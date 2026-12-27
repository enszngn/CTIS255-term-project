// transactions.js: the transaction list with search, filters, sorting and delete

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterCategory = document.getElementById("filterCategory");
const filterMonth = document.getElementById("filterMonth");
const sortOrder = document.getElementById("sortOrder");

// Same length as the "leaving" transition in style.css
const ROW_LEAVE_TIME = 200;

// Opens the panel with these filters. "all" means no filter.
// Search and sorting go back to their defaults.
function openTransactions(type, category, month) {
  searchInput.value = "";
  sortOrder.value = "date-desc";
  filterType.value = type;
  // The options must be in the lists before one of them can be selected
  renderFilterOptions();
  filterCategory.value = category;
  filterMonth.value = month;
  showPanel("transactions");
}

/* ---------- Filter lists ---------- */

// The months come from the data, so the lists are filled again after every change
function renderFilterOptions() {
  // 1. Categories of the selected type. "Other" is in both types, so it is only added once.
  let categories = getCategories(filterType.value);
  if (filterType.value === "all") {
    categories = EXPENSE_CATEGORIES.slice();
    INCOME_CATEGORIES.forEach(function (category) {
      if (!categories.includes(category)) {
        categories.push(category);
      }
    });
  }
  fillSelect(filterCategory, "All categories", categories);

  // 2. Every month with a transaction plus the Dashboard month, newest first
  const months = [selectedMonth];
  appData.transactions.forEach(function (transaction) {
    const month = transaction.date.slice(0, 7);
    if (!months.includes(month)) {
      months.push(month);
    }
  });
  months.sort(function (a, b) {
    return a < b ? 1 : -1;
  });
  fillSelect(filterMonth, "All months", months);
}

// Writes the options of a list. Keeps the current choice if it is still in the list.
function fillSelect(select, allText, values) {
  const current = select.value;
  select.textContent = "";
  ["all"].concat(values).forEach(function (value) {
    const option = createElement("option", "", value);
    option.value = value;
    if (value === "all") {
      option.textContent = allText;
    } else if (select === filterMonth) {
      option.textContent = formatMonth(value);
    }
    select.append(option);
  });
  select.value = values.includes(current) ? current : "all";
}

/* ---------- Render ---------- */

function renderTransactions() {
  renderFilterOptions();

  // 1. Find the transactions that match the search and every filter, then sort them
  const searchText = normalizeText(searchInput.value.trim());
  const found = appData.transactions.filter(function (transaction) {
    return (filterType.value === "all" || transaction.type === filterType.value)
      && (filterCategory.value === "all" || transaction.category === filterCategory.value)
      && (filterMonth.value === "all" || transaction.date.slice(0, 7) === filterMonth.value)
      && normalizeText(transaction.description).includes(searchText);
  });
  const visible = sortTransactions(found, sortOrder.value);

  // 2. Create one table row for each of them. On phones style.css shows the rows as cards.
  const rows = document.getElementById("transactionRows");
  rows.textContent = "";
  visible.forEach(function (transaction) {
    const row = createElement("tr", "");
    row.dataset.id = transaction.id;
    row.append(createElement("td", "cell-date muted", formatDate(transaction.date)));
    row.append(createElement("td", "cell-description", transaction.description));
    row.append(createElement("td", "cell-category muted", transaction.category));
    row.append(createElement("td", "cell-amount number amount " + transaction.type, formatSignedAmount(transaction)));

    const editButton = createElement("button", "button text-button", "Edit");
    editButton.type = "button";
    editButton.dataset.action = "edit";
    const deleteButton = createElement("button", "button text-button", "Delete");
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    const actions = createElement("td", "cell-actions");
    actions.append(editButton);
    actions.append(deleteButton);
    row.append(actions);
    rows.append(row);
  });

  // 3. Show the result count, or a message if nothing was found
  const hasData = appData.transactions.length > 0;
  const isEmpty = visible.length === 0;
  document.getElementById("resultCount").textContent = formatCount(visible.length, "result");
  document.getElementById("transactionCard").hidden = isEmpty;
  document.getElementById("noResults").hidden = !isEmpty;
  document.getElementById("noResultsText").textContent = hasData ? "No transactions found" : "No transactions yet";
  document.getElementById("clearFilters").hidden = !hasData;
}

/* ---------- Edit and delete ---------- */

document.getElementById("transactionRows").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }
  const row = button.closest("tr");
  const id = row.dataset.id;

  if (button.dataset.action === "edit") {
    openTransactionForm(findTransactionById(id).type, id);
    return;
  }

  askConfirmation("Delete this transaction?", "Delete", function () {
    // 1. Remove it from the data and save
    appData.transactions = appData.transactions.filter(function (transaction) {
      return transaction.id !== id;
    });
    showToast(saveData() ? "Transaction deleted" : "Could not save");

    // 2. Fade the row out, then update the screen. Its buttons must not work meanwhile.
    row.querySelectorAll("button").forEach(function (rowButton) {
      rowButton.disabled = true;
    });
    row.classList.add("leaving");
    setTimeout(refreshApp, ROW_LEAVE_TIME);
  });
});

/* ---------- Search and filter ---------- */

searchInput.addEventListener("input", renderTransactions);
document.getElementById("filters").addEventListener("change", renderTransactions);

document.getElementById("clearFilters").addEventListener("click", function () {
  openTransactions("all", "all", "all");
});

// Only visible on phones
document.getElementById("filterToggle").addEventListener("click", function () {
  document.getElementById("filters").classList.toggle("open");
});
