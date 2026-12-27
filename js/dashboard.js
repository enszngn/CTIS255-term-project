// dashboard.js: the overview of the selected month

const RECENT_COUNT = 4;

function renderDashboard() {
  const transactions = getTransactionsIn(appData.transactions, selectedMonth);
  const totals = getTotals(transactions);
  const limit = appData.budgets[selectedMonth];
  const hasLimit = limit !== undefined;

  // 1. Net balance, income and expenses
  document.getElementById("balanceNet").textContent = formatMoney(totals.net);
  document.getElementById("balanceIncome").textContent = "↑ " + formatMoney(totals.income);
  document.getElementById("balanceExpenses").textContent = "↓ " + formatMoney(totals.expenses);

  // 2. Budget bar and text, or the "Set a budget" button if there is no limit
  const budgetBar = document.getElementById("balanceBar");
  const budgetText = document.getElementById("balanceBudgetText");
  budgetBar.hidden = !hasLimit;
  budgetText.hidden = !hasLimit;
  document.getElementById("balanceSetBudget").hidden = hasLimit;
  if (hasLimit) {
    const budgetStatus = getBudgetStatus(totals.expenses, limit);
    const isOver = budgetStatus.level === "over";
    updateBudgetBar(budgetBar, budgetStatus);
    budgetText.textContent = isOver ? budgetStatus.text : budgetStatus.text + " of " + formatMoney(limit);
    budgetText.classList.toggle("over-label", isOver);
  }

  // 3. Category bars
  renderCategoryBars(document.getElementById("dashboardCategories"), getCategoryTotals(transactions), true);

  // 4. The last transactions of the month
  const recentList = document.getElementById("recentList");
  const recent = sortTransactions(transactions, "date-desc").slice(0, RECENT_COUNT);
  document.getElementById("viewAll").hidden = recent.length === 0;
  recentList.textContent = "";
  if (recent.length === 0) {
    recentList.append(createElement("p", "muted", "No transactions"));
  }
  recent.forEach(function (transaction) {
    const row = createElement("button", "recent-row fade-in");
    row.type = "button";
    row.dataset.id = transaction.id;
    row.append(createElement("span", "recent-description", transaction.description));
    row.append(createElement("span", "amount " + transaction.type, formatSignedAmount(transaction)));
    row.append(createElement("span", "recent-date muted", formatDate(transaction.date)));
    recentList.append(row);
  });
}

/* ---------- Events ---------- */

document.getElementById("dashboardCategories").addEventListener("click", function (event) {
  const row = event.target.closest("button");
  if (row) {
    openTransactions("expense", row.dataset.category, selectedMonth);
  }
});

document.getElementById("recentList").addEventListener("click", function (event) {
  const row = event.target.closest("button");
  if (row) {
    openTransactionForm(findTransactionById(row.dataset.id).type, row.dataset.id);
  }
});

document.getElementById("viewAll").addEventListener("click", function () {
  openTransactions("all", "all", selectedMonth);
});

document.getElementById("balanceSetBudget").addEventListener("click", function () {
  showPanel("budget");
  openBudgetForm();
});
