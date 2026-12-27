// budget.js: shows the monthly limit and how much of it is used

const budgetForm = document.getElementById("budgetForm");
const budgetInput = document.getElementById("budgetInput");

function renderBudget() {
  const spent = getTotals(getTransactionsIn(appData.transactions, selectedMonth)).expenses;
  const limit = appData.budgets[selectedMonth];
  const hasLimit = limit !== undefined;

  // 1. Without a limit only the spent amount and the "Set a budget" button are shown
  closeBudgetForm();
  document.getElementById("budgetSpent").textContent = formatMoney(spent);
  ["budgetText", "budgetBar", "budgetLimitFigure", "budgetRemainingFigure", "editBudget", "removeBudget"].forEach(function (id) {
    document.getElementById(id).hidden = !hasLimit;
  });
  document.getElementById("setBudget").hidden = hasLimit;

  // 2. With a limit the text, the bar and the amounts are filled in
  if (hasLimit) {
    const budgetStatus = getBudgetStatus(spent, limit);
    const text = document.getElementById("budgetText");
    text.textContent = budgetStatus.text;
    text.classList.toggle("expense", budgetStatus.level === "over");
    document.getElementById("budgetLimit").textContent = formatMoney(limit);
    document.getElementById("budgetRemaining").textContent = formatMoney(budgetStatus.remaining);
    updateBudgetBar(document.getElementById("budgetBar"), budgetStatus);
  }
}

/* ---------- Limit form ---------- */

function openBudgetForm() {
  const limit = appData.budgets[selectedMonth];
  budgetInput.value = limit === undefined ? "" : getAmountInputText(limit);
  setFieldError("budget", "");
  budgetForm.hidden = false;
  document.getElementById("budgetButtons").hidden = true;
  budgetInput.focus();
}

function closeBudgetForm() {
  budgetForm.hidden = true;
  document.getElementById("budgetButtons").hidden = false;
}

/* ---------- Events ---------- */

document.getElementById("setBudget").addEventListener("click", openBudgetForm);
document.getElementById("editBudget").addEventListener("click", openBudgetForm);
document.getElementById("cancelBudget").addEventListener("click", closeBudgetForm);

budgetInput.addEventListener("input", function () {
  setFieldError("budget", "");
});

budgetForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const message = getAmountError(budgetInput.value);
  setFieldError("budget", message);
  if (message === "") {
    appData.budgets[selectedMonth] = getAmountToSave(budgetInput.value, appData.budgets[selectedMonth]);
    saveAndRefresh("Budget saved");
  }
});

document.getElementById("removeBudget").addEventListener("click", function () {
  askConfirmation("Remove this budget?", "Remove", function () {
    delete appData.budgets[selectedMonth];
    saveAndRefresh("Budget removed");
  });
});
