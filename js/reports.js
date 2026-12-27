// reports.js: the report of the selected year with its summary, chart, table and categories

function renderReports() {
  const report = getYearReport(appData.transactions, selectedYear);

  // 1. Summary
  document.getElementById("yearLabel").textContent = selectedYear;
  document.getElementById("reportNet").textContent = formatMoney(report.totals.net);
  document.getElementById("reportIncome").textContent = "↑ " + formatMoney(report.totals.income);
  document.getElementById("reportExpenses").textContent = "↓ " + formatMoney(report.totals.expenses);
  document.getElementById("reportAverage").textContent = "Avg expenses " + formatMoney(report.average);
  document.getElementById("reportHighest").textContent =
    report.highestMonth === null ? "" : "Highest expenses: " + getShortMonthName(report.highestMonth) + " (" + formatMoney(report.highestExpenses) + ")";

  // 2. Chart, table and categories
  renderMonthChart(report);
  renderReportTable(report);
  renderCategoryBars(document.getElementById("reportCategories"), report.categories, false);
}

/* ---------- Chart ---------- */

function renderMonthChart(report) {
  // 1. The tallest bar fills the chart and the others are drawn relative to it
  let tallest = 0;
  report.months.forEach(function (item) {
    tallest = Math.max(tallest, item.totals.income, item.totals.expenses);
  });

  // 2. Each month is a button with two bars and its name
  const chart = document.getElementById("monthChart");
  chart.textContent = "";
  report.months.forEach(function (item) {
    const column = createElement("button", "chart-column");
    column.type = "button";
    column.dataset.month = item.month;
    column.classList.toggle("highest", item.month === report.highestMonth);

    const incomeBar = createElement("span", "chart-bar income-bar");
    const expenseBar = createElement("span", "chart-bar expense-bar");
    // An empty year has no tallest bar, and dividing by 0 would give NaN
    incomeBar.style.height = tallest === 0 ? "0" : item.totals.income / tallest * 100 + "%";
    expenseBar.style.height = tallest === 0 ? "0" : item.totals.expenses / tallest * 100 + "%";
    const bars = createElement("span", "chart-bars");
    bars.append(incomeBar);
    bars.append(expenseBar);
    column.append(bars);

    // Phones show only the first letter, the rest is hidden in style.css
    const name = getShortMonthName(item.month);
    const label = createElement("span", "chart-label", name[0]);
    label.append(createElement("span", "desktop-only", name.slice(1)));
    column.append(label);
    chart.append(column);
  });
}

/* ---------- Table ---------- */

function renderReportTable(report) {
  // 1. One row for each month. The month name is a button.
  const rows = document.getElementById("reportRows");
  rows.textContent = "";
  report.months.forEach(function (item) {
    const monthButton = createElement("button", "button text-button", getShortMonthName(item.month));
    monthButton.type = "button";
    monthButton.dataset.month = item.month;
    const monthCell = createElement("td", "");
    monthCell.append(monthButton);
    rows.append(createReportRow(monthCell, item.totals));
  });

  // 2. The total row
  const totalRow = document.getElementById("reportTotal");
  totalRow.textContent = "";
  totalRow.append(createReportRow(createElement("th", "", "Total"), report.totals));
}

// Gives a table row: the first cell, then income, expenses and net
function createReportRow(firstCell, totals) {
  const row = createElement("tr", "");
  row.append(firstCell);
  row.append(createElement("td", "number income", "+" + formatMoney(totals.income)));
  row.append(createElement("td", "number expense", "−" + formatMoney(totals.expenses)));
  row.append(createElement("td", "number", formatMoney(totals.net)));
  return row;
}

/* ---------- Events ---------- */

// The chart and the table both have buttons with a data-month
document.getElementById("reports").addEventListener("click", function (event) {
  const button = event.target.closest("[data-month]");
  if (button) {
    selectedMonth = button.dataset.month;
    showPanel("dashboard");
  }
});
